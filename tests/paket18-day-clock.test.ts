import { describe, expect, it } from 'vitest';
import { Terrain, type GameMap } from '../src/map';
import {
  DAYLIGHT_MAX,
  DAYLIGHT_MIN,
  DAY_TICKS,
  MAX_DAYLIGHT_PER_SECOND,
  TICKS_PER_HOUR,
  clockText,
  dayHour,
  dayLight,
  dayPhase,
  dayTimeOffset,
  visionRadiusAt,
} from '../src/sim/daynight';
import { Sim } from '../src/sim/sim';

/** Tick for a 24h clock time (h may be fractional hours, e.g. 5.5 = 05:30). */
function tickAt(hour: number, minute = 0): number {
  return Math.round((((hour + minute / 60 - 6) % 24 + 24) % 24) * TICKS_PER_HOUR);
}

function field(w: number, h: number): GameMap {
  return {
    w,
    h,
    terrain: new Uint8Array(w * h).fill(Terrain.Grass),
    height: new Uint8Array(w * h),
    blocked: new Uint8Array(w * h),
    objects: [],
    light: new Uint8Array(w * h).fill(200),
  };
}

describe('paket18 claim 1 — 20-minute day', () => {
  it('lasts 30 000 ticks: 20 real minutes at 25 ticks/s, 1 game hour = 50 real seconds', () => {
    expect(DAY_TICKS).toBe(20 * 60 * 25);
    expect(DAY_TICKS).toBe(30_000);
    expect(TICKS_PER_HOUR).toBe(1250);
    expect(DAY_TICKS / 25).toBe(20 * 60);
  });

  it('dayHour maps tick 0 to 06:00 and wraps a 24h day', () => {
    expect(dayHour(0)).toBe(6);
    expect(dayHour(Math.round(6 * TICKS_PER_HOUR))).toBe(12);
    expect(dayHour(DAY_TICKS)).toBe(6);
    expect(dayHour(-1)).toBeCloseTo(6 - 1 / TICKS_PER_HOUR, 6);
    expect(dayHour(tickAt(0))).toBe(0);
  });

  it('hits every keyframe of paket18-020 §3.1 within ±1', () => {
    const expected: [number, number][] = [
      [0, 75],
      [4, 75],
      [4.5, 75],
      [5, 75],
      [5.5, 95],
      [6, 140],
      [6.5, 200],
      [7, 240],
      [8, 255],
      [12, 255],
      [17, 255],
      [17.5, 245],
      [18.5, 215],
      [19, 175],
      [19.5, 130],
      [20, 100],
      [21, 75],
      [23, 75],
    ];
    for (const [hour, want] of expected) {
      expect(Math.abs(dayLight(tickAt(hour)) - want), `hour ${hour}`).toBeLessThanOrEqual(1);
    }
  });

  it('interpolates with smoothstep, monotone between keyframes and never below 75 / above 255', () => {
    // 05:30 → 06:00: 95 → 140, midpoint ≈ 117.5 (smoothstep symmetric -> ~118)
    const mid = dayLight(tickAt(5.75));
    expect(Math.abs(mid - 118)).toBeLessThanOrEqual(1);
    // Quarter point: smoothstep(0.25) = 0.15625 -> 95 + 45 * 0.15625 ≈ 102.0
    const quarter = dayLight(tickAt(5.625));
    expect(Math.abs(quarter - 102)).toBeLessThanOrEqual(1);
    // Not linear: the linear quarter would be 106.25; smoothstep stays well below it.
    expect(quarter).toBeLessThan(105);

    // Monotone between adjacent keyframes, integer 75..255 everywhere, ≤1 unit per tick.
    let prev = dayLight(0);
    for (let t = 1; t <= DAY_TICKS; t++) {
      const v = dayLight(t);
      expect(Number.isInteger(v)).toBe(true);
      expect(v).toBeGreaterThanOrEqual(DAYLIGHT_MIN);
      expect(v).toBeLessThanOrEqual(DAYLIGHT_MAX);
      expect(Math.abs(v - prev)).toBeLessThanOrEqual(1);
      prev = v;
    }
    // Monotone inside the rising (05:30 → 06:30) and falling (18:30 → 20:00) runs.
    for (const [a, b, dir] of [
      [tickAt(5.5), tickAt(6.5), 1],
      [tickAt(18.5), tickAt(20), -1],
    ] as const) {
      let last = dayLight(a);
      for (let t = a + 1; t <= b; t++) {
        const v = dayLight(t);
        expect(dir * (v - last)).toBeGreaterThanOrEqual(0);
        last = v;
      }
    }
    // Flat night: 21:00 → 04:30 is exactly 75.
    for (let t = tickAt(21); t <= tickAt(4.5); t++) {
      expect(dayLight(t)).toBe(75);
    }
  });

  it('never changes faster than 3 daylight units per real second (25 ticks)', () => {
    expect(MAX_DAYLIGHT_PER_SECOND).toBeLessThanOrEqual(3);
    let maxOneSecond = 0;
    for (let t = 0; t < DAY_TICKS; t++) {
      const d = Math.abs(dayLight(t + 25) - dayLight(t));
      if (d > maxOneSecond) maxOneSecond = d;
      expect(d, `tick ${t}`).toBeLessThanOrEqual(3);
    }
    expect(maxOneSecond).toBeLessThanOrEqual(3);
    expect(maxOneSecond).toBeGreaterThan(0);
  });

  it('wraps every 24h and accepts negative ticks', () => {
    for (const t of [0, 1, 749, 7500, 12345, 15500, 22222, 28749]) {
      expect(dayLight(t + DAY_TICKS)).toBe(dayLight(t));
      expect(dayLight(t - DAY_TICKS)).toBe(dayLight(t));
    }
    expect(clockText(-1)).toBe(clockText(DAY_TICKS - 1));
  });

  it('dayPhase boundaries: dawn 05:00–07:00, day 07:00–18:30, dusk 18:30–20:00, night 20:00–05:00', () => {
    expect(dayPhase(tickAt(4, 59))).toBe('night');
    expect(dayPhase(tickAt(5, 0))).toBe('dawn');
    expect(dayPhase(tickAt(6, 59))).toBe('dawn');
    expect(dayPhase(tickAt(7, 0))).toBe('day');
    expect(dayPhase(tickAt(12, 0))).toBe('day');
    expect(dayPhase(tickAt(18, 29))).toBe('day');
    expect(dayPhase(tickAt(18, 30))).toBe('dusk');
    expect(dayPhase(tickAt(19, 59))).toBe('dusk');
    expect(dayPhase(tickAt(20, 0))).toBe('night');
    expect(dayPhase(tickAt(0, 0))).toBe('night');
    expect(dayPhase(tickAt(23, 59))).toBe('night');
    // phase repeats with the 24h cycle
    expect(dayPhase(tickAt(19, 0) + DAY_TICKS)).toBe(dayPhase(tickAt(19, 0)));
  });

  it('vision radius steps 8 / 7 / 6 at daylight 200 and 130', () => {
    expect(visionRadiusAt(255)).toBe(8);
    expect(visionRadiusAt(215)).toBe(8); // 18:30
    expect(visionRadiusAt(200)).toBe(8); // 06:30
    expect(visionRadiusAt(199)).toBe(7);
    expect(visionRadiusAt(175)).toBe(7); // 19:00
    expect(visionRadiusAt(140)).toBe(7); // 06:00
    expect(visionRadiusAt(130)).toBe(7); // 19:30
    expect(visionRadiusAt(129)).toBe(6);
    expect(visionRadiusAt(100)).toBe(6); // 20:00
    expect(visionRadiusAt(75)).toBe(6);
  });

  it('clockText keeps the 24h format with tick 0 = 06:00', () => {
    expect(clockText(0)).toBe('06:00');
    expect(clockText(Math.round(6 * TICKS_PER_HOUR))).toBe('12:00');
    expect(clockText(tickAt(19))).toBe('19:00');
    expect(clockText(tickAt(0))).toBe('00:00');
    expect(clockText(tickAt(7))).toBe('07:00');
    expect(clockText(tickAt(18, 30))).toBe('18:30');
    expect(clockText(DAY_TICKS)).toBe('06:00');
    expect(clockText(tickAt(23, 59) + 10)).toBe('23:59');
    expect(clockText(DAY_TICKS - 1)).toBe('05:59'); // 0.04s before 06:00
  });

  it('?time= / dayTimeOffset works with the new 30 000-tick day', () => {
    expect(dayTimeOffset(null)).toBe(0);
    expect(dayTimeOffset('')).toBe(0);
    expect(dayTimeOffset('06:00' as string)).toBe(0);
    expect(dayTimeOffset('12')).toBe(7500);
    expect(clockText(dayTimeOffset('12'))).toBe('12:00');
    expect(dayTimeOffset('21')).toBe(Math.round(15 * TICKS_PER_HOUR));
    expect(clockText(dayTimeOffset('21'))).toBe('21:00');
    expect(dayTimeOffset('00')).toBe(Math.round(18 * TICKS_PER_HOUR));
    expect(clockText(dayTimeOffset('00'))).toBe('00:00');
    expect(dayTimeOffset('night')).toBe(21000);
    expect(clockText(dayTimeOffset('night'))).toBe('22:48');
    expect(dayPhase(dayTimeOffset('night'))).toBe('night');
    expect(clockText(dayTimeOffset('dawn'))).toBe('05:30');
    expect(dayPhase(dayTimeOffset('dawn'))).toBe('dawn');
    expect(clockText(dayTimeOffset('midday'))).toBe('12:00');
    expect(dayTimeOffset('24')).toBe(0);
    expect(dayTimeOffset('-1')).toBe(0);
    expect(dayTimeOffset('nonsense')).toBe(0);
  });

  it('drives Sim.daylight and fog vision in day, dusk and night', () => {
    const count = (offset: number): number => {
      const s = new Sim(field(40, 40), 1, [0], { dayOffset: offset });
      s.place(0, 20, 20);
      s.step();
      return s.visible.reduce((a, b) => a + b, 0);
    };
    const day = new Sim(field(20, 20), 1, [0], { dayOffset: dayTimeOffset('12') });
    expect(day.daylight).toBe(255);
    const night = new Sim(field(20, 20), 1, [0], { dayOffset: dayTimeOffset('21') });
    expect(night.daylight).toBe(75);
    const dawn = new Sim(field(20, 20), 1, [0], { dayOffset: dayTimeOffset('6') });
    expect(dawn.daylight).toBe(140);
    // Vision area 8 tiles (day) > 7 tiles (dusk 19:00) > 6 tiles (night 23:00).
    expect(count(dayTimeOffset('12'))).toBeGreaterThan(count(dayTimeOffset('19')));
    expect(count(dayTimeOffset('19'))).toBeGreaterThan(count(dayTimeOffset('23')));
    // Sim ticks advance the curve: after one full day the daylight is back.
    const before = day.daylight;
    for (let i = 0; i < DAY_TICKS; i++) day.tick++;
    expect(day.daylight).toBe(before);
  });
});
