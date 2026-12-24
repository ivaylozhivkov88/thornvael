/**
 * D2-style combat smoothness: pure presentation curves, timelines and pools.
 *
 * Everything here is render/anim-layer only: no Sim state, no RNG, no DOM.
 * Reduced motion disables displacement (movement smoothing, knockback/hit
 * reaction); hit-stop still obeys reducedMotion through `resolveHitStopMs`.
 */

export function clamp01(t: number): number {
  return t <= 0 ? 0 : t >= 1 ? 1 : t;
}

/** Classic smoothstep: 0..1, monotone, zero velocity at both ends. */
export function smoothStep(t: number): number {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
}

/** Cubic ease-in-out: 0..1, monotone, zero velocity at both ends. */
export function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/** Cubic ease-out: fast start, zero velocity at the end. */
export function easeOutCubic(t: number): number {
  const x = clamp01(t);
  const y = 1 - x;
  return 1 - y * y * y;
}

// ---- movement smoothing (render layer) ----

export const MOVE_SMOOTH = {
  /** Critically damped spring natural frequency, rad/s. */
  omega: 72,
  /** Maximum presentation lag behind the interpolated sim position, px. */
  maxLagPx: 8,
  /** Larger target jumps (teleport / load / spawn) snap immediately. */
  teleportPx: 96,
  snapPx: 0.08,
  snapVel: 0.75,
  maxDtSec: 0.1,
} as const;

export interface SmoothPoint {
  x: number;
  y: number;
  vx: number;
  vy: number;
  active: boolean;
}

export function createSmoothPoint(): SmoothPoint {
  return { x: 0, y: 0, vx: 0, vy: 0, active: false };
}

/**
 * Per-unit critically damped follower for the interpolated sim position.
 * Starts (ease-in) and stops (ease-out) without overshoot: exact state
 * transition for a constant target over the frame, clamped to maxLagPx.
 * Call beginFrame once per draw, then sampleInto for every unit.
 */
export class MovementSmoother {
  private xs: number[] = [];
  private ys: number[] = [];
  private vxs: number[] = [];
  private vys: number[] = [];
  private inited: boolean[] = [];
  private dt = 0;
  private decay = 1;

  reset(): void {
    this.xs.length = 0;
    this.ys.length = 0;
    this.vxs.length = 0;
    this.vys.length = 0;
    this.inited.length = 0;
    this.dt = 0;
    this.decay = 1;
  }

  beginFrame(dtMs: number): void {
    this.dt = Math.min(MOVE_SMOOTH.maxDtSec, Math.max(0, dtMs) / 1000);
    this.decay = Math.exp(-MOVE_SMOOTH.omega * this.dt);
  }

  sampleInto(id: number, targetX: number, targetY: number, enabled: boolean, out: SmoothPoint): SmoothPoint {
    if (!enabled) {
      this.snap(id, targetX, targetY);
      out.x = targetX;
      out.y = targetY;
      out.vx = 0;
      out.vy = 0;
      out.active = false;
      return out;
    }
    if (!this.inited[id]) {
      this.snap(id, targetX, targetY);
      out.x = targetX;
      out.y = targetY;
      out.vx = 0;
      out.vy = 0;
      out.active = false;
      return out;
    }
    const jumpX = targetX - this.xs[id]!;
    const jumpY = targetY - this.ys[id]!;
    if (jumpX * jumpX + jumpY * jumpY > MOVE_SMOOTH.teleportPx * MOVE_SMOOTH.teleportPx) {
      this.snap(id, targetX, targetY);
      out.x = targetX;
      out.y = targetY;
      out.vx = 0;
      out.vy = 0;
      out.active = false;
      return out;
    }
    if (this.dt <= 0) {
      out.x = this.xs[id]!;
      out.y = this.ys[id]!;
      out.vx = this.vxs[id]!;
      out.vy = this.vys[id]!;
      out.active = out.x !== targetX || out.y !== targetY;
      return out;
    }

    const omega = MOVE_SMOOTH.omega;
    const dt = this.dt;
    const decay = this.decay;
    const maxLag = MOVE_SMOOTH.maxLagPx;

    let x = this.xs[id]!;
    let vx = this.vxs[id]!;
    let ex = x - targetX;
    const bx = vx + omega * ex;
    x = targetX + (ex + bx * dt) * decay;
    vx = (vx - omega * bx * dt) * decay;
    ex = x - targetX;
    if (ex > maxLag) { x = targetX + maxLag; ex = maxLag; }
    else if (ex < -maxLag) { x = targetX - maxLag; ex = -maxLag; }
    if (Math.abs(ex) < MOVE_SMOOTH.snapPx && Math.abs(vx) < MOVE_SMOOTH.snapVel) {
      x = targetX;
      vx = 0;
    }

    let y = this.ys[id]!;
    let vy = this.vys[id]!;
    let ey = y - targetY;
    const by = vy + omega * ey;
    y = targetY + (ey + by * dt) * decay;
    vy = (vy - omega * by * dt) * decay;
    ey = y - targetY;
    if (ey > maxLag) { y = targetY + maxLag; ey = maxLag; }
    else if (ey < -maxLag) { y = targetY - maxLag; ey = -maxLag; }
    if (Math.abs(ey) < MOVE_SMOOTH.snapPx && Math.abs(vy) < MOVE_SMOOTH.snapVel) {
      y = targetY;
      vy = 0;
    }

    this.xs[id] = x;
    this.ys[id] = y;
    this.vxs[id] = vx;
    this.vys[id] = vy;
    out.x = x;
    out.y = y;
    out.vx = vx;
    out.vy = vy;
    out.active = x !== targetX || y !== targetY || vx !== 0 || vy !== 0;
    return out;
  }

  private snap(id: number, x: number, y: number): void {
    this.xs[id] = x;
    this.ys[id] = y;
    this.vxs[id] = 0;
    this.vys[id] = 0;
    this.inited[id] = true;
  }
}

// ---- attack timeline ----

export type AttackPhase = 'windup' | 'impact' | 'recovery';

/**
 * Attack clip timeline in sim ticks (25/s):
 * windup 2 ticks (80 ms, shown during the last two cooldown ticks before the
 * blow lands) -> impact at tick 0 (the same tick the Sim applies damage) ->
 * recovery 6 ticks (240 ms). The full 8-tick clip (320 ms) fits well inside
 * the shortest hero cooldown (18 ticks, 720 ms) and never blocks movement.
 */
export const ATTACK_TIMELINE = {
  windupTicks: 2,
  impactTicks: 2,
  recoveryTicks: 6,
  clipTicks: 8,
  /** Legacy 4-frame attack sheet: frame 02 is the impact pose. */
  impactFrame: 2,
  legacyFrameCount: 4,
} as const;

/** 4-frame legacy attack sheet frame for an active attack age (impact frame first). */
export function attackClipFrame(ageTicks: number): number {
  const age = Math.max(0, ageTicks);
  return (Math.floor(age / 2) + ATTACK_TIMELINE.impactFrame) % ATTACK_TIMELINE.legacyFrameCount;
}

export function attackClipPhase(ageTicks: number): 'impact' | 'recovery' {
  return ageTicks < ATTACK_TIMELINE.impactTicks ? 'impact' : 'recovery';
}

/** Windup sheet frame for cooldown 2 -> frame 0, cooldown 1 -> frame 1. */
export function windupFrameForCooldown(cdTicks: number): number {
  const cd = Math.max(1, Math.min(ATTACK_TIMELINE.windupTicks, Math.round(cdTicks)));
  return ATTACK_TIMELINE.windupTicks - cd;
}

export function isWindupCooldown(cdTicks: number): boolean {
  return cdTicks >= 1 && cdTicks <= ATTACK_TIMELINE.windupTicks;
}

/**
 * 4-direction body attack strip used by the hero (frames 1..4):
 * windup 1 -> 2, impact strike 3, recovery follow-through 4 -> settle 1 -> 2.
 */
export function dir4AttackTimelineFrame(ageTicks: number, phase?: AttackPhase): 1 | 2 | 3 | 4 {
  if (phase === 'windup') return ageTicks <= -ATTACK_TIMELINE.windupTicks ? 1 : 2;
  const age = Math.max(0, ageTicks);
  if (age < ATTACK_TIMELINE.impactTicks) return 3;
  if (age < ATTACK_TIMELINE.impactTicks + 2) return 4;
  if (age < ATTACK_TIMELINE.impactTicks + 4) return 1;
  return 2;
}

// ---- walk phase by distance ----

/**
 * Fixed-point distance per walk frame (1 tile = 256 FP): 99 FP ~ 0.387 tile,
 * which is ~3 ticks at the default 3.2 tiles/s walk speed. Phase is strictly
 * proportional to distance travelled, so haste/slow/terrain change cadence
 * without depending on the absolute tick or wall time.
 */
export const WALK_FRAME_DISTANCE_FP = 99;

export function walkPhaseForDistance(distanceFP: number): number {
  if (!(distanceFP > 0)) return 0;
  return distanceFP / WALK_FRAME_DISTANCE_FP;
}

export function walkFrameForDistance(distanceFP: number, frames: number): number {
  const n = Math.max(1, Math.floor(frames));
  return Math.floor(walkPhaseForDistance(distanceFP)) % n;
}

// ---- hit reaction / knockback (render layer) ----

export const HIT_REACTION = {
  durationMs: 180,
  heavyDurationMs: 200,
  critDurationMs: 220,
  strengthPx: 5,
  heavyPx: 8,
  critPx: 11,
  killPx: 11,
  rotationRad: 0.075,
  maxPx: 14,
  /** Fraction of the reaction spent going out; the rest settles back. */
  peakAt: 0.18,
} as const;

export interface HitReactionPose {
  x: number;
  y: number;
  rotation: number;
  offsetPx: number;
  active: boolean;
  ageMs: number;
  durationMs: number;
}

export function createHitReactionPose(): HitReactionPose {
  return { x: 0, y: 0, rotation: 0, offsetPx: 0, active: false, ageMs: 0, durationMs: 0 };
}

/** Single C1 bump: fast shove out (easeOutCubic), settle back (easeInOutCubic). */
export function hitReactionBump(t: number): number {
  const x = clamp01(t);
  if (x <= 0 || x >= 1) return 0;
  const peak = HIT_REACTION.peakAt;
  if (x < peak) return easeOutCubic(x / peak);
  return 1 - easeInOutCubic((x - peak) / (1 - peak));
}

export function hitReactionPose(
  ageMs: number,
  durationMs: number,
  dirX: number,
  dirY: number,
  strengthPx: number,
  reducedMotion = false,
  out: HitReactionPose = createHitReactionPose(),
): HitReactionPose {
  const dur = Math.max(1, durationMs);
  const age = Math.max(0, ageMs);
  out.ageMs = age;
  out.durationMs = dur;
  if (reducedMotion || !(strengthPx > 0) || age >= dur) {
    out.x = 0;
    out.y = 0;
    out.rotation = 0;
    out.offsetPx = 0;
    out.active = false;
    return out;
  }
  const len = Math.hypot(dirX, dirY);
  const nx = len > 1e-6 ? dirX / len : 1;
  const ny = len > 1e-6 ? dirY / len : 0;
  const strength = Math.min(HIT_REACTION.maxPx, Math.max(0, strengthPx));
  const bump = hitReactionBump(age / dur);
  out.x = nx * strength * bump;
  out.y = ny * strength * bump * 0.72;
  out.rotation = (nx * 0.8 - ny * 0.2) * HIT_REACTION.rotationRad * bump;
  out.offsetPx = Math.hypot(out.x, out.y);
  out.active = bump > 0.001;
  return out;
}

interface HitReactionState {
  start: number;
  dirX: number;
  dirY: number;
  px: number;
  dur: number;
}

/** Per-unit short hit reaction / visual knockback; no Sim writes. */
export class HitReactionSystem {
  private readonly states = new Map<number, HitReactionState>();

  get activeCount(): number {
    return this.states.size;
  }

  trigger(
    id: number,
    dirX: number,
    dirY: number,
    strengthPx: number,
    durationMs: number,
    now: number,
    reducedMotion = false,
  ): boolean {
    if (reducedMotion || !(strengthPx > 0) || !(durationMs > 0)) {
      this.states.delete(id);
      return false;
    }
    this.states.set(id, {
      start: now,
      dirX,
      dirY,
      px: Math.min(HIT_REACTION.maxPx, strengthPx),
      dur: Math.max(1, durationMs),
    });
    return true;
  }

  sampleInto(id: number, now: number, reducedMotion: boolean, out: HitReactionPose): HitReactionPose {
    const s = this.states.get(id);
    if (!s) {
      out.x = 0;
      out.y = 0;
      out.rotation = 0;
      out.offsetPx = 0;
      out.active = false;
      return out;
    }
    const age = now - s.start;
    if (reducedMotion || age >= s.dur || age < 0) {
      this.states.delete(id);
      out.x = 0;
      out.y = 0;
      out.rotation = 0;
      out.offsetPx = 0;
      out.active = false;
      out.ageMs = Math.max(0, age);
      out.durationMs = s.dur;
      return out;
    }
    return hitReactionPose(age, s.dur, s.dirX, s.dirY, s.px, false, out);
  }

  clear(): void {
    this.states.clear();
  }
}

// ---- corpse presentation ----

export const CORPSE_VISUAL = {
  /** The legacy alpha fade used the last 200 corpse ticks (~8 s). */
  fadeTicks: 200,
  /** Once the death clip has played, bodies settle to this alpha and stay. */
  persistAlpha: 0.85,
  /** 12 ticks of die clip at 25/s: never fade or hide before this. */
  minDeathVisualMs: 480,
} as const;

/**
 * Corpse opacity: fully opaque through the death clip, then the legacy
 * corp/200 fade floored at persistAlpha so bodies remain on the field after
 * the Sim corpse timer expires (Sim still owns resurrection/targeting).
 */
export function corpseVisualAlpha(corpTicks: number, ageSinceDeathMs: number): number {
  if (ageSinceDeathMs < CORPSE_VISUAL.minDeathVisualMs) return 1;
  const fade = Math.max(0, Math.min(1, corpTicks / CORPSE_VISUAL.fadeTicks));
  return Math.max(CORPSE_VISUAL.persistAlpha, fade);
}
