import { describe, expect, it } from 'vitest';
import { loadDoc, migrate } from '../src/mapdoc';
import { BUILT_IN, BUILT_IN_NAMES, createMission } from '../src/mission';
import { createHero } from '../src/sim/hero';

/**
 * Q19: performance guards on the heaviest scenes (headless sim-side numbers;
 * browser FPS/render cost is not measurable in this environment and is not
 * claimed). Thresholds sit ~3x above the 2026-12-17 baseline measurements in
 * .planning/q19/PERF-REPORT.md so regressions trip them without flake.
 * The synthetic 300-unit guard lives in perf-300.test.ts (<10ms mean step).
 */

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}

function measure(name: string, ticks: number) {
  const t0 = performance.now();
  const g = createMission(loadDoc(BUILT_IN[name]), 4242);
  createHero(g.sim, 0, 0, false, 1);
  const loadMs = performance.now() - t0;
  for (let t = 0; t < 30; t++) g.sim.step(g.ai.commands(g.sim));
  const batches: number[] = [];
  for (let b = 0; b < 3; b++) {
    const t1 = performance.now();
    for (let t = 0; t < ticks; t++) g.sim.step(g.ai.commands(g.sim));
    batches.push((performance.now() - t1) / ticks);
  }
  return { loadMs, stepMs: median(batches), count: g.sim.count };
}

describe('Q19: heaviest scenes stay within step/load budgets', { timeout: 600000 }, () => {
  it('largest maps (1136x860) load fast enough', () => {
    const sized = [...BUILT_IN_NAMES]
      .map((name) => {
        const doc = migrate(BUILT_IN[name]);
        return { name, area: doc.w * doc.h };
      })
      .sort((a, b) => b.area - a.area);
    const biggest = sized[0];
    expect(biggest.area).toBeGreaterThan(900000);
    const r = measure(biggest.name, 120);
    console.log(`Q19 largest ${biggest.name}: loadMs=${r.loadMs.toFixed(1)} stepMs=${r.stepMs.toFixed(3)} count=${r.count}`);
    expect(r.loadMs).toBeLessThan(1500);
  });

  it('busiest battle (183 authored units) steps within budget mid-fight', () => {
    const r = measure('skirmish-citadel-crown', 200);
    console.log(`Q19 battle skirmish-citadel-crown: loadMs=${r.loadMs.toFixed(1)} stepMs=${r.stepMs.toFixed(3)} count=${r.count}`);
    expect(r.count).toBeGreaterThan(150);
    expect(r.stepMs).toBeLessThan(2.0);
  });

  it('campaign mission ford (116 units) steps within budget', () => {
    const r = measure('ford', 200);
    console.log(`Q19 ford: loadMs=${r.loadMs.toFixed(1)} stepMs=${r.stepMs.toFixed(3)} count=${r.count}`);
    expect(r.stepMs).toBeLessThan(1.0);
  });

  it('busiest town (market) idle steps are negligible', () => {
    const r = measure('market', 300);
    console.log(`Q19 market: loadMs=${r.loadMs.toFixed(1)} stepMs=${r.stepMs.toFixed(3)} count=${r.count}`);
    expect(r.stepMs).toBeLessThan(0.2);
  });
});
