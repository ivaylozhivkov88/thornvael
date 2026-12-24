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
 * Thornwick (Act 1) blocked NPC spawn guard — 24.12.2026.
 *
 * Scope: 4 Thornwick content NPCs whose home POI exists in npc-routines.json.
 * - npc-dunstan-innkeeper: spawned by id in act1-world at the tavern home POI (10,11).
 * - npc-marlow-reeve (12,13), npc-edda-miller (26,13), npc-vaelen-arcanist (22,14):
 *   BLOCKED — the home POI tile is already occupied by an existing legacy role record in
 *   towns[0].npcs (see docs/NPC-SPAWN-THORNWICK.md). They are not spawned on an invented tile.
 */

const ROOT = resolve(__dirname, '..');
const readJson = <T>(p: string): T => JSON.parse(readFileSync(resolve(ROOT, p), 'utf8')) as T;

const world = readJson<MapDoc>('src/worlds/act1-world.map.json');
const loaded = loadDoc(world);
const map = loaded.map;
const npcs = world.towns?.[0]?.npcs ?? [];

const SPAWNED = {
  id: 'npc-dunstan-innkeeper',
  name: 'Dunstan',
  poi: 'tavern',
  x: 10,
  y: 11,
} as const;

const BLOCKED = [
  { id: 'npc-marlow-reeve', name: 'Reeve Marlow', poi: 'reeve-hall', x: 12, y: 13, occupant: 'Reeve Marlow', occupantText: 'npc.reeve' },
  { id: 'npc-edda-miller', name: 'Edda the Miller', poi: 'mill', x: 26, y: 13, occupant: 'Edda the Miller', occupantText: 'npc.miller' },
  { id: 'npc-vaelen-arcanist', name: 'High Arcanist Vaelen', poi: 'academy', x: 22, y: 14, occupant: 'Academy Scribe', occupantText: 'npc.scribe' },
] as const;

const thornwick = ROUTINE_TOWNS['town-thornwick']!;

describe('Thornwick Act 1 NPC spawn (24.12.2026)', () => {
  it('keeps the 4 home POIs matching npc-routines.json in the Thornwick hub', () => {
    for (const n of [SPAWNED, ...BLOCKED]) {
      const poi = thornwick.pois[n.poi];
      expect(poi, `${n.id} home poi ${n.poi}`).toBeDefined();
      expect({ x: poi!.x, y: poi!.y }, `${n.id} home tile`).toEqual({ x: n.x, y: n.y });
      const routine = routineForNpc(n.id);
      expect(routine, `${n.id} routine`).toBeDefined();
      expect(routine!.town).toBe('town-thornwick');
      expect(routine!.home).toBe(n.poi);
    }
  });

  it('spawns npc-dunstan-innkeeper exactly once in act1-world at the tavern home POI', () => {
    const hits = npcs.filter((n) => n.id === SPAWNED.id);
    expect(hits).toHaveLength(1);
    const entry = hits[0]!;
    expect(entry.name).toBe(SPAWNED.name);
    expect({ x: entry.x, y: entry.y }).toEqual({ x: SPAWNED.x, y: SPAWNED.y });
    expect(world.text[entry.text]?.trim().length ?? 0).toBeGreaterThan(0);
    expect(world.text[entry.text]).toContain(SPAWNED.name);
  });

  it('places Dunstan on a walkable tile with no other town NPC, hub NPC or unit on it', () => {
    expect(isBlockedAt(map, SPAWNED.x, SPAWNED.y)).toBe(false);
    const sameTile = npcs.filter((n) => n.x === SPAWNED.x && n.y === SPAWNED.y);
    expect(sameTile).toHaveLength(1);
    expect(sameTile[0]!.id).toBe(SPAWNED.id);
    const mission = createMission(loaded, 7);
    const towns = buildTowns(mission.sim, world.towns ?? []);
    const hub = towns[0]!.hubNpcs ?? [];
    expect(hub.some((n) => n.x === SPAWNED.x && n.y === SPAWNED.y)).toBe(false);
    expect((world.units ?? []).some((u) => u.x === SPAWNED.x && u.y === SPAWNED.y)).toBe(false);
    expect((world.objects ?? []).some((o) => o.x === SPAWNED.x && o.y === SPAWNED.y)).toBe(false);
  });

  it('resolves Dunstan as a routine town NPC that stays walkable through a full day', () => {
    setTownNpcRoutineContext({}, null);
    const mission = createMission(loaded, 7);
    const towns = buildTowns(mission.sim, world.towns ?? []);
    const town = towns[0]!;
    const folk = buildTownFolkEntries(town);
    const idx = folk.findIndex((f) => f.descriptor.id === SPAWNED.id);
    expect(idx).toBeGreaterThanOrEqual(0);
    expect(folk.filter((f) => f.descriptor.id === SPAWNED.id)).toHaveLength(1);
    const cache = new TownNpcRoutineCache();
    const plans = cache.getTownPlans(`0:${town.def.name}`, folk.map((f) => f.descriptor), map);
    const plan = plans[idx]!;
    expect(plan.def?.id).toBe(SPAWNED.id);
    const morningSec = (3 * DAY_TICKS) / 24 / 25; // 09:00
    const m = evaluateTownNpcRoutine(plan, morningSec);
    expect(m.routine).toBe(true);
    expect(m.phase).toBe('morning');
    expect(Math.floor(m.x)).toBe(SPAWNED.x);
    expect(Math.floor(m.y)).toBe(SPAWNED.y);
    for (let t = 0; t <= 360; t += 15) {
      const s = evaluateTownNpcRoutine(plan, t);
      expect(isBlockedAt(map, Math.floor(s.x), Math.floor(s.y)), `${SPAWNED.id}@${t}`).toBe(false);
    }
  });

  it('keeps the 3 occupied home POIs unscattered by a duplicate id spawn (BLOCKED, legacy occupant intact)', () => {
    for (const b of BLOCKED) {
      expect(npcs.some((n) => n.id === b.id), `${b.id} must not be spawned over an occupied tile`).toBe(false);
      const atTile = npcs.filter((n) => n.x === b.x && n.y === b.y);
      expect(atTile, `${b.id} tile ${b.x},${b.y} occupant`).toHaveLength(1);
      expect(atTile[0]!.id).toBeUndefined();
      expect(atTile[0]!.name).toBe(b.occupant);
      expect(atTile[0]!.text).toBe(b.occupantText);
      expect(isBlockedAt(map, b.x, b.y), `${b.x},${b.y} walkable`).toBe(false);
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
