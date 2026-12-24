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
 * Oakhaven (Act 3) NPC spawn — 24.12.2026.
 *
 * Scope: the 15 town + 5 field NPCs from `thornvael-npc-spawn-paket-deepseek.md` on `act3-world`.
 * Rules (Ivaylo, 24.12, Thornwick precedent):
 * - legacy role record for the same person → upgrade by id in place (x,y,text unchanged);
 * - POI tile occupied by someone else (legacy record or another NPC from this list) → the
 *   occupying NPC stays, the newcomer takes the nearest free walkable adjacent tile
 *   (search order N, E, S, W, then diagonals NE, SE, SW, NW);
 * - no legacy NPC is moved; no two NPCs share a tile; no routine/talk/change edits.
 *
 * BLOCKED: none (all 20 placed).
 */

const ROOT = resolve(__dirname, '..');
const readJson = <T>(p: string): T => JSON.parse(readFileSync(resolve(ROOT, p), 'utf8')) as T;

const world = readJson<MapDoc>('src/worlds/act3-world.map.json');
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
  /** 'home' = on the home POI tile; 'adjacent' = free neighbour; 'legacy' = upgraded legacy record on its old tile. */
  placement: 'home' | 'adjacent' | 'legacy';
};

const SPAWNED: readonly Spawned[] = [
  // --- town (15) ---
  { id: 'npc-sera-healer', name: 'Chief Healer Sera', poi: 'infirmary', home: [38, 14], x: 38, y: 14, text: 'npc.sera', placement: 'legacy' },
  { id: 'npc-kors-shipwright', name: 'Iron-Wright Kors', poi: 'drydock', home: [32, 27], x: 32, y: 26, text: 'npc.kors', placement: 'adjacent' },
  { id: 'npc-lyra-warden', name: 'Gate Warden Lyra', poi: 'bastion-keep', home: [32, 13], x: 32, y: 12, text: 'npc.lyra', placement: 'adjacent' },
  { id: 'npc-pip-mudlark', name: 'Mudlark Pip', poi: 'pier-east', home: [35, 35], x: 35, y: 34, text: 'npc.pip', placement: 'adjacent' },
  { id: 'npc-wellwright-maren', name: 'Wellwright Maren', poi: 'cistern-head', home: [26, 16], x: 26, y: 16, text: 'npc.wellwright', placement: 'home' },
  { id: 'npc-corin-scout', name: 'Scout Corin', poi: 'cliff-perch', home: [32, 28], x: 33, y: 28, text: 'npc.corin', placement: 'adjacent' },
  { id: 'npc-venn-pilot', name: 'Pilot Venn', poi: 'harbor-steps', home: [26, 33], x: 26, y: 33, text: 'npc.venn', placement: 'home' },
  { id: 'npc-odo-shipwright', name: 'Shipwright Odo', poi: 'drydock', home: [32, 27], x: 33, y: 27, text: 'npc.odo', placement: 'adjacent' },
  { id: 'npc-orin-artificer', name: 'Artificer Orin', poi: 'cistern-head', home: [26, 16], x: 26, y: 15, text: 'npc.orin', placement: 'adjacent' },
  { id: 'npc-tobb-sapper', name: 'Sapper Tobb', poi: 'tide-line', home: [30, 30], x: 30, y: 30, text: 'npc.tobb', placement: 'home' },
  { id: 'npc-mara-captain', name: 'Captain Mara', poi: 'seawall', home: [14, 30], x: 15, y: 30, text: 'npc.mara', placement: 'adjacent' },
  { id: 'npc-rolf-gunner', name: 'Gunner Rolf', poi: 'armory', home: [16, 13], x: 16, y: 12, text: 'npc.rolf', placement: 'adjacent' },
  { id: 'npc-aldric-bailiff', name: 'Bailiff Aldric', poi: 'ward-hall', home: [22, 13], x: 32, y: 13, text: 'npc.aldric', placement: 'legacy' },
  { id: 'npc-elowen-scholar', name: 'Ward-Scholar Elowen', poi: 'ward-hall', home: [22, 13], x: 22, y: 13, text: 'npc.elowen', placement: 'legacy' },
  { id: 'npc-toren-master', name: 'Master-at-Arms Toren', poi: 'drill-yard', home: [18, 27], x: 18, y: 27, text: 'npc.toren', placement: 'legacy' },
  // --- field (5) — placed in the hub by home POI, awaiting Ivaylo's hub-vs-missions decision ---
  { id: 'field-salt-corporal', name: 'Corporal Brenn', poi: 'seawall', home: [14, 30], x: 13, y: 30, text: 'npc.salt_corporal', placement: 'adjacent' },
  { id: 'field-harbor-pilot', name: 'Pilot Maren', poi: 'lighthouse', home: [38, 15], x: 39, y: 15, text: 'npc.harbor_pilot', placement: 'adjacent' },
  { id: 'field-oakhaven-surgeon', name: 'Apothecary Linn', poi: 'infirmary', home: [38, 14], x: 38, y: 13, text: 'npc.oakhaven_surgeon', placement: 'adjacent' },
  { id: 'field-riverlock-keeper', name: 'Lock-Keeper Orin', poi: 'tide-line', home: [30, 30], x: 30, y: 29, text: 'npc.riverlock', placement: 'adjacent' },
  { id: 'field-harbor-firewarden', name: 'Fire-Warden Cole', poi: 'seawall', home: [14, 30], x: 15, y: 29, text: 'npc.harbor_firewarden', placement: 'adjacent' },
] as const;

/** Deliberately left untouched legacy records in act3-world. */
const KEPT_LEGACY = [
  { name: 'Armorer Brecht', x: 16, y: 13, text: 'npc.brecht' },
  { name: 'Quartermistress Ysolde', x: 10, y: 13, text: 'npc.ysolde' },
  { name: 'North Gate Halberdier', x: 26, y: 6, text: 'npc.gate_n1' },
  { name: 'North Gate Arbalest', x: 30, y: 6, text: 'npc.gate_n2' },
  { name: 'West Pier Watchman', x: 19, y: 36, text: 'npc.pier_w' },
  { name: 'East Pier Bosun', x: 35, y: 36, text: 'npc.pier_e' },
  { name: 'Seawall Lantern-Keeper', x: 14, y: 31, text: 'npc.lantern' },
  { name: 'Ironwood Shipwright', x: 32, y: 27, text: 'npc.shipwright' },
  { id: 'field-wreck-diver', name: 'Diver Sal', x: 19, y: 35, text: 'npc.wreck_diver' },
  { id: 'field-salt-raker', name: 'Raker Orin', x: 35, y: 35, text: 'npc.salt_raker' },
  { id: 'field-escaped-oarsman', name: 'Kaelo the Free', x: 14, y: 30, text: 'npc.escaped_oarsman' },
  { id: 'field-cliff-falconer', name: 'Warden Mirella', x: 32, y: 28, text: 'npc.cliff_falconer' },
  { id: 'field-net-mender', name: 'Old Barto', x: 22, y: 14, text: 'npc.net_mender' },
  { id: 'field-lighthouse-keeper', name: 'Keeper Torin', x: 38, y: 15, text: 'npc.lighthouse_keeper' },
] as const;

const UPGRADED_TEXT: Record<string, string> = {
  'npc-aldric-bailiff': 'npc.aldric',
  'npc-elowen-scholar': 'npc.elowen',
  'npc-toren-master': 'npc.toren',
  'npc-sera-healer': 'npc.sera',
};

const BLOCKED: readonly string[] = [];

const oakhaven = ROUTINE_TOWNS['town-oakhaven']!;

describe('Oakhaven Act 3 NPC spawn (24.12.2026)', () => {
  it('keeps the 20 home POIs matching npc-routines.json in the Oakhaven hub', () => {
    expect(SPAWNED).toHaveLength(20);
    for (const n of SPAWNED) {
      const poi = oakhaven.pois[n.poi];
      expect(poi, `${n.id} home poi ${n.poi}`).toBeDefined();
      expect({ x: poi!.x, y: poi!.y }, `${n.id} home tile`).toEqual({ x: n.home[0], y: n.home[1] });
      const routine = routineForNpc(n.id);
      expect(routine, `${n.id} routine`).toBeDefined();
      expect(routine!.town).toBe('town-oakhaven');
      expect(routine!.home).toBe(n.poi);
    }
  });

  it('places each of the 20 ids exactly once in act3-world with its name, tile and map text', () => {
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

  it('upgrades the 4 same-person legacy records by id in place without moving them', () => {
    for (const n of SPAWNED.filter((s) => s.placement === 'legacy')) {
      const atTile = npcs.filter((x) => x.x === n.x && x.y === n.y);
      expect(atTile, `${n.id} tile ${n.x},${n.y}`).toHaveLength(1);
      expect(atTile[0]!.id).toBe(n.id);
      expect(atTile[0]!.name).toBe(n.name);
      expect(atTile[0]!.text).toBe(UPGRADED_TEXT[n.id]);
      // no id-less legacy duplicate with the same name remains
      expect(npcs.filter((x) => x.name === n.name && !x.id), `${n.name} legacy duplicate`).toHaveLength(0);
      expect(npcs.filter((x) => x.name === n.name), `${n.name} records`).toHaveLength(1);
      // upgraded text key was not renamed/replaced
      const text = world.text[UPGRADED_TEXT[n.id]!] ?? '';
      expect(text, `${n.id} existing map text`).toContain(n.name);
    }
    // Elowen stays on the ward-hall POI; Sera on the infirmary POI; Toren on the drill-yard POI
    expect([npcs.find((x) => x.id === 'npc-elowen-scholar')!.x, npcs.find((x) => x.id === 'npc-elowen-scholar')!.y]).toEqual([22, 13]);
    expect([npcs.find((x) => x.id === 'npc-sera-healer')!.x, npcs.find((x) => x.id === 'npc-sera-healer')!.y]).toEqual([38, 14]);
    expect([npcs.find((x) => x.id === 'npc-toren-master')!.x, npcs.find((x) => x.id === 'npc-toren-master')!.y]).toEqual([18, 27]);
    // Aldric's legacy record was at (32,13) (bastion-keep tile), not at his data home POI (ward-hall 22,13):
    // upgraded in place, not moved. Elowen (upgraded) occupies the ward-hall POI tile.
    expect([npcs.find((x) => x.id === 'npc-aldric-bailiff')!.x, npcs.find((x) => x.id === 'npc-aldric-bailiff')!.y]).toEqual([32, 13]);
    expect(world.text['npc.aldric']).toContain('Bailiff Aldric');
  });

  it('places the remaining 16 on the home POI or a direct free neighbour (distance 1)', () => {
    for (const n of SPAWNED.filter((s) => s.placement !== 'legacy')) {
      const d = Math.abs(n.x - n.home[0]) + Math.abs(n.y - n.home[1]);
      if (n.placement === 'home') {
        expect({ x: n.x, y: n.y }, `${n.id} on home POI`).toEqual({ x: n.home[0], y: n.home[1] });
      } else {
        expect(d, `${n.id} adjacent to home POI`).toBeGreaterThanOrEqual(1);
        expect(d, `${n.id} adjacent to home POI`).toBeLessThanOrEqual(2);
        expect(Math.max(Math.abs(n.x - n.home[0]), Math.abs(n.y - n.home[1])), `${n.id} Chebyshev 1`).toBe(1);
        // the POI tile itself is held by a legacy record in these cases, never empty
        const holder = npcs.find((x) => x.x === n.home[0] && x.y === n.home[1]);
        expect(holder, `${n.id} home POI holder`).toBeDefined();
        expect(holder!.id, `${n.id} POI holder is not self`).not.toBe(n.id);
      }
    }
  });

  it('puts all 20 ON walkable tiles with no other town NPC, hub NPC, unit or object on them', () => {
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

  it('never stacks two town NPCs on one tile in act3-world', () => {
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

  it('leaves the 14 untouched legacy records exactly as they were', () => {
    for (const l of KEPT_LEGACY) {
      const hits = npcs.filter((x) => x.name === l.name && x.x === l.x && x.y === l.y && x.text === l.text);
      expect(hits, `legacy ${l.name} at ${l.x},${l.y}`).toHaveLength(1);
      expect(hits[0]!.id, `legacy ${l.name} keeps its id`).toBe('id' in l ? l.id : undefined);
      expect(world.text[l.text]?.length ?? 0, `legacy text ${l.text}`).toBeGreaterThan(10);
    }
    // 14 untouched legacy + 4 upgraded legacy + 16 new = 34 records total
    expect(npcs).toHaveLength(34);
    expect(npcs.filter((n) => !n.id)).toHaveLength(8);
  });

  it('resolves all 20 as routine town NPCs that stay walkable through a full day', () => {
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
      const morningPoi = oakhaven.pois[plan.def!.phases.morning.poi]!;
      expect(Math.floor(m.x), `${n.id} morning x at scheduled POI`).toBe(morningPoi.x);
      expect(Math.floor(m.y), `${n.id} morning y at scheduled POI`).toBe(morningPoi.y);
      for (let t = 0; t < daySec; t += 2) {
        const s = evaluateTownNpcRoutine(plan, t);
        expect(isBlockedAt(map, Math.floor(s.x), Math.floor(s.y)), `${n.id}@${t}`).toBe(false);
      }
    }
  });

  it('has no BLOCKED ids in act3-world', () => {
    for (const id of BLOCKED) {
      expect(npcs.some((n) => n.id === id), `${id} must be absent`).toBe(false);
    }
    expect(BLOCKED).toHaveLength(0);
  });
});
