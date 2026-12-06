import { describe, expect, it } from 'vitest';
import { Texture, TextureSource } from 'pixi.js';
import { checkSheet, frameName, type UnitSheet } from '../src/sprites/contract';
import { equipmentArmourTint, HERO_ARMOUR_TINTS, UnitAtlas, UnitSprite } from '../src/sprites/units';

const rusted = { name: 'Rusted Hauberk', slot: 3, tier: 2, rarity: 'normal' } as const;
const crown = { name: 'Crown of Radiance', slot: 2, tier: 2, rarity: 'unique' } as const;

function rgbChannels(color: number): [number, number, number] {
  return [(color >> 16) & 0xff, (color >> 8) & 0xff, color & 0xff];
}

/** Saturation and lightness in HSL terms, matching the renderer's own conversion. */
function hslOf(color: number): [number, number] {
  const [r, g, b] = rgbChannels(color).map((v) => v / 255) as [number, number, number];
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const s = max === min ? 0 : l > 0.5 ? (max - min) / (2 - max - min) : (max - min) / (max + min);
  return [s, l];
}

describe('per-item armour palette', () => {
  it('is stable for the same item across independent calls', () => {
    for (let i = 0; i < 5; i++) {
      expect(equipmentArmourTint(rusted, 2)).toBe(equipmentArmourTint(rusted, 2));
    }
    // Calling with a copy of the definition (as a reloaded save would) changes nothing.
    expect(equipmentArmourTint({ ...rusted }, 2)).toBe(equipmentArmourTint(rusted, 2));
  });

  it('gives two different items of the same tier different colours', () => {
    const a = equipmentArmourTint(rusted, 2)!;
    const b = equipmentArmourTint(crown, 2)!;
    expect(a).not.toBe(b);
    // Also different from the raw tier fallback.
    expect(a).not.toBe(HERO_ARMOUR_TINTS[2]);
    expect(b).not.toBe(HERO_ARMOUR_TINTS[2]);
  });

  it('falls back to no colour when nothing is worn', () => {
    expect(equipmentArmourTint(undefined, 3)).toBeUndefined();
    expect(equipmentArmourTint(null, 3)).toBeUndefined();
  });

  it('stays inside a muted, readable range for every tier', () => {
    const samples = [rusted, crown, { name: 'Astral Star Robe', tier: 5 }, { name: 'Gilded Dragon Cuirass', tier: 5 }];
    for (let tier = 0; tier < HERO_ARMOUR_TINTS.length; tier++) {
      for (const item of samples) {
        const tint = equipmentArmourTint(item, tier)!;
        const [r, g, b] = rgbChannels(tint);
        const [sat, light] = hslOf(tint);
        expect(Math.max(r, g, b)).toBeGreaterThan(60); // never black
        expect(sat).toBeLessThanOrEqual(0.5); // never neon
        expect(light).toBeGreaterThanOrEqual(0.34);
        expect(light).toBeLessThanOrEqual(0.62);
      }
    }
  });
});

function heroAtlasFixture(): UnitAtlas {
  const counts = { stand: 4, walk: 8, attack: 4, cast: 4, hurt: 2, die: 4 };
  const sheet: UnitSheet = {
    frames: {},
    meta: {
      image: 'hero.png',
      size: { w: 1024, h: 1024 },
      thornvael: { contract: 1, unit: 'hero', directions: 16, cell: [48, 48], anims: counts, mask: 'hero-mask.png' },
    },
  };
  let k = 0;
  for (const [clip, n] of Object.entries(counts)) {
    for (let d = 0; d < 16; d++) {
      for (let f = 0; f < n; f++, k++) {
        sheet.frames[frameName('hero', clip, d, f)] = {
          frame: { x: (k % 21) * 48, y: Math.floor(k / 21) * 48, w: 48, h: 48 },
          sourceSize: { w: 48, h: 48 },
          anchor: { x: 0.5, y: 0.85 },
        };
      }
    }
  }
  expect(checkSheet(sheet)).toEqual([]);
  const texture = new Texture({ source: new TextureSource({ width: 2048, height: 2048 }) });
  return Reflect.construct(UnitAtlas, ['hero', texture, sheet]) as UnitAtlas;
}

describe('hero sprite armour channel', () => {
  it('paints the equipped item colour and repaints when the item changes', () => {
    const atlas = heroAtlasFixture();
    const sprite = new UnitSprite(atlas);
    const a = equipmentArmourTint(rusted, 2)!;
    const b = equipmentArmourTint(crown, 2)!;

    sprite.update(10, false, 0, 0, 2, 1, false, undefined, 0, true, 'sword', a);
    expect(sprite.inspect().colors[2]).toBe(a);

    sprite.update(10, false, 0, 0, 2, 1, false, undefined, 0, true, 'sword', b);
    expect(sprite.inspect().colors[2]).toBe(b);

    sprite.destroy();
    atlas.source.destroy(true);
  });

  it('keeps the tier tint when no item tint is supplied', () => {
    const atlas = heroAtlasFixture();
    const sprite = new UnitSprite(atlas);
    sprite.update(10, false, 0, 0, 4, 1, false, undefined, 0, true, 'sword');
    expect(sprite.inspect().colors[2]).toBe(HERO_ARMOUR_TINTS[4]);
    sprite.destroy();
    atlas.source.destroy(true);
  });
});
