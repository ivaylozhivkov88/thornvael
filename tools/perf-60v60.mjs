#!/usr/bin/env node
/**
 * Headless combat benchmark: 60 versus 60 (120 units) swarming on a generated
 * skirmish map, long enough for packs to meet, fight and re-form.
 *
 * A-12 (`fps_stall` in A-12 combat) needs a number that can be compared across
 * runs on any machine. Wall-clock per tick swings 2-4x when something else is
 * building on the same box, so this reports CPU time per tick
 * (`process.cpuUsage`), which only counts time this process actually ran.
 *
 * Usage:
 *   node tools/perf-60v60.mjs [--units 120] [--ticks 20000] [--reps 3]
 *                              [--assert 0.6]
 *
 * `--assert <ms>` exits non-zero when the best rep is slower than the budget.
 * Reference (quiet machine, 2026-12): 0.05-0.06 ms/tick after the A-12 fixes,
 * 0.09 ms/tick before them.
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const args = process.argv.slice(2);
const option = (key, fallback) => {
  const idx = args.indexOf(key);
  return idx >= 0 && idx + 1 < args.length
    ? Number.parseFloat(args[idx + 1])
    : fallback;
};

const UNITS = Math.max(4, Math.round(option('--units', 120)));
const TICKS = Math.max(100, Math.round(option('--ticks', 20000)));
const REPS = Math.max(1, Math.round(option('--reps', 3)));
const BUDGET = option('--assert', 0);

async function loadEngine() {
  const server = await createServer({
    root: ROOT,
    configFile: false,
    server: { middlewareMode: true, ws: false, watch: null },
    appType: 'custom',
    logLevel: 'silent',
    optimizeDeps: { noDiscovery: true },
  });
  const [simMod, botMod, dataMod, mapMod] = await Promise.all([
    server.ssrLoadModule('/src/sim/sim.ts'),
    server.ssrLoadModule('/src/sim/bot.ts'),
    server.ssrLoadModule('/src/sim/data.ts'),
    server.ssrLoadModule('/src/map.ts'),
  ]);
  const [items, spells] = await Promise.all([
    readFile(path.join(ROOT, 'public/data/items.json'), 'utf8').then(JSON.parse),
    readFile(path.join(ROOT, 'public/data/spells.json'), 'utf8').then(JSON.parse),
  ]);
  dataMod.installData({ items, spells });
  return { ...simMod, ...botMod, ...mapMod, server };
}

const engine = await loadEngine();
const ids = Array.from({ length: UNITS }, (_, i) => i);

/** A fresh 60v60 brawl, warmed up so every rep starts from the same state. */
function build() {
  const map = engine.generateMap(7);
  const scenario = engine.battleScenario(map);
  scenario.teams = ids.map((i) => i % 2);
  scenario.kinds = ids.map((i) => (i % 3 === 0 ? 2 : i % 4 === 0 ? 1 : 0));
  const sim = new engine.Sim(map, 20261104, scenario.teams, {
    combat: true,
    hpMul: 60,
    kinds: scenario.kinds,
  });
  engine.placeScenario(sim, scenario);
  sim.settle();
  sim.step([{ type: 'order', order: 'swarm', ids }]);
  for (let i = 0; i < 200; i++) sim.step([]);
  return sim;
}

build(); // JIT warm-up

const cpuMs = [];
let alive = 0;
for (let rep = 0; rep < REPS; rep++) {
  const sim = build();
  const start = process.cpuUsage();
  for (let t = 0; t < TICKS; t++) sim.step([]);
  const used = process.cpuUsage(start);
  cpuMs.push(Number(((used.user + used.system) / 1000 / TICKS).toFixed(5)));
  alive = ids.filter((i) => sim.cb.hp[i] > 0).length;
}

const sorted = [...cpuMs].sort((a, b) => a - b);
const report = {
  units: UNITS,
  ticks: TICKS,
  reps: cpuMs,
  meanCpuMsPerTick: Number((sorted.reduce((a, b) => a + b, 0) / sorted.length).toFixed(5)),
  bestCpuMsPerTick: sorted[0],
  alive,
  budgetMs: BUDGET > 0 ? BUDGET : null,
  withinBudget: BUDGET > 0 ? sorted[0] <= BUDGET : null,
};
console.log(JSON.stringify(report, null, 2));
await engine.server.close();
if (BUDGET > 0 && sorted[0] > BUDGET) process.exit(1);
