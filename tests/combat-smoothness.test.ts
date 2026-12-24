import { describe, expect, it } from 'vitest';
import type { GameMap } from '../src/map';
import { Kind, M, Ord } from '../src/sim/combat';
import { Sim, type Command } from '../src/sim/sim';
import { CombatAnimation, type AnimationPose } from '../src/sprites/combat-animation';
import {
  ATTACK_TIMELINE,
  CORPSE_VISUAL,
  HIT_REACTION,
  MOVE_SMOOTH,
  MovementSmoother,
  HitReactionSystem,
  attackClipFrame,
  attackClipPhase,
  corpseVisualAlpha,
  createHitReactionPose,
  createSmoothPoint,
  dir4AttackTimelineFrame,
  easeInOutCubic,
  easeOutCubic,
  hitReactionBump,
  hitReactionPose,
  isWindupCooldown,
  smoothStep,
  walkFrameForDistance,
  walkPhaseForDistance,
  windupFrameForCooldown,
} from '../src/sprites/combat-smoothness';
import { dir4FrameForAttackTimeline, heroBodyFrame } from '../src/sprites/hero16';
import { CombatFeelSystem, HIT_STOP, resolveHitStopMs } from '../src/feel';

function field(w = 32, h = 24): GameMap {
  return {
    w,
    h,
    terrain: new Uint8Array(w * h),
    height: new Uint8Array(w * h),
    blocked: new Uint8Array(w * h),
    light: new Uint8Array(w * h).fill(200),
    objects: [],
  };
}

function arena(kinds: number[] = [Kind.Warrior, Kind.Golem], teams: number[] = [0, 1]): Sim {
  const sim = new Sim(field(), 4, teams, { kinds, combat: true, hpMul: 10 });
  kinds.forEach((_, i) => sim.place(i, i === 0 ? 5 : 5.7, 5));
  sim.cb.recordFx = true;
  sim.cb.ord.fill(Ord.Still);
  return sim;
}

function pose(anim: CombatAnimation, sim: Sim, id = 0): AnimationPose {
  const out: AnimationPose = { clip: 'stand', frame: -1, age: -1, finished: false, unresolved: false };
  anim.sample(sim, id, out);
  return { ...out };
}

function step(sim: Sim, anim: CombatAnimation, cmds: Command[] = [], n = 1): void {
  for (let i = 0; i < n; i++) {
    sim.step(i ? [] : cmds);
    anim.observe(sim);
  }
}

const attack = (id = 0, target = 1): Command => ({ type: 'order', order: 'attack', ids: [id], target });

describe('D2 combat smoothness: easing + movement interpolation', () => {
  it('easing curves are 0..1, monotone and have zero slope at both ends', () => {
    for (const fn of [smoothStep, easeInOutCubic, easeOutCubic]) {
      expect(fn(0)).toBe(0);
      expect(fn(1)).toBe(1);
      let prev = 0;
      for (let i = 1; i <= 100; i++) {
        const v = fn(i / 100);
        expect(v).toBeGreaterThanOrEqual(prev);
        expect(v).toBeGreaterThanOrEqual(0);
        expect(v).toBeLessThanOrEqual(1);
        prev = v;
      }
    }
    // Near the ends, the curve stays close to its endpoint (zero end velocity).
    expect(easeInOutCubic(0.001)).toBeLessThan(1e-6);
    expect(1 - easeInOutCubic(0.999)).toBeLessThan(1e-6);
    expect(smoothStep(0.001)).toBeLessThan(0.0001);
    expect(1 - smoothStep(0.999)).toBeLessThan(0.0001);
  });

  it('movement smoother eases in, eases out without overshoot, and snaps under reduced motion', () => {
    const sm = new MovementSmoother();
    const out = createSmoothPoint();
    sm.beginFrame(1000 / 60);
    sm.sampleInto(0, 0, 0, true, out);
    expect(out.x).toBe(0);
    expect(out.active).toBe(false);

    let target = 0;
    const speeds: number[] = [];
    for (let f = 0; f < 24; f++) {
      target += 3; // 180 px/s at 60 fps
      sm.beginFrame(1000 / 60);
      const prev = out.x;
      sm.sampleInto(0, target, 0, true, out);
      speeds.push(out.x - prev);
    }
    expect(speeds[0]).toBeGreaterThan(0);
    expect(speeds[0]).toBeLessThan(3); // starts slower than the target speed (ease-in)
    expect(speeds[23]).toBeGreaterThan(speeds[0]);
    expect(Math.abs(speeds[23] - 3)).toBeLessThan(0.35);
    expect(target - out.x).toBeGreaterThan(0);
    expect(target - out.x).toBeLessThanOrEqual(MOVE_SMOOTH.maxLagPx + 1e-6);

    // Target stops: visual catches up smoothly from behind, never overshoots.
    let prev = out.x;
    let prevSpeed = Infinity;
    let overshot = false;
    for (let f = 0; f < 90; f++) {
      sm.beginFrame(1000 / 60);
      sm.sampleInto(0, target, 0, true, out);
      const sp = out.x - prev;
      prev = out.x;
      expect(sp).toBeGreaterThanOrEqual(-1e-9);
      if (sp > prevSpeed + 1e-6) overshot = true;
      prevSpeed = sp;
      if (out.x === target) break;
    }
    expect(overshot).toBe(false);
    expect(out.x).toBe(target); // snaps exactly on arrival
    expect(out.active).toBe(false);

    // Teleport snaps rather than sliding across the map.
    sm.beginFrame(1000 / 60);
    sm.sampleInto(0, 500, 0, true, out);
    expect(out.x).toBe(500);

    // Reduced motion: exact interpolation target, no smoothing lag.
    sm.beginFrame(1000 / 60);
    sm.sampleInto(1, 10, 20, false, out);
    expect(out).toMatchObject({ x: 10, y: 20, vx: 0, vy: 0, active: false });
  });
});

describe('D2 combat smoothness: walk phase by distance', () => {
  it('walk phase is proportional to distance and independent of absolute tick', () => {
    const p = walkPhaseForDistance(123);
    expect(walkPhaseForDistance(246)).toBeCloseTo(p * 2, 10);
    expect(walkPhaseForDistance(0)).toBe(0);
    expect(walkFrameForDistance(0, 8)).toBe(0);
    expect(walkFrameForDistance(99, 8)).toBe(1);
    expect(walkFrameForDistance(198, 8)).toBe(2);
    expect(walkFrameForDistance(8 * 99, 8)).toBe(0);

    // Hero body walk: same distance, different global ticks -> identical frame.
    const atTick0 = heroBodyFrame('walk', 0, 0, false, 198);
    const atTick999 = heroBodyFrame('walk', 0, 999, true, 198);
    expect(atTick999).toBe(atTick0);
    expect(atTick0).toBe(3); // 1 + floor(198 / 99) % 4
  });

  it('real CombatAnimation drives legacy walk frames from moved distance, not tick', () => {
    const run = (idleTicks: number) => {
      const sim = arena();
      const anim = new CombatAnimation(sim);
      step(sim, anim, [], idleTicks);
      sim.step([{ type: 'move', ids: [0], x: 15.5, y: 5.5 }]);
      // Clear Still -> Move is handled by step command; keep target still.
      anim.observe(sim);
      const frames: number[] = [];
      const dists: number[] = [];
      for (let t = 0; t < 24; t++) {
        sim.step();
        anim.observe(sim);
        const p = pose(anim, sim);
        expect(p.clip).toBe('walk');
        expect(p.walkDist).toBeGreaterThan(0);
        expect(p.frame).toBe(walkFrameForDistance(p.walkDist!, 8));
        frames.push(p.frame);
        dists.push(p.walkDist!);
      }
      return { frames, dists };
    };
    const a = run(0);
    const b = run(37);
    expect(a.dists).toEqual(b.dists);
    expect(a.frames).toEqual(b.frames);
    expect(new Set(a.frames).size).toBeGreaterThan(4);
    expect(a.dists[23]).toBeGreaterThan(a.dists[0]);
  });
});

describe('D2 combat smoothness: attack windup -> impact -> recovery', () => {
  it('timeline helpers: windup frames 0,1 -> impact frame 2 -> fast recovery; hero 4-dir strike at impact', () => {
    expect(ATTACK_TIMELINE.windupTicks).toBe(2);
    expect(ATTACK_TIMELINE.impactTicks).toBe(2);
    expect(ATTACK_TIMELINE.recoveryTicks).toBe(6);
    expect(ATTACK_TIMELINE.clipTicks).toBe(8);
    expect(isWindupCooldown(2)).toBe(true);
    expect(isWindupCooldown(1)).toBe(true);
    expect(isWindupCooldown(0)).toBe(false);
    expect(isWindupCooldown(3)).toBe(false);
    expect([windupFrameForCooldown(2), windupFrameForCooldown(1)]).toEqual([0, 1]);
    expect([0, 1, 2, 3, 4, 5, 6, 7].map(attackClipFrame)).toEqual([2, 2, 3, 3, 0, 0, 1, 1]);
    expect([0, 1, 2, 3, 4, 5, 6, 7].map(attackClipPhase)).toEqual([
      'impact', 'impact', 'recovery', 'recovery', 'recovery', 'recovery', 'recovery', 'recovery',
    ]);
    expect(ATTACK_TIMELINE.recoveryTicks).toBeLessThan(ATTACK_TIMELINE.clipTicks);
    expect(ATTACK_TIMELINE.clipTicks).toBeLessThan(18); // shorter than hero cooldown 18
    // Hero 4-dir strip: windup 1,2 -> impact strike 3 -> recovery 4,1,2.
    expect([-2, -1].map((age) => dir4AttackTimelineFrame(age, 'windup'))).toEqual([1, 2]);
    expect([0, 1, 2, 3, 4, 5, 6, 7].map((age) => dir4AttackTimelineFrame(age, attackClipPhase(age))))
      .toEqual([3, 3, 4, 4, 1, 1, 2, 2]);
    expect(dir4FrameForAttackTimeline(0, 'impact')).toBe(3);
    expect(dir4FrameForAttackTimeline(-2, 'windup')).toBe(1);
  });

  it('real hit applies damage on the impact tick, after windup and before a short recovery', () => {
    const sim = arena();
    sim.cb.mod[M.Acc] = 5000; // 95% hit cap: enough swings to see a real landed hit
    const anim = new CombatAnimation(sim);
    const history: Array<{ pose: AnimationPose; hp: number; beforeHp: number }> = [];
    let foundImpactHit = false;
    let impactIndex = -1;
    let historyLength = 0;
    for (let t = 0; t < 160; t++) {
      const beforeHp = sim.cb.hp[1];
      sim.step(t === 0 ? [attack()] : []);
      anim.observe(sim);
      const p = pose(anim, sim, 0);
      history.push({ pose: p, hp: sim.cb.hp[1], beforeHp });
      historyLength = history.length;
      if (!foundImpactHit && p.clip === 'attack' && p.attackPhase === 'impact' && p.age === 0 && sim.cb.hp[1] < beforeHp) {
        foundImpactHit = true;
        impactIndex = history.length - 1;
      }
      if (foundImpactHit && historyLength >= impactIndex + 10) break;
    }
    expect(foundImpactHit).toBe(true);
    const impact = history[impactIndex]!;
    expect(impact.pose).toMatchObject({ clip: 'attack', frame: 2, age: 0, attackPhase: 'impact' });
    expect(impact.hp).toBeLessThan(impact.beforeHp); // damage lands now, not at clip end
    // The two ticks immediately before impact were the windup frames 0 then 1, no damage yet.
    if (impactIndex >= 2) {
      expect(history[impactIndex - 2]!.pose).toMatchObject({ clip: 'attack', attackPhase: 'windup', frame: 0, age: -2 });
      expect(history[impactIndex - 2]!.hp).toBe(history[impactIndex - 2]!.beforeHp);
      expect(history[impactIndex - 1]!.pose).toMatchObject({ clip: 'attack', attackPhase: 'windup', frame: 1, age: -1 });
      expect(history[impactIndex - 1]!.hp).toBe(history[impactIndex - 1]!.beforeHp);
    }
    // Recovery is short: clip ends by age 8 (6 recovery ticks), far before cooldown ends.
    const after = history.slice(impactIndex + 1, impactIndex + 10).map((h) => h.pose);
    expect(after.slice(0, 7).map((p) => p.frame)).toEqual([2, 3, 3, 0, 0, 1, 1]);
    expect(after.slice(2, 7).every((p) => p.clip === 'attack' && p.attackPhase === 'recovery')).toBe(true);
    expect(after[7]!.clip).toBe('stand');
    expect(sim.cb.cd[0]).toBeGreaterThan(0);
  });

  it('a move order issued during the attack/recovery is never blocked by the animation', () => {
    const sim = arena();
    const anim = new CombatAnimation(sim);
    step(sim, anim, [attack()]);
    expect(pose(anim, sim)).toMatchObject({ clip: 'attack', age: 0, attackPhase: 'impact' });
    step(sim, anim, [], 2); // age 2 = recovery
    expect(pose(anim, sim)).toMatchObject({ clip: 'attack', age: 2, attackPhase: 'recovery' });
    expect(sim.cb.cd[0]).toBeGreaterThan(0);
    const x0 = sim.x[0];
    step(sim, anim, [{ type: 'move', ids: [0], x: 15.5, y: 5.5 }]);
    expect(sim.moving[0]).toBe(1);
    expect(sim.cb.cd[0]).toBeGreaterThan(0); // still recovering
    expect(pose(anim, sim).clip).toBe('walk');
    step(sim, anim, [], 5);
    expect(sim.x[0]).toBeGreaterThan(x0); // hero is already moving during cooldown/recovery
    expect(pose(anim, sim).clip).toBe('walk');
  });
});

describe('D2 combat smoothness: hit-stop, hit reaction/knockback, death + corpses', () => {
  it('hit-stop: normal/hit 35 ms, heavy 55 ms, crit 85 ms, kill 70 ms; 0 reduced motion; low-quality cap 33 ms', () => {
    expect(resolveHitStopMs('hit', { quality: 'high' })).toBe(HIT_STOP.hitMs);
    expect(resolveHitStopMs('hit', { quality: 'high' })).toBe(35);
    expect(resolveHitStopMs('heavy', { quality: 'high' })).toBe(55);
    expect(resolveHitStopMs('crit', { quality: 'high' })).toBe(85);
    expect(resolveHitStopMs('kill', { quality: 'high' })).toBe(70);
    expect(resolveHitStopMs('hit', { quality: 'low' })).toBe(HIT_STOP.lowQualityCapMs);
    expect(resolveHitStopMs('kill', { quality: 'low' })).toBe(33);
    for (const kind of ['hit', 'heavy', 'crit', 'kill', 'bossDeath'] as const) {
      expect(resolveHitStopMs(kind, { quality: 'high', reducedMotion: true })).toBe(0);
      expect(resolveHitStopMs(kind, { quality: 'low', reducedMotion: true })).toBe(0);
    }
    const feel = new CombatFeelSystem(16, 16, 'high');
    expect(feel.triggerHitStop(HIT_STOP.hitMs, 1000)).toBe(35);
    expect(feel.isFrozen(1034)).toBe(true);
    expect(feel.isFrozen(1035)).toBe(false);
    feel.setReducedMotion(true);
    expect(feel.isFrozen(1000)).toBe(false);
    expect(feel.triggerHitStop(HIT_STOP.critMs, 2000)).toBe(0);
  });

  it('knockback/hit reaction: visible displacement, bounded, decays back to zero, zero under reduced motion', () => {
    const out = createHitReactionPose();
    expect(hitReactionPose(0, 180, 1, 0, 8, false, out).offsetPx).toBe(0);
    const peak = hitReactionPose(180 * HIT_REACTION.peakAt, 180, 1, 0, 8, false, out);
    const peakOffset = peak.offsetPx;
    const peakX = peak.x;
    expect(peak.active).toBe(true);
    expect(peakX).toBeGreaterThan(5);
    expect(peakOffset).toBeLessThanOrEqual(8 + 1e-9);
    expect(Math.abs(peak.rotation)).toBeGreaterThan(0);
    expect(hitReactionBump(0.3)).toBeGreaterThan(0);
    expect(hitReactionBump(0.3)).toBeLessThan(1);
    expect(hitReactionPose(179, 180, 1, 0, 8, false, out).offsetPx).toBeLessThan(peakOffset);
    const done = hitReactionPose(180, 180, 1, 0, 8, false, out);
    expect(done).toMatchObject({ x: 0, y: 0, rotation: 0, offsetPx: 0, active: false });
    expect(hitReactionPose(60, 180, 1, 0, 8, true, out)).toMatchObject({ x: 0, y: 0, active: false });

    const sys = new HitReactionSystem();
    expect(sys.trigger(7, 1, 0, 8, 180, 1000)).toBe(true);
    expect(sys.activeCount).toBe(1);
    expect(sys.sampleInto(7, 1010, false, out).x).toBeGreaterThan(0);
    expect(sys.sampleInto(7, 1200, false, out).active).toBe(false);
    expect(sys.activeCount).toBe(0);
    expect(sys.trigger(7, 1, 0, 8, 180, 2000, true)).toBe(false);
    expect(sys.sampleInto(7, 2010, true, out).active).toBe(false);
    // Bounded strength even for a huge request.
    sys.trigger(8, 1, 0, 999, 180, 3000);
    expect(sys.sampleInto(8, 3000 + 180 * HIT_REACTION.peakAt, false, out).offsetPx)
      .toBeLessThanOrEqual(HIT_REACTION.maxPx + 1e-9);
  });

  it('death clip plays to completion and corpses persist instead of fading away at corp expiry', () => {
    expect(CORPSE_VISUAL.minDeathVisualMs).toBeGreaterThanOrEqual(12 * 40); // full 12-tick die clip
    expect(corpseVisualAlpha(0, 0)).toBe(1);
    expect(corpseVisualAlpha(0, CORPSE_VISUAL.minDeathVisualMs - 1)).toBe(1);
    expect(corpseVisualAlpha(0, CORPSE_VISUAL.minDeathVisualMs)).toBe(CORPSE_VISUAL.persistAlpha);
    expect(corpseVisualAlpha(0, 60_000)).toBe(CORPSE_VISUAL.persistAlpha);
    expect(corpseVisualAlpha(100, 60_000)).toBeGreaterThanOrEqual(CORPSE_VISUAL.persistAlpha);
    expect(corpseVisualAlpha(1000, 60_000)).toBe(1);

    // Real lethal strike: die clip is not finished before age 12 and remains death afterwards.
    const sim = arena();
    sim.cb.hp[1] = 1;
    sim.cb.mod[M.Acc] = 5000;
    const anim = new CombatAnimation(sim);
    for (let t = 0; t < 200 && sim.cb.hp[1] > 0; t++) step(sim, anim, t === 0 ? [attack()] : []);
    expect(sim.cb.hp[1]).toBe(0);
    expect(sim.cb.corp[1]).toBeGreaterThan(0);
    expect(pose(anim, sim, 1)).toMatchObject({ clip: 'die', age: 0, frame: 0, finished: false });
    step(sim, anim, [], 11);
    expect(pose(anim, sim, 1)).toMatchObject({ clip: 'die', age: 11, frame: 3, finished: false });
    step(sim, anim, [], 1);
    expect(pose(anim, sim, 1)).toMatchObject({ clip: 'die', age: 12, frame: 3, finished: true });
    // Expire the Sim corpse timer: death pose still holds, and its visual alpha never reaches 0.
    step(sim, anim, [], sim.cb.corp[1]);
    expect(sim.cb.corp[1]).toBe(0);
    expect(pose(anim, sim, 1)).toMatchObject({ clip: 'die', frame: 3, finished: true });
    expect(corpseVisualAlpha(sim.cb.corp[1], 5000)).toBeGreaterThanOrEqual(CORPSE_VISUAL.persistAlpha);
  });
});
