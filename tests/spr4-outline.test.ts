import { describe, expect, it } from 'vitest';
import { Texture, TextureSource } from 'pixi.js';
import { checkSheet, frameName, type UnitSheet } from '../src/sprites/contract';
import { UnitAtlas, UnitSprite, outlineSpecFor, type BossSpriteDef } from '../src/sprites/units';

function atlas(unit: string): UnitAtlas {
  const counts = { stand: 4, walk: 8, attack: 4, cast: 4, hurt: 2, die: 4 };
  const sheet: UnitSheet = {
    frames: {},
    meta: {
      image: `${unit}.png`,
      size: { w: 1024, h: 1024 },
      thornvael: { contract: 1, unit, directions: 16, cell: [48, 48], anims: counts, mask: `${unit}-mask.png` },
    },
  };
  let k = 0;
  for (const [clip, n] of Object.entries(counts))
    for (let d = 0; d < 16; d++) for (let f = 0; f < n; f++, k++)
      sheet.frames[frameName(unit, clip, d, f)] = { frame: { x: (k % 21) * 48, y: Math.floor(k / 21) * 48, w: 48, h: 48 } };
  expect(checkSheet(sheet)).toEqual([]);
  const texture = new Texture({ source: new TextureSource({ width: 2048, height: 2048 }) });
  return Reflect.construct(UnitAtlas, [unit, texture, sheet]) as UnitAtlas;
}

const bossDef = { signatureColor: 0x228b22 } as BossSpriteDef;

type OutlineInternals = {
  outlineRequested: boolean;
  outlineDestroyed: boolean;
  outlineFilter: unknown;
};
const internals = (s: UnitSprite) => s as unknown as OutlineInternals;

describe('SPR4: outlineSpecFor', () => {
  it('marks the hero with a thin, clean gold outline (look addendum 2)', () => {
    expect(outlineSpecFor(true)).toEqual({ thickness: 1, color: 0xf2c14e, alpha: 0.55, quality: 0.15 });
  });

  it('marks bosses thicker in their signature colour', () => {
    expect(outlineSpecFor(false, bossDef)).toEqual({ thickness: 3, color: 0x228b22, alpha: 1, quality: 0.15 });
  });

  it('leaves regular monsters and townsfolk unfiltered', () => {
    expect(outlineSpecFor(false)).toBeNull();
  });
});

describe('SPR4: UnitSprite outline request', () => {
  it('requests the lazy filter for a hero unit and cleans up on destroy', async () => {
    const a = atlas('hero');
    const s = new UnitSprite(a);
    s.update(0, false, 0, 0, 0, 1, false, undefined, 0, true, 'sword');
    expect(internals(s).outlineRequested).toBe(true);
    // The lazy pixi-filters import may or may not resolve off-DOM; either way
    // destroy must be safe before and after the promise settles.
    await Promise.resolve();
    s.destroy();
    expect(internals(s).outlineDestroyed).toBe(true);
    expect(internals(s).outlineFilter).toBeNull();
    expect(s.inspect().outline).toBe(false);
    a.source.destroy(true);
  });

  it('never requests the filter for a regular monster', () => {
    const a = atlas('imp');
    const s = new UnitSprite(a);
    s.update(0, false, 0, 1, 3, 2, false);
    expect(internals(s).outlineRequested).toBe(false);
    s.destroy();
    a.source.destroy(true);
  });
});
