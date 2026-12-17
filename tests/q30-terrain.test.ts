import { describe, expect, it } from 'vitest';
import { loadDoc } from '../src/mapdoc';
import { BUILT_IN, createMission } from '../src/mission';

/**
 * Q30 data-level guard: across every built-in map, terrain values stay inside
 * the rendered set {Grass 0, Dirt 1, Water 2, Rock 3, Marsh 4} (src/map.ts
 * Terrain). An out-of-range value would sample no skin frame — a black/missing
 * tile class. Reachability/validate cleanliness is pinned by q13-map-pass;
 * the visual sample (fog-of-war vs true black spots) is in .planning/q30/REPORT.md.
 */

describe('Q30: terrain values are always in the rendered set', { timeout: 600000 }, () => {
  it('all 90 built-in maps use only terrain 0..4', () => {
    const failures: string[] = [];
    for (const key of Object.keys(BUILT_IN)) {
      const g = createMission(loadDoc(BUILT_IN[key]), 1);
      const t = g.sim.map.terrain;
      for (let i = 0; i < t.length; i++) {
        if (t[i] > 4) {
          failures.push(`${key}: terrain value ${t[i]} at index ${i} outside 0..4`);
          break;
        }
      }
    }
    expect(failures).toEqual([]);
  });
});
