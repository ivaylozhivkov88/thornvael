"""Fit a full-body champion figure to the same canvas/height as the other townart portraits.
Usage: python tools/fit-champion.py <src.png> <out name e.g. portrait-necromancer-m.png>
Removes the plain background by edge flood-fill, crops, scales to H=955 and bottom-centres on 788x1056."""
import sys
from collections import deque

import numpy as np
from PIL import Image

W, H, FIG_H, BOTTOM = 788, 1056, 955, 1030
src, name = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB')
a = np.asarray(im).astype(int)
h, w, _ = a.shape
bg = np.median(np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]]), axis=0)
close = (np.abs(a - bg).sum(axis=2) < 60)
seen = np.zeros((h, w), bool)
dq = deque()
for x in range(w):
    dq += [(0, x), (h - 1, x)]
for y in range(h):
    dq += [(y, 0), (y, w - 1)]
while dq:
    y, x = dq.popleft()
    if y < 0 or x < 0 or y >= h or x >= w or seen[y, x] or not close[y, x]:
        continue
    seen[y, x] = True
    dq += [(y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)]
from scipy import ndimage
lab, n = ndimage.label(close & ~seen)
if n:
    sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
    for i, sz in enumerate(sizes, 1):
        if sz > 12000:
            seen |= lab == i
alpha = np.where(seen, 0, 255).astype(np.uint8)
rgba = Image.fromarray(np.dstack([a.astype(np.uint8), alpha]), 'RGBA')
box = rgba.split()[3].getbbox()
fig = rgba.crop(box)
s = FIG_H / fig.height
fig = fig.resize((max(1, round(fig.width * s)), FIG_H), Image.LANCZOS)
out = Image.new('RGBA', (W, H), (0, 0, 0, 0))
out.paste(fig, ((W - fig.width) // 2, BOTTOM - FIG_H), fig)
out.save(f'public/townart/{name}')
print('saved', name, fig.size)
