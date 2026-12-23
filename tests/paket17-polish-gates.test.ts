import { afterEach, describe, expect, it, vi } from 'vitest';
import { Texture, TextureSource } from 'pixi.js';
import { pitchRangeForCue, sampleCuePlaybackRate } from '../src/audio';
import { CombatFeelSystem } from '../src/feel';
import { createFxConfig } from '../src/fx/config';
import { RegionGradeSystem } from '../src/fx/region-grade';
import { checkSheet, frameName, type UnitSheet } from '../src/sprites/contract';
import { UnitAtlas, UnitSprite } from '../src/sprites/units';
import { loadUxSettings } from '../src/ui-extra/settings-panel';
import { VfxSystem } from '../src/vfx';

function makeHeroAtlas(): UnitAtlas {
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
        };
      }
    }
  }
  expect(checkSheet(sheet)).toEqual([]);
  const texture = new Texture({ source: new TextureSource({ width: 2048, height: 2048 }) });
  return Reflect.construct(UnitAtlas, ['hero', texture, sheet]) as UnitAtlas;
}

describe('Paket 17 Polish & Reduced-Motion Gates', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('CombatFeelSystem suppresses and clears trauma shake under reducedMotion', () => {
    const feel = new CombatFeelSystem(32, 32, 'high');
    feel.addTrauma(0.8);
    feel.update(0.016, 1000, 0, 0, 1);
    expect(Math.hypot(feel.shakeX, feel.shakeY)).toBeGreaterThan(0);

    feel.setReducedMotion(true);
    expect(feel.shakeX).toBe(0);
    expect(feel.shakeY).toBe(0);

    feel.addTrauma(0.9);
    feel.update(0.016, 1016, 0, 0, 1);
    expect(feel.shakeX).toBe(0);
    expect(feel.shakeY).toBe(0);
  });

  it('VfxSystem zeroes cameraRumble and suppresses screenFlash under reducedMotion', () => {
    const vfx = new VfxSystem();
    vfx.init();
    vfx.triggerFireNova(100, 100, 3);
    const activeOut: [number, number] = [0, 0];
    vfx.readRumbleOffset(activeOut);
    // Fire nova sets cameraRumble >= 3.5; reducedMotion must zero it cleanly.
    vfx.setReducedMotion(true);
    const rmOut: [number, number] = [99, 99];
    vfx.readRumbleOffset(rmOut);
    expect(rmOut).toEqual([0, 0]);

    vfx.triggerScreenFlash(0.4, 0.01, 0xffffff);
    const rectCalls: number[] = [];
    const mockGfx = {
      rect: () => ({ fill: () => rectCalls.push(1) }),
    } as unknown as Parameters<VfxSystem['drawScreenOverlay']>[0];
    vfx.drawScreenOverlay(mockGfx, 800, 600);
    expect(rectCalls).toHaveLength(0);
  });

  it('UnitSprite keeps scale rigid at baseScale when reducedMotion is enabled', () => {
    const atlas = makeHeroAtlas();
    const sprite = new UnitSprite(atlas);
    const basePose = { clip: 'attack' as const, frame: 0, age: 0, finished: false, unresolved: false };

    sprite.setReducedMotion(true);
    sprite.update(0, false, 0, 0, 0, 1, false, basePose);
    expect(sprite.scale.x).toBe(1);
    expect(sprite.scale.y).toBe(1);

    sprite.setReducedMotion(false);
    sprite.update(1, false, 0, 0, 0, 1, false, basePose);
    expect(sprite.scale.x).toBeCloseTo(1.05, 3);
    expect(sprite.scale.y).toBeCloseTo(0.94, 3);

    sprite.destroy();
    atlas.source.destroy(true);
  });

  it('RegionGradeSystem snaps transitions immediately under reducedMotion', () => {
    const rm = new RegionGradeSystem(createFxConfig({ quality: 'high', reducedMotion: true }));
    rm.setContext({ biome: 'forest', daylight: 255 });
    rm.snapToTarget();
    rm.setContext({ biome: 'crypt', weather: 'storm', daylight: 75 });
    rm.update(16);
    expect(rm.getCurrentGrade().tintColor).toBe(rm.getTargetGrade().tintColor);
    expect(rm.getCurrentGrade().tintAlpha).toBeCloseTo(rm.getTargetGrade().tintAlpha, 5);
  });

  it('audio pitch variation applies spec bounds to combat/steps and keeps fixed cues at 1.0', () => {
    expect(pitchRangeForCue('ui_button_click')).toEqual([0, 0]);
    expect(pitchRangeForCue('sfx_level_up')).toEqual([0, 0]);
    expect(pitchRangeForCue('sfx_achievement')).toEqual([0, 0]);
    expect(pitchRangeForCue('sfx_game_save')).toEqual([0, 0]);
    expect(pitchRangeForCue('bark_npc_blacksmith')).toEqual([0, 0]);
    expect(pitchRangeForCue('amb_river_ford')).toEqual([0, 0]);
    expect(pitchRangeForCue('nomana')).toEqual([0, 0]);

    expect(pitchRangeForCue('step_grass_1')).toEqual([-0.04, 0.04]);
    expect(pitchRangeForCue('hit_sword_1')).toEqual([-0.03, 0.03]);
    expect(pitchRangeForCue('death_beast_1')).toEqual([-0.06, 0]);
    expect(pitchRangeForCue('mon_aggro_beast')).toEqual([-0.06, 0.06]);

    expect(sampleCuePlaybackRate('ui_button_click', () => 0.1)).toBe(1);

    let seq = 0.25;
    const rng = () => {
      seq = (seq + 0.37) % 1;
      return seq;
    };
    const r1 = sampleCuePlaybackRate('step_grass_1', rng);
    const r2 = sampleCuePlaybackRate('step_grass_1', rng);
    expect(r1).toBeGreaterThanOrEqual(0.96);
    expect(r1).toBeLessThanOrEqual(1.04);
    expect(r2).toBeGreaterThanOrEqual(0.96);
    expect(r2).toBeLessThanOrEqual(1.04);
    expect(Math.abs(r2 - r1)).toBeGreaterThanOrEqual(0.008);

    const d = sampleCuePlaybackRate('death_beast_1', () => 0.5);
    expect(d).toBeGreaterThanOrEqual(0.94);
    expect(d).toBeLessThanOrEqual(1);
  });

  it('loadUxSettings falls back to OS prefers-reduced-motion when storage is unset', () => {
    const store = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
    });
    vi.stubGlobal('window', {
      matchMedia: (q: string) => ({ matches: q === '(prefers-reduced-motion: reduce)' }),
    });

    expect(loadUxSettings().reducedMotion).toBe(true);

    store.set('thornvael.reducedMotion', 'false');
    expect(loadUxSettings().reducedMotion).toBe(false);
  });
});
