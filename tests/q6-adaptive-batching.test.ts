import { Container } from 'pixi.js';
import { describe, expect, it, vi } from 'vitest';
import {
  AUTO_MIN_SCALE,
  CRITICAL_FRAME_MS,
  createAdaptiveState,
  isBelowMinFps,
  MIN_TARGET_FPS,
  stepAdaptiveQuality,
} from '../src/adaptive-quality';
import {
  chunkSizeForMap,
  groupStaticPropsByChunk,
  invalidateCachedContainer,
  setContainerCacheAsTexture,
  STATIC_PROP_CHUNK_SIZE,
} from '../src/render/chunk-cache';

const sample = (now: number, avgMs: number, active = true, refreshHz = 60) => ({
  now,
  avgMs,
  p95Ms: avgMs,
  active,
  refreshHz,
});

describe('Q6 adaptive resolution (<30 fps) & static prop batching', () => {
  it('flags frame times above 33.3 ms (< 30 fps) and steps down to 0.60x in auto mode, then recovers >= 55 fps', () => {
    expect(MIN_TARGET_FPS).toBe(30);
    expect(CRITICAL_FRAME_MS).toBeCloseTo(33.333, 2);
    expect(AUTO_MIN_SCALE).toBe(0.6);
    expect(isBelowMinFps(42)).toBe(true);
    expect(isBelowMinFps(30)).toBe(false);

    // Weak-phone auto profile ('medium' normally stops at 0.65, but <30 fps in auto allows 0.60x floor).
    let state = createAdaptiveState('medium');
    let now = 0;

    // Sustained 42 ms (~23.8 fps) lowers resolution scale down to the 0.60x floor.
    for (let i = 0; i < 200; i++) {
      now += 100;
      state = stepAdaptiveQuality(state, sample(now, 42), { mode: 'auto' }).state;
    }
    expect(state.scale).toBe(0.6);
    expect(state.effectQuality).toBe(0);

    // Healthy >= 55 fps (16 ms = 62.5 fps) recovers effect quality and resolution scale gently back up.
    for (let i = 0; i < 300; i++) {
      now += 100;
      state = stepAdaptiveQuality(state, sample(now, 16), { mode: 'auto' }).state;
    }
    expect(state.effectQuality).toBe(1);
    expect(state.scale).toBe(1);
  });

  it('respects explicit high preset minScale: 0.85 even when frame time is 42 ms', () => {
    let state = createAdaptiveState('high');
    let now = 0;
    for (let i = 0; i < 200; i++) {
      now += 100;
      state = stepAdaptiveQuality(state, sample(now, 42), {
        mode: 'high',
        minScale: 0.85,
        minEffectQuality: 1,
      }).state;
    }
    expect(state.scale).toBe(0.85);
    expect(state.effectQuality).toBeGreaterThanOrEqual(1);
  });

  it('groups static world props into 32x32 chunk batches and sets cacheAsTexture flag safely', () => {
    expect(STATIC_PROP_CHUNK_SIZE).toBe(32);
    expect(chunkSizeForMap(256, 256)).toBe(32);

    const summary = groupStaticPropsByChunk([
      { x: 4, y: 5, kind: 'barrel' },
      { x: 18, y: 29, kind: 'urn' },
      { x: 32, y: 10, kind: 'tree' },
      { x: 63, y: 31, kind: 'pillar' },
      { x: 64, y: 64, kind: 'shrine' },
      { x: 10, y: 10, kind: 'unit', dynamic: true },
    ]);

    expect(summary.chunkSize).toBe(32);
    expect(summary.totalItems).toBe(5);
    expect(summary.batchCount).toBe(3);
    expect(summary.cacheAsTexture).toBe(true);
    expect(summary.byKey.get('0,0')?.items).toHaveLength(2);
    expect(summary.byKey.get('1,0')?.items).toHaveLength(2);
    expect(summary.byKey.get('2,2')?.items).toHaveLength(1);
    expect(summary.batches.every((b) => b.cacheAsTexture)).toBe(true);

    const empty = groupStaticPropsByChunk([{ x: 1, y: 1, dynamic: true }]);
    expect(empty.totalItems).toBe(0);
    expect(empty.batchCount).toBe(0);
    expect(empty.cacheAsTexture).toBe(false);

    // Real Pixi Container cacheAsTexture toggle + context-restore invalidation
    const c = new Container();
    expect(setContainerCacheAsTexture(c, true)).toBe(true);
    expect(c.isCachedAsTexture).toBe(true);
    expect(invalidateCachedContainer(c)).toBe(true);
    expect(setContainerCacheAsTexture(c, false)).toBe(false);
    expect(c.isCachedAsTexture).toBe(false);

    // Mock container without cacheAsTexture never throws
    const updateCacheTexture = vi.fn();
    expect(setContainerCacheAsTexture({ destroyed: false } as unknown as Container, true)).toBe(false);
    expect(
      invalidateCachedContainer({
        destroyed: false,
        isCachedAsTexture: true,
        updateCacheTexture,
      } as unknown as Container),
    ).toBe(true);
    expect(updateCacheTexture).toHaveBeenCalledTimes(1);
    c.destroy();
  });
});
