"""Convert the approved staff, spear and wand to transparent Dual-Z artwork."""

import json
from pathlib import Path
from PIL import Image, ImageDraw
import numpy as np

art = Path('public/townart')
styles = ('staff-book', 'staff-crystal', 'staff-dark', 'staff-lantern',
          'spear-banner', 'spear-heavy', 'spear-magic', 'spear-plain',
          'wand-crystal', 'wand-lantern', 'wand-rune', 'wand-wood')


def arm_boundary(sex, style):
    # Split the new forearm from the grip. The source poses share the same
    # joint, with the female spear held noticeably lower than her staff.
    if style.startswith('wand-'):
        return [(180, 280), (255, 280), (255, 398), (180, 398)]
    if sex == 'f' and style.startswith('spear-'):
        return [(183, 285), (255, 285), (255, 435), (181, 435), (177, 402)]
    if sex == 'f':
        return [(180, 285), (255, 285), (255, 410), (170, 410), (163, 385)]
    return [(180, 283), (255, 283), (255, 398), (171, 398), (161, 365)]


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
        remove_matte(body, matte_alpha).save(folder / f'{style}--body-cutout.png')
        remove_matte(offhand, matte_alpha).save(folder / f'{style}--both-cutout.png')

        mask = Image.new('1', (pixels.shape[1], pixels.shape[0]))
        ImageDraw.Draw(mask).polygon(arm_boundary(sex, style), fill=1)
        arm_region = np.asarray(mask, dtype=bool)
        arm, front = pixels.copy(), pixels.copy()
        arm[~arm_region, 3] = 0
        front[arm_region, 3] = 0
        Image.fromarray(arm).save(folder / f'{style}--fit--arm.png')
        Image.fromarray(front).save(folder / f'{style}--fit--front.png')

layer_path = Path('src/doll-layers.json')
tables = json.loads(layer_path.read_text(encoding='utf-8'))
for table in tables.values():
    for layer in table.values():
        if layer.get('dir') not in ('doll-anchored/m', 'doll-anchored/f'):
            continue
        stem = Path(layer['file']).stem
        if stem not in styles:
            continue
        layer.update(file=f'{stem}--fit--front.png', armFile=f'{stem}--fit--arm.png',
                     eraserFile='_right_arm_eraser.png', bodyCutFile=f'{stem}--body-cutout.png',
                     bothCutFile=f'{stem}--both-cutout.png', x=0, y=0, w=100, h=100, full=True,
                     rot=0, ox=50, oy=50, paintedSkin=True)
layer_path.write_text(json.dumps(tables, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
