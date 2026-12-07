import { describe, expect, it } from 'vitest';
import { generateMap, TILE } from '../src/map';
import { Renderer } from '../src/render';
import { FP, type Sim } from '../src/sim/sim';

const canvas = {
  addEventListener: () => {},
  removeEventListener: () => {},
} as unknown as HTMLCanvasElement;

interface FxHooks {
  quality: number;
  zoom: number;
  camX: number;
  camY: number;
  runFx: (sim: Sim, now: number) => void;
}

const TX = 5;
const TY = 5;

function makeCase(quality: number, fx: Array<Record<string, number>>) {
  const map = generateMap(7);
  const renderer = new Renderer(canvas, map);
  const hooks = renderer as unknown as FxHooks;
  hooks.quality = quality;
  hooks.zoom = 1;
  // Put tile (5,5) well inside the viewport: k = TILE / FP.
  hooks.camX = TX * TILE + 4 - 80;
  hooks.camY = TY * TILE - 22 - 80;
  const visible = new Uint8Array(map.w * map.h).fill(1);
  const sim = {
    cb: { fx },
    visible,
    team: [0],
    x: [0],
    y: [0],
    count: 0,
    dir: [0],
  } as unknown as Sim;
  return { renderer, hooks, sim };
}

describe('damage numbers keep rendering on Low quality', () => {
  it('creates the damage floater even when quality is 0', () => {
    const { renderer, hooks, sim } = makeCase(0, [{ type: 0, x: TX * FP + 4, y: TY * FP, v: 12, el: 0 }]);
    hooks.runFx(sim, 1000);
    expect(renderer.feel.createdFloaterCount).toBe(1);
    expect(renderer.feel.inspectFloaters()[0].text).toBe('12');
  });

  it('creates text labels (miss, gold, blocked) on Low quality too', () => {
    const { renderer, hooks, sim } = makeCase(0, [
      { type: 1, x: TX * FP + 4, y: TY * FP, v: 0, el: 0 },
      { type: 3, x: TX * FP + 4, y: TY * FP, v: 25, el: 0 },
      { type: 11, x: TX * FP + 4, y: TY * FP, v: 0, el: 0 },
    ]);
    hooks.runFx(sim, 1000);
    const texts = renderer.feel.inspectFloaters().map((f) => f.text);
    expect(texts).toEqual(expect.arrayContaining(['miss', '+25 gold', 'blocked']));
  });

  it('still creates damage numbers on High quality', () => {
    const { renderer, hooks, sim } = makeCase(2, [{ type: 0, x: TX * FP + 4, y: TY * FP, v: 7, el: 0 }]);
    hooks.runFx(sim, 1000);
    expect(renderer.feel.createdFloaterCount).toBe(1);
  });
});
