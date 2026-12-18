import { describe, expect, it } from 'vitest';
import { getErosionNoiseTexture } from '../src/erosion-filter';
import { VfxSystem } from '../src/vfx';

// ErosionFilter itself is only constructed in the browser (GlProgram creation
// needs a DOM canvas, like the PX1/PX2 lazy filter paths); off-DOM the guards
// must make burst spawning a safe no-op instead of throwing.
describe('PX3: erosion guards off-DOM', () => {
  it('noise texture getter is cached and safe without a DOM', () => {
    const a = getErosionNoiseTexture();
    const b = getErosionNoiseTexture();
    expect(a).toBe(b);
  });

  it('VfxSystem.spawnErosionBurst is a no-op without atlas/DOM (node tests)', () => {
    const vfx = new VfxSystem();
    expect(() => vfx.spawnErosionBurst(10, 10, { tint: 0x2e2520, edgeColor: 0xff8c00 })).not.toThrow();
    expect(() => vfx.spawnErosionBurst(10, 10, { tint: 0x1f1438, edgeColor: 0xa855f7, count: 6, lifeMs: 900 })).not.toThrow();
    vfx.destroy();
  });
});
