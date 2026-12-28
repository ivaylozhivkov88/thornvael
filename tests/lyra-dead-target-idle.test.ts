import { afterEach, describe, expect, it } from 'vitest';
import { Texture, TextureSource } from 'pixi.js';
import type { AnimationPose } from '../src/sprites/combat-animation';
import { checkSheet, frameName, type UnitSheet } from '../src/sprites/contract';
import { PAKET20_HERO_CLIP_NAMES, paket20Clip, paket20FrameIndex, type Paket20HeroClipName } from '../src/sprites/paket20-hero';
import { Paket20HeroAtlas } from '../src/sprites/paket20-hero-atlas';
import { secondaryMotion, UnitAtlas, UnitSprite } from '../src/sprites/units';

const CELL = 320;
const ROWS = 16;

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

function fakeFemalePaket20Atlas(): Paket20HeroAtlas {
  const sheets: Partial<Record<Paket20HeroClipName, { base: Texture; frames: Texture[] }>> = {};
  for (const clip of PAKET20_HERO_CLIP_NAMES) {
    const c = paket20Clip('female', clip);
    const base = new Texture({ source: new TextureSource({ width: c.frames * CELL, height: ROWS * CELL }) });
    const frames = Array.from({ length: 16 * c.frames }, () => new Texture({ source: base.source }));
    sheets[clip] = { base, frames };
  }
  return Paket20HeroAtlas.forTest('female', sheets);
}

const originalPaket20Loader = UnitSprite.paket20Loader;
afterEach(() => {
  UnitSprite.paket20Loader = originalPaket20Loader;
});

async function flush(): Promise<void> {
  await Promise.resolve();
  await Promise.resolve();
}

const poseOf = (clip: AnimationPose['clip'], age: number): AnimationPose => ({ clip, frame: 0, age, finished: false, unresolved: false });

describe('Lyra calm idle & no attack sway', () => {
  it('uses a calm idle ticksPerFrame (>= 12) for both heroine and hero', () => {
    const femaleIdle = paket20Clip('female', 'idle');
    const maleIdle = paket20Clip('male', 'idle');
    expect(femaleIdle.ticksPerFrame).toBeGreaterThanOrEqual(12);
    expect(maleIdle.ticksPerFrame).toBeGreaterThanOrEqual(12);
  });

  it('keeps idle frame steady across short tick intervals', () => {
    const femaleIdle = paket20Clip('female', 'idle');
    const maleIdle = paket20Clip('male', 'idle');
    expect(femaleIdle.holdFrame).toBe(0);
    for (const t of [0, 6, 12, 24, 48, 100]) {
      expect(paket20FrameIndex('idle', femaleIdle, false, 0, t, 'stand')).toBe(0);
    }
    expect(paket20FrameIndex('idle', maleIdle, false, 0, 12, 'stand')).toBe(1);
  });

  it('disables programmatic secondaryMotion scale warping during paket20 idle, walk, and attack', async () => {
    const female = fakeFemalePaket20Atlas();
    UnitSprite.paket20Loader = async (sex) => (sex === 'female' ? female : null);
    const atlas = heroAtlasFixture();
    const sprite = new UnitSprite(atlas);
    sprite.setHero16([]);
    sprite.scale.set(1.25, 1.25);
    const opts = { female: true, running: false };

    sprite.update(0, false, 4, 0, 0, 1, false, poseOf('stand', 0), 0, true, 'bow', 0, false, opts);
    await flush();
    sprite.update(10, false, 4, 0, 0, 1, false, poseOf('stand', 0), 0, true, 'bow', 0, false, opts);
    expect(sprite.inspect().paket20.active).toBe(true);
    expect(sprite.scale.x).toBe(1.25);
    expect(sprite.scale.y).toBe(1.25);

    sprite.update(11, true, 0, 0, 0, 1, false, poseOf('walk', 2), 0, true, 'bow', 0, false, opts);
    expect(sprite.inspect().paket20.clip).toBe('walk');
    expect(sprite.scale.x).toBe(1.25);
    expect(sprite.scale.y).toBe(1.25);

    sprite.update(20, false, 0, 0, 0, 1, false, poseOf('attack', 1), 0, true, 'bow', 0, false, opts);
    expect(sprite.inspect().paket20.clip).toBe('attack');
    expect(sprite.scale.x).toBe(1.25);
    expect(sprite.scale.y).toBe(1.25);

    sprite.destroy();
    atlas.source.destroy(true);
    female.destroy();
  });

  it('keeps secondaryMotion stand breathing subtle', () => {
    const m = secondaryMotion({ clip: 'stand', frame: 0 }, 10, false, 0);
    expect(Math.abs(m.scaleX - 1)).toBeLessThanOrEqual(0.01);
    expect(Math.abs(m.scaleY - 1)).toBeLessThanOrEqual(0.02);
  });
});
