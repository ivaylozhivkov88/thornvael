// WIRE1 / Kokoro B.8: runtime triggers for the three mission-radio kinds that were
// indexed but never fired (mid / danger / reinforce). Each kind fires at most once
// per mission and only from live mission state, never from wall-clock timers.

export type MissionRadioTriggerKind = 'mid' | 'danger' | 'reinforce';

export interface MissionRadioSnapshot {
  /** Enemies still alive on team 1 (sim.cb.alive[1]); includes staged-but-hidden groups. */
  foesAlive: number;
  /** Living enemies currently on the field (not hidden by script phaseOutGroup). */
  foesActive: number;
  /** Authored mission objectives already marked done (script sub-objective === 2). */
  objectivesDone: number;
  /** Authored objectives tracked by the mission script (obj.N keys). */
  objectivesTotal: number;
  /** Hero health fraction 0..1 (0 when the hero is down). */
  heroHpPct: number;
  /** Living active enemies within DANGER_RADIUS_TILES of the hero. */
  nearbyFoes: number;
}

/** A pack closing on the hero: 4+ active enemies within 6 tiles. */
export const DANGER_NEARBY_FOES = 4;
export const DANGER_RADIUS_TILES = 6;
/**
 * Single-objective missions (stitched act worlds, hold-the-bridge) have no half-way
 * objective marker, so `mid` fires when the opening quarter of the enemy force is
 * broken — a distinct moment before the half_cleared line at 50%.
 */
export const MID_FALLBACK_FOES_FRACTION = 0.75;

/** Authored objective progress from the mission document and its script sub-objectives. */
export function objectiveProgress(
  text: Readonly<Record<string, unknown>>,
  sub: readonly number[] | undefined,
): { done: number; total: number } {
  const limit = sub ? Math.min(16, sub.length) : 16;
  let total = 0;
  let done = 0;
  for (let i = 0; i < limit && text[`obj.${i}`] !== undefined; i++) {
    total++;
    if (sub?.[i] === 2) done++;
  }
  return { done, total };
}

export class MissionRadioTriggers {
  private fired = new Set<MissionRadioTriggerKind>();
  private started = false;
  private foesStart = 0;
  private prevActive = 0;

  reset(): void {
    this.fired.clear();
    this.started = false;
    this.foesStart = 0;
    this.prevActive = 0;
  }

  hasFired(kind: MissionRadioTriggerKind): boolean {
    return this.fired.has(kind);
  }

  /** Feed one frame of live mission state; returns the kinds that should fire now. */
  update(s: MissionRadioSnapshot): MissionRadioTriggerKind[] {
    if (!this.started) {
      // First observation seeds the baselines; nothing fires on the opening frame.
      this.started = true;
      this.foesStart = Math.max(1, s.foesAlive);
      this.prevActive = Math.max(0, s.foesActive);
      return [];
    }
    const out: MissionRadioTriggerKind[] = [];
    const mark = (kind: MissionRadioTriggerKind): void => {
      if (this.fired.has(kind)) return;
      this.fired.add(kind);
      out.push(kind);
    };

    // mid: halfway through the authored objectives (2+ objectives), or — for
    // single-objective missions — the opening quarter of the enemy force broken.
    if (s.objectivesTotal >= 2) {
      if (s.objectivesDone > 0 && s.objectivesDone * 2 >= s.objectivesTotal) mark('mid');
    } else if (
      s.foesAlive > 0 &&
      this.foesStart >= 4 &&
      s.foesAlive <= this.foesStart * MID_FALLBACK_FOES_FRACTION
    ) {
      mark('mid');
    }

    // danger: a living hero is being closed on by a pack.
    if (s.heroHpPct > 0 && s.nearbyFoes >= DANGER_NEARBY_FOES) mark('danger');

    // reinforce: a staged script group phases in (phaseInGroup) or an outpost
    // repopper brings a group back, so the active enemy count rises after opening.
    if (s.foesActive > this.prevActive && s.foesActive > 0) mark('reinforce');
    this.prevActive = Math.max(0, s.foesActive);
    return out;
  }
}
