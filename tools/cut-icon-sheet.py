"""Cut one icon cell out of a 4x4 Gemini item-icon sheet (2048x2048) to a
transparent square PNG using a CIE-Lab / chroma-dominance flood fill.

Adapted from tools/cutout-item.py for the 16-per-sheet batches (`Диспозиция`:
cells 1-16, left to right, top to bottom). The generated sheets paint soft
magic glow over the chroma backdrop, so the background pass fills through the
key-dominant halo (stopping at the dark outline), and enclosed key-coloured
gaps (open rings, gaps between weapon blade and guard) are cleared as holes.

Usage:
    python tools/cut-icon-sheet.py <sheet.jpg> <cell 1-16> <out.png>
                                   [--key auto|green|magenta] [--size 128] [--pad 8]
"""
from __future__ import annotations

import argparse
import importlib.util
import sys
import tempfile
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from skimage.color import rgb2lab

_spec = importlib.util.spec_from_file_location("cutout_item", Path(__file__).with_name("cutout-item.py"))
cut = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(cut)

KEY_PASS = 12.0      # chroma dominance (0..255) above which backdrop/halo is passable
DARK_STOP = 30.0     # Lab L below this is the object's dark outline -> stop flood
HOLE_KEY = 80.0      # enclosed pixels with this much key dominance are backdrop holes
HOLE_L = 25.0        # ...if at least this bright (keeps dark outline / deep shadow)
MIN_COMPONENT = 150  # px; smaller islands are JPEG dust
EDGE_ERODE = 1       # px trimmed off the mask to drop the spilled halo
DESPILL_BAND = 2     # px inside the silhouette that gets despilled


def dominance(rgb: np.ndarray, key_name: str) -> np.ndarray:
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    if key_name == "green":
        return g - np.maximum(r, b)
    if key_name == "magenta":
        return np.minimum(r, b) - g
    return np.maximum(r, b) - np.minimum(r, b)


def cut_cell(src: str, key: str) -> tuple[np.ndarray, np.ndarray, dict]:
    rgb, alpha = cut.load_rgba(src)
    measured_name, measured_rgb, measured_src = cut.measure_key(rgb, alpha)
    if key == "auto":
        key_name, key_rgb = measured_name, measured_rgb
    else:
        key_name = key
        key_rgb = measured_rgb if measured_name == key else cut.CANONICAL[key].copy()

    k = dominance(rgb, key_name)
    lab = rgb2lab(rgb / 255.0)
    light = lab[..., 0]

    passable = (k > KEY_PASS) & (light >= DARK_STOP)
    lbl, n = ndi.label(passable, structure=np.ones((3, 3), bool))
    if n == 0:
        bg = np.zeros_like(passable)
    else:
        border = np.unique(np.concatenate([lbl[0, :], lbl[-1, :], lbl[:, 0], lbl[:, -1]]))
        border = border[border > 0]
        bg = np.isin(lbl, border)

    holes = (k > HOLE_KEY) & (light >= HOLE_L)
    mask = ~bg & ~holes & (alpha >= cut.ALPHA_FLOOR)
    mask = ndi.binary_erosion(mask, np.ones((3, 3), bool), iterations=EDGE_ERODE)

    l2, n2 = ndi.label(mask, structure=np.ones((3, 3), bool))
    if n2:
        sizes = ndi.sum(mask, l2, index=np.arange(1, n2 + 1))
        keep = np.concatenate([[0], (sizes >= MIN_COMPONENT).astype(np.int32)])
        mask = keep[l2].astype(bool)

    band = mask & ~ndi.binary_erosion(mask, np.ones((3, 3), bool), iterations=DESPILL_BAND)
    rgb_out = cut.despill(rgb, key_name)
    rgb_out[~band] = rgb[~band]
    rgb_out[~mask] = 0.0

    a_out = np.where(mask, alpha, 0.0)
    a_out[a_out < cut.ALPHA_FLOOR] = 0.0

    ys, xs = np.where(a_out > 0)
    bbox = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1) if len(xs) else (0, 0, 0, 0)
    metrics = {
        "src_size": (alpha.shape[1], alpha.shape[0]),
        "key": key_name,
        "key_rgb": tuple(round(float(v)) for v in key_rgb),
        "key_source": measured_src if (key == "auto" or key_name == measured_name) else "canonical",
        "bbox": bbox,
        "despill_px": int(band.sum()),
        "transparent_pct": 100.0 * float(np.mean(a_out <= cut.ALPHA_FLOOR)),
    }
    return rgb_out, a_out, metrics


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description="Cut one 4x4 sheet cell into a transparent item icon")
    ap.add_argument("sheet")
    ap.add_argument("cell", type=int, help="1-16, left to right, top to bottom")
    ap.add_argument("out")
    ap.add_argument("--key", choices=["auto", "magenta", "green"], default="auto")
    ap.add_argument("--size", type=int, default=128)
    ap.add_argument("--pad", type=int, default=8)
    ap.add_argument("--report", action="store_true")
    args = ap.parse_args(argv)

    if not 1 <= args.cell <= 16:
        ap.error("cell must be 1-16")
    sheet = Image.open(args.sheet).convert("RGB")
    col, row = (args.cell - 1) % 4, (args.cell - 1) // 4
    x0, x1 = round(col * sheet.width / 4), round((col + 1) * sheet.width / 4)
    y0, y1 = round(row * sheet.height / 4), round((row + 1) * sheet.height / 4)
    with tempfile.TemporaryDirectory() as tmpdir:
        tmp = Path(tmpdir) / "cell.png"
        sheet.crop((x0, y0, x1, y1)).save(tmp)
        rgb, alpha, m = cut_cell(str(tmp), args.key)

    im = cut.compose(rgb, alpha, args.size, args.pad, False, m["src_size"])
    Path(args.out).parent.mkdir(parents=True, exist_ok=True)
    im.save(args.out)

    arr = np.asarray(im, dtype=np.float32)
    if args.report:
        print(f"key={m['key']} rgb={m['key_rgb']} bbox={m['bbox']} despill={m['despill_px']}px "
              f"transparent={m['transparent_pct']:.1f}% -> {args.out} ({im.width}x{im.height})")
    a = arr[..., 3]
    corners = cut.sanity(im, block=min(16, max(1, args.pad)))
    # The dark outline sits on the silhouette, so the pad-sized outer corners must be transparent.
    fails = {k: v for k, v in corners.items() if v > 0}
    if fails:
        print(f"FAIL: opaque px in corner blocks -> {fails}")
        return 1
    if not (a > 20).any():
        print("FAIL: empty icon")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
