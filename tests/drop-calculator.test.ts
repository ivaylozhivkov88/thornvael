import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

interface Row {
  nothing: number;
  unique: number;
  set: number;
  rare: number;
  magic: number;
  normal: number;
  potions: number;
  gold: number;
  items: number;
}

interface Data {
  ranks: string[];
  mfSteps: number[];
  tiers: number[];
  drops: Record<string, Record<string, Record<string, Row>>>;
  enemyDrops: Record<string, { dropChance: number; rows: Record<string, Row> }>;
  enemies: { family: string; rank: string; tier: number; zone: string }[];
  uniques: { name: string; slot: string; tier: number }[];
}

function loadData(): Data {
  const html = readFileSync('public/wiki/drop-calculator.html', 'utf8');
  const match = html.match(
    /<script id="drop-data" type="application\/json">([\s\S]*?)<\/script>/,
  );
  expect(match).not.toBeNull();
  return JSON.parse(match![1]) as Data;
}

describe('generated drop calculator', () => {
  const data = loadData();

  it('covers every monster rank', () => {
    expect(data.ranks).toEqual([
      'normal',
      'minion',
      'champion',
      'elite',
      'superUnique',
      'boss',
    ]);
    for (const rank of data.ranks) {
      expect(data.drops[rank]).toBeDefined();
      for (const tier of data.tiers) {
        for (const mf of data.mfSteps) {
          expect(data.drops[rank][String(tier)][String(mf)]).toBeDefined();
        }
      }
    }
  });

  it('has quality rows that sum to 100% for every enemy and Magic Find step', () => {
    for (const [key, entry] of Object.entries(data.enemyDrops)) {
      for (const mf of data.mfSteps) {
        const r = entry.rows[String(mf)];
        expect(r, `${key} @ ${mf} MF`).toBeDefined();
        const total =
          r.nothing + r.unique + r.set + r.rare + r.magic + r.normal;
        expect(Math.abs(total - 100), `${key} @ ${mf} MF`).toBeLessThanOrEqual(0.01);
      }
    }
  });

  it('keeps the rank reference rows summing to 100% too', () => {
    for (const rank of data.ranks) {
      for (const tier of data.tiers) {
        for (const mf of data.mfSteps) {
          const r = data.drops[rank][String(tier)][String(mf)];
          const total =
            r.nothing + r.unique + r.set + r.rare + r.magic + r.normal;
          // Values are stored rounded to 4 decimals of a percentage point.
          expect(Math.abs(total - 100)).toBeLessThanOrEqual(0.01);
        }
      }
    }
  });

  it('has at least one enemy entry for every monster rank', () => {
    const ranks = new Set(data.enemies.map((e) => e.rank));
    for (const rank of data.ranks) {
      expect(ranks.has(rank)).toBe(true);
    }
  });

  it('lists uniques with slot and tier', () => {
    expect(data.uniques.length).toBeGreaterThan(0);
    for (const u of data.uniques) {
      expect(u.name.length).toBeGreaterThan(0);
      expect(u.slot.length).toBeGreaterThan(0);
      expect(u.tier).toBeGreaterThanOrEqual(1);
    }
  });
});
