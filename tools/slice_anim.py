"""Slice an 8-frame walk sheet (strict 4x2 grid) off a #00FF00 chroma-key plate.

One generated sheet per angle; the seven side angles also produce their mirrored
opposite (360 - angle), which completes the 16 directions without extra renders.

    python tools/slice_anim.py --input walk_045.png --character male_plate_spear --angle 45 --mirror

Output: assets/sprites/<character>/walk_<angle>.png, 8 transparent frames in a row.
Frames are cut at equal cell sizes and never trimmed, so the shared foot baseline and
character scale stay identical across every angle.
"""

from __future__ import annotations

import argparse
from pathlib import Path

from PIL import Image

COLS, ROWS = 4, 2
FRAMES = COLS * ROWS
ROOT = Path(__file__).resolve().parents[1]
OUT_ROOT = ROOT / "assets" / "sprites"

# Pure green sits at (0, 255, 0). Anything with a strong green lead is keyed out;
# a weaker green lead is spill on an edge and only gets desaturated.
HARD_KEY_MIN_GREEN = 90
HARD_KEY_LEAD = 1.35
SPILL_LEAD = 1.12


def key_green(im: Image.Image) -> Image.Image:
    """Drop the chroma-key background and despill the fringe, keeping soft edges."""
    im = im.convert("RGBA")
    px = im.load()
    w, h = im.size
    cache: dict[tuple[int, int, int], tuple[int, int, int, int]] = {}
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            hit = cache.get((r, g, b))
            if hit is None:
                strongest = max(r, b)
                if g > strongest * HARD_KEY_LEAD and g >= HARD_KEY_MIN_GREEN:
                    hit = (0, 0, 0, 0)
                elif g > strongest * SPILL_LEAD:
                    # Kill the green cast on the outline instead of punching a hole.
                    hit = (r, min(g, strongest + 6), b, a)
                else:
                    hit = (r, g, b, a)
                cache[(r, g, b)] = hit
            px[x, y] = hit
    return im


def slice_cells(im: Image.Image) -> list[Image.Image]:
    w, h = im.size
    cw, ch = w // COLS, h // ROWS
    if cw == 0 or ch == 0:
        raise SystemExit(f"sheet too small: {w}x{h}")
    return [im.crop((c * cw, r * ch, (c + 1) * cw, (r + 1) * ch)) for r in range(ROWS) for c in range(COLS)]


def pack(frames: list[Image.Image]) -> Image.Image:
    cw, ch = frames[0].size
    out = Image.new("RGBA", (cw * len(frames), ch), (0, 0, 0, 0))
    for i, frame in enumerate(frames):
        out.paste(frame, (i * cw, 0))
    return out


def save(frames: list[Image.Image], character: str, angle: int) -> Path:
    dest = OUT_ROOT / character / f"walk_{angle:03d}.png"
    dest.parent.mkdir(parents=True, exist_ok=True)
    pack(frames).save(dest, format="PNG", optimize=True)
    return dest


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", type=Path, required=True)
    parser.add_argument("--character", required=True)
    parser.add_argument("--angle", type=int, required=True, choices=range(0, 181, 1))
    parser.add_argument("--mirror", action="store_true", help="also write the 360-angle opposite")
    args = parser.parse_args()

    with Image.open(args.input) as sheet:
        frames = slice_cells(key_green(sheet.copy()))

    written = [save(frames, args.character, args.angle)]
    if args.mirror:
        flipped = [frame.transpose(Image.Transpose.FLIP_LEFT_RIGHT) for frame in frames]
        written.append(save(flipped, args.character, 360 - args.angle))

    for path in written:
        print(f"{path.relative_to(ROOT)}: {len(frames)} frames, {frames[0].width}x{frames[0].height}")


if __name__ == "__main__":
    main()
