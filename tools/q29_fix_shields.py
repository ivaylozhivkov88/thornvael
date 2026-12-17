"""
Q29 follow-up: rebuild clean shield layers from the registered raw sheets (anchor_shields
output in doll-probe-limbs/batch-shields-anchored) with complete silhouettes:
- no interior holes (the old clean_shield_layer bit into shield paint)
- no body/skin slivers around the rim
- round shields: exact ellipse fitted to the right arc of the registered shield
- convex shields: flood from the transparent exterior blocked by the dark ink outline + steel rim
Writes the cleaned layers into public/townart/doll-anchored/{m,f}/ and the working copies into
public/townart/doll-probe-limbs/batch-shields-anchored/{m,f}/.
"""
import os, sys
from collections import deque

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..'))
sys.path.insert(0, os.path.join(ROOT, 'public', 'townart', 'doll-probe-limbs'))
sys.path.insert(0, os.path.join(ROOT, 'tools'))
import numpy as np
from PIL import Image, ImageFilter, ImageDraw
import anchor_shields as A
import paperdoll_fit_engine as E

PROBE = os.path.join(ROOT, 'public', 'townart', 'doll-probe-limbs', 'batch-shields-anchored')
ANCH = os.path.join(ROOT, 'public', 'townart', 'doll-anchored')
NAMES = ['shield-buckler-iron', 'shield-round-wood', 'shield-round-bronze', 'shield-heater-knight',
         'shield-kite-guard', 'shield-tower-pavise', 'shield-spiked-barbarian', 'shield-bone-necro']
ROUND = ('shield-buckler-iron', 'shield-round-wood', 'shield-round-bronze')

def dil(m, r):
    return np.array(Image.fromarray((m.astype(np.uint8) * 255), 'L').filter(ImageFilter.MaxFilter(2 * r + 1))) > 127

def largest_cc(mask):
    H, W = mask.shape
    vis = np.zeros_like(mask); best = []
    for sy, sx in zip(*np.nonzero(mask)):
        if vis[sy, sx]: continue
        comp = [(sy, sx)]; vis[sy, sx] = True; i = 0
        while i < len(comp):
            cy, cx = comp[i]; i += 1
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    ny, nx = cy + dy, cx + dx
                    if 0 <= ny < H and 0 <= nx < W and mask[ny, nx] and not vis[ny, nx]:
                        vis[ny, nx] = True; comp.append((ny, nx))
        if len(comp) > len(best): best = comp
    out = np.zeros_like(mask)
    if best:
        ys, xs = zip(*best); out[ys, xs] = True
    return out

def fill_holes(mask):
    return A.fill_interior_holes(mask)

def hull_mask(mask, pad=3):
    ys, xs = np.nonzero(mask)
    pts = sorted(set(zip(xs.tolist(), ys.tolist())))
    def cross(o, a, b): return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    lower = []
    for p in pts:
        while len(lower) >= 2 and cross(lower[-2], lower[-1], p) <= 0: lower.pop()
        lower.append(p)
    upper = []
    for p in reversed(pts):
        while len(upper) >= 2 and cross(upper[-2], upper[-1], p) <= 0: upper.pop()
        upper.append(p)
    im = Image.new('L', (597, 800), 0); ImageDraw.Draw(im).polygon(lower[:-1] + upper[:-1], fill=255)
    return dil(np.array(im) > 127, pad)

def rim_flood(pr, lum_thr=48, gray_sat=42):
    a = pr[:, :, 3]; rgb = pr[:, :, :3].astype(int)
    lum = 0.299 * rgb[:, :, 0] + 0.587 * rgb[:, :, 1] + 0.114 * rgb[:, :, 2]; sat = rgb.max(2) - rgb.min(2)
    trans = a == 0
    barrier = dil((a >= 128) & (lum < lum_thr), 1)
    rim = ((a >= 128) & (sat < gray_sat) & (lum >= lum_thr) & (lum < 210)) & dil(trans, 10)
    barrier = dil(barrier | rim, 1)
    passable = (a > 0) & (~barrier)
    H, W = 800, 597; vis = trans.copy()
    tp = np.zeros((H, W), bool)
    tp[1:, :] |= vis[:-1, :]; tp[:-1, :] |= vis[1:, :]; tp[:, 1:] |= vis[:, :-1]; tp[:, :-1] |= vis[:, 1:]
    seed = passable & tp; vis[seed] = True; q = deque(zip(*np.where(seed)))
    while q:
        cy, cx = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = cy + dy, cx + dx
            if 0 <= ny < H and 0 <= nx < W and passable[ny, nx] and not vis[ny, nx]:
                vis[ny, nx] = True; q.append((ny, nx))
    return (a > 0) & (~vis)

def fit_round(pr):
    from scipy.optimize import least_squares
    a = pr[:, :, 3]; fg = a > 0
    xr = np.full(800, -1)
    for y in range(800):
        xs = np.nonzero(fg[y])[0]
        if len(xs): xr[y] = xs.max()
    xmax = xr.max()
    rows = np.nonzero(xr >= xmax - 50)[0]
    X = xr[rows].astype(float); Y = rows.astype(float)
    # all round shields share the same vertical-ellipse aspect (ry ~ 1.29 rx)
    K = 1.29
    def res(p):
        cx, cy, rx = p
        ry = K * rx
        return ((X - cx) / rx) ** 2 + ((Y - cy) / ry) ** 2 - 1.0
    p0 = [xmax - 95.0, float(Y.mean()), 95.0]
    sol = least_squares(res, p0, bounds=([xmax - 150, 200, 50], [xmax - 45, 600, 130]), loss='soft_l1', f_scale=0.08)
    cx, cy, rx = sol.x
    ry = K * rx
    yy = np.arange(800)[:, None]; xx = np.arange(597)[None, :]
    mask = (((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2 <= 1.012) & fg
    return mask, (cx, cy, rx, ry)

def clean_shield(sex, name, pr):
    a = pr[:, :, 3]
    if name in ROUND:
        mask, params = fit_round(pr)
        print(f'  {sex} {name}: ellipse cx={params[0]:.1f} cy={params[1]:.1f} rx={params[2]:.1f} ry={params[3]:.1f}')
    elif sex == 'f' and name == 'shield-heater-knight':
        skin, shorts = E.is_skin_or_shorts_like(pr[:, :, :3])
        nonskin = (a >= 128) & (~(skin | shorts))
        core = largest_cc(nonskin)
        mask = (a > 0) & hull_mask(core, pad=14)
    else:
        mask = largest_cc(rim_flood(pr, lum_thr=48))
    mask = fill_holes(largest_cc(mask))
    out = np.zeros((800, 597, 4), np.uint8)
    out[mask, :3] = pr[mask, :3]
    out[mask, 3] = a[mask]
    out[out[..., 3] < 16] = 0
    return out

if __name__ == '__main__':
    for sex in ('m', 'f'):
        for name in NAMES:
            pr = np.array(Image.open(os.path.join(PROBE, sex, f'{name}.png')).convert('RGBA'))
            out = clean_shield(sex, name, pr)
            Image.fromarray(out, 'RGBA').save(os.path.join(ANCH, sex, f'{name}.png'))
            Image.fromarray(out, 'RGBA').save(os.path.join(PROBE, sex, f'{name}.png'))
            ys, xs = np.where(out[..., 3] > 0)
            solid = out[..., 3] >= 200
            holes = int((fill_holes(solid) & (~solid)).sum())
            print(f'{sex} {name}: {int((out[..., 3] > 0).sum())} px bbox ({xs.min()},{ys.min()},{xs.max()},{ys.max()}) holes={holes}')
