import { describe, expect, it } from 'vitest';
import { TERRAIN_SPEED_PCT, Terrain } from '../src/map';
import { computeHighGroundBonus } from '../src/sim/tactics';
import type { GameMap } from '../src/map';

/**
 * Q160: terrain promises must match mechanics. Pins the speed table
 * (src/map.ts) and the high-ground bonuses (src/sim/tactics.ts) so a
 * promised terrain effect cannot exist without its mechanic.
 */
function fakeMap(height: number[]): GameMap {
  return { w: height.length, h: 1, height } as unknown as GameMap;
}

describe('Q160: terrain effects pinned to mechanics', () => {
  it('terrain speed table: grass/dirt full, water/rock blocked, marsh slowed', () => {
    expect(Terrain).toEqual({ Grass: 0, Dirt: 1, Water: 2, Rock: 3, Marsh: 4 });
    expect([...TERRAIN_SPEED_PCT]).toEqual([100, 100, 0, 0, 55]);
  });

  it('high ground (dh>=2) grants range/accuracy/crit; low ground penalizes accuracy', () => {
    const high = computeHighGroundBonus(fakeMap([2, 0]), 0, 0, 1, 0);
    expect(high.rangeBonus).toBe(1.5);
    expect(high.accuracyMult).toBe(1.15);
    expect(high.critBonusPct).toBe(10);
    const low = computeHighGroundBonus(fakeMap([0, 2]), 0, 0, 1, 0);
    expect(low.accuracyMult).toBe(0.85);
    const neutral = computeHighGroundBonus(fakeMap([1, 1]), 0, 0, 1, 0);
    expect(neutral.accuracyMult).toBe(1.0);
    expect(neutral.rangeBonus).toBe(0);
  });
});
