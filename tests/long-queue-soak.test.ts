import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { generateMap } from '../src/map';
import { battleScenario, placeScenario } from '../src/sim/bot';
import { Kind } from '../src/sim/combat';
import { installData } from '../src/sim/data';
import { FP, Sim } from '../src/sim/sim';

const ROOT = join(__dirname, '..');
installData({
  items: JSON.parse(readFileSync(join(ROOT, 'public/data/items.json'), 'utf8')),
  spells: JSON.parse(readFileSync(join(ROOT, 'public/data/spells.json'), 'utf8')),
});

describe('long queue phase 10.4: soak battle keeps every unit finite and bounded', () => {
  it('runs 600 ticks with 24 units without leaks of state or broken coordinates', () => {
    const map = generateMap(4242);
    const sc = battleScenario(map);
    const ids = Array.from({ length: 24 }, (_, i) => i);
    sc.teams = ids.map((i) => i % 2);
    sc.kinds = ids.map((i) => (i % 4 === 0 ? Kind.Mage : i % 3 === 0 ? Kind.Archer : Kind.Warrior));
    const sim = new Sim(map, 987654321, sc.teams, { combat: true, hpMul: 50, kinds: sc.kinds });
    placeScenario(sim, sc);
    sim.settle();
    sim.step([{ type: 'order', order: 'swarm', ids }]);

    const initialCount = sim.count;
    for (let t = 0; t < 600; t++) {
      sim.step([]);
      expect(sim.count).toBe(initialCount);
    }
    for (let u = 0; u < sim.count; u++) {
      expect(Number.isFinite(sim.x[u])).toBe(true);
      expect(Number.isFinite(sim.y[u])).toBe(true);
      expect(sim.x[u]).toBeGreaterThanOrEqual(-FP);
      expect(sim.x[u]).toBeLessThanOrEqual((map.w + 1) * FP);
      expect(sim.y[u]).toBeGreaterThanOrEqual(-FP);
      expect(sim.y[u]).toBeLessThanOrEqual((map.h + 1) * FP);
      expect(Number.isFinite(sim.cb.hp[u])).toBe(true);
      expect(sim.cb.hp[u]).toBeGreaterThanOrEqual(0);
    }
    expect(Number.isFinite(sim.hash())).toBe(true);
  });

  it('replays a mid-battle save/load snapshot 20 times without drift', () => {
    const map = generateMap(777);
    const sc = battleScenario(map);
    const ids = Array.from({ length: 20 }, (_, i) => i);
    sc.teams = ids.map((i) => i % 2);
    sc.kinds = ids.map((i) => (i % 4 === 0 ? Kind.Mage : i % 3 === 0 ? Kind.Archer : Kind.Warrior));
    const sim = new Sim(map, 424242, sc.teams, { combat: true, hpMul: 50, kinds: sc.kinds });
    placeScenario(sim, sc);
    sim.settle();
    sim.step([{ type: 'order', order: 'swarm', ids }]);
    for (let t = 0; t < 120; t++) sim.step([]);

    const snap = sim.snapshot();
    for (let t = 0; t < 80; t++) sim.step([]);
    const expectedHash = sim.hash();

    for (let cycle = 0; cycle < 20; cycle++) {
      sim.restore(structuredClone(snap));
      for (let t = 0; t < 80; t++) sim.step([]);
      expect(sim.hash(), `cycle ${cycle} hash drift`).toBe(expectedHash);
    }
    for (let u = 0; u < sim.count; u++) {
      expect(Number.isFinite(sim.x[u])).toBe(true);
      expect(Number.isFinite(sim.y[u])).toBe(true);
      expect(sim.cb.hp[u]).toBeGreaterThanOrEqual(0);
    }
  });
});
