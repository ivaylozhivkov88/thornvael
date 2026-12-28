import { afterEach, describe, expect, it } from 'vitest';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import sharp from 'sharp';
import { Sprite, Texture, TextureSource } from 'pixi.js';
import { checkSheet, frameName, type UnitSheet } from '../src/sprites/contract';
import type { AnimationPose } from '../src/sprites/combat-animation';
import { UnitAtlas, UnitSprite } from '../src/sprites/units';
import { Paket20HeroAtlas } from '../src/sprites/paket20-hero-atlas';
import {
  PAKET20_HERO_ANIM,
  PAKET20_HERO_CLIP_NAMES,
  PAKET20_HERO_GROUND_OFFSET,
  PAKET20_HERO_SCALE,
  paket20Actor,
  paket20Clip,
  paket20ClipFor,
  paket20DisplayPlacement,
  paket20EffectiveBaseline,
  paket20FrameIndex,
  paket20RowForSector,
  paket20SheetSize,
  type Paket20HeroClipName,
} from '../src/sprites/paket20-hero';
import type { Dir16Sex } from '../src/sprites/hero16';

const ROOT = resolve(import.meta.dirname, '..');
const pub = (rel: string) => resolve(ROOT, 'public', rel);
const MAX_BIN = 3 * 1024 * 1024;
const CELL = 320;
const ROWS = 16;
const SEXES: readonly Dir16Sex[] = ['male', 'female'];
const EXPECTED_FRAMES: Record<Paket20HeroClipName, number> = { idle: 4, walk: 8, run: 8, attack: 4, cast: 4, hurt: 2, die: 4 };

interface Decoded {
  width: number;
  height: number;
  hasAlpha: boolean;
  pink: number;
  strongPink: number;
  maxPink: number;
  alphaZeroPct: number;
  bottoms: number[];
}

const decodedCache = new Map<string, Decoded>();

async function decodeSheet(sex: Dir16Sex, clip: Paket20HeroClipName): Promise<Decoded> {
  const c = paket20Clip(sex, clip);
  const key = `${sex}:${clip}`;
  const cached = decodedCache.get(key);
  if (cached) return cached;
  const path = pub(c.file);
  const meta = await sharp(path).metadata();
  const { data, info } = await sharp(path).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width;
  const H = info.height;
  let pink = 0;
  let strongPink = 0;
  let maxPink = 0;
  let zero = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] === 0) {
      zero++;
      continue;
    }
    const m = (Math.min(data[i], data[i + 2]) - data[i + 1]) / 255;
    if (m > 0.35) pink++;
    if (m > 0.55) strongPink++;
    if (m > maxPink) maxPink = m;
  }
  // Native ground line per cell: last row with alpha >= 128.
  const bottoms: number[] = [];
  for (let r = 0; r < ROWS; r++) {
    for (let col = 0; col < c.cols; col++) {
      let b = -1;
      for (let y = CELL - 1; y >= 0 && b < 0; y--) {
        for (let x = 0; x < CELL; x++) {
          const o = ((r * CELL + y) * W + col * CELL + x) * 4;
          if (data[o + 3] >= 128) {
            b = y;
            break;
          }
        }
      }
      bottoms.push(b);
    }
  }
  const out: Decoded = {
    width: W,
    height: H,
    hasAlpha: Boolean(meta.hasAlpha),
    pink,
    strongPink,
    maxPink: Math.round(maxPink * 1000) / 1000,
    alphaZeroPct: zero / (W * H),
    bottoms,
  };
  decodedCache.set(key, out);
  return out;
}

describe('paket20 Claim 1 — hero / heroine manifest and sheets', () => {
  it('binds the multi-frame manifest to hero (male) and heroine (female), 16 directions, shared baseline 306', () => {
    expect(PAKET20_HERO_ANIM.paket).toBe(20);
    expect(PAKET20_HERO_ANIM.directions).toBe(16);
    expect(PAKET20_HERO_ANIM.directionOrder).toEqual([
      'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW', 'N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE',
    ]);
    expect(PAKET20_HERO_ANIM.cell).toEqual([320, 320]);
    expect(PAKET20_HERO_ANIM.baseline).toBe(306);
    expect(PAKET20_HERO_ANIM.pivot).toEqual([160, 306]);
    expect(PAKET20_HERO_SCALE).toBe(0.16);
    expect(paket20Actor('male').actorId).toBe('hero');
    expect(paket20Actor('female').actorId).toBe('heroine');
    expect(PAKET20_HERO_CLIP_NAMES).toEqual(['idle', 'walk', 'run', 'attack', 'cast', 'hurt', 'die']);
    const male = paket20Actor('male').clips;
    const female = paket20Actor('female').clips;
    for (const clip of PAKET20_HERO_CLIP_NAMES) {
      expect(male[clip].file).toBe(`art/paket20/hero-${clip}.webp`);
      expect(female[clip].file).toBe(`art/paket20/heroine-${clip}.webp`);
      for (const c of [male[clip], female[clip]]) {
        expect(c.frames, `${c.file} frames`).toBe(EXPECTED_FRAMES[clip]);
        expect(c.cols).toBe(EXPECTED_FRAMES[clip]);
        expect(c.rows).toBe(16);
        expect(c.loop).toBe(clip === 'idle' || clip === 'walk' || clip === 'run');
        expect(typeof c.ticksPerFrame).toBe('number');
        expect(c.ticksPerFrame).toBeGreaterThan(0);
      }
    }
    // Shared ground line: walk/idle/043 are natively 306; run keeps its native bottom and is shifted in code.
    expect(female.walk.nativeBaseline).toBe(306);
    expect(male.walk.nativeBaseline).toBe(306);
    expect(female.idle.nativeBaseline).toBe(306);
    expect(male.idle.nativeBaseline).toBe(306);
    for (const clip of ['attack', 'cast', 'hurt', 'die'] as const) {
      expect(female[clip].nativeBaseline).toBe(306);
      expect(male[clip].nativeBaseline).toBe(306);
      expect(female[clip].baselineShiftY).toBe(0);
      expect(male[clip].baselineShiftY).toBe(0);
    }
    expect(female.run.nativeBaseline).toBe(298);
    expect(female.run.baselineShiftY).toBe(8);
    expect(male.run.nativeBaseline).toBe(300);
    expect(male.run.baselineShiftY).toBe(6);
    for (const sex of SEXES) {
      for (const clip of PAKET20_HERO_CLIP_NAMES) {
        expect(paket20EffectiveBaseline(paket20Clip(sex, clip)), `${sex}/${clip} effective baseline`).toBe(306);
      }
    }
  });

  it('ships 14 alpha WebP sheets under 3 MiB with the expected grid', async () => {
    let total = 0;
    for (const sex of SEXES) {
      for (const clip of PAKET20_HERO_CLIP_NAMES) {
        const c = paket20Clip(sex, clip);
        const path = pub(c.file);
        expect(existsSync(path), c.file).toBe(true);
        const size = statSync(path).size;
        expect(size, `${c.file} size`).toBeLessThan(MAX_BIN);
        total += size;
        const [w, h] = paket20SheetSize(c);
        expect([w, h]).toEqual([c.cols * CELL, ROWS * CELL]);
        const d = await decodeSheet(sex, clip);
        expect(d.width, c.file).toBe(w);
        expect(d.height, c.file).toBe(h);
        expect(d.hasAlpha, `${c.file} alpha flag`).toBe(true);
        expect(d.alphaZeroPct, `${c.file} transparent share`).toBeGreaterThan(0.5);
      }
    }
    expect(total).toBeLessThan(14 * MAX_BIN);
  }, 120000);

  it('has no residual pink/magenta pixels in the decoded sheets', async () => {
    for (const sex of SEXES) {
      for (const clip of PAKET20_HERO_CLIP_NAMES) {
        const d = await decodeSheet(sex, clip);
        expect(d.pink, `${sex}/${clip} pink (m>0.35)`).toBe(0);
        expect(d.strongPink, `${sex}/${clip} strong pink (m>0.55)`).toBe(0);
        expect(d.maxPink, `${sex}/${clip} max magenta score`).toBeLessThan(0.25);
      }
    }
  }, 60000);

  it('keeps every cell on the shared ground line within 2 px after the programmatic shift', async () => {
    for (const sex of SEXES) {
      for (const clipName of PAKET20_HERO_CLIP_NAMES) {
        const clip = paket20Clip(sex, clipName);
        const d = await decodeSheet(sex, clipName);
        expect(d.bottoms.length).toBe(ROWS * clip.cols);
        for (const b of d.bottoms) {
          expect(b, `${sex}/${clipName} decoded bottom`).toBe(clip.nativeBaseline);
          const effective = b + clip.baselineShiftY;
          expect(effective, `${sex}/${clipName} effective bottom`).toBeLessThanOrEqual(306);
          expect(effective, `${sex}/${clipName} effective bottom`).toBeGreaterThanOrEqual(304);
        }
      }
    }
  }, 60000);
});

describe('paket20 Claim 1 — direction mapping, clip selection, frame timing and baseline placement', () => {
  it('maps DIR16 sectors onto paket-20 rows', () => {
    expect([0, 4, 8, 12, 15, 1].map(paket20RowForSector)).toEqual([0, 12, 8, 4, 1, 15]);
    expect(paket20RowForSector(-1)).toBe(1);
    expect(paket20RowForSector(17)).toBe(15);
  });

  it('selects the hero clip from pose, movement and the run toggle', () => {
    expect(paket20ClipFor({ poseClip: undefined, moving: false })).toBe('idle');
    expect(paket20ClipFor({ poseClip: 'stand', moving: false })).toBe('idle');
    expect(paket20ClipFor({ poseClip: 'walk', moving: true })).toBe('walk');
    expect(paket20ClipFor({ poseClip: 'walk', moving: true, running: true })).toBe('run');
    expect(paket20ClipFor({ poseClip: 'walk', moving: false, running: true })).toBe('idle');
    expect(paket20ClipFor({ poseClip: 'attack', moving: false })).toBe('attack');
    expect(paket20ClipFor({ poseClip: 'cast', moving: false })).toBe('cast');
    expect(paket20ClipFor({ poseClip: 'special', moving: false })).toBe('cast');
    expect(paket20ClipFor({ poseClip: 'hurt', moving: false })).toBe('hurt');
    expect(paket20ClipFor({ poseClip: 'die', moving: false })).toBe('die');
    expect(paket20ClipFor({ poseClip: 'block', moving: false })).toBe('idle');
  });

  it('loops walk/run/idle on the sub-tick clock and clamps attack/cast/hurt/die', () => {
    const walk = paket20Clip('male', 'walk');
    const run = paket20Clip('female', 'run');
    const idle = paket20Clip('male', 'idle');
    expect(paket20FrameIndex('walk', walk, false, 0, 99, 'stand')).toBe(0);
    expect(paket20FrameIndex('walk', walk, true, 0, 0, 'walk')).toBe(0);
    expect(paket20FrameIndex('walk', walk, true, 0, 2, 'walk')).toBe(1);
    expect(paket20FrameIndex('walk', walk, true, 0, 15.9, 'walk')).toBe(7);
    expect(paket20FrameIndex('walk', walk, true, 0, 16, 'walk')).toBe(0);
    expect(paket20FrameIndex('run', run, true, 0, 0.5, 'walk')).toBe(0);
    expect(paket20FrameIndex('run', run, true, 0, 1, 'walk')).toBe(1);
    expect(paket20FrameIndex('run', run, true, 0, 8, 'walk')).toBe(0);
    expect(paket20FrameIndex('idle', idle, false, 0, 0, 'stand')).toBe(0);
    expect(paket20FrameIndex('idle', idle, false, 0, 12, 'stand')).toBe(1);
    expect(paket20FrameIndex('idle', idle, false, 0, 48, 'stand')).toBe(0);
    const attack = paket20Clip('male', 'attack');
    expect(paket20FrameIndex('attack', attack, false, 0, 50, 'attack')).toBe(0);
    expect(paket20FrameIndex('attack', attack, false, 3, 50, 'attack')).toBe(1);
    expect(paket20FrameIndex('attack', attack, false, 6, 50, 'attack')).toBe(3);
    expect(paket20FrameIndex('attack', attack, false, 99, 50, 'attack')).toBe(3);
    expect(paket20FrameIndex('attack', attack, false, -3, 50, 'attack')).toBe(0);
    const cast = paket20Clip('male', 'cast');
    expect(paket20FrameIndex('cast', cast, false, 2, 0, 'cast')).toBe(1);
    expect(paket20FrameIndex('cast', cast, false, 6, 0, 'special')).toBe(3);
    const hurt = paket20Clip('female', 'hurt');
    expect(paket20FrameIndex('hurt', hurt, false, 0, 0, 'hurt')).toBe(0);
    expect(paket20FrameIndex('hurt', hurt, false, 2, 0, 'hurt')).toBe(1);
    expect(paket20FrameIndex('hurt', hurt, false, 9, 0, 'hurt')).toBe(1);
    const die = paket20Clip('male', 'die');
    expect(paket20FrameIndex('die', die, false, 0, 0, 'die')).toBe(0);
    expect(paket20FrameIndex('die', die, false, 3, 0, 'die')).toBe(1);
    expect(paket20FrameIndex('die', die, false, 6, 0, 'die')).toBe(2);
    expect(paket20FrameIndex('die', die, false, 30, 0, 'die')).toBe(3);
  });

  it('anchors run clips on their native bottom row so 306 is the shared display line', () => {
    const walkP = paket20DisplayPlacement(paket20Clip('male', 'walk'));
    const runP = paket20DisplayPlacement(paket20Clip('male', 'run'));
    const runF = paket20DisplayPlacement(paket20Clip('female', 'run'));
    // Native bottom edge lands on the hero16 feet line for every clip.
    for (const p of [walkP, runP, runF]) {
      expect(p.scale).toBe(0.16);
      expect(p.x).toBe(-160 * 0.16);
    }
    expect(walkP.y + (306 + 1) * 0.16).toBeCloseTo(PAKET20_HERO_GROUND_OFFSET, 6);
    expect(runP.y + (300 + 1) * 0.16).toBeCloseTo(PAKET20_HERO_GROUND_OFFSET, 6);
    expect(runF.y + (298 + 1) * 0.16).toBeCloseTo(PAKET20_HERO_GROUND_OFFSET, 6);
    // Equivalent source shift vs the shared row 306: hero run +6 px, heroine run +8 px (drawn lower).
    expect(runP.y - walkP.y).toBeCloseTo(6 * 0.16, 6);
    expect(runF.y - walkP.y).toBeCloseTo(8 * 0.16, 6);
    expect(runP.shiftY).toBe(6);
    expect(runF.shiftY).toBe(8);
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

function fakePaket20Atlas(sex: Dir16Sex): Paket20HeroAtlas {
  const sheets: Partial<Record<Paket20HeroClipName, { base: Texture; frames: Texture[] }>> = {};
  for (const clip of PAKET20_HERO_CLIP_NAMES) {
    const c = paket20Clip(sex, clip);
    const base = new Texture({ source: new TextureSource({ width: c.frames * CELL, height: ROWS * CELL }) });
    const frames = Array.from({ length: 16 * c.frames }, () => new Texture({ source: base.source }));
    sheets[clip] = { base, frames };
  }
  return Paket20HeroAtlas.forTest(sex, sheets);
}

const originalPaket20Loader = UnitSprite.paket20Loader;
const originalHero16Loader = UnitSprite.hero16Loader;
afterEach(() => {
  UnitSprite.paket20Loader = originalPaket20Loader;
  UnitSprite.hero16Loader = originalHero16Loader;
});

async function flush(): Promise<void> {
  await Promise.resolve();
  await Promise.resolve();
}

const poseOf = (clip: AnimationPose['clip'], age: number): AnimationPose => ({ clip, frame: 0, age, finished: false, unresolved: false });

describe('paket20 Claim 1 — UnitSprite uses the new hero / heroine clips and falls back', () => {
  it('plays idle/walk/run/attack/cast/hurt/die for the heroine with sectors and placement', async () => {
    const female = fakePaket20Atlas('female');
    const requested: Dir16Sex[] = [];
    UnitSprite.paket20Loader = async (sex) => {
      requested.push(sex);
      return female;
    };
    const atlas = heroAtlasFixture();
    const sprite = new UnitSprite(atlas);
    sprite.setHero16([]);
    const opts = { female: true, running: false };
    // Standing, sim dir 4 = south -> sector 0 -> paket-20 row 0. Tick 0 -> idle frame 0.
    sprite.update(0, false, 4, 0, 0, 1, false, undefined, 0, true, 'sword', 0, false, opts);
    await flush();
    sprite.update(0, false, 4, 0, 0, 1, false, undefined, 0, true, 'sword', 0, false, opts);
    expect(requested).toEqual(['female']);
    let p = sprite.inspect().paket20;
    expect(p).toMatchObject({ active: true, sex: 'female', clip: 'idle', sector: 0, animFrame: 0, frameCount: 4 });
    expect(sprite.inspect().hero16.active).toBe(false);
    expect(sprite.layers.every((l) => !l.visible)).toBe(true);
    const pSprite = sprite.children[0] as Sprite;
    expect(pSprite.visible).toBe(true);
    expect(pSprite.y).toBeCloseTo(paket20DisplayPlacement(paket20Clip('female', 'idle')).y, 6);

    // Walk east: sim dir 0 -> sector 4 -> paket-20 row 12; frame advances on the sub-tick clock.
    sprite.update(11, true, 0, 0, 0, 1, false, poseOf('walk', 0), 0, true, 'sword', 0, false, opts);
    p = sprite.inspect().paket20;
    expect(p).toMatchObject({ active: true, clip: 'walk', sector: 4, frameCount: 8 });
    expect(pSprite.y).toBeCloseTo(paket20DisplayPlacement(paket20Clip('female', 'walk')).y, 6);
    sprite.update(13, true, 0, 0, 0, 1, false, poseOf('walk', 2), 0, true, 'sword', 0, false, opts);
    p = sprite.inspect().paket20;
    expect(p.clip).toBe('walk');
    expect(p.animFrame).toBeGreaterThanOrEqual(1);

    // Run north: sim dir 12 -> sector 8; run sheet native 298 is drawn 8 source px lower (shift).
    sprite.update(15, true, 12, 0, 0, 1, false, poseOf('walk', 0), 0, true, 'sword', 0, false, { female: true, running: true });
    p = sprite.inspect().paket20;
    expect(p).toMatchObject({ active: true, clip: 'run', sector: 8, frameCount: 8 });
    expect(pSprite.y).toBeCloseTo(paket20DisplayPlacement(paket20Clip('female', 'run')).y, 6);
    expect(pSprite.y - paket20DisplayPlacement(paket20Clip('female', 'walk')).y).toBeCloseTo(8 * 0.16, 6);

    // Attack: confirmed pose age drives the 4-frame one-shot.
    sprite.update(20, false, 0, 0, 0, 1, false, poseOf('attack', 3), 0, true, 'sword', 0, false, opts);
    p = sprite.inspect().paket20;
    expect(p).toMatchObject({ clip: 'attack', frameCount: 4, animFrame: 1, sector: 4 });
    sprite.update(25, false, 0, 0, 0, 1, false, poseOf('attack', 8), 0, true, 'sword', 0, false, opts);
    expect(sprite.inspect().paket20.animFrame).toBe(3);
    sprite.update(26, false, 4, 0, 0, 1, false, poseOf('cast', 4), 0, true, 'staff', 0, false, opts);
    expect(sprite.inspect().paket20).toMatchObject({ clip: 'cast', frameCount: 4, animFrame: 2, sector: 0 });
    sprite.update(27, false, 4, 0, 0, 1, false, poseOf('hurt', 2), 0, true, 'sword', 0, false, opts);
    expect(sprite.inspect().paket20).toMatchObject({ clip: 'hurt', frameCount: 2, animFrame: 1 });
    sprite.update(40, false, 4, 0, 0, 1, false, poseOf('die', 30), 0, true, 'sword', 0, false, opts);
    expect(sprite.inspect().paket20).toMatchObject({ clip: 'die', frameCount: 4, animFrame: 3 });
    // Standing again returns to the idle loop; sector 8 is still north.
    sprite.update(45, false, 12, 0, 0, 1, false, undefined, 0, true, 'sword', 0, false, opts);
    expect(sprite.inspect().paket20).toMatchObject({ clip: 'idle', sector: 8, frameCount: 4 });
    sprite.destroy();
    atlas.source.destroy(true);
    female.destroy();
  });

  it('plays the male hero clips from the male loader and keeps stone tint on the new sprite', async () => {
    const male = fakePaket20Atlas('male');
    UnitSprite.paket20Loader = async (sex) => (sex === 'male' ? male : null);
    const atlas = heroAtlasFixture();
    const sprite = new UnitSprite(atlas);
    sprite.setHero16([]);
    const opts = { female: false, running: true };
    sprite.update(3, true, 4, 0, 0, 1, false, poseOf('walk', 0), 0, true, 'sword', 0, false, opts);
    await flush();
    sprite.update(3, true, 4, 0, 0, 1, false, poseOf('walk', 0), 0, true, 'sword', 0, false, opts);
    expect(sprite.inspect().paket20).toMatchObject({ active: true, sex: 'male', clip: 'run', sector: 0, frameCount: 8 });
    const pSprite = sprite.children[0] as Sprite;
    // Male run native 300: 6 source px lower than walk.
    expect(pSprite.y - paket20DisplayPlacement(paket20Clip('male', 'walk')).y).toBeCloseTo(6 * 0.16, 6);
    sprite.update(4, false, 4, 0, 0, 1, true, undefined, 0, true, 'sword', 0, false, { female: false, running: false });
    expect(pSprite.tint).toBe(0x8a8a8a);
    expect(sprite.inspect().paket20.clip).toBe('idle');
    sprite.destroy();
    atlas.source.destroy(true);
    male.destroy();
  });

  it('falls back to the hero16 layer stack / legacy body when the paket 20 sheets are missing', async () => {
    const requested: Dir16Sex[] = [];
    UnitSprite.paket20Loader = async (sex) => {
      requested.push(sex);
      return null;
    };
    const atlas = heroAtlasFixture();
    const sprite = new UnitSprite(atlas);
    sprite.setHero16([]);
    sprite.update(10, false, 4, 0, 0, 1, false, undefined, 0, true, 'sword', 0, false, { female: true });
    await flush();
    sprite.update(11, false, 4, 0, 0, 1, false, undefined, 0, true, 'sword', 0, false, { female: true });
    expect(requested).toEqual(['female']);
    expect(sprite.inspect().paket20).toMatchObject({ active: false, clip: null });
    expect(sprite.layers[0]!.visible).toBe(true);
    // Setting a new sex after a failed load is allowed; a loaded atlas is never requested again.
    sprite.update(12, false, 4, 0, 0, 1, false, undefined, 0, true, 'sword', 0, false, { female: false });
    await flush();
    expect(requested).toEqual(['female', 'male']);
  });

  it('keeps the old hero16 visuals when only paket 20 fallback is unavailable and vice versa', async () => {
    // Without paket 20 the hero16 path is untouched.
    UnitSprite.paket20Loader = async () => null;
    const oldFallback = readFileSync(pub('art/paket12/anim.json'), 'utf8');
    expect(oldFallback.length).toBeGreaterThan(1000);
    const atlas = heroAtlasFixture();
    const sprite = new UnitSprite(atlas);
    sprite.setHero16([]);
    sprite.update(10, true, 4, 0, 0, 1, false, poseOf('walk', 0), 0, true, 'sword', 0, false, { female: false });
    await flush();
    expect(sprite.inspect().paket20.active).toBe(false);
    expect(sprite.layers[0]!.visible).toBe(true);
    sprite.destroy();
    atlas.source.destroy(true);
  });
});
