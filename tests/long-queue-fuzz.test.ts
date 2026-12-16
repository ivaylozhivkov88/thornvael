import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { generateMap } from '../src/map';
import { battleScenario, placeScenario } from '../src/sim/bot';
import { Kind } from '../src/sim/combat';
import { installData } from '../src/sim/data';
import { FP, Sim } from '../src/sim/sim';

const ROOT = join(__dirname, '..');
const items = JSON.parse(readFileSync(join(ROOT, 'public/data/items.json'), 'utf8'));
const spells = JSON.parse(readFileSync(join(ROOT, 'public/data/spells.json'), 'utf8'));
installData({ items, spells });

function runSeededBattle(seed: number): { hash: number; alive: number; count: number } {
  const map = generateMap(seed);
  for (let i = 0; i < map.w * map.h; i++) {
    expect(Number.isFinite(map.terrain[i])).toBe(true);
    expect(Number.isFinite(map.light[i])).toBe(true);
    expect(map.light[i]).toBeGreaterThanOrEqual(0);
    expect(map.light[i]).toBeLessThanOrEqual(255);
  }
  const sc = battleScenario(map);
  const ids = Array.from({ length: 40 }, (_, i) => i);
  sc.teams = ids.map((i) => i % 2);
  sc.kinds = ids.map((i) => (i % 5 === 0 ? Kind.Mage : i % 3 === 0 ? Kind.Archer : Kind.Warrior));
  const sim = new Sim(map, seed * 7919 + 13, sc.teams, { combat: true, hpMul: 20, kinds: sc.kinds });
  placeScenario(sim, sc);
  sim.settle();
  sim.step([{ type: 'order', order: 'swarm', ids }]);
  for (let t = 0; t < 30; t++) {
    sim.step([]);
    for (let u = 0; u < sim.count; u++) {
      expect(Number.isFinite(sim.x[u]), `seed ${seed} unit ${u} x`).toBe(true);
      expect(Number.isFinite(sim.y[u]), `seed ${seed} unit ${u} y`).toBe(true);
      expect(sim.x[u]).toBeGreaterThanOrEqual(-FP);
      expect(sim.y[u]).toBeGreaterThanOrEqual(-FP);
      expect(sim.x[u]).toBeLessThanOrEqual((map.w + 1) * FP);
      expect(sim.y[u]).toBeLessThanOrEqual((map.h + 1) * FP);
    }
  }
  let alive = 0;
  for (let u = 0; u < sim.count; u++) if (sim.alive(u)) alive++;
  expect(alive).toBeGreaterThan(0);
  expect(alive).toBeLessThanOrEqual(sim.count);
  return { hash: sim.hash(), alive, count: sim.count };
}

describe('long queue phase 10: seeded map/combat fuzz stays finite and deterministic', () => {
  it.each([1, 7, 13, 29, 101])('seed %i replays to the same hash', (seed) => {
    const a = runSeededBattle(seed);
    const b = runSeededBattle(seed);
    expect(a.hash).toBe(b.hash);
    expect(a.alive).toBe(b.alive);
    expect(a.count).toBe(b.count);
  });
});
