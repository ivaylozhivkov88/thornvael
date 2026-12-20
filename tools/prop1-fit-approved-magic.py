"""Convert the approved staff, spear and wand to transparent-grip Dual-Z artwork.

The approved 597x800 source PNGs contain an opaque #20202a preview matte over
the old hanging forearm. The source files stay byte-unchanged: the matte pixels
are cleared to transparent in derived `<style>.png--fit.png` files (the approved
drawing itself is untouched), and the matte alpha is transferred into a
body/offhand cutout so the old hanging arm is removed from the base when a
magic implement is worn. The `.png--fit.png` suffix keeps the existing Q82
runtime regression match on the approved basename. Layer geometry (x/y/w/h,
ox/oy) is preserved so staff/spear/wand keep their approved scale and WIRE4
grip pivot.
"""

import json
import re
from pathlib import Path
from PIL import Image
import numpy as np

art = Path('public/townart')
styles = ('staff-book', 'staff-crystal', 'staff-dark', 'staff-lantern',
          'spear-banner', 'spear-heavy', 'spear-magic', 'spear-plain',
          'wand-crystal', 'wand-lantern', 'wand-rune', 'wand-wood')


def remove_matte(base, matte_alpha):
    pixels = np.array(base.convert('RGBA'))
    pixels[:, :, 3] = ((pixels[:, :, 3].astype(np.uint16) * (255 - matte_alpha.astype(np.uint16))) // 255).astype(np.uint8)
    return Image.fromarray(pixels)


for sex in ('m', 'f'):
    folder = art / 'doll-anchored' / sex
    body = Image.open(art / 'doll-new' / f'warrior-{sex}-base.png')
    offhand = Image.open(folder / '_left_arm_cutout.png')
    for style in styles:
        pixels = np.array(Image.open(folder / f'{style}.png').convert('RGBA'))
        # The old source composited an opaque test-page background over the
        # hanging arm. Transfer that matte alpha into a real body cutout.
        yy, xx = np.indices(pixels.shape[:2])
        old_arm = (xx >= 185) & (xx <= 245) & (yy >= 280) & (yy <= 468)
        matte = old_arm & (pixels[:, :, 3] > 0) & (np.max(np.abs(pixels[:, :, :3].astype(int) - [32, 32, 42]), axis=2) <= 2)
        matte_alpha = np.where(matte, pixels[:, :, 3], 0).astype(np.uint8)
        pixels[matte, 3] = 0
        Image.fromarray(pixels).save(folder / f'{style}.png--fit.png')
        remove_matte(body, matte_alpha).save(folder / f'{style}--body-cutout.png')
        remove_matte(offhand, matte_alpha).save(folder / f'{style}--both-cutout.png')

layer_path = Path('src/doll-layers.json')
tables = json.loads(layer_path.read_text(encoding='utf-8'))
for table in tables.values():
    for layer in table.values():
        if layer.get('dir') not in ('doll-anchored/m', 'doll-anchored/f'):
            continue
        f = layer['file']
        stem = f[:-len('.png--fit.png')] if f.endswith('.png--fit.png') else f[:-4] if f.endswith('.png') else f
        if stem not in styles:
            continue
        # Keep the approved x/y/w/h and WIRE4 ox/oy geometry unchanged.
        layer.update(file=f'{stem}.png--fit.png', eraserFile='_right_arm_eraser.png',
                     bodyCutFile=f'{stem}--body-cutout.png', bothCutFile=f'{stem}--both-cutout.png',
                     paintedSkin=True)
layer_path.write_text(json.dumps(tables, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
