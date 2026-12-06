import { describe, expect, it } from 'vitest';
import {
  chooseClassSkill,
  chooseGearUpgrade,
  itemScore,
  statAttrForClass,
  type EquippedEntry,
  type GearShelfEntry,
} from '../src/playtest/shopper';
import type { ItemDef } from '../src/sim/item-types';

/** A minimal gear definition; tests override only the fields they score. */
function gear(overrides: Partial<ItemDef> = {}): ItemDef {
  return {
    name: 'Test Blade',
    kind: 0,
    slot: 0,
    tier: 1,
    w: 10,
    cls: 1,
    need: 0,
    needv: 0,
    min: 1,
    max: 3,
    acc: 0,
    cover: 0,
    def: 0,
    abs: 0,
    res: [0, 0, 0, 0, 0],
    attr: [0, 0, 0, 0],
    hp: 0,
    mana: 0,
    pow: 0,
    heal: 0,
    restore: 0,
    grow: 0,
    spell: -1,
    ...overrides,
  };
}

const shelf = (overrides: Partial<GearShelfEntry> = {}): GearShelfEntry => ({
  slot: 0,
  id: 1,
  name: 'Test Blade',
  price: 100,
  kind: 'gear',
  eqSlot: 0,
  score: 20,
  ...overrides,
});

const worn = (overrides: Partial<EquippedEntry> = {}): EquippedEntry => ({
  slot: 0,
  id: 9,
  name: 'Worn Blade',
  score: 10,
  ...overrides,
});

describe('itemScore', () => {
  it('adds average damage, defence, absorption, resistances, hp and attributes', () => {
    const def = gear({
      min: 2,
      max: 6,
      def: 3,
      abs: 1,
      res: [5, 0, 0, 0, 0],
      hp: 20,
      attr: [1, 1, 0, 0],
    });
    // damage 4 + def/abs 4 + res 5 + hp 2 + attr 2
    expect(itemScore(def)).toBe(17);
  });

  it('scores a missing definition as zero', () => {
    expect(itemScore(undefined)).toBe(0);
    expect(itemScore(null)).toBe(0);
  });
});

describe('chooseGearUpgrade', () => {
  it('takes an 8% upgrade when the purse keeps the 150-gold reserve', () => {
    const pick = chooseGearUpgrade({ shop: [shelf()], equipped: [worn()], gold: 400 });
    expect(pick?.id).toBe(1);
    expect(pick?.eqSlot).toBe(0);
    expect(pick?.gain).toBeCloseTo(1);
  });

  it('refuses an upgrade smaller than 8%', () => {
    const pick = chooseGearUpgrade({
      shop: [shelf({ score: 10.5 })],
      equipped: [worn({ score: 10 })],
      gold: 400,
    });
    expect(pick).toBeNull();
  });

  it('refuses a purchase that leaves less than 150 gold', () => {
    const pick = chooseGearUpgrade({ shop: [shelf({ price: 300 })], equipped: [worn()], gold: 400 });
    expect(pick).toBeNull();
  });

  it('fills an empty slot, even with a cheap piece', () => {
    const pick = chooseGearUpgrade({ shop: [shelf({ eqSlot: 2, score: 4 })], equipped: [], gold: 400 });
    expect(pick?.eqSlot).toBe(2);
    expect(pick?.gain).toBe(Number.POSITIVE_INFINITY);
  });

  it('picks the largest absolute gain among affordable pieces', () => {
    const pick = chooseGearUpgrade({
      shop: [shelf({ slot: 0, eqSlot: 0, score: 20 }), shelf({ slot: 1, id: 2, eqSlot: 3, score: 40 })],
      equipped: [worn({ slot: 0 }), worn({ slot: 3, score: 30 })],
      gold: 400,
    });
    // slot 0 gains +10, slot 3 gains +10 too; the first stays on a tie.
    expect(pick?.id).toBe(1);
  });

  it('ignores potions and entries without an equipment slot', () => {
    const potion = shelf({ kind: 'heal', eqSlot: undefined, score: 0 });
    const odd = shelf({ kind: 'gear', eqSlot: undefined });
    expect(chooseGearUpgrade({ shop: [potion, odd], equipped: [worn()], gold: 400 })).toBeNull();
  });
});

describe('chooseClassSkill', () => {
  it('keeps investing in the highest rank already bought', () => {
    const pick = chooseClassSkill([
      { id: 'a', rank: 2, maxRank: 5, canRank: true, tier: 3 },
      { id: 'b', rank: 1, maxRank: 5, canRank: true, tier: 1 },
    ]);
    expect(pick?.id).toBe('a');
  });

  it('skips locked nodes and returns null when nothing can be ranked', () => {
    expect(chooseClassSkill([{ id: 'a', rank: 0, maxRank: 5, canRank: false }])).toBeNull();
  });
});

describe('statAttrForClass', () => {
  it('maps warrior, archer and casters to their main attribute', () => {
    expect(statAttrForClass(0)).toBe(0);
    expect(statAttrForClass(2)).toBe(1);
    expect(statAttrForClass(1)).toBe(2);
    expect(statAttrForClass(3)).toBe(2);
  });
});
