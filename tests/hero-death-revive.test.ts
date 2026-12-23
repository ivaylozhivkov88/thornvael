import { describe, expect, it } from 'vitest';
import type { GameMap } from '../src/map';
import { Kind } from '../src/sim/combat';
import { createHero, respawnHero } from '../src/sim/hero';
import { Cls } from '../src/sim/items';
import { Sim } from '../src/sim/sim';

function field(w: number, h: number): GameMap {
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

describe('hero death & revive tracking (P0 #3)', () => {
  it('records killer name and increments deaths on respawnHero', () => {
    const sim = new Sim(field(30, 30), 42, [0, 1, 1], {
      kinds: [Kind.Hero, Kind.Golem, Kind.Gnoll],
      families: ['', 'bramblefist-oakhulk', 'mire-crawler'],
      combat: true,
    });
    sim.place(0, 10, 10);
    sim.place(1, 12, 12);
    sim.place(2, 14, 14);
    const hero = createHero(sim, 0, Cls.Warrior, true, 1);

    expect(respawnHero(sim, 1)).toBe(true);
    expect(hero.deaths).toBe(1);
    expect(hero.lastKiller).toBe('Thornmaw the Ironroot');

    expect(respawnHero(sim, 2)).toBe(true);
    expect(hero.deaths).toBe(2);
    expect(hero.lastKiller).toBe('Mire Crawler');
  });
});
