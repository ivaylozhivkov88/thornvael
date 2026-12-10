#!/usr/bin/env python3
"""Crunch semi-transparent alpha and boost local contrast/brightness on unit sprites.

Processes all non-mask PNGs in game/public/sprites/*.png (skipping *-mask.png).
After crunching alpha the paired *-mask.png is trimmed to the new silhouette,
so tools/check-atlases.mjs (mask must sit inside the colour alpha) stays green.

--masks-only trims existing masks without touching the colour sheets.
"""

from __future__ import annotations

import glob
import os
import sys
import numpy as np
from PIL import Image

SPRITES_DIR = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "public", "sprites")
)

ALPHA_LOW = 50.0
ALPHA_HIGH = 110.0
BRIGHTNESS = 1.25
CONTRAST = 1.18


def mask_path_for(path: str) -> str:
    return path[:-4] + "-mask.png"


def sync_mask(path: str) -> int:
    """Drop mask pixels that the colour sheet no longer covers (alpha == 0)."""
    mask_path = mask_path_for(path)
    if not os.path.exists(mask_path):
        return 0
    color = np.array(Image.open(path).convert("RGBA"), dtype=np.uint8)
    mask = np.array(Image.open(mask_path).convert("RGBA"), dtype=np.uint8)
    if color.shape != mask.shape:
        raise SystemExit(f"{mask_path}: mask size differs from {os.path.basename(path)}")
    dropped = int(((mask[:, :, 3] > 0) & (color[:, :, 3] == 0)).sum())
    if not dropped:
        return 0
    keep = color[:, :, 3] > 0
    mask[~keep] = 0
    Image.fromarray(mask, mode="RGBA").save(mask_path, format="PNG", optimize=True)
    return dropped


def process_sprite(path: str) -> dict[str, float]:
    img = Image.open(path).convert("RGBA")
    arr = np.array(img, dtype=np.float32)

    a = arr[:, :, 3]
    nz_before = a > 0
    mean_alpha_before = float(a[nz_before].mean()) if nz_before.any() else 0.0
    semi_before = float(((a > 0) & (a < 255)).sum()) / max(1, int(nz_before.sum())) * 100.0
    rgb_mean_before = float(arr[nz_before, :3].mean()) if nz_before.any() else 0.0

    # Crunch semi-transparent alpha: <50 -> 0, >=110 -> 255, linear ramp 50..110
    new_a = np.where(
        a < ALPHA_LOW,
        0.0,
        np.where(
            a >= ALPHA_HIGH,
            255.0,
            (a - ALPHA_LOW) / (ALPHA_HIGH - ALPHA_LOW) * 255.0,
        ),
    )
    nz_after = new_a > 0

    rgb = arr[:, :, :3].copy()
    if nz_after.any():
        rgb[nz_after] = rgb[nz_after] * BRIGHTNESS
        mean_rgb = float(rgb[nz_after].mean())
        rgb[nz_after] = (rgb[nz_after] - mean_rgb) * CONTRAST + mean_rgb
        rgb = np.clip(rgb, 0.0, 255.0)
    rgb[~nz_after] = 0.0

    out = np.dstack([rgb, new_a]).round().clip(0, 255).astype(np.uint8)
    Image.fromarray(out, mode="RGBA").save(path, format="PNG", optimize=True)

    mean_alpha_after = float(new_a[nz_after].mean()) if nz_after.any() else 0.0
    semi_after = float(((new_a > 0) & (new_a < 255)).sum()) / max(1, int(nz_after.sum())) * 100.0
    rgb_mean_after = float(out[nz_after, :3].mean()) if nz_after.any() else 0.0

    return {
        "alpha_before": mean_alpha_before,
        "alpha_after": mean_alpha_after,
        "semi_before": semi_before,
        "semi_after": semi_after,
        "rgb_before": rgb_mean_before,
        "rgb_after": rgb_mean_after,
    }


def main() -> int:
    files = sorted(
        f
        for f in glob.glob(os.path.join(SPRITES_DIR, "*.png"))
        if not f.endswith("-mask.png")
    )
    if not files:
        print(f"No sprite PNGs found in {SPRITES_DIR}", file=sys.stderr)
        return 1

    if "--masks-only" in sys.argv[1:]:
        total = 0
        for path in files:
            total += sync_mask(path)
        print(f"Trimmed {total} mask pixels outside the colour silhouette in {len(files)} sheets.")
        return 0

    print(f"Processing {len(files)} sprite PNGs in {SPRITES_DIR}...")
    all_stats = []
    for path in files:
        name = os.path.basename(path)
        stats = process_sprite(path)
        sync_mask(path)
        all_stats.append((name, stats))
        if name == "archer.png":
            print(
                f"  [archer.png] alpha: {stats['alpha_before']:.2f} -> {stats['alpha_after']:.2f} | "
                f"semi%: {stats['semi_before']:.2f}% -> {stats['semi_after']:.2f}% | "
                f"rgb_mean: {stats['rgb_before']:.2f} -> {stats['rgb_after']:.2f}"
            )

    avg_a_before = sum(s["alpha_before"] for _, s in all_stats) / len(all_stats)
    avg_a_after = sum(s["alpha_after"] for _, s in all_stats) / len(all_stats)
    avg_s_before = sum(s["semi_before"] for _, s in all_stats) / len(all_stats)
    avg_s_after = sum(s["semi_after"] for _, s in all_stats) / len(all_stats)
    print(
        f"Done ({len(all_stats)} files). Avg mean_nz_alpha: {avg_a_before:.2f} -> {avg_a_after:.2f} | "
        f"Avg semi%: {avg_s_before:.2f}% -> {avg_s_after:.2f}%"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
