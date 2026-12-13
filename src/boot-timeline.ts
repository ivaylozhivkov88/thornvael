/**
 * Boot timeline: named marks for the way from page load to the first playable
 * frame, plus the honest loading-screen progress that goes with them.
 *
 * Why it exists (T-044): the loading screen used to jump 18 → 42 → 72 → 100 on
 * hardcoded numbers while the slowest step (terrain art + atlases) sat on 72%
 * for seconds. The screen now reports the stage it is really on, and every
 * stage is stamped here so tools/boot-probe.mjs and the smoke tests can check
 * where the time went instead of trusting the label.
 */

export interface BootMark {
  /** Stage id, e.g. `data`, `terrain-art`. */
  name: string;
  /** Milliseconds since this module was evaluated (≈ first app script run). */
  at: number;
}

/** The visible stages of a mission boot, in order, with their share of the bar. */
export interface BootStage {
  name: string;
  label: string;
  /** Cumulative percentage shown once this stage is reached (0..100). */
  pct: number;
}

const startedAt =
  typeof performance !== "undefined" && typeof performance.now === "function"
    ? performance.now()
    : 0;

let marks: BootMark[] = [];

function now(): number {
  return typeof performance !== "undefined" &&
    typeof performance.now === "function"
    ? performance.now()
    : 0;
}

/** Records a stage mark and republishes the timeline on `window.__tvBoot`. */
export function bootMark(name: string): BootMark {
  const mark = { name, at: Math.round(now() - startedAt) };
  marks.push(mark);
  publish();
  return mark;
}

/** All marks recorded so far, in order (a copy: the timeline itself is private). */
export function bootMarks(): readonly BootMark[] {
  return marks.slice();
}

/** Milliseconds since the app code started, at the moment of the call. */
export function bootElapsed(): number {
  return Math.round(now() - startedAt);
}

/** Test hook: starts a fresh timeline. */
export function bootReset(): void {
  marks = [];
  publish();
}

function publish(): void {
  if (typeof window === "undefined") return;
  (
    window as Window & { __tvBoot?: { elapsed: number; marks: BootMark[] } }
  ).__tvBoot = {
    elapsed: bootElapsed(),
    marks: marks.slice(),
  };
}
