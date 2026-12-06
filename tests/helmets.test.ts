import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { helmetFormForItem, HELMET_FORMS } from '../src/sprites/helmets';
import { checkSheet, frameName } from '../src/sprites/contract';
import { ITEMS, itemId } from '../src/sim/items';
import { Slot, type ItemDef } from '../src/sim/item-types';

const BASE: ItemDef = {
  name: 'test', kind: 0, slot: Slot.Helm, tier: 1, w: 1, cls: 1, need: 0, needv: 0,
  min: 0, max: 0, acc: 0, cover: 0, def: 0, abs: 0, res: [0, 0, 0, 0, 0],
  attr: [0, 0, 0, 0], hp: 0, mana: 0, pow: 0, heal: 0, restore: 0, grow: 0, spell: -1,
};

const helm = (name: string, over: Partial<ItemDef> = {}): ItemDef => ({ ...BASE, name, ...over });

describe('helmetFormForItem', () => {
  it('draws no layer without a helm', () => {
    expect(helmetFormForItem(undefined)).toBeNull();
    expect(helmetFormForItem(null)).toBeNull();
    expect(helmetFormForItem(helm('Iron Helm', { slot: Slot.Armor }))).toBeNull();
    expect(helmetFormForItem(helm('Sword', { slot: Slot.Weapon }))).toBeNull();
  });

  it('maps light helms to the kettle silhouette', () => {
    expect(helmetFormForItem(helm('Leather Cap'))).toBe('kettle');
    expect(helmetFormForItem(helm('Skull Cap'))).toBe('kettle');
    expect(helmetFormForItem(helm('Linen Hood'))).toBe('kettle');
  });

  it('maps metal helms to the great helm', () => {
    expect(helmetFormForItem(helm('Iron Helm'))).toBe('great');
    expect(helmetFormForItem(helm('Great Helm'))).toBe('great');
    expect(helmetFormForItem(helm('Chain Coif'))).toBe('great');
    expect(helmetFormForItem(helm('Bascinet'))).toBe('great');
  });

  it('maps high tier, set and unique helms to the horned silhouette', () => {
    expect(helmetFormForItem(helm('Enchanted Tiara', { tier: 4 }))).toBe('horned');
    expect(helmetFormForItem(helm('Arcane Diadem', { tier: 5 }))).toBe('horned');
    expect(helmetFormForItem(helm('Iron Helm', { rarity: 'unique' }))).toBe('horned');
    expect(helmetFormForItem(helm('Leather Cap', { set: 'Wanderer' }))).toBe('horned');
  });

  it('keeps rarity text from other cases on the base silhouette', () => {
    expect(helmetFormForItem(helm('Iron Helm', { rarity: 'magic', tier: 2 }))).toBe('great');
    expect(helmetFormForItem(helm('Leather Cap', { rarity: 'rare' }))).toBe('kettle');
  });

  it('agrees with the shipped base helm items', () => {
    expect(helmetFormForItem(ITEMS[itemId('Leather Cap')])).toBe('kettle');
    expect(helmetFormForItem(ITEMS[itemId('Scholar Hat')])).toBe('kettle');
    expect(helmetFormForItem(ITEMS[itemId('Iron Helm')])).toBe('great');
    expect(helmetFormForItem(ITEMS[itemId('Steel Basinet')])).toBe('great');
    expect(helmetFormForItem(ITEMS[itemId('Steel Helm')])).toBe('horned');
    expect(helmetFormForItem(ITEMS[itemId('Archmage Diadem')])).toBe('horned');
    expect(helmetFormForItem(ITEMS[itemId('Rusty Sword')])).toBeNull();
  });
});

describe('shipped helmet atlases', () => {
  const CLIPS = { stand: 4, walk: 8, attack: 4, cast: 4, hurt: 2, die: 4 };

  it('every form is a contract-valid 16-direction sheet with body-cell offsets', () => {
    for (const form of HELMET_FORMS) {
      const unit = `helmet-${form}`;
      const sheet = JSON.parse(readFileSync(`public/sprites/helmets/${unit}.json`, 'utf8'));
      expect(checkSheet(sheet), unit).toEqual([]);
      const t = sheet.meta.thornvael;
      expect(t.unit).toBe(unit);
      expect(t.directions).toBe(16);
      expect(t.heroCell).toBe(96);
      const [cw, ch] = t.cell;
      expect(cw).toBeLessThanOrEqual(48);
      expect(ch).toBeLessThanOrEqual(48);
      expect(sheet.meta.size.w).toBeLessThanOrEqual(2048);
      expect(sheet.meta.size.h).toBeLessThanOrEqual(2048);
      for (const [clip, count] of Object.entries(CLIPS)) {
        expect(t.anims[clip], `${unit} ${clip}`).toBe(count);
        expect(sheet.animations[clip]).toHaveLength(16 * count);
        for (let d = 0; d < 16; d++) {
          for (let n = 0; n < count; n++) {
            const key = frameName(unit, clip, d, n);
            expect(sheet.frames[key], key).toBeTruthy();
            const [x, y] = t.offsets[key];
            expect(Number.isSafeInteger(x) && Number.isSafeInteger(y), key).toBe(true);
            expect(x >= 0 && y >= 0 && x + cw <= 96 && y + ch <= 96, key).toBe(true);
          }
        }
      }
      expect(Object.keys(t.offsets)).toHaveLength(16 * 26);
    }
  });
});
