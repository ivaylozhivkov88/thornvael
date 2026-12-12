import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(__dirname, '..');

interface SheetFrame {
  frame: { x: number; y: number; w: number; h: number };
  anchor?: { x: number; y: number };
}
interface Sheet {
  frames: Record<string, SheetFrame>;
  animations?: Record<string, string[]>;
  meta: {
    image: string;
    size: { w: number; h: number };
    cell: [number, number];
    kind: string;
    staged?: boolean;
    blend?: string;
  };
}

const readJson = <T>(rel: string): T => JSON.parse(readFileSync(resolve(ROOT, rel), 'utf8')) as T;

/** Width/height straight from the PNG IHDR chunk: the test validates the packed PNG, not a cache. */
function pngSize(rel: string): { w: number; h: number } {
  const buf = readFileSync(resolve(ROOT, rel));
  expect(buf.subarray(0, 8)).toEqual(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
}

const assets = readJson<{ assets: { path: string; license: string }[] }>('assets.json').assets;

const sheets = [
  { json: 'public/vfx/spells.json', png: 'public/vfx/spells.png', cell: 128, count: 144, kind: 'vfx-anim' },
  { json: 'public/vfx/static.json', png: 'public/vfx/static.png', cell: 256, count: 16, kind: 'vfx-static' },
  { json: 'public/skillicons/skillicons.json', png: 'public/skillicons/skillicons.png', cell: 64, count: 48, kind: 'skill-icons' },
];

describe.each(sheets)('staged spell atlas $json', ({ json, png, cell, count, kind }) => {
  const sheet = readJson<Sheet>(json);

  it('packs every approved frame at the delivered cell size', () => {
    expect(Object.keys(sheet.frames)).toHaveLength(count);
    expect(sheet.meta.cell).toEqual([cell, cell]);
    expect(sheet.meta.kind).toBe(kind);
    expect(sheet.meta.staged).toBe(true);
    expect(sheet.meta.blend).toBe('additive');
    for (const [key, entry] of Object.entries(sheet.frames)) {
      expect(entry.frame.w, key).toBe(cell);
      expect(entry.frame.h, key).toBe(cell);
      expect(entry.anchor, key).toEqual({ x: 0.5, y: 0.5 });
    }
  });

  it('lays the frames out without overlap inside the declared sheet', () => {
    const seen = new Set<string>();
    for (const { frame } of Object.values(sheet.frames)) {
      expect(frame.x % cell).toBe(0);
      expect(frame.y % cell).toBe(0);
      expect(frame.x + cell).toBeLessThanOrEqual(sheet.meta.size.w);
      expect(frame.y + cell).toBeLessThanOrEqual(sheet.meta.size.h);
      const slot = `${frame.x},${frame.y}`;
      expect(seen.has(slot)).toBe(false);
      seen.add(slot);
    }
  });

  it('has a matching PNG on disk and a provenance row', () => {
    expect(sheet.meta.image).toBe(png.slice(png.lastIndexOf('/') + 1));
    expect(pngSize(png)).toEqual({ w: sheet.meta.size.w, h: sheet.meta.size.h });
    for (const path of [json, png]) {
      const row = assets.find((a) => a.path === path);
      expect(row, path).toBeDefined();
      expect(row!.license, path).toBe('own');
    }
  });
});

describe('spell VFX animation sequences', () => {
  const sheet = readJson<Sheet>('public/vfx/spells.json');

  it('lists all 18 approved spells with eight ordered frames each', () => {
    expect(Object.keys(sheet.animations ?? {})).toHaveLength(18);
    for (const [spell, list] of Object.entries(sheet.animations!)) {
      expect(list, spell).toHaveLength(8);
      expect(list).toEqual(Array.from({ length: 8 }, (_, i) => `${spell}/${String(i).padStart(2, '0')}`));
      for (const key of list) expect(sheet.frames[key], key).toBeDefined();
    }
  });

  it('every frame belongs to exactly one spell sequence', () => {
    const listed = Object.values(sheet.animations!).flat();
    expect(new Set(listed).size).toBe(listed.length);
    expect(listed.length).toBe(Object.keys(sheet.frames).length);
  });
});

describe('skill icon atlas', () => {
  const sheet = readJson<Sheet>('public/skillicons/skillicons.json');

  it('covers four classes with twelve icons each', () => {
    const byClass = new Map<string, number>();
    for (const key of Object.keys(sheet.frames)) {
      const cls = key.split('/')[0];
      byClass.set(cls, (byClass.get(cls) ?? 0) + 1);
    }
    expect([...byClass.keys()].sort()).toEqual(['archer', 'mage', 'necromancer', 'warrior']);
    for (const [cls, n] of byClass) expect(n, cls).toBe(12);
  });
});
