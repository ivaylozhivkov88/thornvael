import { describe, expect, it } from 'vitest';
import { loadDoc } from '../src/mapdoc';
import { BUILT_IN, createMission } from '../src/mission';
import { MonsterAi, type Pack } from '../src/sim/bot';
import { createHero } from '../src/sim/hero';
import { FP } from '../src/sim/sim';
import { lineClear } from '../src/sim/path';

function start() {
  const g = createMission(loadDoc(BUILT_IN.market), 11);
  createHero(g.sim, 0, 0, true, 1);
  return g;
}

/** Find two free tiles within sight range that are either mutually visible or wall-separated. */
function findPair(g: ReturnType<typeof start>, visible: boolean): { a: [number, number]; b: [number, number] } {
  const sim = g.sim;
  const { w, h } = sim.map;
  for (let ay = 1; ay < h - 1; ay++) {
    for (let ax = 1; ax < w - 1; ax++) {
      if (sim.regionAt(ax, ay) < 0) continue;
      for (let by = Math.max(1, ay - 6); by <= Math.min(h - 2, ay + 6); by++) {
        for (let bx = Math.max(1, ax - 6); bx <= Math.min(w - 2, ax + 6); bx++) {
          const dist = Math.hypot(bx - ax, by - ay);
          if (dist < 2 || dist > 7) continue;
          const ra = sim.regionAt(ax, ay);
          const rb = sim.regionAt(bx, by);
          if (rb < 0) continue;
          const clear = lineClear(sim.map, (ax << 8) + 128, (ay << 8) + 128, (bx << 8) + 128, (by << 8) + 128);
          if (visible && ra === rb && clear) return { a: [ax, ay], b: [bx, by] };
          if (!visible && (ra !== rb || !clear)) return { a: [ax, ay], b: [bx, by] };
        }
      }
    }
  }
  throw new Error(visible ? 'no visible pair found on this map' : 'no wall-separated pair found on this map');
}

function wake(g: ReturnType<typeof start>, post: [number, number], heroTile: [number, number]): boolean {
  const sim = g.sim;
  const heroId = sim.hero!.id;
  const enemyId = [...Array(sim.count).keys()].find((i) => i !== heroId && sim.team[i] !== 0 && sim.cb.hp[i] > 0)!;
  expect(enemyId).toBeDefined();
  sim.place(heroId, heroTile[0], heroTile[1]);
  sim.place(enemyId, post[0], post[1]);
  const pack: Pack = { ids: [enemyId], x: post[0], y: post[1], hunting: false, calm: 0 };
  const ai = new MonsterAi([pack]);
  sim.tick = 3; // commands() acts on ticks ≡ 3 (mod 10)
  ai.commands(sim);
  return pack.hunting;
}

describe('Q8: pack wake requires sight range + same region + clear line', () => {
  it('wakes for a hero in the open within sight', () => {
    const g = start();
    const { a, b } = findPair(g, true);
    expect(wake(g, a, b)).toBe(true);
  });

  it('does not wake through a wall or across regions', () => {
    const g = start();
    const { a, b } = findPair(g, false);
    const sim = g.sim;
    const heroFx = (b[0] << 8) + 128;
    const blockedBetween = !lineClear(sim.map, (a[0] << 8) + 128, (a[1] << 8) + 128, heroFx, (b[1] << 8) + 128);
    expect(sim.regionAt(a[0], a[1]) !== sim.regionAt(b[0], b[1]) || blockedBetween).toBe(true);
    expect(Math.hypot(b[0] - a[0], b[1] - a[1]) * FP).toBeLessThanOrEqual(7 * FP);
    expect(wake(g, a, b)).toBe(false);
  });
});
