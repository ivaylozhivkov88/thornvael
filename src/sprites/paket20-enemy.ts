/**
 * Paket 20 Claim 4 — 16 Act 1 enemy walk sheets (tasks 010-017) + attack/death/hurt
 * corrections for 8 families (tasks 025-028), and the 4 mercenary walk sheets (tasks 018-019).
 *
 * Pure data + frame selection (no pixi import, so paket12-anim.ts can use it without a cycle).
 * Sheets in public/art/paket20/enemy-*.webp and merc-*.webp are already keyed RGBA WebP.
 * Layout: frames across columns, direction down rows. Walk/merc rows are paket-19 order
 * (row 0 = S, 1 = SSW ... 15 = SSE, "ccw"); attack/death/hurt rows are the paket-20 task
 * order (row 0 = S, 1 = SSE ... 15 = SSW = DIR16 sector index, "cw").
 *
 * Baseline: the art keeps its native foot row. Each clip records nativeBaseline and
 * baselineShiftY = family.baseline - nativeBaseline; the runtime anchors the clip at
 * nativeBaseline + 1, which draws it baselineShiftY source px lower wrt the shared family
 * ground row without repainting the sheet. Flying walk sheets (imp, cinderling, mire-wisp)
 * keep their designed vertical bob: nativeBaseline is the ground line (lowest rest frame).
 */
import enemyRaw from '../../public/art/paket20/enemy-anim.json' with { type: 'json' };
import mercRaw from '../../public/art/paket20/merc-anim.json' with { type: 'json' };

export type Paket20EnemyClipName = 'walk' | 'attack' | 'hit' | 'death';
export type Paket20EnemyClipKey = 'walk' | 'attack' | 'death' | 'hurt';
export type Paket20DirectionOrder = 'ccw' | 'cw';

export interface Paket20EnemyClipManifest {
  file: string;
  cols: number;
  rows: number;
  frames: number;
  ticksPerFrame: number;
  loop: boolean;
  task?: string;
  directionOrder: Paket20DirectionOrder;
  nativeBaseline: number;
  nativeMin: number;
  nativeMax: number;
  baselineShiftY: number;
  pivot: [number, number];
}

export interface Paket20EnemyActor {
  family: string;
  unit: string;
  label: string;
  cell: [number, number];
  baseline: number;
  pivot: [number, number];
  flying?: boolean;
  clips: Partial<Record<Paket20EnemyClipName, Paket20EnemyClipManifest>>;
}

export interface Paket20EnemyAnimManifest {
  version: number;
  paket: number;
  tasks: string[];
  families: Record<string, Paket20EnemyActor>;
  directions: number;
  directionOrder: Record<Paket20DirectionOrder, string[]>;
  grid: string;
  baselineNote: string;
  source: string;
}

export interface Paket20MercActor {
  actorId: string;
  name: string;
  unit: string;
  mercId: string;
  className: string;
  cell: [number, number];
  baseline: number;
  pivot: [number, number];
  clips: { walk: Paket20EnemyClipManifest };
}

export interface Paket20MercAnimManifest {
  version: number;
  paket: number;
  tasks: string[];
  mercs: Record<string, Paket20MercActor>;
  directions: number;
  directionOrder: Record<Paket20DirectionOrder, string[]>;
  grid: string;
  baselineNote: string;
  source: string;
}

export const PAKET20_ENEMY_ANIM = enemyRaw as unknown as Paket20EnemyAnimManifest;
export const PAKET20_MERC_ANIM = mercRaw as unknown as Paket20MercAnimManifest;
/** Manifest clip key -> file suffix, in the order the loader requests them. */
export const PAKET20_ENEMY_CLIP_KEYS: readonly Paket20EnemyClipKey[] = ['walk', 'attack', 'death', 'hurt'];

const ENEMY_BY_UNIT: Readonly<Record<string, Paket20EnemyActor>> = Object.fromEntries(
  Object.values(PAKET20_ENEMY_ANIM.families).map((a) => [a.unit, a]),
);
const MERC_BY_UNIT: Readonly<Record<string, Paket20MercActor>> = Object.fromEntries(
  Object.values(PAKET20_MERC_ANIM.mercs).map((m) => [m.unit, m]),
);

export function paket20EnemyActorByFamily(family: string | undefined | null): Paket20EnemyActor | undefined {
  return family ? PAKET20_ENEMY_ANIM.families[family] : undefined;
}

export function paket20EnemyActorByUnit(unit: string): Paket20EnemyActor | undefined {
  return ENEMY_BY_UNIT[unit];
}

export function paket20MercActorByUnit(unit: string): Paket20MercActor | undefined {
  return MERC_BY_UNIT[unit];
}

export function paket20MercActorByActorId(actorId: string): Paket20MercActor | undefined {
  return PAKET20_MERC_ANIM.mercs[actorId];
}

/** True when the family's paket20 package only ships a walk sheet (attack/hit/death stay paket6). */
export function paket20EnemyNeedsLegacy(actor: Paket20EnemyActor): boolean {
  return !(actor.clips.attack && actor.clips.death && actor.clips.hit);
}

/** Row in the sheet for a DIR16 sector index (0=S .. 15=SSW). */
export function enemyRowForSector(order: Paket20DirectionOrder, sector: number): number {
  const s = ((Math.round(sector) % 16) + 16) % 16;
  return order === 'cw' ? s : (16 - s) % 16;
}

export function enemySheetSize(actor: Paket20EnemyActor | Paket20MercActor, clip: Paket20EnemyClipManifest): [number, number] {
  return [clip.cols * actor.cell[0], clip.rows * actor.cell[1]];
}
