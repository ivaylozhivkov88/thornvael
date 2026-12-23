#!/usr/bin/env python3
"""Slice, chroma-key (#FF00FF), and foot-align all 4x4 sprite sheets in public/art/paket12/.

Processes all 4x4 directional sprite sheets (paket12-001..160, 462 sheets) while leaving
non-sprite contact sheets (paket12-161-*) untouched and listed under `contactSheets`
in public/art/paket12/manifest.json.

Usage:
    python tools/slice-paket12.py
    python tools/slice-paket12.py --dry-run --limit 10
"""

from __future__ import annotations

import argparse
import concurrent.futures
import json
import os
import re
from pathlib import Path
from typing import Any

import numpy as np
from PIL import Image
from scipy import ndimage

GRID_COLS = 4
GRID_ROWS = 4
DIRECTIONS = GRID_COLS * GRID_ROWS
BASELINE_RATIO = 0.97
TOP_MARGIN_RATIO = 0.015
SIDE_MARGIN_RATIO = 0.015

CLIP_ORDER = (
    "walk",
    "idle",
    "attack",
    "hit",
    "death",
    "special",
    "male",
    "female",
)
SHEET_RE = re.compile(r"^(paket12-\d+)-(.+)\.webp$")
CONTACT_PREFIX = "paket12-161-"


def key_magenta_cell(rgba_arr: np.ndarray) -> np.ndarray:
    """Remove #FF00FF chroma-key background with connected soft-edge spill suppression."""
    arr = rgba_arr.astype(np.float32)
    r, g, b, a = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2], arr[:, :, 3]

    dist = np.sqrt((r - 255.0) ** 2 + g ** 2 + (b - 255.0) ** 2)
    m = np.minimum(r, b) - g

    # 1. Global hard key for exact/near-exact #FF00FF (catches outer bg + enclosed gaps).
    hard_bg = (dist < 85.0) & (m > 120.0)

    # Flood-fill slightly softer magenta components connected to the cell border.
    soft_cand = (dist < 140.0) & (m > 75.0)
    lab, n_comp = ndimage.label(soft_cand)
    if n_comp > 0:
        border_labels = set(lab[0, :].tolist())
        border_labels.update(lab[-1, :].tolist())
        border_labels.update(lab[:, 0].tolist())
        border_labels.update(lab[:, -1].tolist())
        border_labels.discard(0)
        if border_labels:
            hard_bg |= np.isin(lab, list(border_labels))

    a[hard_bg] = 0.0
    r[hard_bg] = 0.0
    g[hard_bg] = 0.0
    b[hard_bg] = 0.0

    # 2. Identify edge band (3px around transparent bg) + connected magenta glow.
    bg_mask = a == 0.0
    m = np.minimum(r, b) - g
    glow_cand = ((m > 35.0) & (r > 150.0) & (b > 120.0)) | bg_mask
    lab_g, n_glow = ndimage.label(glow_cand)
    glow_touch = np.zeros_like(bg_mask)
    if n_glow > 0:
        bg_labs = set(np.unique(lab_g[bg_mask]).tolist())
        bg_labs.discard(0)
        if bg_labs:
            glow_touch = np.isin(lab_g, list(bg_labs)) & (~bg_mask)

    bright_enclosed_pink = (~bg_mask) & (m > 50.0) & (r > 180.0) & (b > 135.0)
    edge_band = (
        (ndimage.binary_dilation(bg_mask, iterations=3) & (~bg_mask))
        | glow_touch
        | bright_enclosed_pink
    )

    # Un-premultiply (255, 0, 255) on fringe/glow pixels while preserving interior color.
    fringe = edge_band & (m > 8.0)
    if np.any(fringe):
        k = np.clip((m[fringe] - 4.0) / 185.0, 0.0, 0.98)
        new_a = a[fringe] * (1.0 - k)
        denom = np.maximum(1.0 - k, 1e-4)
        nr = np.clip((r[fringe] - k * 255.0) / denom, 0.0, 255.0)
        ng = np.clip(g[fringe] / denom, 0.0, 255.0)
        nb = np.clip((b[fringe] - k * 255.0) / denom, 0.0, 255.0)

        kill = new_a < 10.0
        new_a[kill] = 0.0
        nr[kill] = 0.0
        ng[kill] = 0.0
        nb[kill] = 0.0
        r[fringe], g[fringe], b[fringe], a[fringe] = nr, ng, nb, new_a

    # 3. Immediate edge spill suppression so no pink halo remains.
    bg_mask2 = a == 0.0
    imm_edge = (
        (ndimage.binary_dilation(bg_mask2, iterations=2) & (~bg_mask2))
        | ((glow_touch | bright_enclosed_pink) & (~bg_mask2))
    )
    m2 = np.minimum(r, b) - g
    pink = imm_edge & (m2 > 4.0)
    if np.any(pink):
        spill = m2[pink] - 4.0
        r[pink] = np.clip(r[pink] - spill * 0.95, 0.0, 255.0)
        b[pink] = np.clip(b[pink] - spill * 0.95, 0.0, 255.0)

    out = np.stack([r, g, b, a], axis=-1)
    return np.clip(np.round(out), 0, 255).astype(np.uint8)


def despeckle_alpha(rgba_arr: np.ndarray, min_area: int = 3) -> np.ndarray:
    """Remove isolated tiny compression specks (<= min_area px) without touching main sprite."""
    solid = rgba_arr[:, :, 3] >= 16
    lab, n_comp = ndimage.label(solid)
    if n_comp <= 1:
        return rgba_arr
    counts = np.bincount(lab.ravel())
    keep_labels = np.where(counts > min_area)[0]
    keep_labels = keep_labels[keep_labels != 0]
    if len(keep_labels) == 0:
        return rgba_arr
    drop_mask = (lab > 0) & (~np.isin(lab, keep_labels))
    if np.any(drop_mask):
        out = rgba_arr.copy()
        out[drop_mask] = 0
        return out
    return rgba_arr


def tight_bbox(rgba_arr: np.ndarray, alpha_thresh: int = 24) -> tuple[int, int, int, int] | None:
    """Return tight (x0, y0, x1, y1) inclusive-exclusive bounds of opaque pixels."""
    ys, xs = np.where(rgba_arr[:, :, 3] >= alpha_thresh)
    if len(ys) == 0:
        ys, xs = np.where(rgba_arr[:, :, 3] > 0)
        if len(ys) == 0:
            return None
    return int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1


def process_sheet(task: tuple[str, int, int, bool]) -> dict[str, Any]:
    """Slice a 4x4 sheet, key #FF00FF, align foot pivot to baseline, and save RGBA WebP."""
    path_str, quality, method, dry_run = task
    path = Path(path_str)
    with Image.open(path) as im:
        w, h = im.size
        if w % GRID_COLS != 0 or h % GRID_ROWS != 0 or w != h:
            raise ValueError(f"{path.name}: expected square 4x4 sheet, got {w}x{h}")
        rgba_sheet = np.asarray(im.convert("RGBA"))

    cw = w // GRID_COLS
    ch = h // GRID_ROWS
    baseline_y = int(round(ch * BASELINE_RATIO))
    top_margin = max(2, int(round(ch * TOP_MARGIN_RATIO)))
    side_margin = max(2, int(round(cw * SIDE_MARGIN_RATIO)))

    keyed_crops: list[tuple[Image.Image | None, int, int]] = []
    max_bw, max_bh = 1, 1
    non_empty = 0

    for idx in range(DIRECTIONS):
        r = idx // GRID_COLS
        c = idx % GRID_COLS
        cell_arr = rgba_sheet[r * ch : (r + 1) * ch, c * cw : (c + 1) * cw]
        keyed = despeckle_alpha(key_magenta_cell(cell_arr))
        bbox = tight_bbox(keyed)
        if bbox is None:
            keyed_crops.append((None, 0, 0))
            continue
        x0, y0, x1, y1 = bbox
        bw, bh = x1 - x0, y1 - y0
        max_bw = max(max_bw, bw)
        max_bh = max(max_bh, bh)
        crop_im = Image.fromarray(keyed[y0:y1, x0:x1], mode="RGBA")
        keyed_crops.append((crop_im, bw, bh))
        non_empty += 1

    avail_w = max(1, cw - 2 * side_margin)
    avail_h = max(1, baseline_y - top_margin)
    scale = min(1.0, avail_w / max_bw, avail_h / max_bh)

    if not dry_run:
        out_sheet = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        for idx, (crop_im, bw, bh) in enumerate(keyed_crops):
            if crop_im is None:
                continue
            r = idx // GRID_COLS
            c = idx % GRID_COLS
            if scale < 1.0:
                nw = max(1, int(round(bw * scale)))
                nh = max(1, int(round(bh * scale)))
                sprite = crop_im.resize((nw, nh), Image.Resampling.LANCZOS)
            else:
                nw, nh = bw, bh
                sprite = crop_im
            # Align foot pivot (bottom-center of tight opaque bbox) to (cw/2, baseline_y).
            dest_x = c * cw + (cw - nw) // 2
            dest_y = r * ch + baseline_y - nh
            out_sheet.paste(sprite, (dest_x, dest_y), sprite)

        tmp_path = path.with_name(f".{path.stem}.tmp.webp")
        out_sheet.save(
            tmp_path,
            format="WEBP",
            lossless=False,
            quality=quality,
            alpha_quality=100,
            method=method,
        )
        os.replace(tmp_path, path)

    return {
        "file": path.name,
        "sheetSize": [w, h],
        "cellSize": [cw, ch],
        "pivot": [cw // 2, baseline_y],
        "baseline": baseline_y,
        "nonEmptyCells": non_empty,
        "emptyCells": DIRECTIONS - non_empty,
        "scale": round(scale, 4),
    }


def sort_clips(clips: list[str]) -> list[str]:
    """Sort clip names with canonical combat/idle clips first."""
    rank = {name: i for i, name in enumerate(CLIP_ORDER)}
    return sorted(clips, key=lambda c: (rank.get(c, len(CLIP_ORDER)), c))


def build_manifest(
    results: list[dict[str, Any]],
    contact_sheets: list[str],
    art_dir: Path,
) -> dict[str, Any]:
    """Construct manifest.json payload indexed by unit id (paket12-XXX)."""
    units_raw: dict[str, dict[str, dict[str, Any]]] = {}
    total_non_empty = 0
    total_empty = 0

    for res in results:
        total_non_empty += res["nonEmptyCells"]
        total_empty += res["emptyCells"]
        m = SHEET_RE.match(res["file"])
        if not m:
            raise ValueError(f"Unexpected sheet filename: {res['file']}")
        unit_id, clip = m.group(1), m.group(2)
        units_raw.setdefault(unit_id, {})[clip] = res

    units: dict[str, Any] = {}
    for unit_id in sorted(units_raw):
        clip_map = units_raw[unit_id]
        ordered_clips = sort_clips(list(clip_map.keys()))
        primary = clip_map[ordered_clips[0]]
        units[unit_id] = {
            "id": unit_id,
            "clips": ordered_clips,
            "files": {c: clip_map[c]["file"] for c in ordered_clips},
            "directions": DIRECTIONS,
            "grid": [GRID_COLS, GRID_ROWS],
            "cellSize": primary["cellSize"],
            "pivot": primary["pivot"],
            "baseline": primary["baseline"],
            "clipMeta": {
                c: {
                    "file": clip_map[c]["file"],
                    "sheetSize": clip_map[c]["sheetSize"],
                    "cellSize": clip_map[c]["cellSize"],
                    "pivot": clip_map[c]["pivot"],
                    "baseline": clip_map[c]["baseline"],
                    "nonEmptyCells": clip_map[c]["nonEmptyCells"],
                    "scale": clip_map[c]["scale"],
                }
                for c in ordered_clips
            },
        }

    total_bytes = sum(p.stat().st_size for p in art_dir.glob("*.webp"))
    return {
        "version": 1,
        "paket": 12,
        "generatedBy": "tools/slice-paket12.py",
        "directions": DIRECTIONS,
        "grid": [GRID_COLS, GRID_ROWS],
        "baselineRatio": BASELINE_RATIO,
        "totalUnits": len(units),
        "totalSheets": len(results),
        "totalNonEmptyCells": total_non_empty,
        "totalEmptyCells": total_empty,
        "totalWebpBytes": total_bytes,
        "contactSheets": sorted(contact_sheets),
        "units": units,
    }


def main() -> None:
    root = Path(__file__).resolve().parents[1]
    default_dir = root / "public" / "art" / "paket12"

    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dir", type=Path, default=default_dir, help="Target paket12 directory")
    parser.add_argument("--quality", type=int, default=90, help="WebP quality (default: 90)")
    parser.add_argument("--method", type=int, default=4, help="WebP compression method (default: 4)")
    parser.add_argument("--jobs", type=int, default=max(1, min(8, (os.cpu_count() or 4))), help="Worker processes")
    parser.add_argument("--limit", type=int, default=0, help="Process only first N sheets (for testing)")
    parser.add_argument("--dry-run", action="store_true", help="Analyze sheets without modifying files")
    args = parser.parse_args()

    art_dir: Path = args.dir
    all_webp = sorted(art_dir.glob("paket12-*.webp"))
    contact_sheets = [p.name for p in all_webp if p.name.startswith(CONTACT_PREFIX)]
    sprite_paths = [p for p in all_webp if not p.name.startswith(CONTACT_PREFIX)]

    if args.limit > 0:
        sprite_paths = sprite_paths[: args.limit]

    tasks = [(str(p), args.quality, args.method, args.dry_run) for p in sprite_paths]
    results: list[dict[str, Any]] = []
    errors: list[str] = []

    if args.jobs > 1 and len(tasks) > 1:
        with concurrent.futures.ProcessPoolExecutor(max_workers=args.jobs) as pool:
            for fut in concurrent.futures.as_completed(
                {pool.submit(process_sheet, t): t[0] for t in tasks}
            ):
                try:
                    results.append(fut.result())
                except Exception as exc:  # noqa: BLE001
                    errors.append(f"{exc}")
    else:
        for t in tasks:
            try:
                results.append(process_sheet(t))
            except Exception as exc:  # noqa: BLE001
                errors.append(f"{exc}")

    if errors:
        raise SystemExit(f"{len(errors)} error(s) occurred:\n" + "\n".join(errors[:20]))

    results.sort(key=lambda r: r["file"])
    manifest = build_manifest(results, contact_sheets, art_dir)

    if not args.dry_run:
        manifest_path = art_dir / "manifest.json"
        manifest_path.write_text(json.dumps(manifest, indent=1) + "\n", encoding="utf-8")

    total_dir_bytes = sum(p.stat().st_size for p in art_dir.iterdir() if p.is_file())
    print(
        f"Processed {manifest['totalSheets']} sprite sheets ({manifest['totalUnits']} units), "
        f"skipped {len(contact_sheets)} contact sheets (paket12-161-*). "
        f"Non-empty cells: {manifest['totalNonEmptyCells']}/{manifest['totalSheets'] * DIRECTIONS} "
        f"(empty: {manifest['totalEmptyCells']}). "
        f"Errors: 0. "
        f"Disk size of {art_dir}: {total_dir_bytes / (1024 * 1024):.2f} MB ({total_dir_bytes} bytes)."
    )


if __name__ == "__main__":
    main()
