import { describe, expect, it } from 'vitest';
import {
  MAX_SHADOW_BOLTS,
  SHADOW_BOLT_EFFECT,
  SHADOW_BOLT_SPELLS,
  ShadowBoltRuntime,
  seededRng,
  type ShadowBoltOp,
} from '../src/fx/thornvael-vfx';
import { VfxSystem } from '../src/vfx';

export const VFX1_SEED = 1;

function snap(rt: ShadowBoltRuntime): ShadowBoltOp[] {
  return rt.ops.slice(0, rt.opCount).map((o) => ({ ...o }));
}

function run(seed = VFX1_SEED, times: number[] = [], cfg?: (rt: ShadowBoltRuntime) => void): ShadowBoltRuntime {
  const rt = new ShadowBoltRuntime();
  cfg?.(rt);
  rt.trigger(100, 200, 400, 200, seed);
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

const IMPACT = SHADOW_BOLT_EFFECT.impactTimeMs;

/**
 * VFX1 — thornvael-vfx pilot: shadow bolt / energy wave.
 * Guards the SKILL contract: data-driven roles, dark pigment protected,
 * gaps, two outer folds, erosion (not fade), ground reaction from the contact
 * point, local <= 2-frame flash with reduction switch, seeded determinism.
 */
describe('VFX1: shadow bolt / energy wave (thornvael-vfx pilot)', () => {
  it('effect-def stays within the skill contract and budget', () => {
    const d = SHADOW_BOLT_EFFECT;
    expect(d.id).toBe('shadow-bolt');
    expect(d.seed).toBe(VFX1_SEED);
    expect(d.layers.length).toBeLessThanOrEqual(d.budget.maxLayers);
    const roles = d.layers.map((l) => l.role);
    expect(new Set(roles).size).toBe(roles.length);
    for (const role of ['ground', 'back', 'core', 'pigment', 'highlight', 'fragments', 'front', 'flash'] as const) {
      expect(roles).toContain(role);
    }
    const byRole = Object.fromEntries(d.layers.map((l) => [l.role, l]));
    expect(byRole.pigment.blend).toBe('normal');
    expect(byRole.back.blend).toBe('normal');
    expect(byRole.front.blend).toBe('normal');
    expect(byRole.core.blend).toBe('additive');
    expect(byRole.highlight.blend).toBe('additive');
    expect(byRole.flash.blend).toBe('additive');
    expect(byRole.ground.startMs).toBe(d.impactTimeMs);
    expect(byRole.flash.startMs).toBe(d.impactTimeMs);
    // Flash: at most maxFlashFrames rendered frames at 60 fps, capped intensity.
    expect(byRole.flash.durationMs).toBeLessThanOrEqual((1000 / 60) * d.budget.maxFlashFrames + 1e-6);
    expect(d.flash.intensity).toBeLessThanOrEqual(d.budget.maxFlashAlpha);
    expect(d.flash.secondIntensity).toBeLessThanOrEqual(d.budget.maxFlashAlpha);
    expect(d.flash.secondOffsetMs + d.flash.secondDurationMs).toBeLessThanOrEqual(byRole.flash.durationMs);
    // Pigment uses threshold erosion, not a fade.
    expect(byRole.pigment.erosion?.thresholdTo).toBeGreaterThan(0);
    // Particle budget covers all puffs and sparks; all pooled + seeded.
    expect(d.particles.dustPuffs).toBeGreaterThanOrEqual(5);
    expect(d.particles.dustPuffs).toBeLessThanOrEqual(9);
    expect(d.particles.dustPuffs + d.particles.sparks).toBeLessThanOrEqual(d.budget.maxParticles);
    expect(d.particles.pool).toBe(true);
    expect(d.particles.seeded).toBe(true);
    expect(d.origin).toBe('hero-hand');
    expect(d.target).toBe('enemy-center');
    expect(d.groundContact).toBe('target-feet');
    expect(d.impactTimeMs).toBeLessThan(d.durationMs);
  });

  it('same seed + origin/target = identical effect; different seed differs', () => {
    const frames = [30, 120, 250, 400, 520, 640];
    const a = run(VFX1_SEED, frames);
    const b = run(VFX1_SEED, frames);
    expect(JSON.stringify(snap(a))).toBe(JSON.stringify(snap(b)));
    const c = run(VFX1_SEED + 1, frames);
    expect(JSON.stringify(snap(c))).not.toBe(JSON.stringify(snap(a)));
    // PRNG stream itself is deterministic.
    const r1 = seededRng(42);
    const r2 = seededRng(42);
    expect([r1(), r1(), r1()]).toEqual([r2(), r2(), r2()]);
  });

  it('travel: bright core on the axis, dark protected mass, gaps, two outer folds', () => {
    const rt = run(VFX1_SEED, [150]);
    const ops = snap(rt);
    const mass = ops.filter((o) => o.group === 'mass');
    const add = ops.filter((o) => o.group === 'add');
    expect(mass.length).toBeGreaterThan(4);
    expect(add.length).toBeGreaterThan(2);
    // Dark mass stays dark (normal blend, low luminance); additive never paints a big white disc.
    for (const o of mass) expect(avgLuma(o.color)).toBeLessThan(70);
    for (const o of add) {
      expect(o.color).not.toBe(0x00ff00); // placeholder guard against sentinel colours
      if (o.kind === 'fillCircle') expect(o.r).toBeLessThanOrEqual(9.5); // core/rim/sparks only, no glow wash
    }
    // Gaps: the structural holes + rising noise threshold drop part of the 16 body cells.
    expect(mass.length).toBeLessThan(16 + 4 + 5); // body cells <16, folds <= 6+4 segments
    // Two outer folds: mass ops sit outside the body on both sides of the horizontal axis.
    const handY = 200 - 14; // origin hand y for horizontal cast (uy = 0)
    const backSide = mass.filter((o) => o.y - handY < -10.5);
    const frontSide = mass.filter((o) => o.y - handY > 10.5);
    expect(backSide.length).toBeGreaterThan(0);
    expect(frontSide.length).toBeGreaterThan(0);
    // Different speeds: the fast front fold leads the slower back fold along the axis.
    const meanX = (list: ShadowBoltOp[]) => list.reduce((s, o) => s + o.x, 0) / list.length;
    expect(meanX(frontSide)).toBeGreaterThan(meanX(backSide));
    // Launch burst is at the hand side of the axis (origin hand -> target).
    expect(mass.every((o) => o.x >= 100 && o.x <= 420)).toBe(true);
  });

  it('impact + release: erosion removes cells by threshold instead of uniform alpha fade; fold-back curls at target', () => {
    const a = run(VFX1_SEED, [IMPACT + 40]);
    const b = run(VFX1_SEED, [IMPACT + 160]);
    const c = run(VFX1_SEED, [IMPACT + 300]);
    const massAt = (rt: ShadowBoltRuntime) => snap(rt).filter((o) => o.group === 'mass');
    const ma = massAt(a);
    const mb = massAt(b);
    const mc = massAt(c);
    expect(ma.length).toBeGreaterThan(mb.length);
    expect(mb.length).toBeGreaterThan(mc.length);
    // Remaining pigment cells keep a stable alpha (erosion, not a uniform fade).
    for (const o of mc) expect(o.alpha).toBeGreaterThanOrEqual(0.8);
    // Impact mass sits around the target center (400, 188) and curls back around it (fold-back).
    const nearTarget = ma.filter((o) => Math.hypot(o.x - 400, o.y - 188) < 50);
    expect(nearTarget.length).toBeGreaterThan(5);
    // Release cools the dark mass (later cells switch to the cool tone) while keeping alpha.
    expect(ma.some((o) => o.color === 0x180a26)).toBe(false);
    expect(mc.some((o) => o.color === 0x180a26)).toBe(true);
  });

  it('ground reaction starts at impact from the contact point: ring + cracks + 5-9 staggered dust puffs', () => {
    const before = run(VFX1_SEED, [IMPACT - 10]);
    expect(snap(before).filter((o) => o.group === 'ground').length).toBe(0);

    const early = run(VFX1_SEED, [IMPACT + 30]);
    const later = run(VFX1_SEED, [IMPACT + 160]);
    const ground = (rt: ShadowBoltRuntime) => snap(rt).filter((o) => o.group === 'ground');
    const gEarly = ground(early);
    const gLater = ground(later);
    expect(gEarly.length).toBeGreaterThan(2);
    // Ground contact at target feet: (400, 216).
    const nearGround = gEarly.filter((o) => Math.hypot(o.x - 400, (o.y - 216) * 2) < 70);
    expect(nearGround.length).toBeGreaterThan(2);
    // Ring expands.
    const rings = (list: ShadowBoltOp[]) => list.filter((o) => o.kind === 'strokeEllipse' && o.color === 0x7a46b8);
    expect(rings(gEarly).length).toBeGreaterThan(0);
    expect(rings(gLater)[0].rx).toBeGreaterThan(rings(gEarly)[0].rx);
    // Cracks radiate from the contact point.
    expect(gEarly.some((o) => o.kind === 'line')).toBe(true);
    // Dust puffs (staggered clocks): pooled circles around the ground contact, more later than at +30ms.
    const dustAt = (list: ShadowBoltOp[]) => list.filter((o) => o.kind === 'fillCircle');
    expect(dustAt(gLater).length).toBeGreaterThanOrEqual(5);
    expect(dustAt(gLater).length).toBeGreaterThanOrEqual(dustAt(gEarly).length);
    // Ground layer finishes with the def (ground 380..700 ms).
    const done = run(VFX1_SEED, [720]);
    expect(snap(done).filter((o) => o.group === 'ground').length).toBe(0);
    expect(done.activeCount).toBe(0);
  });

  it('local flash lasts at most 2 rendered frames at 60 fps, capped, with second offset pulse and pressure front', () => {
    const frame = 1000 / 60;
    const rt = new ShadowBoltRuntime();
    rt.trigger(100, 200, 400, 200, VFX1_SEED);
    let now = 0;
    let flashFrames = 0;
    let maxFlashAlpha = 0;
    let maxFlashRadius = 0;
    let sawSecondPulseOffset = false;
    let sawPressureFront = false;
    for (let t = frame; t <= 700; t += frame) {
      rt.update(frame);
      now = t;
      const ops = snap(rt);
      const flashOps = ops.filter((o) => o.group === 'add' && o.color === SHADOW_BOLT_EFFECT.flash.color);
      if (flashOps.length > 0) {
        flashFrames++;
        for (const o of flashOps) {
          maxFlashAlpha = Math.max(maxFlashAlpha, o.alpha);
          maxFlashRadius = Math.max(maxFlashRadius, o.r ?? 0);
          // Localized around the target, never a full-screen white frame.
          expect(Math.hypot(o.x - 400, o.y - 188)).toBeLessThan(12);
          if (o.r < SHADOW_BOLT_EFFECT.flash.radius) sawSecondPulseOffset = true;
        }
      }
      if (ops.some((o) => o.kind === 'strokeCircle' && o.group === 'add' && o.color === 0xc79bff && o.r > 20)) {
        sawPressureFront = true;
      }
    }
    void now;
    expect(flashFrames).toBeGreaterThanOrEqual(1);
    expect(flashFrames).toBeLessThanOrEqual(SHADOW_BOLT_EFFECT.budget.maxFlashFrames);
    expect(maxFlashAlpha).toBeGreaterThan(0);
    expect(maxFlashAlpha).toBeLessThanOrEqual(SHADOW_BOLT_EFFECT.budget.maxFlashAlpha + 1e-9);
    expect(maxFlashRadius).toBeLessThanOrEqual(22);
    expect(sawSecondPulseOffset).toBe(true);
    expect(sawPressureFront).toBe(true);
  });

  it('flash reduction setting and reduced motion remove the local flash; medium/low quality gate the effect', () => {
    const flashColor = SHADOW_BOLT_EFFECT.flash.color;
    const reducedFlash = run(VFX1_SEED, [IMPACT + 5], (rt) => rt.setReducedFlash(true));
    expect(snap(reducedFlash).some((o) => o.color === flashColor)).toBe(false);
    expect((reducedFlash as any).isReducedFlash).toBe(true);

    const reducedMotion = run(VFX1_SEED, [IMPACT + 5], (rt) => rt.setReducedMotion(true));
    expect(snap(reducedMotion).some((o) => o.group === 'add' && o.r >= 10 && o.color === flashColor)).toBe(false);

    const high = run(VFX1_SEED, [IMPACT + 5]);
    const medium = run(VFX1_SEED, [IMPACT + 5], (rt) => rt.setQuality(1));
    const hiFlash = Math.max(...snap(high).filter((o) => o.color === flashColor).map((o) => o.alpha));
    const medFlash = Math.max(0, ...snap(medium).filter((o) => o.color === flashColor).map((o) => o.alpha));
    expect(medFlash).toBeGreaterThan(0);
    expect(medFlash).toBeLessThan(hiFlash);
    const hiLate = run(VFX1_SEED, [IMPACT + 200]);
    const medLate = run(VFX1_SEED, [IMPACT + 200], (rt) => rt.setQuality(1));
    expect(medLate.opCount).toBeLessThan(hiLate.opCount);

    const low = new ShadowBoltRuntime();
    low.setQuality(0);
    expect(low.trigger(100, 200, 400, 200, VFX1_SEED)).toBe(false);
    low.update(16);
    expect(low.opCount).toBe(0);
    expect(low.activeCount).toBe(0);
  });

  it('caps concurrent casts at the pool size (recycles oldest, no allocation growth)', () => {
    const rt = new ShadowBoltRuntime();
    for (let i = 0; i < 8; i++) expect(rt.trigger(100 + i, 200, 400, 200, VFX1_SEED + i)).toBe(true);
    expect(rt.activeCount).toBeLessThanOrEqual(MAX_SHADOW_BOLTS);
    expect(rt.activeCount).toBeGreaterThanOrEqual(1);
    rt.update(16);
    expect(rt.opCount).toBeGreaterThan(0);
    expect(rt.opCount).toBeLessThanOrEqual(rt.ops.length);
  });

  it('wires into the live VfxSystem on a real astral bolt cast event (hand -> target) and honours quality/reduced flags', () => {
    const vfx = new VfxSystem();
    // Fixed-point scale of the sim (FP = 256): 1 tile = FP units = TILE (32) world px.
    const FP = 256;
    const mkSim = (sid: number, el: number) => {
      const fx = [{ type: 9, x: 2 * FP, y: 4 * FP, v: sid, el }];
      const cb: any = {
        fx,
        hp: [100, 60],
        pAlive: new Uint8Array(4),
        pS: new Uint8Array(4),
        pT: new Int32Array(4),
        pX: new Int32Array(4),
        pY: new Int32Array(4),
        emit: () => {},
      };
      cb.pAlive[0] = 1;
      cb.pS[0] = sid + 1;
      cb.pT[0] = 1;
      cb.pX[0] = 2 * FP;
      cb.pY[0] = 4 * FP;
      return {
        count: 2,
        x: [2 * FP, 6 * FP],
        y: [4 * FP, 4 * FP],
        cb,
      } as any;
    };

    expect(SHADOW_BOLT_SPELLS.has(30)).toBe(true);
    const sim = mkSim(30, 5);
    let now = 0;
    vfx.observeFx(sim, 0);
    expect(vfx.shadowBoltVfx.activeCount).toBe(1);
    expect(now).toBe(0);
    (vfx as any).updateShadowBolts(120);
    expect(vfx.shadowBoltVfx.opCount).toBeGreaterThan(5);
    // Target tile (6,4) -> world px (192, 128); cast tile (2,4) -> (64, 128).
    const ops = vfx.shadowBoltVfx.ops.slice(0, vfx.shadowBoltVfx.opCount);
    expect(ops.every((o) => o.x >= 55 && o.x <= 215)).toBe(true);

    // Non-shadow cast (Fireball) does not trigger the pilot effect.
    const vfx2 = new VfxSystem();
    vfx2.observeFx(mkSim(1, 1), 0);
    expect(vfx2.shadowBoltVfx.activeCount).toBe(0);

    // Low quality: fallback (existing spell VFX still runs, pilot off).
    const vfxLow = new VfxSystem();
    vfxLow.setQuality(0);
    vfxLow.observeFx(mkSim(48, 5), 0);
    expect(vfxLow.shadowBoltVfx.activeCount).toBe(0);
    expect(vfxLow.triggerShadowBolt(10, 10, 100, 10)).toBe(false);

    // Reduced flash/motion hooks exist and are reachable from the renderer sync.
    vfx.setReducedFlash(true);
    expect((vfx.shadowBoltVfx as any).isReducedFlash).toBe(true);
    vfx.setReducedMotion(true);
    vfx.destroy();
    vfx2.destroy();
    vfxLow.destroy();
  });
});
