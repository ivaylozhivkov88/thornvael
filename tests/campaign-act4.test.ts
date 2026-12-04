import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { loadDoc, type MapDoc, migrate, validate } from '../src/mapdoc';
import { createMission, type MissionGame } from '../src/mission';
import { Kind } from '../src/sim/combat';
import { createHero } from '../src/sim/hero';
import { spawnTileForZone, zoneOf } from '../src/world-zones';

const ACT4_ZONES = ['m36', 'm37', 'm38', 'm39', 'm40', 'm41', 'm42', 'm43', 'm44', 'm45', 'm46'];

/** Zones are chained door-to-door; a zone reaches town when following doors leads there. */
function reachesTown(zones: NonNullable<MapDoc['zones']>, startId: string): boolean {
  const byId = new Map(zones.map((z) => [z.id, z] as const));
  const seen = new Set([startId]);
  const queue = [startId];
  for (let i = 0; i < queue.length; i++) {
    for (const door of byId.get(queue[i])?.doors ?? []) {
      if (door.to === 'town') return true;
      if (byId.has(door.to) && !seen.has(door.to)) {
        seen.add(door.to);
        queue.push(door.to);
      }
    }
  }
  return false;
}

const rawWorld = JSON.parse(
  readFileSync(new URL('../src/worlds/act4-world.map.json', import.meta.url), 'utf8'),
) as MapDoc;

function start(seed = 1): MissionGame {
  const g = createMission(loadDoc(rawWorld), seed);
  createHero(g.sim, 0, 0, false, 1);
  return g;
}

function run(g: MissionGame, ticks: number): void {
  for (let t = 0; t < ticks; t++) g.sim.step([...g.ai.commands(g.sim)]);
}

// Act IV ships on the single stitched act4-world map; per-mission files are gone.
describe('Campaign Act IV on act4-world (m36–m46)', () => {
  it('validates the act map, its zones, text keys, unit limits, and >=18 dormant carryover slots', () => {
    const doc = migrate(rawWorld);
    expect(validate(doc)).toEqual([]);
    expect(doc.version).toBe(2);
    expect(doc.units.length).toBeLessThanOrEqual(768);
    expect(doc.units.filter((u) => !u.dormant).length).toBeLessThanOrEqual(300);
    expect(doc.units[0].kind).toBe(Kind.Hero);
    expect(doc.units[0].team).toBe(0);
    for (const zoneId of ACT4_ZONES) expect(() => zoneOf(doc, zoneId), zoneId).not.toThrow();

    expect(doc.text.title).toBeTruthy();
    expect(doc.text.body).toBeTruthy();
    expect(doc.text['obj.0']).toBeTruthy();
    expect(doc.text.win).toBeTruthy();
    expect(doc.text['fail.1']).toBeTruthy();

    const g = start();
    const dormant = [...Array(g.sim.count).keys()].filter(
      (u) => u !== 0 && g.sim.team[u] === 0 && g.sim.hidden[u],
    ).length;
    expect(dormant).toBeGreaterThanOrEqual(18);
  });

  it('produces a deterministic sim.hash() and loses on hero death', () => {
    const a = start(11);
    const b = start(11);
    run(a, 60);
    run(b, 60);
    expect(a.sim.hash()).toBe(b.sim.hash());

    const d = start(11);
    for (let i = 0; i < d.sim.count; i++) d.sim.cb.hp[i] = 0;
    d.sim.cb.recount(d.sim.team);
    run(d, 10);
    expect(d.sim.script!.st.status).toBe(2);
    expect(d.sim.script!.st.cause).toBe(1);
  });

  it('keeps a town zone and its Highcrest hub reachable from every mission zone', () => {
    const doc = migrate(rawWorld);
    const towns = (doc.zones ?? []).filter((z) => z.group === 0);
    expect(towns.map((z) => z.id)).toEqual(['town']);
    expect((doc.towns ?? []).length).toBeGreaterThan(0);
    for (const zoneId of ACT4_ZONES) {
      const _zone = zoneOf(doc, zoneId);
      expect(reachesTown(doc.zones ?? [], zoneId), `${zoneId} reaches town`).toBe(true);
    }
  });

  it.each(ACT4_ZONES)('%s starts dormant and its pack wakes when the hero enters', (zoneId) => {
    const g = start();
    const doc = g.loaded.doc;
    const zone = zoneOf(doc, zoneId);
    const group = g.loaded.def.groups[zone.group];
    expect(group?.length, `${zoneId} group ${zone.group}`).toBeGreaterThan(0);
    expect(
      group.every((u) => g.sim.hidden[u]),
      `${zoneId} starts dormant`,
    ).toBe(true);

    const tile = spawnTileForZone(doc, zoneId);
    g.sim.place(0, tile.x, tile.y);
    run(g, 10);
    expect(
      group.every((u) => !g.sim.hidden[u]),
      `${zoneId} wakes`,
    ).toBe(true);
    expect(g.sim.script!.st.status).toBe(0);
  });
});
