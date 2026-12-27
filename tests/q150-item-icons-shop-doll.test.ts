import './setup';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { getGrailCatalog, hasOwnItemIcon, iconForItemDef } from '../src/codex';
import badItemIcons from '../src/data/bad-itemicons.json';
import iconAliases from '../src/data/item-icon-aliases.json' with { type: 'json' };
import { dollSet, lookFor, weaponKind } from '../src/doll';
import { loadDoc } from '../src/mapdoc';
import { BUILT_IN, createMission } from '../src/mission';
import { DEFAULT_DAY_OFFSET } from '../src/sim/daynight';
import { createHero } from '../src/sim/hero';
import { itemClassAllowed, wearMaskForCls } from '../src/sim/item-types';
import { getItemDef, itemId, ITEMS, rollLoot, Slot, type ItemDef } from '../src/sim/items';
import { FP, type Sim } from '../src/sim/sim';
import { Role, rollStock, type TownCommand } from '../src/sim/town';

const ROOT = resolve(__dirname, '..');
const BAD = new Set<string>(badItemIcons);
const SLUGS = ['Weapon', 'Shield', 'Helm', 'Armor', 'Boots', 'Ring', 'Amulet'];

function game(cls = 0, diff = 1, seed = 42) {
  const g = createMission(loadDoc(BUILT_IN.market), seed, { dayOffset: DEFAULT_DAY_OFFSET });
  createHero(g.sim, 0, cls, false, diff);
  return g;
}

function enter(sim: Sim, role: number): void {
  const [x, y] = sim.towns[0].door[role]!;
  sim.x[0] = sim.tx[0] = Math.round((x + 0.5) * FP);
  sim.y[0] = sim.ty[0] = Math.round((y + 0.5) * FP);
  sim.now({ type: 'town', op: 'enter', town: 0, v: role } as TownCommand);
}

function iconOf(name: string): string {
  const id = itemId(name);
  expect(id, `${name} should exist in the registry`).toBeGreaterThanOrEqual(0);
  return iconForItemDef(getItemDef(id)!);
}

describe('Q150: item <-> icon audit guards', () => {
  it('every item icon (gear and non-gear) resolves to an existing, approved (non-BAD) public PNG', () => {
    const missing: string[] = [];
    const badRefs: string[] = [];
    const oldPlaceholders: string[] = [];
    for (const def of ITEMS as readonly ItemDef[]) {
      const path = iconForItemDef(def);
      expect(path, def.name).toMatch(/^itemicons\/[a-z0-9-]+\.png$/);
      if (!existsSync(resolve(ROOT, 'public', path))) missing.push(`${def.name} -> ${path}`);
      const m = /^itemicons\/(.+)\.png$/.exec(path);
      if (m && BAD.has(m[1]!)) badRefs.push(`${def.name} -> ${path}`);
      // Old scroll/tome placeholders are only rejected when they are not a dedicated approved own icon;
      // the 2026-12-19 Gemini sheets replaced all 50 with own art.
      if (/^itemicons\/(scroll-of-|tome-of-)/.test(path) && !hasOwnItemIcon(def.name)) oldPlaceholders.push(`${def.name} -> ${path}`);
      // Non-gear uses its dedicated approved icon when present, otherwise the approved shared fallback.
      if (def.kind !== 0 && !hasOwnItemIcon(def.name)) expect(path, def.name).toBe('itemicons/sh-material.png');
    }
    expect(missing).toEqual([]);
    expect(badRefs).toEqual([]);
    expect(oldPlaceholders).toEqual([]);
    // Every alias in the shared table points at an existing, approved file.
    const aliases = iconAliases as { aliases: Record<string, string>; nonGearFallback: string };
    for (const [name, slug] of Object.entries(aliases.aliases)) {
      expect(BAD.has(slug), `${name} -> ${slug}`).toBe(false);
      expect(existsSync(resolve(ROOT, 'public/itemicons', `${slug}.png`)), `${name} -> ${slug}.png`).toBe(true);
    }
    expect(BAD.has(aliases.nonGearFallback)).toBe(false);
    expect(existsSync(resolve(ROOT, 'public/itemicons', `${aliases.nonGearFallback}.png`))).toBe(true);
  });

  it('does not show code-drawn SVG for item icons (pixel-icon markup is img only)', async () => {
    const src = await import('node:fs').then((fs) => fs.readFileSync(resolve(ROOT, 'src/townicons.ts'), 'utf8'));
    const fn = src.slice(src.indexOf('export function itemIconEl'));
    expect(fn.slice(fn.indexOf('const base ='))).not.toContain('itemIcon(');
    expect(fn).toContain("createElement('img')");
    expect(fn).toContain('NON_GEAR_ICON_FALLBACK');
  });

  it('fixes the obvious base gear icon mismatches (sword, axe, mace, mail, robe, shield, hat)', () => {
    const expected: Record<string, string[]> = {
      'Rusty Sword': ['itemicons/tvitem-border-picket-broadsword.png'],
      'Iron Sword': ['itemicons/tvitem-border-picket-broadsword.png'],
      'Steel Sword': ['itemicons/tvitem-border-picket-broadsword.png'],
      'Knight Sword': ['itemicons/tvitem-border-picket-broadsword.png'],
      'Thorn Blade': ['itemicons/tvitem-border-picket-broadsword.png'],
      'Woodcutter Handaxe': ['itemicons/tvitem-redmarsh-reavers-cleaver.png'],
      'Bearded Battleaxe': ['itemicons/tvitem-redmarsh-reavers-cleaver.png'],
      'Tempered War Axe': ['itemicons/tvitem-redmarsh-reavers-cleaver.png'],
      'Crescent Broadaxe': ['itemicons/tvitem-redmarsh-reavers-cleaver.png'],
      'Berserker Decapitator': ['itemicons/tvitem-redmarsh-reavers-cleaver.png'],
      'Spiked Cudgel': ['itemicons/harbor-boom-morningstar.png'],
      'Flanged Mace': ['itemicons/basalt-splitter-maul.png'],
      'Heavy Morningstar': ['itemicons/harbor-boom-morningstar.png'],
      'Steel Warhammer': ['itemicons/tvitem-crown-forged-greatmaul.png'],
      'Adamantium Needle': ['itemicons/tvitem-canva-dirk.png'],
      'Two-Handed Claymore': ['itemicons/tvitem-foundry-quenched-flamberge.png'],
      'Bastard Greatsword': ['itemicons/tvitem-foundry-quenched-flamberge.png'],
      Flamberge: ['itemicons/tvitem-foundry-quenched-flamberge.png'],
      'Executioner Blade': ['itemicons/tvitem-foundry-quenched-flamberge.png'],
      'Dreadnought Zweihander': ['itemicons/tvitem-foundry-quenched-flamberge.png'],
      // CB7: Chain Mail / Interlocking Ring Mail icons are cut from their doll armor layers.
      'Chain Mail': ['itemicons/chain-mail.png'],
      'Interlocking Ring Mail': ['itemicons/interlocking-ring-mail.png'],
      'Cloth Robe': ['itemicons/robe-apprentice.png'],
      'Weaver Robe': ['itemicons/robe-water-mage.png'],
      'Mage Robe': ['itemicons/robe-fire-mage.png'],
      'Star Robe': ['itemicons/robe-astral-master.png'],
      'Mystic Velvet Mantle': ['itemicons/robe-air-archmage.png'],
      'Steel Basinet': ['itemicons/tvitem-crown-forged-great-helm.png'],
      'Dread Crest Helm': ['itemicons/tvitem-alder-vanguards-sallet.png', 'itemicons/tvitem-crown-forged-great-helm.png'],
      'Leather Cap': ['itemicons/thorn-thicket-cap.png'],
      'Wizard Hat': ['itemicons/hedge-tutors-hat.png'],
      'Wooden Buckler': ['itemicons/shield-round-wood.png'],
      'Iron Shield': ['itemicons/shield-round-bronze.png'],
      'Knight Shield': ['itemicons/shield-heater-knight.png'],
      'Tower Shield': ['itemicons/shield-tower-pavise.png'],
      'Steel Kite Shield': ['itemicons/shield-kite-guard.png'],
      'Mithril Gale Buckler': ['itemicons/shield-buckler-iron.png'],
      Sandals: ['itemicons/shoes-peasant.png'],
      'Leather Boots': ['itemicons/boots-leather.png'],
      'Iron Boots': ['itemicons/boots-metal.png'],
      'Swift Boots': ['itemicons/boots-ranger.png'],
      'Steel Greaves': ['itemicons/boots-plate-gold.png'],
      'Scholar Slippers': ['itemicons/shoes-mage.png'],
      'Astral Walkers': ['itemicons/tvitem-threshold-astral-walkers.png'],
      'Novice Glass Focus': ['itemicons/orb.png'],
      'Chiseled Quartz Focus': ['itemicons/orb.png'],
      'Astral Sphere': ['itemicons/orb.png'],
      'Eye of the Cosmos': ['itemicons/orb.png'],
      'Radiant Spell-Mirror': ['itemicons/mirror-of-the-astral-veil.png'],
    };
    for (const [name, allowed] of Object.entries(expected)) {
      expect(allowed, `${name}: ${iconOf(name)}`).toContain(iconOf(name));
    }
    // A cudgel must never resolve to the staff/quarterstaff pool again (the old /pike/ bug) or a maul.
    expect(iconOf('Spiked Cudgel')).not.toMatch(/staff|spear|sh-|greatmaul/);
    // Leather Cap must show a leather cap, not the pointed arcane hat.
    expect(iconOf('Leather Cap')).not.toBe('itemicons/sh-hat.png');
    // Amulets must not borrow the Ember-Weaver focus weapon painting.
    for (const name of ['Ember Charm', 'Stone Charm', 'Life Charm']) {
      expect(iconOf(name), name).not.toBe('itemicons/tvitem-ember-weavers-focus.png');
    }
  });

  it('resolves affixed bows (Glowing Ash Shortbow, Longbow, Warbow, etc.) to bow icons rather than swords', () => {
    const baseBow = getItemDef(itemId('Ash Shortbow'))!;
    expect(baseBow).toBeDefined();
    for (const affixedName of [
      'Glowing Ash Shortbow',
      'Fiery Fen-Reed Longbow',
      'Breezy Ash-Spire Warbow',
      'Glimmering Alder-Limb Flatbow',
      'Keen Cliff-Gale Selfbow',
      'Cruel Windpiercer Greatbow',
    ]) {
      const icon = iconForItemDef({ ...baseBow, name: affixedName });
      expect(icon, affixedName).toMatch(/^itemicons\/(bow-|tvitem-waxed-fen-yew-bow|sh-bow)/);
      expect(icon, affixedName).not.toMatch(/sword|broadsword|claymore|flamberge/);
    }
  });

  it('wires the missing-art uniques to their base item type instead of a ring/amulet', () => {
    const catalog = getGrailCatalog();
    const byName = new Map(catalog.map((e) => [e.name, e.icon]));
    expect(byName.get("Warden's Seal-Wand")).toBe(iconOf('Astral Archon Wand'));
    expect(byName.get("Warden's Seal-Wand")).toMatch(/wand|focus/);
    expect(byName.get('Ruptured Spire Lens')).toBe('itemicons/orb.png');
    for (const entry of catalog) {
      if (!entry.icon) {
        expect(entry.tome, entry.key).toBe('armory');
        continue;
      }
      expect(existsSync(resolve(ROOT, 'public', entry.icon)), `${entry.key} ${entry.icon}`).toBe(true);
      const m = /^itemicons\/(.+)\.png$/.exec(entry.icon);
      if (m) expect(BAD.has(m[1]!), `${entry.key} -> ${entry.icon}`).toBe(false);
    }
  });
});

describe('Q150: class-restricted gear never appears in another class shop, pack, loot or gamble', () => {
  const CLASS_NAMES = ['warrior', 'mage', 'archer', 'necromancer'] as const;

  it('shop shelves only offer gear the hero class can wear, for every class and tier band', () => {
    for (let cls = 0; cls < 4; cls++) {
      for (const diff of [0, 1, 2]) {
        const { sim } = game(cls, diff, 100 + cls * 10 + diff);
        for (let r = 0; r < 40; r++) {
          rollStock(sim, 0);
          for (const id of sim.town.stock[0]) {
            if (id < 0) continue;
            const d = getItemDef(id)!;
            expect(itemClassAllowed(d, cls), `${CLASS_NAMES[cls]} shop offered ${d.name} (cls mask ${d.cls})`).toBe(true);
          }
        }
      }
    }
  });

  it('warrior never sees Cloth Robe / mage robes in shop stock; mage never sees warrior-only gear', () => {
    const { sim: warrior } = game(0, 2, 7);
    const wizardRobeIds = new Set(['Cloth Robe', 'Mage Robe', 'Star Robe', 'Weaver Robe', 'Mystic Velvet Mantle'].map(itemId));
    for (let r = 0; r < 120; r++) {
      rollStock(warrior, 0);
      for (const id of warrior.town.stock[0]) {
        if (id < 0) continue;
        expect(wizardRobeIds.has(id), `warrior shelf had ${getItemDef(id)?.name}`).toBe(false);
      }
    }
    const { sim: mage } = game(1, 2, 7);
    const ironSword = itemId('Iron Sword');
    for (let r = 0; r < 120; r++) {
      rollStock(mage, 0);
      expect(mage.town.stock[0]).not.toContain(ironSword);
    }
  });

  it('a foreign-class item forced onto the shelf cannot be bought', () => {
    const { sim } = game(0, 1, 11); // Warrior
    const robe = itemId('Cloth Robe');
    expect(robe).toBeGreaterThanOrEqual(0);
    enter(sim, Role.Shop);
    // Force a stale/foreign offer (e.g. a pre-Q150 save) into slot 3.
    sim.town.stock[0][3] = robe;
    sim.hero!.inv = [];
    sim.cb.gold[0] = 100_000;
    const gold0 = sim.cb.gold[0];
    sim.now({ type: 'town', op: 'buy', town: 0, list: [3] } as TownCommand);
    expect(sim.cb.gold[0]).toBe(gold0);
    expect(sim.hero!.inv.some((s) => s.item === robe)).toBe(false);
    // Native class can still buy it when it is legitimately offered.
    const m = game(1, 1, 11); // Mage
    enter(m.sim, Role.Shop);
    m.sim.town.stock[0][3] = robe;
    m.sim.hero!.inv = [];
    m.sim.cb.gold[0] = 100_000;
    m.sim.now({ type: 'town', op: 'buy', town: 0, list: [3] } as TownCommand);
    expect(m.sim.hero!.inv.some((s) => s.item === robe)).toBe(true);
  });

  it('starter equipment is class-appropriate for all four classes', () => {
    for (let cls = 0; cls < 4; cls++) {
      const { sim } = game(cls, 1);
      const h = sim.hero!;
      const weapon = getItemDef(h.eq[Slot.Weapon])!;
      expect(itemClassAllowed(weapon, cls), `${CLASS_NAMES[cls]} starter ${weapon.name}`).toBe(true);
      for (const st of h.inv) {
        const d = getItemDef(st.item)!;
        expect(itemClassAllowed(d, cls), `${CLASS_NAMES[cls]} starter inv ${d.name}`).toBe(true);
      }
    }
  });

  it('loot rolls filtered by class never drop another class restricted gear', () => {
    for (let cls = 0; cls < 4; cls++) {
      const mask = wearMaskForCls(cls);
      let checked = 0;
      for (let seed = 1; seed <= 40; seed++) {
        let rngState = seed * 7919 + cls;
        const next = (n: number) => {
          rngState = (Math.imul(rngState, 1664525) + 1013904223) >>> 0;
          return rngState % n;
        };
        for (let n = 0; n < 100; n++) {
          const id = rollLoot(next, 1, 5, mask);
          const d = ITEMS[id];
          if (d && d.kind === 0) {
            expect(d.cls & mask, `${CLASS_NAMES[cls]} drop ${d.name}`).not.toBe(0);
            checked++;
          }
        }
      }
      expect(checked).toBeGreaterThan(500);
    }
  });

  it('mystery gamble gives the hero only class-wearable gear', () => {
    const { sim } = game(0, 1, 19); // Warrior
    sim.hero!.inv = [];
    sim.cb.gold[0] = 10_000_000;
    enter(sim, Role.Shop);
    for (let n = 0; n < 60; n++) {
      sim.hero!.inv = [];
      sim.now({ type: 'town', op: 'gamble', town: 0 } as TownCommand);
      for (const st of sim.hero!.inv) {
        const d = getItemDef(st.item)!;
        expect(itemClassAllowed(d, 0), `warrior gamble gave ${d.name}`).toBe(true);
      }
    }
  });
});

describe('Q150: doll layer mapping matches the equipped item type', () => {
  const ALL_SETS = [
    [0, false, 'warrior-m'],
    [0, true, 'warrior-f'],
    [1, false, 'mage-m'],
    [1, true, 'mage-f'],
    [2, false, 'archer-m'],
    [2, true, 'archer-f'],
    [3, false, 'necromancer-m'],
    [3, true, 'necromancer-f'],
  ] as const;

  it('every equippable base item resolves to an existing layer file of the right slot on every figure', () => {
    const problems: string[] = [];
    for (const def of ITEMS as readonly ItemDef[]) {
      if (def.kind !== 0 || def.slot < 0 || def.slot > 4) continue;
      for (const [cls, female, label] of ALL_SETS) {
        const set = dollSet(cls, female)!;
        const key = lookFor(set, def.slot, def.tier, def.name);
        if (!key) {
          problems.push(`${label} ${SLUGS[def.slot]} ${def.name}: no layer key`);
          continue;
        }
        const layer = set.layers[key];
        if (!layer) {
          problems.push(`${label} ${def.name}: key ${key} has no layer`);
          continue;
        }
        const pref = key.split(':')[0]!;
        const slotBase = def.slot === Slot.Shield ? /^(shield|offhand-mage)/ : new RegExp(`^${['weapon', 'shield', 'helm', 'armor', 'boots'][def.slot]}`);
        if (!slotBase.test(pref)) problems.push(`${label} ${def.name}: slot ${SLUGS[def.slot]} mapped to ${key}`);
        const file = resolve(ROOT, 'public', 'townart', layer.dir ?? 'doll', layer.file);
        if (!existsSync(file)) problems.push(`${label} ${def.name}: missing file ${layer.dir ?? 'doll'}/${layer.file}`);
      }
    }
    expect(problems).toEqual([]);
  });

  it('maps class-specific headgear and robes to the matching painted layer, not the generic plate sallet', () => {
    const mage = dollSet(1, false)!;
    const archer = dollSet(2, false)!;
    expect(lookFor(mage, Slot.Helm, 4, 'Wizard Hat')).toBe("helm:Hedge-Tutor's Hat");
    expect(lookFor(mage, Slot.Helm, 2, 'Scholar Hat')).toBe('helm:Conclave Grounding Hat');
    expect(lookFor(mage, Slot.Helm, 1, 'Apprentice Circlet')).toBe("helm:High Assayer's Diadem");
    expect(lookFor(mage, Slot.Helm, 5, 'Archmage Diadem')).toBe("helm:High Assayer's Diadem");
    expect(lookFor(mage, Slot.Helm, 3, 'Sage Cowl')).toBe('helm:Midge-Veil Hood');
    expect(lookFor(archer, Slot.Helm, 3, 'Stalker Hood')).toBe('helm:Midge-Veil Hood');
    expect(lookFor(archer, Slot.Helm, 5, 'Shadow Mask')).toBe('helm:Inquisition Sight-Veil');
    expect(lookFor(mage, Slot.Helm, 4, 'Wizard Hat')).not.toBe('helm');
    expect(mage.layers[lookFor(mage, Slot.Helm, 4, 'Wizard Hat')!]!.file).toMatch(/witchhat|hat/);
    // Robes keep their painted robe layers, never the generic armour layer.
    for (const [name, file] of [
      ['Cloth Robe', 'robe-apprentice.png'],
      ['Mage Robe', 'robe-fire-mage.png'],
      ['Star Robe', 'robe-astral-master.png'],
      ['Weaver Robe', 'robe-water-mage.png'],
      ['Mystic Velvet Mantle', 'robe-air-archmage.png'],
    ] as const) {
      const key = lookFor(mage, Slot.Armor, 3, name);
      expect(key, name).toBe(`armor:${name}`);
      expect(mage.layers[key!]!.file, name).toBe(file);
    }
  });

  it('maps weapons by their real family (Spiked Cudgel is a mace, not a spear; axes/hammers/daggers)', () => {
    expect(weaponKind('Spiked Cudgel')).toBe('mace');
    expect(weaponKind('Bearded Battleaxe')).toBe('axe');
    expect(weaponKind('Steel Warhammer')).toBe('mace');
    for (const [cls, female] of ALL_SETS) {
      const set = dollSet(cls, female)!;
      for (const [name, file] of [['Spiked Cudgel', 'melee-spiked_club_v2--fit.png'], ['Bearded Battleaxe', 'melee-axe--fit.png'], ['Steel Warhammer', 'melee-warhammer--fit.png'], ['Adamantium Needle', 'melee-stiletto--fit.png'], ['Flamberge', 'melee-claymore_v2--fit.png']]) {
        const key = lookFor(set, Slot.Weapon, 1, name!);
        expect(key, `${cls} ${name}`).toBe(`weapon:${name}`);
        expect(set.layers[key!]!.file, `${cls} ${name}`).toBe(file);
      }
      expect(lookFor(set, Slot.Weapon, 5, 'Windpiercer Greatbow'), `${cls}`).toBe('weapon:Windpiercer Greatbow');
    }
    expect(weaponKind('Adamantium Needle')).toBe('dagger');
  });

  it('every shield (including Bastion of the Sunlit Oath) renders on the archer figure too', () => {
    const archer = dollSet(2, false)!;
    for (const def of ITEMS as readonly ItemDef[]) {
      if (def.kind !== 0 || def.slot !== Slot.Shield) continue;
      const key = lookFor(archer, Slot.Shield, def.tier, def.name);
      expect(key, def.name).toBeTruthy();
      expect(archer.layers[key!], `${def.name} -> ${key}`).toBeDefined();
      expect(key!.startsWith('shield') || key!.startsWith('offhand-mage'), `${def.name} -> ${key}`).toBe(true);
    }
    expect(lookFor(archer, Slot.Shield, 5, 'Bastion of the Sunlit Oath')).toBe('shield-tower');
  });

  it('every unique item layer key in the doll tables points at an existing file', () => {
    const missing: string[] = [];
    for (const [cls, female, label] of ALL_SETS) {
      const set = dollSet(cls, female)!;
      for (const [key, layer] of Object.entries(set.layers)) {
        if (!existsSync(resolve(ROOT, 'public', 'townart', layer.dir ?? 'doll', layer.file))) {
          missing.push(`${label} ${key}: ${layer.dir ?? 'doll'}/${layer.file}`);
        }
      }
    }
    expect(missing).toEqual([]);
  });
});
