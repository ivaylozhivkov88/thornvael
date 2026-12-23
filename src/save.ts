import type { CarryoverState } from './carryover';
import type { Campaign, CampaignProgress } from './campaign';
import { parseRecord, type CampaignRecord } from './flow';
import { MERC_CAP } from './party';
import { loadDoc, type MapDoc } from './mapdoc';
import { createMission, type MissionGame } from './mission-runtime';
import type { MonsterAiExtra } from './sim/bot';
import type { Snapshot } from './sim/sim';
import { hasDuplicateInstance, type ItemInstance } from './sim/items';
import { SLOT_COUNT } from './sim/item-types';
import itemRemapV7 from './data/save-item-remap-v7.json' with { type: 'json' };

/**
 * Save files. A save holds the whole map document, the seed, the sim snapshot, the monster AI state
 * and a little UI state, so it resumes exactly on any device and does not depend on the map files
 * the game ships with. The same envelope goes into IndexedDB (typed arrays as they are) and into an
 * exported file (JSON, typed arrays as base64). See docs/SAVE-FORMAT.md.
 *
 * Versions: 1 lacked teams/towns, 2 added both, 3 added carryover, 4 adds campaign snapshots, 5 adds procedural affix instances.
 * 6 adds stepped quest state, 7 adds reputation, 8 removes the gloves items and remaps item ids.
 */
export const SAVE_FORMAT = 'thornvael-save';
export const SAVE_VERSION = 8;
export const GAME_VERSION = '0.8.0';

export interface SaveUi {
  cam: [number, number, number]; // camera x, y (screen pixels at that zoom) and zoom
  groups: number[][];
  slots: number[];
  selected: number[];
}
export interface SaveState {
  doc: MapDoc;
  seed: number;
  snap: Snapshot;
  ai: [boolean, number][];
  aix?: MonsterAiExtra; // monster AI timers (resurrect cooldowns, raised minions, boss windups); absent in older saves
  ui: SaveUi;
  node?: string; // campaign node this save belongs to; Continue and ?load return to that node's flow
  carry?: CarryoverState; // legacy carryover; alone it cannot identify a campaign
  campaign?: CampaignRecord; // versioned (v: 1), independent snapshot of the campaign at capture time
  campaignDamaged?: boolean; // a campaign snapshot was present but failed validation at load and was dropped (Q5); the mission itself is intact
  steppedQuests?: unknown; // serialized SteppedQuestSaveV2 state
  clearedZones?: string[]; // P0 #2: persisted cleared world zone ids across save/load
  reputation?: number; // town/faction reputation score
  /** Persistent hero that owns this save (RDY8); absent on legacy untagged saves. */
  characterId?: string;
}
export interface SaveFile {
  format: typeof SAVE_FORMAT;
  saveVersion: number;
  gameVersion: string;
  createdAt: number;
  name: string;
  label: string; // mission, hero and time, for the slot list
  state: SaveState;
  /**
   * Integrity checksum over the whole envelope (see saveChecksum). Absent in saves written
   * before Q5; migrateSave accepts those, but a present-yet-wrong checksum means the stored
   * bytes changed after writing and the save is refused. Not cryptographic — it catches
   * corruption and silent tampering of values, which structural checks alone miss.
   */
  checksum?: string;
}

// ---- envelope checksum ----

/** Canonical JSON: sorted object keys, typed arrays as { $t, b } exactly like encodeSave. */
function stableText(v: unknown): string {
  if (ArrayBuffer.isView(v) && !(v instanceof DataView)) {
    const name = v.constructor.name as TypedName;
    return name in TYPED ? JSON.stringify({ $t: name, b: toB64(new Uint8Array(v.buffer, v.byteOffset, v.byteLength)) }) : 'null';
  }
  if (Array.isArray(v)) return `[${v.map(stableText).join(',')}]`;
  if (v && typeof v === 'object') {
    const parts: string[] = [];
    for (const k of Object.keys(v as Record<string, unknown>).sort()) {
      const val = (v as Record<string, unknown>)[k];
      if (val !== undefined) parts.push(`${JSON.stringify(k)}:${stableText(val)}`);
    }
    return `{${parts.join(',')}}`;
  }
  return JSON.stringify(v) ?? 'null';
}

/** FNV-1a over UTF-8 bytes, two independent 32-bit lanes concatenated as hex. Deterministic. */
export function saveChecksum(save: SaveFile): string {
  const { checksum: _ignored, ...envelope } = save;
  const bytes = new TextEncoder().encode(stableText(envelope));
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193 ^ 0x9e3779b9;
  for (const b of bytes) {
    h1 = Math.imul(h1 ^ b, 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ b, 0x85ebca6b) >>> 0;
  }
  return `${h1.toString(16).padStart(8, '0')}${h2.toString(16).padStart(8, '0')}`;
}

export function makeSave(name: string, label: string, state: SaveState, now = Date.now()): SaveFile {
  const save: SaveFile = { format: SAVE_FORMAT, saveVersion: SAVE_VERSION, gameVersion: GAME_VERSION, createdAt: now, name, label, state: { ...state, ...(state.campaign ? { campaign: campaignSnapshot(state.campaign) } : {}) } };
  save.checksum = saveChecksum(save);
  return save;
}

const strings = (a: unknown): a is string[] => Array.isArray(a) && a.every((x) => typeof x === 'string' && x.length > 0);
const integers = (a: unknown): a is number[] => Array.isArray(a) && a.every(Number.isSafeInteger);
const uint = (n: unknown): boolean => Number.isSafeInteger(n) && (n as number) >= 0;
function validProgress(p: CampaignProgress | undefined): boolean {
  return !!p && uint(p.difficulty) && p.difficulty <= 3 && strings(p.unlocked) && strings(p.completed)
    && typeof p.node === 'string' && p.unlocked.includes(p.node) && p.completed.every((id) => p.unlocked.includes(id)) && uint(p.townVisits)
    && (p.ngPlusTier === undefined || (uint(p.ngPlusTier) && p.ngPlusTier <= 2));
}

/** Validate at the file/storage boundary and detach every nested field from the live record. */
export function campaignSnapshot(raw: unknown): CampaignRecord {
  const r = parseRecord(raw);
  const bad = (): never => { throw new Error('This campaign snapshot is damaged or from an unsupported version.'); };
  if (!r || !validProgress(r.progress) || ![0, 1, 2, 3].includes(r.hero.cls) || typeof r.hero.female !== 'boolean') return bad();
  if (r.characterId !== undefined && (typeof r.characterId !== 'string' || !r.characterId.trim())) return bad();
  if (r.last !== null && (!r.last || typeof r.last.node !== 'string' || !r.progress.unlocked.includes(r.last.node)
    || typeof r.last.win !== 'boolean' || typeof r.last.text !== 'string' || ![r.last.up, r.last.size, r.last.gold].every(uint))) return bad();
  if (r.carry !== null) {
    const co = r.carry;
    const h = co?.hero;
    if (!co || !h || !validProgress(co.progress) || !uint(co.gold) || !uint(co.shopSeed)
      || !Array.isArray(co.mercs) || !co.mercs.every((m) => m && uint(m.kind) && uint(m.hpPct) && m.hpPct >= 1 && m.hpPct <= 100)
      || !uint(h.id) || ![0, 1, 2, 3].includes(h.cls) || typeof h.female !== 'boolean' || ![0, 1, 2, 3].includes(h.diff)
      || !integers(h.attr) || h.attr.length !== 4 || !integers(h.skill) || h.skill.length !== 3
      || !integers(h.use) || h.use.length !== 3 || !integers(h.eq) || h.eq.length !== SLOT_COUNT || !uint(h.known) || (h.knownHi !== undefined && !(Array.isArray(h.knownHi) && h.knownHi.length === 2 && h.knownHi.every(uint)))
      || !Array.isArray(h.inv) || !h.inv.every((s) => s && uint(s.item) && uint(s.n) && s.n > 0)
      || (h.hits !== undefined && (!integers(h.hits) || h.hits.length !== 4))
      || (co.slots !== undefined && !integers(co.slots)) || (co.upkeep !== undefined && !uint(co.upkeep))) return bad();
  }
  const out = structuredClone(r);
  // Heal old saves: the tavern keeps one mercenary, so extras are not carried into the next mission.
  if (out.carry && out.carry.mercs.length > MERC_CAP) out.carry.mercs = out.carry.mercs.slice(0, MERC_CAP);
  return out;
}

/** A legacy node/carryover is not proof of identity. Never consult the device's current record. */
export function campaignForSave(save: SaveFile, campaign: Campaign): CampaignRecord | null {
  if (!save.state.campaign) return null;
  const rec = campaignSnapshot(save.state.campaign);
  const ids = new Set(campaign.nodes.map((n) => n.id));
  const p = rec.progress;
  if (!save.state.node || !p.unlocked.includes(save.state.node) || [...p.unlocked, ...p.completed, p.node].some((id) => !ids.has(id))) {
    throw new Error('This save does not match its campaign.');
  }
  return rec;
}

// ---- file encoding ----

const TYPED = { Int8Array, Uint8Array, Int16Array, Uint16Array, Int32Array, Uint32Array, Float32Array } as const;
type TypedName = keyof typeof TYPED;

function toB64(bytes: Uint8Array): string {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
function fromB64(b64: string): Uint8Array {
  const s = atob(b64);
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}

/** JSON text of a save. Typed arrays become { $t: name, b: base64 }. The checksum is
 * (re)stamped on the encoded copy, so a file written from a loaded older save carries
 * one too; corruption after this point is caught by migrateSave. */
export function encodeSave(save: SaveFile): string {
  return JSON.stringify({ ...save, checksum: saveChecksum(save) }, (_k, v: unknown) => {
    if (ArrayBuffer.isView(v) && !(v instanceof DataView)) {
      const name = v.constructor.name as TypedName;
      if (name in TYPED) return { $t: name, b: toB64(new Uint8Array(v.buffer, v.byteOffset, v.byteLength)) };
    }
    return v;
  });
}

/** Parse an exported save, bring it up to the current version and check it. Throws a readable error. */
export function decodeSave(text: string): SaveFile {
  let raw: unknown;
  try {
    raw = JSON.parse(text, (k, v: unknown) => {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') return undefined;
      if (v && typeof v === 'object' && '$t' in v && 'b' in v) {
        const rec = v as { $t: unknown; b: unknown };
        if (typeof rec.$t !== 'string' || !Object.hasOwn(TYPED, rec.$t)) {
          throw new Error(`unknown array type ${String(rec.$t)}`);
        }
        if (typeof rec.b !== 'string') {
          throw new Error(`invalid array data for ${rec.$t}`);
        }
        const T = TYPED[rec.$t as TypedName];
        const bytes = fromB64(rec.b);
        return new T(bytes.buffer as ArrayBuffer, 0, bytes.byteLength / T.BYTES_PER_ELEMENT);
      }
      return v;
    });
  } catch (e) {
    throw new Error(`This file is not a save: ${(e as Error).message}`);
  }
  return migrateSave(raw);
}

/** v7 static item id -> v8 id (generated by tools/gen-item-remap.mjs); -1 means the item was removed. */
const ITEM_REMAP_V7: readonly number[] = itemRemapV7.byOldId;

/** Map a v7 item id to its v8 id. Special (>=500) and dynamic (>=1000) ids are unaffected by the shift. */
function remapItemIdV7(id: number): number {
  if (id < 0) return -1;
  if (id < ITEM_REMAP_V7.length) return ITEM_REMAP_V7[id];
  return id;
}

/** Drop removed gloves instances and rewrite the base id of every kept instance. Collects removed dynamic ids. */
function migrateInstancesV8(list: ItemInstance[] | undefined, removedDynamic: Set<number>): ItemInstance[] | undefined {
  if (!list) return list;
  const out: ItemInstance[] = [];
  for (const inst of list) {
    const baseId = remapItemIdV7(inst.baseId);
    if (baseId < 0) {
      removedDynamic.add(inst.id);
      continue;
    }
    out.push(baseId === inst.baseId ? inst : { ...inst, baseId });
  }
  return out;
}

interface MigratableHero {
  inv: { item: number; n: number }[];
  eq: number[];
}

/** Remap a hero's static item ids, drop the removed gloves slot, and let a glove reference leave its slot empty. */
function migrateHeroV8(h: MigratableHero | null | undefined, removedDynamic: Set<number>): void {
  if (!h) return;
  if (Array.isArray(h.eq)) {
    const eq = h.eq.map((id) => {
      if (removedDynamic.has(id)) return -1;
      const next = remapItemIdV7(id);
      return next < 0 ? -1 : next;
    });
    // Version 7 had eight slots with Gloves last (index 7); version 8 has seven, so drop it.
    h.eq = eq.slice(0, SLOT_COUNT);
    while (h.eq.length < SLOT_COUNT) h.eq.push(-1);
  }
  if (Array.isArray(h.inv)) h.inv = h.inv
    .filter((s) => !removedDynamic.has(s.item))
    .map((s) => ({ ...s, item: remapItemIdV7(s.item) }))
    .filter((s) => s.item >= 0);
}

/** Bring any known older save up to the current version. Throws on anything else. */
export function migrateSave(raw: unknown): SaveFile {
  const s = raw as SaveFile;
  if (!s || typeof s !== 'object' || s.format !== SAVE_FORMAT) throw new Error('This file is not a save.');
  if (!Number.isInteger(s.saveVersion) || s.saveVersion < 1) throw new Error('This save has no version.');
  if (s.saveVersion > SAVE_VERSION) throw new Error(`This save is from a newer version of the game (${s.gameVersion}). Update the game first.`);
  if (!s.state?.doc || !s.state.snap) throw new Error('This save is damaged.');
  if (s.state.characterId !== undefined && (typeof s.state.characterId !== 'string' || !s.state.characterId.trim())) {
    throw new Error('This save is damaged.');
  }
  // Integrity first, before any migration mutates the envelope. Saves written before the
  // checksum existed have none and are accepted; a wrong one means the bytes changed.
  if (s.checksum !== undefined && (typeof s.checksum !== 'string' || saveChecksum(s) !== s.checksum)) {
    throw new Error('This save is damaged (checksum mismatch).');
  }
  if (s.saveVersion < 2) {
    // Version 1 snapshots carry no teams (taken from the map) and no town state (towns start fresh).
    s.state.snap.team ??= Uint8Array.from(s.state.doc.units.map((u) => u.team));
    s.saveVersion = 2;
  }
  if (s.saveVersion < 3) s.saveVersion = 3; // version 3 only adds the optional `carry` field
  if (s.saveVersion < 4) {
    // Old formats never captured a campaign. Do not manufacture one from node/carry/current storage.
    delete s.state.campaign;
    s.saveVersion = 4;
  }
  if (s.saveVersion < 5) {
    // Version 5 adds procedural affix instances in snapshot and carryover.
    s.saveVersion = 5;
  }
  if (s.saveVersion < 6) {
    // Version 6 adds optional steppedQuests runtime state.
    s.saveVersion = 6;
  }
  if (s.saveVersion < 7) {
    // Version 7 adds optional reputation score.
    s.state.reputation ??= 0;
    s.saveVersion = 7;
  }
  if (s.saveVersion < 8) {
    // Version 8 removes the gloves items. Static item ids shift, so remap every stored id;
    // glove items (and instances based on them) are discarded without compensation.
    const removedDynamic = new Set<number>();
    s.state.snap.instances = migrateInstancesV8(s.state.snap.instances, removedDynamic);
    if (s.state.carry) {
      s.state.carry.items = migrateInstancesV8(s.state.carry.items, removedDynamic);
      migrateHeroV8(s.state.carry.hero, removedDynamic);
    }
    if (s.state.campaign?.carry) {
      s.state.campaign.carry.items = migrateInstancesV8(s.state.campaign.carry.items, removedDynamic);
      migrateHeroV8(s.state.campaign.carry.hero, removedDynamic);
    }
    migrateHeroV8(s.state.snap.hero, removedDynamic);
    s.saveVersion = 8;
  }
  if (hasDuplicateInstance(s.state.snap.instances ?? []) || hasDuplicateInstance(s.state.carry?.items ?? [])) throw new Error('This save has duplicated items.');
  if (s.state.campaign !== undefined) {
    // A damaged campaign snapshot must not sink an intact mission (audit risk 4): drop the
    // campaign and flag it — the loader then runs standalone with the legacy-campaign notice,
    // exactly like pre-v4 saves. Strict identity still applies at activation in campaignForSave.
    try {
      const rec = campaignSnapshot(s.state.campaign);
      if (!s.state.node || !rec.progress.unlocked.includes(s.state.node)) throw new Error('This save does not match its campaign.');
      if (hasDuplicateInstance(rec.carry?.items ?? [])) throw new Error('This save has duplicated items.');
      s.state.campaign = rec;
    } catch {
      delete s.state.campaign;
      s.state.campaignDamaged = true;
    }
  }
  // Re-stamp for the migrated shape, so verifying an already-migrated envelope (a second
  // migrateSave call, or a slot re-exported after loading) still passes.
  s.checksum = saveChecksum(s);
  return s;
}

/** Rebuild the game a save was taken from and put it back exactly where it was. */
export function resumeSave(save: SaveFile): MissionGame {
  const st = save.state;
  const g = createMission(loadDoc(st.doc), st.seed);
  if (st.snap.x.length !== g.sim.count) throw new Error('This save does not match its map.');
  g.sim.restore(st.snap);
  g.ai.restore(st.ai);
  g.ai.restoreExtra(st.aix);
  return g;
}
