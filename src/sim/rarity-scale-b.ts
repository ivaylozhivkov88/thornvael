/**
 * Rarity scale B — the one canon for gear rarity points (Ivan, 23.12.2026;
 * docs/ivan-paket13/paket13-045.md §1, docs/PAKET13-BALANCE-45-62.md).
 *
 * Reference conditions for the exact points: Magic Find 0, monsterTier == itemTier,
 * normal difficulty. Percent points are a share of GEAR rolls, never of kills and
 * never of the material/gold columns.
 *
 *   Rank                 Common   Magic   Rare    Set    Unique
 *   Normal               77.65%   18%     3.5%    0.60%  0.25%
 *   Boss (repeat kill)   0%       30%     42%     16%    12%
 *   Act boss first kill  —        —       —       guaranteed unique OR set (100%)
 *
 * Scale A (divisors 400/160/100/34 + rank bias) is retired; it is no longer
 * executed by the drop path. The family loot tables reference this scale with a
 * pointer sentence only (spec 45 §2.3).
 */
import type { MonsterRank } from './hero';

export type ScaleBQuality = 'unique' | 'set' | 'rare' | 'magic' | 'normal';
export type ScaleBRankRow = 'normal' | 'boss';

/** Integer weights out of 10,000 so the reference points are exact. */
export const RARITY_SCALE_B_TOTAL = 10000;

export const RARITY_SCALE_B: Readonly<Record<ScaleBRankRow, Readonly<Record<ScaleBQuality, number>>>> = {
  normal: { unique: 25, set: 60, rare: 350, magic: 1800, normal: 7765 },
  boss: { unique: 1200, set: 1600, rare: 4200, magic: 3000, normal: 0 },
};

/** Same table as percent, for docs/tests/tooltips. */
export const RARITY_SCALE_B_PCT: Readonly<Record<ScaleBRankRow, Readonly<Record<ScaleBQuality, number>>>> = {
  normal: { unique: 0.25, set: 0.6, rare: 3.5, magic: 18, normal: 77.65 },
  boss: { unique: 12, set: 16, rare: 42, magic: 30, normal: 0 },
};

/**
 * Act-boss first-kill guarantee split (spec 45 §4.3, recommendation applied):
 * keep the boss row ratio unique 12 : set 16, i.e. 12/28 unique and 16/28 set.
 */
export const SCALE_B_GUARANTEE_SPLIT = { unique: 12, set: 16 } as const;

/**
 * Scale B does not define champion/elite/superUnique points (spec 45 §6.1 — BLOCKED
 * until Ivan/DeepSeek pin them). Until then those ranks use the normal row honestly
 * rather than a silently invented interpolation.
 */
export function scaleBRankRow(rank: MonsterRank): ScaleBRankRow {
  return rank === 'boss' ? 'boss' : 'normal';
}

/**
 * Scale-B Magic Find recalibration (spec 45 §6.2 asked DeepSeek to recalibrate or
 * disable MF): MF lifts the unique/set/rare/magic weights before renormalisation,
 * with per-quality diminishing returns capped below 100%(unique)/120%(set)/
 * 150%(rare)/200%(magic). At MF 0 the reference points are untouched.
 */
export const SCALE_B_MF_CAPS = { unique: 100, set: 120, rare: 150, magic: 200 } as const;

export function effectiveMfScaleB(mf: number, quality: Exclude<ScaleBQuality, 'normal'>): number {
  if (!(mf > 0)) return 0;
  const cap = SCALE_B_MF_CAPS[quality];
  return (mf * cap) / (mf + cap);
}

export interface ScaleBModifiers {
  /** Difficulty multipliers (normal 1/1, nightmare 1.5/1.4, hell 2.2/1.8). */
  readonly uniqueDropMult?: number;
  readonly setDropMult?: number;
}

/**
 * Integer weights out of 10,000 after MF / difficulty modifiers. A modifier only
 * ever lifts unique/set/rare/magic above the canon row; the extra is taken from the
 * common share on the normal row, or (boss row, common is 0) from the magic share,
 * so unique/set/rare can never SHRINK when MF/difficulty rises.
 */
export function scaleBWeights(
  rank: MonsterRank,
  mf: number,
  mods: ScaleBModifiers = {},
): Record<ScaleBQuality, number> {
  const row = RARITY_SCALE_B[scaleBRankRow(rank)];
  const factor = (q: Exclude<ScaleBQuality, 'normal'>, mult: number): number =>
    1 + effectiveMfScaleB(mf, q) / 100;
  const gUnique = row.unique * (factor('unique', 1) * (mods.uniqueDropMult ?? 1) - 1);
  const gSet = row.set * (factor('set', 1) * (mods.setDropMult ?? 1) - 1);
  const gRare = row.rare * (factor('rare', 1) - 1);
  const gMagic = row.magic * (factor('magic', 1) - 1);

  if (row.normal > 0) {
    // Normal row: common is the buffer. Gains never exceed the common share here
    // (worst case caps: 25×1 + 60×1.2 + 350×1.5 + 1800×2 = 4232 < 7765).
    const extra = gUnique + gSet + gRare + gMagic;
    const out = {
      unique: Math.round(row.unique + gUnique),
      set: Math.round(row.set + gSet),
      rare: Math.round(row.rare + gRare),
      magic: Math.round(row.magic + gMagic),
      normal: 0,
    };
    out.normal = RARITY_SCALE_B_TOTAL - out.unique - out.set - out.rare - out.magic;
    return out;
  }
  // Boss row: common is exactly 0; gains on unique/set/rare come out of magic.
  let gainTop = gUnique + gSet + gRare;
  if (gainTop > row.magic) {
    const k = row.magic / gainTop;
    gainTop = row.magic;
    const out = {
      unique: Math.round(row.unique + gUnique * k),
      set: Math.round(row.set + gSet * k),
      rare: Math.round(row.rare + gRare * k),
      magic: 0,
      normal: 0,
    };
    out.magic = RARITY_SCALE_B_TOTAL - out.unique - out.set - out.rare;
    return out;
  }
  const out = {
    unique: Math.round(row.unique + gUnique),
    set: Math.round(row.set + gSet),
    rare: Math.round(row.rare + gRare),
    magic: 0,
    normal: 0,
  };
  out.magic = RARITY_SCALE_B_TOTAL - out.unique - out.set - out.rare;
  return out;
}

/** Per-quality probabilities (0..1) for the calculator/tests; sums to 1. */
export function scaleBQualityOdds(
  rank: MonsterRank,
  mf = 0,
  mods: ScaleBModifiers = {},
): Record<ScaleBQuality, number> {
  const w = scaleBWeights(rank, mf, mods);
  return {
    unique: w.unique / RARITY_SCALE_B_TOTAL,
    set: w.set / RARITY_SCALE_B_TOTAL,
    rare: w.rare / RARITY_SCALE_B_TOTAL,
    magic: w.magic / RARITY_SCALE_B_TOTAL,
    normal: w.normal / RARITY_SCALE_B_TOTAL,
  };
}

/** One roll in 0..9999 against the scale B weights: unique → set → rare → magic → normal. */
export function rollScaleBQuality(
  rank: MonsterRank,
  mf: number,
  mods: ScaleBModifiers,
  rnd: (n: number) => number,
): ScaleBQuality {
  const w = scaleBWeights(rank, mf, mods);
  let r = rnd(RARITY_SCALE_B_TOTAL);
  for (const q of ['unique', 'set', 'rare', 'magic', 'normal'] as const) {
    r -= w[q];
    if (r < 0) return q;
  }
  return 'normal';
}

/** Gold column base by tier (paket13-046 §5.3, draft for DeepSeek calibration). */
export const GOLD_COLUMN_BASE: Readonly<Record<number, number>> = { 1: 5, 2: 10, 3: 20, 4: 40, 5: 80 };

/** Gold column quantity: base × 50–150% in 5% steps (21 outcomes). */
export function rollGoldColumnAmount(tier: number, rnd: (n: number) => number): number {
  const t = Math.min(5, Math.max(1, Math.round(tier)));
  const base = GOLD_COLUMN_BASE[t] ?? 5;
  return Math.max(1, Math.round((base * (50 + rnd(21) * 5)) / 100));
}

/**
 * First-kill guarantee on an act boss: if the boss roll did not land on unique or
 * set, lift it to unique/set keeping the 12:16 row ratio. A roll that already gave
 * unique/set is returned untouched.
 */
export function upgradeToActBossGuarantee(
  quality: ScaleBQuality,
  rnd: (n: number) => number,
): 'unique' | 'set' | ScaleBQuality {
  if (quality === 'unique' || quality === 'set') return quality;
  const total = SCALE_B_GUARANTEE_SPLIT.unique + SCALE_B_GUARANTEE_SPLIT.set;
  return rnd(total) < SCALE_B_GUARANTEE_SPLIT.unique ? 'unique' : 'set';
}
