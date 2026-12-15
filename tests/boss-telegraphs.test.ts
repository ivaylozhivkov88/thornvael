import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { explicitTelegraphPlacement } from '../src/sprites/boss-telegraphs';

const BOSSES = ['morvessa', 'gorrathul', 'vesperion', 'ashkarath'] as const;
const KINDS = ['cone', 'ring', 'glyph', 'line'] as const;

describe('T-016 clean boss telegraphs', () => {
  it('ships all 16 clean telegraph files referenced by index.json', () => {
    const idx = JSON.parse(readFileSync(resolve('public/boss-telegraphs/index.json'), 'utf8')) as {
      bosses: Record<string, Record<string, { image: string; size: { w: number; h: number }; anchor: { x: number; y: number } }>>;
    };
    let count = 0;
    for (const boss of BOSSES) {
      for (const kind of KINDS) {
        const entry = idx.bosses[boss]?.[kind];
        expect(entry, `${boss}/${kind}`).toBeTruthy();
        expect(entry.size.w).toBeGreaterThan(0);
        expect(entry.size.h).toBeGreaterThan(0);
        expect(entry.anchor.x).toBeGreaterThanOrEqual(0);
        expect(entry.anchor.y).toBeGreaterThanOrEqual(0);
        const png = readFileSync(resolve('public/boss-telegraphs', entry.image));
        expect(png.subarray(1, 4).toString('ascii'), entry.image).toBe('PNG');
        count++;
      }
    }
    expect(count).toBe(16);
  });

  it('keeps the old 128px footprint when sizing the clean art', () => {
    const circle = explicitTelegraphPlacement('ring', { w: 344, h: 338 }, { x: 0.5, y: 0.5 }, 116, 0, 0);
    // Old placeholder: 128px frame scaled by radius/58 -> 256px at radius 116.
    expect(circle.scaleX * 344).toBeCloseTo(256, 5);
    expect(circle.scaleY).toBe(circle.scaleX);
    expect(circle.anchorX).toBe(0.5);
    expect(circle.anchorY).toBe(0.5);
  });

  it('points cones along the aim angle and keeps the apex anchored at the bottom centre', () => {
    const right = explicitTelegraphPlacement('cone', { w: 384, h: 207 }, { x: 0.5, y: 1 }, 58, 0, 0.5);
    expect(right.rotation).toBeCloseTo(Math.PI / 2, 5);
    expect(right.anchorX).toBe(0.5);
    expect(right.anchorY).toBe(1);
    const down = explicitTelegraphPlacement('cone', { w: 384, h: 207 }, { x: 0.5, y: 1 }, 58, Math.PI / 2, 0.5);
    expect(down.rotation).toBeCloseTo(Math.PI, 5);
    expect(down.alpha).toBeCloseTo(right.alpha, 5);
    // Charge progress makes ring/glyph telegraphs pulse wider.
    const early = explicitTelegraphPlacement('ring', { w: 344, h: 338 }, { x: 0.5, y: 0.5 }, 58, 0, 0.1);
    const late = explicitTelegraphPlacement('ring', { w: 344, h: 338 }, { x: 0.5, y: 0.5 }, 58, 0, 0.9);
    expect(late.scaleX).toBeGreaterThan(early.scaleX);
  });

  it('anchors lines at the left edge along the aim angle', () => {
    const line = explicitTelegraphPlacement('line', { w: 384, h: 139 }, { x: 0, y: 0.5 }, 200, Math.PI / 4, 0.25);
    expect(line.anchorX).toBe(0);
    expect(line.anchorY).toBe(0.5);
    expect(line.rotation).toBeCloseTo(Math.PI / 4, 5);
    expect(line.scaleX * 384).toBeCloseTo(200 * 1.05 * 1.04, 5);
  });
});
