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


def feather_arm(arm, base, sex):
    start, end = (275, 288) if sex == 'm' else (279, 292)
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
    cy = 288 if sex == 'm' else 292
    weight = np.clip(1 - abs(y - cy) / 14, 0, 1) * np.clip(1 - abs(x - cx) / 35, 0, 1)
    weight *= x >= (358 if sex == 'm' else 350)
    patch = combined.copy()
    patch[:, :, :3] = np.clip(smooth_rgb, 0, 255).astype(np.uint8)
    patch[:, :, 3] = np.round(combined[:, :, 3] * weight).astype(np.uint8)
    return Image.alpha_composite(arm, Image.fromarray(patch))


def feather_base(base, sex):
    mask = Image.new('L', base.size, 255)
    draw = ImageDraw.Draw(mask)
    x0, x1 = (358, 405) if sex == 'm' else (350, 395)
    start, end = (284, 290) if sex == 'm' else (288, 294)
    for y in range(start, end + 1):
        draw.line((x0, y, x1, y), fill=round((end - y) * 255 / (end - start)))
    base = base.copy()
    base.putalpha(ImageChops.multiply(base.getchannel('A'), mask))
    return base


def clean_front(front, sex):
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
    return front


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
            clean_front(source_front, sex).save(path / f'{bow}--fit--front.png')
    path = ROOT / 'm'
    for robe, trace in ROBE_HANDS.items():
        source = Image.open(path / f'robe-{robe}.png').convert('RGBA')
        mask = Image.new('L', source.size, 255)
        ImageDraw.Draw(mask).polygon([*trace, (420, trace[-1][1]), (420, trace[0][1])], fill=0)
        source.putalpha(ImageChops.multiply(source.getchannel('A'), mask))
        source.save(path / f'robe-{robe}--bow-fit.png')


if __name__ == '__main__':
    main()
