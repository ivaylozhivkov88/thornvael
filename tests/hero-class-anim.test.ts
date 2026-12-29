import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  HERO_CLASS_ANIM,
  heroClassActor,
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

  it('maps shipped archer-f actor and validates archer-f-idle.webp (320x5120 WebP)', () => {
    expect(heroClassKeyFor(undefined, true)).toBeNull();
    expect(heroClassKeyFor(2, undefined)).toBeNull();
    expect(heroClassKeyFor(99, true)).toBeNull();
    expect(heroClassKeyFor(2, true)).toBe('archer-f');

    const sheetPath = resolve(import.meta.dirname, '../public/art/hero-classes/archer-f-idle.webp');
    expect(existsSync(sheetPath)).toBe(true);
    const bytes = readFileSync(sheetPath);
    expect(bytes.subarray(0, 4).toString('ascii')).toBe('RIFF');
    expect(bytes.subarray(8, 12).toString('ascii')).toBe('WEBP');
    const chunk = bytes.subarray(12, 16).toString('ascii');
    const size =
      chunk === 'VP8X'
        ? [1 + bytes.readUIntLE(24, 3), 1 + bytes.readUIntLE(27, 3)]
        : chunk === 'VP8L'
          ? [(bytes.readUInt32LE(21) & 0x3fff) + 1, ((bytes.readUInt32LE(21) >> 14) & 0x3fff) + 1]
          : [bytes.readUInt16LE(26) & 0x3fff, bytes.readUInt16LE(28) & 0x3fff];
    expect(size).toEqual([320, 5120]);

    const actor = heroClassActor('archer-f');
    expect(actor).not.toBeNull();
    expect(heroClassClipResolve(actor!, 'walk')?.name).toBe('walk');
    const walkPath = resolve(import.meta.dirname, '../public/art/hero-classes/archer-f-walk.webp');
    expect(existsSync(walkPath)).toBe(true);
    const wb = readFileSync(walkPath);
    expect(wb.subarray(0, 4).toString('ascii')).toBe('RIFF');
    expect(wb.subarray(8, 12).toString('ascii')).toBe('WEBP');
    const wChunk = wb.subarray(12, 16).toString('ascii');
    const wSize =
      wChunk === 'VP8X'
        ? [1 + wb.readUIntLE(24, 3), 1 + wb.readUIntLE(27, 3)]
        : wChunk === 'VP8L'
          ? [(wb.readUInt32LE(21) & 0x3fff) + 1, ((wb.readUInt32LE(21) >> 14) & 0x3fff) + 1]
          : [wb.readUInt16LE(26) & 0x3fff, wb.readUInt16LE(28) & 0x3fff];
    expect(wSize).toEqual([2560, 5120]);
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
