import { describe, expect, it } from 'vitest';
import { Minimap } from '../src/minimap';
import { loadDoc } from '../src/mapdoc';
import { createMission } from '../src/mission-runtime';
import raw from '../src/missions/blood-at-the-ford.map.json';

describe('Minimap quest goals', () => {
  it('draws distant goals inside the viewport and clears them on request', () => {
    const { loaded, sim } = createMission(loadDoc(raw), 77);
    const arcs: number[][] = [];
    const context = new Proxy<Record<string, unknown>>({}, {
      get: (_, key) => key === 'arc' ? (...args: number[]) => arcs.push(args) : () => {},
      set: () => true,
    });
    const canvas = {
      width: 640, height: 480, clientWidth: 640, clientHeight: 480,
      getContext: () => context,
      classList: { contains: () => false },
    } as unknown as HTMLCanvasElement;
    const minimap = new Minimap(canvas, loaded.map);
    const x = loaded.map.w / 2;
    const y = loaded.map.h / 2;
    const view = { x0: x - 10, y0: y - 10, x1: x + 10, y1: y + 10 };
    minimap.setQuestGoal(x + 1000, y);
    expect(minimap.getQuestGoal()).toEqual({ x: x + 1000, y });
    minimap.draw(sim, view, new Set());
    const [gx, gy] = arcs.at(-1)!;
    expect(gx).toBeCloseTo(612);
    expect(gy).toBeCloseTo(240);
    minimap.setQuestGoal(null, null);
    expect(minimap.getQuestGoal()).toBeNull();
  });
});
