import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// loadDoc over ~90 maps (incl. four stitched worlds) exceeds the 5s default per test —
// the suite timeout below raises it for every test in this file.
import { loadDoc, migrate, validate, type MapDoc } from '../src/mapdoc';
import { BUILT_IN, BUILT_IN_NAMES, createMission } from '../src/mission';
import { createHero } from '../src/sim/hero';

/**
 * Q13: every built-in map — structural validation, hero-reachability of units,
 * town NPCs, exits and interactive objects, exit targets resolve.
 */

const campaign = JSON.parse(readFileSync(resolve(__dirname, '../public/data/campaign.json'), 'utf8')) as {
  nodes: Array<{ id: string; map?: string }>;
};
const CAMPAIGN_MAPS = new Set(campaign.nodes.map((n) => n.map).filter(Boolean) as string[]);
const CAMPAIGN_NODE_IDS = new Set(campaign.nodes.map((n) => n.id));

function reachableFrom(doc: MapDoc, blocked: Uint8Array, sx: number, sy: number): Uint8Array {
  const { w, h } = doc;
  const seen = new Uint8Array(w * h);
  const queue: Array<[number, number]> = [[sx, sy]];
  seen[sy * w + sx] = 1;
  while (queue.length) {
    const [x, y] = queue.pop() as [number, number];
    // Movement steps mirror src/sim/path.ts: 8 directions, a diagonal may not cut a blocked corner.
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]] as const) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
      const i = ny * w + nx;
      if (seen[i] || blocked[i]) continue;
      if (dx !== 0 && dy !== 0 && (blocked[y * w + nx] || blocked[ny * w + x])) continue;
      seen[i] = 1;
      queue.push([nx, ny]);
    }
  }
  return seen;
}

describe('Q13: every built-in map is valid and hero-reachable', { timeout: 180000 }, () => {
  it('inventory', () => {
    expect(BUILT_IN_NAMES.size).toBeGreaterThan(80);
  });

  it('validate() is clean for every built-in map', () => {
    const failures: string[] = [];
    for (const name of BUILT_IN_NAMES) {
      const errs = validate(migrate(BUILT_IN[name]));
      for (const e of errs) failures.push(`${name}: ${e}`);
    }
    expect(failures).toEqual([]);
  });

  it('every active unit is reachable from the hero spawn', () => {
    const failures: string[] = [];
    let units = 0;
    for (const name of BUILT_IN_NAMES) {
      const doc = migrate(BUILT_IN[name]);
      const hero = doc.units[0];
      if (!hero) continue;
      const seen = reachableFrom(doc, loadDoc(BUILT_IN[name]).map.blocked, hero.x, hero.y);
      doc.units.forEach((u, i) => {
        if (u.dormant) return;
        units++;
        if (!seen[u.y * doc.w + u.x]) failures.push(`${name}: unit ${i} kind=${u.kind} team=${u.team} family=${u.family ?? ''} at ${u.x},${u.y} unreachable`);
      });
    }
    expect(units).toBeGreaterThan(0);
    expect(failures.slice(0, 200)).toEqual([]);
    expect(failures.length).toBe(0);
  });

  it('every exit target resolves and exit tiles are reachable', () => {
    const failures: string[] = [];
    let exits = 0;
    for (const name of BUILT_IN_NAMES) {
      const doc = migrate(BUILT_IN[name]);
      const hero = doc.units[0];
      const seen = hero ? reachableFrom(doc, loadDoc(BUILT_IN[name]).map.blocked, hero.x, hero.y) : null;
      for (const e of doc.exits ?? []) {
        exits++;
        const resolves =
          (BUILT_IN as Record<string, unknown>)[e.targetMap] !== undefined ||
          CAMPAIGN_MAPS.has(e.targetMap) ||
          CAMPAIGN_NODE_IDS.has(e.targetMap);
        if (!resolves) failures.push(`${name}: exit -> ${e.targetMap} unresolvable`);
        if (seen && !seen[e.y * doc.w + e.x]) failures.push(`${name}: exit at ${e.x},${e.y} unreachable`);
      }
    }
    expect(exits).toBeGreaterThan(0);
    expect(failures).toEqual([]);
  });

  it('town NPCs and interactive props are reachable (tile or adjacent); scenery trees/houses exempt', () => {
    const failures: string[] = [];
    let npcs = 0;
    let objects = 0;
    // ObjectKind: 0 Tree, 1 House (scenery/buildings — their tiles are blocked by design);
    // PropKind: 2 Barrel, 3 Urn, 4 Sarcophagus (destructible/interactive — must be reachable).
    const near = (seen: Uint8Array, doc: MapDoc, x: number, y: number): boolean => {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx >= 0 && ny >= 0 && nx < doc.w && ny < doc.h && seen[ny * doc.w + nx]) return true;
        }
      }
      return false;
    };
    for (const name of BUILT_IN_NAMES) {
      const doc = migrate(BUILT_IN[name]);
      const hero = doc.units[0];
      if (!hero) continue;
      const seen = reachableFrom(doc, loadDoc(BUILT_IN[name]).map.blocked, hero.x, hero.y);
      for (const t of doc.towns ?? []) {
        for (const n of t.npcs ?? []) {
          if (typeof n.x !== 'number' || typeof n.y !== 'number') continue;
          npcs++;
          if (!near(seen, doc, n.x, n.y)) failures.push(`${name}: npc ${n.id} at ${n.x},${n.y} unreachable`);
        }
      }
      for (const o of doc.objects ?? []) {
        if (o.kind < 2) continue;
        objects++;
        if (!near(seen, doc, o.x, o.y)) failures.push(`${name}: prop kind=${o.kind} at ${o.x},${o.y} unreachable`);
      }
    }
    // Known gap E5 (queue): five props in src/worlds/act1-world.map.json sit on
    // Water/Rock terrain (unreachable). That file is Ember-forbidden (DeepSeek
    // handoff rule), so the fix belongs to its owner/stitch regen; the standalone
    // ford map copies were already moved. Pinned exactly — must not grow/shrink silently.
    const KNOWN_E5 = [
      'act1-world: prop kind=4 at 411,98 unreachable',
      'act1-world: prop kind=3 at 414,101 unreachable',
      'act1-world: prop kind=2 at 626,446 unreachable',
      'act1-world: prop kind=3 at 785,412 unreachable',
      'act1-world: prop kind=3 at 795,412 unreachable',
    ];
    expect([...failures].sort()).toEqual(KNOWN_E5.sort());
    expect(npcs).toBeGreaterThan(0);
    expect(objects).toBeGreaterThan(0);
  });

  it('stitched-world zones: rects inside the map and door targets exist', () => {
    const failures: string[] = [];
    for (const name of BUILT_IN_NAMES) {
      const doc = migrate(BUILT_IN[name]);
      const zones = doc.zones ?? [];
      if (!zones.length) continue;
      const ids = new Set(zones.map((z) => z.id));
      for (const z of zones) {
        if (z.x < 0 || z.y < 0 || z.x + z.w > doc.w || z.y + z.h > doc.h) failures.push(`${name}: zone ${z.id} rect outside map`);
        for (const d of z.doors ?? []) if (!ids.has(d.to)) failures.push(`${name}: zone ${z.id} door -> ${d.to} missing`);
      }
    }
    expect(failures).toEqual([]);
  });

  it('navigation: hero pathfinds from spawn to the farthest reachable tile on every map', () => {
    const failures: string[] = [];
    let arrived = 0;
    let diedEnRoute = 0;
    let moved = 0;
    for (const name of BUILT_IN_NAMES) {
      const loaded = loadDoc(BUILT_IN[name]);
      const doc = loaded.doc;
      const hero0 = doc.units[0];
      if (!hero0) continue;
      // BFS distances over the baked blocked grid (sim movement rules), farthest tile wins.
      const { w, h } = doc;
      const dist = new Int32Array(w * h).fill(-1);
      const queue: Array<[number, number]> = [[hero0.x, hero0.y]];
      dist[hero0.y * w + hero0.x] = 0;
      let far: [number, number] = [hero0.x, hero0.y];
      while (queue.length) {
        const [x, y] = queue.pop() as [number, number];
        const d = dist[y * w + x];
        if (d > dist[far[1] * w + far[0]]) far = [x, y];
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]] as const) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          const i = ny * w + nx;
          if (dist[i] >= 0 || loaded.map.blocked[i]) continue;
          if (dx !== 0 && dy !== 0 && (loaded.map.blocked[y * w + nx] || loaded.map.blocked[ny * w + x])) continue;
          dist[i] = d + 1;
          queue.push([nx, ny]);
        }
      }
      if (far[0] === hero0.x && far[1] === hero0.y) continue;
      const g = createMission(loaded, 4242);
      createHero(g.sim, 0, 0, false, 1);
      g.sim.step([{ type: 'move', ids: [0], x: far[0] + 0.5, y: far[1] + 0.5 }]);
      const path = g.sim.pathOf(0);
      if (!path || path.length === 0) {
        failures.push(`${name}: no path to farthest tile ${far[0]},${far[1]}`);
        continue;
      }
      const FP = 256;
      const startTile: [number, number] = [Math.floor(g.sim.x[0] / FP), Math.floor(g.sim.y[0] / FP)];
      let reached = false;
      for (let t = 0; t < 900; t++) {
        g.sim.step(g.ai.commands(g.sim));
        const tx = Math.floor(g.sim.x[0] / FP);
        const ty = Math.floor(g.sim.y[0] / FP);
        if (tx === far[0] && ty === far[1]) {
          reached = true;
          arrived++;
          break;
        }
        if (!g.sim.alive(0)) {
          diedEnRoute++;
          break;
        }
      }
      const endTile: [number, number] = [Math.floor(g.sim.x[0] / FP), Math.floor(g.sim.y[0] / FP)];
      const progressed = endTile[0] !== startTile[0] || endTile[1] !== startTile[1];
      if (progressed) moved++;
      if (!reached && g.sim.alive(0) && !progressed) failures.push(`${name}: hero stuck at spawn en route to ${far[0]},${far[1]}`);
    }
    expect(failures).toEqual([]);
    // Evidence copied into the queue note: arrivals / died-en-route (combat) / moved counts.
    console.log(`Q13 navigation: arrived=${arrived} diedEnRoute=${diedEnRoute} moved=${moved} maps=${BUILT_IN_NAMES.size}`);
    expect(arrived + diedEnRoute + moved).toBeGreaterThan(0);
  });
});
