import { describe, expect, it } from 'vitest';
import type { GameMap } from '../src/map';
import { Kind } from '../src/sim/combat';
import { createHero, dropLoot } from '../src/sim/hero';
import { Sim } from '../src/sim/sim';

function flatField(w = 24, h = 24): GameMap {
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

interface Scenario {
  name: string;
  tier: number;
  diff: number;
  mods: string[];
}

const SCENARIOS: Scenario[] = [
  { name: 'normal tier 1', tier: 1, diff: 0, mods: [] },
  { name: 'normal tier 3', tier: 3, diff: 1, mods: [] },
  { name: 'champion tier 4', tier: 4, diff: 2, mods: ['champion', 'fire_enchanted'] },
  { name: 'boss tier 5', tier: 5, diff: 3, mods: ['boss'] },
];

function runDrops(seed: number, sc: Scenario): number[] {
  const sim = new Sim(flatField(), seed, [0, 1], { kinds: [Kind.Hero, Kind.Gnoll] });
  createHero(sim, 0, 0, false, sc.diff);
  sim.hero!.diff = sc.diff;
  sim.cb.tier[1] = sc.tier;
  (sim.cb.family as unknown as string[])[1] = 'gnoll';
  (sim.cb.bossMods as unknown as string[][])[1] = sc.mods;
  const seen: number[] = [];
  for (let round = 0; round < 40; round++) {
    sim.cb.bI.fill(0);
    dropLoot(sim, 1);
    for (const raw of sim.cb.bI) {
      if (!raw) continue;
      const def = sim.getItemDef(raw - 1);
      expect(def, `seed ${seed} ${sc.name}: raw ${raw} resolves`).toBeDefined();
      expect(Number.isFinite(def!.name.length), `seed ${seed} item name`).toBe(true);
      seen.push(raw);
    }
    for (let b = 0; b < sim.cb.bI.length; b++) {
      if (!sim.cb.bI[b]) continue;
      expect(Number.isFinite(sim.cb.bX[b])).toBe(true);
      expect(Number.isFinite(sim.cb.bY[b])).toBe(true);
    }
  }
  return seen;
}

describe('long queue phase 10.5: seeded loot-drop fuzz stays valid and deterministic', () => {
  it.each([1, 7, 13, 29, 101])('seed %i resolves every drop and replays identically', (seed) => {
    for (const sc of SCENARIOS) {
      const a = runDrops(seed, sc);
      const b = runDrops(seed, sc);
      expect(a, `seed ${seed} ${sc.name} drops`).toEqual(b);
      if (sc.mods.length > 0) expect(a.length, `seed ${seed} ${sc.name} drops at least once`).toBeGreaterThan(0);
    }
  });
});
