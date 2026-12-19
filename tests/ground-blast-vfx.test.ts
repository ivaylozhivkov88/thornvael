import { describe, expect, it } from 'vitest';
import {
  GROUND_BLAST_EFFECT,
  GroundBlastRuntime,
  type GroundBlastOp,
} from '../src/fx/ground-blast-vfx';
import { VfxSystem } from '../src/vfx';

const VFX3_SEED = 3;

function snap(rt: GroundBlastRuntime): GroundBlastOp[] {
  return rt.ops.slice(0, rt.opCount).map((o) => ({ ...o }));
}

function run(seed = VFX3_SEED, times: number[] = [], cfg?: (rt: GroundBlastRuntime) => void): GroundBlastRuntime {
  const rt = new GroundBlastRuntime();
  cfg?.(rt);
  rt.trigger(200, 300, seed);
  let now = 0;
  for (const t of times) {
    rt.update(t - now);
    now = t;
  }
  return rt;
}

const RING = (ops: GroundBlastOp[]) => ops.find((o) => o.kind === 'strokeEllipse' && o.group === 'ground');
const DUST = (ops: GroundBlastOp[]) => ops.filter((o) => o.group === 'ground' && o.kind === 'fillCircle');

/**
 * VFX3 — thornvael-vfx pilot: ground blast.
 * Guards the SKILL contract: low dust ring from the contact point, 5-9 dust
 * puffs with erosion (not fade), sparks/chunks, local <= 2-frame flash,
 * seeded determinism, quality/reduced settings.
 */
describe('VFX3: ground blast (thornvael-vfx pilot)', () => {
  it('effect-def stays within the skill contract and budget', () => {
    const d = GROUND_BLAST_EFFECT;
    expect(d.id).toBe('ground-blast');
    expect(d.seed).toBe(VFX3_SEED);
    expect(d.layers.length).toBeLessThanOrEqual(d.budget.maxLayers);
    const byRole = Object.fromEntries(d.layers.map((l) => [l.role, l]));
    expect(byRole.ground.blend).toBe('normal');
    expect(byRole.ground.erosion).toBeDefined();
    expect(byRole.pigment.erosion).toBeDefined();
    expect(byRole.fragments.blend).toBe('additive');
    expect(byRole.flash.blend).toBe('additive');
    expect(byRole.flash.startMs).toBe(d.impactTimeMs);
    expect(d.flash.durationMs).toBeLessThanOrEqual(34);
    expect(d.flash.intensity).toBeLessThanOrEqual(d.budget.maxFlashAlpha);
    expect(d.particles.dustPuffs).toBeGreaterThanOrEqual(5);
    expect(d.particles.dustPuffs).toBeLessThanOrEqual(9);
  });

  it('same seed + point produce identical ops; different seed differs', () => {
    const a = snap(run(VFX3_SEED, [200]));
    const b = snap(run(VFX3_SEED, [200]));
    const c = snap(run(VFX3_SEED + 11, [200]));
    expect(a.length).toBeGreaterThan(10);
    expect(a).toEqual(b);
    expect(a).not.toEqual(c);
  });

  it('ring starts at the contact point and expands low', () => {
    const early = snap(run(VFX3_SEED, [60]));
    const late = snap(run(VFX3_SEED, [420]));
    const r0 = RING(early);
    const r1 = RING(late);
    expect(r0).toBeDefined();
    expect(r1).toBeDefined();
    expect(r0!.x).toBe(200);
    expect(r0!.y).toBe(300);
    expect(r1!.rx).toBeGreaterThan(r0!.rx);
    expect(r1!.ry).toBeLessThan(r1!.rx * 0.5); // low ring, not a tall disc
  });

  it('dust puffs erode by noise (count drops late, alpha stays constant)', () => {
    const early = snap(run(VFX3_SEED, [160]));
    const late = snap(run(VFX3_SEED, [520]));
    const e = DUST(early);
    const l = DUST(late);
    expect(e.length).toBeGreaterThanOrEqual(8); // puffs + sub-cells
    expect(l.length).toBeLessThan(e.length);
    for (const o of e) expect(o.alpha).toBeGreaterThanOrEqual(0.4); // constant alpha = erosion, not fade
  });

  it('flash is local, <= 2 frames at impact, and removable', () => {
    const during = snap(run(VFX3_SEED, [10]));
    const flash = during.find((o) => o.group === 'add' && o.r >= GROUND_BLAST_EFFECT.flash.radius - 1);
    expect(flash).toBeDefined();
    expect(flash!.alpha).toBeLessThanOrEqual(GROUND_BLAST_EFFECT.budget.maxFlashAlpha);
    const after = snap(run(VFX3_SEED, [140]));
    expect(after.some((o) => o.group === 'add' && o.r >= GROUND_BLAST_EFFECT.flash.radius - 1)).toBe(false);
    const quiet = snap(run(VFX3_SEED, [10], (rt) => rt.setReducedFlash(true)));
    expect(quiet.some((o) => o.group === 'add' && o.r >= GROUND_BLAST_EFFECT.flash.radius - 1)).toBe(false);
  });

  it('sparks and chunks fly outward from the contact point', () => {
    const ops = snap(run(VFX3_SEED, [200]));
    const adds = ops.filter((o) => o.group === 'add');
    expect(adds.length).toBeGreaterThan(4);
    for (const o of adds) {
      const d = Math.hypot(o.x - 200, o.y - 300);
      expect(d).toBeGreaterThan(3);
    }
  });

  it('quality Low disables; Medium/reducedMotion produce fewer ops', () => {
    const low = new GroundBlastRuntime();
    low.setQuality(0);
    expect(low.trigger(200, 300, VFX3_SEED)).toBe(false);
    const full = snap(run(VFX3_SEED, [200]));
    const medium = snap(run(VFX3_SEED, [200], (rt) => rt.setQuality(1)));
    const reduced = snap(run(VFX3_SEED, [200], (rt) => rt.setReducedMotion(true)));
    expect(medium.length).toBeLessThan(full.length);
    expect(reduced.length).toBeLessThan(full.length);
    expect(reduced.some((o) => o.group === 'add' && o.r >= GROUND_BLAST_EFFECT.flash.radius - 1)).toBe(false);
  });

  it('wires into VfxSystem with quality + reduction forwarding', () => {
    const vfx = new VfxSystem();
    expect(vfx.triggerGroundBlast(200, 300, VFX3_SEED)).toBe(true);
    vfx.setQuality(0);
    expect(vfx.groundBlastVfx.activeCount).toBe(0);
    expect(vfx.triggerGroundBlast(200, 300, VFX3_SEED)).toBe(false);
    vfx.setQuality(2);
    vfx.setReducedMotion(true);
    expect((vfx.groundBlastVfx as unknown as { reducedMotion: boolean }).reducedMotion).toBe(true);
    vfx.destroy();
  });
});
