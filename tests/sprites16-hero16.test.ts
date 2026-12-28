import { afterEach, describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { Texture, TextureSource } from 'pixi.js';
import {
  DIR4_FRAMES,
  DIR4_SECTORS,
  DIR16_CELL,
  DIR16_DISPLAY_SCALE,
  DIR16_GROUND_OFFSET,
  DIR16_PIVOT_X,
  DIR16_SECTORS,
  DIR16_SEXES,
  HERO16_SETS,
  classifyBodyArmorKind,
  classifyHeroWeaponKind,
  dir4FrameForAttackAge,
  dir4FrameIndex,
  dir4SectorForDir16Sector,
  dir4SectorForSimDir,
  dir4TrimmedFile,
  dir16DisplayPlacement,
  dir16FramePlacement,
  dir16PieceFile,
  dir16SectorForSimDir,
  dir16SectorFromAngle,
  dir16SectorName,
  dir16TrimmedFile,
  hero16Attack4Set,
  hero16AttackSet,
  hero16WeaponSet,
  normalizeDir4AttackManifest,
  normalizeDir16Manifest,
  normalizeDir16PiecesManifest,
  resolveHeroLayers,
  type Dir16Sex,
  type HeroLayerEntry,
} from '../src/sprites/hero16';
import { UnitAtlas, UnitSprite } from '../src/sprites/units';
import { checkSheet, frameName, type UnitSheet } from '../src/sprites/contract';
import type { Dir16Atlas } from '../src/sprites/dir16-atlas';

const game = resolve(import.meta.dirname, '..');
const artDir = resolve(game, 'public/art/sprites');
const piecesDir = resolve(game, 'public/sprites/hero16');
const rawManifest = (folder: string) => JSON.parse(readFileSync(resolve(artDir, folder, 'manifest.json'), 'utf8'));
const rawPieces = () => JSON.parse(readFileSync(resolve(piecesDir, 'pieces.json'), 'utf8'));
const layerSig = (layers: readonly HeroLayerEntry[]) => layers.map((l) => `${l.slot}:${l.setId}:${l.sex}:${l.piece ? 'piece' : 'full'}`);

describe('sprites16: 16 direction sectors', () => {
  it('maps sim direction indices onto the S..SSW clockwise-from-south sector order', () => {
    const expected = [
      [0, 'e'], [1, 'ese'], [2, 'se'], [3, 'sse'], [4, 's'], [5, 'ssw'], [6, 'sw'], [7, 'wsw'],
      [8, 'w'], [9, 'wnw'], [10, 'nw'], [11, 'nnw'], [12, 'n'], [13, 'nne'], [14, 'ne'], [15, 'ene'],
    ] as const;
    for (const [dir, name] of expected) {
      const sector = dir16SectorForSimDir(dir);
      expect(sector).toBe(DIR16_SECTORS.indexOf(name));
      expect(dir16SectorFromAngle((dir * 2 * Math.PI) / 16)).toBe(sector);
      expect(dir16SectorName(sector)).toBe(name);
    }
    expect(new Set(Array.from({ length: 16 }, (_, d) => dir16SectorForSimDir(d))).size).toBe(16);
  });

  it('maps screen angles (+y down, 0 = east) to the facing sector', () => {
    expect(dir16SectorName(dir16SectorFromAngle(0))).toBe('e');
    expect(dir16SectorName(dir16SectorFromAngle(Math.PI / 2))).toBe('s');
    expect(dir16SectorName(dir16SectorFromAngle(Math.PI))).toBe('w');
    expect(dir16SectorName(dir16SectorFromAngle(-Math.PI / 2))).toBe('n');
    for (let k = 0; k < 16; k++) {
      const centre = Math.PI / 2 - (k * Math.PI) / 8;
      expect(dir16SectorFromAngle(centre)).toBe(k);
      expect(dir16SectorFromAngle(centre + (Math.PI / 16) * 0.9)).toBe(k);
      expect(dir16SectorFromAngle(centre - (Math.PI / 16) * 0.9)).toBe(k);
    }
    expect(dir16SectorForSimDir(-12)).toBe(dir16SectorForSimDir(4));
    expect(dir16SectorForSimDir(20)).toBe(dir16SectorForSimDir(4));
  });
});

describe('sprites16: manifests, files and pivot normalisation', () => {
  it('normalises every shipped manifest shape for both sexes', () => {
    const shapes: Record<string, 'array' | 'object' | 'sprites' | 'sprites-array'> = {
      'sword-16': 'array', 'axe-16': 'object', 'bow-16': 'object', 'armor-16': 'object',
      'shield-16': 'object', 'helmet-16': 'sprites', 'boots-16': 'sprites', 'robe-16': 'sprites',
      'mace-16': 'sprites', 'staff-16': 'sprites', 'crossbow-16': 'sprites', 'wand-16': 'sprites',
      'lava-armor-16': 'sprites', 'roman-armor-16': 'sprites', 'veil-robe-16': 'sprites',
      'sword-attack-16': 'array', 'axe-attack-16': 'sprites', 'mace-attack-16': 'array', 'dagger-attack-16': 'array',
      'bow-attack-16': 'array', 'crossbow-attack-16': 'array', 'staff-attack-16': 'array', 'wand-attack-16': 'array',
      'dagger-16': 'sprites-array',
    };
    for (const [folder, shape] of Object.entries(shapes)) {
      const raw = rawManifest(folder);
      if (shape === 'array') expect(Array.isArray(raw.male)).toBe(true);
      if (shape === 'object') { expect(Array.isArray(raw.male)).toBe(false); expect(raw.male.s).toBeDefined(); }
      if (shape === 'sprites') { expect(raw.sprites.male.s).toBeDefined(); expect(raw.male).toBeUndefined(); }
      if (shape === 'sprites-array') { expect(Array.isArray(raw.sprites.male)).toBe(true); expect(raw.male).toBeUndefined(); }
      const setDef = HERO16_SETS[folder]!;
      expect(setDef).toBeDefined();
      for (const sex of DIR16_SEXES) {
        const manifest = normalizeDir16Manifest(raw, sex);
        expect(Object.keys(manifest.frames)).toHaveLength(16);
        for (const sector of DIR16_SECTORS) {
          const meta = manifest.frames[sector];
          const [x0, y0, x1, y1] = meta.bbox;
          expect(x0).toBeGreaterThanOrEqual(0);
          expect(y0).toBeGreaterThanOrEqual(0);
          expect(x1).toBeLessThanOrEqual(DIR16_CELL);
          expect(y1).toBeLessThanOrEqual(DIR16_CELL);
          expect(meta.trimmedSize).toEqual([x1 - x0, y1 - y0]);
          const file = dir16TrimmedFile(setDef, sex, sector);
          expect(file).toBe(`${sex}-${setDef.prefix}-${sector}-trimmed.webp`);
          expect(existsSync(resolve(artDir, folder, file))).toBe(true);
        }
      }
    }
  });

  it('normalises 4-direction 4-frame attack manifests and validates their trimmed files', () => {
    for (const setDef of Object.values(HERO16_SETS)) {
      if (setDef.slot !== 'weapon-attack-4dir') continue;
      const raw = rawManifest(setDef.folder);
      for (const sex of DIR16_SEXES) {
        const manifest = normalizeDir4AttackManifest(raw, sex);
        expect(manifest.frames).toHaveLength(16);
        for (const dir of DIR4_SECTORS) {
          for (const frame of DIR4_FRAMES) {
            const idx = dir4FrameIndex(dir, frame);
            const meta = manifest.frames[idx]!;
            expect(meta.direction).toBe(dir);
            expect(meta.frame).toBe(frame);
            expect(meta.phase).toBeTruthy();
            const [x0, y0, x1, y1] = meta.bbox;
            expect(x1 - x0).toBe(meta.trimmedSize[0]);
            expect(y1 - y0).toBe(meta.trimmedSize[1]);
            const placement = dir16FramePlacement(meta);
            expect(placement.pivotX).toBe(DIR16_PIVOT_X);
            expect(placement.pivotY).toBe(y1);
            const file = dir4TrimmedFile(setDef, sex, dir, frame);
            expect(existsSync(resolve(artDir, setDef.folder, file))).toBe(true);
          }
        }
      }
    }
    const raw = rawManifest('sword-attack-4dir');
    const broken = structuredClone(raw);
    broken.sprites.male = broken.sprites.male.filter((e: { short: string; frame: number }) => !(e.short === 's' && e.frame === 2));
    expect(() => normalizeDir4AttackManifest(broken, 'male')).toThrow(/missing s:2/);
    const dup = structuredClone(raw);
    dup.sprites.male[1] = structuredClone(dup.sprites.male[0]);
    expect(() => normalizeDir4AttackManifest(dup, 'male')).toThrow(/duplicate/);
    expect(() => normalizeDir4AttackManifest({ sprites: { male: [] } }, 'female')).toThrow(/missing female/);
  });

  it('maps 4-direction attack sectors and plays frames 1 -> 2 -> 3 -> 4 over the attack clip', () => {
    for (const [dir, sector] of [[0, 'e'], [4, 's'], [8, 'w'], [12, 'n']] as const) {
      expect(dir4SectorForSimDir(dir)).toBe(sector);
      expect(dir4SectorForDir16Sector(dir16SectorForSimDir(dir))).toBe(sector);
    }
    expect(dir4SectorForDir16Sector(0)).toBe('s');
    expect(dir4SectorForDir16Sector(4)).toBe('e');
    expect(dir4SectorForDir16Sector(8)).toBe('n');
    expect(dir4SectorForDir16Sector(12)).toBe('w');
    expect([0, 1, 2, 3, 4, 5, 6, 7].map(dir4FrameForAttackAge)).toEqual([1, 1, 2, 2, 3, 3, 4, 4]);
    expect(dir4FrameIndex('s', 1)).toBe(0);
    expect(dir4FrameIndex('s', 4)).toBe(3);
    expect(dir4FrameIndex('e', 1)).toBe(4);
    expect(dir4FrameIndex('w', 4)).toBe(15);
  });

  it('rejects malformed manifests instead of silently drawing wrong cells', () => {
    const raw = rawManifest('sword-16');
    const broken = structuredClone(raw);
    broken.male = broken.male.filter((e: { short: string }) => e.short !== 's');
    expect(() => normalizeDir16Manifest(broken, 'male')).toThrow(/missing sectors/);
    const mismatch = structuredClone(raw);
    mismatch.male[0].trimmed_size = [1, 1];
    expect(() => normalizeDir16Manifest(mismatch, 'male')).toThrow(/trimmed_size/);
    const duplicate = structuredClone(raw);
    duplicate.male[1].short = 's';
    expect(() => normalizeDir16Manifest(duplicate, 'male')).toThrow(/duplicate/);
    const unknown = structuredClone(raw);
    unknown.male[0].short = 'up';
    expect(() => normalizeDir16Manifest(unknown, 'male')).toThrow(/unknown sector/);
    expect(() => normalizeDir16Manifest({}, 'female')).toThrow(/missing female/);
  });

  it('restores a uniform 512 cell with pivot (cell centre, feet ground line) for all 1024 full-body frames', () => {
    let minHeight = Infinity;
    let maxHeight = 0;
    for (const setDef of Object.values(HERO16_SETS)) {
      const raw = rawManifest(setDef.folder);
      const is4Dir = setDef.slot === 'weapon-attack-4dir';
      for (const sex of DIR16_SEXES) {
        const metas = is4Dir
          ? normalizeDir4AttackManifest(raw, sex).frames
          : DIR16_SECTORS.map((sector) => normalizeDir16Manifest(raw, sex).frames[sector]);
        for (const meta of metas) {
          const [x0, y0, x1, y1] = meta.bbox;
          const p = dir16FramePlacement(meta);
          expect(p.pivotX).toBe(DIR16_PIVOT_X);
          expect(p.pivotX).toBe(DIR16_CELL / 2);
          expect(p.pivotY).toBe(y1); // feet bottom is the ground line
          expect(p.offsetX).toBe(x0 - DIR16_PIVOT_X);
          expect(p.offsetY).toBe(y0 - y1);
          expect([p.width, p.height]).toEqual([x1 - x0, y1 - y0]);
          const d = dir16DisplayPlacement(meta);
          // Feet land on the shared ground offset for every direction (no vertical jumping).
          expect(d.y + d.height).toBeCloseTo(DIR16_GROUND_OFFSET, 6);
          expect(d.height).toBe((y1 - y0) * DIR16_DISPLAY_SCALE);
          expect(d.height).toBeGreaterThan(34);
          expect(d.height).toBeLessThan(49.5);
          minHeight = Math.min(minHeight, d.height);
          maxHeight = Math.max(maxHeight, d.height);
        }
      }
    }
    expect(maxHeight - minHeight).toBeLessThan(15);
  });

  it('ships a derived overlay piece for every non-weapon set, aligned to the source ground line', () => {
    const raw = rawPieces();
    for (const setDef of Object.values(HERO16_SETS)) {
      if (!setDef.piece) {
        expect(['weapon', 'weapon-attack', 'weapon-attack-4dir']).toContain(setDef.slot);
        continue;
      }
      const source = rawManifest(setDef.folder);
      for (const sex of DIR16_SEXES) {
        const sourceManifest = normalizeDir16Manifest(source, sex);
        const pieces = normalizeDir16PiecesManifest(raw, setDef.slot, sex);
        for (const sector of DIR16_SECTORS) {
          const piece = pieces.frames[sector];
          // Piece pixels live inside the source frame's cell box and share its ground line.
          expect(piece.groundY).toBe(sourceManifest.frames[sector].bbox[3]);
          expect(piece.bbox[0]).toBeGreaterThanOrEqual(0);
          expect(piece.bbox[1]).toBeGreaterThanOrEqual(0);
          expect(piece.bbox[2]).toBeLessThanOrEqual(DIR16_CELL);
          expect(piece.bbox[3]).toBeLessThanOrEqual(DIR16_CELL);
          expect(piece.bbox[3]).toBeLessThanOrEqual(piece.groundY!);
          const placement = dir16FramePlacement(piece);
          expect(placement.pivotX).toBe(DIR16_PIVOT_X);
          expect(placement.pivotY).toBe(piece.groundY);
          expect(placement.offsetY).toBe(piece.bbox[1] - piece.groundY!);
          const display = dir16DisplayPlacement(piece);
          // The piece keeps its cell position relative to the shared ground line.
          expect(display.y).toBeCloseTo((piece.bbox[1] - piece.groundY!) * DIR16_DISPLAY_SCALE + DIR16_GROUND_OFFSET, 6);
          expect(display.y + display.height).toBeCloseTo((piece.bbox[3] - piece.groundY!) * DIR16_DISPLAY_SCALE + DIR16_GROUND_OFFSET, 6);
          const file = dir16PieceFile(sex, setDef.slot, sector);
          expect(raw.sets[setDef.slot][sex][sector].file).toBe(file);
          const bytes = readFileSync(resolve(piecesDir, file));
          expect(bytes.subarray(0, 4).toString('ascii')).toBe('RIFF');
          expect(bytes.subarray(8, 12).toString('ascii')).toBe('WEBP');
        }
      }
    }
    expect(() => normalizeDir16PiecesManifest(raw, 'gloves', 'male')).toThrow(/missing gloves\/male/);
    expect(() => normalizeDir16PiecesManifest(raw, 'armor', 'female')).not.toThrow();
  });
});

describe('sprites16: weapon and body-armor classification', () => {
  it('classifies every weapon kind onto its set', () => {
    for (const name of ['Rusty Sword', 'Iron Sword', 'Dreadnought Zweihander', 'Colossus Voulge', 'Executioner Blade']) {
      expect(classifyHeroWeaponKind({ name })).toBe('sword');
      expect(hero16WeaponSet({ name })).toBe('sword-16');
    }
    for (const name of ['Shadow Dirk', 'Flint Stiletto', 'Main-Gauche', 'Main-Gauche Dagger', "Widow's Knife"]) {
      expect(classifyHeroWeaponKind({ name })).toBe('dagger');
      expect(hero16WeaponSet({ name })).toBe('dagger-16');
    }
    for (const name of ['Woodcutter Handaxe', 'Bearded Battleaxe', 'Tempered War Axe', 'Crescent Broadaxe', 'Berserker Decapitator', 'Cleaver of the Bog Troll']) {
      expect(classifyHeroWeaponKind({ name })).toBe('axe');
      expect(hero16WeaponSet({ name })).toBe('axe-16');
    }
    for (const name of ['Ash Shortbow', 'Composite War Bow', 'Windpiercer Greatbow']) {
      expect(classifyHeroWeaponKind({ name })).toBe('bow');
      expect(hero16WeaponSet({ name })).toBe('bow-16');
    }
    for (const name of ['Heavy Arbalest', 'Latchet Crossbow', 'Salt-Bed Gastraphetes', 'Slag-Spring Repeater']) {
      expect(classifyHeroWeaponKind({ name })).toBe('crossbow');
      expect(hero16WeaponSet({ name })).toBe('crossbow-16');
    }
    for (const name of ['Spiked Cudgel', 'Flanged Mace', 'Heavy Morningstar', 'Steel Warhammer', 'Obsidian Greatmaul', 'Spiked Flail']) {
      expect(classifyHeroWeaponKind({ name })).toBe('mace');
      expect(hero16WeaponSet({ name })).toBe('mace-16');
    }
    for (const name of ['Oak Staff', 'Ash Staff', 'Rune Staff', 'Star Staff', 'Thorn Staff']) {
      expect(classifyHeroWeaponKind({ name })).toBe('staff');
      expect(hero16WeaponSet({ name })).toBe('staff-16');
    }
    for (const name of ['Willow Wand', 'Yew Wand', 'Amber Focus Wand', 'Crystal Siphon Wand', 'Astral Archon Wand']) {
      expect(classifyHeroWeaponKind({ name })).toBe('wand');
      expect(hero16WeaponSet({ name })).toBe('wand-16');
    }
    // Any other mage-bound weapon (cls mask 2) falls back to the staff set; daggers now have their own dagger-16 carry set.
    expect(classifyHeroWeaponKind({ name: 'Bone Relic', cls: 2 })).toBe('staff');
    expect(hero16WeaponSet({ name: 'Bone Relic', cls: 2 })).toBe('staff-16');
    expect(classifyHeroWeaponKind({ name: 'Main-Gauche Dagger', cls: 2 })).toBe('dagger');
    expect(hero16WeaponSet({ name: 'Main-Gauche Dagger', cls: 2 })).toBe('dagger-16');
    // Null/undefined keep the legacy presentation default; no weapon item draws no weapon layer.
    expect(classifyHeroWeaponKind(null)).toBe('sword');
    expect(hero16WeaponSet(undefined)).toBeNull();
    expect(hero16WeaponSet(null)).toBeNull();
    // Unidentified drops carry the base name in trueName; match both.
    expect(hero16WeaponSet({ name: 'Unidentified Prodigy', trueName: 'Ash Shortbow' })).toBe('bow-16');
    expect(hero16WeaponSet({ name: 'Toll-Tower Prod' })).toBe('crossbow-16');
    expect(hero16WeaponSet({ name: 'Bracken Wind-Reader' })).toBe('bow-16');
    // Attack-pose mapping: shipped kinds only, extensible to future `<kind>-attack-16` sets.
    expect(hero16AttackSet({ name: 'Steel Sword' })).toBe('sword-attack-16');
    expect(hero16AttackSet({ name: 'Tempered War Axe' })).toBe('axe-attack-16');
    expect(hero16AttackSet({ name: 'Spiked Cudgel' })).toBe('mace-attack-16');
    expect(hero16AttackSet({ name: 'Shadow Dirk' })).toBe('dagger-attack-16');
    expect(hero16AttackSet({ name: 'Flint Stiletto' })).toBe('dagger-attack-16');
    expect(hero16AttackSet({ name: 'Main-Gauche' })).toBe('dagger-attack-16');
    expect(hero16AttackSet({ name: 'Thorn Blade' })).toBe('sword-attack-16');
    expect(hero16AttackSet({ name: 'Ash Shortbow' })).toBe('bow-attack-16');
    expect(hero16AttackSet({ name: 'Heavy Arbalest' })).toBe('crossbow-attack-16');
    expect(hero16AttackSet({ name: 'Oak Staff' })).toBe('staff-attack-16');
    expect(hero16AttackSet({ name: 'Willow Wand' })).toBe('wand-attack-16');
    expect(hero16AttackSet(null)).toBeNull();
    // 4-direction 4-frame sets win over the static 16-dir attack poses for shipped kinds.
    expect(hero16Attack4Set({ name: 'Steel Sword' })).toBe('sword-attack-4dir');
    expect(hero16Attack4Set({ name: 'Tempered War Axe' })).toBe('axe-attack-4dir');
    expect(hero16Attack4Set({ name: 'Spiked Cudgel' })).toBe('mace-attack-4dir');
    expect(hero16Attack4Set({ name: 'Shadow Dirk' })).toBe('dagger-attack-4dir');
    expect(hero16Attack4Set({ name: 'Ash Shortbow' })).toBe('bow-attack-4dir');
    expect(hero16Attack4Set({ name: 'Heavy Arbalest' })).toBe('crossbow-attack-4dir');
    expect(hero16Attack4Set({ name: 'Oak Staff' })).toBe('staff-attack-4dir');
    expect(hero16Attack4Set({ name: 'Willow Wand' })).toBe('wand-attack-4dir');
    expect(hero16Attack4Set(null)).toBeNull();
  });

  it('routes robes, rare robes, Roman plates, lava plates and plain armour onto the five body sets', () => {
    // Plain robes: mage class or robe-like name without high tier/rarity -> robe-16.
    for (const item of [{ name: 'Cloth Robe', cls: 2, tier: 1 }, { name: 'Mage Robe', cls: 2, tier: 3 }, { name: 'Weaver Robe', cls: 2, tier: 2 }, { name: 'Shroud of the Glacial Hermit', cls: 2 }, { name: 'Woven Vestment', cls: 1 }]) {
      expect(classifyBodyArmorKind(item)).toBe('robe');
    }
    // Tier >= 4 or rare/set/unique robes -> hooded veil-robe-16.
    for (const item of [
      { name: 'Star Robe', cls: 2, tier: 5 },
      { name: 'Mystic Velvet Mantle', cls: 2, tier: 4 },
      { name: 'Boreal Frost-Weaver\'s Robe', cls: 2, tier: 4 },
      { name: 'Pauper-Roll Cassock', cls: 2, rarity: 'unique' },
      { name: 'Shroud of Unpaid Vows', cls: 2, rarity: 'unique' },
      { name: 'Woven Vestment', cls: 1, tier: 5 },
    ]) {
      expect(classifyBodyArmorKind(item)).toBe('veil-robe');
    }
    // Golden cuirass for Roman/vanguard-themed pieces.
    for (const item of [
      { name: 'Alder Vanguard\'s Brigandine', cls: 3, tier: 2 },
      { name: 'Roman Legionary Cuirass', cls: 1, tier: 4 },
      { name: 'Imperial Eagle Plate', cls: 1, tier: 3 },
    ]) {
      expect(classifyBodyArmorKind(item)).toBe('roman-armor');
    }
    // Dark cracked lava plate for tier-5 or fire/forge/fissure-named armour.
    for (const item of [
      { name: 'Gothic Full Plate', cls: 1, tier: 5 },
      { name: 'Wyrmscale Cuirass', cls: 3, tier: 5 },
      { name: 'Crown-Forged Full Plate', cls: 1, tier: 5 },
      { name: 'Vok\'s Fissure-Plate', cls: 1, tier: 5, rarity: 'unique' },
      { name: 'Cinder-Wing Mantle', cls: 3, tier: 4, rarity: 'unique' },
    ]) {
      expect(classifyBodyArmorKind(item)).toBe('lava-armor');
    }
    // Everything else stays on the plain armour-16.
    for (const item of [
      { name: 'Plate Armor', cls: 1 },
      { name: 'Chain Mail', cls: 1, tier: 2 },
      { name: 'Padded Jerkin', cls: 3, tier: 1 },
      { name: 'Dragon Leather Mantle', cls: 3, tier: 4 },
      { name: 'Iron Warden\'s Hauberk', cls: 1, tier: 3 },
      { name: 'Redmarsh Reaver\'s Hauberk', cls: 1, tier: 4 },
    ]) {
      expect(classifyBodyArmorKind(item)).toBe('armor');
    }
    expect(classifyBodyArmorKind(null)).toBe('armor');
  });

  it('only registers sets whose art (and derived pieces) actually ship', () => {
    expect(Object.keys(HERO16_SETS).sort()).toEqual([
      'armor-16', 'axe-16', 'axe-attack-16', 'axe-attack-4dir', 'boots-16', 'bow-16', 'bow-attack-16', 'bow-attack-4dir',
      'crossbow-16', 'crossbow-attack-16', 'crossbow-attack-4dir', 'dagger-16', 'dagger-attack-16', 'dagger-attack-4dir', 'helmet-16',
      'lava-armor-16', 'mace-16', 'mace-attack-16', 'mace-attack-4dir', 'robe-16', 'roman-armor-16', 'shield-16',
      'staff-16', 'staff-attack-16', 'staff-attack-4dir', 'sword-16', 'sword-attack-16', 'sword-attack-4dir',
      'veil-robe-16', 'wand-16', 'wand-attack-16', 'wand-attack-4dir',
    ]);
    for (const setDef of Object.values(HERO16_SETS)) {
      const folder = resolve(artDir, setDef.folder);
      expect(existsSync(resolve(folder, setDef.manifest))).toBe(true);
      const raw = JSON.parse(readFileSync(resolve(folder, setDef.manifest), 'utf8'));
      for (const sex of DIR16_SEXES) {
        if (setDef.slot === 'weapon-attack-4dir') {
          const manifest = normalizeDir4AttackManifest(raw, sex);
          expect(manifest.frames).toHaveLength(16);
          for (const dir of DIR4_SECTORS) for (const frame of DIR4_FRAMES) {
            expect(existsSync(resolve(folder, dir4TrimmedFile(setDef, sex, dir, frame)))).toBe(true);
          }
          continue;
        }
        const manifest = normalizeDir16Manifest(raw, sex);
        for (const sector of DIR16_SECTORS) expect(existsSync(resolve(folder, dir16TrimmedFile(setDef, sex, sector)))).toBe(true);
        expect(Object.keys(manifest.frames)).toHaveLength(16);
      }
    }
  });
});

describe('sprites16: per-slot layer composition', () => {
  it('picks the weapon layer by equipped weapon and sex', () => {
    expect(layerSig(resolveHeroLayers({ sex: 'female', weapon: { name: 'Thorn Blade' } }))).toEqual(['weapon:sword-16:female:full']);
    expect(layerSig(resolveHeroLayers({ sex: 'male', weapon: { name: 'Tempered War Axe' } }))).toEqual(['weapon:axe-16:male:full']);
    expect(layerSig(resolveHeroLayers({ sex: 'male', weapon: { name: 'Ash Shortbow' } }))).toEqual(['weapon:bow-16:male:full']);
    expect(layerSig(resolveHeroLayers({ sex: 'male', weapon: { name: 'Heavy Arbalest' } }))).toEqual(['weapon:crossbow-16:male:full']);
    expect(layerSig(resolveHeroLayers({ sex: 'male', weapon: { name: 'Spiked Cudgel' } }))).toEqual(['weapon:mace-16:male:full']);
    expect(layerSig(resolveHeroLayers({ sex: 'female', weapon: { name: 'Oak Staff' } }))).toEqual(['weapon:staff-16:female:full']);
    expect(layerSig(resolveHeroLayers({ sex: 'female', weapon: { name: 'Willow Wand' } }))).toEqual(['weapon:wand-16:female:full']);
    expect(resolveHeroLayers({ sex: 'male' })).toEqual([]);
    // A weapon kind without a shipped set keeps the legacy atlas body so the held item stays visible.
    const onlySword = { 'sword-16': HERO16_SETS['sword-16']! };
    expect(resolveHeroLayers({ sex: 'male', weapon: { name: 'Oak Staff' } }, onlySword)).toEqual([]);
    expect(resolveHeroLayers({ sex: 'male', weapon: { name: 'Oak Staff' }, armor: { name: 'Plate Armor', cls: 1 }, helmet: { name: 'Iron Helm' } }, onlySword)).toEqual([]);
    expect(layerSig(resolveHeroLayers({ sex: 'male', weapon: { name: 'Steel Sword' }, armor: { name: 'Plate Armor', cls: 1 } }, onlySword))).toEqual([
      'weapon:sword-16:male:full',
    ]);
  });

  it('stacks weapon + armor + helmet + shield + boots as one base plus overlay pieces in draw order', () => {
    const gear = {
      armor: { name: 'Plate Armor', cls: 1 },
      helmet: { name: 'Iron Helm' },
      shield: { name: 'Wooden Buckler' },
      boots: { name: 'Leather Boots' },
    };
    const sword = resolveHeroLayers({ ...gear, sex: 'female', weapon: { name: 'Steel Sword' } });
    expect(layerSig(sword)).toEqual([
      'weapon:sword-16:female:full',
      'armor:armor-16:female:piece',
      'boots:boots-16:female:piece',
      'helmet:helmet-16:female:piece',
      'shield:shield-16:female:piece',
    ]);
    // Changing weapon only swaps the weapon layer; every other slot layer is identical.
    const axe = resolveHeroLayers({ ...gear, sex: 'female', weapon: { name: 'Bearded Battleaxe' } });
    expect(layerSig(axe)).toEqual([
      'weapon:axe-16:female:full',
      'armor:armor-16:female:piece',
      'boots:boots-16:female:piece',
      'helmet:helmet-16:female:piece',
      'shield:shield-16:female:piece',
    ]);
    expect(axe.slice(1)).toEqual(sword.slice(1));
    // Bow fills both hands, so a stale shield item is not drawn with it (armed, boots, helmet stay).
    const bow = resolveHeroLayers({ ...gear, sex: 'female', weapon: { name: 'Composite War Bow' } });
    expect(layerSig(bow)).toEqual([
      'weapon:bow-16:female:full',
      'armor:armor-16:female:piece',
      'boots:boots-16:female:piece',
      'helmet:helmet-16:female:piece',
    ]);
    // Removing a non-weapon slot drops only that layer.
    expect(layerSig(resolveHeroLayers({ ...gear, shield: null, boots: null, sex: 'female', weapon: { name: 'Steel Sword' } }))).toEqual([
      'weapon:sword-16:female:full', 'armor:armor-16:female:piece', 'helmet:helmet-16:female:piece',
    ]);
    // Robe replaces armour on the body slot (never both); rare robes/plates pick their own body set.
    expect(layerSig(resolveHeroLayers({ ...gear, armor: { name: 'Cloth Robe', cls: 2, tier: 1 }, sex: 'male', weapon: { name: 'Steel Sword' } }))).toEqual([
      'weapon:sword-16:male:full',
      'robe:robe-16:male:piece',
      'boots:boots-16:male:piece',
      'helmet:helmet-16:male:piece',
      'shield:shield-16:male:piece',
    ]);
    expect(layerSig(resolveHeroLayers({ ...gear, armor: { name: 'Star Robe', cls: 2, tier: 5 }, sex: 'male', weapon: { name: 'Steel Sword' } }))).toEqual([
      'weapon:sword-16:male:full',
      'veil-robe:veil-robe-16:male:piece',
      'boots:boots-16:male:piece',
      'helmet:helmet-16:male:piece',
      'shield:shield-16:male:piece',
    ]);
    expect(layerSig(resolveHeroLayers({ ...gear, armor: { name: 'Gothic Full Plate', cls: 1, tier: 5 }, sex: 'female', weapon: { name: 'Steel Sword' } }))).toEqual([
      'weapon:sword-16:female:full',
      'lava-armor:lava-armor-16:female:piece',
      'boots:boots-16:female:piece',
      'helmet:helmet-16:female:piece',
      'shield:shield-16:female:piece',
    ]);
    expect(layerSig(resolveHeroLayers({ ...gear, armor: { name: "Alder Vanguard's Brigandine", cls: 3, tier: 2 }, sex: 'female', weapon: { name: 'Steel Sword' } }))).toEqual([
      'weapon:sword-16:female:full',
      'roman-armor:roman-armor-16:female:piece',
      'boots:boots-16:female:piece',
      'helmet:helmet-16:female:piece',
      'shield:shield-16:female:piece',
    ]);
  });

  it('chooses the full-body base set when no weapon is present and keeps every other slot as a piece', () => {
    expect(layerSig(resolveHeroLayers({ sex: 'male', armor: { name: 'Plate Armor' }, helmet: { name: 'Iron Helm' }, shield: { name: 'Wooden Buckler' }, boots: { name: 'Leather Boots' } }))).toEqual([
      'armor:armor-16:male:full', 'boots:boots-16:male:piece', 'helmet:helmet-16:male:piece', 'shield:shield-16:male:piece',
    ]);
    expect(layerSig(resolveHeroLayers({ sex: 'male', boots: { name: 'Leather Boots' }, helmet: { name: 'Iron Helm' }, shield: { name: 'Wooden Buckler' } }))).toEqual([
      'boots:boots-16:male:full', 'helmet:helmet-16:male:piece', 'shield:shield-16:male:piece',
    ]);
    expect(layerSig(resolveHeroLayers({ sex: 'male', helmet: { name: 'Iron Helm' }, shield: { name: 'Wooden Buckler' } }))).toEqual([
      'helmet:helmet-16:male:full', 'shield:shield-16:male:piece',
    ]);
    expect(layerSig(resolveHeroLayers({ sex: 'male', shield: { name: 'Wooden Buckler' } }))).toEqual(['shield:shield-16:male:full']);
    expect(layerSig(resolveHeroLayers({ sex: 'female', armor: { name: 'Star Robe', cls: 2, tier: 5 }, helmet: { name: 'Iron Helm' } }))).toEqual([
      'veil-robe:veil-robe-16:female:full', 'helmet:helmet-16:female:piece',
    ]);
    expect(layerSig(resolveHeroLayers({ sex: 'male', armor: { name: 'Gothic Full Plate', cls: 1, tier: 5 }, boots: { name: 'Leather Boots' } }))).toEqual([
      'lava-armor:lava-armor-16:male:full', 'boots:boots-16:male:piece',
    ]);
    expect(layerSig(resolveHeroLayers({ sex: 'female', armor: { name: 'Roman Legionary Cuirass', cls: 1, tier: 4 } }))).toEqual([
      'roman-armor:roman-armor-16:female:full',
    ]);
  });

  it('swaps to the weapon attack-pose set during an attack and restores the full slot stack after', () => {
    const gear = {
      armor: { name: 'Plate Armor', cls: 1 },
      helmet: { name: 'Iron Helm' },
      shield: { name: 'Wooden Buckler' },
      boots: { name: 'Leather Boots' },
    };
    // Shipped 4-dir 4-frame animation sets take precedence over the static 16-dir attack poses,
    // and the equipped body/boots/helmet/shield overlay pieces stay on top of the attack base.
    const attackStack = (baseSlot: string, baseSet: string, withShield = true) => [
      `${baseSlot}:${baseSet}:female:full`,
      'armor:armor-16:female:piece',
      'boots:boots-16:female:piece',
      'helmet:helmet-16:female:piece',
      ...(withShield ? ['shield:shield-16:female:piece'] : []),
    ];
    expect(layerSig(resolveHeroLayers({ ...gear, sex: 'female', weapon: { name: 'Steel Sword' }, attack: true }))).toEqual(
      attackStack('weapon-attack-4dir', 'sword-attack-4dir'),
    );
    expect(layerSig(resolveHeroLayers({ ...gear, sex: 'female', weapon: { name: 'Tempered War Axe' }, attack: true }))).toEqual(
      attackStack('weapon-attack-4dir', 'axe-attack-4dir'),
    );
    expect(layerSig(resolveHeroLayers({ ...gear, sex: 'female', weapon: { name: 'Spiked Cudgel' }, attack: true }))).toEqual(
      attackStack('weapon-attack-4dir', 'mace-attack-4dir'),
    );
    // Daggers carry on sword-16 (right hand) but swing with dagger-attack-4dir.
    expect(layerSig(resolveHeroLayers({ ...gear, sex: 'female', weapon: { name: 'Shadow Dirk' }, attack: true }))).toEqual(
      attackStack('weapon-attack-4dir', 'dagger-attack-4dir'),
    );
    // Without a shipped 4-dir set the static 16-dir attack pose is still used (with the same slot overlays).
    const noSword4: Record<string, (typeof HERO16_SETS)[string]> = { ...HERO16_SETS };
    delete noSword4['sword-attack-4dir'];
    expect(layerSig(resolveHeroLayers({ ...gear, sex: 'female', weapon: { name: 'Steel Sword' }, attack: true }, noSword4))).toEqual(
      attackStack('weapon-attack', 'sword-attack-16'),
    );
    // Bow/crossbow now have 4-dir 4-frame attacks too, and fill both hands so no shield piece is drawn.
    expect(layerSig(resolveHeroLayers({ ...gear, sex: 'female', weapon: { name: 'Ash Shortbow' }, attack: true }))).toEqual(
      attackStack('weapon-attack-4dir', 'bow-attack-4dir', false),
    );
    expect(layerSig(resolveHeroLayers({ ...gear, sex: 'female', weapon: { name: 'Heavy Arbalest' }, attack: true }))).toEqual(
      attackStack('weapon-attack-4dir', 'crossbow-attack-4dir', false),
    );
    expect(layerSig(resolveHeroLayers({ ...gear, sex: 'female', weapon: { name: 'Shadow Dirk' }, attack: false }))).toEqual([
      'weapon:dagger-16:female:full',
      'armor:armor-16:female:piece',
      'boots:boots-16:female:piece',
      'helmet:helmet-16:female:piece',
      'shield:shield-16:female:piece',
    ]);
    // Staff and wand now have 4-dir cast/flick animations too; their shield/armour stay on top.
    expect(layerSig(resolveHeroLayers({ ...gear, sex: 'female', weapon: { name: 'Oak Staff' }, attack: true }))).toEqual(
      attackStack('weapon-attack-4dir', 'staff-attack-4dir'),
    );
    expect(layerSig(resolveHeroLayers({ ...gear, sex: 'female', weapon: { name: 'Willow Wand' }, attack: true }))).toEqual(
      attackStack('weapon-attack-4dir', 'wand-attack-4dir'),
    );
    // Without wand-attack-4dir the static wand-attack-16 set is the fallback; without both the carrying stack stays.
    const noWand4: Record<string, (typeof HERO16_SETS)[string]> = { ...HERO16_SETS };
    delete noWand4['wand-attack-4dir'];
    expect(layerSig(resolveHeroLayers({ ...gear, sex: 'female', weapon: { name: 'Willow Wand' }, attack: true }, noWand4))).toEqual(
      attackStack('weapon-attack', 'wand-attack-16'),
    );
    delete noWand4['wand-attack-16'];
    expect(layerSig(resolveHeroLayers({ ...gear, sex: 'female', weapon: { name: 'Willow Wand' }, attack: true }, noWand4))).toEqual([
      'weapon:wand-16:female:full',
      'armor:armor-16:female:piece',
      'boots:boots-16:female:piece',
      'helmet:helmet-16:female:piece',
      'shield:shield-16:female:piece',
    ]);
    // Once the attack clip ends the full layer stack returns unchanged.
    expect(layerSig(resolveHeroLayers({ ...gear, sex: 'female', weapon: { name: 'Steel Sword' }, attack: false }))).toEqual([
      'weapon:sword-16:female:full',
      'armor:armor-16:female:piece',
      'boots:boots-16:female:piece',
      'helmet:helmet-16:female:piece',
      'shield:shield-16:female:piece',
    ]);
  });

  it('plays the 4-direction 4-frame attack set 1..4 during the attack clip and returns to the slot stack', async () => {
    const requested: string[] = [];
    UnitSprite.hero16Loader = async (entry) => {
      requested.push(`${entry.setId}:${entry.sex}:${entry.piece ? 'piece' : 'full'}`);
      return fakeAtlas(entry);
    };
    const atlas = heroAtlasFixture();
    const sprite = new UnitSprite(atlas);
    const gear = { sex: 'male' as Dir16Sex, armor: { name: 'Plate Armor', cls: 1 }, helmet: { name: 'Iron Helm' }, shield: { name: 'Wooden Buckler' }, boots: { name: 'Leather Boots' } };
    sprite.setHero16(resolveHeroLayers({ ...gear, weapon: { name: 'Steel Sword' }, attack: true }));
    await flush();
    const basePose = { clip: 'attack' as const, frame: 2, age: 0, finished: false, unresolved: false };
    sprite.update(20, false, 4, 0, 0, 1, false, basePose, 0, true, 'sword');
    let info = sprite.inspect().hero16;
    expect(info.active).toBe(true);
    expect(info.layers.map((l) => `${l.slot}:${l.set}:${l.piece}`)).toEqual([
      'weapon-attack-4dir:sword-attack-4dir:false', 'armor:armor-16:true', 'boots:boots-16:true', 'helmet:helmet-16:true', 'shield:shield-16:true',
    ]);
    expect(info.frame).toBe('sword-attack-4dir/male/s1');
    for (const [age, label] of [[2, 's2'], [4, 's3'], [6, 's4']] as const) {
      sprite.update(21 + age, false, 4, 0, 0, 1, false, { ...basePose, age }, 0, true, 'sword');
      expect(sprite.inspect().hero16.frame).toBe(`sword-attack-4dir/male/${label}`);
    }
    // Sim dir 0 = east -> e row, age 4 -> strike frame 3.
    sprite.update(30, false, 0, 0, 0, 1, false, { ...basePose, age: 4 }, 0, true, 'sword');
    expect(sprite.inspect().hero16.frame).toBe('sword-attack-4dir/male/e3');
    // Each live attack frame keeps the armour / helmet / shield / boots views visible.
    const root = sprite.children.find((c) => c.children?.length && c.children[0]?.position);
    expect(root?.children.filter((c) => c.visible)).toHaveLength(5);
    // Attack ends: back to the carrying sword layer + all slot pieces.
    sprite.setHero16(resolveHeroLayers({ ...gear, weapon: { name: 'Steel Sword' } }));
    await flush();
    sprite.update(31, false, 4, 0, 0, 1, false, undefined, 0, true, 'sword');
    info = sprite.inspect().hero16;
    expect(info.layers.map((l) => `${l.slot}:${l.set}`)).toEqual(['weapon:sword-16', 'armor:armor-16', 'boots:boots-16', 'helmet:helmet-16', 'shield:shield-16']);
    expect(requested).toContain('sword-attack-4dir:male:full');
    expect(requested).toContain('armor-16:male:piece');
    sprite.destroy();
    atlas.source.destroy(true);
  });

  it('ignores the off-hand shield for two-handed bows', () => {
    // The game's equip rules already strip the shield when a bow is equipped; a stale pair still draws the bow.
    expect(layerSig(resolveHeroLayers({ sex: 'male', weapon: { name: 'Ash Shortbow' }, shield: { name: 'Wooden Buckler' }, armor: { name: 'Plate Armor' } }))).toEqual([
      'weapon:bow-16:male:full', 'armor:armor-16:male:piece',
    ]);
    expect(layerSig(resolveHeroLayers({ sex: 'male', weapon: { name: 'Heavy Arbalest' }, shield: { name: 'Wooden Buckler' }, armor: { name: 'Plate Armor' } }))).toEqual([
      'weapon:crossbow-16:male:full', 'armor:armor-16:male:piece',
    ]);
    // Every one-handed weapon combines with the shield.
    expect(layerSig(resolveHeroLayers({ sex: 'male', weapon: { name: 'Steel Sword' }, shield: { name: 'Wooden Buckler' } }))).toEqual([
      'weapon:sword-16:male:full', 'shield:shield-16:male:piece',
    ]);
    expect(layerSig(resolveHeroLayers({ sex: 'male', weapon: { name: 'Tempered War Axe' }, shield: { name: 'Wooden Buckler' } }))).toEqual([
      'weapon:axe-16:male:full', 'shield:shield-16:male:piece',
    ]);
    for (const [name, setId] of [['Spiked Cudgel', 'mace-16'], ['Oak Staff', 'staff-16'], ['Willow Wand', 'wand-16']] as const) {
      expect(layerSig(resolveHeroLayers({ sex: 'female', weapon: { name }, shield: { name: 'Wooden Buckler' } }))).toEqual([
        `weapon:${setId}:female:full`, 'shield:shield-16:female:piece',
      ]);
    }
  });
});

function heroAtlasFixture(): UnitAtlas {
  const counts = { stand: 4, walk: 8, attack: 4, cast: 4, hurt: 2, die: 4 };
  const sheet: UnitSheet = {
    frames: {},
    meta: {
      image: 'hero.png',
      size: { w: 2048, h: 2048 },
      thornvael: { contract: 1, unit: 'hero-warrior-mixamo', directions: 16, cell: [96, 96], anims: counts, mask: 'hero-mask.png' },
    },
  };
  let k = 0;
  for (const [clip, n] of Object.entries(counts)) {
    for (let d = 0; d < 16; d++) {
      for (let f = 0; f < n; f++, k++) {
        sheet.frames[frameName('hero-warrior-mixamo', clip, d, f)] = {
          frame: { x: (k % 21) * 96, y: Math.floor(k / 21) * 96, w: 96, h: 96 },
          sourceSize: { w: 96, h: 96 },
          anchor: { x: 0.5, y: 0.85 },
        };
      }
    }
  }
  expect(checkSheet(sheet)).toEqual([]);
  const texture = new Texture({ source: new TextureSource({ width: 2048, height: 2048 }) });
  return Reflect.construct(UnitAtlas, ['hero-warrior-mixamo', texture, sheet]) as UnitAtlas;
}

function fakeAtlas(entry: HeroLayerEntry): Dir16Atlas {
  const textures = Array.from({ length: 16 }, () => new Texture({ source: new TextureSource({ width: 64, height: 64 }) }));
  return {
    setId: entry.setId,
    sex: entry.sex,
    piece: entry.piece,
    frame: (sector: number) => ({
      texture: textures[((sector % 16) + 16) % 16]!,
      offsetX: (sector - 4) * 10,
      offsetY: entry.piece ? -300 : -420,
      width: 180,
      height: itemHeight(entry),
      meta: { sector: dir16SectorName(sector), bbox: [0, 0, 180, itemHeight(entry)], trimmedSize: [180, itemHeight(entry)] },
    }),
  } as unknown as Dir16Atlas;
}
const itemHeight = (entry: { piece: boolean }) => (entry.piece ? 200 : 460);

const originalLoader = UnitSprite.hero16Loader;
afterEach(() => {
  UnitSprite.hero16Loader = originalLoader;
});

async function flush(): Promise<void> {
  await Promise.resolve();
  await Promise.resolve();
}

describe('sprites16: UnitSprite draws the layered 16-dir stack instead of the legacy body', () => {
  it('switches with equipped weapon and sex, follows direction sectors, and keeps every slot layer', async () => {
    const requested: string[] = [];
    UnitSprite.hero16Loader = async (entry) => {
      requested.push(`${entry.setId}:${entry.sex}:${entry.piece ? 'piece' : 'full'}`);
      return fakeAtlas(entry);
    };
    const atlas = heroAtlasFixture();
    const sprite = new UnitSprite(atlas);

    sprite.setHero16([]);
    sprite.update(10, false, 4, 0, 0, 1, false, undefined, 0, true, 'sword');
    expect(sprite.inspect().hero16.active).toBe(false);
    expect(sprite.layers[0]!.visible).toBe(true);

    // Sword + armor + helmet + shield + boots, male.
    const gear = {
      sex: 'male' as Dir16Sex,
      armor: { name: 'Plate Armor', cls: 1 },
      helmet: { name: 'Iron Helm' },
      shield: { name: 'Wooden Buckler' },
      boots: { name: 'Leather Boots' },
    };
    sprite.setHero16(resolveHeroLayers({ ...gear, weapon: { name: 'Steel Sword' } }));
    await flush();
    sprite.update(10, false, 4, 0, 0, 1, false, undefined, 0, true, 'sword');
    let info = sprite.inspect().hero16;
    expect(info.active).toBe(true);
    expect(info.layers.map((l) => `${l.slot}:${l.set}:${l.piece}`)).toEqual([
      'weapon:sword-16:false', 'armor:armor-16:true', 'boots:boots-16:true', 'helmet:helmet-16:true', 'shield:shield-16:true',
    ]);
    expect(info.layers.every((l) => l.loaded)).toBe(true);
    expect(info.sectorName).toBe('s');
    expect(info.frame).toBe('shield-16/male/s');
    expect(info.source).toBeGreaterThan(0);
    expect(sprite.layers.every((l) => !l.visible)).toBe(true);
    expect(requested).toEqual([
      'sword-16:male:full', 'armor-16:male:piece', 'boots-16:male:piece', 'helmet-16:male:piece', 'shield-16:male:piece',
    ]);
    // Base layer sits at its body height; overlay pieces align to their own offsets under the same pivot math.
    const root = sprite.children.find((c) => c.children?.length && c.children[0]?.position);
    const views = root?.children ?? [];
    expect(views).toHaveLength(5);
    expect(views[0]!.position.y).toBeCloseTo(-420 * DIR16_DISPLAY_SCALE + DIR16_GROUND_OFFSET, 5);
    expect(views[1]!.position.y).toBeCloseTo(-300 * DIR16_DISPLAY_SCALE + DIR16_GROUND_OFFSET, 5);
    expect(views[0]!.visible).toBe(true);
    const firstSource = info.source;

    // Direction changes re-pick the sector (sim dir 0 = east -> sector 4 'e').
    sprite.update(11, true, 0, 0, 0, 1, false, undefined, 0, true, 'sword');
    info = sprite.inspect().hero16;
    expect(info.sector).toBe(4);
    expect(info.sectorName).toBe('e');
    expect(info.frame).toBe('shield-16/male/e');
    expect(info.source).not.toBe(firstSource);

    // Swap sword -> axe: only the weapon layer is replaced, armor/boots/helmet/shield views are reused.
    const beforeViews = [...views];
    sprite.setHero16(resolveHeroLayers({ ...gear, weapon: { name: 'Tempered War Axe' } }));
    await flush();
    sprite.update(12, false, 12, 0, 3, 1, false, undefined, 0, true, 'sword');
    info = sprite.inspect().hero16;
    expect(info.layers.map((l) => `${l.slot}:${l.set}`)).toEqual([
      'weapon:axe-16', 'armor:armor-16', 'boots:boots-16', 'helmet:helmet-16', 'shield:shield-16',
    ]);
    const afterViews = root?.children ?? [];
    expect(afterViews[1]).toBe(beforeViews[1]); // armor piece view untouched
    expect(afterViews[4]).toBe(beforeViews[4]); // shield piece view untouched
    expect(afterViews[0]).not.toBe(beforeViews[0]); // weapon view replaced
    expect(info.frame).toBe('shield-16/male/n');
    expect(requested).toContain('axe-16:male:full');

    // Robe replaces armor: robe piece instead of armor piece, everything else stays.
    sprite.setHero16(resolveHeroLayers({ ...gear, armor: { name: 'Cloth Robe', cls: 2 }, weapon: { name: 'Iron Sword' } }));
    await flush();
    sprite.update(13, false, 12, 0, 0, 1, false, undefined, 0, true, 'sword');
    info = sprite.inspect().hero16;
    expect(info.layers.map((l) => `${l.slot}:${l.set}`)).toEqual([
      'weapon:sword-16', 'robe:robe-16', 'boots:boots-16', 'helmet:helmet-16', 'shield:shield-16',
    ]);

    // Female picks the female sheets; no weapon -> armor becomes the full-body base.
    sprite.setHero16(resolveHeroLayers({ ...gear, armor: { name: 'Plate Armor', cls: 1 }, sex: 'female', weapon: null }));
    await flush();
    sprite.update(14, false, 8, 0, 0, 1, false, undefined, 0, true, 'sword');
    info = sprite.inspect().hero16;
    expect(info.layers.map((l) => `${l.slot}:${l.set}:${l.sex}:${l.piece}`)).toEqual([
      'armor:armor-16:female:false', 'boots:boots-16:female:true', 'helmet:helmet-16:female:true', 'shield:shield-16:female:true',
    ]);
    expect(info.sectorName).toBe('w');

    // Uncovered weapon kind (registry without staff-16): legacy body returns.
    sprite.setHero16(resolveHeroLayers({ sex: 'female', weapon: { name: 'Oak Staff' } }, { 'sword-16': HERO16_SETS['sword-16']! }));
    sprite.update(15, false, 8, 0, 0, 1, false, undefined, 0, true, 'staff');
    info = sprite.inspect().hero16;
    expect(info.active).toBe(false);
    expect(info.layers).toEqual([]);
    expect(sprite.layers.every((l) => l.visible)).toBe(true);

    // Covered staff/wand/mace weapons now draw their own sets (no legacy fallback).
    sprite.setHero16(resolveHeroLayers({ sex: 'female', weapon: { name: 'Oak Staff' }, armor: { name: 'Cloth Robe', cls: 2 } }));
    await flush();
    sprite.update(16, false, 6, 0, 0, 1, false, undefined, 0, true, 'staff');
    info = sprite.inspect().hero16;
    expect(info.layers.map((l) => `${l.slot}:${l.set}`)).toEqual(['weapon:staff-16', 'robe:robe-16']);

    sprite.destroy();
    atlas.source.destroy(true);
  });
});
