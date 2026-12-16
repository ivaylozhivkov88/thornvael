import { describe, expect, it } from 'vitest';
import { loadDoc } from '../src/mapdoc';
import { BUILT_IN, createMission } from '../src/mission';
import { createHero } from '../src/sim/hero';
import type { Snapshot } from '../src/sim/sim';

function start(seed = 7) {
  const g = createMission(loadDoc(BUILT_IN.market), seed);
  createHero(g.sim, 0, 0, true, 1);
  for (let t = 0; t < 30; t++) g.sim.step(g.ai.commands(g.sim));
  return g;
}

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
