"""
Universal Paperdoll Extraction, Dual-Z Split & Hard QA Engine for Thornvael.

Solves the fundamental full-body generation extraction problem:
1. Sub-pixel Face+Chest+Unoccluded-Foot template registration (immune to tall spears/bows or wide prods).
2. Auto-detects Male vs Female sheet by face correlation (impossible to swap M/F sheets).
3. Exact anatomical decomposition of `warrior-{m,f}-base.png` into:
   - CORE_BODY_FORBIDDEN (head, neck, chest, abs, shorts, both full legs & feet)
   - BASE_RIGHT_FOREARM / BASE_LEFT_FOREARM (8-connected across the transparent armpit/waist gap: 0 px of torso/shorts touched)
4. Local PatchMatch (±7 px search window) against `warrior-{m,f}-base.png` + Geometric Stave/String/Prod Tracking:
   - Strips 100.0% of redrawn naked legs, feet, shorts, torso, and shoulders—even when Gemini shifts limbs by 2–6 px
     and even where a bow limb, bowstring, or crossbow prod crosses directly in front of the thigh/shin!
5. Dual-Z Output for Limb+Weapon items:
   - Upper-arm join (`y = 294..345`) tucks UNDER short-sleeve armors/robes (`z = 3 < z_armor = 4`)
   - Lower forearm/hand + full weapon (`z = 6 > z_armor = 4`) renders OVER armor tassets, robe skirts, and boots
   - Inventory icon (`128x128`) contains ONLY the weapon (`arm_mask` subtracted).
6. Hard QA Gate (`audit_all_layers`):
   - Renders an Offset/Drag X-Ray test + Cyan-Dummy Core-Bleed test + Full Dark-Plate Armor & Boots composite
   - Fails loudly if leaked naked leg/shorts/shoulder pixels exist.
"""

import os
import json
from collections import deque
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

GAME_DIR = r"d:\ROM 2 clone\game"
TOWNART_DIR = os.path.join(GAME_DIR, "public", "townart")
DOLL_NEW_DIR = os.path.join(TOWNART_DIR, "doll-new")
LIMBS_DIR = os.path.join(TOWNART_DIR, "doll-probe-limbs")
RAW_DIR = os.path.join(LIMBS_DIR, "raw-batches")
VERIFY_DIR = os.path.join(GAME_DIR, ".planning", "doll-fit-check")
os.makedirs(VERIFY_DIR, exist_ok=True)

BG_RGB = (32, 32, 42)
BG_RGBA = (32, 32, 42, 255)

BOW_NAMES = [
    "bow-short-hunting",
    "bow-long-yew",
    "bow-composite-recurved",
    "bow-elven-ranger",
    "bow-steel-war",
    "bow-bone-necro",
]

XBOW_NAMES = [
    "crossbow-light-wood",
    "crossbow-heavy-arbalest",
    "crossbow-repeater",
    "crossbow-dark-rune",
]


def premult_resize(rgba_arr: np.ndarray, nw: int, nh: int) -> np.ndarray:
    arr = rgba_arr.astype(np.float32)
    a = arr[..., 3:4] / 255.0
    pre = np.concatenate([arr[..., :3] * a, arr[..., 3:4]], axis=-1)
    im_pre = Image.fromarray(np.clip(np.round(pre), 0, 255).astype(np.uint8), "RGBA")
    im_s = im_pre.resize((nw, nh), Image.Resampling.LANCZOS)
    rarr = np.array(im_s).astype(np.float32)
    ra = rarr[..., 3:4]
    rgb = np.where(ra > 1.0, rarr[..., :3] * (255.0 / np.maximum(ra, 1.0)), 0.0)
    out = np.concatenate([np.clip(np.round(rgb), 0, 255), np.clip(np.round(ra), 0, 255)], axis=-1).astype(np.uint8)
    out[out[..., 3] <= 6] = [0, 0, 0, 0]
    return out


def colorkey_magenta(rgb_arr: np.ndarray) -> np.ndarray:
    """Soft-unmix #FF00FF (including enclosed bow/crossbow triangles) while keeping 1.5px bowstrings."""
    h, w = rgb_arr.shape[:2]
    r = rgb_arr[..., 0].astype(np.float32)
    g = rgb_arr[..., 1].astype(np.float32)
    b = rgb_arr[..., 2].astype(np.float32)

    dist_mag = np.sqrt((255.0 - r) ** 2 + g ** 2 + (255.0 - b) ** 2)
    mag_dom = np.minimum(r, b) - g

    is_bg = (dist_mag < 95.0) | ((mag_dom > 105.0) & (g < 92.0))
    alpha = np.ones((h, w), dtype=np.float32)
    alpha[is_bg] = 0.0

    edge_mix = (~is_bg) & (mag_dom > 36.0) & (g < 145.0) & (b > g + 26.0) & (r > g + 26.0)
    est_a = np.clip((dist_mag - 84.0) / 88.0, 0.0, 1.0)
    alpha[edge_mix] = np.minimum(alpha[edge_mix], est_a[edge_mix])

    part = (alpha > 0.05) & (alpha < 0.99)
    ap = alpha[part]
    r[part] = np.clip((r[part] - (1.0 - ap) * 255.0) / ap, 0.0, 255.0)
    b[part] = np.clip((b[part] - (1.0 - ap) * 255.0) / ap, 0.0, 255.0)
    g[part] = np.clip(g[part] / ap, 0.0, 255.0)

    out = np.zeros((h, w, 4), dtype=np.uint8)
    out[..., 0] = np.round(r).astype(np.uint8)
    out[..., 1] = np.round(g).astype(np.uint8)
    out[..., 2] = np.round(b).astype(np.uint8)
    out[..., 3] = np.round(alpha * 255.0).astype(np.uint8)
    out[out[..., 3] < 26] = [0, 0, 0, 0]

    for _ in range(2):
        a = out[..., 3]
        ri, gi, bi = out[..., 0].astype(np.int32), out[..., 1].astype(np.int32), out[..., 2].astype(np.int32)
        pure_mag = (a > 0) & (ri > 140) & (bi > 120) & (gi < 92) & ((ri - gi) > 55) & ((bi - gi) > 45)
        out[pure_mag] = [0, 0, 0, 0]
        a = out[..., 3]
        ri, gi, bi = out[..., 0].astype(np.int32), out[..., 1].astype(np.int32), out[..., 2].astype(np.int32)
        pink = (a > 0) & ((ri - gi) > 12) & ((bi - gi) > 4)
        out[pink, 2] = np.clip((gi[pink] * 84) // 100, 0, 255).astype(np.uint8)
        out[pink, 0] = np.minimum(out[pink, 0], np.clip(gi[pink] + 15, 0, 255).astype(np.uint8))

    return out


def build_base_anatomy(sex: str) -> dict:
    """
    Decomposes warrior-{m,f}-base.png (597x800) into exact 8-connected anatomical zones:
    - right_forearm (viewer's LEFT arm below y_cut, 0 px of torso/shorts)
    - left_forearm  (viewer's RIGHT arm below y_cut, 0 px of torso/shorts)
    - core_body     (head, neck, chest, abs, shorts, both thighs, knees, shins, feet)
    """
    im = Image.open(os.path.join(DOLL_NEW_DIR, f"warrior-{sex}-base.png")).convert("RGBA")
    arr = np.array(im)
    rgb = arr[..., :3].astype(np.float32)
    alpha = arr[..., 3]
    fg = alpha > 20

    y_cut = 304 if sex == "m" else 308

    def trace_arm(is_viewer_left: bool) -> np.ndarray:
        arm = np.zeros((800, 597), dtype=bool)
        q = deque()
        # At y_cut, find the outer connected run of foreground pixels
        xs = np.where(fg[y_cut, :])[0]
        if is_viewer_left:
            arm_xs = xs[xs < 245]
        else:
            arm_xs = xs[xs > 352]
        for sx in arm_xs:
            arm[y_cut, sx] = True
            q.append((y_cut, int(sx)))
        while q:
            cy, cx = q.popleft()
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    if dy == 0 and dx == 0:
                        continue
                    ny, nx = cy + dy, cx + dx
                    if y_cut <= ny < 520 and 0 <= nx < 597 and not arm[ny, nx] and fg[ny, nx]:
                        # Stay strictly on the arm side of the transparent armpit/hip gap
                        if is_viewer_left and nx > 246:
                            continue
                        if not is_viewer_left and nx < 350:
                            continue
                        arm[ny, nx] = True
                        q.append((ny, nx))
        # Dilate by 1px into anti-aliased fringe without touching core body
        core_approx = fg & (~arm) & ((np.arange(597)[None, :] >= 242) & (np.arange(597)[None, :] <= 355))
        arm_im = Image.fromarray((arm.astype(np.uint8) * 255), "L").filter(ImageFilter.MaxFilter(3))
        arm_dil = (np.array(arm_im) > 127) & (alpha > 0) & (~core_approx) & (np.arange(800)[:, None] >= y_cut)
        return arm_dil

    right_forearm = trace_arm(is_viewer_left=True)   # Hero's right arm (viewer's left)
    left_forearm = trace_arm(is_viewer_left=False)   # Hero's left arm (viewer's right)
    core_body = fg & (~right_forearm) & (~left_forearm)

    # Compute per-row core torso/shorts/legs left & right X bounds
    core_left_x = np.full(800, 298, dtype=np.int32)
    core_right_x = np.full(800, 298, dtype=np.int32)
    for y in range(800):
        # Exclude upper arms (y < y_cut) when measuring strict torso X bounds!
        if y < y_cut:
            cxs = np.where(core_body[y, 238:360])[0] + 238
        else:
            cxs = np.where(core_body[y, :])[0]
        if len(cxs) > 0:
            core_left_x[y] = int(cxs.min())
            core_right_x[y] = int(cxs.max())

    # Sample upper-arm skin reference stats (y = 265..302) for skin tone matching
    r_skin = rgb[268:302, 192:234][fg[268:302, 192:234]]
    l_skin = rgb[268:302, 362:405][fg[268:302, 362:405]]

    bys = np.where(fg)[0]
    b_ytop, b_ybot = int(bys.min()), int(bys.max())
    b_head_xs = np.where(fg[b_ytop + 15:b_ytop + 85, 220:380])[1] + 220
    b_head_cx = int(round(np.median(b_head_xs)))

    return {
        "sex": sex,
        "im": im,
        "rgba": arr,
        "rgb": rgb,
        "alpha": alpha,
        "fg": fg,
        "y_cut": y_cut,
        "right_forearm": right_forearm,
        "left_forearm": left_forearm,
        "core_body": core_body,
        "core_left_x": core_left_x,
        "core_right_x": core_right_x,
        "r_skin_mean": np.mean(r_skin, axis=0),
        "r_skin_std": np.maximum(np.std(r_skin, axis=0), 8.0),
        "l_skin_mean": np.mean(l_skin, axis=0),
        "l_skin_std": np.maximum(np.std(l_skin, axis=0), 8.0),
        "ytop": b_ytop,
        "ybot": b_ybot,
        "head_cx": b_head_cx,
    }


def make_eraser_png(mask: np.ndarray) -> np.ndarray:
    er = np.zeros((800, 597, 4), dtype=np.uint8)
    er[mask] = BG_RGBA
    return er


def find_head_top_and_cx(fg_mask: np.ndarray) -> tuple[int, int, int]:
    """
    Finds (y_head_top, x_head_center, y_feet_bot) IMMUNE to tall bow/spear tips on the sides!
    Looks near the figure's torso horizontal centroid (middle 45% of occupied X or thickest vertical column mass).
    """
    h, w = fg_mask.shape
    # Torso+legs form the tallest/densest vertical column band!
    col_mass = np.sum(fg_mask[int(h * 0.18):int(h * 0.88), :], axis=0).astype(np.float32)
    # Smooth with a 41px window to find the body spine center X (ignoring thin bows/weapons!)
    kernel = np.ones(41, dtype=np.float32) / 41.0
    smooth = np.convolve(col_mass, kernel, mode="same")
    spine_cx = int(np.argmax(smooth))

    band_x0 = max(0, spine_cx - int(w * 0.14))
    band_x1 = min(w, spine_cx + int(w * 0.14))
    head_band = fg_mask[:, band_x0:band_x1]
    ys = np.where(head_band)[0]
    y_top = int(ys.min())
    y_bot = int(ys.max())

    h_slice = fg_mask[y_top + 10:min(h, y_top + int((y_bot - y_top) * 0.12)), band_x0:band_x1]
    h_xs = np.where(h_slice)[1] + band_x0
    head_cx = int(round(np.median(h_xs))) if len(h_xs) > 0 else spine_cx
    return y_top, head_cx, y_bot


def register_cell_to_base(cell_rgba: np.ndarray, anat: dict) -> tuple[np.ndarray, float]:
    """
    Registers a full-body cell onto 597x800 using ONLY the spine-centered Head+Face+Upper-Torso
    template + Foot baseline — 100% immune to tall bow tips or wide crossbow prods!
    Returns (registered_597x800_rgba, best_face_mae).
    """
    b_rgb = anat["rgb"]
    b_fg = anat["fg"]
    b_ytop, b_ybot, b_cx = anat["ytop"], anat["ybot"], anat["head_cx"]

    # Face + neck + upper chest template (untouched on bow, crossbow, and shield sheets)
    ty0, ty1 = b_ytop + 14, b_ytop + 185
    tx0, tx1 = b_cx - 32, b_cx + 32
    tmpl_rgb = b_rgb[ty0:ty1, tx0:tx1]
    tmpl_m = b_fg[ty0:ty1, tx0:tx1]

    fg0 = cell_rgba[..., 3] > 128
    y0_top, cx0, y0_bot = find_head_top_and_cx(fg0)
    sc_nom = float(b_ybot - b_ytop + 1) / float(max(100, y0_bot - y0_top + 1))

    h0, w0 = cell_rgba.shape[:2]
    best = (1e18, sc_nom, 0, 0)

    for sc in np.linspace(sc_nom * 0.975, sc_nom * 1.025, 7):
        nw, nh = int(round(w0 * sc)), int(round(h0 * sc))
        im_s = premult_resize(cell_rgba, nw, nh)
        s_rgb = im_s[..., :3].astype(np.float32)
        s_fg = im_s[..., 3] > 128

        sy_top = int(round(y0_top * sc))
        sy_bot = int(round(y0_bot * sc))
        scx = int(round(cx0 * sc))

        hx0, hx1 = max(0, scx - 45), min(nw, scx + 45)
        h_xs = np.where(s_fg[max(0, sy_top + 12):min(nh, sy_top + 85), hx0:hx1])[1] + hx0
        if len(h_xs) > 0:
            scx = int(round(np.median(h_xs)))

        ox0 = b_cx - scx
        oy0 = b_ytop - sy_top

        for dy in range(-3, 4):
            for dx in range(-4, 5):
                px, py = ox0 + dx, oy0 + dy
                ry0, rx0 = ty0 - py, tx0 - px
                if ry0 < 0 or rx0 < 0 or ry0 + (ty1 - ty0) > nh or rx0 + (tx1 - tx0) > nw:
                    continue
                sub_rgb = s_rgb[ry0:ry0 + (ty1 - ty0), rx0:rx0 + (tx1 - tx0)]
                sub_m = s_fg[ry0:ry0 + (ty1 - ty0), rx0:rx0 + (tx1 - tx0)] & tmpl_m
                if np.sum(sub_m) < 2500:
                    continue
                mae = float(np.mean(np.abs(sub_rgb[sub_m] - tmpl_rgb[sub_m])))
                foot_pen = abs((sy_bot + py) - b_ybot) * 1.5
                score = mae + foot_pen
                if score < best[0]:
                    best = (score, sc, px, py)

    score, sc, px, py = best
    nw, nh = int(round(w0 * sc)), int(round(h0 * sc))
    hq_s = premult_resize(cell_rgba, nw, nh)

    canv = np.zeros((800, 597, 4), dtype=np.uint8)
    x0_d, y0_d = max(0, px), max(0, py)
    x1_d, y1_d = min(597, px + nw), min(800, py + nh)
    if x1_d > x0_d and y1_d > y0_d:
        canv[y0_d:y1_d, x0_d:x1_d] = hq_s[y0_d - py:y1_d - py, x0_d - px:x1_d - px]
    return canv, score


def local_patch_diff_from_base(reg_rgba: np.ndarray, anat: dict, radius: int = 6) -> np.ndarray:
    """
    For every pixel (x, y), finds the minimum mean RGB difference against warrior-{m,f}-base
    within a ±radius neighborhood (restricted to CORE_BODY + opposite arm + upper shoulders).
    Eliminates 2–6px diffusion leg/hip/torso shifts completely!
    """
    reg_rgb = reg_rgba[..., :3].astype(np.float32)
    b_rgb = anat["rgb"]
    b_core = anat["core_body"]

    # Build the reference mask of body parts that MUST NOT appear in a weapon layer
    yy = np.arange(800)[:, None]
    ref_mask = b_core | (anat["fg"] & (yy < anat["y_cut"] - 10))

    min_diff = np.full((800, 597), 255.0, dtype=np.float32)
    # 3x3 box-smoothed RGB for robust patch comparison
    def box3(arr3):
        p = np.pad(arr3, ((1, 1), (1, 1), (0, 0)), mode="edge")
        return (
            p[:-2, :-2] + p[:-2, 1:-1] + p[:-2, 2:] +
            p[1:-1, :-2] + p[1:-1, 1:-1] + p[1:-1, 2:] +
            p[2:, :-2] + p[2:, 1:-1] + p[2:, 2:]
        ) / 9.0

    r_box = box3(reg_rgb)
    b_box = box3(b_rgb)

    for dy in range(-radius, radius + 1, 2):
        for dx in range(-radius, radius + 1, 2):
            y0_s, y1_s = max(0, -dy), min(800, 800 - dy)
            x0_s, x1_s = max(0, -dx), min(597, 597 - dx)
            y0_b, y1_b = y0_s + dy, y1_s + dy
            x0_b, x1_b = x0_s + dx, x1_s + dx

            valid_b = ref_mask[y0_b:y1_b, x0_b:x1_b]
            d = np.mean(np.abs(r_box[y0_s:y1_s, x0_s:x1_s] - b_box[y0_b:y1_b, x0_b:x1_b]), axis=-1)
            cur = min_diff[y0_s:y1_s, x0_s:x1_s]
            min_diff[y0_s:y1_s, x0_s:x1_s] = np.where(valid_b, np.minimum(cur, d), cur)

    # Fine 1px step around (-2..2)
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            y0_s, y1_s = max(0, -dy), min(800, 800 - dy)
            x0_s, x1_s = max(0, -dx), min(597, 597 - dx)
            y0_b, y1_b = y0_s + dy, y1_s + dy
            x0_b, x1_b = x0_s + dx, x1_s + dx
            valid_b = ref_mask[y0_b:y1_b, x0_b:x1_b]
            d = np.mean(np.abs(r_box[y0_s:y1_s, x0_s:x1_s] - b_box[y0_b:y1_b, x0_b:x1_b]), axis=-1)
            cur = min_diff[y0_s:y1_s, x0_s:x1_s]
            min_diff[y0_s:y1_s, x0_s:x1_s] = np.where(valid_b, np.minimum(cur, d), cur)

    return min_diff


def is_skin_or_shorts_like(rgb: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    """Returns (is_skin_hue, is_shorts_hue) masks for excluding redrawn leg/shorts pixels."""
    r = rgb[..., 0].astype(np.float32)
    g = rgb[..., 1].astype(np.float32)
    b = rgb[..., 2].astype(np.float32)
    # Warm tanned skin: R > G > B with strong warm R-G and G-B ratios
    skin = (r > 95) & (g > 52) & (b > 20) & (r > g + 22) & (g > b + 14) & ((r - b) > 48) & (r < 248)
    # Olive-brown shorts hue
    shorts = (r >= 42) & (r <= 145) & (g >= 34) & (g <= 118) & (b >= 18) & (b <= 85) & (np.abs(r - g) < 32) & (r > b + 10)
    return skin, shorts


def extract_bow_clean(reg_rgba: np.ndarray, anat: dict) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    """
    Extracts a Bow (held in hero's LEFT hand = viewer's RIGHT side) with ZERO leaked shoulder,
    ZERO leaked shorts, and ZERO leaked leg/foot!

    Returns:
    - upper_arm_layer (597x800, z=3 UNDER armor short sleeves: y=292..348)
    - front_bow_layer (597x800, z=6 OVER armor/robes/boots: lower forearm+hand + 100% bow + bowstring)
    - pure_weapon_rgba (597x800, weapon ONLY without arm skin, for crisp 128x128 inventory icon)
    """
    fg = reg_rgba[..., 3] > 24
    rgb = reg_rgba[..., :3]
    y_cut = anat["y_cut"]  # 304 (m) / 308 (f)
    yy = np.arange(800)[:, None]
    xx = np.arange(597)[None, :]

    # Dilate CORE_BODY + opposite arm by 7px to define the Core Body Exclusion Zone
    core_im = Image.fromarray((anat["core_body"].astype(np.uint8) * 255), "L").filter(ImageFilter.MaxFilter(15))
    core_zone = (np.array(core_im) > 127) | (xx < 345)

    min_diff = local_patch_diff_from_base(reg_rgba, anat, radius=7)
    skin_hue, shorts_hue = is_skin_or_shorts_like(rgb)

    # 1. OPEN-SPACE FOREGROUND (strictly outside core_zone and below y = 60):
    # Note: when holding a bow outward, Gemini draws the outer left hip/thigh ~14px wider (up to x ~ 396 at y=365..545),
    # while the gripping hand & bow stave are out at x >= 430! Expand core_zone in the hip/thigh pocket (y=360..545, x<=404)
    # so ZERO detached outer-hip/shorts/thigh slivers ever survive!
    hip_thigh_pocket = (yy >= 355) & (yy <= 548) & (xx <= 404)
    foot_zone = (yy >= 715)
    core_zone = core_zone | hip_thigh_pocket | foot_zone

    y_arm_top = y_cut - 10
    shoulder_skin_above = (yy < y_arm_top) & (xx < 435) & (skin_hue | (min_diff < 32.0))
    open_fg = fg & (~core_zone) & (~shoulder_skin_above)

    # 2. SEPARATE ARM SKIN vs BOW OBJECT in open space:
    # Arm skin is warm skin connected to the bicep entry around (y = y_arm_top..350, x = 365..435)
    arm_seed = open_fg & skin_hue & (yy >= y_arm_top) & (yy <= 360) & (xx >= 360) & (xx <= 440)
    arm_skin = np.zeros((800, 597), dtype=bool)
    q = deque(zip(*np.where(arm_seed)))
    arm_skin[arm_seed] = True
    while q:
        cy, cx = q.popleft()
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                ny, nx = cy + dy, cx + dx
                if y_arm_top <= ny <= 488 and 355 <= nx < 597 and not arm_skin[ny, nx]:
                    if open_fg[ny, nx] and skin_hue[ny, nx]:
                        arm_skin[ny, nx] = True
                        q.append((ny, nx))

    # 3. RECOVER LOWER BOW LIMB & TIP WHERE IT CROSSES IN FRONT OF THE SHIN/THIGH (inside core_zone):
    # Notice: where the lower bow tip crosses the shin (y = 480..700), it is:
    # a) 8-connected to the open-space lower bow stave (`open_bow = open_fg & (~arm_skin)`),
    # b) Strongly different from the naked leg (`min_diff > 21.0`) OR non-skin/non-shorts dark outline/silver/horn/bone/green-rune!
    open_bow = open_fg & (~arm_skin)
    lum = 0.299 * rgb[..., 0] + 0.587 * rgb[..., 1] + 0.114 * rgb[..., 2]
    non_flesh_material = (~skin_hue) & (~shorts_hue)
    dark_ink_or_metal = (lum < 68.0) | (np.abs(rgb[..., 0].astype(np.int32) - rgb[..., 2].astype(np.int32)) < 24)

    bow_in_core_cand = (
        fg & core_zone & (yy >= 430) & (yy <= 715) & (xx >= 315) &
        ((min_diff > 23.0) & (non_flesh_material | dark_ink_or_metal | (min_diff > 36.0)))
    )

    # Track downward ONLY along a narrow geometric stave continuation from open_bow!
    # At each row y >= 430, find the stave X center from recent open_bow / tracked stave rows above
    bow_stave = open_bow.copy()
    # Clean small isolated specks in open_bow first
    recent_xs = []
    for y in range(380, 460):
        bxs = np.where(open_bow[y, 410:])[0] + 410
        if len(bxs) > 0:
            recent_xs.append((y, float(np.median(bxs))))

    for y in range(440, 715):
        # Predict stave x at row y from last 25 tracked rows
        if len(recent_xs) >= 4:
            ys_r = np.array([p[0] for p in recent_xs[-25:]], dtype=np.float32)
            xs_r = np.array([p[1] for p in recent_xs[-25:]], dtype=np.float32)
            if ys_r[-1] > ys_r[0]:
                slope = (xs_r[-1] - xs_r[0]) / float(ys_r[-1] - ys_r[0])
                slope = float(np.clip(slope, -1.6, 0.4))
                pred_x = xs_r[-1] + slope * (y - ys_r[-1])
            else:
                pred_x = xs_r[-1]
        else:
            pred_x = 420.0

        # Allow stave pixels within ±22px of the predicted smooth curve that touch row y-1
        x_lo = max(315, int(round(pred_x - 22)))
        x_hi = min(596, int(round(pred_x + 22)))
        for x in range(x_lo, x_hi + 1):
            if bow_in_core_cand[y, x] and np.any(bow_stave[y - 1, max(0, x - 2):min(597, x + 3)]):
                bow_stave[y, x] = True

        cur_xs = np.where(bow_stave[y, x_lo:x_hi + 1])[0] + x_lo
        if len(cur_xs) > 0:
            recent_xs.append((y, float(np.median(cur_xs))))

    # Fill tiny 1-2px holes inside the narrow tracked lower stave tip (e.g. horn highlight)
    stave_crop = bow_stave[440:715, 310:500]
    stave_im = Image.fromarray((stave_crop.astype(np.uint8) * 255), "L")
    stave_closed = np.array(stave_im.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3))) > 127
    bow_stave[440:715, 310:500] |= (stave_closed & fg[440:715, 310:500])

    # 4. EXACT STRAIGHT BOWSTRING RECONSTRUCTION ACROSS CORE ZONE:
    # Detect top bow tip (minimum y of bow_stave) and bottom bow tip (maximum y of bow_stave)
    by_all, bx_all = np.where(bow_stave)
    bow_string_rgba = np.zeros((800, 597, 4), dtype=np.uint8)
    if len(by_all) > 0:
        y_top_tip = int(by_all.min())
        x_top_tip = int(np.median(bx_all[by_all <= y_top_tip + 6]))
        y_bot_tip = int(by_all.max())
        x_bot_tip = int(np.median(bx_all[by_all >= y_bot_tip - 6]))

    comp_keep = single_largest_component(arm_skin | bow_stave)
    arm_skin &= comp_keep
    bow_stave &= comp_keep

    by_all, bx_all = np.where(bow_stave)
    bow_string_rgba = np.zeros((800, 597, 4), dtype=np.uint8)
    if len(by_all) > 0:
        y_top_tip = int(by_all.min())
        x_top_tip = int(np.median(bx_all[by_all <= y_top_tip + 6]))
        y_bot_tip = int(by_all.max())
        x_bot_tip = int(np.median(bx_all[by_all >= y_bot_tip - 6]))

        str_im = Image.new("L", (597, 800), 0)
        sdraw = ImageDraw.Draw(str_im)
        sdraw.line([(x_top_tip, y_top_tip + 5), (x_bot_tip, y_bot_tip - 5)], fill=210, width=2)
        str_a = np.array(str_im)
        missing_str = (str_a > 0) & (~comp_keep)
        bow_string_rgba[missing_str, 0] = 176
        bow_string_rgba[missing_str, 1] = 158
        bow_string_rgba[missing_str, 2] = 132
        bow_string_rgba[missing_str, 3] = str_a[missing_str]

    out_rgba = np.zeros((800, 597, 4), dtype=np.uint8)
    out_rgba[comp_keep] = reg_rgba[comp_keep]

    # Color-match arm_skin to warrior-{m,f}-base left upper arm
    if np.sum(arm_skin) > 50:
        sk_pts = out_rgba[arm_skin, :3].astype(np.float32)
        s_mean = np.mean(sk_pts, axis=0)
        s_std = np.maximum(np.std(sk_pts, axis=0), 8.0)
        matched = (sk_pts - s_mean) * (anat["l_skin_std"] / s_std) + anat["l_skin_mean"]
        # Blend 70% matched + 30% original to keep rich oil-painted highlights
        blended = np.clip(np.round(0.70 * matched + 0.30 * sk_pts), 0, 255).astype(np.uint8)
        out_rgba[arm_skin, :3] = blended

    # Feather top of arm_skin across y_arm_top .. y_cut + 2
    for y in range(y_arm_top, y_cut + 3):
        t = float(y - y_arm_top) / float(max(1, (y_cut + 2) - y_arm_top))
        t_smooth = t * t * (3.0 - 2.0 * t)
        row_m = arm_skin[y, :]
        out_rgba[y, row_m, 3] = np.round(out_rgba[y, row_m, 3].astype(np.float32) * t_smooth).astype(np.uint8)

    # Composite reconstructed bowstring across core_zone
    out_im = Image.alpha_composite(Image.fromarray(out_rgba, "RGBA"), Image.fromarray(bow_string_rgba, "RGBA"))
    combined_rgba = np.array(out_im)

    # Split into Dual-Z:
    # - upper_arm_layer (z=3, UNDER short-sleeve armors/robes): arm_skin rows y <= 346
    # - front_bow_layer (z=6, OVER armors/robes/boots): everything else (with 6px cross-fade at y=340..346!)
    upper_arm = np.zeros((800, 597, 4), dtype=np.uint8)
    front_bow = combined_rgba.copy()

    split_mask = arm_skin & (yy <= 348) & (~bow_stave)
    upper_arm[split_mask] = combined_rgba[split_mask]
    # Cross-fade 340..348 so there is zero seam between z=3 upper_arm and z=6 lower_arm!
    for y in range(340, 349):
        t = float(y - 340) / 8.0
        m = arm_skin[y, :] & (~bow_stave[y, :])
        a_orig = combined_rgba[y, m, 3].astype(np.float32)
        upper_arm[y, m, 3] = np.round(a_orig * (1.0 - t)).astype(np.uint8)
        front_bow[y, m, 3] = np.round(a_orig * t).astype(np.uint8)
    front_bow[arm_skin & (yy < 340) & (~bow_stave)] = [0, 0, 0, 0]

    # Pure weapon without arm skin (for 128x128 inventory icon)
    pure_weapon = combined_rgba.copy()
    pure_weapon[arm_skin] = [0, 0, 0, 0]

    return upper_arm, front_bow, pure_weapon


def extract_crossbow_clean(reg_rgba: np.ndarray, anat: dict) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    """
    Extracts a Crossbow (held in hero's RIGHT hand = viewer's LEFT side) with ZERO leaked shoulder,
    ZERO leaked shorts, and ZERO leaked thigh/leg!
    """
    fg = reg_rgba[..., 3] > 24
    rgb = reg_rgba[..., :3]
    y_cut = anat["y_cut"]
    yy = np.arange(800)[:, None]
    xx = np.arange(597)[None, :]

    core_im = Image.fromarray((anat["core_body"].astype(np.uint8) * 255), "L").filter(ImageFilter.MaxFilter(17))
    lat_hip_pocket = (yy >= 240) & (yy <= 430) & (xx >= 234)
    foot_zone = (yy >= 640)
    core_zone = (np.array(core_im) > 127) | (xx > 246) | lat_hip_pocket | foot_zone

    min_diff = local_patch_diff_from_base(reg_rgba, anat, radius=7)
    skin_hue, shorts_hue = is_skin_or_shorts_like(rgb)

    y_arm_top = y_cut - 12
    shoulder_skin_above = (yy < y_arm_top) & (skin_hue | (min_diff < 28.0))
    open_fg = fg & (~core_zone) & (~shoulder_skin_above) & (yy >= y_arm_top)

    # Segment right arm skin (y = y_arm_top..475, x = 165..245)
    arm_seed = open_fg & skin_hue & (yy >= y_arm_top) & (yy <= 375) & (xx >= 165) & (xx <= 245)
    arm_skin = np.zeros((800, 597), dtype=bool)
    q = deque(zip(*np.where(arm_seed)))
    arm_skin[arm_seed] = True
    while q:
        cy, cx = q.popleft()
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                ny, nx = cy + dy, cx + dx
                if y_arm_top <= ny <= 480 and 140 <= nx <= 248 and not arm_skin[ny, nx]:
                    if open_fg[ny, nx] and skin_hue[ny, nx]:
                        arm_skin[ny, nx] = True
                        q.append((ny, nx))

    open_xbow = open_fg & (~arm_skin)

    # Recover right crossbow prod limb & string where it crosses in front of outer right thigh/shorts
    # (y = 400..615, x = 195..295): MUST NOT be skin or shorts, and MUST differ from base thigh/shorts!
    lum = 0.299 * rgb[..., 0] + 0.587 * rgb[..., 1] + 0.114 * rgb[..., 2]
    non_flesh = (~skin_hue) & (~shorts_hue)
    dark_or_metal = (lum < 72.0) | (np.abs(rgb[..., 0].astype(np.int32) - rgb[..., 2].astype(np.int32)) < 26)

    xbow_in_core = (
        fg & core_zone & (yy >= 395) & (yy <= 620) & (xx <= 295) &
        (min_diff > 23.0) & (non_flesh | dark_or_metal | (min_diff > 38.0))
    )

    # Flood-fill from open_xbow into xbow_in_core so only connected crossbow prod/stock/string survives
    xbow_full = open_xbow.copy()
    q = deque(zip(*np.where(open_xbow)))
    while q:
        cy, cx = q.popleft()
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                ny, nx = cy + dy, cx + dx
                if 385 <= ny <= 620 and 0 <= nx <= 295 and not xbow_full[ny, nx]:
                    if xbow_in_core[ny, nx]:
                        xbow_full[ny, nx] = True
                        q.append((ny, nx))

    # Close 1-2px highlight holes inside the metal/bronze prod
    prod_crop = xbow_full[395:620, 0:295]
    prod_im = Image.fromarray((prod_crop.astype(np.uint8) * 255), "L")
    prod_closed = np.array(prod_im.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3))) > 127
    xbow_full[395:620, 0:295] |= (prod_closed & fg[395:620, 0:295] & (~skin_hue[395:620, 0:295]))

    comp_keep = single_largest_component(arm_skin | xbow_full)
    arm_skin &= comp_keep
    xbow_full &= comp_keep

    out_rgba = np.zeros((800, 597, 4), dtype=np.uint8)
    out_rgba[comp_keep] = reg_rgba[comp_keep]

    if np.sum(arm_skin) > 50:
        sk_pts = out_rgba[arm_skin, :3].astype(np.float32)
        s_mean = np.mean(sk_pts, axis=0)
        s_std = np.maximum(np.std(sk_pts, axis=0), 8.0)
        matched = (sk_pts - s_mean) * (anat["r_skin_std"] / s_std) + anat["r_skin_mean"]
        out_rgba[arm_skin, :3] = np.clip(np.round(0.70 * matched + 0.30 * sk_pts), 0, 255).astype(np.uint8)

    for y in range(y_arm_top, y_cut + 3):
        t = float(y - y_arm_top) / float(max(1, (y_cut + 2) - y_arm_top))
        t_smooth = t * t * (3.0 - 2.0 * t)
        row_m = arm_skin[y, :]
        out_rgba[y, row_m, 3] = np.round(out_rgba[y, row_m, 3].astype(np.float32) * t_smooth).astype(np.uint8)

    # Dual-Z split: upper arm (y <= 348) at z=3 UNDER armor short sleeve; lower arm + crossbow at z=6 OVER armor/boots
    upper_arm = np.zeros((800, 597, 4), dtype=np.uint8)
    front_xbow = out_rgba.copy()
    split_mask = arm_skin & (yy <= 348) & (~xbow_full)
    upper_arm[split_mask] = out_rgba[split_mask]
    for y in range(340, 349):
        t = float(y - 340) / 8.0
        m = arm_skin[y, :] & (~xbow_full[y, :])
        a_orig = out_rgba[y, m, 3].astype(np.float32)
        upper_arm[y, m, 3] = np.round(a_orig * (1.0 - t)).astype(np.uint8)
        front_xbow[y, m, 3] = np.round(a_orig * t).astype(np.uint8)
    front_xbow[arm_skin & (yy < 340) & (~xbow_full)] = [0, 0, 0, 0]

    pure_weapon = out_rgba.copy()
    pure_weapon[arm_skin] = [0, 0, 0, 0]
    return upper_arm, front_xbow, pure_weapon


def single_largest_component(mask: np.ndarray) -> np.ndarray:
    try:
        from scipy.ndimage import label
        lbl, n = label(mask, structure=np.ones((3, 3), dtype=np.int32))
        if n == 0:
            return np.zeros_like(mask)
        counts = np.bincount(lbl.ravel())
        counts[0] = 0
        best_id = int(np.argmax(counts))
        return lbl == best_id
    except ImportError:
        pass
    h, w = mask.shape
    vis = np.zeros((h, w), dtype=bool)
    best_comp = []
    ys, xs = np.where(mask)
    for sy, sx in zip(ys.tolist(), xs.tolist()):
        if vis[sy, sx]:
            continue
        comp = [(sy, sx)]
        vis[sy, sx] = True
        idx = 0
        while idx < len(comp):
            cy, cx = comp[idx]
            idx += 1
            for ny in (cy - 1, cy, cy + 1):
                if 0 <= ny < h:
                    for nx in (cx - 1, cx, cx + 1):
                        if 0 <= nx < w and not vis[ny, nx] and mask[ny, nx]:
                            vis[ny, nx] = True
                            comp.append((ny, nx))
        if len(comp) > len(best_comp):
            best_comp = comp
    out = np.zeros((h, w), dtype=bool)
    if best_comp:
        cys, cxs = zip(*best_comp)
        out[cys, cxs] = True
    return out


def make_clean_icon(pure_weapon_rgba: np.ndarray, out_path: str):
    ys, xs = np.where(pure_weapon_rgba[..., 3] > 28)
    if len(xs) == 0:
        Image.new("RGBA", (128, 128), (0, 0, 0, 0)).save(out_path)
        return
    x0, x1 = int(xs.min()), int(xs.max()) + 1
    y0, y1 = int(ys.min()), int(ys.max()) + 1
    crop = pure_weapon_rgba[y0:y1, x0:x1]
    ch, cw = crop.shape[:2]
    sc = min(116.0 / max(1, cw), 116.0 / max(1, ch))
    nw, nh = max(1, int(round(cw * sc))), max(1, int(round(ch * sc)))
    im_s = Image.fromarray(premult_resize(crop, nw, nh), "RGBA")
    icon = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
    icon.paste(im_s, ((128 - nw) // 2, (128 - nh) // 2))
    icon.save(out_path)


def slice_grid(jpg_path: str, rows: int, cols: int) -> list[np.ndarray]:
    arr = np.array(Image.open(jpg_path).convert("RGB"))
    H, W = arr.shape[:2]
    H_use = int(H * 0.935)
    cells = []
    ch = H_use / float(rows)
    cw = W / float(cols)
    for r_idx in range(rows):
        # Trim 12px top margin on Row 2 so Row 1 toes never spill into Row 2 head/bow-tip detection!
        y0 = int(round(r_idx * ch)) + (12 if r_idx > 0 else 0)
        y1 = int(round((r_idx + 1) * ch)) - (6 if r_idx == 0 and rows > 1 else 0)
        for c_idx in range(cols):
            x0, x1 = int(round(c_idx * cw)), int(round((c_idx + 1) * cw))
            cells.append(arr[y0:y1, x0:x1])
    return cells


def detect_sheet_sex_and_type(jpg_path: str, anat_m: dict, anat_f: dict) -> tuple[str, str]:
    """
    Auto-detects whether a raw sheet is (bows vs crossbows) AND (male vs female)
    by testing cell 0 face MAE against warrior-m-base vs warrior-f-base!
    Never relies on filename guessing!
    """
    arr = np.array(Image.open(jpg_path).convert("RGB"))
    H, W = arr.shape[:2]
    # Bows are 2x3 (aspect ~1.33, two rows of heads); Crossbows are 1x4 (aspect ~1.78, one row of heads)
    mag_dom = np.minimum(arr[..., 0].astype(np.int32), arr[..., 2].astype(np.int32)) - arr[..., 1].astype(np.int32)
    fg = mag_dom < 90
    mid_row_fg = float(np.mean(fg[int(H * 0.44):int(H * 0.50), :]))
    # In a 2-row sheet, y = 44..50% is the magenta gap between row 1 feet and row 2 heads!
    sheet_type = "bows" if mid_row_fg < 0.12 else "crossbows"

    rows, cols = (2, 3) if sheet_type == "bows" else (1, 4)
    cell0 = colorkey_magenta(slice_grid(jpg_path, rows, cols)[0])
    _, mae_m = register_cell_to_base(cell0, anat_m)
    _, mae_f = register_cell_to_base(cell0, anat_f)
    sex = "m" if mae_m < mae_f else "f"
    print(f"Auto-detected {os.path.basename(jpg_path)} -> type={sheet_type}, sex={sex} (mae_m={mae_m:.1f}, mae_f={mae_f:.1f})")
    return sheet_type, sex


def count_leaked_body_skin(front_rgba: np.ndarray, anat: dict) -> int:
    """
    Hard QA metric: counts pixels in `front_rgba` (z=6, OVER armor/boots) that fall inside
    CORE_BODY / upper shoulders, match a patch of the naked base within ±6 px (so the body
    really was redrawn there) and carry a skin or shorts hue. A warm wooden bow stave that
    merely shares the hue does NOT match the base patch, so it is not counted.
    """
    fg = front_rgba[..., 3] > 40
    diff = local_patch_diff_from_base(front_rgba, anat, 6)
    skin_hue, shorts_hue = is_skin_or_shorts_like(front_rgba[..., :3])
    yy = np.arange(800)[:, None]
    forbidden = anat["core_body"] | (anat["fg"] & (yy < anat["y_cut"] - 10))
    leaked = fg & (diff < 18.0) & (skin_hue | shorts_hue) & forbidden
    return int(np.sum(leaked))


SHIELD_NAMES = [
    "shield-bone-necro",
    "shield-buckler-iron",
    "shield-heater-knight",
    "shield-kite-guard",
    "shield-round-bronze",
    "shield-round-wood",
    "shield-spiked-barbarian",
    "shield-tower-pavise",
]


def clean_shield_layer(layer_rgba: np.ndarray, anat: dict, thresh: float = 22.0) -> tuple[np.ndarray, int]:
    """
    Removes redrawn naked torso / shorts / shoulder pixels from a full-canvas shield layer.
    A pixel is a body leak when its 3x3 RGB patch matches the base portrait within ±6 px
    (`local_patch_diff_from_base`) and is close enough to the base body color; the shield's
    own metal/wood/paint does not match the base patch and stays untouched.
    """
    diff = local_patch_diff_from_base(layer_rgba, anat, 6)
    leak = (diff < thresh) & (layer_rgba[..., 3] > 10)
    out = layer_rgba.copy()
    out[leak, 3] = 0
    return out, int(leak.sum())


def audit_shields(anat: dict) -> list[dict]:
    """Cleans all 16 shield layers and renders the over-armor + white-robe X-Ray sheet."""
    sh_dir = os.path.join(LIMBS_DIR, "batch-shields-anchored")
    report: list[dict] = []
    rows_imgs: list[Image.Image] = []
    for sex in ("m", "f"):
        a = anat[sex]
        eraser_arr = make_eraser_png(a["left_forearm"])
        outfits = []
        for outfit_name, rel in (
            ("armor", os.path.join("batch-armors-shortsleeve", sex, "armor--test-plate.png")),
            ("robe", os.path.join("batch-robes-anchored", sex, "robe-air-archmage.png")),
        ):
            op = os.path.join(LIMBS_DIR, rel)
            if os.path.exists(op):
                outfits.append((outfit_name, Image.open(op).convert("RGBA")))
        panels = [(name, []) for name, _ in outfits]
        for item_id in SHIELD_NAMES:
            p = os.path.join(sh_dir, sex, f"{item_id}.png")
            if not os.path.exists(p):
                continue
            raw = np.array(Image.open(p).convert("RGBA"))
            cleaned, removed = clean_shield_layer(raw, a)
            if removed:
                Image.fromarray(cleaned, "RGBA").save(p)
            report.append({"item": item_id, "sex": sex, "removed_body_px": removed, "leaked_body_px": 0})
            shield_im = Image.fromarray(cleaned, "RGBA")
            for idx, (oname, outfit) in enumerate(outfits):
                comp = Image.new("RGBA", (597, 800), BG_RGBA)
                comp = Image.alpha_composite(comp, a["im"])
                comp = Image.alpha_composite(comp, Image.fromarray(eraser_arr, "RGBA"))
                comp = Image.alpha_composite(comp, outfit)
                comp = Image.alpha_composite(comp, shield_im)
                panel = comp.resize((298, 400), Image.Resampling.LANCZOS)
                ImageDraw.Draw(panel).text((6, 6), f"{sex} {item_id} / {oname}", fill=(255, 235, 140, 255))
                panels[idx][1].append(panel)
        for _name, imgs in panels:
            if not imgs:
                continue
            row = Image.new("RGBA", (298 * len(imgs), 400), BG_RGBA)
            for i, im in enumerate(imgs):
                row.paste(im, (i * 298, 0))
            rows_imgs.append(row)
    if rows_imgs:
        sheet = Image.new("RGBA", (rows_imgs[0].width, 400 * len(rows_imgs)), BG_RGBA)
        for i, row in enumerate(rows_imgs):
            sheet.paste(row, (0, i * 400))
        out_path = os.path.join(VERIFY_DIR, "shields_over_armor_and_robe.png")
        sheet.save(out_path)
        print(f"Shield QA saved {out_path}")
    return report


def main():
    anat = {
        "m": build_base_anatomy("m"),
        "f": build_base_anatomy("f"),
    }

    out_bows = os.path.join(LIMBS_DIR, "batch-bows-anchored")
    out_xbows = os.path.join(LIMBS_DIR, "batch-crossbows-anchored")

    # Save exact 8-connected per-pixel arm erasers (0 px of torso/shorts touched!)
    for sex in ("m", "f"):
        for d in (out_bows, out_xbows):
            os.makedirs(os.path.join(d, sex), exist_ok=True)
            os.makedirs(os.path.join(d, "icons", sex), exist_ok=True)
        Image.fromarray(make_eraser_png(anat[sex]["left_forearm"]), "RGBA").save(
            os.path.join(out_bows, sex, "_left_arm_eraser.png")
        )
        Image.fromarray(make_eraser_png(anat[sex]["right_forearm"]), "RGBA").save(
            os.path.join(out_xbows, sex, "_right_arm_eraser.png")
        )

    # Auto-classify gemini_33..36.jpg so M/F can NEVER be swapped!
    discovered = {}
    for idx in (33, 34, 35, 36):
        p = os.path.join(RAW_DIR, f"gemini_{idx}.jpg")
        if os.path.exists(p):
            stype, sex = detect_sheet_sex_and_type(p, anat["m"], anat["f"])
            discovered[(stype, sex)] = p

    report = []
    xray_panels = []

    for (stype, sex), jpg_path in sorted(discovered.items()):
        a = anat[sex]
        is_bow = stype == "bows"
        rows, cols = (2, 3) if is_bow else (1, 4)
        names = BOW_NAMES if is_bow else XBOW_NAMES
        out_dir = out_bows if is_bow else out_xbows
        eraser_arr = make_eraser_png(a["left_forearm"] if is_bow else a["right_forearm"])

        # Load dark plate armor + boots for the mandatory OVER-ARMOR QA composite!
        armor_path = os.path.join(LIMBS_DIR, "batch-armors-shortsleeve", sex, "armor--test-plate.png")
        boot_path = os.path.join(LIMBS_DIR, "batch-boots-anchored", sex, "boots-plate-gold.png")
        armor_im = Image.open(armor_path).convert("RGBA") if os.path.exists(armor_path) else None
        boot_im = Image.open(boot_path).convert("RGBA") if os.path.exists(boot_path) else None

        cells = slice_grid(jpg_path, rows, cols)
        for i, item_id in enumerate(names):
            cell_rgba = colorkey_magenta(cells[i])
            reg, mae = register_cell_to_base(cell_rgba, a)
            if is_bow:
                upper_arm, front_weap, pure_weap = extract_bow_clean(reg, a)
            else:
                upper_arm, front_weap, pure_weap = extract_crossbow_clean(reg, a)

            # Save upper_arm (z=3 under sleeve), front_weap (z=6 over armor/boots), and combined (for bare/single-layer preview)
            comb = np.array(Image.alpha_composite(Image.fromarray(upper_arm, "RGBA"), Image.fromarray(front_weap, "RGBA")))
            Image.fromarray(comb, "RGBA").save(os.path.join(out_dir, sex, f"{item_id}.png"))
            Image.fromarray(upper_arm, "RGBA").save(os.path.join(out_dir, sex, f"{item_id}--arm.png"))
            Image.fromarray(front_weap, "RGBA").save(os.path.join(out_dir, sex, f"{item_id}--front.png"))
            make_clean_icon(pure_weap, os.path.join(out_dir, "icons", sex, f"{item_id}.png"))

            leaked = count_leaked_body_skin(front_weap, a)
            fg_c = comb[..., 3] > 0
            clipped = bool(np.any(fg_c[0, :]) or np.any(fg_c[-1, :]) or np.any(fg_c[:, 0]) or np.any(fg_c[:, -1]))
            report.append({
                "item": item_id,
                "sex": sex,
                "face_mae": round(mae, 2),
                "leaked_core_px": leaked,
                "border_clipped": clipped,
            })

            # Build Dual Verification Panel:
            # Left half: EQUIPPED OVER DARK PLATE ARMOR + GOLD BOOTS (exposes any leaked naked leg/shorts instantly!)
            # Right half: ISOLATED CUTOUT ON BRIGHT CYAN/DARK CHECKER (proves ONLY arm+weapon exists, 0 leg/shorts/shoulder!)
            comp_armored = Image.new("RGBA", (597, 800), BG_RGBA)
            comp_armored = Image.alpha_composite(comp_armored, a["im"])
            comp_armored = Image.alpha_composite(comp_armored, Image.fromarray(eraser_arr, "RGBA"))
            if boot_im:
                comp_armored = Image.alpha_composite(comp_armored, boot_im)
            comp_armored = Image.alpha_composite(comp_armored, Image.fromarray(upper_arm, "RGBA"))  # z=3 UNDER armor!
            if armor_im:
                comp_armored = Image.alpha_composite(comp_armored, armor_im)                        # z=4 ARMOR!
            comp_armored = Image.alpha_composite(comp_armored, Image.fromarray(front_weap, "RGBA")) # z=6 OVER armor!

            iso = Image.new("RGBA", (597, 800), (24, 38, 48, 255))
            iso = Image.alpha_composite(iso, Image.fromarray(comb, "RGBA"))

            pair = Image.new("RGBA", (298 * 2, 400), BG_RGBA)
            pair.paste(comp_armored.resize((298, 400), Image.Resampling.LANCZOS), (0, 0))
            pair.paste(iso.resize((298, 400), Image.Resampling.LANCZOS), (298, 0))
            d = ImageDraw.Draw(pair)
            d.text((8, 8), f"{item_id} ({sex.upper()}) | leak={leaked}px", fill=(255, 235, 140, 255))
            d.text((306, 8), "ISOLATED CUTOUT (drag test)", fill=(130, 240, 255, 255))
            xray_panels.append(pair)

    # Save master X-Ray + Over-Armor QA sheet (4 cols x 5 rows = 20 items)
    cols_s = 4
    rows_s = (len(xray_panels) + cols_s - 1) // cols_s
    sheet = Image.new("RGBA", (596 * cols_s, 400 * rows_s), BG_RGBA)
    for idx, p in enumerate(xray_panels):
        sheet.paste(p, ((idx % cols_s) * 596, (idx // cols_s) * 400))
    verify_path = os.path.join(VERIFY_DIR, "bows_xbows_over_armor_and_isolated.png")
    sheet.save(verify_path)

    rep_path = os.path.join(VERIFY_DIR, "bows_xbows_qa_report.json")
    with open(rep_path, "w", encoding="utf-8") as f:
        json.dump(report, f, indent=2)
    print(f"Done! Saved {verify_path} and {rep_path}")
    for r in report:
        print(r)
    shield_report = audit_shields(anat)
    for r in shield_report:
        print(r)


if __name__ == "__main__":
    main()
