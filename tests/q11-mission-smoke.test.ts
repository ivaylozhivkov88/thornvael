import { describe, expect, it } from 'vitest';
import { loadDoc } from '../src/mapdoc';
import { BUILT_IN, createMission } from '../src/mission';
import { createHero } from '../src/sim/hero';

/**
 * Q11 slice 3: automated per-map pass over every built-in mission map —
 * create, hero in, 150 ticks of live sim (monster AI issuing orders), and a
 * snapshot/restore at the midpoint that must not change the state hash.
 * This is the spawn/step/save-load layer of the quest playtest; quest-specific
 * objectives and rewards are covered by the act*-quests suites and slice 2.
 */
const NAMES = Object.keys(BUILT_IN).filter((n) => BUILT_IN[n] !== undefined);

describe('Q11 smoke: every built-in map loads, runs and survives save/load', () => {
  it('inventory of built-in maps is the expected size', () => {
    expect(NAMES.length).toBeGreaterThanOrEqual(25);
  });

  for (const [idx, name] of NAMES.entries()) {
    it(`map ${name}`, () => {
      const cls = idx % 4;
      const doc = BUILT_IN[name];
      const a = createMission(loadDoc(doc), 1000 + idx);
      createHero(a.sim, 0, cls, idx % 2 === 0, 1);
      for (let t = 0; t < 75; t++) a.sim.step(a.ai.commands(a.sim));
      const mid = a.sim.snapshot();
      const midAi = a.ai.snapshot();
      const midAiExtra = a.ai.snapshotExtra();
      for (let t = 0; t < 75; t++) a.sim.step(a.ai.commands(a.sim));
      expect(a.sim.tick).toBe(150);

      const b = createMission(loadDoc(doc), 1000 + idx);
      createHero(b.sim, 0, cls, idx % 2 === 0, 1);
      b.sim.restore(structuredClone(mid));
      b.ai.restore(structuredClone(midAi));
      b.ai.restoreExtra(structuredClone(midAiExtra));
      for (let t = 0; t < 75; t++) b.sim.step(b.ai.commands(b.sim));
      expect(b.sim.hash(), `${name} hash after restore+75`).toBe(a.sim.hash());
    });
  }
});
