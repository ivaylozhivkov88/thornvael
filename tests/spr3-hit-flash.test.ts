import { describe, expect, it } from 'vitest';
import { Texture, TextureSource } from 'pixi.js';
import { checkSheet, frameName, type UnitSheet } from '../src/sprites/contract';
import { UnitAtlas, UnitSprite, hitFlashDecay } from '../src/sprites/units';
import type { AnimationPose } from '../src/sprites/combat-animation';

function atlas(): UnitAtlas {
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
  for (const [clip, n] of Object.entries(counts))
    for (let d = 0; d < 16; d++) for (let f = 0; f < n; f++, k++)
      sheet.frames[frameName('hero', clip, d, f)] = { frame: { x: (k % 21) * 48, y: Math.floor(k / 21) * 48, w: 48, h: 48 } };
  expect(checkSheet(sheet)).toEqual([]);
  const texture = new Texture({ source: new TextureSource({ width: 2048, height: 2048 }) });
  return Reflect.construct(UnitAtlas, ['hero', texture, sheet]) as UnitAtlas;
}

const pose = (clip: AnimationPose['clip'], frame: number): AnimationPose =>
  ({ clip, frame, age: frame * 3, finished: false, unresolved: false });

describe('SPR3: hitFlashDecay', () => {
  it('decays 0.82 per tick with the tick delta clamped to [0,3]', () => {
    expect(hitFlashDecay(1, 1)).toBeCloseTo(0.82);
    expect(hitFlashDecay(1, 2)).toBeCloseTo(0.82 * 0.82);
    expect(hitFlashDecay(1, 10)).toBeCloseTo(Math.pow(0.82, 3));
    expect(hitFlashDecay(0.8, 0)).toBeCloseTo(0.8);
    expect(hitFlashDecay(0.8, -2)).toBeCloseTo(0.8);
  });
});

describe('SPR3: UnitSprite additive hit flash', () => {
  it('flashes on hurt entry, decays over ticks, and preserves layer tints', () => {
    const a = atlas();
    const s = new UnitSprite(a);
    const layerTintBefore = s.layers[0]!.tint;

    s.update(10, false, 0, 1, 3, 2, false, pose('stand', 0));
    const flash = () => (s as unknown as { flashSprite: { visible: boolean; alpha: number } | null }).flashSprite;
    expect(flash()?.visible).toBe(false);

    // Hurt entry (frame 0): additive silhouette appears at 0.85 alpha.
    s.update(11, false, 0, 1, 3, 2, false, pose('hurt', 0));
    expect(flash()?.visible).toBe(true);
    expect(flash()!.alpha).toBeCloseTo(0.85);
    // Status/palette tints untouched by the flash overlay.
    expect(s.layers[0]!.tint).toBe(layerTintBefore);

    // Decay across subsequent ticks until it disappears (<0.02 threshold).
    s.update(12, false, 0, 1, 3, 2, false, pose('hurt', 1));
    expect(flash()!.alpha).toBeLessThan(0.85);
    expect(flash()!.alpha).toBeGreaterThan(0.5);
    for (let t = 13; t < 40; t++) s.update(t, false, 0, 1, 3, 2, false, pose('stand', 0));
    expect(flash()?.visible).toBe(false);

    // Re-entering hurt retriggers the flash.
    s.update(41, false, 0, 1, 3, 2, false, pose('hurt', 0));
    expect(flash()?.visible).toBe(true);

    s.destroy();
    a.source.destroy(true);
  });

  it('stone units never flash', () => {
    const a = atlas();
    const s = new UnitSprite(a);
    s.update(5, false, 0, 1, 3, 2, true, pose('hurt', 0));
    const flash = (s as unknown as { flashSprite: { visible: boolean } | null }).flashSprite;
    expect(flash?.visible ?? false).toBe(false);
    s.destroy();
    a.source.destroy(true);
  });
});
