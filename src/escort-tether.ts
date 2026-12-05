/**
 * Escort tether: the escorted NPC physically follows the hero (C-09).
 *
 * The quest runtime only knows "the hero walked out of a safe area" and
 * "the hero came back to one". That let the player accept an escort and run
 * away for free: the NPC was an abstraction, so nothing could be left behind.
 * This module gives the escorted one a body — a trail position that moves
 * toward the hero at a slightly slower walking pace. A hero who keeps running
 * stretches the gap; past the leash the NPC "falls behind" and a grace
 * countdown starts. Re-entering the leash cancels it, running out of time
 * fails the step.
 *
 * Pure math + a tiny state machine: no DOM, no sim imports, so it is testable
 * on its own and cheap enough to tick every frame.
 */

/** Tiles from the hero past which the escorted one counts as falling behind. */
export const ESCORT_LEASH_TILES = 12;
/** Time outside the leash before the escort fails (warning toast at the start). */
export const ESCORT_GRACE_MS = 8_000;
/** Trail speed of the escorted NPC in tiles per second (hero walks 3.2). */
export const ESCORT_FOLLOW_TILES_PER_SEC = 2.2;
/** Longest delta a single tick may apply, so a backgrounded tab cannot eat the grace. */
const MAX_TICK_MS = 1_000;

export interface EscortPoint {
  x: number;
  y: number;
}

export type EscortPhase = "following" | "behind" | "failed";

export interface EscortTickResult {
  phase: EscortPhase;
  /** Tiles between hero and the escorted one after this tick, 0.1 precision. */
  distance: number;
  /** Grace left in ms (0 unless `phase === 'behind'`). */
  graceLeftMs: number;
  /** True on the tick the escorted one crossed the leash. */
  behindStarted: boolean;
  /** True on the tick the hero came back inside the leash (or the tether paused). */
  recovered: boolean;
  /** True once, on the tick the grace ran out. */
  failed: boolean;
}

const NO_EVENT: Omit<EscortTickResult, "phase" | "distance" | "graceLeftMs"> = {
  behindStarted: false,
  recovered: false,
  failed: false,
};

const round1 = (n: number): number => Math.round(n * 10) / 10;

/**
 * One escorted NPC's leash. `place()` starts a fresh escort, `sync()` is the
 * "paused" snap (towns, safe regions, dialogue): the NPC is at the hero's side
 * and the countdown is dropped, so leaving a town never starts mid-fail.
 */
export class EscortTether {
  private followerX = 0;
  private followerY = 0;
  private phase: EscortPhase = "following";
  private graceLeft = 0;
  private gap = 0;

  constructor(
    private readonly leash = ESCORT_LEASH_TILES,
    private readonly graceMs = ESCORT_GRACE_MS,
    private readonly followSpeed = ESCORT_FOLLOW_TILES_PER_SEC,
  ) {}

  /** Start (or restart) the escort with the NPC at the hero's side. */
  place(hero: EscortPoint): void {
    this.followerX = hero.x;
    this.followerY = hero.y;
    this.phase = "following";
    this.graceLeft = 0;
    this.gap = 0;
  }

  /** Snap the NPC to the hero and drop any countdown (safe region / dialogue / UI). */
  sync(hero: EscortPoint): boolean {
    const wasBehind = this.phase === "behind";
    this.place(hero);
    return wasBehind;
  }

  get currentPhase(): EscortPhase {
    return this.phase;
  }

  get distance(): number {
    return round1(this.gap);
  }

  get graceLeftMs(): number {
    return this.phase === "behind" ? Math.max(0, Math.round(this.graceLeft)) : 0;
  }

  /**
   * Advance the tether by `dtMs` with the hero at `hero`.
   * `paused` covers towns, safe regions, dialogue and open sheets: the NPC is
   * glued to the hero and no countdown runs.
   */
  update(dtMs: number, hero: EscortPoint, paused = false): EscortTickResult {
    if (paused) {
      const wasBehind = this.sync(hero);
      return {
        phase: this.phase,
        distance: 0,
        graceLeftMs: 0,
        ...NO_EVENT,
        recovered: wasBehind,
      };
    }
    if (this.phase === "failed") {
      return { phase: "failed", distance: this.distance, graceLeftMs: 0, ...NO_EVENT };
    }

    const dt = Math.min(MAX_TICK_MS, Math.max(0, dtMs)) / 1000;
    const dx = hero.x - this.followerX;
    const dy = hero.y - this.followerY;
    let dist = Math.hypot(dx, dy);
    const step = Math.min(dist, this.followSpeed * dt);
    if (dist > 0) {
      this.followerX += (dx / dist) * step;
      this.followerY += (dy / dist) * step;
      dist -= step;
    }
    this.gap = Math.max(0, dist);

    if (this.gap > this.leash) {
      const started = this.phase !== "behind";
      if (started) {
        this.phase = "behind";
        this.graceLeft = this.graceMs;
        return { phase: "behind", distance: round1(this.gap), graceLeftMs: this.graceLeft, ...NO_EVENT, behindStarted: true };
      }
      this.graceLeft -= dtMs;
      if (this.graceLeft <= 0) {
        this.phase = "failed";
        this.graceLeft = 0;
        return { phase: "failed", distance: round1(this.gap), graceLeftMs: 0, ...NO_EVENT, failed: true };
      }
      return { phase: "behind", distance: round1(this.gap), graceLeftMs: Math.round(this.graceLeft), ...NO_EVENT };
    }

    const recovered = this.phase === "behind";
    this.phase = "following";
    this.graceLeft = 0;
    return { phase: "following", distance: round1(this.gap), graceLeftMs: 0, ...NO_EVENT, recovered };
  }
}

/** "escort behind: 14 m" — the suffix the quest tracker appends while the NPC lags. */
export function escortTrackerSuffix(result: Pick<EscortTickResult, "phase" | "distance">): string | null {
  if (result.phase === "failed") return "escort lost";
  if (result.phase !== "behind") return null;
  return `escort behind: ${Math.max(0, Math.round(result.distance))} m`;
}
