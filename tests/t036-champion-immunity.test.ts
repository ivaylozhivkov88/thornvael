import { describe, expect, it } from 'vitest';
import type { GameMap } from '../src/map';
import { Elem, Kind, strike } from '../src/sim/combat';
import { createHero } from '../src/sim/hero';
import { Cls } from '../src/sim/items';
import { Sim } from '../src/sim/sim';

function openField(w = 16, h = 16): GameMap {
  return {
    w,
    h,
    terrain: new Uint8Array(w * h),
    height: new Uint8Array(w * h),
    blocked: new Uint8Array(w * h),
    objects: [],
    light: new Uint8Array(w * h).fill(200),
  };
}

describe('T-036 piece 6: Hell elemental immunity only for champions', () => {
  it('gives Hell champions their aligned immunity, but not elites or normal tier-3 foes', () => {
    const sim = new Sim(openField(), 77, [0, 1, 2, 3], {
      kinds: [Kind.Golem, Kind.Golem, Kind.Golem, Kind.Golem],
      bossMods: [[], ['champion'], ['extra_strong', 'cold_enchanted'], []],
      hpMul: 10,
      combat: true,
    });
    createHero(sim, 0, Cls.Warrior, false, 3); // Hell
    sim.place(0, 5, 5);
    for (let i = 1; i <= 3; i++) sim.place(i, 6, 5);
    sim.cb.tier[3] = 4; // normal foe at a high tier is still not a champion

    // unit 1 (champion) aligned element = (1 % 5) + 1 = 2 (Water) -> immune
    strike(sim, 1, 80, 80, Elem.Water, 99, 0);
    expect(sim.cb.hp[1]).toBe(sim.cb.hpMax[1]);

    // unit 2 (elite) aligned element = 3 (Air), but elites get no immunity
    const eliteBefore = sim.cb.hp[2];
    strike(sim, 2, 80, 80, Elem.Air, 99, 0);
    expect(sim.cb.hp[2]).toBeLessThan(eliteBefore);

    // unit 3 (normal, tier 4) aligned element = 4 (Earth), but normal foes get no immunity
    const normalBefore = sim.cb.hp[3];
    strike(sim, 3, 80, 80, Elem.Earth, 99, 0);
    expect(sim.cb.hp[3]).toBeLessThan(normalBefore);
  });

  it('does not grant the aligned immunity to bosses', () => {
    const sim = new Sim(openField(), 78, [0, 1], {
      kinds: [Kind.Hero, Kind.Golem], bossMods: [[], ['boss']], hpMul: 10, combat: true,
    });
    createHero(sim, 0, Cls.Warrior, false, 3);
    sim.place(0, 5, 5);
    sim.place(1, 6, 5);
    const before = sim.cb.hp[1];
    strike(sim, 1, 80, 80, Elem.Water, 99, 0);
    expect(sim.cb.hp[1]).toBeLessThan(before);
  });
});
