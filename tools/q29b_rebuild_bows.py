"""Q29 part 2: rebuild bow/crossbow Dual-Z layers (organic arm + real grip + proportional scale).

Works on the registered raw generated cell (rawreg 597x800) and writes everything to a staging
folder first; `--publish` copies the final PNGs into public/townart/doll-anchored/{m,f}/ in one
pass (so the dev server never serves a half-built state).

Layers per design:
  - arm layer   : full generated arm (shoulder -> elbow -> forearm -> hand) with organic contour,
                  width/centre normalised to the base arm across the join rows, soft feather at
                  the shoulder; drawn under armour (z=15, or 41 when a shield is worn).
  - front layer : bow art scaled about the grip (limbs shortened, grip band untouched) with the
                  raw hand/fingers composited on top so the fist genuinely wraps the handle.
"""
import os, sys, json, math, shutil
from collections import deque

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..'))
sys.path.insert(0, HERE)
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi
import paperdoll_fit_engine as E

TOWNART = E.TOWNART_DIR
ANCH = os.path.join(TOWNART, 'doll-anchored')
PROBE = os.path.join(TOWNART, 'doll-probe-limbs')
RAWDIR = os.path.join(PROBE, 'raw-batches')
WORK = os.path.join(ROOT, '.planning', 'doll-fit-check', 'q29b')
STAGE = os.path.join(WORK, 'staging')

SHEETS = [
    ('bows_f.jpg', 2, 3, 'f', True),
    ('bows_m.jpg', 2, 3, 'm', True),
    ('crossbows_f.jpg', 1, 4, 'f', False),
    ('crossbows_m.jpg', 1, 4, 'm', False),
]
# target bow heights on the 800px canvas (limbs shortened about the grip, fist stays full size)
BOW_TARGET = {
    'bow-short-hunting': 360,
    'bow-composite-recurved': 390,
    'bow-elven-ranger': 410,
    'bow-long-yew': 420,
    'bow-steel-war': 405,
    'bow-bone-necro': 400,
    'crossbow-light-wood': 235,
    'crossbow-heavy-arbalest': 235,
    'crossbow-repeater': 235,
    'crossbow-dark-rune': 235,
}
# new cut rows for the shared cutouts (base hanging arm removed from here down to its old end)
CUT_ROW = {
    ('m', 'left'): 288, ('f', 'left'): 292,
    ('m', 'right'): 289, ('f', 'right'): 279,
}

_cache = {}
def reg_raw(sex, name, sheet, rows, cols, idx):
    key = (sex, name)
    if key in _cache:
        return _cache[key]
    path = os.path.join(WORK, 'rawreg', sex, name + '.png')
    if os.path.exists(path):
        arr = np.array(Image.open(path).convert('RGBA'))
    else:
        a = E.build_base_anatomy(sex)
        cells = E.slice_grid(os.path.join(RAWDIR, sheet), rows, cols)
        cell = E.colorkey_magenta(cells[idx])
        arr, _mae = E.register_cell_to_base(cell, a)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        Image.fromarray(arr, 'RGBA').save(path)
    _cache[key] = arr
    return arr

def base_img(sex):
    key = ('base', sex)
    if key not in _cache:
        _cache[key] = np.array(Image.open(os.path.join(TOWNART, 'doll-new', 'warrior-%s-base.png' % sex)).convert('RGBA'))
    return _cache[key]

def dil(mask, r=1):
    return ndi.binary_dilation(mask, structure=np.ones((3, 3), dtype=bool), iterations=r)

def row_runs(row, x0=0, x1=None, min_len=2):
    if x1 is None:
        x1 = len(row)
    runs = []; start = None
    for x in range(x0, x1):
        if row[x] and start is None:
            start = x
        if (not row[x] or x == x1 - 1) and start is not None:
            e = x - 1 if not row[x] else x
            if e - start + 1 >= min_len:
                runs.append((start, e))
            start = None
    return runs

def edge_curve(reg, is_bow, y_lo=240, y_hi=660):
    """Generated torso boundary T(y) on rows where the generated torso and bent arm/weapon
    have a clear gap. Bows: right edge of torso run; crossbows: left edge."""
    a = reg[..., 3] > 24
    H, W = a.shape
    T = np.full(H, -1, dtype=np.int32)
    for y in range(y_lo, y_hi):
        row = a[y]
        if not row[280]:
            xs = np.where(row[230:330])[0]
            if len(xs) == 0:
                continue
            x0 = 230 + int(xs[len(xs) // 2])
        else:
            x0 = 280
        l = x0
        while l > 0 and row[l - 1]:
            l -= 1
        r = x0
        while r < W - 1 and row[r + 1]:
            r += 1
        if is_bow:
            gap = 0; x = r + 1
            while x < W and not row[x]:
                gap += 1; x += 1
            if 2 <= gap <= 16 and r < 385 and x < W and row[x]:
                T[y] = r
        else:
            gap = 0; x = l - 1
            while x >= 0 and not row[x]:
                gap += 1; x -= 1
            if 2 <= gap <= 16 and l > 190 and x >= 0 and row[x]:
                T[y] = l
    return T

def extract(reg, sex, is_bow):
    H, W = reg.shape[:2]
    fg = reg[..., 3] > 16
    T = edge_curve(reg, is_bow)
    valid = T > 0
    if not valid.any():
        raise RuntimeError('no torso edge found')
    vy = np.where(valid)[0]
    first_valid = int(vy.min())
    Tf = np.interp(np.arange(H), vy, T[vy]).astype(np.int32)
    Tf[:first_valid] = Tf[first_valid]
    # median smoothing (7 rows) where valid
    Ts = Tf.copy()
    for y in range(first_valid, int(vy.max()) + 1):
        lo, hi = max(first_valid, y - 3), min(H, y + 4)
        Ts[y] = int(np.median(Tf[lo:hi]))
    Tf = Ts
    ys = np.arange(H)[:, None]
    xs = np.arange(W)[None, :]

    # arm-side corridor: from torso edge to the right/left for the arm rows; below the hand the
    # raw body's hip/leg is excluded by the body contour from the base body (same pose)
    base = base_img(sex)
    ba = base[..., 3] > 24
    if is_bow:
        arm_side = (xs >= Tf[:, None] + 2)
    else:
        arm_side = (xs <= Tf[:, None] - 2)
    body_right = np.zeros(H, dtype=np.int32)
    body_left = np.zeros(H, dtype=np.int32)
    for y in range(H):
        # run containing the right leg / left leg centre
        row = ba[y]
        xc = 350 if is_bow else 280
        if not row[xc]:
            xs_ = np.where(row[230:400])[0]
            if len(xs_):
                xc = 230 + int(xs_[len(xs_) // 2])
            else:
                continue
        l = xc
        while l > 0 and row[l - 1]:
            l -= 1
        r = xc
        while r < W - 1 and row[r + 1]:
            r += 1
        body_right[y] = r
        body_left[y] = l
    y_top_join = first_valid - 22
    if is_bow:
        # above the armpit gap the shoulder/torso merges with the arm in the raw cell; the bow's
        # upper limb lives safely to the right of both (>= x 425), so split the corridor:
        arm_corridor = arm_side & (ys >= y_top_join)
        bow_upper = (xs >= 425) & (ys < y_top_join)
        A = fg & (arm_corridor | bow_upper)
    else:
        A = fg & arm_side & (ys >= y_top_join)
    # below the hand rows: block raw body legs (only bow/string beyond body contour)
    hand_guess = 398 if is_bow else 470
    if is_bow:
        A &= (ys < hand_guess) | (xs >= body_right[:, None] + 4)
    else:
        A &= (ys < hand_guess) | (xs <= body_left[:, None] - 6)

    rgb = reg[..., :3].astype(np.float32)
    r_, g_, b_ = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    skin = (r_ > 112) & (g_ > 68) & (b_ > 28) & (r_ > g_ + 26) & (g_ > b_ + 15) & ((r_ + g_ + b_) / 3.0 > 104)
    skinA = A & skin

    # forearm+hand skin component seeded at the upper arm (just below the armpit gap)
    seed = skinA & (ys >= first_valid + 4) & (ys <= first_valid + 26)
    if is_bow:
        seed &= (xs >= Tf[:, None] + 6) & (xs <= Tf[:, None] + 46)
    else:
        seed &= (xs <= Tf[:, None] - 6) & (xs >= Tf[:, None] - 46)
    if not seed.any():
        raise RuntimeError('no arm skin seed')
    lbl, n = ndi.label(skinA, structure=np.ones((3, 3), dtype=np.int32))
    ids, _ = np.unique(lbl[seed], return_counts=True)
    ids = ids[ids > 0]
    if len(ids) == 0:
        raise RuntimeError('no skin label at seed')
    best = max(ids, key=lambda i: int((lbl == i).sum()))
    forearm_comp = lbl == best
    sy, sx = np.where(forearm_comp)

    hand_comp = None
    if is_bow:
        # the raw art paints dark outlines between fingers + a wrist band, splitting the fist
        # skin into several small blobs: collect all skin inside a tight ROI around the wrist end
        fxmax, fymax = int(sx.max()), int(sy.max())
        wx, wy = fxmax, fymax
        roi = (xs >= wx - 6) & (xs <= wx + 78) & (ys >= wy - 40) & (ys <= wy + 42)
        hand_comp = skinA & roi
        # only keep blobs close to the wrist/fist (drop isolated specks far right)
        if hand_comp.sum() > 0:
            lbl2, n2 = ndi.label(hand_comp, structure=np.ones((3, 3), dtype=np.int32))
            xx_all = np.zeros_like(hand_comp)
            if n2 > 0:
                cnt = np.bincount(lbl2.ravel()); cnt[0] = 0
                keep_ids = [i for i in range(1, n2 + 1) if cnt[i] >= 8]
                if keep_ids:
                    hand_comp = np.isin(lbl2, keep_ids)
    arm_skin = forearm_comp | (hand_comp if hand_comp is not None else False)
    # grow the arm skin through shaded shoulder skin / dark crease lines (geodesic, capped so it
    # cannot creep far into the bow art); then bridge the wrist band and knuckle outlines
    skin_hb, _shorts_b = E.is_skin_or_shorts_like(reg[..., :3])
    lum = 0.299 * r_ + 0.587 * g_ + 0.114 * b_
    top_limit = first_valid + (8 if is_bow else 55)
    grow_top = A & fg & (skin | skin_hb | (lum < 90)) & (ys <= top_limit)
    arm_grow = arm_skin | (dil(arm_skin, 1) & grow_top)
    for _ in range(56):
        nxt = arm_grow | (dil(arm_grow, 1) & grow_top)
        if int(nxt.sum()) == int(arm_grow.sum()):
            break
        arm_grow = nxt
    # absorb the arm's own dark contour along the whole arm (few px), never far into the bow
    grow_edge = A & fg & ((lum < 90) | skin_hb)
    arm_grow = arm_grow | (dil(arm_grow, 1) & grow_edge)
    arm_grow = arm_grow | (dil(arm_grow, 1) & grow_edge)
    arm_grow = arm_grow | (dil(arm_grow, 1) & grow_edge)
    closed = ndi.binary_closing(arm_grow, structure=np.ones((3, 3), dtype=bool), iterations=4)
    arm_core = dil(closed, 2) & A & fg
    arm_core = ndi.binary_fill_holes(arm_core) & A & fg

    # hand centre
    if is_bow and hand_comp is not None and hand_comp.sum() >= 40:
        hy_, hx_ = np.where(hand_comp)
        hx = float((hx_.min() + hx_.max()) / 2.0)
        hy = float((hy_.min() + hy_.max()) / 2.0)
        rx, ry = 34, 31
    elif is_bow:
        xm = int(sx.max())
        sel = sx >= xm - 22
        hx, hy = float(sx[sel].mean()) + 20.0, float(sy[sel].mean())
        rx, ry = 34, 31
    else:
        ym = int(sy.max())
        sel = (sy >= ym - 34) & (sy <= ym)
        hx, hy = float(sx[sel].mean()), float(sy[sel].mean())
        rx, ry = 32, 30
    disk = ((xs - hx) / rx) ** 2 + ((ys - hy) / ry) ** 2 <= 1.0
    # all generated pixels of the fist (fingers, knuckle outline, handle between fingers)
    hand_zone = A & disk & fg
    arm_mask = (arm_core | hand_zone) & A
    arm_mask_aa = dil(arm_mask, 1) & A & fg

    # bow pixels: arm-side generated pixels not belonging to the arm/fist. Below the hand the
    # raw body's hip/legs must be dropped, but the bow tip is painted IN FRONT of the leg, so
    # only body-hued pixels inside the base leg silhouette are removed and components connected
    # to the bow above the hand are kept.
    skin_h2, shorts_h2 = E.is_skin_or_shorts_like(reg[..., :3])
    below = ys >= hand_guess
    # bow corridor below the hand: beyond the base leg silhouette (+ small margin so the bow tip
    # painted in front of the leg stays), raw body-hued pixels inside the corridor are dropped.
    edge_below = np.zeros(H, dtype=np.int32)
    last_e = None
    for y in range(hand_guess, H):
        if y < 740:
            br = [r for r in row_runs(ba[y], 120, 580) if r[1] >= 225 and r[0] <= 365]
            if br:
                cand = max(r[1] for r in br) if is_bow else min(r[0] for r in br)
                if last_e is None or abs(cand - last_e) <= 14:
                    last_e = cand
        edge_below[y] = last_e if last_e is not None else (375 if is_bow else 232)
    for y in range(0, hand_guess):
        edge_below[y] = edge_below[hand_guess]
    # raw leg skin blobs below the hand; drop pixels near them (leg outline/shadows) outside the
    # bow-tip overlap zone
    leg_skin = np.zeros_like(fg)
    lbl_leg, n_leg = ndi.label(fg & below & skin, structure=np.ones((3, 3), dtype=np.int32))
    if n_leg > 0:
        cnt_leg = np.bincount(lbl_leg.ravel())
        big = [i for i in range(1, n_leg + 1) if cnt_leg[i] >= 1200]
        if big:
            leg_skin = np.isin(lbl_leg, big)
    leg_near = dil(leg_skin, 3) & below
    below_bow = below & (ys < 700)
    if is_bow:
        margin = np.where(ys >= 560, 1, 4)
        tip_ok = (ys >= 555) & (ys < 700) & (lum < 95)
        below_corr = fg & below_bow & (xs >= edge_below[:, None] + margin) & (xs <= 570) & ~(skin | shorts_h2) & (~leg_near | tip_ok)
    else:
        below_corr = fg & below_bow & (xs <= edge_below[:, None] - 3) & (xs >= 20) & ~(skin | shorts_h2) & ~leg_near
    C = ((A & ~below) | below_corr) & fg & ~dil(arm_core, 2)
    if is_bow:
        # above the forearm rows only the bow/string corridor (>= x 432) is bow; the raw torso
        # side / armpit shading of the shoulder patch must never leak into the bow layer
        C &= ~((ys < 342) & (xs < 432))
    # keep every bow/string pixel of the corridor (string dashes are small components);
    # drop only 1px specks
    lbl3, n3 = ndi.label(C, structure=np.ones((3, 3), dtype=np.int32))
    if n3 > 0:
        cnt3 = np.bincount(lbl3.ravel()); cnt3[0] = 0
        bow_mask = np.isin(lbl3, np.where(cnt3 >= 2)[0])
    else:
        bow_mask = np.zeros_like(fg)

    # wrist split for the hand overlay (front layer, over armour)
    if is_bow:
        wrist = xs >= (hx - 27)
    else:
        wrist = ys >= (hy - 26)
    hand_overlay_mask = arm_mask_aa & wrist
    return {
        'A': A, 'arm_core': arm_core, 'arm_mask': arm_mask_aa, 'hand_overlay_mask': hand_overlay_mask,
        'bow_mask': bow_mask, 'hand': (hx, hy), 'T': Tf, 'y_join': first_valid,
        'forearm_comp': forearm_comp, 'hand_comp': hand_comp,
    }

def arm_normalisation(sex, is_bow, info, cut_row):
    """Per-row horizontal affine that maps the raw generated arm onto the base arm silhouette
    for the join rows, fading back to the raw arm's own contour below the cut row."""
    base = base_img(sex)
    ba = base[..., 3] > 24
    H, W = ba.shape
    y_join = info['y_join']
    reg = info.get('_reg')
    # raw arm runs per row (from arm_mask or A minus bow on arm-side rows)
    arm_raw = info['arm_mask']
    def base_arm_run(y):
        if is_bow:
            rr = row_runs(ba[y], 330, 440)
            rr = [r for r in rr if r[1] < 435]
            return rr[-1] if rr else None
        else:
            rr = row_runs(ba[y], 150, 250)
            return rr[0] if rr else None
    y_lo = y_join
    y_hi = min(H - 1, y_join + 80)
    cx_b = {}; hw_b = {}; cx_r = {}; hw_r = {}
    first_b = None; first_r = None
    for y in range(y_join, y_hi + 1):
        # raw arm run: run of arm_raw closest to the base arm centre
        rr = row_runs(arm_raw[y], 100, 560)
        bb = base_arm_run(y)
        if bb is not None:
            first_b = ((bb[0] + bb[1]) / 2.0, (bb[1] - bb[0] + 1) / 2.0)
        if rr and first_b is not None:
            r = min(rr, key=lambda q: abs((q[0] + q[1]) / 2.0 - first_b[0]))
            cand = ((r[0] + r[1]) / 2.0, (r[1] - r[0] + 1) / 2.0)
            # ignore runs that are clearly torso/shoulder leftovers in the top rows
            if first_r is None or abs(cand[1] - first_r[1]) < 14 or y > y_join + 12:
                first_r = cand
        if first_b is not None and first_r is not None:
            cx_b[y] = first_b[0]; hw_b[y] = first_b[1]
            cx_r[y] = first_r[0]; hw_r[y] = first_r[1]
    if not cx_b or not cx_r:
        # fallback: no normalisation
        for y in range(H):
            cx_b[y] = 388.0; hw_b[y] = 17.0; cx_r[y] = 388.0; hw_r[y] = 17.0
        return cx_b, hw_b, cx_r, hw_r
    y0 = min(cx_b.keys())
    first_bv = (cx_b[y0], hw_b[y0]); first_rv = (cx_r[y0], hw_r[y0])
    last_bv = first_bv; last_rv = first_rv
    for y in range(H):
        if y in cx_b:
            last_bv = (cx_b[y], hw_b[y]); last_rv = (cx_r[y], hw_r[y])
        else:
            cx_b[y], hw_b[y] = (first_bv if y < y0 else last_bv)
            cx_r[y], hw_r[y] = (first_rv if y < y0 else last_rv)
    return cx_b, hw_b, cx_r, hw_r

def remap_arm(arm_rgba, norm, is_bow, cut_row, y_top, fade=28.0):
    """Apply the row-wise horizontal affine to arm/hand pixels (only the upper arm rows)."""
    cx_b, hw_b, cx_r, hw_r = norm
    H, W = arm_rgba.shape[:2]
    out = arm_rgba.copy()
    arr = arm_rgba.astype(np.float32)
    a = arr[..., 3:4] / 255.0
    prem = np.concatenate([arr[..., :3] * a, arr[..., 3:4]], axis=-1)
    ys_mod = list(range(y_top, min(H, int(cut_row + fade) + 1)))
    X = np.arange(W, dtype=np.float64)
    for y in ys_mod:
        if y > cut_row:
            t = min(1.0, (y - cut_row) / fade)
            t = t * t * (3 - 2 * t)
        else:
            t = 0.0
        dx = (cx_b[y] - cx_r[y]) * (1 - t)
        s = (hw_b[y] / max(1.0, hw_r[y]))
        s = 1.0 + (s - 1.0) * (1 - t)
        # dest x -> source x : x_dst = cx_r + dx + (x_src - cx_r)*s
        x_src = cx_r[y] + ((X - cx_r[y] - dx) / max(0.2, s))
        ok = (x_src >= 0) & (x_src <= W - 1)
        xs0 = np.floor(x_src[ok]).astype(np.int32)
        fx = x_src[ok] - xs0
        x0c = np.clip(xs0, 0, W - 1); x1c = np.clip(xs0 + 1, 0, W - 1)
        val = prem[y, x0c] * (1 - fx)[:, None] + prem[y, x1c] * fx[:, None]
        row = np.zeros((W, 4), dtype=np.float32)
        row[ok] = val
        prem[y] = row
    al = prem[..., 3:4]
    rgb = np.where(al > 1.0, prem[..., :3] * (255.0 / np.maximum(al, 1.0)), 0.0)
    res = np.round(np.concatenate([np.clip(rgb, 0, 255), np.clip(al, 0, 255)], axis=-1)).astype(np.uint8)
    res[res[..., 3] <= 3] = 0
    return res

def feather_arm_top(arm_rgba, y_top, y_full, y_soft_x_end, is_bow, soft_x=14.0):
    H, W = arm_rgba.shape[:2]
    out = arm_rgba.copy()
    X = np.arange(W, dtype=np.float32)
    for y in range(y_top, min(H, y_full + 1)):
        t = (y - y_top) / float(max(1, y_full - y_top))
        ts = t * t * (3 - 2 * t)
        row = out[y].astype(np.float32)
        a = row[:, 3] * ts
        if y <= y_soft_x_end:
            nz = np.where(a > 0)[0]
            if len(nz):
                if is_bow:
                    d = X - nz.min()
                else:
                    d = nz.max() - X
                tt = np.clip(d / soft_x, 0.0, 1.0)
                a *= tt * tt * (3 - 2 * tt)
        out[y] = np.round(np.concatenate([row[:, :3], a[:, None]], axis=-1)).astype(np.uint8)
    out[:y_top, :, 3] = 0
    return out

def warp_bow_rgba(bow_rgba, grip, s, rg=27.0, ramp=22.0):
    """Scale bow limbs toward the grip: identity inside |dy|<=rg, smooth to factor s beyond rg+ramp."""
    if abs(s - 1.0) < 1e-4:
        return bow_rgba.copy()
    gx, gy = grip
    H, W = bow_rgba.shape[:2]
    yy = np.arange(H, dtype=np.float64) - gy
    ad = np.abs(yy)
    t = np.clip((ad - rg) / ramp, 0.0, 1.0)
    sm = t * t * (3 - 2 * t)
    k = 1.0 + (s - 1.0) * sm
    yd = gy + yy * k
    order = np.argsort(yd)
    yds = yd[order]; yss = np.arange(H, dtype=np.float64)[order]
    arr = bow_rgba.astype(np.float32)
    a = arr[..., 3:4] / 255.0
    prem = np.concatenate([arr[..., :3] * a, arr[..., 3:4]], axis=-1)
    X = np.arange(W, dtype=np.float64)
    Y = np.arange(H, dtype=np.float64)
    inrange = (Y >= yds[0]) & (Y <= yds[-1])
    src_y = np.interp(Y, yds, yss)
    dys = Y - gy
    src_dy = src_y - gy
    with np.errstate(divide='ignore', invalid='ignore'):
        kratio = np.where(np.abs(dys) > 1e-6, src_dy / dys, 1.0)
    out = np.zeros((H, W, 4), dtype=np.float32)
    for yi in range(H):
        if not inrange[yi]:
            continue
        sy = src_y[yi]
        kr = kratio[yi]
        sx = gx + (X - gx) * kr
        ok = (sx >= 0) & (sx <= W - 1)
        if not ok.any():
            continue
        y0 = int(math.floor(sy)); fy = sy - y0
        x0 = np.floor(sx[ok]).astype(np.int32)
        fx = sx[ok] - x0
        y1 = min(y0 + 1, H - 1)
        x0c = np.clip(x0, 0, W - 1); x1c = np.clip(x0 + 1, 0, W - 1)
        p00 = prem[y0, x0c]; p01 = prem[y0, x1c]; p10 = prem[y1, x0c]; p11 = prem[y1, x1c]
        top = p00 * (1 - fx)[:, None] + p01 * fx[:, None]
        bot = p10 * (1 - fx)[:, None] + p11 * fx[:, None]
        val = top * (1 - fy) + bot * fy
        out[yi, ok] = val
    al = np.clip(out[..., 3:4], 0, 255)
    rgb = np.where(al > 1.0, out[..., :3] * (255.0 / np.maximum(al, 1.0)), 0.0)
    res = np.round(np.concatenate([np.clip(rgb, 0, 255), al], axis=-1)).astype(np.uint8)
    res[res[..., 3] <= 3] = 0
    return res

def build_cutouts():
    """Rebuild the shared arm cutouts with the earlier cut row so the base hanging arm ends
    exactly where the generated arm (already width-normalised to the base arm) takes over."""
    import q29_fix_doll_fit as Q29
    outs = {}
    for sex in ('m', 'f'):
        a = E.build_base_anatomy(sex)
        base = np.array(a['im'])
        sides = {}
        for side, key in (('left', ('m' if sex == 'm' else 'f', 'left')), ('right', (sex, 'right'))):
            a2 = dict(a); a2['y_cut'] = CUT_ROW[('m' if sex == 'm' else 'f', 'left' if side == 'left' else 'right')]
            ms = Q29.old_arm_masks(sex, a2, base)
            sides[side] = ms[side]
        both = sides['left'][1].copy()
        both[sides['right'][0]] = 0
        d = os.path.join(STAGE, 'doll-anchored', sex)
        os.makedirs(d, exist_ok=True)
        for side in ('left', 'right'):
            final, cut, _ = sides[side]
            er = np.zeros((800, 597, 4), dtype=np.uint8); er[final] = E.BG_RGBA
            Image.fromarray(er, 'RGBA').save(os.path.join(d, f'_{side}_arm_eraser.png'))
            Image.fromarray(cut, 'RGBA').save(os.path.join(d, f'_{side}_arm_cutout.png'))
        Image.fromarray(both, 'RGBA').save(os.path.join(d, '_both_arm_cutout.png'))
        outs[sex] = sides
    return outs

# ---------------------------------------------------------------- extra unique arts (doll-new)
# (item name, art stem, kind, target height, grip (x,y) in art px, axis tilt deg, grip point on axis)
EXTRA_ARTS = [
    ('Fen-Poacher\'s Yew', 'fen-poachers-yew', 'bow', 345, (18, 110), 2.5),
    ('Bracken Wind-Reader', 'bracken-wind-reader', 'bow', 350, (22, 105), 3.2),
    ('Tax-Collector\'s Recurve', 'tax-collectors-recurve', 'bow', 350, (24, 100), 10.4),
    ('Gale-Rigging Composite', 'gale-rigging-composite', 'bow', 360, (225, 265), 45.0),
    ('Willow-Creek String', 'willow-creek-string', 'bow', 375, (210, 250), 43.4),
    ('Sedge-Bank Recurve', 'sedge-bank-recurve', 'bow', 380, (262, 238), 39.4),
    ('Ember-Glass Windpiercer', 'ember-glass-windpiercer', 'bow', 390, (205, 350), 46.0),
    ('Ash-Draft Greatbow', 'ash-draft-greatbow', 'bow', 400, (265, 365), 36.7),
    ('Caldera Glass Greatbow', 'caldera-glass-greatbow', 'bow', 400, (260, 395), 36.9),
    ('Salt-Mirage Longbow', 'salt-mirage-longbow', 'bow', 415, (240, 325), 36.1),
    ('Toll-Tower Prod', 'toll-tower-prod', 'xbow', 235, (540, 110), 50.6),
    ('Harborwall Winch-Arbalest', 'harborwall-winch-arbalest', 'xbow', 235, (560, 110), 48.4),
]
GENERIC = {'bow': 'bow-short-hunting', 'xbow': 'crossbow-heavy-arbalest'}

def affine_sample(src_rgba, src_grip, out_w, out_h, dest_grip, angle_rad, scale):
    """Inverse-map the art onto out_w x out_h: rotate CCW by angle_rad about src_grip, scale,
    place src_grip at dest_grip. One bilinear premultiplied resample."""
    H, W = src_rgba.shape[:2]
    arr = src_rgba.astype(np.float32)
    a = arr[..., 3:4] / 255.0
    prem = np.concatenate([arr[..., :3] * a, arr[..., 3:4]], axis=-1)
    ca, sa = math.cos(angle_rad), math.sin(angle_rad)
    X = np.arange(out_w, dtype=np.float32)[None, :] - dest_grip[0]
    Y = np.arange(out_h, dtype=np.float32)[:, None] - dest_grip[1]
    rx = (X * ca - Y * sa) / scale + src_grip[0]
    ry = (X * sa + Y * ca) / scale + src_grip[1]
    ok = (rx >= 0) & (rx <= W - 1) & (ry >= 0) & (ry <= H - 1)
    out = np.zeros((out_h, out_w, 4), dtype=np.float32)
    if ok.any():
        x0 = np.floor(rx[ok]).astype(np.int32); fx = (rx[ok] - x0)[:, None]
        y0 = np.floor(ry[ok]).astype(np.int32); fy = (ry[ok] - y0)[:, None]
        x1 = np.clip(x0 + 1, 0, W - 1); y1 = np.clip(y0 + 1, 0, H - 1)
        p00 = prem[y0, x0]; p01 = prem[y0, x1]; p10 = prem[y1, x0]; p11 = prem[y1, x1]
        val = (p00 * (1 - fx) + p01 * fx) * (1 - fy) + (p10 * (1 - fx) + p11 * fx) * fy
        out[ok] = val
    al = np.clip(out[..., 3:4], 0, 255)
    rgb = np.where(al > 1.0, out[..., :3] * (255.0 / np.maximum(al, 1.0)), 0.0)
    res = np.round(np.concatenate([np.clip(rgb, 0, 255), al], axis=-1)).astype(np.uint8)
    res[res[..., 3] <= 3] = 0
    return res

def transform_art(art_rgba, grip, tilt_deg, target_tilt, target_h, dest_grip):
    a = math.radians(tilt_deg - target_tilt)
    # measure rotated height at scale 1 on a large scratch canvas
    big = 1300
    tmp = affine_sample(art_rgba, grip, big, big, (big / 2, big / 2), a, 1.0)
    bb = bbox_of(tmp[..., 3] > 8)
    Hrot = bb[3] - bb[1] + 1 if bb else 1
    s = target_h / float(Hrot)
    return affine_sample(art_rgba, grip, 597, 800, dest_grip, a, s), s, Hrot

def build_extra_art(item, stem, kind, target_h, grip, tilt_deg, generic):
    is_bow = kind == 'bow'
    art_path = os.path.join(TOWNART, 'doll-new', 'weapon--%s.png' % stem)
    art = np.array(Image.open(art_path).convert('RGBA'))
    hx, hy = generic['hand']
    tgt_tilt = 12.0 if is_bow else 18.0
    bow_w, s, Hrot = transform_art(art, grip, tilt_deg, tgt_tilt, target_h, (hx, hy))
    # hand grip overlay: fingers + outlines (no handle pixels) from the generic raw arm
    hand = np.zeros_like(generic['rawreg'])
    hm = generic['hand_grip_mask']
    hand[hm] = generic['reggen'][hm]
    front = Image.fromarray(bow_w, 'RGBA')
    front.alpha_composite(Image.fromarray(hand, 'RGBA'))
    front_arr = np.array(front)
    arm = generic['arm']
    comp = Image.fromarray(arm, 'RGBA'); comp.alpha_composite(Image.fromarray(front_arr, 'RGBA'))
    return {'arm': arm, 'front': front_arr, 'combined': np.array(comp), 'scale': s, 'Hrot': Hrot,
            'bow_bbox': bbox_of(bow_w[..., 3] > 0)}

def generic_arm(sex, kind):
    name = GENERIC[kind]
    reg = reg_raw(sex, name, ('bows_%s.jpg' if kind == 'bow' else 'crossbows_%s.jpg') % sex,
                  2 if kind == 'bow' else 1, 3 if kind == 'bow' else 4,
                  (E.BOW_NAMES if kind == 'bow' else E.XBOW_NAMES).index(name))
    res = build_anchored_design(sex, name, reg, kind == 'bow', BOW_TARGET[name])
    info = res['info']
    is_bow = kind == 'bow'
    xs = np.arange(597)[None, :]; ys = np.arange(800)[:, None]
    if is_bow:
        wrist = xs >= (info['hand'][0] - 27)
    else:
        wrist = ys >= (info['hand'][1] - 26)
    # fingers: strict arm skin grown a little (no handle gaps) + outlines, in the distal wrist zone
    rgb = reg[..., :3].astype(np.float32)
    r_, g_, b_ = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    skin = (r_ > 112) & (g_ > 68) & (b_ > 28) & (r_ > g_ + 26) & (g_ > b_ + 15) & ((r_ + g_ + b_) / 3.0 > 104)
    if is_bow:
        fingers = info['hand_comp'] if info['hand_comp'] is not None else np.zeros_like(skin)
        forearm_tail = info['forearm_comp']
    else:
        fingers = np.zeros_like(skin)
        forearm_tail = info['forearm_comp']
    # closed distal skin: forearm distal part + fingers, then dilate 2 to include outlines
    dist = forearm_tail | fingers
    # restrict to wrist zone to keep only the hand
    dist &= wrist
    closed = ndi.binary_closing(dist, structure=np.ones((3, 3), dtype=bool), iterations=3)
    hg = dil(closed, 2) & (reg[..., 3] > 16)
    # make sure it stays inside the generic arm mask (so no bow pixels leak in)
    hg &= info['arm_mask']
    return {'arm': res['arm'], 'hand': info['hand'], 'hand_grip_mask': hg, 'rawreg': reg, 'reggen': reg}

def bow_bbox_height(mask):
    ysg = np.where(mask.any(axis=1))[0]
    return int(ysg.max() - ysg.min() + 1) if len(ysg) else 0

def bbox_of(mask):
    ys, xs = np.where(mask)
    if len(xs) == 0:
        return None
    return (int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max()))

_anats = {}
def anat_for(sex):
    if sex not in _anats:
        _anats[sex] = E.build_base_anatomy(sex)
    return _anats[sex]

def full_weapon_from_raw(sex, name, reg, is_bow):
    """Complete weapon silhouette from the registered raw cell (lower limb/stave where it crosses
    the leg + reconstructed bowstring), NOT the fragmented corridor mask used for the arm split."""
    a = anat_for(sex)
    if name in (E.BOW_NAMES if is_bow else E.XBOW_NAMES):
        if is_bow:
            _ua, _front, pure = E.extract_bow_clean(reg, a)
        else:
            _ua, _front, pure = E.extract_crossbow_clean(reg, a)
        return pure
    return None

def build_anchored_design(sex, name, reg, is_bow, target_h):
    info = extract(reg, sex, is_bow)
    info['_reg'] = reg
    cut_row = CUT_ROW[(sex, 'left' if is_bow else 'right')]
    norm = arm_normalisation(sex, is_bow, info, cut_row)
    pure = full_weapon_from_raw(sex, name, reg, is_bow)
    if pure is not None:
        bow_rgba = pure.copy()
        # the hand overlay (same raw coordinates, hand rows are below the remap fade) redraws the
        # fist + handle on top of the front layer; drop the duplicate raw arm/fist pixels here
        bow_rgba[info['arm_mask']] = 0
    else:
        bow_rgba = np.zeros_like(reg)
        bow_rgba[info['bow_mask']] = reg[info['bow_mask']]
    hx, hy = info['hand']
    H0 = bow_bbox_height(bow_rgba[..., 3] > 0)
    if target_h and H0 > 0:
        lo, hi = 0.4, 1.0
        for _ in range(26):
            mid = (lo + hi) / 2
            wb = warp_bow_rgba(bow_rgba, (hx, hy), mid)
            h = bow_bbox_height(wb[..., 3] > 0)
            if h > target_h:
                hi = mid
            else:
                lo = mid
        s = (lo + hi) / 2
    else:
        s = 1.0
    bow_w = warp_bow_rgba(bow_rgba, (hx, hy), s)
    # arm layer: raw arm masked, remapped to base contour over the join, top feather
    arm_raw = np.zeros_like(reg)
    m = info['arm_mask']
    arm_raw[m] = reg[m]
    y_top = cut_row - 26
    arm_rem = remap_arm(arm_raw, norm, is_bow, cut_row, y_top)
    arm_layer = feather_arm_top(arm_rem, y_top, cut_row, info['y_join'] + 4, is_bow)
    # hand overlay (front): take from the *remapped* arm so wrist/hand stays continuous
    hand = np.zeros_like(reg)
    hm = info['hand_overlay_mask']
    # hand zone lies below the remap fade on bows; for crossbows hand is low too
    hand[hm] = arm_rem[hm]
    front = Image.fromarray(bow_w, 'RGBA')
    front.alpha_composite(Image.fromarray(hand, 'RGBA'))
    front_arr = np.array(front)
    comp = Image.fromarray(arm_layer, 'RGBA'); comp.alpha_composite(Image.fromarray(front_arr, 'RGBA'))
    return {'arm': arm_layer, 'front': front_arr, 'combined': np.array(comp), 'scale': s, 'H0': H0,
            'hand': (hx, hy), 'bow_bbox': bbox_of(bow_w[..., 3] > 0), 'info': info, 'arm_raw': arm_raw}

if __name__ == '__main__':
    import argparse
    ap = argparse.ArgumentParser()
    ap.add_argument('--test', nargs='*', default=None)
    args = ap.parse_args()
    names = args.test or ['bow-steel-war', 'bow-bone-necro', 'crossbow-heavy-arbalest']
    for name in names:
        is_bow = not name.startswith('crossbow')
        for sex in ('m', 'f'):
            if is_bow:
                sheet, rows, cols, idx = 'bows_%s.jpg' % sex, 2, 3, E.BOW_NAMES.index(name)
            else:
                sheet, rows, cols, idx = 'crossbows_%s.jpg' % sex, 1, 4, E.XBOW_NAMES.index(name)
            reg = reg_raw(sex, name, sheet, rows, cols, idx)
            res = build_anchored_design(sex, name, reg, is_bow, BOW_TARGET.get(name, 0))
            info = res['info']
            print(sex, name, 'scale', round(res['scale'], 3), 'H0', res['H0'], 'hand', tuple(round(v, 1) for v in res['hand']),
                  'bbox', res['bow_bbox'], 'y_join', info['y_join'], 'armpx', int(info['arm_mask'].sum()), 'bowpx', int(info['bow_mask'].sum()))
            d = os.path.join(WORK, 'test'); os.makedirs(d, exist_ok=True)
            Image.fromarray(res['arm'], 'RGBA').save(os.path.join(d, f'{sex}-{name}--arm.png'))
            Image.fromarray(res['front'], 'RGBA').save(os.path.join(d, f'{sex}-{name}--front.png'))
            dbg = reg.copy()
            dbg[info['bow_mask'], :3] = (np.array([0, 200, 0]) * 0.45 + reg[info['bow_mask'], :3] * 0.55).astype(np.uint8)
            dbg[info['arm_mask'], :3] = (np.array([220, 40, 40]) * 0.45 + reg[info['arm_mask'], :3] * 0.55).astype(np.uint8)
            dbg[info['hand_overlay_mask'], :3] = (np.array([40, 80, 240]) * 0.4 + reg[info['hand_overlay_mask'], :3] * 0.6).astype(np.uint8)
            b = Image.new('RGBA', (597, 800), (35, 35, 45, 255)); b.alpha_composite(Image.fromarray(dbg, 'RGBA'))
            b.convert('RGB').crop((80, 200, 560, 460)).resize((960, 520)).save(os.path.join(d, f'{sex}-{name}-masks.png'))
            if not os.path.exists(os.path.join(STAGE, 'doll-anchored', sex, '_left_arm_cutout.png')):
                build_cutouts()
            cut = Image.open(os.path.join(STAGE, 'doll-anchored', sex, '_left_arm_cutout.png' if is_bow else '_right_arm_cutout.png')).convert('RGBA')
            bg = Image.new('RGBA', cut.size, (38, 44, 54, 255)); bg.alpha_composite(cut)
            bg.alpha_composite(Image.fromarray(res['arm'], 'RGBA'))
            bg.alpha_composite(Image.fromarray(res['front'], 'RGBA'))
            bg.convert('RGB').save(os.path.join(d, f'{sex}-{name}-render.png'))
