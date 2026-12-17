"""
Q29 doll fit fix: rebuild Dual-Z cutout bases + bow/crossbow `--arm.png` layers.

- Eraser/cutout: the old hanging forearm+hand of the base body is removed into
  `_left_arm_cutout.png` / `_right_arm_cutout.png` / `_both_arm_cutout.png` (full base body
  with that arm made transparent; where the old hand was drawn over the hip/shorts in front
  of the body silhouette the tiny hole is inpainted from the body above/below). Runtime swaps
  the base image to the cutout instead of painting an opaque #20202a blob over the scene.
  `_*_arm_eraser.png` keeps the legacy silhouette (the exact removed pixels) for tooling/dev.
- Arm layers: re-extracted from the raw generated sheets with the full organic generated arm
  (from the armpit y=266 down to the forearm split y=348) instead of the old core-zone-clipped
  rectangle; colour-matched to the base upper arm and feathered at the top join.
"""
import os, sys
from collections import deque

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import numpy as np
from PIL import Image, ImageFilter
import paperdoll_fit_engine as E

OUT_ANCH = os.path.join(E.TOWNART_DIR, 'doll-anchored')
OUT_PROBE = os.path.join(E.LIMBS_DIR)
BG_RGBA = E.BG_RGBA

SHEETS = [
    ('bows_f.jpg', 2, 3, 'f', True),
    ('bows_m.jpg', 2, 3, 'm', True),
    ('crossbows_f.jpg', 1, 4, 'f', False),
    ('crossbows_m.jpg', 1, 4, 'm', False),
]

def old_arm_masks(sex, a, base):
    """Returns {(side): (mask, cutout_base)} for the old hanging forearm+hand of base."""
    alpha = base[..., 3]
    rgb = base[..., :3]
    fg = alpha > 12
    skin, shorts = E.is_skin_or_shorts_like(rgb)
    yy_idx = np.arange(800)
    res = {}
    y_cut = a['y_cut']
    y_end = 464
    for side in ('left', 'right'):
        rng = range(340, 400) if side == 'left' else range(170, 246)
        torso_edge = np.full(800, -1, dtype=np.float64)
        for y in range(y_cut - 4, y_end):
            if side == 'left':
                # topmost body silhouette: last torso px before a transparent gap that resumes
                # as the separate hanging arm. Rows where the hand overlaps the shorts have no
                # such gap -> left unknown (interpolated); below the hand the thigh edge is the
                # rightmost fg pixel.
                edge = -1
                x = 340
                while x < 420:
                    if not (alpha[y, x] > 20):
                        nxt = np.where(alpha[y, x:x + 70] > 20)[0]
                        if len(nxt):
                            edge = x - 1
                        break
                    x += 1
                if edge < 0 and y >= 466:
                    xs = np.where((alpha[y, :] > 20) & (np.arange(597) >= 340) & (np.arange(597) < 420))[0]
                    if len(xs):
                        edge = int(xs.max())
                if edge > 0:
                    torso_edge[y] = edge
            else:
                edge = -1
                x = 255
                while x > 120:
                    if not (alpha[y, x] > 20):
                        nxt = np.where(alpha[y, max(0, x - 70):x] > 20)[0]
                        if len(nxt):
                            edge = x + 1
                        break
                    x -= 1
                if edge < 0 and y >= 466:
                    xs = np.where((alpha[y, :] > 20) & (np.arange(597) > 170) & (np.arange(597) <= 255))[0]
                    if len(xs):
                        edge = int(xs.min())
                if edge > 0:
                    torso_edge[y] = edge
        # smooth torso edge: keep rows where edge changes smoothly; interpolate missing; use
        # median filter to drop rows where hand touch shifted the edge
        valid = torso_edge > 0
        ys = np.where(valid)[0]
        te = np.interp(np.arange(800), ys, torso_edge[ys])
        # smoothed edge (moving median over 9 rows) is the body silhouette target
        te_s = te.copy()
        for y in range(y_cut, y_end):
            lo, hi = max(y_cut, y - 4), min(y_end, y + 5)
            te_s[y] = np.median(te[lo:hi])
        # mask: every fg pixel of the arm/hand: right of (torso edge, extended left for a hand
        # overlapping the shorts by skin/dark outline), connected to the arm seed
        arm = np.zeros((800, 597), dtype=bool)
        seed_y = y_cut + 14
        seed_xs = np.where(fg[seed_y])[0]
        seed_xs = seed_xs[seed_xs > 352] if side == 'left' else seed_xs[seed_xs < 240]
        # keep only the arm run (not torso): pick the run right/left of the transparent gap
        if side == 'left':
            seed_xs = seed_xs[seed_xs >= te_s[seed_y] + 2]
        else:
            seed_xs = seed_xs[seed_xs <= te_s[seed_y] - 2]
        q = deque()
        for x in seed_xs:
            arm[seed_y, x] = True; q.append((seed_y, int(x)))
        while q:
            cy, cx = q.popleft()
            for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                ny, nx = cy + dy, cx + dx
                if y_cut <= ny < y_end and 0 <= nx < 597 and not arm[ny, nx] and fg[ny, nx]:
                    if side == 'left' and nx < te_s[ny] + 2:
                        continue
                    if side == 'right' and nx > te_s[ny] - 2:
                        continue
                    arm[ny, nx] = True; q.append((ny, nx))
        # extend into the hand-over-shorts overlap: grow the arm mask through skin / dark
        # outline pixels inside a narrow band around the body silhouette (thumb/fingers drawn
        # over the shorts), never through fabric (shorts) pixels
        lum = 0.299 * rgb[..., 0] + 0.587 * rgb[..., 1] + 0.114 * rgb[..., 2]
        if side == 'left':
            band = (yy_idx[:, None] >= y_cut) & (yy_idx[:, None] < y_end) & (np.arange(597)[None, :] >= te_s[:, None] - 14) & (np.arange(597)[None, :] <= te_s[:, None] + 14)
        else:
            band = (yy_idx[:, None] >= y_cut) & (yy_idx[:, None] < y_end) & (np.arange(597)[None, :] <= te_s[:, None] + 14) & (np.arange(597)[None, :] >= te_s[:, None] - 14)
        cand = band & fg & ((skin & ~shorts) | ((~shorts) & (lum < 110))) if sex == 'm' else np.zeros((800, 597), dtype=bool)
        for _ in range(40):
            grown = np.array(Image.fromarray((arm.astype(np.uint8) * 255), 'L').filter(ImageFilter.MaxFilter(3))) > 127
            add = grown & cand & (~arm)
            if not add.any():
                break
            arm |= add
        # include the soft antialias fringe directly adjacent to the arm
        arm_d = np.array(Image.fromarray((arm.astype(np.uint8) * 255), 'L').filter(ImageFilter.MaxFilter(3))) > 127
        core_d = Image.fromarray((a['core_body'].astype(np.uint8) * 255), 'L')
        # never erase pixels on the torso side of the true body silhouette unless they are
        # hand-over-shorts skin (already in arm); fringe only for pixels outside the silhouette
        fringe = arm_d & (~arm) & (alpha > 0)
        for y in range(800):
            if side == 'left':
                fringe[y, :int(te_s[y])] = False
            else:
                fringe[y, int(te_s[y]) + 1:] = False
        final = arm | fringe
        # inpaint the hole left inside the body silhouette (hand overlapped shorts/hip) by
        # mirroring the body texture from the torso side at the same row
        cut = base.copy()
        inpainted_px = np.zeros((800, 597), dtype=bool)
        for y in range(y_cut, y_end):
            if side == 'left':
                xs = np.where(final[y] & (yy_idx[:597] <= te_s[y]))[0]
            else:
                xs = np.where(final[y] & (yy_idx[:597] >= te_s[y]))[0]
            for x in xs:
                # borrow fabric/skin texture from the mirror hip of the same row (spine at x=298)
                mx = 596 - x
                src_pt = None
                for off in range(0, 12):
                    for sx in (mx - off, mx + off):
                        if 40 <= sx < 560 and alpha[y, sx] > 200 and not final[y, sx] and (abs(sx - 298) < 70):
                            src_pt = (y, sx); break
                    if src_pt:
                        break
                if src_pt:
                    cut[y, x] = base[src_pt[0], src_pt[1]]
                    inpainted_px[y, x] = True
        final = final & (~inpainted_px)
        cut[final, 3] = 0
        res[side] = (final, cut, int(inpainted_px.sum()))
        print(f'old arm {sex} {side}: mask {int(final.sum())} px, inpainted {int(inpainted_px.sum())}')
    return res

def build_cutouts():
    out = {}
    for sex in ('m', 'f'):
        a = E.build_base_anatomy(sex)
        base = np.array(a['im'])
        ms = old_arm_masks(sex, a, base)
        both = ms['left'][1].copy()
        m_right, _c, _ = ms['right']
        both[m_right] = 0
        for side in ('left', 'right'):
            final, cut, _ = ms[side]
            er = np.zeros((800, 597, 4), dtype=np.uint8); er[final] = BG_RGBA
            for d in (os.path.join(OUT_ANCH, sex), os.path.join(OUT_PROBE, 'batch-bows-anchored' if side == 'left' else 'batch-crossbows-anchored', sex)):
                os.makedirs(d, exist_ok=True)
                Image.fromarray(er, 'RGBA').save(os.path.join(d, f'_{side}_arm_eraser.png'))
            Image.fromarray(cut, 'RGBA').save(os.path.join(OUT_ANCH, sex, f'_{side}_arm_cutout.png'))
        Image.fromarray(both, 'RGBA').save(os.path.join(OUT_ANCH, sex, '_both_arm_cutout.png'))
        out[sex] = (a, ms, both)
    return out

def arm_boundary_from_cutout(base, cut):
    """Per-row arm-side boundary from the removed mask (left: first removed px; right: last)."""
    removed = (base[..., 3] > 0) & (cut[..., 3] == 0)
    ab = np.full(800, -1, dtype=np.int32)
    for y in range(800):
        xs = np.where(removed[y])[0]
        if len(xs) == 0:
            continue
        # only consider arm-side columns
        xs = xs[xs >= 330] if xs.mean() > 298 else xs[xs <= 260]
        if len(xs):
            ab[y] = int(xs.min()) if xs.mean() > 298 else int(xs.max())
    return ab

def extract_arm_sheet(reg, a, is_bow, ab, y_top=266):
    fg = reg[..., 3] > 24
    yy = np.arange(800)[:, None]
    xx = np.arange(597)[None, :]
    skin_hue, _shorts = E.is_skin_or_shorts_like(reg[..., :3])
    b = ab[:, None]
    if is_bow:
        allowed = (yy >= y_top) & (xx >= b) & (b >= 0)
        seed = allowed & fg & skin_hue & (yy >= 288) & (yy <= 360) & (xx >= 355) & (xx <= 445)
    else:
        allowed = (yy >= y_top) & (xx <= b) & (b >= 0)
        seed = allowed & fg & skin_hue & (yy >= 280) & (yy <= 375) & (xx >= 140) & (xx <= 250)
    skin = np.zeros((800, 597), dtype=bool)
    skin[seed] = True
    q = deque(zip(*np.where(seed)))
    while q:
        cy, cx = q.popleft()
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                ny, nx = cy + dy, cx + dx
                if y_top <= ny <= 490 and 0 <= nx < 597 and not skin[ny, nx]:
                    # bridge across bracers/bow stave/dark outlines: everything connected inside
                    # the arm-side region belongs to the generated arm+weapon silhouette
                    if allowed[ny, nx] and fg[ny, nx]:
                        skin[ny, nx] = True; q.append((ny, nx))
    skin = E.single_largest_component(skin)
    armd = np.array(Image.fromarray((skin.astype(np.uint8) * 255), 'L').filter(ImageFilter.MaxFilter(3))) > 127
    arm = armd & fg & allowed
    return E.single_largest_component(arm)

def rebuild_arms(cut_info):
    for sheet, rows, cols, sex, is_bow in SHEETS:
        a, ms, _both = cut_info[sex]
        base = np.array(a['im'])
        side = 'left' if is_bow else 'right'
        ab = arm_boundary_from_cutout(base, ms[side][1])
        # rows above y_cut: arm hangs beside the torso through the same armpit gap
        alpha = base[..., 3]
        for y in range(258, a['y_cut']):
            if side == 'left':
                x = 340
                while x < 420 and alpha[y, x] > 20:
                    x += 1
                if x < 420:
                    xs = np.where(alpha[y, x:x + 40] > 20)[0]
                    if len(xs):
                        ab[y] = x + int(xs[0])
            else:
                x = 258
                while x > 120 and alpha[y, x] > 20:
                    x -= 1
                if x > 120:
                    xs = np.where(alpha[y, max(0, x - 40):x] > 20)[0]
                    if len(xs):
                        ab[y] = max(0, x - 40) + int(xs[-1])
        names = E.BOW_NAMES if is_bow else E.XBOW_NAMES
        cells = E.slice_grid(os.path.join(E.RAW_DIR, sheet), rows, cols)
        out_dirs = [os.path.join(OUT_ANCH, sex), os.path.join(OUT_PROBE, 'batch-bows-anchored' if is_bow else 'batch-crossbows-anchored', sex)]
        for i, item in enumerate(names):
            cell = E.colorkey_magenta(cells[i])
            reg, mae = E.register_cell_to_base(cell, a)
            arm = extract_arm_sheet(reg, a, is_bow, ab)
            sk = reg[arm, :3].astype(np.float32)
            mean = sk.mean(axis=0); std = np.maximum(sk.std(axis=0), 8.0)
            ref_mean = a['l_skin_mean'] if is_bow else a['r_skin_mean']
            ref_std = a['l_skin_std'] if is_bow else a['r_skin_std']
            matched = np.clip(np.round(0.7 * ((sk - mean) * (ref_std / std) + ref_mean) + 0.3 * sk), 0, 255).astype(np.uint8)
            front = np.array(Image.open(os.path.join(OUT_ANCH, sex, f'{item}--front.png')).convert('RGBA'))
            yy = np.arange(800)[:, None]
            bow_above = (front[..., 3] > 0) & (yy < 340)
            keep = arm & (yy <= 348) & (~bow_above)
            arm_layer = np.zeros((800, 597, 4), dtype=np.uint8)
            arm_layer[arm, :3] = matched
            arm_layer[keep, :3] = reg[keep, :3]
            arm_layer[keep, 3] = reg[keep, 3]
            for y in range(266, 282):
                t = (y - 266) / 16.0
                ts = t * t * (3 - 2 * t)
                m = keep[y]
                arm_layer[y, m, 3] = np.round(arm_layer[y, m, 3].astype(np.float32) * ts).astype(np.uint8)
            arm_layer[~keep] = 0
            Image.fromarray(arm_layer, 'RGBA').save(os.path.join(OUT_ANCH, sex, f'{item}--arm.png'))
            combined = np.array(Image.alpha_composite(Image.fromarray(arm_layer, 'RGBA'), Image.fromarray(front, 'RGBA')))
            Image.fromarray(combined, 'RGBA').save(os.path.join(OUT_ANCH, sex, f'{item}.png'))
            for od in out_dirs:
                os.makedirs(od, exist_ok=True)
                Image.fromarray(arm_layer, 'RGBA').save(os.path.join(od, f'{item}--arm.png'))
                Image.fromarray(combined, 'RGBA').save(os.path.join(od, f'{item}.png'))
            ys, xs = np.where(arm_layer[..., 3] > 0)
            print('arm', sex, item, 'mae', round(mae, 1), 'px', len(xs), 'bbox', (int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())))

if __name__ == '__main__':
    ci = build_cutouts()
    if '--cutouts-only' not in sys.argv:
        rebuild_arms(ci)
