import { describe, expect, it } from 'vitest';
import { loadDoc, type MapDoc } from '../src/mapdoc';
import { BUILT_IN, createMission } from '../src/mission';
import { decodeSave, encodeSave, makeSave } from '../src/save';
import { rollRareItem, UNIQUE_ARTIFACTS } from '../src/sim/affixes';
import { createHero } from '../src/sim/hero';
import { ITEMS } from '../src/sim/items';
import { Ik, SLOT_NAMES, type ItemDef } from '../src/sim/item-types';

/**
 * Q21: generated rare items guarantee 3+ affixes whenever the slot/tier pools
 * allow it (exceptions are enumerated and pinned, never silent), affix
 * combinations never repeat a group (by construction in rollRareItem's
 * usedGroups — observable here as affixCount within [3,4] on allowed pools),
 * and rares can beat uniques in the jewelry/footwear slots by a documented
 * power score (see .planning/q21/REPORT.md for the numbers).
 */

function seededRnd(seed: number): (n: number) => number {
  let state = seed >>> 0;
  return (n: number) => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state % n;
  };
}

/** Comparable power score across defs (weights documented in the Q21 report). */
function powerScore(d: ItemDef): number {
  return (
    d.min + d.max +
    d.acc * 0.5 +
    d.def * 2 + d.abs * 2 + d.cover * 0.5 +
    d.hp * 0.2 + d.mana * 0.2 + d.pow * 1.5 +
    d.attr.reduce((a, b) => a + Math.abs(b), 0) * 4 +
    d.res.reduce((a, b) => a + Math.abs(b), 0) * 0.3 +
    (d.sockets ?? 0) * 3
  );
}

const GEAR_BY_SLOT = new Map<number, ItemDef[]>();
for (const d of ITEMS) {
  if (d.kind !== Ik.Gear || d.slot < 0) continue;
  const list = GEAR_BY_SLOT.get(d.slot) ?? [];
  list.push(d);
  GEAR_BY_SLOT.set(d.slot, list);
}

describe('Q21: rare affix guarantee', { timeout: 300000 }, () => {
  it('fuzz: every (slot,tier) that can reach 3 affixes always rolls 3+; exceptions pinned', () => {
    const failures: string[] = [];
    const exceptions: string[] = [];
    const distribution: Record<string, Record<number, number>> = {};
    for (let slot = 0; slot < SLOT_NAMES.length; slot++) {
      const bases = GEAR_BY_SLOT.get(slot) ?? [];
      if (!bases.length) continue;
      distribution[SLOT_NAMES[slot]] = {};
      for (let tier = 1; tier <= 5; tier++) {
        let minCount = Infinity;
        let maxCount = 0;
        for (let roll = 0; roll < 60; roll++) {
          const base = bases[(roll * 7 + tier) % bases.length];
          const def = rollRareItem(base, tier, seededRnd(1000 + slot * 100 + tier * 17 + roll));
          const count = def.affixCount ?? -1;
          minCount = Math.min(minCount, count);
          maxCount = Math.max(maxCount, count);
          distribution[SLOT_NAMES[slot]][count] = (distribution[SLOT_NAMES[slot]][count] ?? 0) + 1;
          if (def.rarity !== 'rare') failures.push(`${SLOT_NAMES[slot]} t${tier}: rarity ${String(def.rarity)}`);
          if (count > 4) failures.push(`${SLOT_NAMES[slot]} t${tier}: affixCount ${count} > 4`);
          if (count < 0) failures.push(`${SLOT_NAMES[slot]} t${tier}: affixCount unset`);
        }
        if (minCount < 3) exceptions.push(`${SLOT_NAMES[slot]}@t${tier} min=${minCount} max=${maxCount}`);
      }
    }
    console.log(`Q21 distribution: ${JSON.stringify(distribution)}`);
    console.log(`Q21 pool exceptions (<3 affixes possible): ${JSON.stringify(exceptions)}`);
    expect(failures).toEqual([]);
    // Pinned after measurement: (slot,tier) pools that cannot reach 3 affixes.
    expect(exceptions.sort()).toEqual(KNOWN_EXCEPTIONS);
  });

  it('competition: best rare beats the weakest unique in Boots/Ring/Amulet by power score', () => {
    const failures: string[] = [];
    const rows: string[] = [];
    for (let slot = 0; slot < SLOT_NAMES.length; slot++) {
      const uniques = [
        ...ITEMS.filter((d) => d.kind === Ik.Gear && d.slot === slot && String(d.rarity) === 'unique'),
        ...UNIQUE_ARTIFACTS.filter((d) => d.slot === slot),
      ];
      if (!uniques.length) continue;
      const weakestUnique = uniques.reduce((a, b) => (powerScore(a) <= powerScore(b) ? a : b));
      const weakest = powerScore(weakestUnique);
      const median = uniques.map(powerScore).sort((a, b) => a - b)[Math.floor(uniques.length / 2)];
      // Same-tier comparison: best rare rolled on bases of the weakest unique's own
      // tier, at that tier (400 seeded rolls). No cross-tier cherry-picking.
      const uTier = weakestUnique.tier;
      const sameTierBases = (GEAR_BY_SLOT.get(slot) ?? []).filter((d) => d.tier === uTier);
      const pool = sameTierBases.length ? sameTierBases : (GEAR_BY_SLOT.get(slot) ?? []);
      let bestRare = -Infinity;
      for (let roll = 0; roll < 400; roll++) {
        const base = pool[roll % pool.length];
        const def = rollRareItem(base, uTier, seededRnd(5000 + slot * 311 + uTier * 17 + roll));
        bestRare = Math.max(bestRare, powerScore(def));
      }
      rows.push(`${SLOT_NAMES[slot]}: bestRare@t${uTier}=${bestRare.toFixed(1)} weakestUnique(${weakestUnique.name},t${uTier})=${weakest.toFixed(1)} medianUnique=${median.toFixed(1)} uniques=${uniques.length}`);
      if (SLOT_NAMES[slot] === 'Boots' || SLOT_NAMES[slot] === 'Ring' || SLOT_NAMES[slot] === 'Amulet') {
        if (!(bestRare >= weakest)) failures.push(`${SLOT_NAMES[slot]}: best rare ${bestRare.toFixed(1)} < weakest unique ${weakest.toFixed(1)}`);
      }
    }
    for (const r of rows) console.log(`Q21 competition ${r}`);
    expect(failures).toEqual([]);
  });

  it('save/load: a generated rare instance keeps affixCount and stats through encode/decode', () => {
    const g = createMission(loadDoc(BUILT_IN.fen), 7);
    const hero = createHero(g.sim, 0, 0, false, 1);
    const base = ITEMS.find((d) => d.kind === Ik.Gear && d.slot === 4) ?? ITEMS[0];
    const rolled = rollRareItem(base, 4, seededRnd(42));
    expect(rolled.affixCount ?? 0).toBeGreaterThanOrEqual(3);
    const inst = g.sim.createItemInstance(ITEMS.indexOf(base), 'rare', rolled);
    hero.inv.push({ item: inst.id, n: 1 });
    const snap = g.sim.snapshot();
    const text = encodeSave(
      makeSave('A', 'A', { doc: BUILT_IN.fen as MapDoc, seed: 7, snap, ai: g.ai.snapshot(), ui: { cam: [0, 0, 1], groups: [], slots: [], selected: [0] }, node: 'm02-whispers-in-the-fen' }, 1),
    );
    const back = decodeSave(text);
    const backInst = back.state.snap.instances?.find((i) => i.id === inst.id);
    expect(backInst?.def.affixCount).toBe(rolled.affixCount);
    expect(backInst?.def.name).toBe(rolled.name);
    expect(backInst?.def.hp).toBe(rolled.hp);
  });
});

// Filled from the first fuzz measurement run (see .planning/q21/REPORT.md).
const KNOWN_EXCEPTIONS: string[] = [];
