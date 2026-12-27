/**
 * Q152: adaptive graphics profiles and FPS-driven auto-tuning.
 *
 * `device-tier.ts` answers "what kind of device is this?" once at startup.
 * This module turns that answer into a concrete quality preset (resolution
 * cap, effect tier) and then watches frame times at runtime: when the frame
 * rate sits under ~80% of the display refresh for a couple of seconds the
 * resolution scale steps down (then effect detail), and after a sustained
 * smooth stretch it climbs back up, always bounded by the preset ceiling.
 *
 * Everything that decides a step is a pure function so it can be unit tested
 * with deterministic timestamps; the browser only feeds it measured stats.
 */
import type { DeviceProfile } from './device-tier';

export type GraphicsPreset = 'low' | 'medium' | 'high' | 'ultra';
export type GraphicsMode = 'auto' | GraphicsPreset;

export interface GraphicsPresetConfig {
  readonly label: string;
  /** Effect-layer quality tier understood by the renderer (0 Low, 1 Medium, 2 High). */
  readonly effectQuality: 0 | 1 | 2;
  /** Upper bound for the effective device pixel ratio before dynamic scaling. */
  readonly dprCap: number;
  /** Lower bound for the adaptive resolution scale inside this preset. */
  readonly minScale: number;
}

export const GRAPHICS_PRESETS: Record<GraphicsPreset, GraphicsPresetConfig> = {
  low: { label: 'Low', effectQuality: 0, dprCap: 1, minScale: 0.6 },
  medium: { label: 'Medium', effectQuality: 1, dprCap: 1.25, minScale: 0.65 },
  high: { label: 'High', effectQuality: 2, dprCap: 2, minScale: 0.7 },
  ultra: { label: 'Ultra', effectQuality: 2, dprCap: 2.5, minScale: 0.75 },
};

export const PRESET_ORDER: readonly GraphicsPreset[] = ['low', 'medium', 'high', 'ultra'];
export const GRAPHICS_MODE_ORDER: readonly GraphicsMode[] = ['auto', 'low', 'medium', 'high', 'ultra'];
export const GRAPHICS_MODE_STORAGE_KEY = 'thornvael.graphicsMode';
export const LEGACY_QUALITY_STORAGE_KEY = 'thornvael.quality';

export function isGraphicsPreset(value: unknown): value is GraphicsPreset {
  return typeof value === 'string' && Object.hasOwn(GRAPHICS_PRESETS, value);
}

export function parseGraphicsMode(raw: string | null | undefined): GraphicsMode | null {
  if (typeof raw !== 'string') return null;
  const value = raw.trim().toLowerCase();
  if (value === 'auto') return 'auto';
  if (isGraphicsPreset(value)) return value;
  // Legacy numeric presets (0 Low, 1 Medium, 2 High) from old links/saves.
  if (value === '0') return 'low';
  if (value === '1') return 'medium';
  if (value === '2') return 'high';
  return null;
}

/** Resolve the saved mode, honouring the legacy 0..2 quality key when no mode was stored. */
export function resolveGraphicsMode(
  storedModeRaw: string | null | undefined,
  legacyQualityRaw: string | null | undefined,
  storedUxQualityRaw?: string | null | undefined,
): { mode: GraphicsMode; legacy: boolean } {
  const parsed = parseGraphicsMode(storedModeRaw);
  if (parsed) return { mode: parsed, legacy: false };
  if (typeof legacyQualityRaw === 'string') {
    const legacy = legacyQualityRaw.trim();
    if (legacy === '0' || legacy === '1' || legacy === '2') {
      return { mode: legacy === '0' ? 'low' : legacy === '1' ? 'medium' : 'high', legacy: true };
    }
  }
  if (typeof storedUxQualityRaw === 'string') {
    const ux = storedUxQualityRaw.trim().toLowerCase();
    if (ux === 'high' || ux === 'low') {
      return { mode: ux, legacy: true };
    }
  }
  return { mode: 'auto', legacy: false };
}

export function nextGraphicsMode(mode: GraphicsMode): GraphicsMode {
  const idx = GRAPHICS_MODE_ORDER.indexOf(mode);
  return GRAPHICS_MODE_ORDER[(idx + 1) % GRAPHICS_MODE_ORDER.length] ?? 'auto';
}

export interface PresetInput {
  tier: 0 | 1 | 2;
  score: number;
  form: DeviceProfile['form'];
  network: DeviceProfile['network'];
}

/** Pick the ceiling preset for Auto mode from the startup device profile. */
export function recommendedPreset(profile: PresetInput): GraphicsPreset {
  if (profile.network === 'slow') return 'low';
  if (profile.tier === 2) {
    return profile.score >= 96 && profile.form === 'desktop' ? 'ultra' : 'high';
  }
  if (profile.tier === 1) return 'medium';
  return 'low';
}

export function effectivePreset(mode: GraphicsMode, profile: PresetInput): GraphicsPreset {
  return mode === 'auto' ? recommendedPreset(profile) : mode;
}

/**
 * Effective render resolution: device DPR capped by the preset, then scaled
 * down by the adaptive controller. Never above 3x (no visible gain, huge
 * fill-rate cost) and never below 0.5x.
 */
export function computeResolution(dpr: number, preset: GraphicsPreset, scale: number): number {
  const safeDpr = Number.isFinite(dpr) && dpr > 0 ? dpr : 1;
  const safeScale = Number.isFinite(scale) ? Math.max(0.4, Math.min(1, scale)) : 1;
  const value = Math.min(safeDpr, GRAPHICS_PRESETS[preset].dprCap) * safeScale;
  return Math.round(Math.max(0.5, Math.min(3, value)) * 100) / 100;
}

/** Typical display refresh rates we snap an observed rAF cadence to. */
const REFRESH_RATES = [60, 90, 120, 144, 165, 240] as const;

/**
 * Estimate display refresh from raw rAF deltas. Very slow medians are treated
 * as a 60 Hz panel under load, not as a 30 Hz display: the adaptive target
 * should stay an achievable 60 Hz baseline. Missing/junk data falls back to 60.
 */
export function estimateRefreshHz(samples: readonly number[]): number {
  const usable = samples.filter((ms) => Number.isFinite(ms) && ms >= 3 && ms <= 100).sort((a, b) => a - b);
  if (usable.length === 0) return 60;
  const median = usable[Math.floor(usable.length / 2)]!;
  const observed = 1000 / median;
  if (observed < 50) return 60;
  let best: number = REFRESH_RATES[0];
  let bestDist = Infinity;
  for (const rate of REFRESH_RATES) {
    const dist = Math.abs(rate - observed) / rate;
    if (dist < bestDist) {
      bestDist = dist;
      best = rate;
    }
  }
  return bestDist <= 0.16 ? best : Math.max(50, Math.min(240, Math.round(observed)));
}

export interface FrameSummary {
  count: number;
  avgMs: number;
  p95Ms: number;
  maxMs: number;
  fps: number;
}

/** Summarize a frame-time window: average, 95th percentile tail and FPS. */
export function summarizeFrameTimes(samples: readonly number[]): FrameSummary {
  const usable = samples.filter((ms) => Number.isFinite(ms) && ms > 0);
  if (usable.length === 0) return { count: 0, avgMs: 0, p95Ms: 0, maxMs: 0, fps: 0 };
  let sum = 0;
  let max = 0;
  for (const ms of usable) {
    sum += ms;
    if (ms > max) max = ms;
  }
  const sorted = usable.slice().sort((a, b) => a - b);
  const p95 = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95))]!;
  const avg = sum / usable.length;
  return {
    count: usable.length,
    avgMs: avg,
    p95Ms: p95,
    maxMs: max,
    fps: avg > 0 ? 1000 / avg : 0,
  };
}

/** In-place insertion sort on a Float64Array prefix [0, len) with zero allocations. */
function sortFloat64Prefix(arr: Float64Array, len: number): void {
  for (let i = 1; i < len; i++) {
    const key = arr[i];
    let j = i - 1;
    while (j >= 0 && arr[j] > key) {
      arr[j + 1] = arr[j];
      j--;
    }
    arr[j + 1] = key;
  }
}

/**
 * Rolling frame-time window (about 2 s at 60 Hz). Long gaps from tab switches
 * are ignored so returning to the tab does not fake a slow frame stretch.
 */
export class FrameTimeMonitor {
  private readonly ring: Float64Array;
  private readonly scratch: Float64Array;
  private readonly capacity: number;
  private writeIdx = 0;
  private count = 0;
  private readonly latest: FrameSummary = { count: 0, avgMs: 0, p95Ms: 0, maxMs: 0, fps: 0 };

  constructor(capacity = 120) {
    this.capacity = Math.max(4, Math.floor(capacity));
    this.ring = new Float64Array(this.capacity);
    this.scratch = new Float64Array(this.capacity);
  }

  push(dtMs: number): FrameSummary {
    if (Number.isFinite(dtMs) && dtMs > 0 && dtMs <= 250) {
      this.ring[this.writeIdx] = dtMs;
      this.writeIdx = (this.writeIdx + 1) % this.capacity;
      if (this.count < this.capacity) this.count++;

      const n = this.count;
      let sum = 0;
      let max = 0;
      for (let i = 0; i < n; i++) {
        const v = this.ring[i];
        this.scratch[i] = v;
        sum += v;
        if (v > max) max = v;
      }
      sortFloat64Prefix(this.scratch, n);
      const p95 = this.scratch[Math.min(n - 1, Math.floor(n * 0.95))];
      const avg = sum / n;
      this.latest.count = n;
      this.latest.avgMs = avg;
      this.latest.p95Ms = p95;
      this.latest.maxMs = max;
      this.latest.fps = avg > 0 ? 1000 / avg : 0;
    }
    return this.latest;
  }

  stats(): FrameSummary {
    return this.latest;
  }

  reset(): void {
    this.writeIdx = 0;
    this.count = 0;
    this.latest.count = 0;
    this.latest.avgMs = 0;
    this.latest.p95Ms = 0;
    this.latest.maxMs = 0;
    this.latest.fps = 0;
  }
}

export interface AdaptiveState {
  readonly preset: GraphicsPreset;
  readonly effectQuality: 0 | 1 | 2;
  readonly scale: number;
  readonly slowSince: number | null;
  readonly fastSince: number | null;
  readonly lastChangeAt: number;
}

export interface AdaptiveSample {
  now: number;
  avgMs: number;
  p95Ms: number;
  /** False while hidden, paused or in a menu: timers freeze instead of counting. */
  active: boolean;
  refreshHz: number;
}

export interface AdaptiveThresholds {
  lowFps: number;
  recoverFps: number;
  lowMs: number;
  recoverMs: number;
  slowMs: number;
  fastMs: number;
  cooldownMs: number;
  scaleStep: number;
}

export const MIN_TARGET_FPS = 30;
export const CRITICAL_FRAME_MS = 1000 / MIN_TARGET_FPS;
export const AUTO_MIN_SCALE = 0.6;

export function isBelowMinFps(avgMs: number): boolean {
  return Number.isFinite(avgMs) && avgMs > CRITICAL_FRAME_MS;
}

const THRESHOLDS_CACHE = new Map<number, AdaptiveThresholds>();

export function adaptiveThresholds(refreshHz: number): AdaptiveThresholds {
  const hz = Number.isFinite(refreshHz) && refreshHz >= 30 ? Math.min(240, refreshHz) : 60;
  const cached = THRESHOLDS_CACHE.get(hz);
  if (cached) return cached;
  const lowFps = Math.max(45, hz * 0.8);
  const recoverFps = Math.max(55, hz * 0.94);
  const t: AdaptiveThresholds = {
    lowFps,
    recoverFps,
    lowMs: 1000 / lowFps,
    recoverMs: 1000 / recoverFps,
    slowMs: 2500,
    fastMs: 4000,
    cooldownMs: 3000,
    scaleStep: 0.85,
  };
  THRESHOLDS_CACHE.set(hz, t);
  return t;
}

export function createAdaptiveState(preset: GraphicsPreset): AdaptiveState {
  return {
    preset,
    effectQuality: GRAPHICS_PRESETS[preset].effectQuality,
    scale: 1,
    slowSince: null,
    fastSince: null,
    lastChangeAt: -Infinity,
  };
}

export interface AdaptiveChange {
  kind: 'down' | 'up';
  /** Which lever moved; resolution is always spent before effect detail on the way down. */
  component: 'resolution' | 'effects';
  reason: 'slow' | 'fast';
}

export interface AdaptiveStepResult {
  state: AdaptiveState;
  change: AdaptiveChange | null;
}

export interface AdaptiveStepOptions {
  /** Operating mode ('auto' allows dropping to the 0.60x floor below 30 fps unless minScale overrides it). */
  mode?: GraphicsMode;
  /** When false, adaptive tuning is locked (manual preset) and never downscales. */
  adaptive?: boolean;
  /** Optional minimum resolution scale floor override (e.g. 0.85 for High/Ultra). */
  minScale?: number;
  /** Optional minimum effectQuality floor override (e.g. 1 so High never drops to Low). */
  minEffectQuality?: 0 | 1 | 2;
}

function roundScale(value: number): number {
  return Math.round(Math.max(0.4, Math.min(1, value)) * 100) / 100;
}

/**
 * Advance the adaptive controller by one frame-time summary. Pure: the same
 * state and sample always produce the same next state.
 */
export function stepAdaptiveQuality(
  state: AdaptiveState,
  sample: AdaptiveSample,
  options?: AdaptiveStepOptions,
): AdaptiveStepResult {
  if (options?.adaptive === false) {
    if (state.slowSince === null && state.fastSince === null) return { state, change: null };
    return { state: { ...state, slowSince: null, fastSince: null }, change: null };
  }
  if (!sample.active) {
    if (state.slowSince === null && state.fastSince === null) return { state, change: null };
    return { state: { ...state, slowSince: null, fastSince: null }, change: null };
  }
  if (!Number.isFinite(sample.avgMs) || sample.avgMs <= 0) return { state, change: null };

  const cfg = GRAPHICS_PRESETS[state.preset];
  const belowMinFps = isBelowMinFps(sample.avgMs);
  const allowAutoFloor =
    options?.minScale === undefined &&
    belowMinFps &&
    (options?.mode === 'auto' || state.preset === 'low' || state.preset === 'medium');
  const baseMinScale = allowAutoFloor ? AUTO_MIN_SCALE : cfg.minScale;
  const minScale = Math.max(baseMinScale, options?.minScale ?? baseMinScale);
  const minEffectQuality = Math.max(0, Math.min(cfg.effectQuality, options?.minEffectQuality ?? 0)) as 0 | 1 | 2;
  const t = adaptiveThresholds(sample.refreshHz);
  const slow = belowMinFps || sample.avgMs > t.lowMs || sample.p95Ms > t.lowMs * 1.6;
  const fast = !belowMinFps && sample.avgMs < t.recoverMs && sample.p95Ms < t.recoverMs * 1.6;
  const effectiveSlowMs = belowMinFps ? Math.min(t.slowMs, 1500) : t.slowMs;
  const cooled = sample.now - state.lastChangeAt >= t.cooldownMs;

  if (slow) {
    const slowSince = state.slowSince ?? sample.now;
    if (sample.now - slowSince < effectiveSlowMs || !cooled) {
      return { state: { ...state, slowSince, fastSince: null }, change: null };
    }
    // 1) spend resolution scale first, 2) then drop one effect tier.
    if (state.scale > minScale + 0.001) {
      const scale = roundScale(Math.max(minScale, state.scale * t.scaleStep));
      if (scale < state.scale) {
        return {
          state: { ...state, scale, slowSince: null, fastSince: null, lastChangeAt: sample.now },
          change: { kind: 'down', component: 'resolution', reason: 'slow' },
        };
      }
    }
    if (state.effectQuality > minEffectQuality) {
      return {
        state: {
          ...state,
          effectQuality: (state.effectQuality - 1) as 0 | 1 | 2,
          slowSince: null,
          fastSince: null,
          lastChangeAt: sample.now,
        },
        change: { kind: 'down', component: 'effects', reason: 'slow' },
      };
    }
    // Nothing left to lower: keep the timer recent so we re-check later.
    return { state: { ...state, slowSince: sample.now, fastSince: null }, change: null };
  }

  if (fast) {
    const fastSince = state.fastSince ?? sample.now;
    if (sample.now - fastSince < t.fastMs || !cooled) {
      return { state: { ...state, fastSince, slowSince: null }, change: null };
    }
    // Recover effect detail first, then resolution back up to the preset cap.
    if (state.effectQuality < cfg.effectQuality) {
      return {
        state: {
          ...state,
          effectQuality: (state.effectQuality + 1) as 0 | 1 | 2,
          slowSince: null,
          fastSince: null,
          lastChangeAt: sample.now,
        },
        change: { kind: 'up', component: 'effects', reason: 'fast' },
      };
    }
    if (state.scale < 1 - 0.001) {
      const scale = roundScale(Math.min(1, state.scale / t.scaleStep));
      if (scale > state.scale) {
        return {
          state: { ...state, scale, slowSince: null, fastSince: null, lastChangeAt: sample.now },
          change: { kind: 'up', component: 'resolution', reason: 'fast' },
        };
      }
    }
    return { state: { ...state, fastSince: sample.now, slowSince: null }, change: null };
  }

  if (state.slowSince === null && state.fastSince === null) return { state, change: null };
  return { state: { ...state, slowSince: null, fastSince: null }, change: null };
}
