import { describe, expect, it } from 'vitest';
import { secondaryMotion } from '../src/sprites/units';

const pose = (clip: string, frame = 0) => ({ clip, frame, age: 0, finished: false, unresolved: false });

describe('SPR2: secondaryMotion', () => {
  it('idle breathing stays within ±2% and varies with tick', () => {
    const a = secondaryMotion(pose('stand'), 0, false);
    const b = secondaryMotion(pose('stand'), 40, false);
    for (const m of [a, b]) {
      expect(Math.abs(m.scaleY - 1)).toBeLessThanOrEqual(0.016);
      expect(Math.abs(m.scaleX - 1)).toBeLessThanOrEqual(0.007);
    }
    expect(a.scaleY).not.toBe(b.scaleY);
  });

  it('phase desyncs breathing between instances', () => {
    const a = secondaryMotion(pose('stand'), 10, false, 0);
    const b = secondaryMotion(pose('stand'), 10, false, 2.1);
    expect(a.scaleY).not.toBeCloseTo(b.scaleY, 4);
  });

  it('walk bobs without exceeding ±3%', () => {
    for (let tick = 0; tick < 60; tick += 7) {
      const m = secondaryMotion(pose('walk', tick % 8), tick, true);
      expect(m.scaleX).toBeGreaterThanOrEqual(0.98);
      expect(m.scaleX).toBeLessThanOrEqual(1.02);
      expect(m.scaleY).toBeLessThanOrEqual(1);
      expect(m.scaleY).toBeGreaterThanOrEqual(0.97);
    }
  });

  it('attack squashes on anticipation, stretches at strike, settles after', () => {
    expect(secondaryMotion(pose('attack', 0), 0, false)).toEqual({ scaleX: 1.05, scaleY: 0.94 });
    expect(secondaryMotion(pose('attack', 1), 0, false)).toEqual({ scaleX: 0.96, scaleY: 1.06 });
    expect(secondaryMotion(pose('attack', 2), 0, false)).toEqual({ scaleX: 0.98, scaleY: 1.03 });
    expect(secondaryMotion(pose('attack', 3), 0, false)).toEqual({ scaleX: 1.015, scaleY: 0.985 });
    expect(secondaryMotion(pose('cast', 1), 0, false).scaleY).toBeGreaterThan(1);
  });

  it('hurt recoils on frame 0 only; die is rigid', () => {
    expect(secondaryMotion(pose('hurt', 0), 0, false)).toEqual({ scaleX: 1.03, scaleY: 0.92 });
    expect(secondaryMotion(pose('hurt', 1), 0, false)).toEqual({ scaleX: 1, scaleY: 1 });
    expect(secondaryMotion(pose('die', 2), 99, false)).toEqual({ scaleX: 1, scaleY: 1 });
  });

  it('missing pose falls back to moving/stand clips', () => {
    expect(secondaryMotion(undefined, 0, true).scaleY).toBeLessThanOrEqual(1);
    expect(secondaryMotion(undefined, 0, false).scaleY).toBeCloseTo(1, 1);
  });
});
