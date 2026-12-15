import { describe, expect, it } from 'vitest';
import { splitMask } from '../src/sprites/palette';
import { splitAndSolidLayersChunked } from '../src/sprites/units';

function fixture(w: number, h: number) {
  const color = new Uint8ClampedArray(w * h * 4);
  const mask = new Uint8ClampedArray(w * h * 4);
  let seed = 1337;
  const rnd = () => (seed = (seed * 1103515245 + 12345) >>> 0) / 0xffffffff;
  for (let p = 0; p < color.length; p += 4) {
    color[p] = Math.floor(rnd() * 256);
    color[p + 1] = Math.floor(rnd() * 256);
    color[p + 2] = Math.floor(rnd() * 256);
    const a = rnd();
    color[p + 3] = a < 0.15 ? 0 : a < 0.4 ? Math.floor(rnd() * 255) : 255;
    // mask: mostly opaque with some transparent/ambiguous pixels
    const m = rnd();
    mask[p] = m < 0.25 ? 200 : m < 0.5 ? 60 : 0;
    mask[p + 1] = m >= 0.5 && m < 0.75 ? 200 : 40;
    mask[p + 2] = m >= 0.75 ? 200 : 10;
    mask[p + 3] = rnd() < 0.9 ? 255 : 0;
  }
  return { color, mask };
}

describe('T-044 chunked mask split', () => {
  it('produces the same pixels as splitMask + solidAlpha', async () => {
    const w = 64;
    const h = 48;
    const { color, mask } = fixture(w, h);
    const expected = splitMask(color, mask).map((layer) => {
      const out = new Uint8ClampedArray(layer);
      for (let p = 3; p < out.length; p += 4) {
        if (out[p] === 0) continue;
        out[p] = out[p]! < 24 ? 0 : out[p]! >= 128 ? 255 : Math.round(((out[p]! - 24) * 255) / 104);
      }
      return out;
    });
    const actual = await splitAndSolidLayersChunked(color, mask, w, h);
    expect(actual).toHaveLength(4);
    for (let l = 0; l < 4; l++) expect(Array.from(actual[l]!)).toEqual(Array.from(expected[l]!));
  });

  it('rejects mismatched buffers', async () => {
    await expect(splitAndSolidLayersChunked(new Uint8ClampedArray(16), new Uint8ClampedArray(8), 2, 2)).rejects.toThrow('Mismatched mask pixels');
  });
});
