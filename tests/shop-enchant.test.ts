import { describe, expect, it } from 'vitest';
import { loadDoc } from '../src/mapdoc';
import { BUILT_IN, createMission } from '../src/mission';
import { DEFAULT_DAY_OFFSET } from '../src/sim/daynight';
import { M, MODN } from '../src/sim/combat';
import { createHero, recalc } from '../src/sim/hero';
import { DYNAMIC_ITEM_OFFSET, getItemDef } from '../src/sim/items';
import { FP, type Sim } from '../src/sim/sim';
import {
  Role,
  SHELF,
  itemRarity,
  priceOf,
  rollStock,
  type TownCommand,
} from '../src/sim/town';

function game(seed = 42, cls = 0, diff = 1) {
  const g = createMission(loadDoc(BUILT_IN.market), seed, { dayOffset: DEFAULT_DAY_OFFSET });
  createHero(g.sim, 0, cls, false, diff);
  return g;
}

const put = (sim: Sim, u: number, x: number, y: number): void => {
  sim.x[u] = sim.tx[u] = Math.round((x + 0.5) * FP);
  sim.y[u] = sim.ty[u] = Math.round((y + 0.5) * FP);
};

const at = (sim: Sim, role: number): void => {
  const [x, y] = sim.towns[0].door[role]!;
  put(sim, 0, x, y);
};

const cmd = (op: TownCommand['op'], v?: number, list?: number[]): TownCommand => ({
  type: 'town',
  op,
  town: 0,
  v,
  list,
});

/** First enchanted (dynamic instance) slot on the shelf that passes `want`, or -1. */
function findEnchanted(
  sim: Sim,
  want: (id: number, res: readonly number[]) => boolean = () => true,
): number {
  const shelf = sim.town.stock[0];
  for (let k = 0; k < SHELF; k++) {
    const id = shelf[k];
    if (id < DYNAMIC_ITEM_OFFSET) continue;
    const def = getItemDef(id);
    if (def && want(id, def.res)) return k;
  }
  return -1;
}

describe('vendors sell enchanted wares (resistances are buyable)', () => {
  it('offers at least one resisting item across 60 restocks on Normal', () => {
    const { sim } = game(101, 0, 1);
    let found = false;
    for (let r = 0; r < 60 && !found; r++) {
      rollStock(sim, 0);
      found = findEnchanted(sim, (_id, res) => res.some((v) => v > 0)) >= 0;
    }
    expect(found).toBe(true);
  });

  it('the bought resist reaches combat: sim.cb.mod[M.Res + k] > 0 after equipping', () => {
    const { sim } = game(202, 0, 1);
    at(sim, Role.Shop);
    sim.now(cmd('enter', Role.Shop));
    sim.hero!.inv = [];

    let slot = -1;
    for (let r = 0; r < 200 && slot < 0; r++) {
      rollStock(sim, 0);
      slot = findEnchanted(sim, (_id, res) => {
        const def = getItemDef(_id);
        // Keep it light enough for an empty pack, and make sure it resists something.
        return !!def && (def.w ?? 0) <= 8 && res.some((v) => v > 0);
      });
    }
    expect(slot).toBeGreaterThanOrEqual(0);

    const boughtId = sim.town.stock[0][slot];
    const def = getItemDef(boughtId)!;
    sim.cb.gold[0] = 1_000_000;
    sim.now(cmd('buy', undefined, [slot]));

    const hero = sim.hero!;
    expect(hero.inv.some((s) => s.item === boughtId)).toBe(true);

    hero.eq[def.slot] = boughtId;
    recalc(sim);
    const o = hero.id * MODN;
    for (let k = 0; k < 5; k++) {
      if (def.res[k] > 0) expect(sim.cb.mod[o + M.Res + k]).toBeGreaterThan(0);
    }
  });

  it('prices an enchanted base like its quality multiplier (1.8x magic, 3.5x rare)', () => {
    const { sim } = game(303, 0, 1);
    let id = -1;
    for (let r = 0; r < 120 && id < 0; r++) {
      rollStock(sim, 0);
      const k = findEnchanted(sim, (candidate) => {
        const inst = sim.instances.get(candidate);
        if (!inst) return false;
        const base = getItemDef(inst.baseId);
        return !!base && itemRarity(base) === 'normal';
      });
      if (k >= 0) id = sim.town.stock[0][k];
    }
    expect(id).toBeGreaterThanOrEqual(0);

    const inst = sim.instances.get(id)!;
    const def = getItemDef(id)!;
    const base = getItemDef(inst.baseId)!;
    const mult = def.rarity === 'rare' ? 3.5 : def.rarity === 'magic' ? 1.8 : 0;
    expect(mult).toBeGreaterThan(0);
    expect(base.tier).toBe(def.tier);

    const basePrice = priceOf(inst.baseId);
    expect(basePrice).toBe(30 * def.tier * def.tier);
    expect(priceOf(id)).toBe(Math.round(basePrice * mult));
  });

  it('does not leak item instances when the shelf is restocked 50 times', () => {
    const { sim } = game(404, 0, 1);
    for (let r = 0; r < 50; r++) rollStock(sim, 0);
    expect(sim.instances.size).toBeLessThanOrEqual(SHELF);
  });

  it('keeps an enchanted ware enchanted through snapshot and restore', () => {
    const { sim } = game(505, 0, 1);
    let id = -1;
    for (let r = 0; r < 60 && id < 0; r++) {
      rollStock(sim, 0);
      const k = findEnchanted(sim);
      if (k >= 0) id = sim.town.stock[0][k];
    }
    expect(id).toBeGreaterThanOrEqual(0);

    const before = getItemDef(id)!;
    expect(before.res.some((v) => v > 0) || before.rarity !== undefined).toBe(true);
    const snap = sim.snapshot();

    const { sim: restored } = game(505, 0, 1);
    restored.restore(snap);

    expect(restored.town.stock[0]).toContain(id);
    const after = getItemDef(id)!;
    expect(after.name).toBe(before.name);
    expect(after.rarity).toBe(before.rarity);
    expect([...after.res]).toEqual([...before.res]);
  });
});
