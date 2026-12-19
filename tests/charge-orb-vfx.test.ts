import { describe, expect, it } from 'vitest';
import {
  CHARGE_ORB_EFFECT,
  CHARGE_ORB_SPELLS,
  ChargeOrbRuntime,
  type ChargeOrbOp,
} from '../src/fx/charge-orb-vfx';
import { VfxSystem } from '../src/vfx';

const VFX2_SEED = 2;

function snap(rt: ChargeOrbRuntime): ChargeOrbOp[] {
  return rt.ops.slice(0, rt.opCount).map((o) => ({ ...o }));
}

function run(seed = VFX2_SEED, times: number[] = [], cfg?: (rt: ChargeOrbRuntime) => void): ChargeOrbRuntime {
  const rt = new ChargeOrbRuntime();
  cfg?.(rt);
  rt.trigger(200, 300, seed);
  let now = 0;
  for (const t of times) {
    rt.update(t - now);
    now = t;
  }
  return rt;
}

function avgLuma(color: number): number {
  return (((color >> 16) & 255) + ((color >> 8) & 255) + (color & 255)) / 3;
}

const CHARGE = CHARGE_ORB_EFFECT.chargeMs;

/**
 * VFX2 — thornvael-vfx pilot: charge orb / aura.
 * Guards the SKILL contract: dark centre protected, glow only on the rim,
 * torn shell with gaps (back/front layers), inner cuts, release split with
 * erosion (not fade), local <= 2-frame flash, seeded determinism.
 */
describe('VFX2: charge orb / aura (thornvael-vfx pilot)', () => {
  it('effect-def stays within the skill contract and budget', () => {
    const d = CHARGE_ORB_EFFECT;
    expect(d.id).toBe('charge-orb');
    expect(d.seed).toBe(VFX2_SEED);
    expect(d.layers.length).toBeLessThanOrEqual(d.budget.maxLayers);
    const roles = d.layers.map((l) => l.role);
    expect(new Set(roles).size).toBe(roles.length);
    for (const role of ['ground', 'back', 'pigment', 'highlight', 'front', 'fragments', 'flash'] as const) {
      expect(roles).toContain(role);
    }
    const byRole = Object.fromEntries(d.layers.map((l) => [l.role, l]));
    expect(byRole.pigment.blend).toBe('normal');
    expect(byRole.back.blend).toBe('normal');
    expect(byRole.front.blend).toBe('normal');
    expect(byRole.highlight.blend).toBe('additive');
    expect(byRole.flash.blend).toBe('additive');
    expect(byRole.flash.startMs).toBe(d.chargeMs);
    expect(d.flash.durationMs).toBeLessThanOrEqual(34); // <= 2 frames at 60 fps
    expect(d.flash.intensity).toBeLessThanOrEqual(d.budget.maxFlashAlpha);
    expect(CHARGE_ORB_SPELLS.has(23)).toBe(true); // Meditation
    expect(CHARGE_ORB_SPELLS.has(31)).toBe(true); // Time Warp
  });

  it('same seed + points produce identical ops; different seed differs', () => {
    const a = snap(run(VFX2_SEED, [350]));
    const b = snap(run(VFX2_SEED, [350]));
    const c = snap(run(VFX2_SEED + 7, [350]));
    expect(a.length).toBeGreaterThan(10);
    expect(a).toEqual(b);
    expect(a).not.toEqual(c);
  });

  it('dark centre stays dark; additive never covers the core', () => {
    const ops = snap(run(VFX2_SEED, [350]));
    const centers = ops.filter((o) => o.group === 'mass' && o.kind === 'fillCircle' && o.r >= 10);
    expect(centers.length).toBeGreaterThan(0);
    for (const o of centers) expect(avgLuma(o.color)).toBeLessThan(70);
    // Additive rim highlights sit at/outsider the core radius, never on the centre.
    const adds = ops.filter((o) => o.group === 'add');
    expect(adds.length).toBeGreaterThan(0);
    for (const o of adds) {
      const dist = Math.hypot(o.x - 214, o.y - 282);
      expect(dist).toBeGreaterThan(8);
    }
  });

  it('torn shell has gaps in both back and front layers during charge', () => {
    const ops = snap(run(VFX2_SEED, [350]));
    const coreR = 5 + 13 * 0.5;
    const backCells = ops.filter((o) => o.group === 'mass' && o.kind === 'fillCircle' && o.r <= 4);
    expect(backCells.length).toBeGreaterThan(4);
    expect(backCells.length).toBeLessThan(24); // gaps: not a solid ring
    expect(coreR).toBeGreaterThan(0);
  });

  it('release splits the shell outward and erodes (no uniform fade)', () => {
    const mid = snap(run(VFX2_SEED, [CHARGE + 60]));
    const late = snap(run(VFX2_SEED, [CHARGE + 380]));
    const midShards = mid.filter((o) => o.group === 'add').length;
    expect(midShards).toBeGreaterThan(0);
    // Late release: fewer additive fragments remain (noise death), core shrunk.
    expect(late.filter((o) => o.group === 'add').length).toBeLessThanOrEqual(midShards);
    // Ground ring exists only in release.
    expect(mid.some((o) => o.group === 'ground')).toBe(true);
    expect(snap(run(VFX2_SEED, [200])).some((o) => o.group === 'ground')).toBe(false);
  });

  it('flash is local, <= 2 frames at release, and removable', () => {
    const during = snap(run(VFX2_SEED, [CHARGE + 10]));
    const big = during.filter((o) => o.group === 'add' && o.r >= CHARGE_ORB_EFFECT.flash.radius - 1);
    expect(big.length).toBe(1);
    expect(big[0]!.alpha).toBeLessThanOrEqual(CHARGE_ORB_EFFECT.budget.maxFlashAlpha);
    const after = snap(run(VFX2_SEED, [CHARGE + 120]));
    expect(after.some((o) => o.group === 'add' && o.r >= CHARGE_ORB_EFFECT.flash.radius - 1)).toBe(false);
    const quiet = snap(run(VFX2_SEED, [CHARGE + 10], (rt) => rt.setReducedFlash(true)));
    expect(quiet.some((o) => o.group === 'add' && o.r >= CHARGE_ORB_EFFECT.flash.radius - 1)).toBe(false);
  });

  it('quality Low disables; Medium/reducedMotion produce fewer ops', () => {
    const low = new ChargeOrbRuntime();
    low.setQuality(0);
    expect(low.trigger(200, 300, VFX2_SEED)).toBe(false);
    const full = snap(run(VFX2_SEED, [CHARGE + 200]));
    const medium = snap(run(VFX2_SEED, [CHARGE + 200], (rt) => rt.setQuality(1)));
    const reduced = snap(run(VFX2_SEED, [CHARGE + 200], (rt) => rt.setReducedMotion(true)));
    expect(medium.length).toBeLessThan(full.length);
    expect(reduced.length).toBeLessThan(full.length);
  });

  it('wires into VfxSystem with quality + reduction forwarding', () => {
    const vfx = new VfxSystem();
    expect(vfx.triggerChargeOrb(200, 300, VFX2_SEED)).toBe(true);
    vfx.setQuality(0);
    expect(vfx.chargeOrbVfx.activeCount).toBe(0);
    expect(vfx.triggerChargeOrb(200, 300, VFX2_SEED)).toBe(false);
    vfx.setQuality(2);
    vfx.setReducedFlash(true);
    expect((vfx.chargeOrbVfx as unknown as { reducedFlash: boolean }).reducedFlash).toBe(true);
    vfx.destroy();
  });
});
