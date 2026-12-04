import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { CampaignNode } from '../src/campaign';
import { bakeBlocked, type MapObject } from '../src/map';
import { type MapDoc, rleDecode } from '../src/mapdoc';
import {
  missionZoneIds,
  nodePlacement,
  spawnTileForNode,
  spawnTileForZone,
  worldMapFor,
  zoneIdForNode,
  zoneOf,
} from '../src/world-zones';

const readJson = <T>(...parts: string[]): T =>
  JSON.parse(readFileSync(resolve(__dirname, '..', ...parts), 'utf8')) as T;

const campaign = readJson<{ nodes: CampaignNode[] }>('public', 'data', 'campaign.json');
const worlds: Record<number, MapDoc> = {
  1: readJson('src', 'worlds', 'act1-world.map.json'),
  2: readJson('src', 'worlds', 'act2-world.map.json'),
  3: readJson('src', 'worlds', 'act3-world.map.json'),
  4: readJson('src', 'worlds', 'act4-world.map.json'),
};

function walkable(doc: MapDoc): Uint8Array {
  const terrain = rleDecode(doc.terrain, doc.w * doc.h);
  const objects: MapObject[] = doc.objects.map((o) => ({ kind: o.kind, x: o.x, y: o.y }));
  return bakeBlocked(doc.w, doc.h, terrain, objects);
}

describe('campaign node → stitched-world zone resolver (all 50 nodes)', () => {
  it('has 50 campaign nodes across the four acts', () => {
    expect(campaign.nodes).toHaveLength(50);
    const perAct = [1, 2, 3, 4].map((act) => campaign.nodes.filter((n) => (n.act ?? 1) === act).length);
    expect(perAct).toEqual([12, 13, 13, 12]);
  });

  it.each(campaign.nodes.map((node) => [node.id, node] as const))('%s resolves to its act world zone', (id, node) => {
    const act = (node.act ?? 1) as 1 | 2 | 3 | 4;
    const doc = worlds[act];
    const placement = nodePlacement(act, node, doc);
    expect(placement.map).toBe(worldMapFor(act));
    expect(placement.map).toBe(`act${act}-world`);
    if (node.kind === 'town') expect(placement.zoneId).toBe('town');
    else expect(placement.zoneId === id.slice(0, 3) || placement.zoneId.startsWith(`${id.slice(0, 3)}-`)).toBe(true);
    expect(() => zoneOf(doc, placement.zoneId)).not.toThrow();
  });

  it('has exactly one town zone per world and one mission zone per mission node', () => {
    for (const act of [1, 2, 3, 4] as const) {
      const doc = worlds[act];
      const towns = (doc.zones ?? []).filter((z) => z.group === 0);
      expect(
        towns.map((z) => z.id),
        `act${act} towns`,
      ).toEqual(['town']);
    }
    for (const act of [2, 3, 4] as const) {
      const expected = campaign.nodes
        .filter((n) => (n.act ?? 1) === act && n.kind === 'mission')
        .map((n) => zoneIdForNode(n));
      expect(missionZoneIds(worlds[act]).sort(), `act${act} mission zones`).toEqual(expected.sort());
    }
    // Act I splits m01 into several areas; every world zone must still belong to a campaign node.
    const act1Zones = missionZoneIds(worlds[1]);
    expect(new Set(act1Zones.map((id) => id.slice(0, 3))).size).toBe(11);
  });
});

describe('spawn tile: walkable and inside the node zone', () => {
  it.each(campaign.nodes.map((node) => [node.id, node] as const))(
    '%s spawns on a walkable tile of its zone',
    (id, node) => {
      const act = (node.act ?? 1) as 1 | 2 | 3 | 4;
      const doc = worlds[act];
      const zone = zoneOf(doc, nodePlacement(act, node, doc).zoneId);
      const tile = spawnTileForNode(doc, act, node);
      const blocked = walkable(doc);
      expect(Number.isInteger(tile.x) && Number.isInteger(tile.y), `${id} integer tile`).toBe(true);
      expect(
        tile.x >= zone.x && tile.x < zone.x + zone.w,
        `${id} x ${tile.x} inside [${zone.x}, ${zone.x + zone.w})`,
      ).toBe(true);
      expect(
        tile.y >= zone.y && tile.y < zone.y + zone.h,
        `${id} y ${tile.y} inside [${zone.y}, ${zone.y + zone.h})`,
      ).toBe(true);
      expect(blocked[tile.y * doc.w + tile.x], `${id} blocked`).toBe(0);
    },
  );

  it('lands on the town-side door for mission zones and the centre for the town', () => {
    const doc = worlds[2];
    const m12 = zoneOf(doc, 'm12');
    const door = m12.doors?.find((d) => d.to === 'town');
    expect(door).toBeDefined();
    expect(spawnTileForZone(doc, 'm12')).toEqual({ x: door!.x, y: door!.y });
    const town = zoneOf(doc, 'town');
    const center = spawnTileForZone(doc, 'town');
    expect(Math.abs(center.x - (town.x + Math.floor(town.w / 2)))).toBeLessThanOrEqual(1);
    expect(Math.abs(center.y - (town.y + Math.floor(town.h / 2)))).toBeLessThanOrEqual(1);
  });

  it('fails loudly for a node without a zone and for an unknown zone id', () => {
    expect(() => zoneIdForNode({ id: 'town-nowhere', kind: 'town' })).not.toThrow();
    expect(() => zoneIdForNode({ id: 'chapter-two', kind: 'mission' })).toThrow(/no stitched-world zone/);
    expect(() => zoneOf(worlds[3], 'm99')).toThrow(/has no zone "m99"/);
    expect(() => spawnTileForZone(worlds[4], 'm99')).toThrow(/has no zone/);
  });
});
