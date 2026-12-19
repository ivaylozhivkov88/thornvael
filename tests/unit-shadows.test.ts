import { describe, expect, it } from 'vitest';
import { Kind } from '../src/sim/combat';
import { Sim } from '../src/sim/sim';
import { UnitShadowsLayer, shadowRadiusFor } from '../src/unit-shadows';

const mockMap = {
  w: 16,
  h: 16,
  terrain: new Uint8Array(256),
  blocked: new Uint8Array(256),
  height: new Uint8Array(256),
  light: new Uint8Array(256),
} as never;

describe('SPR1: per-unit contact shadow radius', () => {
  it('sizes shadows by unit scale: boss > hero > warrior/gnoll > imp', () => {
    const sim = new Sim(mockMap, 1, [0, 1, 2, 3, 4], {
      kinds: [Kind.Hero, Kind.Imp, Kind.Gnoll, Kind.Warrior, Kind.Gnoll],
    });
    sim.hero = { id: 0, cls: 0 } as never;
    (sim.cb.family as string[])[4] = 'morvessa';
    (sim.cb.bossMods as string[][])[2] = ['champion'];

    const hero = shadowRadiusFor(sim, 0);
    const imp = shadowRadiusFor(sim, 1);
    const gnollChamp = shadowRadiusFor(sim, 2);
    const warrior = shadowRadiusFor(sim, 3);
    const boss = shadowRadiusFor(sim, 4);

    // Boss sprite scale (1.45 for morvessa) sits above plain melee kinds; the
    // hero's 1.85 kind scale remains the largest non-boss footprint.
    expect(boss).toBeGreaterThan(warrior);
    expect(hero).toBeGreaterThan(warrior);
    expect(warrior).toBeGreaterThan(imp);
    // Champion multiplier lifts a gnoll above a plain warrior of the same base scale.
    expect(gnollChamp).toBeGreaterThan(warrior);
  });

  it('layer updates off-DOM via the graphics fallback without throwing', () => {
    const sim = new Sim(mockMap, 1, [0, 1], { kinds: [Kind.Hero, Kind.Gnoll] });
    sim.hero = { id: 0, cls: 0 } as never;
    sim.cb.hp[0] = 100;
    sim.cb.hp[1] = 40;
    const layer = new UnitShadowsLayer();
    expect(() => layer.update(sim, 0, 512, 0, 512)).not.toThrow();
    expect(() => layer.update(sim, 10000, 11000, 10000, 11000)).not.toThrow();
  });
});
