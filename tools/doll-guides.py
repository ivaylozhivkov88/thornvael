#!/usr/bin/env python3
"""Guided preview: python tools/doll-guides.py out.png body rot key1 key2 ...
Draws anchors (head box, eye line, shoulder line/span, hands, feet) over the composite."""
import json, sys, os
from PIL import Image, ImageDraw, ImageFont

DIR = 'public/townart/doll'

def expand(keys, table):
    """A boot item is drawn as two fitted halves; a plain 'boots:Item' key expands to both."""
    out = []
    for k in keys:
        if k.startswith('boots:') and k not in table:
            l, r = 'boots-l:' + k.split(':', 1)[1], 'boots-r:' + k.split(':', 1)[1]
            if l in table and r in table:
                out += [l, r]
                continue
        out.append(k)
    return out


def main():
    out = sys.argv[1]; body = sys.argv[2]
    keys = sys.argv[3:]
    anc = json.load(open('src/doll-anchors.json', encoding='utf8'))['bodies'][body]
    BW, BH = anc['canvas']['w'], anc['canvas']['h']
    base = Image.open(os.path.join(DIR, anc['base'])).convert('RGBA').resize((BW, BH))
    j = json.load(open('src/doll-layers.json', encoding='utf8'))
    order = expand(keys, j[body])
    # A layer with an explicit z (a gripping glove raised above the weapon) draws last.
    order = [k for k in order if not j[body].get(k, {}).get('z')] + \
            [k for k in order if j[body].get(k, {}).get('z')]
    for k in order:
        l = j[body].get(k)
        if not l:
            print('missing', k); continue
        src = Image.open(os.path.join(DIR, l['file'])).convert('RGBA')
        elW = max(1, round(l['w'] / 100 * BW)); elH = max(1, round(l['h'] / 100 * BH))
        im = src.resize((elW, elH), Image.LANCZOS)
        if l.get('clip'):
            left = round(l['clip'][0] / 100 * elW); right = round(l['clip'][1] / 100 * elW)
            im = im.crop((left, 0, elW - right, elH))
        else:
            left = 0
        x = l['x'] / 100 * BW; y = l['y'] / 100 * BH
        ox = (l.get('ox', 50) / 100) * elW; oy = (l.get('oy', 50) / 100) * elH
        rot = l.get('rot', 0)
        tile = Image.new('RGBA', (BW, BH), (0, 0, 0, 0))
        tile.paste(im, (round(x) + left, round(y)), im)
        if rot:
            tile = tile.rotate(-rot, resample=Image.BICUBIC, center=(x + ox, y + oy), fillcolor=(0, 0, 0, 0))
        base.alpha_composite(tile)
    d = ImageDraw.Draw(base)
    H, T = anc['head'], anc['torso']
    d.rectangle([H['centerX'] - H['width'] / 2, H['top'], H['centerX'] + H['width'] / 2, H['bottom']], outline=(0, 255, 0), width=1)
    d.line([0, H['eyeY'], BW, H['eyeY']], fill=(0, 255, 0), width=1)
    d.line([0, T['shoulderY'], BW, T['shoulderY']], fill=(255, 255, 255), width=1)
    d.line([T['centerX'] - T['shoulderWidth'] / 2, T['shoulderY'] - 4, T['centerX'] - T['shoulderWidth'] / 2, T['shoulderY'] + 4], fill=(255, 255, 255), width=1)
    d.line([T['centerX'] + T['shoulderWidth'] / 2, T['shoulderY'] - 4, T['centerX'] + T['shoulderWidth'] / 2, T['shoulderY'] + 4], fill=(255, 255, 255), width=1)
    for side, hd in (('L', anc['handL']), ('R', anc['handR'])):
        d.rectangle([hd['left'], hd['wristY'], hd['right'], hd['tipY']], outline=(0, 220, 255), width=1)
        d.text((hd['left'], hd['wristY'] - 11), side, fill=(0, 220, 255))
    F = anc['feet']
    d.line([0, F['bottom'], BW, F['bottom']], fill=(255, 60, 60), width=1)
    d.rectangle([F['left'], F['top'], F['right'], F['bottom']], outline=(255, 60, 60), width=1)
    base.convert('RGB').save(out)
    print('wrote', out)

main()
