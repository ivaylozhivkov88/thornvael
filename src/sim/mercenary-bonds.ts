/**
 * Q33 — Relationships between the tavern mercenaries (friendship / rivalry).
 *
 * The tavern roster keeps four named offers (roster index 0..3 in Act 1): two of them can be
 * hired at a time when their bond allows it. Rules (visible and explained in the tavern UI):
 * - Friends fighting within 3 tiles of each other deal +5% damage each.
 * - Rivals refuse to serve together in the tavern; if a scripted party ever forces two rivals
 *   within 3 tiles, both deal -5% damage while they remain that close.
 * No hidden numbers: the same constants are printed in the tavern panel.
 */
import { FP, type Sim } from './sim';
import { partyMercIds } from '../party';

export type MercBondKind = 'friend' | 'rival';

export interface MercBondDef {
  readonly a: number; // roster index in the tavern offers
  readonly b: number;
  readonly kind: MercBondKind;
  readonly note: string;
}

export interface MercBondRow {
  readonly otherIndex: number;
  readonly other: string;
  readonly kind: MercBondKind;
  readonly note: string;
}

export const MERC_BOND_RADIUS_TILES = 3;
export const MERC_BOND_RADIUS_FP = MERC_BOND_RADIUS_TILES * FP;
export const MERC_FRIEND_DMG_PCT = 5;
export const MERC_RIVAL_DMG_PCT = -5;

/** Display names in tavern offer order (matches mercContent in Act 1: Henric, Bram, Odo, Corvin). */
export const MERC_ROSTER_NAMES = ['Henric Voss', 'Bram Tolliver', 'Odo Fenwick', 'Corvin Ash'] as const;

export const MERC_BONDS: readonly MercBondDef[] = [
  { a: 0, b: 2, kind: 'friend', note: 'Old patrol partners from the east road' },
  { a: 1, b: 3, kind: 'friend', note: 'Shared the long watch on the north wall' },
  { a: 2, b: 3, kind: 'friend', note: 'Fen hunting companions' },
  { a: 0, b: 1, kind: 'rival', note: 'Argue over the ford pay-chest' },
  { a: 0, b: 3, kind: 'rival', note: "Blames Ash's fire for a burned wagon" },
  { a: 1, b: 2, kind: 'rival', note: 'Quarrel over the last crossbow bolt' },
];

export function mercRosterName(index: number): string {
  return MERC_ROSTER_NAMES[index] ?? `Mercenary ${index + 1}`;
}

export function mercBondBetween(a: number, b: number): MercBondDef | null {
  if (a === b || a < 0 || b < 0) return null;
  return MERC_BONDS.find((x) => (x.a === a && x.b === b) || (x.a === b && x.b === a)) ?? null;
}

/** Every bond a roster merc has, in a stable order (friends first, then rivals). */
export function bondsForMercIndex(index: number): MercBondRow[] {
  const rows: MercBondRow[] = [];
  for (const b of MERC_BONDS) {
    if (b.a !== index && b.b !== index) continue;
    const otherIndex = b.a === index ? b.b : b.a;
    rows.push({ otherIndex, other: mercRosterName(otherIndex), kind: b.kind, note: b.note });
  }
  return rows.sort((x, y) => (x.kind === y.kind ? x.otherIndex - y.otherIndex : x.kind === 'friend' ? -1 : 1));
}

/**
 * True when hiring `candidate` would put them with a rival already in the party, or the same
 * bond profile (e.g. a carried-over mercenary of that roster slot) is already serving.
 */
export function rivalInParty(sim: Sim, candidateIndex: number, rosterUnitIds: readonly number[]): number | null {
  const hired = new Set(partyMercIds(sim));
  for (let i = 0; i < rosterUnitIds.length; i++) {
    if (!hired.has(rosterUnitIds[i]!)) continue;
    if (i === candidateIndex) return i;
    const bond = mercBondBetween(candidateIndex, i);
    if (bond?.kind === 'rival') return i;
  }
  // Carried-over mercenaries sit in reserve units (not tavern offers): match them by kind.
  const offerIdx = new Map<number, number>();
  for (let i = 0; i < rosterUnitIds.length; i++) offerIdx.set(rosterUnitIds[i]!, i);
  for (const u of hired) {
    if (offerIdx.has(u)) continue;
    const kind = sim.cb.kind[u];
    const fallback = rosterUnitIds.findIndex((id) => sim.cb.kind[id] === kind);
    if (fallback < 0) continue;
    if (fallback === candidateIndex) return fallback;
    const bond = mercBondBetween(candidateIndex, fallback);
    if (bond?.kind === 'rival') return fallback;
  }
  return null;
}

/** Roster index of a party unit, resolved through the first town's tavern offers (fallback: unit kind). */
export function mercRosterIndex(sim: Sim, unitId: number): number {
  for (const t of sim.towns) {
    const offers = t.def.mercs ?? [];
    const idx = offers.findIndex((m) => m.unit === unitId);
    if (idx >= 0) return idx;
  }
  for (const t of sim.towns) {
    const offers = t.def.mercs ?? [];
    const kind = sim.cb.kind[unitId];
    const idx = offers.findIndex((m) => sim.cb.kind[m.unit] === kind);
    if (idx >= 0) return idx;
  }
  return -1;
}

export interface ActiveMercBond {
  readonly a: string;
  readonly b: string;
  readonly kind: MercBondKind;
  readonly distanceTiles: number;
  readonly damageMult: number;
}

/** Bonds currently active between party mercenaries within 3 tiles (for UI/tests/telemetry). */
export function activeMercBonds(sim: Sim): ActiveMercBond[] {
  const out: ActiveMercBond[] = [];
  const party = partyMercIds(sim);
  const r2 = MERC_BOND_RADIUS_FP * MERC_BOND_RADIUS_FP;
  for (let x = 0; x < party.length; x++) {
    for (let y = x + 1; y < party.length; y++) {
      const a = party[x]!;
      const b = party[y]!;
      const ia = mercRosterIndex(sim, a);
      const ib = mercRosterIndex(sim, b);
      const bond = mercBondBetween(ia, ib);
      if (!bond) continue;
      const dx = sim.x[a]! - sim.x[b]!;
      const dy = sim.y[a]! - sim.y[b]!;
      const d2 = dx * dx + dy * dy;
      if (d2 > r2) continue;
      out.push({
        a: mercRosterName(ia),
        b: mercRosterName(ib),
        kind: bond.kind,
        distanceTiles: Math.round((Math.sqrt(d2) / FP) * 10) / 10,
        damageMult: 1 + (bond.kind === 'friend' ? MERC_FRIEND_DMG_PCT : MERC_RIVAL_DMG_PCT) / 100,
      });
    }
  }
  return out;
}

export interface MercBondStatus {
  readonly kind: MercBondKind;
  readonly otherIndex: number;
  readonly otherName: string;
  readonly pct: number;
  readonly damageMult: number;
}

/** The active friendly/rival bond a party mercenary currently has within 3 tiles, if any. */
export function bondStatusForUnit(sim: Sim, unitId: number): MercBondStatus | null {
  const idx = mercRosterIndex(sim, unitId);
  if (idx < 0) return null;
  const r2 = MERC_BOND_RADIUS_FP * MERC_BOND_RADIUS_FP;
  let friend: MercBondStatus | null = null;
  let rival: MercBondStatus | null = null;
  for (const other of partyMercIds(sim)) {
    if (other === unitId) continue;
    const oi = mercRosterIndex(sim, other);
    if (oi < 0) continue;
    const bond = mercBondBetween(idx, oi);
    if (!bond) continue;
    const dx = sim.x[other]! - sim.x[unitId]!;
    const dy = sim.y[other]! - sim.y[unitId]!;
    if (dx * dx + dy * dy > r2) continue;
    const pct = bond.kind === 'friend' ? MERC_FRIEND_DMG_PCT : MERC_RIVAL_DMG_PCT;
    const st: MercBondStatus = {
      kind: bond.kind,
      otherIndex: oi,
      otherName: mercRosterName(oi),
      pct,
      damageMult: 1 + pct / 100,
    };
    if (bond.kind === 'friend') friend ??= st;
    else rival ??= st;
  }
  return friend ?? rival;
}

/**
 * Damage multiplier from mercenary bonds for an ally mercenary source unit:
 * +5% when a friend is within 3 tiles, -5% when a rival is forced that close, else 1.
 */
export function mercBondDamageMult(sim: Sim, src: number): number {
  const idx = mercRosterIndex(sim, src);
  if (idx < 0) return 1;
  const r2 = MERC_BOND_RADIUS_FP * MERC_BOND_RADIUS_FP;
  let friendNear = false;
  let rivalNear = false;
  for (const other of partyMercIds(sim)) {
    if (other === src) continue;
    const oi = mercRosterIndex(sim, other);
    if (oi < 0) continue;
    const bond = mercBondBetween(idx, oi);
    if (!bond) continue;
    const dx = sim.x[other]! - sim.x[src]!;
    const dy = sim.y[other]! - sim.y[src]!;
    if (dx * dx + dy * dy > r2) continue;
    if (bond.kind === 'friend') friendNear = true;
    else rivalNear = true;
  }
  if (friendNear) return 1 + MERC_FRIEND_DMG_PCT / 100;
  if (rivalNear) return 1 + MERC_RIVAL_DMG_PCT / 100;
  return 1;
}
