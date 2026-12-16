import { describe, expect, it } from 'vitest';
import { loadDoc } from '../src/mapdoc';
import { BUILT_IN, createMission } from '../src/mission';
import { createHero } from '../src/sim/hero';
import { FP, type Snapshot } from '../src/sim/sim';

function start(seed = 7) {
  const g = createMission(loadDoc(BUILT_IN.market), seed);
  createHero(g.sim, 0, 0, true, 1);
  for (let t = 0; t < 30; t++) g.sim.step(g.ai.commands(g.sim));
  return g;
}

describe('E1: repath across a sealed region routes to the nearest reachable tile', () => {
  it('a goal sealed after dispatch still gets a successful repath (repaths counter moves)', () => {
    const g = start();
    const sim = g.sim;
    const { w, h } = sim.map;
    // Open-ground tile whose four neighbours can be sealed around it.
    let goal: [number, number] | null = null;
    outer: for (let y = 2; y < h - 2; y++) {
      for (let x = 2; x < w - 2; x++) {
        if (sim.map.blocked[y * w + x]) continue;
        const free = (dx: number, dy: number): boolean => !sim.map.blocked[(y + dy) * w + x + dx];
        if (free(1, 0) && free(-1, 0) && free(0, 1) && free(0, -1) && free(2, 0) && free(-2, 0) && free(0, 2) && free(0, -2)) {
          goal = [x, y];
          break outer;
        }
      }
    }
    expect(goal).not.toBeNull();
    const [gx, gy] = goal!;
    const heroId = sim.hero!.id;
    const u = [...Array(sim.count).keys()].find((i) => i !== heroId && sim.team[i] !== 0 && sim.cb.hp[i] > 0)!;
    // Start the unit well away (cannot arrive within a tick) and dispatch into the open pocket.
    let startTile: [number, number] | null = null;
    outer2: for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        if (sim.map.blocked[y * w + x]) continue;
        const d = Math.max(Math.abs(x - gx), Math.abs(y - gy));
        if (d >= 6 && d <= 9) {
          startTile = [x, y];
          break outer2;
        }
      }
    }
    expect(startTile).not.toBeNull();
    // Seal the pocket first: its region now differs from the unit's.
    sim.place(u, startTile![0], startTile![1]);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) sim.map.blocked[(gy + dy) * w + gx + dx] = 1;
    sim.refreshRegions();
    expect(sim.regionAt(gx, gy)).not.toBe(sim.regionAt(startTile![0], startTile![1]));
    expect(sim.regionAt(gx, gy)).toBeGreaterThanOrEqual(0);
    // Aim the unit at the sealed goal and ask for a repath (the stuck-handler's call):
    // old behaviour finished instantly on region mismatch (repaths stayed 0);
    // E1 routes to the nearest reachable tile in the unit's region instead.
    sim.tx[u] = Math.round((gx + 0.5) * FP);
    sim.ty[u] = Math.round((gy + 0.5) * FP);
    sim.moving[u] = 1;
    const internal = sim as unknown as { budget: number; repath(i: number): boolean };
    internal.budget = 3;
    expect(internal.repath(u)).toBe(true);
    expect(sim.repaths[u]).toBe(1);
    expect(sim.pathId[u]).toBeGreaterThanOrEqual(0);
    expect(sim.moving[u]).toBe(1);
  });
});

describe('Q8: stuck grace counter and FIFO repath queue survive snapshot/restore', () => {
  it('grace and queue round-trip exactly (hash preserved)', () => {
    const a = start();
    a.sim.grace[0] = 2;
    a.sim.grace[1] = 1;
    a.sim.repathQueue.push(3, 1, 4);
    const snap = a.sim.snapshot();
    expect(snap.grace?.[0]).toBe(2);
    expect(snap.repathQueue).toEqual([3, 1, 4]);

    const b = start();
    b.sim.restore(structuredClone(snap));
    expect(b.sim.grace[0]).toBe(2);
    expect(b.sim.grace[1]).toBe(1);
    expect(b.sim.repathQueue).toEqual([3, 1, 4]);
    expect(b.sim.hash()).toBe(a.sim.hash());

    // Both sims continue identically.
    for (let t = 0; t < 60; t++) {
      a.sim.step(a.ai.commands(a.sim));
      b.sim.step(b.ai.commands(b.sim));
    }
    expect(b.sim.hash()).toBe(a.sim.hash());
  });

  it('a pre-Q8 snapshot (no grace/queue) restores with zeros and an empty queue', () => {
    const a = start();
    const snap = structuredClone(a.sim.snapshot()) as Snapshot;
    delete snap.grace;
    delete snap.repathQueue;
    const b = start();
    b.sim.restore(snap);
    expect([...b.sim.grace].every((v) => v === 0)).toBe(true);
    expect(b.sim.repathQueue).toEqual([]);
    // Stepping still works and stays deterministic against a second legacy restore.
    const c = start();
    c.sim.restore(structuredClone(snap));
    for (let t = 0; t < 40; t++) {
      b.sim.step(b.ai.commands(b.sim));
      c.sim.step(c.ai.commands(c.sim));
    }
    expect(c.sim.hash()).toBe(b.sim.hash());
  });
});
