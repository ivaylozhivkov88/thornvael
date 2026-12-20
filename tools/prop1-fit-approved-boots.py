"""Remove disconnected canvas-edge debris from the approved fitted footwear."""

from pathlib import Path
import json
from PIL import Image
import numpy as np
from scipy.ndimage import label, find_objects

root = Path('public/townart/doll-anchored')
styles = ('boots-brigandine', 'boots-fur', 'boots-leather', 'boots-metal',
          'boots-plate-gold', 'boots-ranger', 'shoes-mage', 'shoes-peasant')

for sex in ('m', 'f'):
    for style in styles:
        original = root / sex / f'{style}.png'
        fitted = root / sex / f'{style}--fit.png'
        pixels = np.array(Image.open(original).convert('RGBA'))
        components, count = label(pixels[:, :, 3] > 8)
        sizes = np.bincount(components.ravel())
        bounds = find_objects(components)
        largest = sorted(range(1, count + 1), key=lambda i: sizes[i], reverse=True)[:2]
        # Both legitimate boots are centred under the legs. The old male
        # artwork also has separate components touching the bottom/right edge.
        for component in largest:
            ys, xs = bounds[component - 1]
            if not (180 <= xs.start < xs.stop <= 440 and ys.stop <= 780):
                raise ValueError(f'Unexpected boot bounds: {original}: {xs}, {ys}')
        pixels[:, :180, 3] = 0
        pixels[:, 440:, 3] = 0
        pixels[780:, :, 3] = 0
        # A second defect is the solid preview matte immediately around the
        # shoe contours. Remove only matching colour connected to transparency;
        # preserve isolated dark pixels within the painting.
        matte = (pixels[:, :, 3] > 0) & (np.max(np.abs(pixels[:, :, :3].astype(int) - [32, 32, 42]), axis=2) <= 2)
        background, _ = label((pixels[:, :, 3] == 0) | matte, np.ones((3, 3)))
        exterior = np.unique(background[pixels[:, :, 3] == 0])
        pixels[matte & np.isin(background, exterior), 3] = 0
        Image.fromarray(pixels).save(fitted)

layer_path = Path('src/doll-layers.json')
tables = json.loads(layer_path.read_text(encoding='utf-8'))
for table in tables.values():
    for layer in table.values():
        if layer.get('dir') in ('doll-anchored/m', 'doll-anchored/f'):
            for style in styles:
                if layer.get('file') == f'{style}.png':
                    layer['file'] = f'{style}--fit.png'
layer_path.write_text(json.dumps(tables, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
