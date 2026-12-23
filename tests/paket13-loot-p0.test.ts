import { describe, expect, it } from 'vitest';
import type { GameMap } from '../src/map';
import { Kind } from '../src/sim/combat';
import { createHero, dropLoot, evaluateQualityHierarchy } from '../src/sim/hero';
import {
  ITEMS,
  Ik,
  baseGearPoolIds,
  itemOrigin,
  rollLoot,
  setItems,
  SLOT_COUNT,
} from '../src/sim/items';
import { ALL_UNIQUE_ARTIFACTS } from '../src/sim/affixes';
import { COMBINED_SET_ITEMS } from '../src/sim/sets';
import { wearMaskForCls } from '../src/sim/item-types';
import { Rng } from '../src/sim/rng';
import { Sim } from '../src/sim/sim';

function field(w: number, h: number): GameMap {
  return {
    w,
    h,
    terrain: new Uint8Array(w * h),
    height: new Uint8Array(w * h),
    blocked: new Uint8Array(w * h),
    objects: [],
    light: new Uint8Array(w * h).fill(200),
  };
}

/** Expected base gear counts per tier from items.json (118 base gear: 19/25/26/24/24). */
const BASE_GEAR_BY_TIER: Record<number, number> = { 1: 19, 2: 25, 3: 26, 4: 24, 5: 24 };

/** rnd that returns `first` on the first call (the scale-B roll) and 0 afterwards. */
function forced(first: number): (n: number) => number {
  let call = 0;
  return () => (call++ === 0 ? first : 0);
}

function gearBaseId(slot: number, tier: number): number {
  for (let i = 0; i < ITEMS.length; i++) {
    const d = ITEMS[i];
    if (d.kind === Ik.Gear && d.slot === slot && d.tier === tier && itemOrigin(i) === 'base') return i;
  }
  return -1;
}

describe('Paket 13 · 46 — Loot P0 closure (origin registry filter, not a rarity field)', () => {
  it('items.json bases carry no rarity field — the filter must be by origin', () => {
    // Provenance is tagged at registration: ALL items from items.json are `base`.
    let baseGear = 0;
    for (let id = 0; id < ITEMS.length; id++) {
      const d = ITEMS[id];
      if (itemOrigin(id) === 'base' && d.kind === Ik.Gear) baseGear++;
    }
    expect(baseGear).toBe(118);
  });

  it('base gear pool per tier = 19/25/26/24/24, origin base only, no set/unique ids', () => {
    for (let tier = 1; tier <= 5; tier++) {
      const ids = baseGearPoolIds(tier);
      expect(ids.length, `tier ${tier} base gear count`).toBe(BASE_GEAR_BY_TIER[tier]);
      for (const id of ids) {
        const d = ITEMS[id];
        expect(itemOrigin(id), `id ${id} origin`).toBe('base');
        expect(d.kind).toBe(Ik.Gear);
        expect(d.tier).toBe(tier);
      }
      const idset = new Set(ids);
      // 0 records with an id from the set/unique registry.
      for (const u of ALL_UNIQUE_ARTIFACTS) {
        const uid = ITEMS.findIndex((d) => d.name === u.name);
        if (uid >= 0) expect(idset.has(uid), `unique ${u.name} in base pool`).toBe(false);
      }
      for (const s of COMBINED_SET_ITEMS) {
        const sid = ITEMS.findIndex((d) => d.name === s.name);
        if (sid >= 0) expect(idset.has(sid), `set ${s.name} in base pool`).toBe(false);
      }
    }
  });

  it('duplicate id/name across two registries is a load error (validation happens before mutation)', () => {
    const base = ITEMS.filter((_, i) => itemOrigin(i) === 'base');
    const before = ITEMS.length;
    const dup = { ...base[0] }; // same name in base and unique registries
    expect(() => setItems({ base, set: [], unique: [dup] })).toThrow(/registered in both/);
    // The failed call must not have mutated the live registry.
    expect(ITEMS.length).toBe(before);
    expect(itemOrigin(0)).toBe('base');
  });
});

describe('Paket 13 · 46 — forced rarity per tier & slot (incl. tier 5 standalone)', () => {
  const FORCE: Array<{ quality: 'unique' | 'set' | 'rare' | 'magic' | 'normal'; roll: number }> = [
    { quality: 'unique', roll: 0 },
    { quality: 'set', roll: 30 },
    { quality: 'rare', roll: 100 },
    { quality: 'magic', roll: 500 },
    { quality: 'normal', roll: 9000 },
  ];

  for (let tier = 1; tier <= 5; tier++) {
    it(`tier ${tier}: every gear slot resolves the forced rarity from its own registry`, () => {
      let checkedSlots = 0;
      for (let slot = 0; slot < SLOT_COUNT; slot++) {
        const baseId = gearBaseId(slot, tier);
        if (baseId < 0) continue;
        checkedSlots++;
        for (const f of FORCE) {
          const drop = evaluateQualityHierarchy(baseId, tier, 'normal', 0, forced(f.roll), 1);
          if (f.quality === 'unique') {
            if (drop.quality === 'unique') {
              expect(ALL_UNIQUE_ARTIFACTS, `t${tier} s${slot} unique registry`).toContain(drop.itemDef);
              expect(drop.itemDef!.slot).toBe(slot);
              expect(drop.itemDef!.tier).toBe(tier);
            } else {
              // Missing exact unique falls DOWN to rare at the same slot+tier.
              expect(drop.quality).toBe('rare');
              expect(drop.fallbackFrom).toBe('unique');
              expect(drop.itemId).toBe(baseId);
              expect(ITEMS[drop.itemId].tier).toBe(tier);
              expect(ITEMS[drop.itemId].slot).toBe(slot);
            }
          } else if (f.quality === 'set') {
            if (drop.quality === 'set') {
              expect(COMBINED_SET_ITEMS, `t${tier} s${slot} set registry`).toContain(drop.itemDef);
              expect(drop.itemDef!.slot).toBe(slot);
              expect(drop.itemDef!.tier).toBe(tier);
            } else {
              expect(drop.quality).toBe('rare');
              expect(drop.fallbackFrom).toBe('set');
              expect(drop.itemId).toBe(baseId);
            }
          } else {
            expect(drop.quality, `t${tier} s${slot} ${f.quality}`).toBe(f.quality);
            expect(drop.itemId).toBe(baseId);
            expect(itemOrigin(drop.itemId)).toBe('base');
            expect(drop.fallbackFrom).toBeUndefined();
          }
        }
      }
      expect(checkedSlots, `tier ${tier} slots with base gear`).toBeGreaterThan(0);
    });
  }

  it('tier 5 standalone: 10,000 rolls — unique ≈ 0.25% (never the old 36% leak), set ≈ 0.60%', () => {
    const ids = baseGearPoolIds(5);
    expect(ids.length).toBe(24);
    const rng = new Rng(555);
    const counts = { unique: 0, set: 0, rare: 0, magic: 0, normal: 0 };
    const N = 10_000;
    for (let i = 0; i < N; i++) {
      const baseId = ids[rng.int(ids.length)];
      const drop = evaluateQualityHierarchy(baseId, 5, 'normal', 0, (n) => rng.int(n), 1);
      counts[drop.quality]++;
      if (drop.quality === 'normal' || drop.quality === 'magic' || drop.quality === 'rare') {
        // Base tiers never hand out a set/unique registry record as an ordinary base.
        expect(itemOrigin(drop.itemId)).toBe('base');
        if (drop.quality === 'rare' && drop.fallbackFrom) {
          expect(['unique', 'set']).toContain(drop.fallbackFrom);
        }
      }
    }
    // 0.25% of 10,000 = 25; old tier-5 leak was 36% (≈3,600).
    expect(counts.unique).toBeGreaterThan(8);
    expect(counts.unique).toBeLessThan(50);
    expect(counts.set).toBeGreaterThan(30);
    expect(counts.set).toBeLessThan(100);
    expect(counts.normal).toBeGreaterThan(7500);
    expect(counts.normal).toBeLessThan(8000);
  });

  it('rollLoot gear picks only from origin-base records at every tier', () => {
    for (let tier = 1; tier <= 5; tier++) {
      const rng = new Rng(900 + tier);
      let gear = 0;
      for (let i = 0; i < 3000; i++) {
        const id = rollLoot((n) => rng.int(n), tier, tier);
        const d = ITEMS[id];
        if (d?.kind === Ik.Gear) {
          gear++;
          expect(itemOrigin(id), `tier ${tier} id ${id} ${d.name}`).toBe('base');
          expect(d.tier).toBe(tier);
        }
      }
      expect(gear, `tier ${tier} gear picks`).toBeGreaterThan(500);
    }
  });

  it('missing unique/set falls down one rarity at the same slot+tier, never sideways', () => {
    const kitMask = (cls: number): number => wearMaskForCls(cls);
    // Find a base slot/tier + class whose exact unique pool is empty (not wearable).
    let unorderedBase = -1;
    let uTier = -1;
    let uCls = -1;
    let sBase = -1;
    let sTier = -1;
    let sCls = -1;
    for (let t = 1; t <= 5; t++) {
      for (let s = 0; s < SLOT_COUNT; s++) {
        const bid = gearBaseId(s, t);
        if (bid < 0) continue;
        for (let cls = 0; cls < 4; cls++) {
          const mask = kitMask(cls);
          const exactU = ALL_UNIQUE_ARTIFACTS.some(
            (u) => u.slot === s && u.tier === t && (u.cls & mask) !== 0 && (u.act === undefined || u.act <= t),
          );
          const exactS = COMBINED_SET_ITEMS.some((x) => x.slot === s && x.tier === t && (x.cls & mask) !== 0);
          if (!exactU && unorderedBase < 0) {
            unorderedBase = bid;
            uTier = t;
            uCls = cls;
          }
          if (!exactS && sBase < 0) {
            sBase = bid;
            sTier = t;
            sCls = cls;
          }
        }
      }
    }
    expect(unorderedBase, 'a base slot/tier/class without a wearable exact unique').toBeGreaterThanOrEqual(0);
    const uDrop = evaluateQualityHierarchy(unorderedBase, uTier, 'normal', 0, forced(0), 1, uCls);
    expect(uDrop.quality).toBe('rare');
    expect(uDrop.fallbackFrom).toBe('unique');
    expect(uDrop.itemId).toBe(unorderedBase);
    expect(ITEMS[uDrop.itemId].tier).toBe(uTier);
    expect(uDrop.magicDef, 'fallback rare carries an affixed rare def').toBeDefined();
    expect(uDrop.itemDef?.name).toBe(ITEMS[unorderedBase].name);
    expect(uDrop.magicDef!.name).not.toBe(ITEMS[unorderedBase].name);

    expect(sBase, 'a base slot/tier/class without a wearable exact set').toBeGreaterThanOrEqual(0);
    const sDrop = evaluateQualityHierarchy(sBase, sTier, 'normal', 0, forced(30), 1, sCls);
    expect(sDrop.quality).toBe('rare');
    expect(sDrop.fallbackFrom).toBe('set');
    expect(sDrop.itemId).toBe(sBase);
    expect(ITEMS[sDrop.itemId].tier).toBe(sTier);
  });
});

describe('Paket 13 · 46 — act boss first kill guarantee vs repeat kill (scale B boss row)', () => {
  const ACT_BOSSES = ['morvessa', 'gorrathul', 'vesperion', 'ashkarath'] as const;

  function bossWorld(family: string, seed: number): Sim {
    const sim = new Sim(field(40, 30), seed, [0, 1], {
      kinds: [Kind.Hero, Kind.Golem],
      tiers: [1, 5],
      families: ['', family],
      bossMods: [[], ['boss']],
      combat: true,
    });
    sim.place(0, 5, 5);
    sim.place(1, 14, 10);
    createHero(sim, 0, 0, false, 1);
    return sim;
  }

  const firstGearBag = (sim: Sim): { rarity: string | undefined; name: string } | null => {
    for (let b = 0; b < sim.cb.bI.length; b++) {
      if (sim.cb.bI[b] <= 0) continue;
      const def = sim.getItemDef(sim.cb.bI[b] - 1);
      if (!def) continue;
      if (def.kind === Ik.Gear) return { rarity: def.rarity, name: def.name };
    }
    return null;
  };

  it('first kill of each act boss yields unique or set in 100% of the series (or records a data defect)', () => {
    for (const family of ACT_BOSSES) {
      let hits = 0;
      let defects = 0;
      for (let seed = 1; seed <= 24; seed++) {
        const sim = bossWorld(family, seed);
        dropLoot(sim, 1);
        const first = firstGearBag(sim);
        expect(first, `${family} seed ${seed} first bag`).not.toBeNull();
        if (first!.rarity === 'unique' || first!.rarity === 'set') hits++;
        if (sim.lootGuaranteeFailures > 0) defects++;
      }
      // Every kill lands on unique/set, or is recorded as an empty-registry defect — never a quiet rare.
      expect(hits + defects, `${family} guarantee series`).toBe(24);
      expect(hits, `${family} honoured guarantees`).toBeGreaterThan(0);
    }
  });

  it('repeat kills roll the plain boss row: common 0 and not always unique/set', () => {
    let nonGuaranteed = 0;
    let normalGear = 0;
    for (let seed = 1; seed <= 120; seed++) {
      const sim = bossWorld('gorrathul', seed);
      dropLoot(sim, 1); // first kill (guaranteed)
      sim.cb.bI.fill(0);
      sim.cb.sG.fill(0);
      sim.cb.sX.fill(0);
      sim.cb.sY.fill(0);
      dropLoot(sim, 1); // repeat kill
      const first = firstGearBag(sim);
      if (first && first.rarity !== 'unique' && first.rarity !== 'set') nonGuaranteed++;
      if (first && first.rarity === 'normal') normalGear++;
    }
    expect(nonGuaranteed, 'repeat kills are not guaranteed').toBeGreaterThan(30);
    expect(normalGear, 'boss row common is 0%').toBe(0);
  });
});
