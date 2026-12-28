/**
 * Portrait-matched hero class animation sheets (public/art/hero-classes/manifest.json).
 *
 * Pure data + clip/frame/placement helpers (no pixi import, safe for Node Vitest tests).
 * Each hero class+sex actor matches its portrait directly (cloak, armor, quiver, weapon)
 * across 16 directions in the same row order as paket 20 (row 0 = S, 1 = SSW, ..., 15 = SSE).
 * When a clip (e.g. walk/attack) is not yet shipped for an actor, resolution stays inside
 * the SAME actor (`run -> walk -> idle`, `attack/cast/hurt/die -> idle`) so the hero never
 * flashes back to an unrelated body sheet.
 */
import classRaw from '../../public/art/hero-classes/manifest.json' with { type: 'json' };
import { DIR16_GROUND_OFFSET } from './hero16';
import type { Paket20HeroClipName } from './paket20-hero';

export type HeroClassKey = 'archer-f' | 'archer-m' | 'warrior-f' | 'warrior-m' | 'mage-f' | 'mage-m' | 'necro-f' | 'necro-m';

export interface HeroClassClipManifest {
  file: string;
  cols: number;
  rows: number;
  frames: number;
  ticksPerFrame: number;
  loop: boolean;
  nativeBaseline: number;
  baselineShiftY: number;
  holdFrame?: number;
}

export interface HeroClassActorManifest {
  label: string;
  portrait: string;
  clips: Partial<Record<Paket20HeroClipName, HeroClassClipManifest>>;
}

export interface HeroClassAnimManifest {
  version: number;
  directions: number;
  directionOrder: string[];
  cell: [number, number];
  pivot: [number, number];
  baseline: number;
  scale: number;
  actors: Partial<Record<HeroClassKey, HeroClassActorManifest>>;
}

export const HERO_CLASS_ANIM = classRaw as unknown as HeroClassAnimManifest;

/** Map (sim hero cls, female) to a portrait-matched actor key, or null when cls is omitted / not shipped. */
export function heroClassKeyFor(cls?: number, female?: boolean): HeroClassKey | null {
  if (typeof cls !== 'number' || typeof female !== 'boolean') return null;
  let key: HeroClassKey | null = null;
  if (cls === 2 && female) key = 'archer-f';
  else if (cls === 2 && !female) key = 'archer-m';
  else if (cls === 0 && female) key = 'warrior-f';
  else if (cls === 0 && !female) key = 'warrior-m';
  else if (cls === 1 && female) key = 'mage-f';
  else if (cls === 1 && !female) key = 'mage-m';
  else if (cls === 3 && female) key = 'necro-f';
  else if (cls === 3 && !female) key = 'necro-m';
  return key && HERO_CLASS_ANIM.actors[key] ? key : null;
}

export function heroClassActor(key: HeroClassKey): HeroClassActorManifest | null {
  return HERO_CLASS_ANIM.actors[key] ?? null;
}

/** Resolve requested clip inside the same actor so the hero never flashes to a different body. */
export function heroClassClipResolve(
  actor: HeroClassActorManifest,
  requested: Paket20HeroClipName,
): { name: Paket20HeroClipName; clip: HeroClassClipManifest } | null {
  const order: Paket20HeroClipName[] =
    requested === 'run'
      ? ['run', 'walk', 'idle']
      : requested === 'walk'
        ? ['walk', 'idle']
        : requested === 'idle'
          ? ['idle']
          : [requested, 'idle'];
  for (const name of order) {
    const clip = actor.clips[name];
    if (clip) return { name, clip };
  }
  return null;
}

export function heroClassSheetSize(clip: HeroClassClipManifest): [number, number] {
  return [clip.cols * HERO_CLASS_ANIM.cell[0], clip.rows * HERO_CLASS_ANIM.cell[1]];
}

export function heroClassFrameIndex(
  clipName: Paket20HeroClipName,
  clip: HeroClassClipManifest,
  moving: boolean,
  age: number,
  clock: number,
  poseClip?: string,
): number {
  if (clip.frames <= 1) return 0;
  if (clip.loop) {
    if (typeof clip.holdFrame === 'number') {
      return Math.max(0, Math.min(clip.frames - 1, Math.floor(clip.holdFrame)));
    }
    if ((clipName === 'walk' || clipName === 'run') && !moving) return 0;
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

export function heroClassDisplayPlacement(
  clip: HeroClassClipManifest,
  scale = HERO_CLASS_ANIM.scale,
): { x: number; y: number; scale: number; shiftY: number } {
  const [pivotX] = HERO_CLASS_ANIM.pivot;
  return {
    x: -pivotX * scale,
    y: DIR16_GROUND_OFFSET - (clip.nativeBaseline + 1) * scale,
    scale,
    shiftY: clip.baselineShiftY,
  };
}
