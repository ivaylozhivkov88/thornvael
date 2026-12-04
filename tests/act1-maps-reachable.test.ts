import { describe, expect, it } from 'vitest';
import { loadDoc } from '../src/mapdoc';
import { createMission } from '../src/mission-runtime';
import { regionsOf } from '../src/sim/path';
import rawM01 from '../src/missions/blood-at-the-ford.map.json';
import rawM02 from '../src/missions/whispers-in-the-fen.map.json';
import rawM03 from '../src/missions/nightfall-at-ravenwatch.map.json';
import rawM04 from '../src/missions/the-sunken-sanctum.map.json';
import rawM05 from '../src/missions/m05-lantern-passage.map.json';
import rawM06 from '../src/missions/m06-greywood-supply.map.json';
import rawM07 from '../src/missions/m07-split-vanguard.map.json';
import rawM08 from '../src/missions/m08-alder-bridge.map.json';
import rawM09 from '../src/missions/m09-ironhide-hunt.map.json';
import rawM10 from '../src/missions/m10-undervault-links.map.json';
import rawM11 from '../src/missions/m11-ashbrook-retreat.map.json';

/** The eleven Act I mission maps, in story order. */
const ACT1_MAPS: [string, unknown][] = [
  ['m01-blood-at-the-ford', rawM01],
  ['m02-whispers-in-the-fen', rawM02],
  ['m03-nightfall-at-ravenwatch', rawM03],
  ['m04-the-sunken-sanctum', rawM04],
  ['m05-lantern-passage', rawM05],
  ['m06-greywood-supply', rawM06],
  ['m07-split-vanguard', rawM07],
  ['m08-alder-bridge', rawM08],
  ['m09-ironhide-hunt', rawM09],
  ['m10-undervault-links', rawM10],
  ['m11-ashbrook-retreat', rawM11],
];

describe('Act I mission maps', () => {
  it('places every unit in the hero reachable region', () => {
    for (const [id, raw] of ACT1_MAPS) {
      const g = createMission(loadDoc(raw), 77);
      const map = g.loaded.map;
      const reg = regionsOf(map);
      const tiles = g.loaded.scenario.tiles;
      const heroReg = reg[tiles[0][1] * map.w + tiles[0][0]];
      expect(heroReg, `${id} hero region`).toBeGreaterThanOrEqual(0);

      const unreachable = tiles
        .map(([x, y], i) => ({ x, y, i }))
        .filter(({ x, y }) => reg[y * map.w + x] !== heroReg);
      expect(
        unreachable.map((u) => `#${u.i}@${u.x},${u.y}`),
        `${id} has units cut off from the hero`,
      ).toEqual([]);
    }
  });
});
