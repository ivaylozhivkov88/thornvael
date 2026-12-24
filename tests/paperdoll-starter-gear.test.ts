import './setup';
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { dollSet, dollSlotOf, lookFor } from '../src/doll';
import { loadDoc } from '../src/mapdoc';
import { BUILT_IN, createMission } from '../src/mission';
import { DEFAULT_DAY_OFFSET } from '../src/sim/daynight';
import { START_ARMOR, START_BOOTS, createHero, derive, weightOf } from '../src/sim/hero';
import { Ik, Slot, getItemDef, itemId, wearMaskForCls } from '../src/sim/items';

const ROLES = ['warrior', 'mage', 'archer', 'necromancer'] as const;
const BODIES = ROLES.flatMap((r) => [`${r}-m`, `${r}-f`]);
const TOWNART = 'public/townart';
const LAYERS = JSON.parse(readFileSync('src/doll-layers.json', 'utf8')) as Record<
  string,
  Record<string, { dir?: string; file: string; legCutFiles?: Record<string, string> }>
>;

const layerFiles = (body: string, key: string): string[] => {
  const l = LAYERS[body]?.[key];
  if (!l) return [];
  const dir = l.dir ?? 'doll';
  const files = [`${dir}/${l.file}`];
  for (const f of Object.values(l.legCutFiles ?? {})) files.push(`${dir}/${f}`);
  return files;
};

describe('starter gear paperdoll (fix A)', () => {
  it('uses tier 1 ordinary base gear wearable by every class', () => {
    for (const name of [START_ARMOR, START_BOOTS]) {
      const id = itemId(name);
      expect(id, name).toBeGreaterThanOrEqual(0);
      const def = getItemDef(id)!;
      expect(def).toBeDefined();
      expect(def.kind).toBe(Ik.Gear);
      expect(def.tier).toBe(1);
    }
    const armor = getItemDef(itemId(START_ARMOR))!;
    const boots = getItemDef(itemId(START_BOOTS))!;
    expect(armor.slot).toBe(Slot.Armor);
    expect(boots.slot).toBe(Slot.Boots);
    for (let cls = 0; cls < 4; cls++) {
      expect(armor.cls & wearMaskForCls(cls), `armor cls ${cls}`).not.toBe(0);
      expect(boots.cls & wearMaskForCls(cls), `boots cls ${cls}`).not.toBe(0);
    }
  });

  it('every class and sex starts with the tunic, boots and a weapon equipped, 0 gold, and no other slots', () => {
    const armor = getItemDef(itemId(START_ARMOR))!;
    const boots = getItemDef(itemId(START_BOOTS))!;
    for (let cls = 0; cls < 4; cls++) {
      for (const female of [false, true]) {
        const g = createMission(loadDoc(BUILT_IN.market), 42, { dayOffset: DEFAULT_DAY_OFFSET });
        const h = createHero(g.sim, 0, cls, female, 1);
        expect(g.sim.cb.gold[0]).toBe(0);
        expect(h.eq[Slot.Weapon]).toBeGreaterThanOrEqual(0);
        expect(h.eq[Slot.Armor]).toBe(itemId(START_ARMOR));
        expect(h.eq[Slot.Boots]).toBe(itemId(START_BOOTS));
        expect(h.eq).toHaveLength(7);
        for (const slot of [Slot.Shield, Slot.Helm, Slot.Ring, Slot.Amulet]) expect(h.eq[slot]).toBe(-1);
        expect(h.inv.map((s) => [getItemDef(s.item)!.name, s.n])).toEqual([
          ['Healing Draught', 3],
          ['Mana Draught', 3],
        ]);
        // recalc ran inside createHero: the starter tunic's absorption reaches the derived stats.
        expect(derive(h).pabs[1]).toBeGreaterThanOrEqual(armor.abs);
        expect(Number.isFinite(derive(h).hpMax)).toBe(true);
        expect(weightOf(h)).toBeGreaterThanOrEqual(armor.w + boots.w);
      }
    }
  });

  it('both starter items resolve to painted paperdoll layers whose files exist on all 8 bodies', () => {
    const armor = getItemDef(itemId(START_ARMOR))!;
    const boots = getItemDef(itemId(START_BOOTS))!;
    for (let cls = 0; cls < 4; cls++) {
      for (const female of [false, true]) {
        const body = `${ROLES[cls]}-${female ? 'f' : 'm'}`;
        const set = dollSet(cls, female);
        expect(set, body).not.toBeNull();
        const armorKey = lookFor(set!, Slot.Armor, armor.tier, armor.name);
        expect(armorKey, `${body} armor key`).toBe(`armor:${START_ARMOR}`);
        expect(dollSlotOf(armorKey!)).toBe('armor');
        const bootsKey = lookFor(set!, Slot.Boots, boots.tier, boots.name);
        expect(bootsKey, `${body} boots key`).toBe(`boots:${START_BOOTS}`);
        expect(dollSlotOf(bootsKey!)).toBe('boots');
        for (const key of [armorKey!, bootsKey!]) {
          const files = layerFiles(body, key);
          expect(files.length, `${body} ${key} layers table`).toBeGreaterThan(0);
          for (const rel of files) expect(existsSync(`${TOWNART}/${rel}`), `${body} ${key}: ${rel}`).toBe(true);
        }
      }
    }
    expect(BODIES).toHaveLength(8);
  });
});
