"""Derive boot-aware leg cutouts for the four plate/cuirass armours.

Those approved armour paintings include full greaves/legs. Because armour is
painted above boots, tall boots show only as a second contour behind the
painted greaves. For each armour and each approved boot/shoe art the same
armour painting is stored with alpha cleared below the boot's top line
(max(boot top, 500), where no skirt hem reaches), so the boot reads cleanly.
Two variants are produced: the normal armour and the shield arm-cut variant
(--cutout) so the erased-arm rule keeps working with boots equipped. The boot
layers also record that cut line so runtime clips the base body's old legs
below it (no bare-leg sliver behind a narrower boot). Originals are untouched.
"""

import json
import re
from pathlib import Path
from PIL import Image
import numpy as np

folder_base = Path('public/townart/doll-anchored')
armors = ('armor--test-plate', 'armor--scrap-plate', 'armor--leather-heavy', 'armor--golden-imperial')
layer_path = Path('src/doll-layers.json')
tables = json.loads(layer_path.read_text(encoding='utf-8'))
boot_cuts = {}

for sex in ('m', 'f'):
    folder = folder_base / sex
    boot_files = sorted([p for p in folder.iterdir() if (p.name.startswith('boots-') or p.name.startswith('shoes-')) and p.name.endswith('--fit.png')])
    boots = {}
    for p in boot_files:
        alpha = np.array(Image.open(p).convert('RGBA'))[:, :, 3] > 8
        ys, _ = np.where(alpha)
        cut_y = max(int(ys.min()), 500)
        boots[p.name[:-len('--fit.png')]] = cut_y
        boot_cuts[(sex, p.name[:-len('--fit.png')])] = cut_y
    for armor in armors:
        sources = {
            f'{armor}--leg-{{boot}}.png': np.array(Image.open(folder / f'{armor}.png').convert('RGBA')),
            f'{armor}--leg-{{boot}}--cutout.png': np.array(Image.open(folder / f'{armor}--cutout.png').convert('RGBA')),
        }
        yy = np.arange(next(iter(sources.values())).shape[0])[:, None]
        for boot_stem, cut_y in boots.items():
            below = yy >= cut_y
            for pattern, pixels in sources.items():
                out = pixels.copy()
                out[:, :, 3] = np.where(below, 0, out[:, :, 3])
                Image.fromarray(out).save(folder / pattern.format(boot=boot_stem))

for table in tables.values():
    for layer in table.values():
        if layer.get('dir') not in ('doll-anchored/m', 'doll-anchored/f'):
            continue
        sex = layer['dir'].endswith('/m') and 'm' or 'f'
        stem = Path(layer['file']).stem
        if stem in armors:
            layer['legCutFiles'] = {b: f'{stem}--leg-{b}.png' for b in boots}
            layer['legCutCutFiles'] = {b: f'{stem}--leg-{b}--cutout.png' for b in boots}
        else:
            boot_stem = re.sub(r'--fit\.png$', '', layer['file'])
            if (sex, boot_stem) in boot_cuts:
                layer['legClipY'] = boot_cuts[(sex, boot_stem)]
layer_path.write_text(json.dumps(tables, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
print('armour leg cutouts:', len(armors) * 8 * 4, 'boot clip lines:', boot_cuts)
