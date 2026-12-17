import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  MAX_DROPS_PER_KILL,
  QUALITY_BASE_DIVISORS,
  QUALITY_BIAS,
  QUALITY_FACTORS,
  RANK_DROPS,
  calculateEffectiveMF,
  calculateNoDropRate,
  calculateQualityChance,
  calculateQualityDivisor,
} from '../src/sim/hero';
import { LOOT_RULES, SLOT_NAMES } from '../src/sim/items';
import { ALL_UNIQUE_ARTIFACTS } from '../src/sim/affixes';

/**
 * Q57: the generated drop calculator (public/wiki/drop-calculator.html) must
 * equal the real rolls. Every percentage is recomputed here from the runtime
 * exports the game itself uses (hero.ts quality/no-drop maths, items.ts
 * LOOT_RULES, affixes.ts uniques) following the same formula as
 * tools/drop-model.mjs `rankOdds`. If the page drifts from the shipped code,
 * this test fails.
 */

interface Row {
  nothing: number; unique: number; set: number; rare: number;
  magic: number; normal: number; potions: number; gold: number; items: number;
}
interface Enemy { family: string; name: string; rank: string; tier: number; kind: number }
interface Data {
  ranks: string[]; mfSteps: number[]; tiers: number[];
  trashDropChance: number; maxDrops: number;
  drops: Record<string, Record<string, Record<string, Row>>>;
  enemyDrops: Record<string, { dropChance: number; rows: Record<string, Row> }>;
  enemies: Enemy[];
  uniques: { name: string; slot: string; tier: number; cls?: string }[];
}

const TRASH_DROP_CHANCE = 37.5; // tools/drop-model.mjs: rank reference rows only
const round4 = (v: number): number => Number((v * 100).toFixed(4));
const round2 = (v: number, d = 2): number => Number((v * 100).toFixed(d));

type Rank = keyof typeof RANK_DROPS;
type Quality = keyof typeof QUALITY_BASE_DIVISORS;

function rankOdds(rank: Rank, mf: number, tier: number, dropChance: number) {
  const spec = RANK_DROPS[rank];
  const bias = QUALITY_BIAS[rank];
  const chanceOf = (quality: Quality): number => {
    const div = calculateQualityDivisor(
      QUALITY_BASE_DIVISORS[quality], tier, tier, QUALITY_FACTORS[quality], bias[quality],
    );
    return (() => {
      const c = calculateQualityChance(div, calculateEffectiveMF(mf, quality));
      return c <= 1 ? 1 : 1 / c;
    })();
  };
  const pUnique = chanceOf('unique');
  const pSet = (1 - pUnique) * chanceOf('set');
  const pRare = (1 - pUnique - pSet) * chanceOf('rare');
  const pMagic = (1 - pUnique - pSet - pRare) * chanceOf('magic');
  const pNormal = 1 - pUnique - pSet - pRare - pMagic;
  const effectiveDrop = rank === 'normal' || rank === 'minion' ? dropChance : 1;
  const effectivePicks = Math.min(spec.picks, MAX_DROPS_PER_KILL - spec.potions);
  return {
    nothing: round4(1 - effectiveDrop),
    unique: round4(effectiveDrop * pUnique),
    set: round4(effectiveDrop * pSet),
    rare: round4(effectiveDrop * pRare),
    magic: round4(effectiveDrop * pMagic),
    normal: round4(effectiveDrop * pNormal),
    potions: spec.potions,
    gold: spec.gold > 0 ? 1 : 0,
    items: Number((effectiveDrop * effectivePicks).toFixed(3)),
  };
}

function trashDropChance(kind: number): number {
  const rule = LOOT_RULES[kind];
  if (!rule || rule[0] === 0) return 0;
  return (100 - calculateNoDropRate(rule[0], 1)) / 100;
}

function expectRowClose(actual: Row, expected: Row, label: string): void {
  for (const k of ['nothing', 'unique', 'set', 'rare', 'magic', 'normal'] as const) {
    expect(Math.abs(actual[k] - expected[k]), `${label}.${k}`).toBeLessThanOrEqual(0.001);
  }
  expect(actual.potions, `${label}.potions`).toBe(expected.potions);
  expect(actual.gold, `${label}.gold`).toBe(expected.gold);
  expect(Math.abs(actual.items - expected.items), `${label}.items`).toBeLessThanOrEqual(0.001);
}

describe('Q57: loot codex/calculator equals real runtime rolls', () => {
  const html = readFileSync('public/wiki/drop-calculator.html', 'utf8');
  const match = html.match(/<script id="drop-data" type="application\/json">([\s\S]*?)<\/script>/);
  expect(match).not.toBeNull();
  const data = JSON.parse(match![1]) as Data;

  it('rank reference rows recompute exactly from hero.ts', () => {
    expect(data.maxDrops).toBe(MAX_DROPS_PER_KILL);
    expect(data.trashDropChance).toBe(TRASH_DROP_CHANCE);
    for (const rank of data.ranks) {
      for (const tier of data.tiers) {
        for (const mf of data.mfSteps) {
          const expected = rankOdds(rank as Rank, mf, tier, TRASH_DROP_CHANCE / 100);
          expectRowClose(data.drops[rank][String(tier)][String(mf)], expected, `${rank}/t${tier}/mf${mf}`);
        }
      }
    }
  });

  it('per-enemy drop chances recompute from LOOT_RULES + calculateNoDropRate', () => {
    for (const e of data.enemies) {
      const key = `${e.family}|${e.rank}|${e.tier}`;
      const entry = data.enemyDrops[key];
      expect(entry, key).toBeDefined();
      const chance = e.rank === 'normal' || e.rank === 'minion' ? trashDropChance(e.kind) : 1;
      expect(Math.abs(entry.dropChance - round2(chance)), `${key}.dropChance`).toBeLessThanOrEqual(0.001);
      for (const mf of data.mfSteps) {
        const expected = rankOdds(e.rank as Rank, mf, e.tier, chance);
        expectRowClose(entry.rows[String(mf)], expected, `${key}/mf${mf}`);
      }
    }
    expect(Object.keys(data.enemyDrops).length).toBe(data.enemies.length);
  });

  it('unique list equals ALL_UNIQUE_ARTIFACTS (name/slot/tier)', () => {
    const expected = ALL_UNIQUE_ARTIFACTS
      .map((a) => ({ name: a.name, slot: SLOT_NAMES[a.slot] ?? `Slot ${a.slot}`, tier: a.tier }))
      .sort((x, y) => x.tier - y.tier || x.name.localeCompare(y.name));
    const actual = data.uniques.map((u) => ({ name: u.name, slot: u.slot, tier: u.tier }));
    expect(actual).toEqual(expected);
  });
});
