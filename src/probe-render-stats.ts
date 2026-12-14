/**
 * Reddit palette probe (step 2a): lightweight per-frame render counters.
 *
 * Off by default and a complete no-op unless `?probe=reddit-palette` is set:
 * no GL monkey-patching, no global, no per-frame cost. With the probe on the
 * renderer calls `beginFrame`/`endFrame` around each drawn frame and we keep the
 * last 300 frames of (drawCalls, textureBinds, wall time) so the probe card /
 * Playwright can read averages and FPS through `window.__redditProbe.stats()`.
 */

export const PROBE_STATS_WINDOW = 300;

export interface FrameSample {
  readonly drawCalls: number;
  readonly textureBinds: number;
  readonly at: number;
}

export interface RenderStatsSnapshot {
  readonly window: number;
  readonly samples: number;
  /** Average GL draw calls per frame over the window (2 decimals). */
  readonly drawCalls: number;
  /** Average GL texture binds per frame over the window (2 decimals). */
  readonly textureBinds: number;
  /** Frames per second over the span of the sampled window (2 decimals). */
  readonly fps: number;
  readonly lastFrame: { readonly drawCalls: number; readonly textureBinds: number; readonly ms: number };
}

const EMPTY_SNAPSHOT: RenderStatsSnapshot = Object.freeze({
  window: PROBE_STATS_WINDOW,
  samples: 0,
  drawCalls: 0,
  textureBinds: 0,
  fps: 0,
  lastFrame: Object.freeze({ drawCalls: 0, textureBinds: 0, ms: 0 }),
});

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/** Pure sliding window over the last N rendered frames. */
export class RenderStatsWindow {
  private readonly buf: FrameSample[] = [];
  private head = 0;
  private count = 0;

  constructor(readonly capacity: number = PROBE_STATS_WINDOW) {
    if (!Number.isFinite(capacity) || capacity < 1) throw new Error('capacity must be >= 1');
  }

  push(sample: FrameSample): void {
    if (this.buf.length < this.capacity) {
      this.buf.push(sample);
      this.count = this.buf.length;
      this.head = this.count % this.capacity;
      return;
    }
    this.buf[this.head] = sample;
    this.head = (this.head + 1) % this.capacity;
    this.count = this.capacity;
  }

  reset(): void {
    this.buf.length = 0;
    this.head = 0;
    this.count = 0;
  }

  /** Oldest sample first. */
  private ordered(): FrameSample[] {
    if (this.count < this.capacity) return this.buf.slice(0, this.count);
    return [...this.buf.slice(this.head), ...this.buf.slice(0, this.head)];
  }

  snapshot(): RenderStatsSnapshot {
    const n = this.count;
    if (n === 0) return EMPTY_SNAPSHOT;
    const list = this.ordered();
    let draws = 0;
    let binds = 0;
    for (const s of list) {
      draws += s.drawCalls;
      binds += s.textureBinds;
    }
    const first = list[0]!;
    const last = list[n - 1]!;
    const spanMs = last.at - first.at;
    const fps = n > 1 && spanMs > 0 ? ((n - 1) * 1000) / spanMs : 0;
    const prev = n > 1 ? list[n - 2]! : last;
    return {
      window: this.capacity,
      samples: n,
      drawCalls: round2(draws / n),
      textureBinds: round2(binds / n),
      fps: round2(fps),
      lastFrame: {
        drawCalls: last.drawCalls,
        textureBinds: last.textureBinds,
        ms: round2(Math.max(0, last.at - prev.at)),
      },
    };
  }
}

export function emptyRenderStats(): RenderStatsSnapshot {
  return EMPTY_SNAPSHOT;
}

interface GlCounters {
  draws: number;
  binds: number;
}

interface GlLike {
  bindTexture?: (...args: unknown[]) => unknown;
  drawElements?: (...args: unknown[]) => unknown;
  drawArrays?: (...args: unknown[]) => unknown;
  drawElementsInstanced?: (...args: unknown[]) => unknown;
  drawArraysInstanced?: (...args: unknown[]) => unknown;
}

export interface AppLike {
  renderer?: unknown;
}

export interface ProbeStatsRecorder {
  beginFrame(): void;
  endFrame(now?: number): void;
  stats(): RenderStatsSnapshot;
  readonly window: RenderStatsWindow;
}

let activeRecorder: ProbeStatsRecorder | null = null;

/** Snapshot of the active probe recorder, or zeroes when the probe is off. */
export function probeRenderStats(): RenderStatsSnapshot {
  return activeRecorder ? activeRecorder.stats() : EMPTY_SNAPSHOT;
}

function wrapGl(gl: GlLike, counters: GlCounters): void {
  const wrapDraw = (name: keyof GlLike): void => {
    const orig = gl[name];
    if (typeof orig !== 'function') return;
    const bound = orig.bind(gl);
    gl[name] = (...args: unknown[]) => {
      counters.draws++;
      return bound(...args);
    };
  };
  const origBind = gl.bindTexture;
  if (typeof origBind === 'function') {
    const bound = origBind.bind(gl);
    gl.bindTexture = (...args: unknown[]) => {
      counters.binds++;
      return bound(...args);
    };
  }
  wrapDraw('drawElements');
  wrapDraw('drawArrays');
  wrapDraw('drawElementsInstanced');
  wrapDraw('drawArraysInstanced');
}

/**
 * Arms per-frame GL counters on an already-initialised app. Returns null (and
 * touches nothing) when the probe is off or there is no GL context to watch.
 */
export function installRedditProbeRenderStats(
  app: AppLike | null | undefined,
  probeEnabled: boolean,
): ProbeStatsRecorder | null {
  if (!probeEnabled || !app) return null;
  const gl = (app.renderer as { gl?: GlLike } | null | undefined)?.gl;
  if (!gl) return null;
  const counters: GlCounters = { draws: 0, binds: 0 };
  wrapGl(gl, counters);
  const window = new RenderStatsWindow(PROBE_STATS_WINDOW);
  let frameStart = 0;
  let inFlight = false;
  const recorder: ProbeStatsRecorder = {
    window,
    beginFrame(): void {
      counters.draws = 0;
      counters.binds = 0;
      frameStart = performance.now();
      inFlight = true;
    },
    endFrame(now: number = performance.now()): void {
      if (!inFlight) return;
      inFlight = false;
      window.push({ drawCalls: counters.draws, textureBinds: counters.binds, at: now });
    },
    stats(): RenderStatsSnapshot {
      return window.snapshot();
    },
  };
  activeRecorder = recorder;
  return recorder;
}

/** Test hook: drop the active recorder so unit tests do not leak state. */
export function clearActiveProbeRecorder(): void {
  activeRecorder = null;
}
