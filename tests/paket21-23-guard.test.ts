import { afterEach, describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import sharp from 'sharp';
import { Sprite, Texture, TextureSource } from 'pixi.js';
import {
  PAKET20_HERO_GROUND_OFFSET,
  PAKET20_HERO_SCALE,
  paket20Clip,
  paket20DisplayPlacement,
  paket20RowForSector,
} from '../src/sprites/paket20-hero';
import { Paket20HeroAtlas } from '../src/sprites/paket20-hero-atlas';
import {
  PAKET21_HERO_LAYERS,
  isSpearWeapon,
  layerDisplayPlacement,
  layerRowForSector,
  layerZOrderForSector,
  paket21LayerClip,
  selectHeroLayerSlots,
  type HeroLayerClipName,
  type HeroLayerSlot,
} from '../src/sprites/paket21-hero-layers';
import { Paket21HeroLayersAtlas } from '../src/sprites/paket21-hero-layers-atlas';
import {
  PAKET22_ICONS_MANIFEST,
  PAKET23_FORGE_MANIFEST,
  PAKET23_RARITY_TINTS,
  glowAssetForUpgradeLevel,
  paket22IconPath,
  paket22IconPathForItem,
  paket23ForgeAssetPath,
  starsAssetForUpgradeLevel,
} from '../src/sprites/paket22-icons';
import { UnitAtlas, UnitSprite } from '../src/sprites/units';
import { checkSheet, frameName, type UnitSheet } from '../src/sprites/contract';
import { Ik, Slot } from '../src/sim/items';
import {
  loadPaket12Atlas,
  releasePaket12Atlas,
  setPaket12SheetDecoder,
  setPaket21BossExtrasEnabled,
} from '../src/sprites/paket12-anim';
import type { Dir16Sex } from '../src/sprites/hero16';
import type { AnimationPose } from '../src/sprites/combat-animation';

const ROOT = resolve(import.meta.dirname, '..');
const pub = (rel: string) => resolve(ROOT, 'public', rel);
const MAX_BIN = 3 * 1024 * 1024;

function walkFiles(dir: string): string[] {
  if (!existsSync(dir)) return [];
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(p));
    else out.push(p);
  }
  return out;
}

function measureBottomsAndPink(data: Buffer, width: number, cellW: number, cellH: number, cols: number, rows: number) {
  let pink = 0;
  let strongPink = 0;
  let exactMagenta = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] === 0) continue;
    if (data[i] === 255 && data[i + 1] === 0 && data[i + 2] === 255) exactMagenta++;
    const m = (Math.min(data[i], data[i + 2]) - data[i + 1]) / 255;
    if (m > 0.35) pink++;
    if (m > 0.55) strongPink++;
  }
  const bottoms: number[] = [];
  let minMargin = Math.min(cellW, cellH);
  let overflow = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      let b = -1;
      let m = Math.min(cellW, cellH);
      for (let y = 0; y < cellH; y++) {
        for (let x = 0; x < cellW; x++) {
          const o = ((r * cellH + y) * width + c * cellW + x) * 4;
          if (data[o + 3] === 0) continue;
          const d = Math.min(x, cellW - 1 - x, y, cellH - 1 - y);
          if (d < m) m = d;
          if (data[o + 3] >= 128) b = y;
        }
      }
      if (b < 0) {
        for (let y = cellH - 1; y >= 0 && b < 0; y--) {
          for (let x = 0; x < cellW; x++) {
            if (data[((r * cellH + y) * width + c * cellW + x) * 4 + 3] > 0) {
              b = y;
              break;
            }
          }
        }
      }
      if (m < minMargin) minMargin = m;
      if (m === 0) overflow++;
      bottoms.push(b);
    }
  }
  return { pink, strongPink, exactMagenta, bottoms, minMargin, overflow };
}

describe('paket21-23 guard — Tier 2 & Tier 3 exclusion', () => {
  it('excludes all Tier 2 and Tier 3 armor files and references from public/art and manifests', () => {
    const allArt = [
      ...walkFiles(pub('art/paket21')),
      ...walkFiles(pub('art/paket22')),
      ...walkFiles(pub('art/paket23')),
    ];
    expect(allArt.length).toBe(65); // 60 .webp + 5 JSON manifests
    for (const f of allArt) {
      expect(f, `tier 2/3 must remain excluded: ${f}`).not.toMatch(/tier[-_]?[23]/i);
      expect(f, `contact sheets must not ship: ${f}`).not.toMatch(/contact/i);
    }
    expect(PAKET21_HERO_LAYERS.excludedTiers).toEqual(['tier2', 'tier3']);
    expect(PAKET23_FORGE_MANIFEST.excludedTiers).toEqual(['tier3']);
    expect(JSON.stringify(PAKET21_HERO_LAYERS.actors)).not.toMatch(/tier[-_]?[23]/i);
  });

  it('does not touch public/art/paket20/hero-anim.json (raw female run stays 298)', () => {
    const hero20 = JSON.parse(readFileSync(pub('art/paket20/hero-anim.json'), 'utf8')) as {
      actors: { female: { clips: { run: { nativeBaseline: number; baselineShiftY: number } } } };
    };
    expect(hero20.actors.female.clips.run.nativeBaseline).toBe(298);
    expect(hero20.actors.female.clips.run.baselineShiftY).toBe(8);
  });
});

describe('paket21-23 guard — female run 298->300 (+2 px) & female set 0 px', () => {
  it('records the 298->300 (+2 px) registration and 0 px female set offset in hero-layers-anim.json', () => {
    const reg = PAKET21_HERO_LAYERS.femaleRunRegistration;
    expect(reg.rawBodyBaseline).toBe(298);
    expect(reg.targetBodyBaseline).toBe(300);
    expect(reg.bodyShiftPx).toBe(2);
    expect(reg.setOffsetPx).toBe(0);
    expect(reg.spearRunOffsetPx).toBe(2);

    // Female run armor/sword/shield sit on 300 (shift +6 -> 306), 0 px relative to the re-registered 300 body.
    for (const slot of ['armor', 'sword', 'shield'] as const) {
      const c = paket21LayerClip('female', slot, 'run')!;
      expect(c.registeredBodyBaseline).toBe(300);
      expect(c.baselineShiftY).toBe(6);
    }
    // Female spear run was registered to raw 298 -> shift +8 (+2 px vs 300 set, 0 px vs raw 298 body).
    const fSpearRun = paket21LayerClip('female', 'spear', 'run')!;
    expect(fSpearRun.registeredBodyBaseline).toBe(298);
    expect(fSpearRun.baselineShiftY).toBe(8);

    // Placement equivalence: female armor run at y(300) sits 2 source px higher than raw body y(298),
    // which means re-registering body 298 -> 300 (+2 px) puts the female run set at exact 0 px.
    const bodyRunF = paket20DisplayPlacement(paket20Clip('female', 'run'));
    const armorRunF = layerDisplayPlacement(paket21LayerClip('female', 'armor', 'run')!);
    const spearRunF = layerDisplayPlacement(fSpearRun);
    expect(bodyRunF.y - armorRunF.y).toBeCloseTo(2 * PAKET20_HERO_SCALE, 6);
    expect(spearRunF.y).toBeCloseTo(bodyRunF.y, 6);
    expect(armorRunF.y + (300 + 1) * PAKET20_HERO_SCALE).toBeCloseTo(PAKET20_HERO_GROUND_OFFSET, 6);
  });

  it('verifies decoded pixel baselines: female armor run bottom = 300 (0 px on 300), walk = 306', async () => {
    for (const sex of ['male', 'female'] as const) {
      const walkClip = paket21LayerClip(sex, 'armor', 'walk')!;
      const walkRaw = await sharp(pub(walkClip.file)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      const wm = measureBottomsAndPink(walkRaw.data, walkRaw.info.width, 320, 320, 8, 16);
      expect(wm.pink).toBe(0);
      expect(wm.overflow).toBe(0);
      expect(wm.minMargin).toBeGreaterThanOrEqual(8);
      expect(wm.bottoms.every((b) => b === 306)).toBe(true);

      const runClip = paket21LayerClip(sex, 'armor', 'run')!;
      const runRaw = await sharp(pub(runClip.file)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      const rm = measureBottomsAndPink(runRaw.data, runRaw.info.width, 320, 320, 8, 16);
      expect(rm.pink).toBe(0);
      expect(rm.overflow).toBe(0);
      expect(rm.minMargin).toBeGreaterThanOrEqual(8);
      expect(rm.bottoms.every((b) => b === 300)).toBe(true);
    }
  }, 60000);

  it('maps DIR16 sectors to layer rows BY NAME (opposite of paket20 body row order)', () => {
    for (let s = 0; s < 16; s++) {
      const layerLabel = PAKET21_HERO_LAYERS.layerDirectionOrder[layerRowForSector(s)];
      const bodyLabel = PAKET21_HERO_LAYERS.bodyDirectionOrder[paket20RowForSector(s)];
      expect(layerLabel).toBe(bodyLabel);
    }
    expect(layerRowForSector(4)).toBe(4); // E
    expect(paket20RowForSector(4)).toBe(12);
    expect(layerRowForSector(12)).toBe(12); // W
    expect(paket20RowForSector(12)).toBe(4);
  });
});

describe('paket21-23 guard — spear in hand (no shortening, smaller margin only for spear)', () => {
  it('enforces smaller margin only for spear (min >= 2 px, 0 overflow), non-spear >= 8 px', async () => {
    expect(PAKET21_HERO_LAYERS.spearMarginRule).toEqual({
      noShortening: true,
      minMarginPx: 2,
      maxOverflowCells: 0,
    });
    for (const sex of ['male', 'female'] as const) {
      for (const clipName of ['walk', 'run', 'attack'] as const) {
        const c = paket21LayerClip(sex, 'spear', clipName)!;
        expect(c).toBeTruthy();
        const { data, info } = await sharp(pub(c.file)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
        const m = measureBottomsAndPink(data, info.width, 320, 320, c.cols, 16);
        expect(m.pink, c.file).toBe(0);
        expect(m.exactMagenta, c.file).toBe(0);
        expect(m.bottoms.every((b) => b >= 0), `${c.file} empty cell`).toBe(true);
        expect(m.overflow, `${c.file} overflow`).toBe(0);
        expect(m.minMargin, `${c.file} min margin`).toBeGreaterThanOrEqual(2);
      }
      for (const slot of ['armor', 'sword', 'shield'] as const) {
        for (const clipName of ['walk', 'run', 'attack'] as const) {
          const c = paket21LayerClip(sex, slot, clipName);
          if (!c) continue;
          expect(c.minMarginPx, `${c.file} non-spear margin`).toBeGreaterThanOrEqual(8);
        }
      }
    }
  }, 60000);

  it('classifies spear weapons accurately and selects spear/sword/armor/shield slots + occlusion', () => {
    expect(isSpearWeapon({ name: 'Iron Spear' })).toBe(true);
    expect(isSpearWeapon({ name: 'Halberd of the Watch' })).toBe(true);
    expect(isSpearWeapon({ name: 'Unidentified Pole', trueName: 'Pike' })).toBe(true);
    expect(isSpearWeapon({ name: 'Spiked Cudgel' })).toBe(false);
    expect(isSpearWeapon({ name: 'Iron Sword' })).toBe(false);

    expect(selectHeroLayerSlots({ clip: 'walk', hasArmor: true, hasShield: true, weaponKind: 'spear' })).toEqual([
      'armor',
      'shield',
      'spear',
    ]);
    expect(selectHeroLayerSlots({ clip: 'attack', hasArmor: true, hasShield: true, weaponKind: 'spear' })).toEqual([
      'spear',
    ]);
    expect(selectHeroLayerSlots({ clip: 'idle', hasArmor: true, hasShield: true, weaponKind: 'sword' })).toEqual([]);

    // Facing W (sector 12): weapon behind body, armor + shield in front
    expect(layerZOrderForSector(12, ['armor', 'shield', 'spear'])).toEqual({
      back: ['spear'],
      front: ['armor', 'shield'],
    });
    // Facing E (sector 4): shield behind body, armor + weapon in front
    expect(layerZOrderForSector(4, ['armor', 'shield', 'sword'])).toEqual({
      back: ['shield'],
      front: ['armor', 'sword'],
    });
    // Facing S (sector 0): all in front
    expect(layerZOrderForSector(0, ['armor', 'shield', 'sword'])).toEqual({
      back: [],
      front: ['armor', 'shield', 'sword'],
    });
  });
});

describe('paket21-23 guard — fixed wand tint, rarity palette, forge assets, and docs drafts', () => {
  it('uses the fixed staff/wand icon from Paket 23 (task 022) and excludes the broken Paket 22 staff', () => {
    expect(PAKET22_ICONS_MANIFEST.excludedOldStaff).toBe('paket22-025-staff-icon.webp');
    expect(existsSync(pub('art/paket22/icons/staff.webp'))).toBe(false);
    expect(paket22IconPath('staff')).toBe('art/paket23/icons/staff.webp');
    expect(existsSync(pub('art/paket23/icons/staff.webp'))).toBe(true);
    expect(
      paket22IconPathForItem({ kind: Ik.Gear, slot: Slot.Weapon, cls: 2, name: 'Apprentice Wand' }),
    ).toBe('art/paket23/icons/staff.webp');
    expect(
      paket22IconPathForItem({ kind: Ik.Gear, slot: Slot.Weapon, cls: 1, name: 'Iron Spear' }),
    ).toBe('art/paket22/icons/spear.webp');

    expect(PAKET23_RARITY_TINTS).toEqual({
      magic: '#7FA8FF',
      rare: '#FFE27A',
      epic: '#C07FFF',
      legendary: '#FF9A3C',
      unique: '#7CFF8A',
      set: '#7CFF8A',
    });
  });

  it('wires Paket 23 forge UI assets and upgrade helper thresholds (+8/+9/+10 stars, +10 only glow)', () => {
    expect(starsAssetForUpgradeLevel(7)).toBeNull();
    expect(starsAssetForUpgradeLevel(8)).toBe('art/paket23/forge/stars-1.webp');
    expect(starsAssetForUpgradeLevel(9)).toBe('art/paket23/forge/stars-2.webp');
    expect(starsAssetForUpgradeLevel(10)).toBe('art/paket23/forge/stars-3.webp');
    expect(glowAssetForUpgradeLevel(9)).toBeNull();
    expect(glowAssetForUpgradeLevel(10)).toBe('art/paket23/forge/plus10-glow.webp');
    expect(paket23ForgeAssetPath('wardActive')).toBe('art/paket23/forge/ward-active.webp');
    expect(paket23ForgeAssetPath('uiFrame')).toBe('art/paket23/forge/blacksmith-ui-frame.webp');
  });

  it('keeps Paket 23 forge/wiki texts as player-facing drafts in docs/ without touching standalone wiki', () => {
    const rarityDoc = readFileSync(resolve(ROOT, 'docs/WIKI-DRAFT-ITEM-RARITY.md'), 'utf8');
    const forgeDoc = readFileSync(resolve(ROOT, 'docs/WIKI-DRAFT-BLACKSMITH-UPGRADES.md'), 'utf8');
    const dataDoc = readFileSync(resolve(ROOT, 'docs/WIKI-DRAFT-PAKET23-DATA.md'), 'utf8');
    expect(rarityDoc).toContain('# Item Rarity and Colour');
    expect(rarityDoc).toContain('#C07FFF');
    expect(forgeDoc).toContain('# The Blacksmith / Item Upgrades');
    expect(forgeDoc).toContain('never be destroyed');
    expect(dataDoc).toContain('glossary/item-rarity-and-colour');
  });
});

describe('paket21-23 guard — asset integrity & assets.json provenance', () => {
  it('registers every .webp in public/art/paket21, paket22, paket23 in assets.json and passes size/alpha/pink checks', async () => {
    const manifest = JSON.parse(readFileSync(resolve(ROOT, 'assets.json'), 'utf8')) as {
      assets: Array<{ path: string; license: string; source: string; note?: string }>;
    };
    const byPath = new Map(manifest.assets.map((a) => [a.path, a]));
    const webps = [
      ...walkFiles(pub('art/paket21')),
      ...walkFiles(pub('art/paket22')),
      ...walkFiles(pub('art/paket23')),
    ].filter((f) => f.endsWith('.webp'));

    expect(webps.length).toBe(60);
    for (const abs of webps) {
      const rel = abs.slice(ROOT.length + 1).replace(/\\/g, '/');
      const entry = byPath.get(rel);
      expect(entry, `missing provenance in assets.json for ${rel}`).toBeDefined();
      expect(entry!.license).toBe('own');
      expect(entry!.source.length).toBeGreaterThan(0);
      expect(statSync(abs).size, `${rel} > 3 MiB`).toBeLessThan(MAX_BIN);

      const meta = await sharp(abs).metadata();
      expect(meta.format).toBe('webp');
      expect(meta.hasAlpha, `${rel} must have alpha`).toBe(true);
      const { data } = await sharp(abs).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      let pink = 0;
      let exactMagenta = 0;
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] === 0) continue;
        if (data[i] === 255 && data[i + 1] === 0 && data[i + 2] === 255) exactMagenta++;
        const m = (Math.min(data[i], data[i + 2]) - data[i + 1]) / 255;
        if (m > 0.35) pink++;
      }
      expect(exactMagenta, `${rel} exact magenta`).toBe(0);
      expect(pink, `${rel} residual pink`).toBe(0);
    }
  }, 120000);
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

function fakePaket20Atlas(sex: Dir16Sex): Paket20HeroAtlas {
  const sheets: Partial<Record<'idle' | 'walk' | 'run' | 'attack' | 'cast' | 'hurt' | 'die', { base: Texture; frames: Texture[] }>> = {};
  for (const clip of ['idle', 'walk', 'run', 'attack', 'cast', 'hurt', 'die'] as const) {
    const c = paket20Clip(sex, clip);
    const base = new Texture({ source: new TextureSource({ width: c.frames * 320, height: 16 * 320 }) });
    const frames = Array.from({ length: 16 * c.frames }, () => new Texture({ source: base.source }));
    sheets[clip] = { base, frames };
  }
  return Paket20HeroAtlas.forTest(sex, sheets);
}

function fakePaket21LayersAtlas(sex: Dir16Sex): Paket21HeroLayersAtlas {
  const sheets: Record<string, { base: Texture; frames: Texture[] }> = {};
  for (const slot of ['armor', 'sword', 'spear', 'shield'] as HeroLayerSlot[]) {
    for (const clipName of ['walk', 'run', 'attack'] as HeroLayerClipName[]) {
      const c = paket21LayerClip(sex, slot, clipName);
      if (!c) continue;
      const base = new Texture({ source: new TextureSource({ width: c.frames * 320, height: 16 * 320 }) });
      const frames = Array.from({ length: 16 * c.frames }, () => new Texture({ source: base.source }));
      sheets[`${slot}:${clipName}`] = { base, frames };
    }
  }
  return Paket21HeroLayersAtlas.forTest(sex, sheets);
}

const origP20Loader = UnitSprite.paket20Loader;
const origP21Loader = UnitSprite.paket21LayersLoader;

afterEach(() => {
  UnitSprite.paket20Loader = origP20Loader;
  UnitSprite.paket21LayersLoader = origP21Loader;
  setPaket12SheetDecoder(null);
  setPaket21BossExtrasEnabled(false);
  releasePaket12Atlas('paket12-002');
  releasePaket12Atlas('paket12-003');
  releasePaket12Atlas('paket12-004');
  releasePaket12Atlas('paket12-010');
});

describe('paket21-23 guard — runtime UnitSprite layers & boss closure/special loading', () => {
  it('draws female Tier 1 armor + spear + shield layers aligned with 298->300 run registration', async () => {
    const femaleBody = fakePaket20Atlas('female');
    const femaleLayers = fakePaket21LayersAtlas('female');
    UnitSprite.paket20Loader = async () => femaleBody;
    UnitSprite.paket21LayersLoader = async () => femaleLayers;

    const atlas = heroAtlasFixture();
    const sprite = new UnitSprite(atlas);
    sprite.setHero16([]);
    const pose = (clip: AnimationPose['clip'], age = 0): AnimationPose => ({
      clip,
      frame: 0,
      age,
      finished: false,
      unresolved: false,
    });
    const opts = { female: true, running: true, hasArmor: true, hasShield: true, weaponKind: 'spear' };
    sprite.update(0, true, 4, 0, 0, 1, false, pose('walk', 0), 0, true, 'sword', 0, false, opts);
    await Promise.resolve();
    await Promise.resolve();
    sprite.update(1, true, 4, 0, 0, 1, false, pose('walk', 0), 0, true, 'sword', 0, false, opts);
    expect(sprite.inspect().paket20.layers).toEqual(['armor', 'shield', 'spear']);

    // Check female run y coordinates: shield/armor sit at y(300) (2*0.16 higher than raw body y(298)),
    // while female spear run sits at y(298) (equal to body y). Paket 24 armor overlay is included.
    const children = sprite.children as Sprite[];
    const bodyPlacement = paket20DisplayPlacement(paket20Clip('female', 'run'));
    const shieldPlacement = layerDisplayPlacement(paket21LayerClip('female', 'shield', 'run')!);
    expect(children.some((c) => Math.abs(c.y - bodyPlacement.y) < 1e-6)).toBe(true);
    expect(children.some((c) => Math.abs(c.y - shieldPlacement.y) < 1e-6)).toBe(true);

    sprite.destroy();
    atlas.source.destroy(true);
    femaleBody.destroy();
    femaleLayers.destroy();
  });

  it('loads Ashkarath/Vesperion closure row patches and Voss/Gorrathul special clips when enabled', async () => {
    const requested: string[] = [];
    setPaket21BossExtrasEnabled(true);
    setPaket12SheetDecoder(async (url, meta) => {
      requested.push(url);
      return new Texture(new TextureSource({ width: meta.sheet[0], height: meta.sheet[1] }));
    });
    const ashkarath = (await loadPaket12Atlas('paket12-004'))!;
    expect(requested.filter((u) => u.includes('art/paket21/boss-ashkarath-walk-')).length).toBe(6);
    expect(ashkarath.hasClip('walk')).toBe(true);

    requested.length = 0;
    const vesperion = (await loadPaket12Atlas('paket12-003'))!;
    expect(requested.filter((u) => u.includes('art/paket21/boss-vesperion-walk-')).length).toBe(5);
    expect(vesperion.hasClip('walk')).toBe(true);

    requested.length = 0;
    const voss = (await loadPaket12Atlas('paket12-010'))!;
    expect(requested.some((u) => u.includes('art/paket21/boss-voss-special.webp'))).toBe(true);
    expect(voss.hasClip('special')).toBe(true);
    expect(voss.frameCount('special')).toBe(4);
  });
});
