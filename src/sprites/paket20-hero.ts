/**
 * Paket 20 Claim 1 — hero (male) and heroine (female) multi-frame 16-direction sheets.
 *
 * Pure data + frame selection (no pixi import, so tests and paket12-anim-style modules can
 * use it without a cycle). The 14 sheets in public/art/paket20/ are keyed RGBA WebP from
 * Ivan's paket 20 tasks 001-003 (walk/run), 043 (attack/cast/hurt/die) and 044 (idle).
 * Layout: frames across columns, direction down rows in the paket-20 order
 * (row 0 = S, 1 = SSW, ... 15 = SSE). DIR16 sector order is the opposite sweep
 * (0 = S, 1 = SSE, ... 15 = SSW), so paket20Row = (16 - sector) % 16.
 *
 * Ground line: every sheet shares row 306 except the run sheets, which keep their native
 * bottom (heroine 298, hero 300). The manifest stores `nativeBaseline` + `baselineShiftY`
 * (306 - nativeBaseline); drawing anchors each clip at its native bottom row so the shift is
 * applied programmatically (8 px heroine / 6 px hero in source px, 1.28 / 0.96 display px at
 * scale 0.16). The art is never repainted or moved on disk.
 */
import heroRaw from '../../public/art/paket20/hero-anim.json' with { type: 'json' };
import { DIR16_GROUND_OFFSET, type Dir16Sex } from './hero16';

export type Paket20HeroClipName = 'idle' | 'walk' | 'run' | 'attack' | 'cast' | 'hurt' | 'die';
export const PAKET20_HERO_CLIP_NAMES: readonly Paket20HeroClipName[] = ['idle', 'walk', 'run', 'attack', 'cast', 'hurt', 'die'];

export interface Paket20HeroClipManifest {
  file: string;
  cols: number;
  rows: number;
  frames: number;
  ticksPerFrame: number;
  loop: boolean;
  /** Last opaque row (alpha >= 128) of the untouched sheet cell. */
  nativeBaseline: number;
  /** 306 - nativeBaseline: shift in source px that puts the clip on the shared ground line. */
  baselineShiftY: number;
  /** Optional static frame index to hold instead of cycling a looping clip. */
  holdFrame?: number;
}

export interface Paket20HeroActorManifest {
  actorId: string;
  label: string;
  clips: Record<Paket20HeroClipName, Paket20HeroClipManifest>;
}

export interface Paket20HeroAnimManifest {
  version: number;
  paket: number;
  tasks: Record<Dir16Sex, string[]>;
  actors: Record<Dir16Sex, Paket20HeroActorManifest>;
  directions: number;
  directionOrder: string[];
  grid: string;
  cell: [number, number];
  pivot: [number, number];
  baseline: number;
  scale: number;
  baselineNote: string;
  source: string;
}

export const PAKET20_HERO_ANIM = heroRaw as unknown as Paket20HeroAnimManifest;
/** Display px per 320 px cell px: a ~288 px figure becomes ~46 px, like the 512-cell hero16 sheets at 0.1. */
export const PAKET20_HERO_SCALE = PAKET20_HERO_ANIM.scale;
/** Same feet line as the hero16 sheets (bottom edge of the figure at 3.6 display px below the origin). */
export const PAKET20_HERO_GROUND_OFFSET = DIR16_GROUND_OFFSET;

export function paket20Actor(sex: Dir16Sex): Paket20HeroActorManifest {
  return PAKET20_HERO_ANIM.actors[sex];
}

export function paket20Clip(sex: Dir16Sex, clip: Paket20HeroClipName): Paket20HeroClipManifest {
  return PAKET20_HERO_ANIM.actors[sex].clips[clip];
}

/** paket-20 row (0 = S .. 15 = SSE) for a DIR16 sector index (0 = S .. 15 = SSW). */
export function paket20RowForSector(sector: number): number {
  const s = ((Math.round(sector) % 16) + 16) % 16;
  return (16 - s) % 16;
}

export function paket20SheetSize(clip: Paket20HeroClipManifest): [number, number] {
  return [clip.cols * PAKET20_HERO_ANIM.cell[0], clip.rows * PAKET20_HERO_ANIM.cell[1]];
}

/** Ground row after the programmatic baseline shift (306 for every clip). */
export function paket20EffectiveBaseline(clip: Paket20HeroClipManifest): number {
  return clip.nativeBaseline + clip.baselineShiftY;
}

/**
 * Clip chosen for a hero pose. Sim poses: stand / walk / attack / cast / hurt / block / die
 * (and `special` for boss-style calls); `running` is the hero's run toggle while moving.
 * The paket 20 set has no block clip, so blocking keeps the idle stance.
 */
export function paket20ClipFor(input: { poseClip?: string; moving: boolean; running?: boolean }): Paket20HeroClipName {
  const c = input.poseClip;
  if (c === 'die') return 'die';
  if (c === 'hurt') return 'hurt';
  if (c === 'attack') return 'attack';
  if (c === 'cast' || c === 'special') return 'cast';
  if (c === 'block') return 'idle';
  if (input.moving) return input.running ? 'run' : 'walk';
  return 'idle';
}

/**
 * Frame index inside a clip. `age` is ticks since the clip began (pose.age when the sim
 * confirms the clip, otherwise the sprite's own clock); `clock` is the sub-tick interpolated
 * animation clock used for looping walk / run / idle cycles.
 */
export function paket20FrameIndex(
  clipName: Paket20HeroClipName,
  clip: Paket20HeroClipManifest,
  moving: boolean,
  age: number,
  clock: number,
  poseClip?: string,
): number {
  if (clip.loop) {
    if (typeof clip.holdFrame === 'number') {
      return Math.max(0, Math.min(clip.frames - 1, Math.floor(clip.holdFrame)));
    }
    if (clipName === 'walk' || clipName === 'run') {
      if (!moving) return 0;
      const f = Math.floor(Math.max(0, clock) / clip.ticksPerFrame);
      return ((f % clip.frames) + clip.frames) % clip.frames;
    }
    const f = Math.floor(Math.max(0, clock) / clip.ticksPerFrame);
    return ((f % clip.frames) + clip.frames) % clip.frames;
  }
  const confirmed =
    clipName === 'attack'
      ? poseClip === 'attack'
      : clipName === 'cast'
        ? poseClip === 'cast' || poseClip === 'special'
        : clipName === 'hurt'
          ? poseClip === 'hurt'
          : poseClip === 'die';
  const t = confirmed ? Math.max(0, age) : Math.max(0, clock);
  const f = Math.floor(t / clip.ticksPerFrame);
  return Math.max(0, Math.min(clip.frames - 1, f));
}

export interface Paket20HeroPlacement {
  /** Top-left of the 320 px cell in UnitSprite container px. */
  x: number;
  y: number;
  scale: number;
  /** Source-px baseline shift represented by this placement (306 - nativeBaseline). */
  shiftY: number;
}

/**
 * Draw placement of a clip cell in the hero container. The untouched sheet's native bottom
 * row (clip.nativeBaseline) is anchored so its bottom edge sits on the hero16 feet line
 * (DIR16_GROUND_OFFSET). Run sheets (native 298 / 300) land 8 / 6 source px lower than if
 * they were drawn at the shared row 306 — exactly the programmatic baseline compensation.
 */
export function paket20DisplayPlacement(
  clip: Paket20HeroClipManifest,
  scale = PAKET20_HERO_SCALE,
): Paket20HeroPlacement {
  const [pivotX] = PAKET20_HERO_ANIM.pivot;
  return {
    x: -pivotX * scale,
    y: PAKET20_HERO_GROUND_OFFSET - (clip.nativeBaseline + 1) * scale,
    scale,
    shiftY: clip.baselineShiftY,
  };
}
