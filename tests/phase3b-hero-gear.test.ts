/**
 * Phase 3 part B — hero 16-dir gear sheets (paket 12/13/14 hero units 120-150):
 * spear+shield (paket13-019 single-spear fix), focus sphere as shield-slot offhand
 * (not a shield for block/Shield Bash), shields 132-135, headwear 120-131,
 * weapon+armour combos 141-150 (2h sword / crossbow attack-hit-death-special),
 * and the paket12 sheet geometry (pivot per sheet, no per-frame rescale).
 */
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { Slot, getItemDef } from '../src/sim/items';
import { heroHasShield } from '../src/sim/shield-rule';
import { HERO16_SET_LIST, resolveHeroLayers, type HeroLayerEntry } from '../src/sprites/hero16';
import {
  HEAD_GEAR_SETS,
  SHIELD_GEAR_SETS,
  adaptHeroBodyLayers,
  gear16HeadSet,
  gear16SheetClip,
  gear16SheetDef,
  gear16SheetFrameSize,
  gear16ShieldInfo,
  gear16WeaponSet,
  isFocusOffhandName,
  resolveHeroGearLayers,
  type HeroGearInput,
} from '../src/sprites/hero-gear16';
import { GEAR16_SHEETS } from '../src/sprites/hero-gear16-data';

const game = resolve(import.meta.dirname, '..');
const sig = (layers: readonly HeroLayerEntry[] | null) =>
  (layers ?? []).map((l) => `${l.slot}:${l.setId}:${l.sex}:${l.piece ? 'piece' : 'full'}`);
const itemIdByName = (name: string): number => {
  for (let id = 0; id < 600; id++) {
    const def = getItemDef(id);
    if (def && def.name === name) return id;
  }
  return -1;
};

describe('phase 3B: hero gear16 registry + derived sheets', () => {
  it('ships every registered sheet file under public/ and keeps the set list complete', () => {
    const expected = [
      'spear', 'claymore', 'crossbow', 'bow', 'staff', 'wand', 'dagger',
      'sword-shield', 'axe-shield', 'mace-shield',
      'sh-wooden-buckler', 'sh-iron', 'sh-tower', 'sh-knight', 'sh-mithril-buckler', 'sh-steel-kite', 'sh-aegis',
      'fc-novice-glass', 'fc-chiseled-quartz', 'fc-astral-sphere', 'fc-radiant-mirror', 'fc-eye-cosmos',
      ...Array.from({ length: 12 }, (_, i) => `head-${120 + i}`),
    ];
    for (const setId of expected) expect(Object.keys(GEAR16_SHEETS)).toContain(setId);
    let files = 0;
    for (const [setId, clips] of Object.entries(GEAR16_SHEETS)) {
      for (const [clip, bySex] of Object.entries(clips)) {
        for (const sex of ['male', 'female'] as const) {
          const sheet = bySex[sex];
          expect(sheet, `${setId}/${clip}/${sex}`).toBeTruthy();
          const file = resolve(game, 'public', sheet.file);
          expect(existsSync(file), `${setId}/${clip}/${sex}: ${sheet.file}`).toBe(true);
          expect(statSync(file).size).toBeGreaterThan(1000);
          expect(sheet.cell[0]).toBe(sheet.cell[1]);
          expect(sheet.pivot[0]).toBe(sheet.cell[0] / 2);
          expect(sheet.pivot[1]).toBeGreaterThan(sheet.cell[1] * 0.5);
          expect(sheet.pivot[1]).toBeLessThanOrEqual(sheet.cell[1]);
          files++;
        }
      }
    }
    expect(files).toBeGreaterThan(90);
  });

  it('uses the fixed single-spear sheets (paket13-019) instead of the duplicate-spear paket12-144', () => {
    for (const sex of ['male', 'female'] as const) {
      const sheet = GEAR16_SHEETS.spear?.carry?.[sex];
      expect(sheet?.file).toBe(`sprites/hero16/paket/spear-${sex}.webp`);
      expect(sheet?.file).not.toContain('paket12-144');
    }
    const json = JSON.stringify(GEAR16_SHEETS);
    expect(json).not.toContain('paket12-144');
    expect(json).not.toContain('paket12-019');
  });

  it('pins clips per gear set: claymore/crossbow attack-hit-death-special, focus cast only, shields block+bash', () => {
    expect(Object.keys(GEAR16_SHEETS.claymore ?? {}).sort()).toEqual(['attack', 'carry', 'death', 'hit', 'special']);
    expect(Object.keys(GEAR16_SHEETS.crossbow ?? {}).sort()).toEqual(['attack', 'carry', 'death', 'hit', 'special']);
    for (const set of ['fc-novice-glass', 'fc-chiseled-quartz', 'fc-astral-sphere', 'fc-radiant-mirror', 'fc-eye-cosmos']) {
      expect(Object.keys(GEAR16_SHEETS[set] ?? {})).toEqual(['cast']);
    }
    for (const set of ['sh-wooden-buckler', 'sh-iron', 'sh-tower', 'sh-knight', 'sh-mithril-buckler', 'sh-steel-kite', 'sh-aegis']) {
      expect(Object.keys(GEAR16_SHEETS[set] ?? {}).sort()).toEqual(['block', 'shield-bash']);
    }
    for (let n = 120; n <= 131; n++) expect(Object.keys(GEAR16_SHEETS[`head-${n}`] ?? {})).toEqual(['piece']);
    // Female claymore attack/hit come from the paket14-009 hand-grip fix sheets.
    expect(GEAR16_SHEETS.claymore?.attack?.female.file).toBe('sprites/hero16/paket/claymore-attack-female.webp');
    expect(GEAR16_SHEETS.claymore?.hit?.female.file).toBe('sprites/hero16/paket/claymore-hit-female.webp');
    // Death sheets use their own lower lying baseline.
    expect(GEAR16_SHEETS.claymore?.death?.male.pivot[1]).toBe(390);
    expect(GEAR16_SHEETS.claymore?.attack?.male.pivot[1]).toBe(491);
  });

  it('normalises sheet frames into the 512-cell space without per-frame rescale', () => {
    // One cell size + one pivot per (set, clip, sex): all 16 directions share the same transform.
    for (const clips of Object.values(GEAR16_SHEETS)) {
      for (const bySex of Object.values(clips)) {
        for (const sex of ['male', 'female'] as const) {
          const s = bySex[sex];
          expect(s.cell[0]).toBe(s.cell[1]);
          expect(s.pivot[0]).toBe(s.cell[0] / 2);
        }
      }
    }
    const head = GEAR16_SHEETS['head-127']!.piece.male;
    const size = gear16SheetFrameSize(head);
    expect(size.width).toBeCloseTo(512 * 1.0559, 1); // 400-cell sheet × headwear normalisation → 512-space
    expect(size.width).toBeGreaterThan(512);
    expect(size.width).toBeLessThan(560);
    const bow = gear16SheetFrameSize(GEAR16_SHEETS.bow!.carry.male);
    expect(bow.width).toBe(512);
    expect(bow.height).toBe(512);
  });
});

describe('phase 3B: spear + shield combo (task 144 / paket13-019)', () => {
  it('classifies spear/pike/lance weapons and resolves the full-body spear+shield sheet for stand and attack', () => {
    expect(gear16WeaponSet({ name: 'Long Spear' })).toBe('spear');
    expect(gear16WeaponSet({ name: 'Iron Pike' })).toBe('spear');
    expect(gear16WeaponSet({ name: 'Spiked Cudgel' })).toBeNull(); // "Spiked" is not a pike
    const gear = {
      sex: 'male' as const,
      weapon: { name: 'Long Spear' },
      armor: { name: 'Oakhaven Plate Cuirass' },
      shield: { name: 'Iron Shield' },
    };
    const stand = resolveHeroGearLayers({ ...gear, clip: 'stand' });
    expect(sig(stand)).toEqual(['weapon:spear@carry:male:full']);
    const def = stand![0]!.def;
    expect(def.sheet?.file).toBe('sprites/hero16/paket/spear-male.webp');
    expect(def.sheet?.cell).toEqual([512, 512]);
    // Armour + shield are baked into the spear sheet, so nothing drops during attack.
    const attack = resolveHeroGearLayers({ ...gear, clip: 'attack', attack: true });
    expect(sig(attack)).toEqual(['weapon:spear@carry:male:full']);
    const female = resolveHeroGearLayers({ ...gear, sex: 'female', clip: 'stand' });
    expect(female![0]!.def.sheet?.file).toBe('sprites/hero16/paket/spear-female.webp');
    expect(female![0]!.def.sheet?.cell).toEqual([400, 400]);
    expect(female![0]!.def.sheet?.pivot).toEqual([200, 381]);
  });
});

describe('phase 3B: focus sphere is a shield-slot offhand, never a shield', () => {
  it('maps the five mage focuses to the focus sheet sets and keeps them out of heroHasShield', () => {
    const focuses = [
      ['Novice Glass Focus', 'fc-novice-glass'],
      ['Chiseled Quartz Focus', 'fc-chiseled-quartz'],
      ['Astral Sphere', 'fc-astral-sphere'],
      ['Radiant Spell-Mirror', 'fc-radiant-mirror'],
      ['Eye of the Cosmos', 'fc-eye-cosmos'],
    ] as const;
    for (const [name, set] of focuses) {
      expect(isFocusOffhandName(name)).toBe(true);
      expect(gear16ShieldInfo({ name })).toEqual({ set, focus: true });
      const id = itemIdByName(name);
      expect(id, name).toBeGreaterThanOrEqual(0);
      expect(heroHasShield({ eq: [-1, id, -1, -1, -1, -1, -1] }), name).toBe(false);
    }
    const realShields = [
      'Wooden Buckler', 'Iron Shield', 'Tower Shield', 'Knight Shield',
      'Mithril Gale Buckler', 'Steel Kite Shield', 'Aegis of the Citadel',
    ];
    for (const name of realShields) {
      expect(isFocusOffhandName(name), name).toBe(false);
      expect(SHIELD_GEAR_SETS[name.toLowerCase()]?.focus, name).toBe(false);
      const id = itemIdByName(name);
      expect(id, name).toBeGreaterThanOrEqual(0);
      expect(heroHasShield({ eq: [-1, id, -1, -1, -1, -1, -1] }), name).toBe(true);
    }
    expect(heroHasShield({ eq: [-1, -1, -1, -1, -1, -1, -1] })).toBe(false);
  });

  it('uses the focus cast sheet on cast and never draws a block/shield-bash layer for it', () => {
    const focus = { name: 'Astral Sphere' };
    const cast = resolveHeroGearLayers({ sex: 'female', weapon: { name: 'Willow Wand' }, shield: focus, clip: 'cast' });
    expect(sig(cast)).toEqual(['shield:fc-astral-sphere@cast:female:full']);
    expect(cast![0]!.def.sheet?.file).toBe('art/paket12/paket12-138-female-block.webp');
    // Block clip with a focus never returns a block/shield-bash sheet (wand keeps its carry sheet).
    const block = resolveHeroGearLayers({ sex: 'female', weapon: { name: 'Willow Wand' }, shield: focus, clip: 'block' });
    expect(sig(block)).toEqual(['weapon:wand@carry:female:full']);
    expect(sig(block).some((s) => s.includes('block') || s.includes('shield-bash'))).toBe(false);
    expect(sig(resolveHeroGearLayers({ sex: 'female', weapon: { name: 'Oak Staff' }, shield: focus, clip: 'block' }))).toEqual([
      'weapon:staff@carry:female:full',
    ]);
    // Lone focus (no weapon): no shield-slot overlay/base is drawn at all.
    expect(sig(resolveHeroGearLayers({ sex: 'male', shield: focus, clip: 'block' }))).toEqual([]);
    // Wand carry sheet already contains the orb; no extra shield overlay is stacked.
    const stand = resolveHeroGearLayers({ sex: 'female', weapon: { name: 'Willow Wand' }, shield: focus, clip: 'stand' });
    expect(sig(stand)).toEqual(['weapon:wand@carry:female:full']);
    // Staff + focus: legacy stack minus the shield overlay (focus is not a shield).
    const staff = resolveHeroGearLayers({ sex: 'male', weapon: { name: 'Oak Staff' }, shield: focus, clip: 'stand' });
    expect(staff).not.toBeNull();
    expect(staff!.some((l) => l.slot === 'shield')).toBe(false);
    // Focus + no weapon: legacy returns [] → nothing to draw with a shield overlay.
    expect(sig(resolveHeroGearLayers({ sex: 'male', shield: focus, clip: 'stand' }))).toEqual([]);
  });
});

describe('phase 3B: shields 132-135 (block + shield-bash sheets)', () => {
  it('resolves the named shield sheet for block and as the sword+shield carry base', () => {
    const buckler = resolveHeroGearLayers({ sex: 'male', weapon: { name: 'Steel Sword' }, shield: { name: 'Wooden Buckler' }, clip: 'stand' });
    expect(sig(buckler)).toEqual(['shield:sh-wooden-buckler@block:male:full']);
    expect(buckler![0]!.def.sheet?.file).toBe('art/paket12/paket12-132-wooden-buckler-male-block.webp');
    const bash = resolveHeroGearLayers({ sex: 'female', weapon: { name: 'Steel Sword' }, shield: { name: 'Knight Shield' }, clip: 'shield-bash' });
    expect(sig(bash)).toEqual(['shield:sh-knight@shield-bash:female:full']);
    expect(bash![0]!.def.sheet?.file).toBe('art/paket12/paket12-133-knight-shield-female-shield-bash.webp');
    const aegis = resolveHeroGearLayers({ sex: 'male', weapon: { name: 'Steel Sword' }, shield: { name: 'Aegis of the Citadel' }, clip: 'block' });
    expect(aegis![0]!.def.sheet?.file).toBe('art/paket12/paket12-135-male-block.webp');
    // Axe + named shield on stand defers to the legacy axe stack (the shield sheet has a sword).
    const axe = resolveHeroGearLayers({ sex: 'male', weapon: { name: 'Tempered War Axe' }, shield: { name: 'Tower Shield' }, clip: 'stand' });
    expect(axe).toBeNull();
    expect(sig(resolveHeroLayers({ sex: 'male', weapon: { name: 'Tempered War Axe' }, shield: { name: 'Tower Shield' } }))).toEqual([
      'weapon:axe-16:male:full',
      'shield:shield-16:male:piece',
    ]);
  });
});

describe('phase 3B: headwear 120-131 masked piece sheets', () => {
  it('maps all 12 helmet names and stacks the headwear piece over weapon gear bases', () => {
    expect(Object.keys(HEAD_GEAR_SETS)).toHaveLength(12);
    expect(gear16HeadSet({ name: 'Iron Helm' })).toBe('head-120');
    expect(gear16HeadSet({ name: 'Wizard Hat' })).toBe('head-126');
    expect(gear16HeadSet({ name: 'Shadow Mask' })).toBe('head-131');
    expect(gear16HeadSet({ name: 'Steel Sword' })).toBeNull();
    const arbalest = resolveHeroGearLayers({
      sex: 'female',
      weapon: { name: 'Heavy Arbalest' },
      helmet: { name: 'Wizard Hat' },
      clip: 'stand',
    });
    expect(sig(arbalest)).toEqual(['weapon:crossbow@carry:female:full', 'helmet:head-126@piece:female:full']);
    expect(arbalest![1]!.def.sheet?.file).toBe('sprites/hero16/paket/head-126-female.webp');
    // Legacy sword stack swaps helmet-16 for the paket headwear piece.
    const sword = resolveHeroGearLayers({
      sex: 'male',
      weapon: { name: 'Steel Sword' },
      armor: { name: 'Plate Armor', cls: 1 },
      helmet: { name: 'Iron Helm' },
      shield: { name: 'Wooden Buckler' },
      clip: 'attack',
      attack: true,
    });
    expect(sig(sword)).toEqual([
      'weapon-attack-4dir:sword-attack-4dir:male:full',
      'armor:armor-16:male:piece',
      'helmet:head-120@piece:male:full',
      'shield:shield-16:male:piece',
    ]);
    // Headwear piece sheet geometry keeps the canonical 512-space figure height.
    const piece = gear16SheetDef('head-120', 'piece', 'male', 'helmet');
    expect(piece?.sheet?.cell).toEqual([400, 400]);
    expect(piece?.sheet?.pivot).toEqual([200, 388]);
  });
});

describe('phase 3B: weapon + armour/robe combos 141-150', () => {
  it('routes each runtime weapon to its paket combo sheet', () => {
    expect(gear16WeaponSet({ name: "Warden's Arming Blade" })).toBe('sword-shield');
    expect(gear16WeaponSet({ name: 'Quarry-Splitting Axe' })).toBe('axe-shield');
    expect(gear16WeaponSet({ name: 'Foundry Sledge Mace' })).toBe('mace-shield');
    expect(gear16WeaponSet({ name: 'Two-Handed Claymore' })).toBe('claymore');
    expect(gear16WeaponSet({ name: 'Bastion Greatsword' })).toBe('claymore');
    expect(gear16WeaponSet({ name: 'Heavy Arbalest' })).toBe('crossbow');
    expect(gear16WeaponSet({ name: 'Ash Shortbow' })).toBe('bow');
    expect(gear16WeaponSet({ name: 'Oak Staff' })).toBe('staff');
    expect(gear16WeaponSet({ name: 'Willow Wand' })).toBe('wand');
    expect(gear16WeaponSet({ name: 'Flint Stiletto' })).toBe('dagger');
    expect(gear16WeaponSet({ name: 'Bone Relic' })).toBeNull(); // legacy mage fallback stays legacy
  });

  it('keeps the legacy resolver untouched while the gear resolver picks the paket carry sheet', () => {
    expect(sig(resolveHeroLayers({ sex: 'male', weapon: { name: 'Ash Shortbow' } }))).toEqual(['weapon:bow-16:male:full']);
    expect(sig(resolveHeroGearLayers({ sex: 'male', weapon: { name: 'Ash Shortbow' }, clip: 'stand' }))).toEqual(['weapon:bow@carry:male:full']);
    expect(resolveHeroGearLayers({ sex: 'male', weapon: { name: 'Ash Shortbow' }, clip: 'walk' })).toBeNull();
    expect(GEAR16_SHEETS.bow?.carry?.male.file).toBe('art/paket12/paket12-145-male.webp');
    expect(GEAR16_SHEETS.staff?.carry?.female.file).toBe('art/paket12/paket12-146-female.webp');
    expect(GEAR16_SHEETS.wand?.carry?.male.file).toBe('art/paket12/paket12-147-male.webp');
    expect(GEAR16_SHEETS.dagger?.carry?.male.file).toBe('art/paket12/paket12-148-male.webp');
    // HERO16_SET_LIST (old 16-dir registry) is not modified by the additive paket layer.
    expect(HERO16_SET_LIST.some((s) => s.slot === 'helmet' && s.id === 'helmet-16')).toBe(true);
  });

  it('2h sword: carry + attack/hit/death/special sheets, armour never drops, walk keeps the body anim', () => {
    const weapon = { name: 'Two-Handed Claymore' };
    const base = { sex: 'female' as const, weapon, armor: { name: 'Gothic Full Plate', cls: 1, tier: 5 } };
    expect(sig(resolveHeroGearLayers({ ...base, clip: 'stand' }))).toEqual(['weapon:claymore@carry:female:full']);
    expect(sig(resolveHeroGearLayers({ ...base, clip: 'attack', attack: true }))).toEqual(['weapon:claymore@attack:female:full']);
    expect(sig(resolveHeroGearLayers({ ...base, clip: 'hurt' }))).toEqual(['weapon:claymore@hit:female:full']);
    expect(sig(resolveHeroGearLayers({ ...base, clip: 'die' }))).toEqual(['weapon:claymore@death:female:full']);
    expect(sig(resolveHeroGearLayers({ ...base, clip: 'special' }))).toEqual(['weapon:claymore@special:female:full']);
    expect(resolveHeroGearLayers({ ...base, clip: 'walk' })).toBeNull();
    expect(gear16SheetClip('claymore', 'cast')).toBe('attack');
    expect(gear16SheetClip('claymore', 'block')).toBe('carry');
    expect(GEAR16_SHEETS.claymore?.carry?.female.file).toBe('art/paket12/paket12-149-female.webp');
    expect(GEAR16_SHEETS.claymore?.special?.male.file).toBe('sprites/hero16/paket/claymore-special-male.webp');
  });

  it('crossbow: cast/attack resolves the attack sheet, hit/death use their own 16-dir sheets', () => {
    const base = { sex: 'male' as const, weapon: { name: 'Heavy Arbalest' }, armor: { name: 'Plate Armor', cls: 1 } };
    expect(sig(resolveHeroGearLayers({ ...base, clip: 'stand' }))).toEqual(['weapon:crossbow@carry:male:full']);
    expect(sig(resolveHeroGearLayers({ ...base, clip: 'cast' }))).toEqual(['weapon:crossbow@attack:male:full']);
    expect(sig(resolveHeroGearLayers({ ...base, clip: 'attack', attack: true }))).toEqual(['weapon:crossbow@attack:male:full']);
    expect(sig(resolveHeroGearLayers({ ...base, clip: 'hurt' }))).toEqual(['weapon:crossbow@hit:male:full']);
    expect(sig(resolveHeroGearLayers({ ...base, clip: 'die' }))).toEqual(['weapon:crossbow@death:male:full']);
    expect(GEAR16_SHEETS.crossbow?.carry?.male.file).toBe('art/paket12/paket12-150-male.webp');
    expect(GEAR16_SHEETS.crossbow?.attack?.male.file).toBe('sprites/hero16/paket/crossbow-attack-male.webp');
  });

  it('staff/wand/dagger keep their carry sheet while casting; hurt/die return null for the body anim', () => {
    expect(sig(resolveHeroGearLayers({ sex: 'male', weapon: { name: 'Oak Staff' }, clip: 'cast' }))).toEqual(['weapon:staff@carry:male:full']);
    expect(sig(resolveHeroGearLayers({ sex: 'male', weapon: { name: 'Willow Wand' }, clip: 'cast' }))).toEqual(['weapon:wand@carry:male:full']);
    expect(sig(resolveHeroGearLayers({ sex: 'male', weapon: { name: 'Flint Stiletto' }, clip: 'stand' }))).toEqual(['weapon:dagger@carry:male:full']);
    expect(resolveHeroGearLayers({ sex: 'male', weapon: { name: 'Oak Staff' }, clip: 'die' })).toBeNull();
    expect(resolveHeroGearLayers({ sex: 'male', weapon: { name: 'Oak Staff' }, clip: 'hurt' })).toBeNull();
  });

  it('adaptHeroBodyLayers swaps headwear and drops focus overlays on the 4-dir body stack', () => {
    const input: HeroGearInput = {
      sex: 'male',
      clip: 'walk',
      weapon: { name: 'Steel Sword' },
      armor: { name: 'Plate Armor', cls: 1 },
      helmet: { name: 'Sage Cowl' },
      shield: { name: 'Astral Sphere' },
    };
    const fake = [
      { slot: 'body-anim', setId: 'male-walk-4dir', sex: 'male', piece: false },
      { slot: 'weapon', setId: 'body-weapon-sword', sex: 'male', piece: true },
      { slot: 'armor', setId: 'armor-16', sex: 'male', piece: true },
      { slot: 'helmet', setId: 'helmet-16', sex: 'male', piece: true },
      { slot: 'shield', setId: 'shield-16', sex: 'male', piece: true },
    ] as unknown as HeroLayerEntry[];
    const out = adaptHeroBodyLayers(fake, input);
    expect(sig(out as HeroLayerEntry[])).toEqual([
      'body-anim:male-walk-4dir:male:full',
      'weapon:body-weapon-sword:male:piece',
      'armor:armor-16:male:piece',
      'helmet:head-128@piece:male:full',
    ]);
    expect(adaptHeroBodyLayers(fake, { ...input, helmet: { name: 'Steel Sword' }, shield: { name: 'Wooden Buckler' } })).toEqual(fake);
  });
});

describe('phase 3B: Order of the Empty Helm faction + Husk Knight display rename', () => {
  const read = (rel: string) => JSON.parse(readFileSync(resolve(game, rel), 'utf8'));

  it('ships the faction entry, emblem icon and 96px wiki icon (files under public/)', () => {
    const factions = read('public/data/content/factions.json') as { id: string; name: string; desc: string; ranks: string[]; rep_lines: Record<string, string> }[];
    expect(factions).toHaveLength(9);
    const fac = factions.find((f) => f.id === 'fac-empty-helm');
    expect(fac?.name).toBe('Order of the Empty Helm');
    expect(fac?.ranks.length).toBe(5);
    expect(fac?.rep_lines.hostile).toBeTruthy();
    const icon = resolve(game, 'public/wiki/icons/faction-fac-empty-helm.png');
    const emblem = resolve(game, 'public/art/faction-emblems/order-of-the-empty-helm.png');
    expect(existsSync(icon)).toBe(true);
    expect(existsSync(emblem)).toBe(true);
    expect(statSync(icon).size).toBeGreaterThan(2000);
    expect(statSync(emblem).size).toBeGreaterThan(20000);
    const wikiLore = read('src/wiki/data/lore.json') as { id?: string; title?: string; img?: { src?: string } }[];
    const lore = (Array.isArray(wikiLore) ? wikiLore : []).find((e) => e.id === 'fac-empty-helm');
    if (lore) {
      expect(lore.title).toBe('Order of the Empty Helm');
      expect(lore.img?.src).toBe('wiki/icons/faction-fac-empty-helm.png');
    }
  });

  it('uses Husk Knight in display text while internal ids stay hollow-knight', () => {
    const monsters = readFileSync(resolve(game, 'public/data/monsters.json'), 'utf8');
    expect(monsters).toMatch(/"id":\s*"hollow-knight",\s*"name":\s*"Husk Knight"/);
    expect(monsters).not.toMatch(/Hollow Knight/);
    const codex = read('public/data/content/monster-codex.json');
    const flat = JSON.stringify(codex);
    expect(flat).toContain('Husk Knight');
    expect(flat).not.toMatch(/Hollow Knight/);
    const sq4 = JSON.stringify(read('public/data/content/side-quests-4.json'));
    expect(sq4).toContain('husk knights');
    expect(sq4).not.toMatch(/hollow knights/i);
    expect(sq4).toContain('"target":"hollow-knight"');
    const factions = readFileSync(resolve(game, 'public/data/content/factions.json'), 'utf8');
    expect(factions).not.toMatch(/hollow knight/i);
    expect(factions).toContain('Order of the Empty Helm');
  });
});
