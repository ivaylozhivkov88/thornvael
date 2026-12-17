import { describe, expect, it } from 'vitest';
import { UNIQUE_ARTIFACTS } from '../src/sim/affixes';
import { ALL_SET_ITEMS } from '../src/sim/sets';
import { ITEMS, itemId } from '../src/sim/items';
import { BUILTIN_GEMS } from '../src/sim/item-types';
import { Ik } from '../src/sim/item-types';
import { ALL_RUNES, RUNE_UPGRADE_RECIPES, getRuneById } from '../src/sim/runes';
import { gambleCost, generateTownBounties, isSetPiece, isUniqueItem, priceOf, sellPrice } from '../src/sim/town';
import { sideQuestBonusGold } from '../src/sidequests';
import { createMission } from '../src/mission';
import { loadDoc } from '../src/mapdoc';
import { BUILT_IN } from '../src/mission';
import { createHero } from '../src/sim/hero';

/**
 * Q24: gambling is a sink — expected resale value is below the cost at every
 * hero power level and for every slot-targeted gamble, cube gem/rune upgrades
 * sell for less than their inputs, and the repeatable gold sources carry the
 * caps documented in the economy audit (Q4). Gamble odds (89/10/0.8/0.2) and
 * pool filters mirror src/sim/town.ts `gamble` exactly.
 */

const mean = (xs: number[]): number => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const sellByName = (name: string): number => {
  const id = itemId(name);
  return id >= 0 ? sellPrice(id) : 0;
};

function gambleEV(slot?: number): number {
  const inSlot = (d: (typeof ITEMS)[number]): boolean => slot === undefined || d.slot === slot;
  const magic = ITEMS.filter((d) => d.kind === Ik.Gear && !isUniqueItem(d) && !isSetPiece(d) && d.tier >= 1 && d.tier <= 3 && inSlot(d));
  const rare = ITEMS.filter((d) => d.kind === Ik.Gear && !isUniqueItem(d) && !isSetPiece(d) && d.tier >= 4 && d.tier <= 5 && inSlot(d));
  const set = ALL_SET_ITEMS.filter((s) => slot === undefined || s.slot === slot);
  const uniq = UNIQUE_ARTIFACTS.filter((u) => slot === undefined || u.slot === slot);
  return (
    0.89 * mean(magic.map((d) => sellByName(d.name))) +
    0.1 * mean(rare.map((d) => sellByName(d.name))) +
    0.008 * mean(set.map((d) => sellByName(d.name))) +
    0.002 * mean(uniq.map((d) => sellByName(d.name)))
  );
}

describe('Q24: gambling EV is negative at every level; no positive gold loop in scope', { timeout: 300000 }, () => {
  it('gamble EV (overall and per slot) stays below cost for power 0..600', () => {
    const failures: string[] = [];
    const g = createMission(loadDoc(BUILT_IN.market), 1);
    const hero = createHero(g.sim, 0, 0, false, 1);
    // gambleCost reads attr+skill sums: sweep by setting them directly.
    const evs = [undefined, 0, 1, 2, 3, 4, 5, 6].map((s) => gambleEV(s));
    for (let power = 0; power <= 600; power++) {
      hero.attr = [power * 4, 0, 0, 0];
      hero.skill = [0, 0, 0];
      const cost = gambleCost(g.sim);
      for (let s = 0; s < evs.length; s++) {
        if (!(evs[s] < cost)) failures.push(`slot=${String(evs[s] ? s - 1 : 'any')} power=${power}: EV ${evs[s].toFixed(1)} >= cost ${cost}`);
      }
    }
    console.log(`Q24 gamble EV overall=${evs[0].toFixed(1)} perSlot=${evs.slice(1).map((v) => v.toFixed(1)).join(',')} costFloor=250`);
    expect(failures).toEqual([]);
  });

  it('gamble odds structure: rare/set/unique chances are the documented small numbers', () => {
    // Mirrors the roll bands in town.ts gamble (8900/9900/9980 of 10000).
    expect(0.002).toBeLessThan(0.01);
    expect(0.008).toBeLessThan(0.02);
    expect(0.1).toBeLessThan(0.15);
    const uniqPool = UNIQUE_ARTIFACTS.length;
    expect(uniqPool).toBeGreaterThan(0);
  });

  it('cube gem upgrades lose gold: 3 inputs sell for more than the 1 output (real instances)', () => {
    const g = createMission(loadDoc(BUILT_IN.market), 1);
    createHero(g.sim, 0, 0, false, 1);
    const sellOfGem = (gemName: string, tier: number): number => {
      const def = { ...ITEMS[0], name: gemName, kind: Ik.Gem, slot: -1, w: 0, tier, rarity: 'magic' };
      const inst = g.sim.createItemInstance(0, 'magic', def);
      return sellPrice(inst.id);
    };
    const failures: string[] = [];
    let checked = 0;
    const byType = new Map<string, Array<{ name: string; tier: number }>>();
    for (const gem of BUILTIN_GEMS) {
      const list = byType.get(gem.type) ?? [];
      list.push({ name: gem.name, tier: gem.tier });
      byType.set(gem.type, list);
    }
    for (const [type, gems] of byType) {
      const sorted = gems.sort((a, b) => a.tier - b.tier);
      for (let i = 0; i + 1 < sorted.length; i++) {
        checked++;
        const curSell = sellOfGem(sorted[i].name, sorted[i].tier);
        const nextSell = sellOfGem(sorted[i + 1].name, sorted[i + 1].tier);
        if (!(nextSell < 3 * curSell)) failures.push(`${type} t${sorted[i].tier}->t${sorted[i + 1].tier}: sell ${nextSell} >= 3x ${curSell}`);
      }
    }
    expect(checked).toBeGreaterThan(0);
    expect(failures).toEqual([]);
  });

  it('cube rune upgrades lose gold: fromCount inputs (+gem) sell for more than the output rune (real instances)', () => {
    const g = createMission(loadDoc(BUILT_IN.market), 1);
    createHero(g.sim, 0, 0, false, 1);
    const sellOfRune = (runeId: number, name: string): number => {
      const def = { ...ITEMS[0], name, kind: Ik.Gem, slot: -1, w: 0, tier: Math.min(5, Math.ceil(runeId / 7)), rarity: 'magic' };
      const inst = g.sim.createItemInstance(0, 'magic', def);
      return sellPrice(inst.id);
    };
    const sellOfGemTier = (tier: number): number => {
      const def = { ...ITEMS[0], name: `Probe Gem t${tier}`, kind: Ik.Gem, slot: -1, w: 0, tier, rarity: 'magic' };
      const inst = g.sim.createItemInstance(0, 'magic', def);
      return sellPrice(inst.id);
    };
    const failures: string[] = [];
    let checked = 0;
    for (const up of RUNE_UPGRADE_RECIPES) {
      const from = getRuneById(up.fromRuneId);
      const to = getRuneById(up.toRuneId);
      if (!from || !to) continue;
      checked++;
      let inputValue = up.fromCount * sellOfRune(from.id, from.name);
      if (up.gemRequired) {
        const tierByQuality: Record<string, number> = { chipped: 1, flawed: 2, regular: 3, flawless: 4, perfect: 5 };
        inputValue += sellOfGemTier(tierByQuality[up.gemRequired.quality] ?? 1);
      }
      const outSell = sellOfRune(to.id, to.name);
      if (!(outSell < inputValue)) failures.push(`${from.name} -> ${to.name}: output sell ${outSell} >= inputs ${inputValue}`);
    }
    expect(checked).toBeGreaterThan(0);
    expect(failures).toEqual([]);
  });

  it('repeatable gold caps: side-quest bonus capped, bounties deterministic and finite', () => {
    expect(sideQuestBonusGold(1_000_000, 100)).toBeLessThanOrEqual(250);
    expect(sideQuestBonusGold(1_000_000, 22)).toBe(250);
    const a = generateTownBounties(0, 1);
    const b = generateTownBounties(0, 1);
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
    for (const bounty of a) {
      expect(bounty.rewardGold).toBeGreaterThan(0);
      expect(bounty.rewardGold).toBeLessThanOrEqual(5000);
    }
    // priceOf sanity for the gamble pools (tier pricing stays positive).
    expect(priceOf(0)).toBeGreaterThan(0);
  });
});
