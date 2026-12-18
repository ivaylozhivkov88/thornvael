import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadDoc } from '../src/mapdoc';
import { createMission } from '../src/mission-runtime';

const directory = 'src/missions';
const maps = readdirSync(directory).filter(name => name.endsWith('.map.json')).sort();

describe('Repeated mission loading', () => {
  it('finds mission maps', () => expect(maps.length).toBeGreaterThan(0));
  it.each(maps)('%s reconstructs the same initial world on reload', name => {
    const raw: unknown = JSON.parse(readFileSync(join(directory, name), 'utf8'));
    const load = () => {
      const { loaded, sim } = createMission(loadDoc(structuredClone(raw)), 77);
      return {
        width: loaded.map.w, height: loaded.map.h,
        blockedLength: loaded.map.blocked.length, count: sim.count,
        positions: Array.from(sim.x.slice(0, sim.count)).map((x, i) => [x, sim.y[i]]),
      };
    };
    const initial = load();
    expect(initial.blockedLength).toBe(initial.width * initial.height);
    expect(load()).toEqual(initial);
    expect(load()).toEqual(initial);
  });
});
