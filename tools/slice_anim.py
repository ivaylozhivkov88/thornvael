"""Slice 16:9 4x2 (or 4x1) walk-cycle sheets into 16-direction transparent RGBA frames.

Usage:
    python tools/slice_anim.py <character_id> [--size 96] [--foot-y 0.85] [--crunch]

Input:
    assets/sprites/<character_id>/walk_<deg>.png
    where <deg> is in 000, 022, 045, 067, 090, 112, 135, 157, 180.
    A 1344x756 sheet is read as 4x2 (8 frames); a 4:1 sheet is read as one row (4 frames).

Output:
    assets/sprites/<character_id>/sliced/walk_<dir_index:02d>_<frame:02d>.png
    Angles 022..157 also generate their horizontally mirrored opposite
    (dir_index = 16 - idx), so 9 sheets produce all 16 directions x 8 frames.

--crunch rewrites the alpha ramp to 0/255 (the shipped sprites carry no translucent
fog) and trims any paired *-mask image to the colour silhouette, because a mask pixel
outside the alpha is what made check:atlases fail on 10.12.
"""

from __future__ import annotations

import argparse
from pathlib import Path

import numpy as np
from PIL import Image

COLS, ROWS = 4, 2
FRAMES = COLS * ROWS
ROOT = Path(__file__).resolve().parents[1]
SPRITES_ROOT = ROOT / "assets" / "sprites"

ANGLE_TO_INDEX: dict[str, int] = {
    "000": 0,
    "022": 1,
    "045": 2,
    "067": 3,
    "090": 4,
    "112": 5,
    "135": 6,
    "157": 7,
    "180": 8,
}

# Chroma-key thresholds for #00FF00 background removal.
HARD_KEY_MIN_GREEN = 90
HARD_KEY_LEAD = 1.35
SOFT_KEY_MIN_EXCESS = 45
SPILL_LEAD = 1.05


def remove_green_screen(im: Image.Image) -> Image.Image:
    """Remove #00FF00 chroma-key background and despill green from edge pixels."""
    rgba = np.array(im.convert("RGBA"), dtype=np.int16)
    r = rgba[:, :, 0]
    g = rgba[:, :, 1]
    b = rgba[:, :, 2]
    a = rgba[:, :, 3]

    max_rb = np.maximum(r, b)
    excess = g - max_rb

    # 1. Hard key: strong green background pixels become fully transparent.
    bg_mask = (g >= HARD_KEY_MIN_GREEN) & (g > max_rb * HARD_KEY_LEAD)

    # 2. Soft edge: semi-green anti-aliased fringe gets attenuated alpha.
    soft_mask = (~bg_mask) & (excess > SOFT_KEY_MIN_EXCESS) & (g > max_rb * 1.2)
    if np.any(soft_mask):
        soft_alpha = np.clip(255 - (excess[soft_mask] - SOFT_KEY_MIN_EXCESS) * 4, 0, 255)
        a[soft_mask] = np.minimum(a[soft_mask], soft_alpha)

    a[bg_mask] = 0
    rgba[bg_mask, 0] = 0
    rgba[bg_mask, 1] = 0
    rgba[bg_mask, 2] = 0

    # 3. Edge detection (1px dilation of transparent mask) + semi-green despill.
    trans = a == 0
    edge_mask = np.zeros_like(trans)
    edge_mask[1:, :] |= trans[:-1, :]
    edge_mask[:-1, :] |= trans[1:, :]
    edge_mask[:, 1:] |= trans[:, :-1]
    edge_mask[:, :-1] |= trans[:, 1:]
    edge_mask &= ~trans

    despill_mask = (~trans) & (
        (g > max_rb * SPILL_LEAD) | (edge_mask & (g > max_rb))
    )
    g[despill_mask] = np.minimum(g[despill_mask], max_rb[despill_mask])

    rgba[:, :, 1] = g
    rgba[:, :, 3] = a
    return Image.fromarray(np.clip(rgba, 0, 255).astype(np.uint8), mode="RGBA")


def slice_cells(im: Image.Image, frames_per_sheet: int = FRAMES) -> list[Image.Image]:
    """Slice the sheet into equal RGBA cells, row-major (8 for 4x2, 4 for 4x1)."""
    if frames_per_sheet not in (4, 8):
        raise SystemExit(f"frames per sheet must be 4 or 8, got {frames_per_sheet}")
    w, h = im.size
    cw = w // COLS
    rows = frames_per_sheet // COLS
    ch = h // rows
    if cw == 0 or ch == 0:
        raise SystemExit(f"Sheet too small to slice {COLS}x{rows}: {w}x{h}")
    return [
        im.crop((c * cw, r * ch, (c + 1) * cw, (r + 1) * ch))
        for r in range(rows)
        for c in range(COLS)
    ]


# Hard cut for --crunch: below this the fringe is background bleed, above it is solid.
ALPHA_CUT = 96


def crunch_alpha(im: Image.Image) -> Image.Image:
    """Collapse edge alpha to a hard 0/255 cut, so nothing renders as translucent fog."""
    rgba = np.array(im.convert("RGBA"), dtype=np.uint8)
    keep = rgba[:, :, 3] >= ALPHA_CUT
    rgba[:, :, 3] = np.where(keep, 255, 0)
    rgba[~keep, :3] = 0
    return Image.fromarray(rgba, mode="RGBA")


def snap_baseline(im: Image.Image, foot_y_ratio: float) -> Image.Image:
    """Shift the frame so its lowest opaque row sits exactly on the baseline.

    Downsampling leaves the bottom row semi-transparent, and the crunch then cuts it,
    which lifted one frame by a pixel against its neighbours (visible as a 1 px bob).
    Snapping after the crunch removes it without touching the shared scale.
    """
    bbox = im.getbbox()
    if bbox is None:
        return im
    cell = im.size[1]
    target_bottom = int(round(cell * foot_y_ratio)) - 1
    shift = target_bottom - (bbox[3] - 1)
    if shift == 0:
        return im
    out = Image.new("RGBA", im.size, (0, 0, 0, 0))
    out.paste(im, (0, shift), im)
    return out


def sync_mask(out_dir: Path, stem: str, frame: Image.Image) -> bool:
    """Trim <stem>_mask.png to the colour silhouette so masks stay inside the alpha."""
    mask_path = out_dir / f"{stem}_mask.png"
    if not mask_path.exists():
        return False
    mask = np.array(Image.open(mask_path).convert("RGBA"), dtype=np.uint8)
    color = np.array(frame.convert("RGBA"), dtype=np.uint8)
    if mask.shape != color.shape:
        raise SystemExit(f"{mask_path.name}: mask size differs from {stem}.png")
    keep = color[:, :, 3] > 0
    if not np.any(~keep & (mask[:, :, 3] > 0)):
        return False
    mask[~keep] = 0
    Image.fromarray(mask, mode="RGBA").save(mask_path, format="PNG", optimize=True)
    return True


def trim_frame(cell: Image.Image) -> Image.Image:
    """Trim transparent borders from a single frame cell."""
    bbox = cell.getbbox()
    if bbox is None:
        return Image.new("RGBA", (1, 1), (0, 0, 0, 0))
    return cell.crop(bbox)


def fit_to_cell(
    trimmed: Image.Image,
    scale: float,
    cell_size: int,
    foot_y_ratio: float,
) -> Image.Image:
    """Scale trimmed sprite uniformly and align bottom-center to (0.5, foot_y_ratio)."""
    canvas = Image.new("RGBA", (cell_size, cell_size), (0, 0, 0, 0))
    if trimmed.getbbox() is None:
        return canvas

    new_w = max(1, int(round(trimmed.width * scale)))
    new_h = max(1, int(round(trimmed.height * scale)))
    resized = trimmed.resize((new_w, new_h), Image.Resampling.LANCZOS)

    dest_x = (cell_size - new_w) // 2
    foot_y = int(round(cell_size * foot_y_ratio))
    dest_y = foot_y - new_h
    canvas.paste(resized, (dest_x, dest_y), resized)
    return canvas


def process_character(
    character_id: str,
    cell_size: int = 96,
    foot_y_ratio: float = 0.85,
    crunch: bool = False,
    frames_per_sheet: int = FRAMES,
) -> int:
    """Slice all available walk_<deg>.png sheets for a character into 16-dir frames."""
    char_dir = SPRITES_ROOT / character_id
    if not char_dir.is_dir():
        raise SystemExit(f"Character directory not found: {char_dir}")

    # Load and trim all available sheets first so we can compute one uniform scale.
    raw_sheets: list[tuple[int, str, list[Image.Image]]] = []
    max_w, max_h = 1, 1

    for deg, dir_idx in ANGLE_TO_INDEX.items():
        sheet_path = char_dir / f"walk_{deg}.png"
        if not sheet_path.exists():
            continue
        with Image.open(sheet_path) as sheet:
            keyed = remove_green_screen(sheet)
        cells = slice_cells(keyed, frames_per_sheet)
        trimmed_cells = [trim_frame(c) for c in cells]
        for t in trimmed_cells:
            if t.getbbox() is not None:
                max_w = max(max_w, t.width)
                max_h = max(max_h, t.height)
        raw_sheets.append((dir_idx, deg, trimmed_cells))

    if not raw_sheets:
        raise SystemExit(f"No walk_<deg>.png sheets found in {char_dir}")

    # Leave a small top/side margin while keeping foot baseline at foot_y_ratio.
    foot_y = int(round(cell_size * foot_y_ratio))
    top_margin = max(2, int(round(cell_size * 0.05)))
    side_margin = max(2, int(round(cell_size * 0.04)))
    avail_h = max(1, foot_y - top_margin)
    avail_w = max(1, cell_size - 2 * side_margin)
    scale = min(avail_w / max_w, avail_h / max_h)

    out_dir = char_dir / "sliced"
    out_dir.mkdir(parents=True, exist_ok=True)

    written = 0
    trimmed_masks = 0
    for dir_idx, deg, trimmed_cells in raw_sheets:
        frames = [fit_to_cell(t, scale, cell_size, foot_y_ratio) for t in trimmed_cells]
        frames = [snap_baseline(crunch_alpha(f), foot_y_ratio) for f in frames] if crunch else frames
        for frame_idx, frame in enumerate(frames):
            stem = f"walk_{dir_idx:02d}_{frame_idx:02d}"
            frame.save(out_dir / f"{stem}.png", format="PNG", optimize=True)
            if sync_mask(out_dir, stem, frame):
                trimmed_masks += 1
            written += 1

        # Mirror angles 022..157 (dir_idx 1..7) to produce opposite directions 15..9.
        if 1 <= dir_idx <= 7:
            mirror_idx = 16 - dir_idx
            for frame_idx, frame in enumerate(frames):
                stem = f"walk_{mirror_idx:02d}_{frame_idx:02d}"
                mirrored = frame.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
                mirrored.save(out_dir / f"{stem}.png", format="PNG", optimize=True)
                if sync_mask(out_dir, stem, mirrored):
                    trimmed_masks += 1
                written += 1

    per_sheet = len(raw_sheets[0][2]) if raw_sheets else 0
    print(
        f"Processed {len(raw_sheets)} sheet(s) for '{character_id}' -> "
        f"{written} frames ({written // max(1, per_sheet)} directions x {per_sheet} frames) "
        f"at {cell_size}x{cell_size} in {out_dir.relative_to(ROOT)}"
        + (f"; alpha crunched, {trimmed_masks} masks trimmed" if crunch else "")
    )
    return written


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("character_id", help="Subdirectory under assets/sprites/")
    parser.add_argument("--size", type=int, default=96, help="Output cell size (default: 96)")
    parser.add_argument(
        "--foot-y",
        type=float,
        default=0.85,
        help="Normalized vertical foot alignment (default: 0.85, the shipped anchor)",
    )
    parser.add_argument(
        "--crunch",
        action="store_true",
        help="Hard 0/255 alpha ramp and trim paired *-mask.png to the colour silhouette",
    )
    parser.add_argument(
        "--frames",
        type=int,
        default=FRAMES,
        choices=(4, 8),
        help="Frames per sheet: 8 for the 4x2 grid (default), 4 for a single row",
    )
    args = parser.parse_args()
    process_character(
        args.character_id,
        cell_size=args.size,
        foot_y_ratio=args.foot_y,
        crunch=args.crunch,
        frames_per_sheet=args.frames,
    )


if __name__ == "__main__":
    main()
