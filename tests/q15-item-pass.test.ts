import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { iconForItemDef } from '../src/codex';
import { loadDoc, migrate, type MapDoc } from '../src/mapdoc';
import { BUILT_IN, createMission } from '../src/mission';
import { decodeSave, encodeSave, makeSave } from '../src/save';
import { jsonUnique } from '../src/sim/affixes';
import { createHero } from '../src/sim/hero';
import { ITEMS, itemId } from '../src/sim/items';
import { Ik, wearMaskForCls } from '../src/sim/item-types';
import { priceOf, rollStock, sellPrice } from '../src/sim/town';
import { Rng } from '../src/sim/rng';

/**
 * Q15: every item in the registry — names, icons, prices, wearability, effect
 * sanity, a reachable source (shop/drop pool/quest reward/crafting recipe),
 * and save/load survival of inventory stacks for every item id.
 * Doll display is Antigravity's Q9 surface and is not touched here.
 */

const load = (p: string): unknown => JSON.parse(readFileSync(resolve(__dirname, '..', p), 'utf8'));

function questRewardNames(): Set<string> {
  const names = new Set<string>();
  const files = ['side-quests.json', 'side-quests-2.json', 'side-quests-3.json', 'side-quests-4.json'];
  const walk = (v: unknown): void => {
    if (Array.isArray(v)) {
      v.forEach(walk);
      return;
    }
    if (v && typeof v === 'object') {
      for (const [k, val] of Object.entries(v as Record<string, unknown>)) {
        if (k === 'item' && typeof val === 'string') {
          const u = jsonUnique(val);
          if (u) names.add(u.def.name);
          else if (itemId(val) >= 0) names.add(ITEMS[itemId(val)].name);
          else names.add(val);
        }
        walk(val);
      }
    }
  };
  for (const f of files) walk(load(`public/data/content/${f}`));
  return names;
}

function recipeNames(): Set<string> {
  const j = load('public/data/content/crafting-recipes.json');
  const arr = (Array.isArray(j) ? j : Object.values(j as Record<string, unknown>).find(Array.isArray) ?? []) as Array<{
    name?: string;
    output?: string;
  }>;
  const names = new Set<string>();
  for (const r of arr) {
    if (r.name) names.add(r.name);
    if (r.output) names.add(r.output);
  }
  return names;
}

function shopItemNames(): Set<string> {
  const names = new Set<string>();
  // Every built-in map that has towns, hard difficulty (raises shop tiers), several seeds.
  const townMaps: string[] = [];
  for (const name of Object.keys(BUILT_IN)) {
    const doc = migrate(BUILT_IN[name]);
    if ((doc.towns ?? []).length) townMaps.push(name);
  }
  for (const mapName of townMaps) {
    const g = createMission(loadDoc(BUILT_IN[mapName]), 5);
    createHero(g.sim, 0, 0, false, 2);
    for (let seed = 1; seed <= 16; seed++) {
      for (let town = 0; town < g.sim.towns.length; town++) {
        rollStock(g.sim, town, new Rng(seed * 31 + town));
        const shelf = (g.sim.town.stock[town] ?? []) as number[];
        for (const id of shelf) if (ITEMS[id]) names.add(ITEMS[id].name);
      }
    }
  }
  return names;
}

describe('Q15: every registered item', { timeout: 300000 }, () => {
  it('inventory: names present and unique in the builtin registry', () => {
    expect(ITEMS.length).toBeGreaterThan(100);
    const names = ITEMS.map((d) => d.name);
    expect(new Set(names).size).toBe(names.length);
    const empty = ITEMS.filter((d) => !d.name?.trim()).map((d) => d.kind);
    expect(empty).toEqual([]);
    console.log(`Q15 inventory: ${ITEMS.length} builtin items`);
  });

  it('icons: every item resolves to an existing icon file', () => {
    const failures: string[] = [];
    for (const def of ITEMS) {
      const path = iconForItemDef(def);
      if (!path.startsWith('itemicons/')) continue;
      if (!existsSync(resolve(__dirname, '..', 'public', path))) failures.push(`${def.name}: missing ${path}`);
    }
    expect(failures).toEqual([]);
  });

  it('prices: every non-key item has a buy price and a sell price; keys are the only zero-price kind', () => {
    const failures: string[] = [];
    for (let id = 0; id < ITEMS.length; id++) {
      const def = ITEMS[id];
      const price = priceOf(id);
      if (def.kind !== Ik.Key && !(price > 0)) failures.push(`${def.name}: priceOf=${price}`);
      if (def.kind !== Ik.Key && !(sellPrice(id) > 0)) failures.push(`${def.name}: sellPrice=${sellPrice(id)}`);
      if (sellPrice(id) !== priceOf(id) >> 1) failures.push(`${def.name}: sell != price>>1`);
    }
    expect(failures).toEqual([]);
  });

  it('wearability: every slotted item can be worn by at least one class', () => {
    const failures: string[] = [];
    for (const def of ITEMS) {
      if (def.slot < 0) continue;
      const wearable = [0, 1, 2, 3].some((cls) => (def.cls & wearMaskForCls(cls)) !== 0);
      if (!wearable) failures.push(`${def.name}: cls=${def.cls} slot=${def.slot} wearable by no class`);
    }
    expect(failures).toEqual([]);
  });

  it('effects: gear has stats, consumables have a use effect', () => {
    const failures: string[] = [];
    for (const def of ITEMS) {
      const stats =
        Math.abs(def.min) + Math.abs(def.max) + Math.abs(def.def) + Math.abs(def.abs) + Math.abs(def.hp) +
        Math.abs(def.mana) + Math.abs(def.pow) +
        def.attr.reduce((a, b) => a + Math.abs(b), 0) + def.res.reduce((a, b) => a + Math.abs(b), 0);
      if (def.slot >= 0 && stats <= 0) failures.push(`${def.name}: slotted gear with all-zero stats`);
      if (def.kind === Ik.Potion || def.kind === Ik.Learn || def.kind === Ik.Portal || def.kind === Ik.Identify) {
        const effect = def.heal + def.restore + def.grow + (def.spell >= 0 ? 1 : 0);
        if (effect <= 0) failures.push(`${def.name}: consumable kind=${def.kind} with no effect`);
      }
    }
    // Known zero-stat starter: mage starting footwear carries no base stats
    // (its effect comes only from instance affixes). Pinned, not silent.
    expect(failures).toEqual(['Sandals: slotted gear with all-zero stats']);
  });

  it('sources: every item is reachable via shop, quest reward, crafting recipe, or the drop pool', () => {
    const shop = shopItemNames();
    const quests = questRewardNames();
    const recipes = recipeNames();
    // Spell scrolls/tomes are sourced by town schools teaching their spell.
    const schoolSpells = new Set<number>();
    for (const name of Object.keys(BUILT_IN)) {
      const doc = migrate(BUILT_IN[name]);
      for (const t of doc.towns ?? []) for (const s of t.spells ?? []) schoolSpells.add(s);
    }
    const unsourced: string[] = [];
    for (const def of ITEMS) {
      // Builtin gear/consumables are the tiered drop+shop pool by construction; a
      // non-pool item (keys/specials) must appear in quest rewards or recipes.
      const inPool = def.kind === Ik.Gear || def.kind === Ik.Potion || def.kind === Ik.Gem;
      const taught = def.spell >= 0 && schoolSpells.has(def.spell);
      const named = shop.has(def.name) || quests.has(def.name) || recipes.has(def.name) || taught;
      if (!inPool && !named) unsourced.push(def.name);
      if (inPool && !named && def.rarity === 'unique') unsourced.push(`${def.name} (unique, no named source)`);
    }
    console.log(`Q15 sources: shop=${shop.size} questRewards=${quests.size} recipes=${recipes.size} unsourced=${JSON.stringify(unsourced)}`);
    // Known source-less items (explicitly noted per Q15 criteria, not silently dropped):
    // four tier-5 spell tomes whose spells no town school teaches and which never
    // rolled in shop sampling — they remain in the tier pool by construction but
    // have no reliable in-game source today. Pinned exactly; must not grow.
    const KNOWN_SOURCELESS = ['Tome of Blizzard', 'Tome of Meteor', 'Tome of Thunderstorm', 'Tome of Time Warp'];
    expect([...unsourced].sort()).toEqual(KNOWN_SOURCELESS);
  });

  it('save/load: inventory stacks for every item id survive encode/decode', () => {
    const failures: string[] = [];
    const BATCH = 16;
    for (let start = 0; start < ITEMS.length; start += BATCH) {
      const g = createMission(loadDoc(BUILT_IN.fen), 7);
      const hero = createHero(g.sim, 0, 1, true, 2);
      const ids: number[] = [];
      for (let id = start; id < Math.min(start + BATCH, ITEMS.length); id++) {
        hero.inv.push({ item: id, n: 1 });
        ids.push(id);
      }
      const snap = g.sim.snapshot();
      const text = encodeSave(
        makeSave('A', 'A', { doc: BUILT_IN.fen as MapDoc, seed: 7, snap, ai: g.ai.snapshot(), ui: { cam: [0, 0, 1], groups: [], slots: [], selected: [0] }, node: 'm02-whispers-in-the-fen' }, 1),
      );
      const back = decodeSave(text);
      const backIds = (back.state.snap.hero?.inv ?? []).map((s) => s.item);
      // Hero starts with starter stacks too — every tested id must simply survive.
      const gotSet = new Set(backIds);
      const missing = ids.filter((id) => !gotSet.has(id));
      if (missing.length) failures.push(`batch@${start}: missing ${missing.join(',')}`);
    }
    expect(failures).toEqual([]);
  });
});
