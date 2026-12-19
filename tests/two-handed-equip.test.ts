import { describe, expect, it } from 'vitest';
import type { GameMap } from '../src/map';
import { Kind } from '../src/sim/combat';
import { addItem, createHero, type HeroState } from '../src/sim/hero';
import { Cls, ITEMS, Slot, itemId, isTwoHandedRanged } from '../src/sim/items';
import { Sim, type Command } from '../src/sim/sim';

function field(w: number, h: number): GameMap {
  return { w, h, terrain: new Uint8Array(w * h), height: new Uint8Array(w * h), blocked: new Uint8Array(w * h), objects: [], light: new Uint8Array(w * h).fill(200) };
}

function world(): Sim {
  const sim = new Sim(field(40, 30), 3, [0], { kinds: [Kind.Hero], combat: true });
  sim.place(0, 5, 5);
  createHero(sim, 0, Cls.Warrior, false, 1);
  sim.hero!.attr[0] = 20; // Body: any shield
  sim.hero!.attr[1] = 20; // Agility: any bow
  return sim;
}

const cmd = (sim: Sim, c: Command): void => sim.step([c]);
const equip = (sim: Sim, name: string): void => cmd(sim, { type: 'hero', op: 'equip', item: itemId(name) });
const give = (sim: Sim, name: string): void => {
  expect(addItem(sim.hero!, itemId(name))).toBe(0);
};
const inPack = (h: HeroState, name: string): boolean => h.inv.some((s) => ITEMS[s.item].name === name);

describe('two-handed ranged weapons and shields', () => {
  it('recognizes authored ranged names which omit bow or arbalest', () => {
    const base = ITEMS[itemId('Recurve Bow')];
    for (const name of [
      'Bracken Wind-Reader', "Fen-Poacher's Yew", 'Gale-Rigging Composite', 'Sedge-Bank Recurve',
      "Tax-Collector's Recurve", 'Toll-Tower Prod', 'Willow-Creek String', 'Latched Poacher Prod',
      'Bridge-Watch Latchet', 'Salt-Bed Gastraphetes', 'Slag-Spring Repeater',
      'Zephyr-Bough of the Tempest', 'Turnkey of the North Gate',
    ]) expect(isTwoHandedRanged({ ...base, name })).toBe(true);
    expect(isTwoHandedRanged({ ...base, name: 'Unknown weapon', trueName: 'Toll-Tower Prod' })).toBe(true);
    expect(isTwoHandedRanged(ITEMS[itemId('Steel Sword')])).toBe(false);
  });
  it('equipping a bow sends the worn shield back to the pack', () => {
    const sim = world();
    give(sim, 'Wooden Buckler');
    equip(sim, 'Wooden Buckler');
    expect(sim.hero!.eq[Slot.Shield]).toBe(itemId('Wooden Buckler'));
    expect(sim.hero!.inv).toHaveLength(2); // starting potions only

    give(sim, 'Recurve Bow');
    equip(sim, 'Recurve Bow');

    expect(sim.hero!.eq[Slot.Weapon]).toBe(itemId('Recurve Bow'));
    expect(sim.hero!.eq[Slot.Shield]).toBe(-1);
    expect(inPack(sim.hero!, 'Wooden Buckler')).toBe(true);
  });

  it('equipping a shield sends a wielded bow back to the pack', () => {
    const sim = world();
    give(sim, 'Recurve Bow');
    equip(sim, 'Recurve Bow');
    expect(sim.hero!.eq[Slot.Weapon]).toBe(itemId('Recurve Bow'));
    expect(sim.hero!.eq[Slot.Shield]).toBe(-1);

    give(sim, 'Wooden Buckler');
    equip(sim, 'Wooden Buckler');

    expect(sim.hero!.eq[Slot.Shield]).toBe(itemId('Wooden Buckler'));
    expect(sim.hero!.eq[Slot.Weapon]).toBe(-1);
    expect(inPack(sim.hero!, 'Recurve Bow')).toBe(true);
  });

  it('leaves a one-handed weapon paired with a shield alone', () => {
    const sim = world();
    give(sim, 'Wooden Buckler');
    equip(sim, 'Wooden Buckler');
    give(sim, 'Steel Sword');
    equip(sim, 'Steel Sword');

    expect(sim.hero!.eq[Slot.Weapon]).toBe(itemId('Steel Sword'));
    expect(sim.hero!.eq[Slot.Shield]).toBe(itemId('Wooden Buckler'));
    expect(inPack(sim.hero!, 'Wooden Buckler')).toBe(false);
  });
});
