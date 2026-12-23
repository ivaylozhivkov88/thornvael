import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { type GameMap } from '../src/map';
import { loadDoc } from '../src/mapdoc';
import { D2InteractionController, slideMove } from '../src/sim/movement';
import { lineClear } from '../src/sim/path';
import { FP, Sim } from '../src/sim/sim';

function makeMap(w: number, h: number, blockedCoords: [number, number][]): GameMap {
  const blocked = new Uint8Array(w * h);
  const terrain = new Uint8Array(w * h);
  for (const [x, y] of blockedCoords) blocked[y * w + x] = 1;
  return {
    w,
    h,
    terrain,
    height: new Uint8Array(w * h),
    blocked,
    objects: [],
    light: new Uint8Array(w * h).fill(200),
  };
}

describe('USER-FB #11: narrow forest path clearance, corner-clipping, and stuck recovery', () => {
  it('exact DDA lineClear catches shallow grazing corners that coarse sampling skipped', () => {
    // From (9.5, 11.5) to (11.5, 12.5), corner (11.0, 12.0) of blocked (11,11) is 57.24 FP away (< 64 FP clearance).
    const map = makeMap(20, 20, [[11, 11]]);
    expect(lineClear(map, Math.round(9.5 * FP), Math.round(11.5 * FP), Math.round(11.5 * FP), Math.round(12.5 * FP))).toBe(false);
    // Stepping via (10.5, 12.5) is clear.
    expect(lineClear(map, Math.round(9.5 * FP), Math.round(11.5 * FP), Math.round(10.5 * FP), Math.round(12.5 * FP))).toBe(true);
  });

  it('keeps wall clearance in a winding 1-tile S-bend forest path without burning repaths', () => {
    const open = new Set<string>();
    for (let x = 2; x <= 8; x++) open.add(`${x},10`);
    open.add('8,11');
    open.add('9,11');
    open.add('9,12');
    for (let x = 9; x <= 16; x++) open.add(`${x},12`);
    const blocks: [number, number][] = [];
    for (let y = 7; y <= 15; y++) {
      for (let x = 5; x <= 14; x++) {
        if (!open.has(`${x},${y}`)) blocks.push([x, y]);
      }
    }
    const map = makeMap(24, 24, blocks);
    const sim = new Sim(map, 1, [0]);
    sim.place(0, 3, 10);
    sim.step([{ type: 'move', ids: [0], x: 15.5, y: 12.5 }]);
    let maxRepaths = 0;
    for (let t = 0; t < 400 && sim.moving[0]; t++) {
      sim.step();
      maxRepaths = Math.max(maxRepaths, sim.repaths[0]);
    }
    expect(sim.moving[0]).toBe(0);
    expect(sim.x[0]).toBe(Math.round(15.5 * FP));
    expect(sim.y[0]).toBe(Math.round(12.5 * FP));
    expect(maxRepaths).toBe(0);

    // Snapshot & restore mid-traversal produces identical hash
    const a = new Sim(map, 1, [0]);
    a.place(0, 3, 10);
    a.step([{ type: 'move', ids: [0], x: 15.5, y: 12.5 }]);
    for (let t = 0; t < 35; t++) a.step();
    const b = new Sim(map, 1, [0]);
    b.restore(a.snapshot());
    expect(b.hash()).toBe(a.hash());
    for (let t = 0; t < 150; t++) {
      a.step();
      b.step();
    }
    expect(b.hash()).toBe(a.hash());
  });

  it('does not oscillate when WASD holds East against a tree clump', () => {
    const blocks: [number, number][] = [
      [11, 8],
      [11, 9],
      [11, 10],
      [11, 11],
    ];
    const map = makeMap(24, 24, blocks);
    const sim = new Sim(map, 1, [0]);
    sim.place(0, 9, 10);
    for (let t = 0; t < 120; t++) {
      const tx = Math.min(map.w - 1.5, sim.x[0] / FP + 2.5);
      const ty = sim.y[0] / FP;
      sim.step([{ type: 'move', ids: [0], x: tx, y: ty }]);
    }
    expect(sim.x[0] / FP).toBeGreaterThan(12.5);
  });

  it('prevents diagonal corner-clipping across touching diagonal trees in steering and slideMove', () => {
    const map = makeMap(20, 20, [
      [11, 10],
      [10, 11],
    ]);
    const sim = new Sim(map, 1, [0]);
    sim.x[0] = 10 * FP + 245;
    sim.y[0] = 10 * FP + 245;
    // Even with a direct diagonal slideMove across the corner pinch, never jump into (11, 11)
    const s = slideMove(map, 10.96, 10.96, 0.15, 0.15);
    const stx = Math.floor(s.x);
    const sty = Math.floor(s.y);
    expect(stx === 11 && sty === 11).toBe(false);

    sim.step([{ type: 'move', ids: [0], x: 11.5, y: 11.5 }]);
    for (let t = 0; t < 60; t++) {
      const px = sim.x[0] >> 8;
      const py = sim.y[0] >> 8;
      sim.step();
      const nx = sim.x[0] >> 8;
      const ny = sim.y[0] >> 8;
      if (nx !== px && ny !== py) {
        expect(map.blocked[py * 20 + nx] || map.blocked[ny * 20 + px]).toBe(0);
      }
    }
  });

  it('D2 mouse-hold steering slides smoothly around a single tree and through a 1-tile forest gap', () => {
    // Single tree head-on
    const singleTreeMap = makeMap(24, 24, [[11, 10]]);
    const sim1 = new Sim(singleTreeMap, 1, [0]);
    sim1.x[0] = 10 * FP + 220;
    sim1.y[0] = 10 * FP + 200;
    const d2a = new D2InteractionController();
    d2a.onPointerDown(16.0, 10.78, 0, false);
    for (let t = 0; t < 80; t++) {
      const act = d2a.step(sim1, 0);
      if (act.type === 'steer') sim1.step([{ type: 'move', ids: [0], x: act.nextX, y: act.nextY, loose: true }]);
      else sim1.step();
    }
    expect(sim1.x[0] / FP).toBeGreaterThan(13.0);

    // 1-tile gap between trees at (11,9), (11,11), (11,12)
    const gapMap = makeMap(24, 24, [
      [11, 9],
      [11, 11],
      [11, 12],
    ]);
    const sim2 = new Sim(gapMap, 1, [0]);
    sim2.x[0] = Math.round(9.5 * FP);
    sim2.y[0] = Math.round(11.4 * FP);
    const d2b = new D2InteractionController();
    d2b.onPointerDown(16.0, 10.5, 0, false);
    for (let t = 0; t < 90; t++) {
      const act = d2b.step(sim2, 0);
      if (act.type === 'steer') sim2.step([{ type: 'move', ids: [0], x: act.nextX, y: act.nextY, loose: true }]);
      else sim2.step();
    }
    expect(sim2.x[0] / FP).toBeGreaterThan(12.5);
  });

  it('stuck recovery repaths goTo orders even when pathId started at -1', () => {
    // Wall at x=10 with gap at y=12; unit ordered via goTo with budget=0 initially has pathId=-1
    const blocks: [number, number][] = [];
    for (let y = 0; y < 20; y++) {
      if (y !== 12) blocks.push([10, y]);
    }
    const map = makeMap(20, 20, blocks);
    const sim = new Sim(map, 1, [0]);
    sim.place(0, 8, 5);
    // Exhaust tick budget before goTo by issuing 3 dummy orders? Instead use goTo directly after setting budget=0 via reflection-free path:
    // goTo only skips A* if lineClear is true OR budget === 0. Force lineClear-blocked goTo when budget=0:
    (sim as any).budget = 0;
    sim.goTo(0, 14 * FP + 128, 5 * FP + 128);
    expect(sim.pathId[0]).toBe(-1);
    for (let t = 0; t < 350 && sim.moving[0]; t++) sim.step();
    expect(sim.moving[0]).toBe(0);
    expect(sim.x[0] / FP).toBeGreaterThan(13.0);
  });

  it('squad of hero + mercenaries traverses real act1-world forest chokepoints deterministically', () => {
    const raw = JSON.parse(readFileSync('src/worlds/act1-world.map.json', 'utf8'));
    const loaded = loadDoc(raw);
    const run = () => {
      const sim = new Sim(loaded.map, 7, [0, 0, 0]);
      // Near outskirts entry (68, 21) -> across tree chokepoint (102, 34) to (110, 36)
      sim.place(0, 68, 21);
      sim.place(1, 67, 21);
      sim.place(2, 68, 22);
      sim.step([{ type: 'move', ids: [0, 1, 2], x: 110.5, y: 36.5 }]);
      for (let t = 0; t < 600 && [...sim.moving].some(Boolean); t++) sim.step();
      return {
        hash: sim.hash(),
        xs: [sim.x[0] / FP, sim.x[1] / FP, sim.x[2] / FP],
        ys: [sim.y[0] / FP, sim.y[1] / FP, sim.y[2] / FP],
        moving: [...sim.moving],
      };
    };
    const a = run();
    const b = run();
    expect(a.hash).toBe(b.hash);
    expect(a.moving).toEqual([0, 0, 0]);
    for (const x of a.xs) expect(x).toBeGreaterThan(105);
  });
});
