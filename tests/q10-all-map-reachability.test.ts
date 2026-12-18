import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadDoc } from '../src/mapdoc';
import { createMission } from '../src/mission-runtime';
import { regionsOf } from '../src/sim/path';

const directory = 'src/missions';
const maps = readdirSync(directory).filter(name => name.endsWith('.map.json')).sort();

describe('Mission map spawn reachability', () => {
  it('discovers mission maps', () => expect(maps.length).toBeGreaterThan(0));
  it.each(maps)('%s places every unit in the hero region', name => {
    const raw: unknown = JSON.parse(readFileSync(join(directory, name), 'utf8'));
    const { loaded } = createMission(loadDoc(raw), 77);
    const { map, scenario } = loaded;
    const regions = regionsOf(map);
    const [hx, hy] = scenario.tiles[0];
    const heroRegion = regions[hy * map.w + hx];
    expect(heroRegion, 'hero region').toBeGreaterThanOrEqual(0);
    const unreachable = scenario.tiles.flatMap(([x, y], i) =>
      regions[y * map.w + x] === heroRegion ? [] : [`#${i}@${x},${y}`]);
    expect(unreachable, 'units outside hero region').toEqual([]);
  });
});
