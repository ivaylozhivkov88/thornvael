import { describe, expect, it } from 'vitest';
import {
  calculateNoDropRate,
  evaluateQualityHierarchy,
  type MonsterRank,
} from '../src/sim/hero';
import { ALL_UNIQUE_ARTIFACTS } from '../src/sim/affixes';
import { Ik, CLS_ARCHER, CLS_NECRO, wearMaskForCls } from '../src/sim/item-types';
import { ITEMS, getItemDef, LOOT_RULES, lootTierRange, rollLoot } from '../src/sim/items';
import { Rng } from '../src/sim/rng';

interface ZoneAuditSpec {
  zone: string;
  tier: number;
  lo: number;
  hi: number;
  baseDropChance: number;
  killsPerHour: number;
  rank: MonsterRank;
}

const ZONES: ZoneAuditSpec[] = [
  { zone: 'Act 1: Thornwick & Sunken Ford', tier: 1, lo: 1, hi: 2, baseDropChance: 35, killsPerHour: 240, rank: 'normal' },
  { zone: 'Act 2: Redmarsh & Salt-Vaults', tier: 2, lo: 2, hi: 3, baseDropChance: 42, killsPerHour: 210, rank: 'normal' },
  { zone: 'Act 3: Burning Harbor & Rampart', tier: 3, lo: 3, hi: 4, baseDropChance: 48, killsPerHour: 180, rank: 'normal' },
  { zone: 'Act 4: Ember Threshold & Caldera', tier: 4, lo: 4, hi: 5, baseDropChance: 55, killsPerHour: 150, rank: 'normal' },
];

describe('Loot Tables Integrity & 100k Drop Audit', () => {
  it('validates LOOT_RULES table integrity (valid tier bounds and drop chances)', () => {
    const entries = Object.entries(LOOT_RULES);
    expect(entries.length).toBeGreaterThan(0);

    for (const [_kind, rule] of entries) {
      const [chance, lo, hi] = rule;
      expect(chance).toBeGreaterThanOrEqual(0);
      expect(chance).toBeLessThanOrEqual(100);
      expect(lo).toBeGreaterThanOrEqual(1);
      expect(hi).toBeLessThanOrEqual(5);
      expect(lo).toBeLessThanOrEqual(hi);
    }
  });

  it('simulates 100,000 drops per zone with seeded Rng and produces sane rarity & gold/hr curves', () => {
    const N = 100_000;
    const goldPerHourByZone: number[] = [];

    for (let zIdx = 0; zIdx < ZONES.length; zIdx++) {
      const z = ZONES[zIdx];
      const rng = new Rng(1000 + zIdx);
      const noDropRate = calculateNoDropRate(z.baseDropChance, 1);

      const counts: Record<string, number> = {
        nodrop: 0,
        normal: 0,
        magic: 0,
        rare: 0,
        set: 0,
        unique: 0,
      };
      let totalGoldValue = 0;

      for (let i = 0; i < N; i++) {
        if (rng.int(100) < noDropRate) {
          counts.nodrop++;
          // Even on no-item drop, gold piles still drop ~40% of kills
          if (rng.int(100) < 40) totalGoldValue += 8 * z.tier + rng.int(12 * z.tier);
          continue;
        }
        const baseId = rollLoot((n) => rng.int(n), z.lo, z.hi);
        const drop = evaluateQualityHierarchy(baseId, z.tier, z.rank, 25, (n) => rng.int(n), 1);
        counts[drop.quality] = (counts[drop.quality] ?? 0) + 1;
        const def = getItemDef(drop.itemId);
        const baseVal = (def?.tier ?? z.tier) * 25;
        const mult =
          drop.quality === 'unique'
            ? 4
            : drop.quality === 'set'
              ? 3
              : drop.quality === 'rare'
                ? 2
                : drop.quality === 'magic'
                  ? 1.4
                  : 0.5;
        totalGoldValue += Math.round(baseVal * mult * 0.35);
      }

      const dropped = N - counts.nodrop;
      expect(dropped).toBeGreaterThan(20_000);
      expect(counts.normal).toBeGreaterThan(counts.magic);
      expect(counts.magic).toBeGreaterThan(counts.rare);
      expect(counts.unique).toBeGreaterThan(0);
      expect(counts.unique / N).toBeLessThan(0.05);

      const goldPerHour = Math.round((totalGoldValue / N) * z.killsPerHour);
      goldPerHourByZone.push(goldPerHour);
      console.log(
        `LOOT_AUDIT ${z.zone}: nodrop=${((counts.nodrop / N) * 100).toFixed(2)}% normal=${((counts.normal / N) * 100).toFixed(2)}% magic=${((counts.magic / N) * 100).toFixed(2)}% rare=${((counts.rare / N) * 100).toFixed(2)}% set=${((counts.set / N) * 100).toFixed(3)}% unique=${((counts.unique / N) * 100).toFixed(3)}% goldPerHr=${goldPerHour}`,
      );
    }

    // Later acts yield higher gold/hour than Act 1
    expect(goldPerHourByZone[3]).toBeGreaterThan(goldPerHourByZone[0]);
  });
});

describe('Q7: four-class wearable masks for unique/set loot pools', () => {
  const CLASSES = [0, 1, 2, 3] as const; // warrior, mage, archer, necromancer

  it('wearMaskForCls gives each class its own bit plus its kit bit', () => {
    expect(wearMaskForCls(0)).toBe(0b0001);
    expect(wearMaskForCls(1)).toBe(0b0010);
    expect(wearMaskForCls(2)).toBe(0b0101); // archer bit + warrior kit
    expect(wearMaskForCls(3)).toBe(0b1010); // necromancer bit + mage kit
  });

  it('every unique is wearable by at least one class, and archer/necro uniques exist', () => {
    for (const def of ALL_UNIQUE_ARTIFACTS) {
      expect(CLASSES.some((c) => (def.cls & wearMaskForCls(c)) !== 0), def.name).toBe(true);
    }
    expect(ALL_UNIQUE_ARTIFACTS.some((d) => d.cls === CLS_ARCHER)).toBe(true);
    expect(ALL_UNIQUE_ARTIFACTS.some((d) => d.cls === CLS_NECRO)).toBe(true);
  });

  it('a forced unique roll never yields a unique the rolling class cannot wear', () => {
    const baseFor = (slot: number, tier: number): number =>
      ITEMS.findIndex((d) => d.kind === Ik.Gear && d.slot === slot && d.tier === tier);
    const alwaysZero = (): number => 0; // every quality roll succeeds, first pool entry picked
    for (const cls of CLASSES) {
      for (const target of ALL_UNIQUE_ARTIFACTS.filter((d) => (d.cls & wearMaskForCls(cls)) !== 0).slice(0, 6)) {
        const baseId = baseFor(target.slot, target.tier);
        if (baseId < 0) continue;
        const drop = evaluateQualityHierarchy(baseId, target.tier, 'boss', 0, alwaysZero, 1, cls);
        if (drop.quality === 'unique' && drop.itemDef) {
          expect(drop.itemDef.cls & wearMaskForCls(cls), `${target.name} for cls ${cls}`).not.toBe(0);
        }
      }
    }
    // Class-specific uniques must not leak into other classes' first picks.
    for (const [onlyCls, bit] of [[2, CLS_ARCHER], [3, CLS_NECRO]] as const) {
      const target = ALL_UNIQUE_ARTIFACTS.find((d) => d.cls === bit)!;
      const baseId = baseFor(target.slot, target.tier);
      expect(baseId).toBeGreaterThanOrEqual(0);
      const foreign = evaluateQualityHierarchy(baseId, target.tier, 'boss', 0, alwaysZero, 1, onlyCls === 2 ? 0 : 1);
      if (foreign.quality === 'unique') expect(foreign.itemDef?.name).not.toBe(target.name);
      const own = evaluateQualityHierarchy(baseId, target.tier, 'boss', 0, alwaysZero, 1, onlyCls);
      expect(own.quality).toBe('unique');
      expect(own.itemDef!.cls & wearMaskForCls(onlyCls)).not.toBe(0);
    }
  });
});

describe('Q7: drop_from preference, act gate, and common-loot tier floor', () => {
  const alwaysZero = (): number => 0;
  const baseFor = (slot: number, tier: number): number =>
    ITEMS.findIndex((d) => d.kind === Ik.Gear && d.slot === slot && d.tier === tier);
  const wearableFor = (cls: number) => (d: (typeof ALL_UNIQUE_ARTIFACTS)[number]): boolean =>
    (d.cls & wearMaskForCls(cls)) !== 0;

  it('lootTierRange lifts the floor with monster tier but never above the rule ceiling', () => {
    expect(lootTierRange([15, 1, 2], 1)).toEqual([1, 2]);
    expect(lootTierRange([15, 1, 2], 2)).toEqual([1, 2]);
    expect(lootTierRange([15, 1, 2], 5)).toEqual([2, 2]);
    expect(lootTierRange([26, 2, 4], 5)).toEqual([4, 4]);
    expect(lootTierRange([64, 3, 5], 1)).toEqual([3, 5]);
    expect(lootTierRange([26, 1, 3], 4)).toEqual([3, 3]);
  });

  it('farming the named family wins the unique pick over other same slot+tier uniques', () => {
    // Find a slot+tier group (warrior-wearable) whose first targeted unique is not first in group.
    let fam = '';
    let slot = -1;
    let tier = -1;
    for (const def of ALL_UNIQUE_ARTIFACTS) {
      if (!def.dropFrom || def.dropFrom === 'quest' || def.dropFrom === 'chest') continue;
      const group = ALL_UNIQUE_ARTIFACTS.filter(
        (a) => a.slot === def.slot && a.tier === def.tier && wearableFor(0)(a) && (a.act === undefined || a.act <= def.tier),
      );
      const firstTargeted = group.find((a) => a.dropFrom === def.dropFrom);
      if (group.length > 1 && firstTargeted && group[0].dropFrom !== def.dropFrom) {
        fam = def.dropFrom;
        slot = def.slot;
        tier = def.tier;
        break;
      }
    }
    expect(fam).not.toBe('');
    const baseId = baseFor(slot, tier);
    expect(baseId).toBeGreaterThanOrEqual(0);
    const farmed = evaluateQualityHierarchy(baseId, tier, 'boss', 0, alwaysZero, 1, 0, fam);
    expect(farmed.quality).toBe('unique');
    expect(farmed.itemDef!.dropFrom).toBe(fam);
    // Without the family, the same forced roll picks the group's first entry instead.
    const unfocused = evaluateQualityHierarchy(baseId, tier, 'boss', 0, alwaysZero, 1, 0);
    if (unfocused.quality === 'unique') expect(unfocused.itemDef!.dropFrom).not.toBe(fam);
  });

  it('a unique never drops ahead of its content act (gated by monster tier)', () => {
    // Slot+tier group containing both an act<=1 and an act>=4 warrior-wearable unique.
    let slot = -1;
    let tier = -1;
    for (const def of ALL_UNIQUE_ARTIFACTS) {
      if ((def.act ?? 0) < 4 || !wearableFor(0)(def)) continue;
      const lowAct = ALL_UNIQUE_ARTIFACTS.some(
        (a) => a.slot === def.slot && a.tier === def.tier && wearableFor(0)(a) && (a.act === undefined || a.act <= 1),
      );
      if (lowAct) {
        slot = def.slot;
        tier = def.tier;
        break;
      }
    }
    expect(slot).toBeGreaterThanOrEqual(0);
    const baseId = baseFor(slot, tier);
    const early = evaluateQualityHierarchy(baseId, 1, 'boss', 0, alwaysZero, 1, 0);
    if (early.quality === 'unique') {
      expect(early.itemDef!.act === undefined || early.itemDef!.act! <= 1).toBe(true);
    }
    const late = evaluateQualityHierarchy(baseId, 5, 'boss', 0, alwaysZero, 1, 0);
    expect(late.quality).toBe('unique');
  });
});

describe('E4: unique fallback picks are flagged for telemetry', () => {
  const alwaysZero = (): number => 0;
  const baseFor = (slot: number, tier: number): number =>
    ITEMS.findIndex((d) => d.kind === Ik.Gear && d.slot === slot && d.tier === tier);
  const wearable0 = (d: (typeof ALL_UNIQUE_ARTIFACTS)[number]): boolean =>
    (d.cls & wearMaskForCls(0)) !== 0 && (d.act === undefined || d.act <= 5);

  it('exact slot+tier picks are not fallbacks; slot-only picks are', () => {
    // Exact case: a slot+tier with a wearable unique.
    const exact = ALL_UNIQUE_ARTIFACTS.find((d) => wearable0(d));
    expect(exact).toBeDefined();
    const exactBase = baseFor(exact!.slot, exact!.tier);
    expect(exactBase).toBeGreaterThanOrEqual(0);
    const exactDrop = evaluateQualityHierarchy(exactBase, exact!.tier, 'boss', 0, alwaysZero, 1, 0);
    expect(exactDrop.quality).toBe('unique');
    expect(exactDrop.fallback).toBeUndefined();

    // Fallback case: same slot exists in the pool, but no wearable unique at this tier.
    let fbSlot = -1;
    let fbTier = -1;
    for (let slot = 0; slot <= 6 && fbSlot < 0; slot++) {
      for (let tier = 1; tier <= 5; tier++) {
        const exactHere = ALL_UNIQUE_ARTIFACTS.some((a) => a.slot === slot && a.tier === tier && wearable0(a));
        const anySlot = ALL_UNIQUE_ARTIFACTS.some((a) => a.slot === slot && wearable0(a));
        if (!exactHere && anySlot && baseFor(slot, tier) >= 0) {
          fbSlot = slot;
          fbTier = tier;
          break;
        }
      }
    }
    expect(fbSlot).toBeGreaterThanOrEqual(0);
    const fbBase = baseFor(fbSlot, fbTier);
    const fbDrop = evaluateQualityHierarchy(fbBase, 5, 'boss', 0, alwaysZero, 1, 0);
    // Scale B (paket13-046 §4): a missing exact slot+tier unique falls DOWN to rare
    // at the same slot+tier — never sideways to another tier, slot or to set.
    expect(fbDrop.quality).toBe('rare');
    expect(fbDrop.fallbackFrom).toBe('unique');
    expect(fbDrop.itemId).toBe(fbBase);
  });

  it('sim loot diagnostics start at zero and stay consistent', async () => {
    const { createMission } = await import('../src/mission');
    const { loadDoc } = await import('../src/mapdoc');
    const { BUILT_IN } = await import('../src/mission');
    const { createHero } = await import('../src/sim/hero');
    const g = createMission(loadDoc(BUILT_IN.market), 5);
    createHero(g.sim, 0, 0, true, 1);
    expect(g.sim.lootDiagnostics()).toEqual({
      uniques: 0,
      fallbacks: 0,
      byRank: {},
      rarityFallbacks: {},
      guaranteeFailures: 0,
    });
    const diag = g.sim.lootDiagnostics();
    diag.byRank.boss = 99; // returned copy must not mutate the sim counters
    expect(g.sim.lootUniqueByRank.boss).toBeUndefined();
  });
});
