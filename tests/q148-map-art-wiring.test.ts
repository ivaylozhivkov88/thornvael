import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { LOADING_SCENES } from '../src/loadingscreen';
import { MODERN_OBJECT_FRAMES, MODERN_ZONE_DECOR, sceneryPlacement } from '../src/terrain';
import type { GameMap } from '../src/map';

const ROOT = resolve(import.meta.dirname, '..');
const ATLASES: Record<string, { frames: Record<string, unknown> }> = {
  wave3: JSON.parse(readFileSync(resolve(ROOT, 'public/objects/wave3-objects.json'), 'utf8')),
  story: JSON.parse(readFileSync(resolve(ROOT, 'public/props-story/props-story.json'), 'utf8')),
  nature: JSON.parse(readFileSync(resolve(ROOT, 'public/objects/nature-props.json'), 'utf8')),
  wave2: JSON.parse(readFileSync(resolve(ROOT, 'public/props-wave2/props-wave2.json'), 'utf8')),
};

describe('Q148 map art wiring', () => {
  it('every remapped old object frame points at a real frame in a modern atlas', () => {
    const refs = [
      ...Object.values(MODERN_OBJECT_FRAMES),
      ...Object.values(MODERN_ZONE_DECOR).flat(),
    ];
    expect(refs.length).toBeGreaterThan(45);
    for (const ref of refs) {
      expect(ATLASES[ref.sheet], `unknown sheet ${ref.sheet}`).toBeTruthy();
      expect(ATLASES[ref.sheet]!.frames[ref.key], `missing frame ${ref.sheet}:${ref.key}`).toBeTruthy();
      expect(ref.scale).toBeGreaterThan(0);
    }
  });

  it('remaps old frame names to painted wave3/story/nature atlases instead of objects.png', () => {
    const map: GameMap = { w: 8, h: 8, terrain: new Uint8Array(64), height: new Uint8Array(64), light: new Uint8Array(64).fill(255), blocked: new Uint8Array(64), objects: [] };
    const cases: Array<[string, string, string]> = [
      ['ruins/arch', 'wave3', 'ruins/stone-arch'],
      ['bones/ribcage', 'wave3', 'bones/ribcage'],
      ['highland/oak', 'nature', 'nature/oak'],
      ['highland/gorse', 'nature', 'nature/bush'],
      ['highland/standing-stone', 'story', 'story/boundary-obelisk'],
      ['camp/fire', 'nature', 'nature/campfire'],
      ['bones/tombstone', 'wave2', 'graves/tombstone'],
    ];
    for (const [oldFrame, sheet, key] of cases) {
      const p = sceneryPlacement(map, { kind: 0, x: 3, y: 3, frame: oldFrame });
      expect(p, oldFrame).not.toBeNull();
      expect(p!.sheet).toBe(sheet);
      expect(p!.frame).toBe(key);
    }
  });

  it('loading rotation contains only modern 16:9 slides and decoded loading screens that exist on disk', () => {
    expect(LOADING_SCENES.length).toBe(17);
    for (const scene of LOADING_SCENES) {
      expect(
        scene.src.startsWith('art/slides/slide_') || scene.src.startsWith('art/loading-screens/loading-'),
      ).toBe(true);
      expect(existsSync(resolve(ROOT, 'public', scene.src)), scene.src).toBe(true);
    }
    const shell = readFileSync(resolve(ROOT, 'src/shell.ts'), 'utf8');
    expect(shell).not.toContain('loadscreens/load-map');
  });
});
