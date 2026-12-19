"""Create full-canvas anchored helm layers from the approved legacy pct-box helm sprites.

WIRE3: the legacy helm layers in src/doll-layers.json are approved sprites placed through
percent boxes. This script renders each sprite at the exact same canvas position/rotation into a
separate 597x800 RGBA layer under public/townart/doll-anchored/{m,f}/. Source art and the legacy
layer definitions are preserved; the runtime table is then switched to the anchored files.
"""

from pathlib import Path
import json

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / 'public'
ART = PUBLIC / 'townart'
W, H = 597, 800


def anchored_helm_name(source_file: str) -> str:
    stem = source_file[:-4] if source_file.endswith('.png') else source_file
    if stem.startswith('helm--'):
        stem = stem[len('helm--'):]
    return f'helm-{stem}--fit.png'


def render_helm(config: dict, source: Image.Image) -> Image.Image:
    canvas = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    x0 = config['x'] / 100 * W
    y0 = config['y'] / 100 * H
    bw = config['w'] / 100 * W
    bh = config['h'] / 100 * H
    scaled = source.resize((max(1, round(bw)), max(1, round(bh))), Image.Resampling.LANCZOS)
    canvas.alpha_composite(scaled, (round(x0), round(y0)))
    rot = config.get('rot', 0) or 0
    if rot:
        px = x0 + (config.get('ox', 50) / 100) * bw
        py = y0 + (config.get('oy', 50) / 100) * bh
        canvas = canvas.rotate(-rot, resample=Image.Resampling.BICUBIC, center=(px, py))
    return canvas


def main():
    tables = json.loads((ROOT / 'src' / 'doll-layers.json').read_text(encoding='utf-8'))
    written = {}
    for body, table in tables.items():
        sex = 'f' if body.endswith('-f') else 'm'
        for key, layer in table.items():
            if not key.startswith('helm'):
                continue
            if layer.get('full'):
                continue
            src_dir = layer.get('dir', 'doll')
            src_path = ART / src_dir / layer['file']
            if not src_path.exists():
                raise FileNotFoundError(src_path)
            out_name = anchored_helm_name(layer['file'])
            out_path = ART / f'doll-anchored/{sex}' / out_name
            sig = json.dumps([src_dir, layer['file'], layer['x'], layer['y'], layer['w'], layer['h'],
                              layer.get('rot', 0), layer.get('ox', 50), layer.get('oy', 50)], sort_keys=True)
            if (sex, out_name) in written:
                if written[(sex, out_name)] != sig:
                    raise ValueError(f'conflicting helm config for {sex}/{out_name}')
                continue
            written[(sex, out_name)] = sig
            out_path.parent.mkdir(parents=True, exist_ok=True)
            with Image.open(src_path) as source:
                result = render_helm(layer, source.convert('RGBA'))
            result.save(out_path, optimize=True)
            print(f'{sex}/{out_name} <- {src_dir}/{layer["file"]}')
    print(f'wrote {len(written)} anchored helm layers')


if __name__ == '__main__':
    main()
