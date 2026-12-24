/**
 * Paket 19 Claim 1 — Matriarch Voss multi-frame 16-direction sheets.
 *
 * Pure data + frame selection (no pixi import, so paket12-anim.ts can use it without a cycle).
 * The four sheets in public/art/paket19/ are already keyed RGBA WebP with a shared ground
 * line (baseline row 397 of the 400px cell -> pivot y 398). Layout: frames across columns,
 * direction down rows in the paket-19 order (row 0 = S, 1 = SSW, ... 15 = SSE).
 *
 * paket12 / DIR16 sector order is the opposite sweep (0 = S, 1 = SSE, ... 15 = SSW), so
 * paket19Row = (16 - sector) % 16.
 */
import vossRaw from '../../public/art/paket19/voss-anim.json' with { type: 'json' };

export type VossClipName = 'walk' | 'attack' | 'hit' | 'death';

export interface VossClipManifest {
  file: string;
  cols: number;
  rows: number;
  frames: number;
  ticksPerFrame: number;
  loop: boolean;
}

export interface VossAnimManifest {
  version: number;
  paket: number;
  unit: string;
  actorId: string;
  source: string;
  directions: number;
  directionOrder: string[];
  grid: string;
  cell: [number, number];
  pivot: [number, number];
  baseline: number;
  clips: Record<VossClipName, VossClipManifest>;
}

export const PAKET19_VOSS_ANIM = vossRaw as unknown as VossAnimManifest;
export const PAKET19_VOSS_UNIT = PAKET19_VOSS_ANIM.unit;
export const PAKET19_VOSS_CLIP_NAMES: readonly VossClipName[] = ['walk', 'attack', 'hit', 'death'];

/** paket-19 row (0=S .. 15=SSE) for a paket12/DIR16 sector index (0=S .. 15=SSW). */
export function vossRowForSector(sector: number): number {
  const s = ((Math.round(sector) % 16) + 16) % 16;
  return (16 - s) % 16;
}

export function vossSheetSize(clip: VossClipManifest): [number, number] {
  return [clip.cols * PAKET19_VOSS_ANIM.cell[0], clip.rows * PAKET19_VOSS_ANIM.cell[1]];
}

/**
 * Frame index inside a clip. `age` is ticks since the clip began (pose.age when the sim
 * confirms the clip, otherwise the sprite's own clock); `clock` is the sprite's smooth
 * animation clock (sub-tick interpolated) used for the looping walk cycle.
 */
export function vossFrameIndex(
  clip: VossClipName,
  moving: boolean,
  age: number,
  clock: number,
  poseClip?: string,
): number {
  const c = PAKET19_VOSS_ANIM.clips[clip];
  if (clip === 'walk') {
    if (!moving) return 0;
    const f = Math.floor(Math.max(0, clock) / c.ticksPerFrame);
    return ((f % c.frames) + c.frames) % c.frames;
  }
  const confirmed =
    clip === 'attack' ? poseClip === 'attack' : clip === 'hit' ? poseClip === 'hurt' : poseClip === 'die';
  const t = confirmed ? Math.max(0, age) : Math.max(0, clock);
  const f = Math.floor(t / c.ticksPerFrame);
  return c.loop ? ((f % c.frames) + c.frames) % c.frames : Math.min(c.frames - 1, f);
}
