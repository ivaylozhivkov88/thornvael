import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadDoc } from '../src/mapdoc';
import { createMission } from '../src/mission';
import { createHero } from '../src/sim/hero';
import { FP, TICKS_PER_SECOND, type Command } from '../src/sim/sim';

/**
 * GS2 — seeded regression playtest.
 *
 * One fixed scenario, one fixed seed: a short Act I town -> Thornwick Outskirts
 * walk with the real mission runtime, pathfinding, zone wake-up and monster AI.
 * Every run records the snapshot in docs/playtest-regression/latest.json and the
 * diff against docs/playtest-regression/baseline.json in DIFF.md. Hard regression
 * invariants (frozen hero, no zone entry, death, NaN/out-of-bounds, non-determinism)
 * fail CI; soft balance/content diffs are only recorded. Run
 * `node tools/run-gs2-regression.mjs --accept` to deliberately re-baseline.
 */
const SCENARIO = 'act1-thornwick-outskirts-arrival';
const SEED = 20261219;
const TICKS = 2400; // 96 s of play at 25 Hz
const OUT_DIR = join(__dirname, '..', 'docs', 'playtest-regression');
const BASELINE_PATH = join(OUT_DIR, 'baseline.json');
const LATEST_PATH = join(OUT_DIR, 'latest.json');
const DIFF_PATH = join(OUT_DIR, 'DIFF.md');

interface Checkpoint {
  tick: number;
  x: number;
  y: number;
  zone: string | null;
}

interface ScenarioSnapshot {
  scenario: string;
  seed: number;
  scenarioTicks: number;
  hero: {
    x: number;
    y: number;
    hp: number;
    maxHp: number;
    level: number;
    xp: number;
    gold: number;
    packStacks: number;
  };
  zone: string | null;
  zonesVisited: string[];
  heroTilesMoved: number;
  maxFrozenTicks: number;
  maxPathStuck: number;
  kills: number;
  aliveFoes: number;
  checkpoints: Checkpoint[];
  simHash: number;
  invariants: Record<string, boolean>;
}

function zoneAt(zones: Array<{ id: string; x: number; y: number; w: number; h: number }>, x: number, y: number): string | null {
  for (const z of zones) {
    if (x >= z.x && x < z.x + z.w && y >= z.y && y < z.y + z.h) return z.id;
  }
  return null;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function runScenario(seed: number): ScenarioSnapshot {
  const raw = JSON.parse(readFileSync(join(__dirname, '..', 'src', 'worlds', 'act1-world.map.json'), 'utf8'));
  const g = createMission(loadDoc(raw), seed, { sessionSeed: seed, act: 1 });
  const sim = g.sim;
  createHero(sim, 0, 0, false, 1);
  const zones = g.loaded.doc.zones ?? [];

  const startX = sim.x[0] / FP;
  const startY = sim.y[0] / FP;
  let lastX = startX;
  let lastY = startY;
  let frozenTicks = 0;
  let maxFrozenTicks = 0;
  let maxPathStuck = 0;
  const zonesVisited = new Set<string>();
  const checkpoints: Checkpoint[] = [];
  const everKilled = new Uint8Array(sim.count);
  let kills = 0;

  // Fixed waypoint script: walk through Thornwick toward its east gate, cross into
  // Thornwick Outskirts, then advance to the first hunting ground waypoint.
  const route: Array<{ fromTick: number; x: number; y: number }> = [
    { fromTick: 0, x: 50, y: 20 },
    { fromTick: 420, x: 80, y: 20 },
    { fromTick: 820, x: 92, y: 24 },
  ];
  let routeIdx = -1;
  let attackTarget = -1;
  let lastAttackOrderTick = -999;

  for (let tick = 0; tick < TICKS; tick++) {
    const cmds: Command[] = [...g.ai.commands(sim)];
    if (tick < 900) {
      // Re-issue the move whenever the script advances or the hero is idle under order.
      const nextIdx = route.findIndex((r, i) => tick >= r.fromTick && (i === route.length - 1 || tick < route[i + 1].fromTick));
      if (nextIdx >= 0 && (nextIdx !== routeIdx || !sim.moving[0])) {
        routeIdx = nextIdx;
        const target = route[routeIdx];
        cmds.unshift({ type: 'move', ids: [0], x: target.x, y: target.y });
      }
    } else {
      // Combat phase: engage the nearest live awake foe in deterministic unit order.
      if (attackTarget < 0 || sim.cb.hp[attackTarget] <= 0 || sim.hidden[attackTarget] || sim.team[attackTarget] === 0) {
        let best = -1;
        let bestD = Infinity;
        for (let u = 1; u < sim.count; u++) {
          if (sim.team[u] === 0 || sim.hidden[u] || sim.cb.hp[u] <= 0) continue;
          const d = Math.hypot(sim.x[u] - sim.x[0], sim.y[u] - sim.y[0]);
          if (d < bestD) {
            bestD = d;
            best = u;
          }
        }
        if (best !== attackTarget) lastAttackOrderTick = -999;
        attackTarget = best;
        if (best >= 0 && tick - lastAttackOrderTick >= 125) {
          lastAttackOrderTick = tick;
          cmds.unshift({ type: 'order', order: 'attack', ids: [0], target: best });
        }
      } else if (tick - lastAttackOrderTick >= 125) {
        lastAttackOrderTick = tick;
        cmds.unshift({ type: 'order', order: 'attack', ids: [0], target: attackTarget });
      }
    }
    sim.step(cmds);

    const x = sim.x[0] / FP;
    const y = sim.y[0] / FP;
    const moved = Math.hypot(x - lastX, y - lastY);
    if (tick < 900) {
      // Frozen = under a walk order, still far from its target, yet not moving at all.
      const target = route[Math.max(0, routeIdx)];
      const farFromTarget = Math.hypot(target.x - x, target.y - y) > 0.75;
      if (farFromTarget && moved < 0.0005) frozenTicks++;
      else frozenTicks = 0;
    } else {
      frozenTicks = 0;
    }
    if (frozenTicks > maxFrozenTicks) maxFrozenTicks = frozenTicks;
    lastX = x;
    lastY = y;
    if (sim.stuck[0] > maxPathStuck) maxPathStuck = sim.stuck[0];
    for (let u = 1; u < sim.count; u++) {
      if (sim.team[u] !== 0 && !sim.hidden[u] && sim.cb.hp[u] <= 0 && !everKilled[u]) {
        everKilled[u] = 1;
        kills++;
      }
    }
    const z = zoneAt(zones, x, y);
    if (z) zonesVisited.add(z);
    if (tick === 0 || tick === 400 || tick === 800 || tick === TICKS - 1) {
      checkpoints.push({ tick: sim.tick, x: round2(x), y: round2(y), zone: z });
    }
  }

  const hx = sim.x[0] / FP;
  const hy = sim.y[0] / FP;
  const hero = sim.hero!;
  let aliveFoes = 0;
  for (let u = 1; u < sim.count; u++) {
    if (sim.team[u] !== 0 && !sim.hidden[u] && sim.cb.hp[u] > 0) aliveFoes++;
  }
  const zone = zoneAt(zones, hx, hy);
  const movedTiles = Math.hypot(hx - startX, hy - startY);
  const finite =
    Number.isFinite(hx) &&
    Number.isFinite(hy) &&
    Number.isFinite(sim.cb.hp[0]) &&
    hx >= -1 &&
    hy >= -1 &&
    hx <= g.loaded.doc.w + 1 &&
    hy <= g.loaded.doc.h + 1;
  const snapshot: ScenarioSnapshot = {
    scenario: SCENARIO,
    seed,
    scenarioTicks: TICKS,
    hero: {
      x: round2(hx),
      y: round2(hy),
      hp: sim.cb.hp[0],
      maxHp: sim.cb.hpMax[0],
      level: hero.level ?? 1,
      xp: Math.round(hero.xp ?? 0),
      gold: Math.round(sim.cb.gold[0] ?? 0),
      packStacks: hero.inv.filter((s) => s.n > 0).length,
    },
    zone,
    zonesVisited: [...zonesVisited],
    heroTilesMoved: round2(movedTiles),
    maxFrozenTicks,
    maxPathStuck,
    kills,
    aliveFoes,
    checkpoints,
    simHash: sim.hash(),
    invariants: {
      heroAlive: sim.cb.hp[0] > 0,
      finiteState: finite,
      heroMoved: movedTiles > 5,
      notFrozen: maxFrozenTicks < 2 * TICKS_PER_SECOND,
      enteredOutskirts: zonesVisited.has('m01-outskirts'),
      combatHappened: kills > 0,
      noPathStuck: maxPathStuck < TICKS / 4,
      tickAdvanced: sim.tick === TICKS,
    },
  };
  return snapshot;
}

type DiffRow = { field: string; baseline: unknown; latest: unknown };

function flatten(value: unknown, prefix = '', out: Record<string, unknown> = {}): Record<string, unknown> {
  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      flatten(v, prefix ? `${prefix}.${k}` : k, out);
    }
    return out;
  }
  out[prefix] = value;
  return out;
}

function diffSnapshots(base: Record<string, unknown>, latest: Record<string, unknown>): DiffRow[] {
  const a = flatten(base);
  const b = flatten(latest);
  const keys = [...new Set([...Object.keys(a), ...Object.keys(b)])].sort();
  const rows: DiffRow[] = [];
  for (const key of keys) {
    if (JSON.stringify(a[key]) !== JSON.stringify(b[key])) {
      rows.push({ field: key, baseline: a[key], latest: b[key] });
    }
  }
  return rows;
}

function renderDiff(snapshot: ScenarioSnapshot, rows: DiffRow[], baselineExists: boolean, accepted: boolean): string {
  const lines = [
    '# GS2 seeded regression — diff',
    '',
    `- Scenario: \`${snapshot.scenario}\``,
    `- Seed: \`${snapshot.seed}\``,
    `- Baseline: \`docs/playtest-regression/baseline.json\` (${baselineExists ? 'exists' : 'missing'})`,
    `- Status: ${accepted ? 'baseline updated (--accept)' : !baselineExists ? 'baseline created' : rows.length === 0 ? 'IDENTICAL' : `CHANGED (${rows.length} field${rows.length === 1 ? '' : 's'})`}`,
    '',
    '## Invariants',
    '',
    '| invariant | value |',
    '|---|---|',
    ...Object.entries(snapshot.invariants).map(([k, v]) => `| ${k} | ${v ? 'pass' : 'FAIL'} |`),
    '',
    '## Snapshot diff vs baseline',
    '',
  ];
  if (!baselineExists) {
    lines.push('No previous baseline yet — this run establishes it.');
  } else if (rows.length === 0) {
    lines.push('No differences: the fixed scenario produced the same snapshot as the baseline.');
  } else {
    lines.push('| field | baseline | latest |');
    lines.push('|---|---|---|');
    for (const r of rows) lines.push(`| ${r.field} | ${JSON.stringify(r.baseline)} | ${JSON.stringify(r.latest)} |`);
  }
  lines.push('');
  return lines.join('\n');
}

describe('GS2: seeded regression playtest run', () => {
  it('runs the fixed scenario twice deterministically and records diff vs baseline', () => {
    const first = runScenario(SEED);
    const second = runScenario(SEED);
    expect(second.simHash, 'same seed must replay to the same sim hash').toBe(first.simHash);
    expect(second.hero).toEqual(first.hero);
    expect(second.zonesVisited).toEqual(first.zonesVisited);

    const failedInvariants = Object.entries(first.invariants)
      .filter(([, ok]) => !ok)
      .map(([name]) => name);
    expect(failedInvariants, `invariant regressions: ${failedInvariants.join(', ')}`).toEqual([]);

    mkdirSync(OUT_DIR, { recursive: true });
    const accepted = process.env.GS2_ACCEPT === '1';
    const baselineExists = existsSync(BASELINE_PATH);
    let base: ScenarioSnapshot | null = null;
    if (baselineExists) {
      base = JSON.parse(readFileSync(BASELINE_PATH, 'utf8')) as ScenarioSnapshot;
      expect(base.scenario, 'baseline is for another scenario').toBe(SCENARIO);
      expect(base.seed, 'baseline is for another seed').toBe(SEED);
    }
    const rows = base && !accepted ? diffSnapshots(base as unknown as Record<string, unknown>, first as unknown as Record<string, unknown>) : [];
    const latestJson = `${JSON.stringify(first, null, 2)}\n`;
    const diffText = renderDiff(first, accepted ? [] : rows, baselineExists, accepted);
    writeFileSync(LATEST_PATH, latestJson);
    writeFileSync(DIFF_PATH, diffText);
    if (accepted || !baselineExists) writeFileSync(BASELINE_PATH, latestJson);
  });
});
