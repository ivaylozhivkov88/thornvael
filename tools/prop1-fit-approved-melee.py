"""Fit the currently displayed melee hand/weapon layers to the approved base.

The placement is read from the local doll-test catalog. Source paintings and
the catalog are preserved; the output is a separately named 597 × 800 layer.
"""

from pathlib import Path
import json
import re

import numpy as np
from PIL import Image
from scipy.ndimage import binary_dilation, binary_erosion, distance_transform_edt, label


ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / 'public'
ART = PUBLIC / 'townart'
W, H = 597, 800


def fitted(source, base, left, top, width, height):
    # The source preview used a #20202a backdrop, including a large opaque
    # matte under the painted wrist. It disappears on doll-test but forms a
    # visible blue rectangle in the brown gameplay portrait. Remove only the
    # large flat matte components before resampling the approved painting.
    original = np.asarray(source).copy()
    distance = np.max(np.abs(original[:, :, :3].astype(int) - np.array([32, 32, 42])), axis=2)
    components, _ = label(distance <= 2, np.ones((3, 3)))
    counts = np.bincount(components.ravel())
    matte = (counts >= 64) & (np.arange(len(counts)) != 0)
    background = matte[components]
    edge = binary_dilation(background, iterations=2) & (distance < 16)
    original[background, 3] = 0
    original[edge, 3] = np.round(original[edge, 3] * np.clip((distance[edge] - 2) / 14, 0, 1)).astype(np.uint8)
    source = Image.fromarray(original)
    overlay = Image.new('RGBA', (W, H))
    scaled = source.resize((width, height), Image.Resampling.LANCZOS)
    overlay.alpha_composite(scaled, (left, top))
    rgba = np.asarray(overlay).copy()
    body = np.asarray(base)

    # The source patch begins in the middle of the forearm. Sample its actual
    # colour against the body in the overlap, then blend only the skin paint.
    # The underlying body supplies the original silhouette under the seam.
    y = np.arange(H)[:, None]
    x = np.arange(W)[None, :]
    sample_area = (y >= top + 3) & (y < top + 16) & (rgba[:, :, 3] > 170) & (body[:, :, 3] > 200)
    r, g, b = [rgba[:, :, c].astype(float) for c in range(3)]
    skin = (r > 110) & (r - g > 12) & (g - b > 5)
    sample_area &= skin
    if np.count_nonzero(sample_area) < 12:
        raise ValueError(f'No reliable forearm overlap at {left}, {top}')
    delta = np.median(body[sample_area, :3].astype(float) - rgba[sample_area, :3].astype(float), axis=0)
    overlap_weight = np.clip((top + 85 - y) / 45, 0, 1)
    weight = overlap_weight * skin * (x >= 165) * (x <= 250)
    rgb = rgba[:, :, :3].astype(float) + weight[:, :, None] * delta
    rgba[:, :, :3] = np.clip(rgb, 0, 255).astype(np.uint8)
    # Do not fade the actual weapon; the only nontransparent paint in these
    # top rows is the wrist patch which overlaps the existing forearm.
    seam = np.clip((y - top) / 13, 0, 1)
    rgba[:, :, 3] = np.round(rgba[:, :, 3] * seam).astype(np.uint8)
    # Reuse neighbouring opaque paint on the extracted antialiased edge;
    # this removes the coloured fringe without erasing fine blade details.
    core = binary_erosion(rgba[:, :, 3] >= 230, iterations=1)
    distance, nearest = distance_transform_edt(~core, return_indices=True)
    edge = (rgba[:, :, 3] > 0) & (rgba[:, :, 3] < 230) & (distance <= 3)
    rgba[edge, :3] = rgba[nearest[0][edge], nearest[1][edge], :3]
    return Image.fromarray(rgba)


def main():
    html = (PUBLIC / 'doll-test.html').read_text(encoding='utf-8')
    catalog = json.loads(re.search(r'const DATA = (.*);', html).group(1))
    visible = set(catalog['items']['handweapon'])
    for sex in ('m', 'f'):
        body = f'warrior-{sex}'
        base = Image.open(ART / 'doll-new' / f'{body}-base.png').convert('RGBA')
        for key, spec in catalog['bodies'][body].items():
            if not key.startswith('handweapon:') or spec['file'].split('/')[-2] != sex:
                continue
            name = key.split(':', 1)[1]
            if name not in visible:
                continue
            if name.startswith(('bow-', 'crossbow-', 'staff-', 'wand-', 'spear-')):
                continue
            if spec.get('rot', 0) != 0:
                raise ValueError(f'Unexpected rotation for {body}/{name}')
            source = Image.open(PUBLIC / spec['file']).convert('RGBA')
            result = fitted(source, base, round(W * spec['x'] / 100), round(H * spec['y'] / 100),
                            round(W * spec['w'] / 100 * spec.get('scale', 1)), round(H * spec['h'] / 100 * spec.get('scale', 1)))
            result.save(ART / 'doll-anchored' / sex / f'melee-{name}--fit.png')


if __name__ == '__main__':
    main()
