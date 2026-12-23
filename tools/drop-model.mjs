/**
 * Shared drop-model maths for the generated tables and the wiki calculator.
 *
 * The tools load the shipped TypeScript module (`src/sim/hero.ts` and friends) through Vite's
 * SSR loader and pass it in as `hero`, so every number below comes from the same code the game
 * runs, never from a hand-copied table.
 */

export const RANKS = [
  'normal',
  'minion',
  'champion',
  'elite',
  'superUnique',
  'boss',
];

/** Classic TC1 NoDrop at Normal: an ordinary monster drops 37.5% of the time. */
export const TRASH_DROP_CHANCE = 37.5;

export const RANK_LABELS = {
  normal: 'Ordinary monster',
  minion: 'Minion of a Super-Unique',
  champion: 'Champion',
  elite: 'Elite (unique monster)',
  superUnique: 'Super-Unique',
  boss: 'Act boss',
};

const success = (chance) => (chance <= 1 ? 1 : 1 / chance);

/**
 * Exact per-kill odds for one rank at tier parity (monster level == item level) and Normal
 * difficulty. Returns fractions that sum to 1 across `nothing` plus the five qualities.
 */
export function rankOdds(hero, rank, mf = 0, tier = 3, dropChance = TRASH_DROP_CHANCE / 100) {
  const spec = hero.RANK_DROPS[rank];
  // Scale B (paket13-045 §1): one roll against the canon table (exact at MF 0, Normal, tier parity).
  const p = hero.scaleBQualityOdds(rank, mf);
  const pUnique = p.unique;
  const pSet = p.set;
  const pRare = p.rare;
  const pMagic = p.magic;
  const pNormal = p.normal;

  const isTrash = rank === 'normal' || rank === 'minion';
  const effectiveDrop = isTrash ? dropChance : 1;
  const nothing = 1 - effectiveDrop;
  const effectivePicks = Math.min(
    spec.picks,
    hero.MAX_DROPS_PER_KILL - spec.potions,
  );

  return {
    rank,
    mf,
    nothing,
    unique: effectiveDrop * pUnique,
    set: effectiveDrop * pSet,
    rare: effectiveDrop * pRare,
    magic: effectiveDrop * pMagic,
    normal: effectiveDrop * pNormal,
    pickQuality: { unique: pUnique, set: pSet, rare: pRare, magic: pMagic, normal: pNormal },
    potionsPerKill: spec.potions,
    goldPerKill: spec.gold > 0 ? 1 : 0,
    itemsPerKill: effectiveDrop * effectivePicks,
  };
}

/**
 * The live NoDrop of one ordinary monster kind, as `dropLoot` rolls it on Normal.
 * Authored families differ (20–85% drop chance), so this is the value the wiki shows per enemy.
 */
export function trashDropChance(hero, items, kind, diff = 1) {
  const rule = items.LOOT_RULES?.[kind];
  if (!rule || rule[0] === 0) return 0;
  return (100 - hero.calculateNoDropRate(rule[0], diff)) / 100;
}

/** The same per-pick quality odds, for the “possible uniques by slot” notes. */
export function rollOdds(hero, quality, mf, rank, monsterTier = 3, itemTier = 3) {
  // Scale B: per-pick probability; `chance` stays 1-in-N, `percent` is its percent share.
  const p = hero.scaleBQualityOdds(rank, mf)[quality] ?? 0;
  const chance = p > 0 ? 1 / p : Infinity;
  return { chance, oneIn: chance, percent: p * 100 };
}
