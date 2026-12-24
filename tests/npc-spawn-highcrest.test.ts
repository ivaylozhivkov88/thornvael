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
 * Highcrest (Act 4) NPC spawn — 24.12.2026.
 *
 * Scope: the 3 town + 10 field NPCs from `thornvael-npc-spawn-paket-deepseek.md` on `act4-world`.
 * Rules (Ivaylo, 24.12, Thornwick/Oakhaven precedent):
 * - legacy role record for the same person → upgrade by id in place (none matched here);
 * - POI tile occupied by someone else (legacy record or another NPC from this list) → the
 *   occupying NPC stays, the newcomer takes the nearest free walkable adjacent tile
 *   (search order N, E, S, W, then diagonals NE, SE, SW, NW);
 * - no legacy NPC is moved; no two NPCs share a tile; no routine/talk/change edits.
 *
 * BLOCKED: none (all 13 placed).
 */

const ROOT = resolve(__dirname, '..');
const readJson = <T>(p: string): T => JSON.parse(readFileSync(resolve(ROOT, p), 'utf8')) as T;

const world = readJson<MapDoc>('src/worlds/act4-world.map.json');
const loaded = loadDoc(world);
const map = loaded.map;
const npcs = world.towns?.[0]?.npcs ?? [];

type Spawned = {
  id: string;
  name: string;
  poi: string;
  home: [number, number];
  x: number;
  y: number;
  text: string;
  /** 'home' = on the home POI tile; 'adjacent' = direct free neighbour (occupant stays). */
  placement: 'home' | 'adjacent';
};

const SPAWNED: readonly Spawned[] = [
  // --- town (3) ---
  { id: 'npc-rowan-commander', name: 'Captain Rowan', poi: 'command-post', home: [32, 12], x: 32, y: 11, text: 'npc.rowan', placement: 'adjacent' },
  { id: 'npc-vok-forgemaster', name: 'Forgemaster Vok', poi: 'forge-floor', home: [16, 13], x: 16, y: 13, text: 'npc.vok', placement: 'home' },
  { id: 'npc-elias-penitent', name: 'Brother Elias the Scorched', poi: 'ash-shrine', home: [24, 15], x: 24, y: 15, text: 'npc.elias', placement: 'home' },
  // --- field (10) — placed in the hub by home POI, awaiting Ivaylo's hub-vs-missions decision ---
  { id: 'field-ash-scout', name: 'Ash-Scout Riven', poi: 'north-gate', home: [26, 6], x: 26, y: 5, text: 'npc.ash_scout', placement: 'adjacent' },
  { id: 'field-siege-sapper', name: 'Sapper Garr', poi: 'powder-yard', home: [10, 28], x: 10, y: 27, text: 'npc.siege_sapper', placement: 'adjacent' },
  { id: 'field-greystone-sentry', name: 'Watchman Varo', poi: 'south-gate', home: [26, 32], x: 26, y: 31, text: 'npc.greystone_sentry', placement: 'adjacent' },
  { id: 'field-threshold-penitent', name: 'Penitent Sola', poi: 'threshold-stair', home: [24, 20], x: 24, y: 20, text: 'npc.threshold_penitent', placement: 'home' },
  { id: 'field-foundry-stoker', name: 'Stoker Brann', poi: 'forge-floor', home: [16, 13], x: 17, y: 13, text: 'npc.foundry_stoker', placement: 'adjacent' },
  { id: 'field-ash-collector', name: 'Sweeper Dax', poi: 'glacis', home: [30, 30], x: 30, y: 30, text: 'npc.ash_collector', placement: 'home' },
  { id: 'field-disgraced-scribe', name: 'Scribe Malen', poi: 'archives', home: [22, 12], x: 22, y: 11, text: 'npc.disgraced_scribe', placement: 'adjacent' },
  { id: 'field-siege-deserter', name: 'Sergeant Thorne', poi: 'bastion-yard', home: [18, 28], x: 18, y: 27, text: 'npc.siege_deserter', placement: 'adjacent' },
  { id: 'field-cinder-apothecary', name: 'Sister Vesper', poi: 'ash-shrine', home: [24, 15], x: 24, y: 14, text: 'npc.cinder_apothecary', placement: 'adjacent' },
  { id: 'field-mad-prophet', name: 'Old Cinder-Tongue', poi: 'threshold-stair', home: [24, 20], x: 24, y: 19, text: 'npc.mad_prophet', placement: 'adjacent' },
] as const;

/** Deliberately left untouched legacy records in act4-world (12 without id + field-relic-smuggler with id). */
const KEPT_LEGACY = [
  { name: 'Marshal Vance', x: 32, y: 12, text: 'npc.vance' },
  { name: 'Harbor Marshal Veyra', x: 38, y: 12, text: 'npc.veyra' },
  { name: 'Weaponsmith Elda', x: 16, y: 12, text: 'npc.elda' },
  { name: 'Archivist Orla', x: 22, y: 12, text: 'npc.orla' },
  { name: 'North Gate Sentinel', x: 26, y: 6, text: 'npc.gate_n1' },
  { name: 'North Gate Halberdier', x: 30, y: 6, text: 'npc.gate_n2' },
  { name: 'South Gate Bombardier', x: 26, y: 32, text: 'npc.gate_s1' },
  { name: 'South Gate Lookout', x: 30, y: 32, text: 'npc.gate_s2' },
  { name: 'Ash-Cup Mess Steward', x: 10, y: 12, text: 'npc.mess' },
  { name: 'Siege Powder-Sergeant', x: 10, y: 28, text: 'npc.powder' },
  { name: 'Granite Bastion Quartermaster', x: 18, y: 28, text: 'npc.bastion' },
  { name: 'Caldera Cistern-Tender', x: 32, y: 28, text: 'npc.cistern' },
  { id: 'field-relic-smuggler', name: 'Vex the Ash-Runner', x: 38, y: 13, text: 'npc.relic_smuggler' },
] as const;

const BLOCKED: readonly string[] = [];

const highcrest = ROUTINE_TOWNS['town-ironcamp']!;

describe('Highcrest Act 4 NPC spawn (24.12.2026)', () => {
  it('keeps the 13 home POIs matching npc-routines.json in the Highcrest hub', () => {
    expect(SPAWNED).toHaveLength(13);
    for (const n of SPAWNED) {
      const poi = highcrest.pois[n.poi];
      expect(poi, `${n.id} home poi ${n.poi}`).toBeDefined();
      expect({ x: poi!.x, y: poi!.y }, `${n.id} home tile`).toEqual({ x: n.home[0], y: n.home[1] });
      const routine = routineForNpc(n.id);
      expect(routine, `${n.id} routine`).toBeDefined();
      expect(routine!.town).toBe('town-ironcamp');
      expect(routine!.home).toBe(n.poi);
    }
  });

  it('places each of the 13 ids exactly once in act4-world with its name, tile and map text', () => {
    for (const n of SPAWNED) {
      const hits = npcs.filter((x) => x.id === n.id);
      expect(hits, `${n.id} count`).toHaveLength(1);
      const entry = hits[0]!;
      expect(entry.name).toBe(n.name);
      expect({ x: entry.x, y: entry.y }).toEqual({ x: n.x, y: n.y });
      expect(entry.text).toBe(n.text);
      const text = world.text[entry.text] ?? '';
      expect(text.trim().length, `${n.id} map text ${entry.text}`).toBeGreaterThan(20);
      expect(text, `${n.id} map text starts with name`).toMatch(new RegExp(`^${n.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}: `));
    }
    // all ids are unique in the whole town NPC list
    const ids = npcs.map((n) => n.id).filter(Boolean);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('places all 13 on the home POI or a direct free neighbour (distance 1) whose POI is held by someone else', () => {
    for (const n of SPAWNED) {
      if (n.placement === 'home') {
        expect({ x: n.x, y: n.y }, `${n.id} on home POI`).toEqual({ x: n.home[0], y: n.home[1] });
      } else {
        const d = Math.abs(n.x - n.home[0]) + Math.abs(n.y - n.home[1]);
        expect(d, `${n.id} adjacent to home POI`).toBe(1);
        expect(Math.max(Math.abs(n.x - n.home[0]), Math.abs(n.y - n.home[1])), `${n.id} Chebyshev 1`).toBe(1);
        // the POI tile itself is held by a legacy record or an earlier NPC in this list, never empty
        const holder = npcs.find((x) => x.x === n.home[0] && x.y === n.home[1]);
        expect(holder, `${n.id} home POI holder`).toBeDefined();
        expect(holder!.id, `${n.id} POI holder is not self`).not.toBe(n.id);
      }
    }
  });

  it('puts all 13 ON walkable tiles with no other town NPC, hub NPC, unit or object on them', () => {
    const mission = createMission(loaded, 7);
    const towns = buildTowns(mission.sim, world.towns ?? []);
    const hub = towns[0]!.hubNpcs ?? [];
    for (const n of SPAWNED) {
      expect(isBlockedAt(map, n.x, n.y), `${n.id} walkable at ${n.x},${n.y}`).toBe(false);
      const sameTile = npcs.filter((x) => x.x === n.x && x.y === n.y);
      expect(sameTile, `${n.id} sole town NPC on tile`).toHaveLength(1);
      expect(sameTile[0]!.id).toBe(n.id);
      expect(hub.some((h) => h.x === n.x && h.y === n.y), `${n.id} no hub NPC`).toBe(false);
      expect((world.units ?? []).some((u) => u.x === n.x && u.y === n.y), `${n.id} no unit`).toBe(false);
      expect((world.objects ?? []).some((o) => o.x === n.x && o.y === n.y), `${n.id} no object`).toBe(false);
    }
  });

  it('never stacks two town NPCs on one tile in act4-world', () => {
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

  it('leaves the 13 legacy records exactly as they were (no same-person upgrades needed)', () => {
    for (const l of KEPT_LEGACY) {
      const hits = npcs.filter((x) => x.name === l.name && x.x === l.x && x.y === l.y && x.text === l.text);
      expect(hits, `legacy ${l.name} at ${l.x},${l.y}`).toHaveLength(1);
      expect(hits[0]!.id, `legacy ${l.name} keeps its id`).toBe('id' in l ? l.id : undefined);
      expect(world.text[l.text]?.length ?? 0, `legacy text ${l.text}`).toBeGreaterThan(10);
    }
    // 13 untouched legacy + 13 new = 26 records total
    expect(npcs).toHaveLength(26);
    expect(npcs.filter((n) => !n.id)).toHaveLength(12);
    // legacy people are not duplicated by any spawned record
    for (const l of KEPT_LEGACY) {
      expect(npcs.filter((n) => n.name === l.name), `no duplicate ${l.name}`).toHaveLength(1);
    }
  });

  it('resolves all 13 as routine town NPCs that stay walkable through a full day', () => {
    setTownNpcRoutineContext({}, null);
    const mission = createMission(loaded, 7);
    const towns = buildTowns(mission.sim, world.towns ?? []);
    const town = towns[0]!;
    const folk = buildTownFolkEntries(town);
    const cache = new TownNpcRoutineCache();
    const plans = cache.getTownPlans(`0:${town.def.name}`, folk.map((f) => f.descriptor), map);
    const morningSec = (3 * DAY_TICKS) / 24 / 25; // 09:00
    const daySec = DAY_TICKS / 25; // 1200 s per full day
    for (const n of SPAWNED) {
      const matches = folk.filter((f) => f.descriptor.id === n.id);
      expect(matches, `${n.id} folk entries`).toHaveLength(1);
      expect(matches[0]!.descriptor.x, `${n.id} record tile x`).toBe(n.x);
      expect(matches[0]!.descriptor.y, `${n.id} record tile y`).toBe(n.y);
      const idx = folk.findIndex((f) => f.descriptor.id === n.id);
      const plan = plans[idx]!;
      expect(plan.def?.id).toBe(n.id);
      const m = evaluateTownNpcRoutine(plan, morningSec);
      expect(m.routine, `${n.id} routine`).toBe(true);
      expect(m.phase, `${n.id} phase`).toBe('morning');
      const morningPoi = highcrest.pois[plan.def!.phases.morning.poi]!;
      expect(Math.floor(m.x), `${n.id} morning x at scheduled POI`).toBe(morningPoi.x);
      expect(Math.floor(m.y), `${n.id} morning y at scheduled POI`).toBe(morningPoi.y);
      for (let t = 0; t < daySec; t += 2) {
        const s = evaluateTownNpcRoutine(plan, t);
        expect(isBlockedAt(map, Math.floor(s.x), Math.floor(s.y)), `${n.id}@${t}`).toBe(false);
      }
    }
  });

  it('has no BLOCKED ids in act4-world', () => {
    for (const id of BLOCKED) {
      expect(npcs.some((n) => n.id === id), `${id} must be absent`).toBe(false);
    }
    expect(BLOCKED).toHaveLength(0);
  });
});
