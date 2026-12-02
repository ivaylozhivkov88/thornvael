"""Chroma-key cutout: Gemini green-screen JPGs -> 64x64 RGBA item icons (+256px hires copy).
Usage: python tools/cutout-green.py <srcdir> [--apply]  (files mapped by mtime to prompt-key order)"""
import glob, os, re, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
src = sys.argv[1]; apply = '--apply' in sys.argv
prompts = open(os.path.join(HERE, '..', '.planning', 'review-act1', 'GEMINI-PROMPTS.md'), encoding='utf8').read()
keys = re.findall(r'^- `([^`]+)` —', prompts, re.M)
files = sorted(glob.glob(os.path.join(src, 'Gemini_Generated_Image_*.jpg')), key=os.path.getmtime)
out_hi = os.path.join(HERE, '..', '.planning', 'gemini-out'); os.makedirs(out_hi, exist_ok=True)
out_ic = os.path.join(HERE, '..', 'public', 'itemicons')

def cut(path):
    a = np.asarray(Image.open(path).convert('RGB')).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    dom = g - np.maximum(r, b)              # green dominance
    al = np.clip(1 - (dom - 40) / 60, 0, 1)  # 40..100 ramp
    g2 = np.minimum(g, np.maximum(r, b) + 6)  # despill
    rgba = np.dstack([r, g2, b, al * 255]).astype(np.uint8)
    im = Image.fromarray(rgba, 'RGBA')
    bb = im.split()[3].point(lambda v: 255 if v > 40 else 0).getbbox()
    return im.crop(bb)

def fit(im, n, pad):
    s = max(im.size); sq = Image.new('RGBA', (s, s), (0, 0, 0, 0))
    sq.paste(im, ((s - im.width) // 2, (s - im.height) // 2))
    inner = n - 2 * pad
    out = Image.new('RGBA', (n, n), (0, 0, 0, 0))
    out.paste(sq.resize((inner, inner), Image.LANCZOS), (pad, pad))
    return out

print(len(files), 'files,', len(keys), 'keys')
for f, k in zip(files, keys):
    ic = os.path.join(out_ic, k + '.png')
    print(k, 'exists' if os.path.exists(ic) else 'NEW')
    if apply:
        im = cut(f)
        fit(im, 256, 8).save(os.path.join(out_hi, k + '.png'))
        fit(im, 64, 2).save(ic)
