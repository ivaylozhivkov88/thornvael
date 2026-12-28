import { describe, expect, it } from 'vitest';
import {
  HERO_CLASS_ANIM,
  heroClassClipResolve,
  heroClassDisplayPlacement,
  heroClassFrameIndex,
  heroClassKeyFor,
  heroClassSheetSize,
  type HeroClassActorManifest,
  type HeroClassClipManifest,
} from '../src/sprites/hero-class-anim';

const sampleIdle: HeroClassClipManifest = {
  file: 'art/hero-classes/archer-f-idle.webp',
  cols: 1,
  rows: 16,
  frames: 1,
  ticksPerFrame: 12,
  loop: true,
  nativeBaseline: 306,
  baselineShiftY: 0,
};

const sampleActor: HeroClassActorManifest = {
  label: 'Sample Archer',
  portrait: 'townart/portrait-archer-f.png',
  clips: { idle: sampleIdle },
};

describe('portrait-matched hero class animation engine', () => {
  it('keeps the manifest contract intact (16 directions, 320px cell, baseline 306, scale 0.16)', () => {
    expect(HERO_CLASS_ANIM.directions).toBe(16);
    expect(HERO_CLASS_ANIM.cell).toEqual([320, 320]);
    expect(HERO_CLASS_ANIM.pivot).toEqual([160, 306]);
    expect(HERO_CLASS_ANIM.baseline).toBe(306);
    expect(HERO_CLASS_ANIM.scale).toBe(0.16);
  });

  it('returns null from heroClassKeyFor when cls is omitted or actor is not yet shipped', () => {
    expect(heroClassKeyFor(undefined, true)).toBeNull();
    expect(heroClassKeyFor(2, undefined)).toBeNull();
    expect(heroClassKeyFor(99, true)).toBeNull();
    // Until archer-f-idle.webp lands (pending image quota reset), heroClassKeyFor safely stays null.
    expect(heroClassKeyFor(2, true)).toBeNull();
  });

  it('resolves missing clips inside the same actor and aligns baseline 306', () => {
    expect(heroClassClipResolve(sampleActor, 'idle')?.name).toBe('idle');
    expect(heroClassClipResolve(sampleActor, 'walk')?.name).toBe('idle');
    expect(heroClassClipResolve(sampleActor, 'run')?.name).toBe('idle');
    expect(heroClassClipResolve(sampleActor, 'attack')?.name).toBe('idle');
    expect(heroClassSheetSize(sampleIdle)).toEqual([320, 5120]);
    expect(heroClassFrameIndex('idle', sampleIdle, false, 0, 50, 'stand')).toBe(0);
    expect(heroClassDisplayPlacement(sampleIdle).y).toBeCloseTo(3.6 - 307 * 0.16, 6);
  });

  it('honours holdFrame on multi-frame looping clips', () => {
    const held: HeroClassClipManifest = { ...sampleIdle, cols: 8, frames: 8, holdFrame: 0 };
    for (const t of [0, 4, 12, 48, 120]) {
      expect(heroClassFrameIndex('idle', held, false, 0, t, 'stand')).toBe(0);
    }
  });
});
