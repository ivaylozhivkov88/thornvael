import { describe, expect, it } from 'vitest';
import { derive, startState, xpNeededForLevel } from '../src/sim/hero';

describe('Q10 balance bands', () => {
  it('keeps experience requirements increasing through level 99', () => {
    let previous = 0;
    for (let level = 1; level <= 99; level++) {
      const xp = xpNeededForLevel(level);
      expect(xp, `level ${level}`).toBeGreaterThan(previous);
      previous = xp;
    }
  });

  it('produces finite positive core stats at each sampled level', () => {
    for (const cls of [0, 1, 2, 3]) for (const level of [1, 10, 20, 30, 55, 99]) {
      const hero = startState(0, cls, false, 1);
      hero.level = level;
      const stats = derive(hero);
      for (const value of [stats.hpMax, stats.manaMax, stats.capacity]) {
        expect(Number.isFinite(value) && value > 0, `class ${cls}, level ${level}`).toBe(true);
      }
      // These are modifiers to the base damage and can be negative for mages.
      expect(Number.isFinite(stats.min) && Number.isFinite(stats.max)).toBe(true);
    }
  });
});
