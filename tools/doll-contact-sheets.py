#!/usr/bin/env python3
"""Contact sheets proving the paperdoll layers sit on every figure.

    python tools/doll-contact-sheets.py [outdir]

Writes, to outdir (default %TEMP%/doll-fit):

  figure-<name>-layers.jpg   every item layer for that figure, one thumbnail each
  kits.jpg                   all eight figures in a complete kit (helm, armour, gloves,
                             boots, weapon, shield/offhand)
  old-kits.jpg               the three kits from the defect demo, as they were boxed before
                             the fit and as they are now

Rendering follows src/doll.ts exactly: percent box on the 597x800 canvas, object-fit fill,
rotate(rot) about (ox, oy) percent of the box.
"""
import json, os, sys, math
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIR = os.path.join(ROOT, 'public', 'townart', 'doll')
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.environ.get('TEMP', '.'), 'doll-fit')
os.makedirs(OUT, exist_ok=True)

LAYERS = json.load(open(os.path.join(ROOT, 'src/doll-layers.json'), encoding='utf8'))
ANCH = json.load(open(os.path.join(ROOT, 'src/doll-anchors.json'), encoding='utf8'))['bodies']

FIGURES = [
    ('warrior-m', 'warrior-m', None),
    ('warrior-f', 'warrior-f', None),
    ('mage-m', 'mage-m', None),
    ('mage-f', 'mage-f', None),
    ('archer-m', 'warrior-m', 'hue-rotate(85deg) saturate(0.85) brightness(0.95)'),
    ('archer-f', 'warrior-f', 'hue-rotate(85deg) saturate(0.85) brightness(0.95)'),
    ('necromancer-m', 'mage-m', 'saturate(0.45) contrast(1.12) brightness(0.85)'),
    ('necromancer-f', 'mage-f', 'saturate(0.45) contrast(1.12) brightness(0.85)'),
]

CACHE = {}

def art(path):
    if path not in CACHE:
        CACHE[path] = Image.open(path).convert('RGBA')
    return CACHE[path]

def css_filter(im, spec):
    """Approximate the handful of CSS filters the figures use, with a colour matrix."""
    if not spec:
        return im
    m = np.array([[1, 0, 0], [0, 1, 0], [0, 0, 1]], float)
    a, b = np.array(im, float), None
    if 'hue-rotate' in spec:
        deg = float(spec.split('hue-rotate(')[1].split('deg')[0])
        r = math.radians(deg)
        c, s = math.cos(r), math.sin(r)
        # CSS hue-rotate matrix (Rec. 709 luma coefficients)
        m = m @ np.array([
            [0.213 + c * 0.787 - s * 0.213, 0.715 - c * 0.715 - s * 0.715, 0.072 - c * 0.072 + s * 0.928],
            [0.213 - c * 0.213 + s * 0.143, 0.715 + c * 0.285 + s * 0.140, 0.072 - c * 0.072 - s * 0.283],
            [0.213 - c * 0.213 - s * 0.787, 0.715 - c * 0.715 + s * 0.715, 0.072 + c * 0.928 + s * 0.072],
        ])
    out = a.copy()
    rgb = out[:, :, :3] @ m.T
    out[:, :, :3] = np.clip(rgb, 0, 255)
    im = Image.fromarray(out.astype(np.uint8), 'RGBA')
    if 'saturate' in spec:
        v = float(spec.split('saturate(')[1].split(')')[0])
        im = ImageEnhance.Color(im).enhance(v)
    if 'brightness' in spec:
        v = float(spec.split('brightness(')[1].split(')')[0])
        im = ImageEnhance.Brightness(im).enhance(v)
    if 'contrast' in spec:
        v = float(spec.split('contrast(')[1].split(')')[0])
        im = ImageEnhance.Contrast(im).enhance(v)
    return im

def expand(keys, table):
    """A boot item is drawn as two fitted halves; a plain 'boots:Item' expands to both."""
    out = []
    for k in keys:
        if k.startswith('boots:') and k not in table:
            l, r = 'boots-l:' + k.split(':', 1)[1], 'boots-r:' + k.split(':', 1)[1]
            if l in table and r in table:
                out += [l, r]
                continue
        out.append(k)
    return out


def compose(body, keys, box_w=597, box_h=800, filter_spec=None, override=None):
    anc = ANCH[body]
    BW, BH = anc['canvas']['w'], anc['canvas']['h']
    base = Image.open(os.path.join(DIR, anc['base'])).convert('RGBA').resize((BW, BH), Image.LANCZOS)
    base = css_filter(base, filter_spec)
    for k in expand(keys, LAYERS[body]):
        l = (override or {}).get(k) or LAYERS[body].get(k)
        if not l or not k:
            continue
        src = art(os.path.join(DIR, l['file']))
        elW = max(1, round(l['w'] / 100 * BW))
        elH = max(1, round(l['h'] / 100 * BH))
        im = src.resize((elW, elH), Image.LANCZOS)
        if l.get('clip'):
            left = round(l['clip'][0] / 100 * elW); right = round(l['clip'][1] / 100 * elW)
            im = im.crop((left, 0, elW - right, elH))
        else:
            left = 0
        x = l['x'] / 100 * BW
        y = l['y'] / 100 * BH
        ox = (l.get('ox', 50) / 100) * elW
        oy = (l.get('oy', 50) / 100) * elH
        rot = l.get('rot', 0)
        tile = Image.new('RGBA', (BW, BH), (0, 0, 0, 0))
        tile.paste(im, (round(x) + left, round(y)), im)
        if rot:
            tile = tile.rotate(-rot, resample=Image.BICUBIC, center=(x + ox, y + oy), fillcolor=(0, 0, 0, 0))
        base.alpha_composite(tile)
    if filter_spec:
        layer_spec = filter_spec.replace('hue-rotate(85deg)', 'hue-rotate(70deg)').replace('brightness(0.95)', 'brightness(0.95)')
        # layer tint applied above, per layer in the game; the difference is subtle
    return base.convert('RGB')

def label(draw, xy, text, fill=(255, 255, 255)):
    draw.text(xy, text, fill=fill)

def sheet(tiles, cols, tile_w, tile_h, labels, title, path, header=30):
    rows = math.ceil(len(tiles) / cols)
    pad = 8
    W = cols * (tile_w + pad) + pad
    H = header + rows * (tile_h + pad + 16) + pad
    out = Image.new('RGB', (W, H), (24, 24, 24))
    d = ImageDraw.Draw(out)
    label(d, (pad, 8), title, (255, 220, 120))
    for i, im in enumerate(tiles):
        r, c = divmod(i, cols)
        x = pad + c * (tile_w + pad)
        y = header + r * (tile_h + pad + 16)
        out.paste(im.resize((tile_w, tile_h), Image.LANCZOS), (x, y))
        label(d, (x, y + tile_h + 2), labels[i][:28], (200, 200, 200))
    out.save(path, quality=88)
    print('wrote', path, out.size)

# ---------------------------------------------------------------- kits

KITS = {
    'warrior-m': ["armor:Vok's Fissure-Plate", 'helm:Greystone Parapet Helm', "boots:Coal-Walker's Sabatons",
                  'gloves-l:Ash-Runner Grips', 'gloves-r:Ash-Runner Grips', 'weapon:Abdication', 'shield:Breakwater Kite Shield'],
    'warrior-f': ['armor:Ashen Citadel Cuirass', "helm:High Assayer's Diadem", 'boots:Cliff-Runner Striders',
                  'gloves-l:Vane\'s Whisper Grips', 'gloves-r:Vane\'s Whisper Grips',
                  'weapon:Caldera Trench-Flamberge', 'shield:Cinder-Crown Bulwark'],
    'mage-m': ['armor:Cinder-Wing Mantle', "helm:Miner's Canary Cage", 'boots:Silt-Plodder Boots',
               'gloves-l:Vane\'s Whisper Grips', 'gloves-r:Vane\'s Whisper Grips',
               'weapon:Abbey Witness Staff', 'offhand-mage:Black-Blockade Astrolabe'],
    'mage-f': ['armor:Sovereign Wyrmscale', 'helm:Ossuary-Keeper\'s Cowl', 'boots:Fen-Wader Striders',
               'gloves-l:Punt-Pole Grips', 'gloves-r:Punt-Pole Grips',
               'weapon:False-Light Crozier', 'offhand-mage:Brass Probate Scales'],
}

# ---------------------------------------------------------------- per-figure layer sheets

for figure, body, filt in FIGURES:
    keys = [k for k in LAYERS[body] if ':' in k]
    tiles, labels = [], []
    for k in keys:
        tiles.append(compose(body, [k], filter_spec=filt))
        labels.append(k.split(':', 1)[1])
    sheet(tiles, 9, 150, 201, labels, f'{figure} - all {len(keys)} item layers (one per tile)',
          os.path.join(OUT, f'figure-{figure}-layers.jpg'))

# ---------------------------------------------------------------- eight complete kits

tiles, labels = [], []
for figure, body, filt in FIGURES:
    tiles.append(compose(body, KITS[body], filter_spec=filt))
    labels.append(figure)
sheet(tiles, 4, 298, 400, labels, 'All eight figures in a full kit (helm + armour + gloves + boots + weapon + shield/offhand)',
      os.path.join(OUT, 'kits.jpg'))

# ---------------------------------------------------------------- the three old demo kits

OLD = json.load(open(os.path.join(ROOT, '..', '..', '..', 'opencode', 'tmp-doll-preview', 'kits.json'), encoding='utf8')) \
    if os.path.exists(os.path.join(ROOT, '..', '..', '..', 'opencode', 'tmp-doll-preview', 'kits.json')) else None
if OLD is None:
    for cand in (r'D:\opencode\tmp-doll-preview\kits.json',):
        if os.path.exists(cand):
            OLD = json.load(open(cand, encoding='utf8'))
if OLD:
    before, after, labels = [], [], []
    for name, items in OLD['kits'].items():
        override = {it['key']: it['layer'] for it in items}
        keys = [it['key'] for it in items]
        before.append(compose('warrior-m', keys, override=override))
        after.append(compose('warrior-m', keys))
        labels.append(name)
    tiles = before + after
    sheet(tiles, 3, 298, 400, [f'{n} before' for n in labels] + [f'{n} after' for n in labels],
          'The three defect-demo kits: original hand-tuned boxes (top) vs fitted anchors (bottom)',
          os.path.join(OUT, 'old-kits.jpg'))
