/**
 * Paket 20 Claim 3 — six boss walk sheets (tasks 004-009) + Matriarch Voss / Gorrathul
 * attack/death/hurt corrections (task 037).
 *
 * Pure data + frame selection (no pixi import, so paket12-anim.ts can use it without a cycle).
 * Sheets in public/art/paket20/boss-*.webp are already keyed RGBA WebP. Layout: frames across
 * columns, direction down rows in the paket-20 order (row 0 = S, 1 = SSW ... 15 = SSE) —
 * the same order as paket19 Voss, so DIR16 sector -> row is (16 - sector) % 16.
 *
 * Baseline: the art keeps its native foot row. Each clip records nativeBaseline and
 * baselineShiftY = actor.baseline - nativeBaseline; the runtime anchors the clip at
 * nativeBaseline + 1, which draws it baselineShiftY source px lower wrt the shared actor
 * ground row (Voss walk +19, Gorrathul walk +3) without repainting the sheet.
 */
import bossRaw from '../../public/art/paket20/boss-anim.json' with { type: 'json' };

export type Paket20BossClipName = 'walk' | 'attack' | 'hit' | 'death';
export type Paket20BossClipKey = 'walk' | 'attack' | 'death' | 'hurt';

export interface Paket20BossClipManifest {
  file: string;
  cols: number;
  rows: number;
  frames: number;
  ticksPerFrame: number;
  loop: boolean;
  task?: string;
  nativeBaseline: number;
  baselineShiftY: number;
  pivot: [number, number];
}

export interface Paket20BossActor {
  unit: string;
  actorId: string;
  label: string;
  cell: [number, number];
  baseline: number;
  pivot: [number, number];
  clips: Partial<Record<Paket20BossClipName, Paket20BossClipManifest>>;
}

export interface Paket20BossAnimManifest {
  version: number;
  paket: number;
  tasks: string[];
  actors: Record<string, Paket20BossActor>;
  directions: number;
  directionOrder: string[];
  grid: string;
  baselineNote: string;
  source: string;
}

export const PAKET20_BOSS_ANIM = bossRaw as unknown as Paket20BossAnimManifest;
export const PAKET20_BOSS_CLIP_NAMES: readonly Paket20BossClipName[] = ['walk', 'attack', 'hit', 'death'];
/** Manifest clip key -> file suffix, in the order the loader requests them. */
export const PAKET20_BOSS_CLIP_KEYS: readonly Paket20BossClipKey[] = ['walk', 'attack', 'death', 'hurt'];

/** Actor id -> paket12 sheet unit (paket12-001 .. paket12-010). */
export const PAKET20_BOSS_UNITS: Readonly<Record<string, string>> = Object.fromEntries(
  Object.values(PAKET20_BOSS_ANIM.actors).map((a) => [a.unit, a.actorId]),
);

export function paket20BossActorByUnit(unit: string): Paket20BossActor | undefined {
  const actorId = PAKET20_BOSS_UNITS[unit];
  return actorId ? PAKET20_BOSS_ANIM.actors[actorId] : undefined;
}

export function paket20BossActorByActorId(actorId: string): Paket20BossActor | undefined {
  return PAKET20_BOSS_ANIM.actors[actorId];
}

/** paket-20 row (0=S .. 15=SSE) for a paket12/DIR16 sector index (0=S .. 15=SSW). */
export function bossRowForSector(sector: number): number {
  const s = ((Math.round(sector) % 16) + 16) % 16;
  return (16 - s) % 16;
}

export function bossSheetSize(actor: Paket20BossActor, clip: Paket20BossClipManifest): [number, number] {
  return [clip.cols * actor.cell[0], clip.rows * actor.cell[1]];
}

export interface BossFrameRule {
  clip: Paket20BossClipName | 'idle' | 'special';
  frames: number;
  ticksPerFrame: number;
  loop: boolean;
}

/**
 * Frame index inside a clip. `age` is ticks since the clip began (pose.age when the sim
 * confirms the clip, otherwise the sprite's own clock); `clock` is the sprite's smooth
 * animation clock (sub-tick interpolated) used for the looping walk/idle cycles and for
 * unconfirmed poses. Mirrors vossFrameIndex, driven by the clip manifest instead of a
 * fixed table.
 */
export function bossFrameIndex(rule: BossFrameRule, moving: boolean, age: number, clock: number, poseClip?: string): number {
  const frames = Math.max(1, rule.frames);
  if (rule.clip === 'walk') {
    if (!moving) return 0;
    const f = Math.floor(Math.max(0, clock) / rule.ticksPerFrame);
    return ((f % frames) + frames) % frames;
  }
  if (rule.clip === 'idle') {
    if (moving) return 0;
    const f = Math.floor(Math.max(0, clock) / rule.ticksPerFrame);
    return ((f % frames) + frames) % frames;
  }
  const confirmed =
    rule.clip === 'attack'
      ? poseClip === 'attack'
      : rule.clip === 'hit'
        ? poseClip === 'hurt'
        : rule.clip === 'special'
          ? poseClip === 'special' || poseClip === 'cast'
          : poseClip === 'die';
  const t = confirmed ? Math.max(0, age) : Math.max(0, clock);
  const f = Math.floor(t / rule.ticksPerFrame);
  return rule.loop ? ((f % frames) + frames) % frames : Math.min(frames - 1, f);
}
