/** One full day lasts 20 minutes of real time (25 ticks per second). */
export const DAY_TICKS = 20 * 60 * 25;
/** Ticks per game hour (30 000 / 24 = 1 250, so 1 game hour = 50 real seconds). */
export const TICKS_PER_HOUR = DAY_TICKS / 24;
/** Tick 0 is 06:00, so midnight sits 6 hours (7 500 ticks) into the cycle. */
export const MIDNIGHT_TICKS = 6 * TICKS_PER_HOUR;
/** Real seconds per game hour (DAY_TICKS / 25 / 24 = 50). */
export const SECONDS_PER_HOUR = DAY_TICKS / 25 / 24;

export const DAYLIGHT_MIN = 75;
export const DAYLIGHT_MAX = 255;

/**
 * Daylight curve keyframes from paket18-020 §3.1: [hour of day, daylight].
 * The cycle starts at 06:00 (tick 0); keys are in 24h clock time so the curve
 * can be read directly against `clockText` / `dayHour`.
 */
export const DAYLIGHT_KEYS: readonly (readonly [number, number])[] = [
  [0, 75],
  [4, 75],
  [4.5, 75],
  [5, 75],
  [5.5, 95],
  [6, 140],
  [6.5, 200],
  [7, 240],
  [8, 255],
  [17, 255],
  [17.5, 245],
  [18.5, 215],
  [19, 175],
  [19.5, 130],
  [20, 100],
  [21, 75],
  [24, 75],
];

/**
 * Peak slope cap in daylight units per real second. The spec ceiling is 3/s; keeping
 * the continuous curve at ~2.5/s leaves room for integer rounding so no 1-second
 * window ever changes by more than 3 units.
 */
export const MAX_DAYLIGHT_PER_SECOND = 2.5;

export type DayPhase = 'dawn' | 'day' | 'dusk' | 'night';

function modDay(tick: number): number {
  return ((tick % DAY_TICKS) + DAY_TICKS) % DAY_TICKS;
}

/** Smoothstep 3t² − 2t³ (zero slope at both keyframes). */
function smoothstep(t: number): number {
  return t * t * (3 - 2 * t);
}

/**
 * Symmetric C1 easing with peak slope `m` (m in [1, 1.5]): quadratic ramp up to slope
 * `m`, linear middle, mirrored ramp down. Used only on the few segments whose pure
 * smoothstep peak (1.5 × average rate) would exceed MAX_DAYLIGHT_PER_SECOND.
 */
function boundedSmoothstep(t: number, m: number): number {
  if (m >= 1.5) return smoothstep(t);
  if (m <= 1) return t;
  const t0 = 1 - 1 / m;
  const a = m / (2 * t0);
  if (t <= t0) return a * t * t;
  if (t >= 1 - t0) {
    const u = 1 - t;
    return 1 - a * u * u;
  }
  return m * (t - t0) + a * t0 * t0;
}

/** Fractional hour of day in [0, 24) for a tick; tick 0 = 06:00. */
export function dayHour(tick: number): number {
  const h = (modDay(tick) / TICKS_PER_HOUR + 6) % 24;
  // Guard against float dust at exact boundaries (e.g. 24 - 1e-16).
  return h >= 24 ? 0 : h;
}

/**
 * Daylight 75 (deep night) .. 255 (full day) for a game tick. Integer-only output so it
 * can drive simulation rules (vision) as well as lighting. Smoothstep between the
 * keyframes of paket18-020 §3.1; never below 75, never changes faster than 3/s.
 */
export function dayLight(tick: number): number {
  const hour = dayHour(tick);
  let i = 0;
  while (i < DAYLIGHT_KEYS.length - 2 && hour >= DAYLIGHT_KEYS[i + 1]![0]) i++;
  const [h0, v0] = DAYLIGHT_KEYS[i]!;
  const [h1, v1] = DAYLIGHT_KEYS[i + 1]!;
  if (v0 === v1) return v0;
  const t = Math.max(0, Math.min(1, (hour - h0) / (h1 - h0)));
  const rate = Math.abs(v1 - v0) / ((h1 - h0) * SECONDS_PER_HOUR);
  const peak = 1.5 * rate;
  const e = peak <= MAX_DAYLIGHT_PER_SECOND ? smoothstep(t) : boundedSmoothstep(t, MAX_DAYLIGHT_PER_SECOND / rate);
  const v = v0 + (v1 - v0) * e;
  return Math.max(DAYLIGHT_MIN, Math.min(DAYLIGHT_MAX, Math.round(v)));
}

/**
 * Gameplay phase boundaries from paket18-020 §3.1:
 * dawn 05:00–07:00, day 07:00–18:30, dusk 18:30–20:00, night 20:00–05:00.
 * Midnight is an event moment, not a separate light phase.
 */
export function dayPhase(tick: number): DayPhase {
  const sinceMidnight = (Math.floor(modDay(tick)) + MIDNIGHT_TICKS) % DAY_TICKS;
  if (sinceMidnight < 5 * TICKS_PER_HOUR || sinceMidnight >= 20 * TICKS_PER_HOUR) return 'night';
  if (sinceMidnight < 7 * TICKS_PER_HOUR) return 'dawn';
  if (sinceMidnight < 18.5 * TICKS_PER_HOUR) return 'day';
  return 'dusk';
}

/**
 * Fog-of-war vision radius in tiles for a daylight value (paket18-020 §3.1):
 * 8 by day (≥200), 7 through dawn/dusk (≥130), 6 at night (<130). Thresholds mean
 * the radius steps once per crossing instead of a binary jump at 120.
 */
export function visionRadiusAt(daylight: number): 6 | 7 | 8 {
  if (daylight >= 200) return 8;
  if (daylight >= 130) return 7;
  return 6;
}

/**
 * Tick offset for the `?time=` URL hook: `night` = 70% of the day (22:48), named
 * moments (dawn 05:30, morning 09:00, midday 12:00, afternoon 15:00, evening 19:30)
 * or an explicit hour 0..24. Anything unknown returns 0 (06:00).
 */
export function dayTimeOffset(raw: string | null): number {
  if (!raw) return 0;
  const key = raw.toLowerCase();
  if (key === 'night') return Math.floor(DAY_TICKS * 0.7);
  const named: Record<string, number> = {
    dawn: 5.5,
    morning: 9,
    midday: 12,
    afternoon: 15,
    evening: 19.5,
  };
  const hour = named[key] ?? (Number.isFinite(Number(raw)) ? Number(raw) : NaN);
  if (!Number.isFinite(hour) || hour < 0 || hour >= 24) return 0;
  return Math.round((((hour - 6) % 24 + 24) % 24) * (DAY_TICKS / 24));
}

/** Clock label like "07:30" for a tick, with the cycle starting at 06:00. */
export function clockText(tick: number): string {
  const dayTick = modDay(Math.floor(tick));
  const minutes = Math.floor((((dayTick + MIDNIGHT_TICKS) % DAY_TICKS) * 24 * 60) / DAY_TICKS);
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
