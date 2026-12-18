"""Q82: remove the leftover body/hip/leather strip (and the top leather strap) that the old
shield masks kept around the left rim of the non-round shields.

The strip sits OUTSIDE the shield's own rim/ink outline: warm/dark body texture. We flood it
from the transparent exterior through warm, smooth pixels (gradient barrier stops at the
shield's rim), then drop the remaining thin dark/warm protrusion components found by comparing
the mask against its morphological opening. Round shields (ellipse-fit) are left untouched.
Writes the cleaned layers into public/townart/doll-anchored/{m,f}/.
"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage
from collections import deque

HERE = os.path.dirname(os.path.abspath(__file__))
ANCH = os.path.join(HERE, '..', 'public', 'townart', 'doll-anchored')
PROBE = os.path.join(HERE, '..', 'public', 'townart', 'doll-probe-limbs', 'batch-shields-anchored')
H, W = 800, 597
CONVEX = ['shield-heater-knight', 'shield-kite-guard', 'shield-tower-pavise', 'shield-spiked-barbarian', 'shield-bone-necro']
P = dict(lt=132, sat=24, gt=85, gr=0.735)
# leftover leather-roll bulges outside the rim: (y0, y1, x_top, y_top, x_bot, y_bot) rim edge line
NUBS = {
    ('f', 'shield-kite-guard'): [(396, 436, 326, 392, 344, 442)],
    ('f', 'shield-tower-pavise'): [(404, 450, 329, 404, 344, 452)],
    ('f', 'shield-bone-necro'): [(390, 440, 334, 385, 349, 435)],
    ('m', 'shield-tower-pavise'): [(412, 450, 318, 412, 333, 452)],
}


def disk(r):
    y, x = np.ogrid[-r:r + 1, -r:r + 1]
    return x * x + y * y <= r * r


def largest(mask, conn=3):
    lab, n = ndimage.label(mask, structure=np.ones((conn, conn)))
    if not n:
        return mask
    sz = np.bincount(lab.ravel())
    return lab == (np.argmax(sz[1:]) + 1)


def clean(im, sex, name):
    a = im[..., 3].astype(np.float32)
    rgb = im[..., :3].astype(np.float32)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    lum = 0.299 * r + 0.587 * g + 0.114 * b
    sat = rgb.max(2) - rgb.min(2)
    m = a > 0
    if not m.any():
        return im
    gx = np.zeros((H, W), np.float32)
    gy = np.zeros((H, W), np.float32)
    gx[:, 1:-1] = np.abs(rgb[:, 2:, :] - rgb[:, :-2, :]).max(axis=2)
    gy[1:-1, :] = np.abs(rgb[2:, :, :] - rgb[:-2, :, :]).max(axis=2)
    grad = np.maximum(gx, gy)
    body = (sat >= P['sat']) & (lum < P['lt']) & ((r - b) > 14) & (g < P['gr'] * r)
    passable = m & body & (grad < P['gt'])
    passable |= m & (a < 255) & (grad < 120)
    trans = a == 0
    seed = passable & ndimage.binary_dilation(trans, iterations=1) & body
    vis = trans.copy()
    q = deque()
    ys, xs = np.nonzero(seed)
    for y, x in zip(ys, xs):
        vis[y, x] = True
        q.append((y, x))
    while q:
        cy, cx = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (1, -1), (-1, 1), (-1, -1)):
            ny, nx = cy + dy, cx + dx
            if 0 <= ny < H and 0 <= nx < W and passable[ny, nx] and not vis[ny, nx]:
                vis[ny, nx] = True
                q.append((ny, nx))
    keep = m & ~(m & vis & passable)
    keep = largest(ndimage.binary_opening(keep, structure=disk(3)))
    keep = ndimage.binary_fill_holes(keep)
    # second pass: drop thin dark/warm protrusion components left along the rim
    core = largest(ndimage.binary_opening(keep, structure=disk(14)))
    resid = keep & ~core
    lab, n = ndimage.label(resid, structure=np.ones((3, 3)))
    drop = np.zeros_like(keep)
    if n:
        for i in range(1, n + 1):
            comp = lab == i
            cnt = int(comp.sum())
            if cnt < 4 or cnt > 450:
                continue
            cys, cxs = np.nonzero(comp)
            mean = rgb[comp].mean(axis=0)
            mr, mg, mb = float(mean[0]), float(mean[1]), float(mean[2])
            ml = 0.299 * mr + 0.587 * mg + 0.114 * mb
            dark_brown = ml < 52 and (mr - mb) >= 8
            warm_top = (mr - mb) >= 35 and (mr - mg) >= 20 and ml < 165 and cxs.max() < 400
            if dark_brown or warm_top:
                drop |= comp
    keep &= ~drop
    keep = largest(keep)
    keep = ndimage.binary_fill_holes(keep)
    # third pass: peel the remaining leather-roll nubs that hug the outside of the rim
    # (each nub is a convex bulge left of the dark rim edge; coordinates in the 597x800 canvas)
    for (y0, y1, x_top, y_top, x_bot, y_bot) in NUBS.get((sex, name), ()):
        for y in range(y0, y1 + 1):
            line = x_top + (x_bot - x_top) * (y - y_top) / float(y_bot - y_top)
            seg = np.arange(0, int(round(line)) - 1)
            warm = keep[y, seg] & ((lum[y, seg] < 105) | ((r[y, seg] - b[y, seg]) > 16))
            keep[y, seg[warm]] = False
    keep = largest(keep)
    keep = ndimage.binary_fill_holes(keep)
    out = np.zeros_like(im)
    out[keep] = im[keep]
    out[out[..., 3] < 8] = 0
    return out


if __name__ == '__main__':
    for sex in ('m', 'f'):
        for name in CONVEX:
            src = np.array(Image.open(os.path.join(ANCH, sex, f'{name}.png')).convert('RGBA'))
            out = clean(src, sex, name)
            Image.fromarray(out, 'RGBA').save(os.path.join(ANCH, sex, f'{name}.png'), optimize=True)
            print(sex, name, int((src[..., 3] > 0).sum()), '->', int((out[..., 3] > 0).sum()))
