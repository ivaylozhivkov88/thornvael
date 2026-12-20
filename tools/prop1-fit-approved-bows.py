"""Derive cleaned bow split layers from the existing approved 597×800 art.

No source PNG is overwritten. Remove the residual arm outlines from the front
splits and feather the elbow overlap on both sides of the seam. The six bow
models share a pose; each retains its own original grip and weapon painting.
"""

from pathlib import Path
from statistics import median

import numpy as np
from PIL import Image, ImageChops, ImageDraw
from scipy.ndimage import binary_dilation, binary_erosion, distance_transform_edt, gaussian_filter1d, label


ROOT = Path(__file__).resolve().parents[1] / 'public/townart/doll-anchored'
BOWS = (
    'bow-short-hunting', 'bow-long-yew', 'bow-composite-recurved',
    'bow-elven-ranger', 'bow-steel-war', 'bow-bone-necro',
)
CROSSBOWS = (
    'crossbow-light-wood', 'crossbow-heavy-arbalest',
    'crossbow-repeater', 'crossbow-dark-rune',
)
# The actual string attaches at the inside of the two painted limb tips.
# Coordinates are measured independently on each 597×800 source silhouette.
STRING_TIPS = {
    'm': {
        'bow-short-hunting': ((480, 178), (404, 511)),
        'bow-long-yew': ((484, 156), (414, 520)),
        'bow-composite-recurved': ((487, 190), (415, 506)),
        'bow-elven-ranger': ((490, 166), (409, 536)),
        'bow-steel-war': ((487, 153), (414, 517)),
        'bow-bone-necro': ((495, 157), (415, 518)),
    },
    'f': {
        'bow-short-hunting': ((491, 163), (397, 511)),
        'bow-long-yew': ((504, 128), (413, 517)),
        'bow-composite-recurved': ((501, 146), (400, 503)),
        'bow-elven-ranger': ((502, 128), (405, 508)),
        'bow-steel-war': ((504, 130), (406, 510)),
        'bow-bone-necro': ((502, 129), (398, 508)),
    },
}
# Each crossbow string is cocked at the stock latch and two limb tips.
# Its extracted original line on the right ended above the physical limb.
# The old endpoints are used solely to remove residual string pixels.
CROSSBOW_STRINGS = {
    'm': {
        'crossbow-light-wood': ((102, 507), (175, 482), (228, 535), (229, 529)),
        'crossbow-heavy-arbalest': ((103, 500), (184, 472), (241, 532), (229, 516)),
        'crossbow-repeater': ((109, 506), (177, 472), (230, 532), (230, 523)),
        'crossbow-dark-rune': ((130, 531), (177, 472), (225, 535), (225, 519)),
    },
    'f': {
        'crossbow-light-wood': ((104, 498), (181, 469), (227, 529), (226, 515)),
        'crossbow-heavy-arbalest': ((112, 498), (180, 469), (232, 526), (225, 509)),
        'crossbow-repeater': ((115, 501), (180, 471), (222, 531), (227, 512)),
        'crossbow-dark-rune': ((128, 515), (181, 468), (221, 529), (222, 505)),
    },
}
# Male robes paint the old, hanging hand at the hip. The following traced
# boundaries remove only that hand when a bow has already replaced it.
ROBE_HANDS = {
    'apprentice': [(381, 430), (376, 441), (372, 451), (370, 466), (368, 477)],
    'fire-mage': [(380, 431), (375, 441), (372, 451), (371, 465), (370, 477)],
    'water-mage': [(375, 430), (370, 438), (367, 448), (369, 459), (369, 478)],
    'earth-druid': [(377, 431), (371, 440), (369, 449), (369, 460), (368, 478)],
    'air-archmage': [(372, 429), (367, 436), (364, 447), (363, 465), (364, 474)],
    'astral-master': [(378, 429), (373, 439), (370, 447), (367, 457), (365, 465), (366, 475)],
    'necro-acolyte': [(373, 429), (369, 437), (365, 446), (362, 458), (364, 477)],
    'necro-lord': [(374, 430), (371, 438), (366, 447), (364, 456), (366, 474)],
}


def feather_arm(arm, base, sex, crossbow=False):
    start, end = (275, 288) if sex == 'm' else ((263, 276) if crossbow else (279, 292))
    samples = [(base.getpixel((x, y)), arm.getpixel((x, y)))
               for y in range(end - 7, end)
               for x in range(345, 405)
               if min(base.getpixel((x, y))[3], arm.getpixel((x, y))[3]) > 200]
    delta = np.array([median([b[c] for b, a in samples]) - median([a[c] for b, a in samples])
                      for c in range(3)])
    rgba = np.asarray(arm).copy()
    rows = np.arange(arm.height)
    blend = np.clip((end + 28 - rows) / 28, 0, 1)[:, None, None]
    rgb = rgba[:, :, :3].astype(float) + blend * delta
    rgba[:, :, :3] = np.clip(rgb, 0, 255).astype(np.uint8)
    fade = np.clip((rows - start) / (end - start), 0, 1)[:, None]
    rgba[:, :, 3] = np.round(rgba[:, :, 3] * fade).astype(np.uint8)
    # Source edge pixels contain a reddish fringe left by the old background
    # extraction. Reuse nearby inner paint only on the semi-transparent edge.
    core = binary_erosion(rgba[:, :, 3] >= 230, iterations=1)
    distance, nearest = distance_transform_edt(~core, return_indices=True)
    edge = (rgba[:, :, 3] > 0) & (rgba[:, :, 3] < 230) & (distance <= 3)
    rgba[edge, :3] = rgba[nearest[0][edge], nearest[1][edge], :3]
    arm = Image.fromarray(rgba)

    # Blend the elbow's local paint rather than introducing a different arm.
    # The patch uses the same silhouette, and the alpha-weighted vertical blend
    # eliminates the abrupt RGB jump across the old horizontal cut line.
    combined = np.asarray(Image.alpha_composite(base, arm)).copy()
    alpha = combined[:, :, 3].astype(float) / 255
    smooth_alpha = gaussian_filter1d(alpha, sigma=3, axis=0)
    smooth_rgb = gaussian_filter1d(combined[:, :, :3] * alpha[:, :, None], sigma=3, axis=0)
    smooth_rgb /= np.maximum(smooth_alpha[:, :, None], 0.001)
    y = np.arange(arm.height)[:, None]
    x = np.arange(arm.width)[None, :]
    cx = 388 if sex == 'm' else 374
    cy = end
    weight = np.clip(1 - abs(y - cy) / 14, 0, 1) * np.clip(1 - abs(x - cx) / 35, 0, 1)
    weight *= x >= (358 if sex == 'm' else 350)
    patch = combined.copy()
    patch[:, :, :3] = np.clip(smooth_rgb, 0, 255).astype(np.uint8)
    patch[:, :, 3] = np.round(combined[:, :, 3] * weight).astype(np.uint8)
    return Image.alpha_composite(arm, Image.fromarray(patch))


def feather_base(base, sex, crossbow=False):
    mask = Image.new('L', base.size, 255)
    draw = ImageDraw.Draw(mask)
    x0, x1 = (358, 405) if sex == 'm' else (350, 395)
    start, end = (284, 290) if sex == 'm' else ((272, 278) if crossbow else (288, 294))
    for y in range(start, end + 1):
        draw.line((x0, y, x1, y), fill=round((end - y) * 255 / (end - start)))
    base = base.copy()
    base.putalpha(ImageChops.multiply(base.getchannel('A'), mask))
    return base


def clean_crossbow_base(base, sex):
    # The male cutout still includes a thin strip of the former hanging hand
    # at the outer edge of the trousers. Trace its measured skin boundary.
    if sex == 'm':
        mask = Image.new('L', base.size, 255)
        ImageDraw.Draw(mask).polygon([(218, 418), (228, 418), (228, 423),
                                      (227, 428), (227, 436), (226, 439),
                                      (225, 443), (225, 450), (218, 450)], fill=0)
        base.putalpha(ImageChops.multiply(base.getchannel('A'), mask))
    return base


def clean_front(front, arm, sex, bow):
    pixels = np.asarray(front)
    components, _ = label(pixels[:, :, 3] > 24, np.ones((3, 3)))
    counts = np.bincount(components.ravel())
    counts[0] = 0
    # The weapon, string and grip comprise the principal connected silhouette;
    # the small disconnected pixels are the residual forearm trim and specks.
    keep = binary_dilation(components == counts.argmax(), iterations=2)
    mask = Image.fromarray((keep * 255).astype(np.uint8))
    if sex == 'm':
        outline = [(0,292),(432,292),(432,322),(429,344),(425,367),(410,390),(0,390)]
    else:
        outline = [(0,295),(425,295),(429,325),(424,350),(417,373),(403,396),(0,396)]
    ImageDraw.Draw(mask).polygon(outline, fill=0)
    front.putalpha(ImageChops.multiply(front.getchannel('A'), mask))
    # Remove thin separate runs to the left of the painted limb. Preserve
    # the limb itself and the joined paint at the attachment points.
    (x0, y0), (x1, y1) = STRING_TIPS[sex][bow]
    arr = np.asarray(front).copy()
    arm_alpha = np.asarray(arm)[:, :, 3]
    for y in range(y0 + 5, y1 - 5):
        x = x0 + (x1 - x0) * (y - y0) / (y1 - y0)
        opaque = arr[y, :, 3] > 4
        bounds = np.flatnonzero(np.diff(np.r_[False, opaque, False]))
        runs = list(zip(bounds[::2], bounds[1::2]))
        if runs:
            limb = max(runs, key=lambda span: span[1] - span[0])
            for left, right in runs:
                if (left, right) != limb and right - left <= 5 and abs((left + right) / 2 - x) <= 23:
                    arr[y, left:right, 3] = 0
        if 327 <= y <= 375:
            lo, hi = max(0, round(x) - 13), min(front.width, round(x) + 10)
            # The replacement arm already includes the original skin. Removing
            # duplicated front pixels here reveals that skin under the new string.
            covered = arm_alpha[y, lo:hi] > 230
            if covered.any():
                arr[y, lo:hi, 3][covered] = 0
    # These two original male paintings have detached lower string fragments
    # extending beyond the solid lower limb. They are outside the attachment.
    if sex == 'm' and bow in ('bow-long-yew', 'bow-composite-recurved'):
        arr[y1 + 4:, :438, 3] = 0
    if sex == 'm' and bow == 'bow-composite-recurved':
        arr[480:511, 423:432, 3] = 0
    # Removing a connected old string can leave tiny isolated fragments.
    # Keep the painted weapon and grip; discard only those specks.
    components, _ = label(arr[:, :, 3] > 24, np.ones((3, 3)))
    counts = np.bincount(components.ravel())
    tiny = (counts < 18) & (np.arange(len(counts)) != 0)
    if tiny.any():
        fragments = binary_dilation(tiny[components], iterations=1)
        arr[fragments, 3] = 0
    front = Image.fromarray(arr)
    scale = 4
    string = Image.new('RGBA', (front.width * scale, front.height * scale))
    draw = ImageDraw.Draw(string)
    draw.line((x0*scale, y0*scale, x1*scale, y1*scale), fill=(136, 117, 84, 235), width=5)
    draw.line((x0*scale, y0*scale, x1*scale, y1*scale), fill=(211, 192, 150, 240), width=2)
    # Box downsampling preserves the painted rope hue at partially covered
    # pixels. Lanczos ringing introduced orange colorkey-like edge artefacts.
    front.alpha_composite(string.resize(front.size, Image.Resampling.BOX))
    return front


def clean_crossbow_front(front, sex, crossbow):
    mask = Image.new('L', front.size, 255)
    draw = ImageDraw.Draw(mask)
    # The source split has disconnected pixels above its stock. On the male
    # source it also retained a strip of the old trousers behind the weapon.
    draw.rectangle((0, 0, 597, 364), fill=0)
    if sex == 'm':
        draw.polygon([(224, 365), (224, 401), (221, 422), (219, 440),
                      (211, 461), (205, 477), (205, 491), (250, 491),
                      (270, 365)], fill=0)
        draw.rectangle((225, 470, 245, 505), fill=0)
    front.putalpha(ImageChops.multiply(front.getchannel('A'), mask))
    left, latch, right, old_right = CROSSBOW_STRINGS[sex][crossbow]
    old_left = (130, 494) if sex == 'm' else (129, 488)
    if crossbow != 'crossbow-dark-rune':
        old_left = left
    arr = np.asarray(front).copy()
    for tip, new_tip in ((old_left, left), (old_right, right)):
        last = min(tip[1] + 4, new_tip[1] - 3)
        for y in range(latch[1] + 4, last):
            x = latch[0] + (tip[0] - latch[0]) * (y - latch[1]) / (tip[1] - latch[1])
            # The stock itself runs diagonally toward the stirrup. Keep its
            # local paint and clean the old string in the negative space.
            centre = latch[0] - (y - latch[1]) * 0.37
            lo, hi = max(0, round(x) - 9), min(front.width, round(x) + 10)
            for px in range(lo, hi):
                if abs(px - centre) > 15:
                    arr[y, px, 3] = 0
    front = Image.fromarray(arr)
    scale = 4
    string = Image.new('RGBA', (front.width * scale, front.height * scale))
    draw = ImageDraw.Draw(string)
    line = [(x * scale, y * scale) for x, y in (left, latch, right)]
    draw.line(line, fill=(123, 101, 72, 235), width=5)
    draw.line(line, fill=(196, 176, 134, 235), width=2)
    front.alpha_composite(string.resize(front.size, Image.Resampling.BOX))
    return front


def repair_robe_hand(source, trace):
    mask = Image.new('L', source.size, 255)
    ImageDraw.Draw(mask).polygon([*trace, (420, trace[-1][1]), (420, trace[0][1])], fill=0)
    alpha = np.asarray(source.getchannel('A'))
    pixels = np.asarray(source).copy()
    removed = np.asarray(mask) == 0
    y0, y1 = trace[0][1], trace[-1][1]

    def edge_at(y):
        present = np.flatnonzero(alpha[y, 340:420] > 100)
        return int(present[-1] + 340) if len(present) else 360

    # The old hand overlapped a strip of robe at its edge. Interpolate the
    # cloth silhouette between the unoccluded rows and reflect nearby cloth
    # texture into that narrow strip. This avoids a rectangular arm-shaped notch.
    top_edge = edge_at(y0 - 4)
    bottom_edge = edge_at(y1 + 4)
    for y in range(y0, y1 + 1):
        present = np.flatnonzero((alpha[y, 340:420] > 100) & ~removed[y, 340:420])
        if not len(present):
            continue
        edge = int(present[-1] + 340)
        t = (y - y0) / max(1, y1 - y0)
        smooth = t * t * (3 - 2 * t)
        target = min(edge_at(y), round(top_edge * (1 - smooth) + bottom_edge * smooth))
        pixels[y, removed[y], 3] = 0
        for x in range(edge + 1, target + 1):
            if not removed[y, x] or not alpha[y, x]:
                continue
            sample = max(340, edge - (x - edge))
            pixels[y, x, :3] = pixels[y, sample, :3]
            pixels[y, x, 3] = min(alpha[y, x], 150 if x == target else 255)
    return Image.fromarray(pixels)


def main():
    for sex in ('m', 'f'):
        path = ROOT / sex
        base = Image.open(path / '_left_arm_cutout.png').convert('RGBA')
        feather_base(base, sex).save(path / '_left_arm_bow_fit_cutout.png')
        for bow in BOWS:
            source_arm = Image.open(path / f'{bow}--arm.png').convert('RGBA')
            source_front = Image.open(path / f'{bow}--front.png').convert('RGBA')
            if source_arm.size != (597, 800) or source_front.size != (597, 800):
                raise ValueError(f'Bow canvas mismatch: {sex} {bow}')
            feather_arm(source_arm, base, sex).save(path / f'{bow}--fit--arm.png')
            clean_front(source_front, source_arm, sex, bow).save(path / f'{bow}--fit--front.png')
        mirrored_base = Image.open(path / '_right_arm_cutout.png').convert('RGBA').transpose(Image.Transpose.FLIP_LEFT_RIGHT)
        fitted_base = feather_base(mirrored_base, sex, crossbow=True).transpose(Image.Transpose.FLIP_LEFT_RIGHT)
        clean_crossbow_base(fitted_base, sex).save(path / '_right_arm_crossbow_fit_cutout.png')
        for crossbow in CROSSBOWS:
            source_arm = Image.open(path / f'{crossbow}--arm.png').convert('RGBA').transpose(Image.Transpose.FLIP_LEFT_RIGHT)
            source_front = Image.open(path / f'{crossbow}--front.png').convert('RGBA')
            feather_arm(source_arm, mirrored_base, sex, crossbow=True).transpose(Image.Transpose.FLIP_LEFT_RIGHT).save(path / f'{crossbow}--fit--arm.png')
            clean_crossbow_front(source_front, sex, crossbow).save(path / f'{crossbow}--fit--front.png')
    path = ROOT / 'm'
    for robe, trace in ROBE_HANDS.items():
        source = Image.open(path / f'robe-{robe}.png').convert('RGBA')
        repair_robe_hand(source, trace).save(path / f'robe-{robe}--bow-fit.png')


if __name__ == '__main__':
    main()
