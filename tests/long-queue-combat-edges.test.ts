import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { generateMap, type GameMap } from '../src/map';
import { setupSquads } from '../src/sim/bot';
import { Kind } from '../src/sim/combat';
import { installData } from '../src/sim/data';
import { FP, Sim, type Command } from '../src/sim/sim';

const ROOT = join(__dirname, '..');
installData({
  items: JSON.parse(readFileSync(join(ROOT, 'public/data/items.json'), 'utf8')),
  spells: JSON.parse(readFileSync(join(ROOT, 'public/data/spells.json'), 'utf8')),
});

/** A small mixed battle: team 0 against team 1, half melee, the rest ranged/casters. */
function smallBattle(seed: number, hpMul: number, n = 12): { sim: Sim; map: GameMap } {
  const map = generateMap(seed);
  const teams = Array.from({ length: n }, (_, i) => i % 2);
  const kinds = Array.from({ length: n }, (_, i) =>
    i % 4 === 0 ? Kind.Mage : i % 3 === 0 ? Kind.Archer : Kind.Warrior,
  );
  const sim = new Sim(map, seed * 2654435761 + 17, teams, { combat: true, hpMul, kinds });
  setupSquads(sim);
  sim.settle();
  return { sim, map };
}

function expectSane(sim: Sim, map: GameMap, label: string): void {
  for (let u = 0; u < sim.count; u++) {
    expect(Number.isFinite(sim.x[u]), `${label}: unit ${u} x`).toBe(true);
    expect(Number.isFinite(sim.y[u]), `${label}: unit ${u} y`).toBe(true);
    expect(sim.x[u], `${label}: unit ${u} x bounds`).toBeGreaterThanOrEqual(-FP);
    expect(sim.x[u], `${label}: unit ${u} x bounds`).toBeLessThanOrEqual((map.w + 1) * FP);
    expect(sim.y[u], `${label}: unit ${u} y bounds`).toBeGreaterThanOrEqual(-FP);
    expect(sim.y[u], `${label}: unit ${u} y bounds`).toBeLessThanOrEqual((map.h + 1) * FP);
    expect(sim.cb.hpMax[u], `${label}: unit ${u} hpMax floor`).toBeGreaterThanOrEqual(0);
    expect(sim.cb.hpMax[u], `${label}: unit ${u} hpMax ceiling`).toBeLessThanOrEqual(32000);
    expect(sim.cb.hp[u], `${label}: unit ${u} hp floor`).toBeGreaterThanOrEqual(0);
    expect(sim.cb.hp[u], `${label}: unit ${u} hp ceiling`).toBeLessThanOrEqual(sim.cb.hpMax[u]);
  }
  expect(Number.isFinite(sim.hash()), `${label}: hash finite`).toBe(true);
}

describe('long queue phase 3.7: rare combat edges stay bounded and replayable', () => {
  it('hpMul far below one leaves zero-hp units that never break a tick', () => {
    const { sim, map } = smallBattle(11, 0.0001);
    for (let u = 0; u < sim.count; u++) {
      expect(sim.cb.hpMax[u], `unit ${u} hpMax floors at 0`).toBe(0);
      expect(sim.cb.hp[u], `unit ${u} hp floors at 0`).toBe(0);
      expect(sim.alive(u), `unit ${u} is not alive at 0 hp`).toBe(false);
    }
    for (let t = 0; t < 60; t++) {
      sim.step([]);
      expectSane(sim, map, `zero-hp tick ${t}`);
    }
  });

  it('hpMul far above one clamps hpMax to 32000 and keeps hp inside it', () => {
    const { sim, map } = smallBattle(23, 1e6);
    for (let u = 0; u < sim.count; u++) {
      expect(sim.cb.hpMax[u], `unit ${u} hpMax clamps`).toBe(32000);
    }
    for (let t = 0; t < 180; t++) {
      sim.step([]);
      expectSane(sim, map, `huge-hp tick ${t}`);
    }
    expect(sim.alive(0) || sim.alive(1), 'at least one side survives 180 ticks at 32000 hp').toBe(true);
  });

  it('a fully wiped battle keeps stepping and restores to the same hash', () => {
    const a = smallBattle(31, 1);
    for (let u = 0; u < a.sim.count; u++) a.sim.cb.hp[u] = 0;
    const snap = a.sim.snapshot();
    for (let t = 0; t < 40; t++) a.sim.step([]);
    expectSane(a.sim, a.map, 'wiped');
    const expected = a.sim.hash();

    for (let cycle = 0; cycle < 5; cycle++) {
      a.sim.restore(structuredClone(snap));
      for (let t = 0; t < 40; t++) a.sim.step([]);
      expect(a.sim.hash(), `wiped restore cycle ${cycle}`).toBe(expected);
    }

    const b = smallBattle(31, 1);
    for (let u = 0; u < b.sim.count; u++) b.sim.cb.hp[u] = 0;
    for (let t = 0; t < 40; t++) b.sim.step([]);
    expect(b.sim.hash(), 'wiped replay determinism').toBe(expected);
  });

  it('orders aimed at dead or missing units are ignored instead of corrupting state', () => {
    const { sim, map } = smallBattle(41, 1);
    for (let u = 0; u < sim.count; u++) if (u % 3 === 0) sim.cb.hp[u] = 0;
    const dead = Array.from({ length: sim.count }, (_, i) => i).filter((i) => !sim.alive(i));
    expect(dead.length).toBeGreaterThan(0);
    const orders: Command[] = [
      { type: 'order', order: 'attack', ids: dead, target: 0 },
      { type: 'move', ids: [...dead, 9999], x: 1, y: 1 },
      { type: 'order', order: 'swarm', ids: [-1, sim.count + 5] },
      { type: 'order', order: 'hold', ids: [] },
    ];
    orders.forEach((order, i) => {
      sim.step([order]);
      expectSane(sim, map, `order ${i}`);
    });
    for (let t = 0; t < 60; t++) {
      sim.step([]);
      expectSane(sim, map, `after bad orders tick ${t}`);
    }
  });
});
