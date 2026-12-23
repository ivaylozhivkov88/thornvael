import { describe, expect, it } from 'vitest';
import {
  RARITY_SCALE_B,
  RARITY_SCALE_B_PCT,
  SCALE_B_GUARANTEE_SPLIT,
  rollGoldColumnAmount,
  GOLD_COLUMN_BASE,
  scaleBQualityOdds,
  rollScaleBQuality,
  upgradeToActBossGuarantee,
  effectiveMfScaleB,
} from '../src/sim/rarity-scale-b';
import * as hero from '../src/sim/hero';

/** Deterministic LCG so statistical checks never flake on Math.random. */
function lcg(seed: number): (n: number) => number {
  let s = seed >>> 0;
  return (n: number) => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s % n;
  };
}

describe('Paket 13 · 45 — rarity scale B canon (23.12.2026)', () => {
  it('pins the canon points exactly: normal 77.65/18/3.5/0.60/0.25, boss 0/30/42/16/12', () => {
    expect(RARITY_SCALE_B_PCT.normal).toEqual({ unique: 0.25, set: 0.6, rare: 3.5, magic: 18, normal: 77.65 });
    expect(RARITY_SCALE_B_PCT.boss).toEqual({ unique: 12, set: 16, rare: 42, magic: 30, normal: 0 });
    expect(RARITY_SCALE_B.normal).toEqual({ unique: 25, set: 60, rare: 350, magic: 1800, normal: 7765 });
    expect(RARITY_SCALE_B.boss).toEqual({ unique: 1200, set: 1600, rare: 4200, magic: 3000, normal: 0 });
    expect(SCALE_B_GUARANTEE_SPLIT).toEqual({ unique: 12, set: 16 });
  });

  it('scale A no longer executes: its exported constants/functions are gone from hero', () => {
    for (const gone of [
      'QUALITY_BASE_DIVISORS',
      'QUALITY_FACTORS',
      'QUALITY_BIAS',
      'calculateQualityDivisor',
      'calculateQualityChance',
      'calculateEffectiveMF',
      'rollQualitySuccess',
    ]) {
      expect((hero as Record<string, unknown>)[gone], gone).toBeUndefined();
    }
  });

  it('normal row statistical shares (20,000 rolls) match 77.65/18/3.5/0.60/0.25', () => {
    const N = 20_000;
    const rnd = lcg(20261223);
    const counts = { normal: 0, magic: 0, rare: 0, set: 0, unique: 0 };
    for (let i = 0; i < N; i++) counts[rollScaleBQuality('normal', 0, {}, rnd)]++;
    const share = (k: keyof typeof counts) => counts[k] / N;
    expect(share('normal')).toBeGreaterThan(0.755);
    expect(share('normal')).toBeLessThan(0.798);
    expect(share('magic')).toBeGreaterThan(0.16);
    expect(share('magic')).toBeLessThan(0.20);
    expect(share('rare')).toBeGreaterThan(0.028);
    expect(share('rare')).toBeLessThan(0.043);
    expect(share('set')).toBeGreaterThan(0.0035);
    expect(share('set')).toBeLessThan(0.009);
    expect(share('unique')).toBeGreaterThan(0.0012);
    expect(share('unique')).toBeLessThan(0.0045);
  });

  it('boss row statistical shares (20,000 rolls): common exactly 0 and 30/42/16/12', () => {
    const N = 20_000;
    const rnd = lcg(4040);
    const counts = { normal: 0, magic: 0, rare: 0, set: 0, unique: 0 };
    for (let i = 0; i < N; i++) counts[rollScaleBQuality('boss', 0, {}, rnd)]++;
    expect(counts.normal).toBe(0);
    expect(counts.unique / N).toBeGreaterThan(0.10);
    expect(counts.unique / N).toBeLessThan(0.14);
    expect(counts.set / N).toBeGreaterThan(0.14);
    expect(counts.set / N).toBeLessThan(0.18);
    expect(counts.rare / N).toBeGreaterThan(0.39);
    expect(counts.rare / N).toBeLessThan(0.45);
    expect(counts.magic / N).toBeGreaterThan(0.27);
    expect(counts.magic / N).toBeLessThan(0.33);
  });

  it('act boss first-kill guarantee: 100% unique or set, split 12:16 when lifted', () => {
    const rnd = lcg(99);
    let lifted = 0;
    let uniqueUps = 0;
    for (let i = 0; i < 20_000; i++) {
      const rolled = rollScaleBQuality('boss', 0, {}, rnd);
      const out = upgradeToActBossGuarantee(rolled, rnd);
      expect(out === 'unique' || out === 'set').toBe(true);
      if (rolled !== 'unique' && rolled !== 'set') {
        lifted++;
        if (out === 'unique') uniqueUps++;
      }
    }
    expect(lifted).toBeGreaterThan(0);
    // 12/28 ≈ 42.86% of lifted rolls become unique
    expect(uniqueUps / lifted).toBeGreaterThan(0.40);
    expect(uniqueUps / lifted).toBeLessThan(0.46);
    // A roll that already gave unique/set is untouched.
    expect(upgradeToActBossGuarantee('unique', () => 99)).toBe('unique');
    expect(upgradeToActBossGuarantee('set', () => 0)).toBe('set');
  });

  it('MF/difficulty modifiers never shrink a rare tier and stay out of the way at reference conditions', () => {
    const base = scaleBQualityOdds('normal', 0);
    for (const mf of [25, 100, 250, 500]) {
      const o = scaleBQualityOdds('normal', mf);
      expect(o.unique).toBeGreaterThan(base.unique);
      expect(o.set).toBeGreaterThan(base.set);
      expect(o.rare).toBeGreaterThan(base.rare);
      expect(o.normal).toBeLessThan(base.normal);
    }
    const boss0 = scaleBQualityOdds('boss', 0);
    const boss100 = scaleBQualityOdds('boss', 100);
    expect(boss100.unique).toBeGreaterThan(boss0.unique);
    expect(boss100.set).toBeGreaterThan(boss0.set);
    expect(boss100.rare).toBeGreaterThan(boss0.rare);
    expect(boss100.normal).toBe(0);
    expect(effectiveMfScaleB(0, 'unique')).toBe(0);
    // Difficulty multipliers lift unique/set only on non-normal difficulty.
    const hell = scaleBQualityOdds('boss', 0, { uniqueDropMult: 2.2, setDropMult: 1.8 });
    expect(hell.unique).toBeGreaterThan(boss0.unique);
  });

  it('gold column quantities by tier stay in 50–150% of 5/10/20/40/80', () => {
    expect(GOLD_COLUMN_BASE).toEqual({ 1: 5, 2: 10, 3: 20, 4: 40, 5: 80 });
    for (let tier = 1; tier <= 5; tier++) {
      const base = GOLD_COLUMN_BASE[tier];
      const seen = new Set<number>();
      for (let i = 0; i < 21; i++) {
        const amt = rollGoldColumnAmount(tier, () => i);
        seen.add(amt);
        expect(amt).toBeGreaterThanOrEqual(Math.round(base * 0.5));
        expect(amt).toBeLessThanOrEqual(Math.round(base * 1.5));
      }
      expect(seen.size).toBeGreaterThanOrEqual(tier === 5 ? 15 : 4);
    }
  });
});
