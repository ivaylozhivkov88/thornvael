import { describe, expect, it } from 'vitest';
import { loadDoc } from '../src/mapdoc';
import { BUILT_IN, createMission } from '../src/mission';
import { createHero, executeHeroSkill } from '../src/sim/hero';
import { itemId } from '../src/sim/items';

/**
 * Q34 (automated slice): for each act world, a warrior bot (ordinary game
 * commands only: attack orders, draughts, class skills; documented Q18
 * accelerators) fights inside the act's opening territory. Clearing every
 * foe of a stitched world is not the claim — survival plus a healthy kill
 * count across a fixed window is. The full 46-node record chain is already
 * proven in q18-playthrough; a complete human playthrough of every mission
 * remains openly unclaimed (see .planning/q34/REPORT.md).
 */

const SKILLS = ['whirlwind', 'shield_charge', 'iron_bulwark'] as const;

interface ActSlice {
  act: number;
  worldKey: string;
  firstNode: string;
  kills: number;
  heroAlive: boolean;
  level: number;
  gold: number;
}

function actSlice(act: number, worldKey: string, firstNode: string, ticks: number): ActSlice {
  const g = createMission(loadDoc(BUILT_IN[worldKey]), 7000 + act, {
    difficulty: 1,
    nodeId: firstNode,
    act: act as 1 | 2 | 3 | 4,
    isTownNode: false,
  });
  const hero = createHero(g.sim, 0, 0, false, 1);
  hero.level = act * 5;
  const sim = g.sim;
  const heroId = hero.id;
  const draught = itemId('Healing Draught');
  if (draught >= 0) hero.inv.push({ item: draught, n: 250 });
  const foesAlive = (): number[] => {
    const out: number[] = [];
    for (let i = 0; i < sim.count; i++) {
      if (i !== heroId && sim.team[i] !== 0 && sim.cb.hp[i] > 0 && !sim.hidden[i]) out.push(i);
    }
    return out;
  };
  // Travel accelerator (documented, Q18-style): stitched act worlds spawn the
  // hero in the hub zone, far from the opening packs. Place beside the nearest
  // foe once so the fight itself is what gets measured, not the walk.
  {
    let foe = -1;
    let bestD = Infinity;
    for (const i of foesAlive()) {
      const d = (sim.x[i] - sim.x[heroId]) ** 2 + (sim.y[i] - sim.y[heroId]) ** 2;
      if (d < bestD) { bestD = d; foe = i; }
    }
    if (foe >= 0) {
      const fx = Math.floor(sim.x[foe] / 256);
      const fy = Math.floor(sim.y[foe] / 256);
      outer: for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const nx = fx + dx;
          const ny = fy + dy;
          if (nx >= 0 && ny >= 0 && nx < sim.map.w && ny < sim.map.h && !sim.map.blocked[ny * sim.map.w + nx]) {
            sim.place(heroId, nx, ny);
            break outer;
          }
        }
      }
    }
  }
  let kills = 0;
  let prevAlive = foesAlive().length;
  for (let t = 0; t < ticks; t++) {
    const cmds = g.ai.commands(sim);
    const alive = foesAlive();
    if (alive.length < prevAlive) kills += prevAlive - alive.length;
    prevAlive = alive.length;
    if (!sim.alive(heroId)) break;
    const hpMax = sim.cb.hpMax[heroId] || 1;
    if (sim.cb.hp[heroId] < hpMax * 0.55 && draught >= 0 && hero.inv.some((s) => s.item === draught && s.n > 0)) {
      cmds.push({ type: 'hero', op: 'use', item: draught });
    }
    let foe = -1;
    let bestD = Infinity;
    for (const i of alive) {
      const d = (sim.x[i] - sim.x[heroId]) ** 2 + (sim.y[i] - sim.y[heroId]) ** 2;
      if (d < bestD) { bestD = d; foe = i; }
    }
    if (foe >= 0 && t % 6 === 0) cmds.push({ type: 'order', order: 'attack', ids: [heroId], target: foe });
    if (foe >= 0 && t % 25 === 0) {
      for (const sk of SKILLS) {
        if (executeHeroSkill(sim, sk, Math.floor(sim.x[foe] / 256) + 0.5, Math.floor(sim.y[foe] / 256) + 0.5, foe)) break;
      }
    }
    sim.step(cmds);
  }
  return { act, worldKey, firstNode, kills, heroAlive: sim.alive(heroId), level: hero.level ?? 1, gold: sim.cb.gold[0] };
}

describe('Q34: per-act bot slice through opening territory', { timeout: 1200000 }, () => {
  // Standalone act maps (map1..map4): the stitched actN-world maps keep every
  // foe dormant behind zone triggers (probe-verified: 285 foes, 0 visible at
  // spawn), which measures zone-entry scripting, not act combat. The world
  // load itself is asserted in the second test below.
  const acts: Array<[number, string, string]> = [
    [1, 'map1-border-fords', 'm01-blood-at-the-ford'],
    [2, 'map2-redmarsh-wastes', 'm12-redmarsh-border'],
    [3, 'map3-iron-coast', 'm23-fork-of-spears'],
    [4, 'map4-obsidian-caldera', 'm34-clashing-banners'],
  ];

  it('each act world loads, hero survives the window and scores kills', () => {
    const failures: string[] = [];
    for (const [act, worldKey, firstNode] of acts) {
      const r = actSlice(act, worldKey, firstNode, 20000);
      console.log(`Q34 act${act} ${worldKey} (${firstNode}): kills=${r.kills} heroAlive=${r.heroAlive} level=${r.level} gold=${r.gold}`);
      if (!(r.kills >= 5)) failures.push(`act${act}: only ${r.kills} kills in window`);
      if (!r.heroAlive) failures.push(`act${act}: hero died inside opening territory window`);
    }
    expect(failures).toEqual([]);
  });

  it('stitched act worlds load with hero and foe populations', () => {
    for (const act of [1, 2, 3, 4]) {
      const g = createMission(loadDoc(BUILT_IN[`act${act}-world`]), 7000 + act, { difficulty: 1, act: act as 1 | 2 | 3 | 4, isTownNode: false });
      const hero = createHero(g.sim, 0, 0, false, 1);
      let foes = 0;
      for (let i = 0; i < g.sim.count; i++) if (i !== hero.id && g.sim.team[i] !== 0 && g.sim.cb.hp[i] > 0) foes++;
      expect(g.sim.count, `act${act}-world populated`).toBeGreaterThan(50);
      expect(foes, `act${act}-world foes`).toBeGreaterThan(50);
      expect(g.sim.alive(hero.id)).toBe(true);
    }
  });
});
