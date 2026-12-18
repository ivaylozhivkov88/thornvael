import { describe, expect, it } from 'vitest';
import { AdvancedBloomFilter, ShockwaveFilter } from 'pixi-filters';
import { VfxSystem, shockwaveTuningForQuality } from '../src/vfx';

// Minimal document stub so the lazy pixi-filters import can initialise in Node (WebGL test context is null).
if (typeof (globalThis as any).document === 'undefined') {
  (globalThis as any).document = {
    createElement: () => ({ width: 0, height: 0, style: {}, getContext: () => null }),
  };
}

async function waitForFilters(vfx: VfxSystem): Promise<void> {
  const v = vfx as any;
  for (let i = 0; i < 100; i++) {
    if (v.bloom && v.shockwaves.every((s: any) => s.filter !== null)) return;
    await new Promise((r) => setTimeout(r, 5));
  }
  throw new Error('pixi-filters lazy load did not finish');
}

async function makeVfx(quality: number): Promise<VfxSystem> {
  const vfx = new VfxSystem();
  vfx.setQuality(quality);
  if (quality > 0) await waitForFilters(vfx);
  return vfx;
}

/**
 * PX2: Shockwave + Displacement at Meteor/explosions/ground strikes, on the
 * PX1 VFX air layer, quality-gated (Low off, Medium reduced, High full).
 */
describe('PX2: shockwave + displacement VFX upgrade', () => {
  it('tunes the effect per quality tier (Low off, Medium reduced, High full)', () => {
    const low = shockwaveTuningForQuality(0);
    expect(low.enabled).toBe(false);
    expect(low.maxConcurrent).toBe(0);
    expect(low.amplitude).toBe(0);
    expect(low.displacement).toBe(0);

    const medium = shockwaveTuningForQuality(1);
    const high = shockwaveTuningForQuality(2);
    expect(medium.enabled).toBe(true);
    expect(high.enabled).toBe(true);
    expect(medium.amplitude).toBeGreaterThan(0);
    expect(medium.amplitude).toBeLessThan(high.amplitude);
    expect(medium.displacement).toBeGreaterThan(0);
    expect(medium.displacement).toBeLessThan(high.displacement);
    expect(medium.maxConcurrent).toBeGreaterThan(0);
    expect(medium.maxConcurrent).toBeLessThan(high.maxConcurrent);
  });

  it('Low quality keeps the air layer unfiltered and ignores shockwave triggers', async () => {
    const vfx = await makeVfx(0);
    expect(vfx.airLayer.filters).toBeNull();

    vfx.triggerFireNova(120, 200, 2.5);
    vfx.triggerMeteor(160, 220, 2);
    (vfx as any).updateMeteors(0.6);
    expect((vfx as any).shockwaves.some((s: any) => s.active)).toBe(false);
    expect(vfx.airLayer.filters).toBeNull();
    vfx.destroy();
  });

  it('High quality adds a shockwave filter on the PX1 bloomed air layer at Meteor impact, then removes it', async () => {
    const vfx = await makeVfx(2);
    expect(vfx.airLayer.filters?.length).toBe(1);
    expect(vfx.airLayer.filters?.[0]).toBeInstanceOf(AdvancedBloomFilter);

    vfx.triggerMeteor(160, 220, 2);
    (vfx as any).updateMeteors(0.6); // crosses the 520 ms impact time

    const active = (vfx as any).shockwaves.filter((s: any) => s.active);
    expect(active.length).toBe(1);
    const chain = vfx.airLayer.filters ?? [];
    expect(chain[0]).toBeInstanceOf(AdvancedBloomFilter);
    expect(chain.some((f) => f instanceof ShockwaveFilter)).toBe(true);

    (vfx as any).updateShockwaves(0.05);
    const f: ShockwaveFilter = active[0].filter;
    expect(f.time).toBeCloseTo(0.05);
    expect(f.centerX).toBeCloseTo(160);
    expect(f.centerY).toBeCloseTo(220);
    expect(f.amplitude).toBeGreaterThan(0);
    expect(f.speed).toBeGreaterThan(0);

    (vfx as any).updateShockwaves(1.0); // past the 0.72 s duration
    expect((vfx as any).shockwaves.some((s: any) => s.active)).toBe(false);
    expect(vfx.airLayer.filters?.length).toBe(1);
    expect(vfx.airLayer.filters?.[0]).toBeInstanceOf(AdvancedBloomFilter);
    vfx.destroy();
  });

  it('Meteor triggers exactly one shockwave per cast even when slow frames straddle the impact', async () => {
    const vfx = await makeVfx(2);
    vfx.triggerMeteor(160, 220, 2);
    for (let i = 0; i < 16; i++) (vfx as any).updateMeteors(0.05); // 800 ms across the 520 ms impact
    expect((vfx as any).shockwaves.filter((s: any) => s.active).length).toBe(1);
    vfx.destroy();
  });

  it('Medium quality reduces amplitude and caps concurrent rings below High', async () => {
    const sample = async (quality: number) => {
      const vfx = await makeVfx(quality);
      vfx.triggerShockwave(100, 100, 180, 1, 0.6);
      (vfx as any).updateShockwaves(0.03);
      const active = (vfx as any).shockwaves.filter((s: any) => s.active);
      const amplitude = active[0]?.filter.amplitude ?? 0;
      for (let i = 0; i < 5; i++) vfx.triggerShockwave(100 + i, 100, 120, 1, 0.6);
      const concurrent = (vfx as any).shockwaves.filter((s: any) => s.active).length;
      vfx.destroy();
      return { amplitude, concurrent };
    };
    const medium = await sample(1);
    const high = await sample(2);
    expect(medium.amplitude).toBeGreaterThan(0);
    expect(medium.amplitude).toBeLessThan(high.amplitude);
    expect(medium.concurrent).toBeLessThan(high.concurrent);
  });

  it('triggers at explosions and ground strikes (Earth nova event) and caps the ring pool', async () => {
    const vfx = await makeVfx(2);
    vfx.triggerFireballImpact(150, 200);
    vfx.triggerFrostNova(200, 200, 3);
    vfx.triggerFireNova(80, 90, 2.5);
    vfx.triggerGroundStrike(60, 60, 2.5);
    expect((vfx as any).shockwaves.filter((s: any) => s.active).length).toBe(4);
    for (let i = 0; i < 4; i++) vfx.triggerShockwave(10, 10, 100, 1, 0.5);
    expect((vfx as any).shockwaves.filter((s: any) => s.active).length).toBe(4);
    expect((vfx.airLayer.filters ?? []).filter((f) => f instanceof ShockwaveFilter).length).toBe(4);

    const vfx2 = await makeVfx(2);
    const mockSim = { count: 0, cb: { fx: [{ type: 5, x: 100, y: 120, v: 30, el: 4 }] } } as any;
    vfx2.observeFx(mockSim, 0);
    expect((vfx2 as any).shockwaves.filter((s: any) => s.active).length).toBe(1);
    vfx.destroy();
    vfx2.destroy();
  });

  it('switching away from Low restores bloom and allows new rings; switching to Low clears active rings', async () => {
    const vfx = await makeVfx(0);
    vfx.triggerShockwave(100, 100, 150, 1, 0.5);
    expect(vfx.airLayer.filters).toBeNull();
    vfx.setQuality(2);
    await waitForFilters(vfx);
    expect(vfx.airLayer.filters?.[0]).toBeInstanceOf(AdvancedBloomFilter);
    vfx.triggerShockwave(100, 100, 150, 1, 0.5);
    expect(vfx.airLayer.filters?.some((f) => f instanceof ShockwaveFilter)).toBe(true);
    vfx.setQuality(0);
    expect(vfx.airLayer.filters).toBeNull();
    expect((vfx as any).shockwaves.some((s: any) => s.active)).toBe(false);
    vfx.destroy();
  });
});
