import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { isBlockedAt } from '../src/map';
import { loadDoc, type MapDoc } from '../src/mapdoc';
import { createMission } from '../src/mission';
import { buildTowns } from '../src/sim/town';
import { DAY_TICKS } from '../src/sim/daynight';
import { ROUTINE_TOWNS, routineForNpc } from '../src/data/npc-routines';
import {
  buildTownFolkEntries,
  evaluateTownNpcRoutine,
  setTownNpcRoutineContext,
  TownNpcRoutineCache,
} from '../src/render/town-npc-motion';

/**
 * Thornwick (Act 1) NPC spawn — 24.12.2026 (decision by Ivaylo: upgrade legacy records by id).
 *
 * Scope: the 4 Thornwick content NPCs whose home POI exists in npc-routines.json.
 * - npc-dunstan-innkeeper: spawned by id at the tavern home POI (10,11).
 * - npc-marlow-reeve: legacy record upgraded by id on the same tile (12,13); nobody moved.
 * - npc-edda-miller: legacy record upgraded by id on the same tile (26,13); nobody moved.
 * - npc-vaelen-arcanist: Academy Scribe stays on (22,14); Vaelen stands on the free adjacent
 *   tile (23,14) with his own map text `npc.vaelen` and his routine from npc-routines.json.
 */

const ROOT = resolve(__dirname, '..');
const readJson = <T>(p: string): T => JSON.parse(readFileSync(resolve(ROOT, p), 'utf8')) as T;

const world = readJson<MapDoc>('src/worlds/act1-world.map.json');
const loaded = loadDoc(world);
const map = loaded.map;
const npcs = world.towns?.[0]?.npcs ?? [];

const SPAWNED = [
  { id: 'npc-dunstan-innkeeper', name: 'Dunstan', poi: 'tavern', home: [10, 11], x: 10, y: 11, text: 'npc.dunstan' },
  { id: 'npc-marlow-reeve', name: 'Reeve Marlow', poi: 'reeve-hall', home: [12, 13], x: 12, y: 13, text: 'npc.reeve' },
  { id: 'npc-edda-miller', name: 'Edda the Miller', poi: 'mill', home: [26, 13], x: 26, y: 13, text: 'npc.miller' },
  { id: 'npc-vaelen-arcanist', name: 'High Arcanist Vaelen', poi: 'academy', home: [22, 14], x: 23, y: 14, text: 'npc.vaelen' },
] as const;

/** Pre-existing legacy role record that was deliberately left in place. */
const KEPT_LEGACY = { name: 'Academy Scribe', x: 22, y: 14, text: 'npc.scribe' } as const;

const thornwick = ROUTINE_TOWNS['town-thornwick']!;

describe('Thornwick Act 1 NPC spawn (24.12.2026)', () => {
  it('keeps the 4 home POIs matching npc-routines.json in the Thornwick hub', () => {
    for (const n of SPAWNED) {
      const poi = thornwick.pois[n.poi];
      expect(poi, `${n.id} home poi ${n.poi}`).toBeDefined();
      expect({ x: poi!.x, y: poi!.y }, `${n.id} home tile`).toEqual({ x: n.home[0], y: n.home[1] });
      const routine = routineForNpc(n.id);
      expect(routine, `${n.id} routine`).toBeDefined();
      expect(routine!.town).toBe('town-thornwick');
      expect(routine!.home).toBe(n.poi);
    }
  });

  it('places each of the 4 ids exactly once in act1-world with its name and non-empty map text', () => {
    for (const n of SPAWNED) {
      const hits = npcs.filter((x) => x.id === n.id);
      expect(hits, `${n.id} count`).toHaveLength(1);
      const entry = hits[0]!;
      expect(entry.name).toBe(n.name);
      expect({ x: entry.x, y: entry.y }).toEqual({ x: n.x, y: n.y });
      expect(entry.text).toBe(n.text);
      const text = world.text[entry.text] ?? '';
      expect(text.trim().length, `${n.id} map text ${entry.text}`).toBeGreaterThan(20);
      if (entry.text === 'npc.dunstan' || entry.text === 'npc.vaelen') {
        expect(text, `${n.id} map text mentions name`).toContain(n.name);
      }
    }
  });

  it('upgraded Marlow (12,13) and Edda (26,13) in place without leaving legacy duplicates', () => {
    for (const [id, name, x, y] of [
      ['npc-marlow-reeve', 'Reeve Marlow', 12, 13],
      ['npc-edda-miller', 'Edda the Miller', 26, 13],
    ] as const) {
      const atTile = npcs.filter((n) => n.x === x && n.y === y);
      expect(atTile, `${id} tile ${x},${y}`).toHaveLength(1);
      expect(atTile[0]!.id).toBe(id);
      expect(atTile[0]!.name).toBe(name);
      const sameName = npcs.filter((n) => n.name === name);
      expect(sameName, `${name} records`).toHaveLength(1);
      expect(sameName[0]!.id, `${name} legacy record must not remain`).toBe(id);
    }
  });

  it('keeps the Academy Scribe locked on (22,14) and places Vaelen on the free adjacent tile (23,14)', () => {
    const scribeTile = npcs.filter((n) => n.x === 22 && n.y === 14);
    expect(scribeTile).toHaveLength(1);
    expect(scribeTile[0]!.name).toBe(KEPT_LEGACY.name);
    expect(scribeTile[0]!.text).toBe(KEPT_LEGACY.text);
    expect(scribeTile[0]!.id, 'Academy Scribe stays a legacy role record').toBeUndefined();
    expect(npcs.filter((n) => n.name === KEPT_LEGACY.name)).toHaveLength(1);

    const vaelen = npcs.find((n) => n.id === 'npc-vaelen-arcanist')!;
    expect({ x: vaelen.x, y: vaelen.y }).toEqual({ x: 23, y: 14 });
    const distanceToAcademy = Math.abs(vaelen.x - 22) + Math.abs(vaelen.y - 14);
    expect(distanceToAcademy, 'Vaelen stands on a direct neighbour of the academy POI').toBe(1);
    expect(isBlockedAt(map, vaelen.x, vaelen.y)).toBe(false);
  });

  it('puts all 4 ON walkable tiles with no other town NPC, hub NPC, unit or object on them', () => {
    const mission = createMission(loaded, 7);
    const towns = buildTowns(mission.sim, world.towns ?? []);
    const hub = towns[0]!.hubNpcs ?? [];
    for (const n of SPAWNED) {
      expect(isBlockedAt(map, n.x, n.y), `${n.id} walkable`).toBe(false);
      const sameTile = npcs.filter((x) => x.x === n.x && x.y === n.y);
      expect(sameTile, `${n.id} sole town NPC on tile`).toHaveLength(1);
      expect(sameTile[0]!.id).toBe(n.id);
      expect(hub.some((h) => h.x === n.x && h.y === n.y), `${n.id} no hub NPC`).toBe(false);
      expect((world.units ?? []).some((u) => u.x === n.x && u.y === n.y), `${n.id} no unit`).toBe(false);
      expect((world.objects ?? []).some((o) => o.x === n.x && o.y === n.y), `${n.id} no object`).toBe(false);
    }
  });

  it('resolves all 4 as routine town NPCs that stay walkable through a full day', () => {
    setTownNpcRoutineContext({}, null);
    const mission = createMission(loaded, 7);
    const towns = buildTowns(mission.sim, world.towns ?? []);
    const town = towns[0]!;
    const folk = buildTownFolkEntries(town);
    const cache = new TownNpcRoutineCache();
    const plans = cache.getTownPlans(`0:${town.def.name}`, folk.map((f) => f.descriptor), map);
    for (const n of SPAWNED) {
      const matches = folk.filter((f) => f.descriptor.id === n.id);
      expect(matches, `${n.id} folk entries`).toHaveLength(1);
      expect(matches[0]!.descriptor.x, `${n.id} record tile`).toBe(n.x);
      const idx = folk.findIndex((f) => f.descriptor.id === n.id);
      const plan = plans[idx]!;
      expect(plan.def?.id).toBe(n.id);
      const morningSec = (3 * DAY_TICKS) / 24 / 25; // 09:00
      const m = evaluateTownNpcRoutine(plan, morningSec);
      expect(m.routine, `${n.id} routine`).toBe(true);
      expect(m.phase, `${n.id} phase`).toBe('morning');
      const morningPoi = thornwick.pois[plan.def!.phases.morning.poi]!;
      expect(Math.floor(m.x), `${n.id} morning x at scheduled POI`).toBe(morningPoi.x);
      expect(Math.floor(m.y), `${n.id} morning y at scheduled POI`).toBe(morningPoi.y);
      for (let t = 0; t <= 360; t += 15) {
        const s = evaluateTownNpcRoutine(plan, t);
        expect(isBlockedAt(map, Math.floor(s.x), Math.floor(s.y)), `${n.id}@${t}`).toBe(false);
      }
    }
  });

  it('never stacks two town NPCs on one tile in act1-world', () => {
    const seen = new Map<string, string>();
    const clashes: string[] = [];
    for (const npc of npcs) {
      const key = `${npc.x},${npc.y}`;
      const other = seen.get(key);
      if (other) clashes.push(`${npc.name} shares ${key} with ${other}`);
      else seen.set(key, npc.name);
    }
    expect(clashes).toEqual([]);
  });
});
