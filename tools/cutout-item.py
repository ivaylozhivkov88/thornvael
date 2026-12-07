"""Chroma-key cutout for item / armour art.

Removes a solid magenta (#FF00FF), green (#00FF00) or white background with a
Lab flood-fill from the border, stops on the dark contour, despills the 1-2 px
edge band and fits the result on a transparent square canvas.

Usage:
    python tools/cutout-item.py <src> <out.png> [--size 256] [--pad 8]
                                [--key auto|magenta|green|white]
                                [--keep-size] [--report]

Notes:
  * --key auto reads the 4 corner 16x16 blocks (ignoring already transparent
    pixels) and classifies magenta / green / white.
  * --keep-size keeps the source dimensions and only crops + centres the
    object on a transparent canvas (useful for body / armour layers).
  * white backgrounds are always removed with a flood-fill, never a global
    brightness threshold, so specular highlights inside the object survive.

Exit code 1 if the sanity check fails (a corner still has opaque pixels).
"""
from __future__ import annotations

import argparse
import sys

import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from skimage.color import rgb2lab

DELTA_E = 22.0          # max Lab distance from the key colour to still be background
DARK_STOP = 50.0        # Lab L below this is the object contour -> never background
EDGE_STOP = 25.0        # Sobel magnitude on 0..255 grey -> never background
FRINGE_ERODE = 1        # px eroded off the mask to drop the spilled halo
MIN_COMPONENT = 150     # px; smaller isolated blobs are noise
DESPILL_BAND = 2        # px band inside the mask that gets despilled
DESPILL_LIFT = 6        # key channel may exceed the others by this much
ALPHA_FLOOR = 12        # alpha below this becomes fully transparent

CANONICAL = {
    "magenta": np.array([255.0, 0.0, 255.0]),
    "green": np.array([0.0, 255.0, 0.0]),
    "white": np.array([255.0, 255.0, 255.0]),
}


def load_rgba(path: str) -> tuple[np.ndarray, np.ndarray]:
    """Return float RGB (H,W,3) and float alpha (H,W) 0..255."""
    im = Image.open(path).convert("RGBA")
    a = np.asarray(im, dtype=np.float32)
    return a[..., :3].copy(), a[..., 3].copy()


def _median_color(pixels: np.ndarray) -> np.ndarray:
    return np.median(pixels, axis=0)


def classify_color(rgb: np.ndarray) -> str:
    """Classify a flat colour as magenta / green / white (Lab/HSV heuristics)."""
    r, g, b = (float(v) for v in rgb)
    mx, mn = max(r, g, b), min(r, g, b)
    if mx == 0:
        return "magenta"
    sat = (mx - mn) / mx
    hue = 0.0
    if mx != mn:
        if mx == r:
            hue = (60.0 * ((g - b) / (mx - mn))) % 360.0
        elif mx == g:
            hue = 60.0 * ((b - r) / (mx - mn)) + 120.0
        else:
            hue = 60.0 * ((r - g) / (mx - mn)) + 240.0
    # magenta: high red+blue, low green (hue ~300)
    if r > 90 and b > 90 and g < 0.70 * min(r, b) and (min(r, b) - g) > 50:
        return "magenta"
    if hue >= 255 and hue <= 345 and sat > 0.25:
        return "magenta"
    # green: green dominant (hue 90..150)
    if g > 90 and (g - max(r, b)) > 50:
        return "green"
    if 75 <= hue <= 165 and sat > 0.25:
        return "green"
    # white / near-neutral bright
    if mn > 165 and (mx - mn) < 35:
        return "white"
    return "white" if sum((float(v) for v in rgb)) / 3.0 > 128 else "magenta"


def corner_colors(rgb: np.ndarray, alpha: np.ndarray, block: int = 16):
    """Median colour of each corner block, ignoring already-transparent pixels."""
    h, w = alpha.shape
    bs = max(1, min(block, h, w))
    boxes = {
        "tl": (0, 0),
        "tr": (0, w - bs),
        "bl": (h - bs, 0),
        "br": (h - bs, w - bs),
    }
    out = {}
    for name, (y0, x0) in boxes.items():
        blk = rgb[y0:y0 + bs, x0:x0 + bs]
        al = alpha[y0:y0 + bs, x0:x0 + bs]
        opaque = blk[al >= 128]
        out[name] = None if opaque.size == 0 else _median_color(opaque)
    return out


def measure_key(rgb, alpha):
    """Return (key_name, key_rgb, source). Uses corner blocks then border ring."""
    corners = corner_colors(rgb, alpha)
    votes: dict[str, list[np.ndarray]] = {}
    for col in corners.values():
        if col is not None:
            votes.setdefault(classify_color(col), []).append(col)
    if votes:
        name = max(votes, key=lambda k: len(votes[k]))
        return name, _median_color(np.stack(votes[name])), "corners"
    # Fallback: opaque pixels on the outer border ring.
    h, w = alpha.shape
    ring = np.zeros_like(alpha, dtype=bool)
    ring[:2, :] = ring[-2:, :] = True
    ring[:, :2] = ring[:, -2:] = True
    opaque = rgb[ring & (alpha >= 128)]
    if opaque.size == 0:
        return "magenta", CANONICAL["magenta"].copy(), "canonical"
    col = _median_color(opaque)
    return classify_color(col), col, "border"


def despill(rgb, key_name):
    """Neutralise the key channel in place (returns a new array)."""
    out = rgb.copy()
    r, g, b = out[..., 0], out[..., 1], out[..., 2]
    if key_name == "magenta":
        g6 = g + DESPILL_LIFT
        out[..., 0] = np.minimum(r, g6)
        out[..., 2] = np.minimum(b, g6)
    elif key_name == "green":
        cap = np.maximum(r, b) + DESPILL_LIFT
        out[..., 1] = np.minimum(g, cap)
    return out


def cutout(src: str, key: str) -> tuple[np.ndarray, np.ndarray, dict]:
    """Return (rgb, alpha, metrics) at the source resolution."""
    rgb, alpha = load_rgba(src)

    measured_name, measured_rgb, measured_src = measure_key(rgb, alpha)
    if key == "auto":
        key_name, key_rgb = measured_name, measured_rgb
    else:
        key_name = key
        key_rgb = measured_rgb if measured_name == key else CANONICAL[key].copy()

    lab = rgb2lab(rgb / 255.0)
    key_lab = rgb2lab((key_rgb / 255.0).reshape(1, 1, 3))[0, 0]
    de = np.linalg.norm(lab - key_lab, axis=2)

    grey = cv2.cvtColor(rgb.astype(np.uint8), cv2.COLOR_RGB2GRAY).astype(np.float32)
    gx = cv2.Sobel(grey, cv2.CV_32F, 1, 0, ksize=3)
    gy = cv2.Sobel(grey, cv2.CV_32F, 0, 1, ksize=3)
    grad = cv2.magnitude(gx, gy)

    passable = (de < DELTA_E) & (lab[..., 0] >= DARK_STOP) & (grad <= EDGE_STOP)

    # Flood fill: keep only passable components touching the outer border.
    lbl, n = ndi.label(passable, structure=np.ones((3, 3), bool))
    if n == 0:
        bg = np.zeros_like(passable)
    else:
        border = np.unique(np.concatenate([
            lbl[0, :], lbl[-1, :], lbl[:, 0], lbl[:, -1],
        ]))
        border = border[border > 0]
        bg = np.isin(lbl, border)

    mask = ~bg & (alpha >= ALPHA_FLOOR)

    # 1 px fringe cleanup, then drop dust, then close enclosed holes.
    mask = ndi.binary_erosion(mask, np.ones((3, 3), bool), iterations=FRINGE_ERODE)
    filled = ndi.binary_fill_holes(mask)
    holes = filled & ~mask
    # only holes that do not touch the (already removed) background survive
    hlbl, hn = ndi.label(holes)
    if hn:
        touch = np.unique(np.concatenate([
            hlbl[0, :], hlbl[-1, :], hlbl[:, 0], hlbl[:, -1],
        ]))
        drop = np.isin(hlbl, touch[touch > 0])
        holes &= ~drop
    mask = mask | holes

    lbl2, n2 = ndi.label(mask, structure=np.ones((3, 3), bool))
    if n2:
        sizes = ndi.sum(mask, lbl2, index=np.arange(1, n2 + 1))
        keep = np.concatenate([[0], (sizes >= MIN_COMPONENT).astype(np.int32)])
        removed = int(np.sum(sizes[sizes < MIN_COMPONENT]))
        mask = keep[lbl2].astype(bool)
    else:
        removed = 0

    # Despill only the inner band around the silhouette.
    band = mask & ~ndi.binary_erosion(mask, np.ones((3, 3), bool), iterations=DESPILL_BAND)
    rgb_out = despill(rgb, key_name)
    rgb_out[~band] = rgb[~band]          # keep the interior untouched
    rgb_out[~mask] = 0.0                  # background pixels get zero RGB

    a_out = np.where(mask, alpha, 0.0)
    a_out[a_out < ALPHA_FLOOR] = 0.0

    ys, xs = np.where(a_out > 0)
    if len(xs) == 0:
        bbox = (0, 0, 0, 0)
    else:
        bbox = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)

    metrics = {
        "src_size": (alpha.shape[1], alpha.shape[0]),
        "key": key_name,
        "key_rgb": tuple(round(float(v)) for v in key_rgb),
        "key_source": measured_src if (key == "auto" or key_name == measured_name) else "canonical",
        "bbox": bbox,
        "removed_px": removed,
        "despill_px": int(band.sum()),
        "transparent_pct": 100.0 * float(np.mean(a_out <= ALPHA_FLOOR)),
    }
    return rgb_out, a_out, metrics


def compose(rgb, alpha, size: int, pad: int, keep_size: bool,
            src_size: tuple[int, int]) -> Image.Image:
    """Crop to the object, centre it and (unless keep_size) fit it in size x size."""
    ys, xs = np.where(alpha > 0)
    if len(xs) == 0:
        out_size = src_size if keep_size else (size, size)
        return Image.new("RGBA", out_size)
    y0, y1 = int(ys.min()), int(ys.max()) + 1
    x0, x1 = int(xs.min()), int(xs.max()) + 1
    rgb = rgb[y0:y1, x0:x1]
    alpha = alpha[y0:y1, x0:x1]

    # Colour bleed so transparent pixels do not darken the LANCZOS filter.
    visible = alpha > 0
    if visible.any():
        mean = rgb[visible].mean(axis=0)
        rgb = rgb.copy()
        rgb[~visible] = mean

    im = Image.fromarray(
        np.dstack([np.clip(rgb, 0, 255).astype(np.uint8),
                   np.clip(np.rint(alpha), 0, 255).astype(np.uint8)]),
        "RGBA",
    )

    if keep_size:
        canvas = Image.new("RGBA", src_size, (0, 0, 0, 0))
        canvas.paste(im, ((canvas.width - im.width) // 2, (canvas.height - im.height) // 2))
        return canvas

    inner = max(1, size - 2 * pad)
    scale = min(inner / im.width, inner / im.height)
    nw = max(1, round(im.width * scale))
    nh = max(1, round(im.height * scale))
    im = im.resize((nw, nh), Image.LANCZOS)
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    canvas.paste(im, (pad + (inner - nw) // 2, pad + (inner - nh) // 2))
    return canvas


def sanity(im: Image.Image, block: int = 16) -> dict:
    a = np.asarray(im, dtype=np.uint8)[..., 3]
    h, w = a.shape
    bs = max(1, min(block, h, w))
    out = {}
    for name, (y0, x0) in {
        "tl": (0, 0), "tr": (0, w - bs), "bl": (h - bs, 0), "br": (h - bs, w - bs),
    }.items():
        out[name] = int(np.count_nonzero(a[y0:y0 + bs, x0:x0 + bs] > 20))
    return out


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description="Chroma-key cutout for game art")
    ap.add_argument("src")
    ap.add_argument("out")
    ap.add_argument("--size", type=int, default=256)
    ap.add_argument("--pad", type=int, default=8)
    ap.add_argument("--key", choices=["auto", "magenta", "green", "white"], default="auto")
    ap.add_argument("--keep-size", action="store_true")
    ap.add_argument("--report", action="store_true")
    args = ap.parse_args(argv)

    if args.pad < 0 or args.size <= 0:
        ap.error("--size must be > 0 and --pad >= 0")

    rgb, alpha, m = cutout(args.src, args.key)
    im = compose(rgb, alpha, args.size, args.pad, args.keep_size, m["src_size"])
    im.save(args.out)

    corners = sanity(im)
    a = np.asarray(im, dtype=np.uint8)[..., 3]
    ys, xs = np.where(a > 20)
    bbox = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1) if len(xs) else (0, 0, 0, 0)
    ch, cw = a.shape[0] // 2, a.shape[1] // 2
    center_opaque = int(a[ch, cw]) > 20
    transparent_pct = 100.0 * float(np.mean(a <= 20))

    fails = {k: v for k, v in corners.items() if v > 0}
    print(f"key={m['key']} rgb={m['key_rgb']} deltaE<{DELTA_E:.0f}")
    if args.report:
        print(f"src={m['src_size'][0]}x{m['src_size'][1]}  "
              f"src_bbox={m['bbox']}  removed_dust={m['removed_px']}px  "
              f"despill={m['despill_px']}px")
        print(f"out={im.width}x{im.height}  out_bbox={bbox}  "
              f"transparent={transparent_pct:.2f}%  center_opaque={center_opaque}")
        print(f"corners_alpha>20: " + " ".join(f"{k}={v}" for k, v in corners.items()))
    if fails:
        total = sum(fails.values())
        print(f"FAIL: {total} opaque px in corner blocks -> " +
              ", ".join(f"{k}:{v}" for k, v in fails.items()))
        return 1
    if args.report:
        print(f"PASS: corners clean, centre opaque={center_opaque}, "
              f"transparent={transparent_pct:.2f}%")
    return 0


if __name__ == "__main__":
    sys.exit(main())
