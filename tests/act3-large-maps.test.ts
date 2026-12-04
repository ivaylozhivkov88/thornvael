import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadDoc, type MapDoc, migrate, validate } from '../src/mapdoc';
import { createMission } from '../src/mission';
import { chunkSizeForMap, neededChunkCoords } from '../src/render/chunk-cache';
import { createHero } from '../src/sim/hero';
import { zoneOf } from '../src/world-zones';

// Act III no longer ships per-mission maps: every m24..m35 node is a zone of act3-world.
const ACT3_ZONES = ['m24', 'm25', 'm26', 'm27', 'm28', 'm29', 'm30', 'm31', 'm32', 'm33', 'm34', 'm35'] as const;

const raw = JSON.parse(
  readFileSync(resolve(__dirname, '..', 'src', 'worlds', 'act3-world.map.json'), 'utf8'),
) as MapDoc;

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

describe('Act III zones on the stitched act3-world map', () => {
  it('validates, loads, and streams the one act map in bounded chunks', () => {
    const doc = migrate(raw);
    expect(validate(doc)).toEqual([]);
    const loaded = loadDoc(raw);
    expect(loaded.map.w).toBe(doc.w);
    expect(loaded.map.h).toBe(doc.h);
    expect(doc.units.filter((u) => !u.dormant).length).toBeLessThanOrEqual(300);

    const acts = (doc.triggers ?? []).flatMap((t) => t.acts ?? []);
    expect(acts.some((a) => a.k === 'win')).toBe(true);
    expect(acts.some((a) => a.k === 'lose')).toBe(true);

    const chunk = chunkSizeForMap(doc.w, doc.h);
    expect(chunk).toBe(32);
    const ring = neededChunkCoords(doc.w, doc.h, { x0: 0, y0: 0, x1: 24, y1: 16 }, chunk, 24);
    expect(ring.length).toBeLessThanOrEqual(24);
    expect(ring.length).toBeGreaterThan(0);
  });

  it.each(ACT3_ZONES)('%s exists as a zone, keeps its units passable, and links back to town', (zoneId) => {
    const doc = migrate(raw);
    const zone = zoneOf(doc, zoneId);
    const loaded = loadDoc(raw);
    expect(zone.x + zone.w).toBeLessThanOrEqual(loaded.map.w);
    expect(zone.y + zone.h).toBeLessThanOrEqual(loaded.map.h);
    expect((zone.doors ?? []).length, `${zoneId} doors`).toBeGreaterThan(0);
    expect(reachesTown(doc.zones ?? [], zoneId), `${zoneId} reaches town`).toBe(true);

    const inZone = doc.units.filter(
      (u) => u.x >= zone.x && u.x < zone.x + zone.w && u.y >= zone.y && u.y < zone.y + zone.h,
    );
    expect(inZone.length, `${zoneId} units`).toBeGreaterThan(0);
    for (const u of inZone) {
      expect(loaded.map.blocked[u.y * loaded.map.w + u.x], `${zoneId} unit blocked at (${u.x},${u.y})`).toBe(0);
      if (u.team !== 0) expect(u.group, `${zoneId} unit group`).toBe(zone.group);
    }
  });

  it('steps the act map deterministically without touching a per-mission file', () => {
    const game = createMission(loadDoc(raw), 1);
    createHero(game.sim, 0, 0, false, 1);
    for (let t = 0; t < 5; t++) game.sim.step(game.ai.commands(game.sim));
    expect(game.sim.tick).toBe(5);
  });
});
