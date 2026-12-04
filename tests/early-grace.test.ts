import { describe, expect, it } from 'vitest';
import { generateMap, type GameMap } from '../src/map';
import { DEFS, Kind, M, MODN } from '../src/sim/combat';
import { Sim } from '../src/sim/sim';
import { applyEarlyGrace, graceForZoneIndex, graceZones, inZone, type ZoneBox } from '../src/sim/early-grace';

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

/** Hero plus one monster per given tile, on an open field. */
function arena(at: [number, number, number, number][]): Sim {
  const sim = new Sim(
    field(120, 120),
    1,
    at.map((a) => a[0]),
    { kinds: at.map((a) => a[1]), combat: true },
  );
  at.forEach((a, i) => sim.place(i, a[2], a[3]));
  return sim;
}

const ZONES: ZoneBox[] = [
  { id: 'town', x: 0, y: 0, w: 5, h: 5 },
  { id: 'm01-outskirts', x: 10, y: 10, w: 10, h: 10 },
  { id: 'm01-willows', x: 30, y: 10, w: 10, h: 10 },
  { id: 'm01-ford', x: 50, y: 10, w: 10, h: 10 },
  { id: 'm01-granary', x: 70, y: 10, w: 10, h: 10 },
  { id: 'm01-bluff', x: 90, y: 10, w: 10, h: 10 },
];

describe('early Act I grace', () => {
  it('softens the opening zones and leaves the town and the heroes alone', () => {
    const sim = arena([
      [0, Kind.Hero, 12, 12], // hero standing in the ramp, must not be touched
      [1, Kind.Gnoll, 12, 12], // m01-outskirts
      [1, Kind.Gnoll, 2, 2], // town — safe, no scaling
      [1, Kind.Gnoll, 92, 12], // m01-bluff — past the ramp
    ]);
    const heroHp = sim.cb.hpMax[0];
    const townHp = sim.cb.hpMax[2];
    const lateHp = sim.cb.hpMax[3];

    expect(applyEarlyGrace(sim, ZONES, 1)).toBe(1);

    const g = graceForZoneIndex(0);
    expect(sim.cb.hpMax[0]).toBe(heroHp);
    expect(sim.cb.hpMax[1]).toBe(Math.round(DEFS[Kind.Gnoll].hp * g.hp));
    expect(sim.cb.hp[1]).toBe(sim.cb.hpMax[1]);
    expect(sim.cb.hpMax[2]).toBe(townHp);
    expect(sim.cb.hpMax[3]).toBe(lateHp);
  });

  it('scales the damage roll the monster actually swings', () => {
    const sim = arena([[1, Kind.Gnoll, 12, 12]]);
    const before = DEFS[Kind.Gnoll].min + sim.cb.mod[M.Min];
    applyEarlyGrace(sim, ZONES, 1);
    const afterMin = DEFS[Kind.Gnoll].min + sim.cb.mod[M.Min];
    const afterMax = DEFS[Kind.Gnoll].max + sim.cb.mod[M.Max];

    expect(afterMin).toBe(Math.round(before * graceForZoneIndex(0).dmg));
    expect(afterMax).toBe(Math.round(DEFS[Kind.Gnoll].max * graceForZoneIndex(0).dmg));
    expect(afterMin).toBeLessThan(before);
  });

  it('climbs back to full strength by the middle of the act', () => {
    expect(graceForZoneIndex(0).hp).toBeLessThan(graceForZoneIndex(2).hp);
    expect(graceForZoneIndex(2).hp).toBeLessThan(graceForZoneIndex(3).hp);
    expect(graceForZoneIndex(4)).toEqual({ hp: 1, dmg: 1 });
    expect(graceForZoneIndex(99)).toEqual({ hp: 1, dmg: 1 });
  });

  it('never touches later acts', () => {
    const sim = arena([[1, Kind.Gnoll, 12, 12]]);
    const hp = sim.cb.hpMax[1];
    expect(applyEarlyGrace(sim, ZONES, 2)).toBe(0);
    expect(sim.cb.hpMax[1]).toBe(hp);
  });

  it('keeps the ramp of zones in document order without the town', () => {
    expect(graceZones(ZONES).map((z) => z.id)).toEqual([
      'm01-outskirts',
      'm01-willows',
      'm01-ford',
      'm01-granary',
      'm01-bluff',
    ]);
    expect(inZone({ x: 10, y: 10, w: 10, h: 10 }, 10, 10)).toBe(true);
    expect(inZone({ x: 10, y: 10, w: 10, h: 10 }, 20, 10)).toBe(false);
  });
});
