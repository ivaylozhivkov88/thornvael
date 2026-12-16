import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(__dirname, '..');
const read = <T>(p: string): T => JSON.parse(readFileSync(resolve(ROOT, p), 'utf8')) as T;
interface Img { src: string; atlas?: { x: number; y: number; w: number; h: number; sw: number; sh: number } }
interface Entry { id: string; title: string; type: string; img?: Img; sections: { h: string; p?: string[] }[]; related?: string[]; tags: { act?: number } }
const lore = read<Entry[]>('src/wiki/data/lore.json');
const props = lore.filter((e) => e.id.startsWith('prop-'));
const atlas = read<{ frames: Record<string, { frame: { x: number; y: number; w: number; h: number } }>; meta: { size: { w: number; h: number } } }>(
  'public/props-story/props-story.json',
);
const index = read<{ entries: { r: string }[] }>('src/wiki/data/index.json');
const FRAMES = ['cairn', 'bone-totem', 'vault', 'ledger', 'granary', 'kiln', 'weir', 'tithe-vault', 'boundary-obelisk', 'portcullis', 'well', 'strongbox', 'beacon', 'lantern', 'mill'];

describe('T-042 piece 4: all fifteen story props have wiki pages from the props-story atlas', () => {
  it('one lore page per story prop frame, all indexed', () => {
    expect(props.map((p) => p.id).sort()).toEqual(FRAMES.map((f) => `prop-${f}`).sort());
    for (const key of FRAMES) {
      expect(index.entries.some((e) => e.r === `lore/prop-${key}`), `index lore/prop-${key}`).toBe(true);
    }
  });

  it('each page points at a real atlas frame inside the atlas bounds', () => {
    expect(existsSync(resolve(ROOT, 'public/props-story/props-story.png'))).toBe(true);
    for (const p of props) {
      const key = p.id.replace(/^prop-/, '');
      const frame = atlas.frames[`story/${key}`];
      expect(frame, `${p.id} frame`).toBeDefined();
      expect(p.type).toBe('lore');
      expect(p.img?.src).toBe('props-story/props-story.png');
      const a = p.img!.atlas!;
      expect([a.x, a.y, a.w, a.h]).toEqual([frame.frame.x, frame.frame.y, frame.frame.w, frame.frame.h]);
      expect(a.sw).toBe(atlas.meta.size.w);
      expect(a.sh).toBe(atlas.meta.size.h);
      expect(a.x + a.w).toBeLessThanOrEqual(a.sw);
      expect(a.y + a.h).toBeLessThanOrEqual(a.sh);
      expect(p.sections.find((s) => s.h === 'Description')?.p?.[0].length ?? 0).toBeGreaterThan(40);
      expect(p.tags.act).toBeGreaterThanOrEqual(1);
      expect(p.tags.act).toBeLessThanOrEqual(4);
      for (const r of p.related ?? []) expect(index.entries.some((e) => e.r === r), `${p.id} related ${r}`).toBe(true);
    }
  });
});
