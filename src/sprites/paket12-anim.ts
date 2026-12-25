/**
 * Runtime pipeline for the 16-direction actor sheets in public/art/paket12 (units 001-119)
 * plus the curated paket13/14/15 replacement clips from public/art/paket12/anim.json.
 *
 * - Each clip sheet is a 4x4 grid: one 400px (or 512/256) cell per direction, sector order
 *   S, SSE, SE, ESE / E, ENE, NE, NNE / N, NNW, NW, WNW / W, WSW, SW, SSW (same as DIR16_SECTORS).
 * - Pivot/baseline come from anim.json (source manifest, or cell*0.97 for replacement sheets).
 *   Uniform scale per actor — never rescaled per frame/clip.
 * - Keying at load: alpha WebP (paket12) is used as-is (alpha already present, no magenta);
 *   opaque magenta WebP (paket13/14/15) is chroma-keyed to alpha at load time, with a fringe
 *   despill pass. The art files in public/art are never modified.
 * - Clips: walk/idle/attack/hit/death/special. Sim poses map: stand->idle|walk, walk->walk,
 *   attack->attack, cast->special|attack, hurt->hit, die->death, block->attack; a boss roar
 *   holds `special` while triggerSpecial() is active.
 */
import { Container, Rectangle, Sprite, Texture } from 'pixi.js';
import animRaw from '../../public/art/paket12/anim.json' with { type: 'json' };
import type { AnimationPose } from './combat-animation';
import { DEFAULT_LOAD_TIMEOUT_MS, withTimeout } from './load-pool';
import { hitFlashDecay } from './units';
import { dir16SectorForSimDir } from './hero16';
import {
  PAKET19_VOSS_ANIM,
  PAKET19_VOSS_CLIP_NAMES,
  PAKET19_VOSS_UNIT,
  vossFrameIndex,
  vossRowForSector,
  vossSheetSize,
} from './paket19-voss';
import {
  bossFrameIndex,
  bossRowForSector,
  paket20BossActorByUnit,
  type BossFrameRule,
  type Paket20BossActor,
  type Paket20BossClipName,
} from './paket20-boss';
import {
  enemyRowForSector,
  paket20EnemyActorByUnit,
  paket20MercActorByUnit,
  paket20NpcActorByUnit,
  type Paket20EnemyActor,
  type Paket20EnemyClipName,
  type Paket20MercActor,
  type Paket20MercClipName,
  type Paket20NpcActor,
  type Paket20NpcClipName,
} from './paket20-enemy';
import bossClosureRaw from '../../public/art/paket21/boss-closure.json' with { type: 'json' };
import bossSpecialRaw from '../../public/art/paket21/boss-special.json' with { type: 'json' };
import { EnemyAnimSprite, type EnemyAnimAtlas } from './enemy-anim';

export const PAKET12_CLIP_NAMES = ['walk', 'idle', 'attack', 'hit', 'death', 'special'] as const;
export type Paket12ClipName = (typeof PAKET12_CLIP_NAMES)[number];

export interface Paket12ClipMeta {
  file: string;
  sheet: [number, number];
  cell: [number, number];
  pivot: [number, number];
  baseline: number;
  cols: number;
  rows: number;
}

export interface Paket12UnitMeta {
  clips: Partial<Record<Paket12ClipName, Paket12ClipMeta>>;
  override?: string[];
}

export interface Paket12AnimManifest {
  version: number;
  paket: number;
  directions: number;
  grid: number[];
  units: Record<string, Paket12UnitMeta>;
}

export const PAKET12_ANIM = animRaw as unknown as Paket12AnimManifest;

/** Display size (world px of one full cell) per actor kind. A 400px cell holds a ~350px figure. */
export const PAKET12_DISPLAY_PX = {
  boss: 132,
  enemy: 78,
  merc: 62,
  townnpc: 62,
  fieldnpc: 62,
} as const;

export function paket12UnitMeta(unit: string): Paket12UnitMeta | undefined {
  return PAKET12_ANIM.units[unit];
}

/** True when the WebP payload carries an alpha flag (VP8X flags bit 4) — those sheets need no keying. */
export function webpHasAlpha(bytes: Uint8Array): boolean {
  if (bytes.length < 30) return false;
  // RIFF....WEBP
  if (bytes[0] !== 0x52 || bytes[8] !== 0x57) return false;
  const tag = String.fromCharCode(bytes[12]!, bytes[13]!, bytes[14]!, bytes[15]!);
  if (tag === 'VP8X') return (bytes[20]! & 0x10) !== 0;
  return false;
}

/**
 * Pure magenta chroma-key + fringe despill over RGBA bytes. Returns the number of changed pixels.
 * Strong magenta (the #FF00FF backdrop and lossless-normalised cells) becomes fully transparent;
 * near-magenta anti-alias fringes are desaturated toward green so they do not leave a pink halo.
 */
export function keyMagentaRgba(d: Uint8ClampedArray, _w?: number, _h?: number): number {
  let changed = 0;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] === 0) continue;
    const r = d[i]!, g = d[i + 1]!, b = d[i + 2]!;
    if (r > 180 && b > 170 && g < 140 && r - g > 70 && b - g > 70) {
      d[i + 3] = 0;
      changed++;
      continue;
    }
    // Balanced magenta-ish fringe (r and b both elevated over g, close to each other).
    if (r > 150 && b > 140 && g < 150 && Math.abs(r - b) < 55 && r - g > 40 && b - g > 40) {
      const cap = Math.min(255, g + 20);
      if (r > cap) d[i] = cap;
      if (b > cap) d[i + 2] = cap;
      changed++;
    }
  }
  return changed;
}

export interface Paket12ClipFrames {
  meta: Paket12ClipMeta;
  base: Texture;
  /** One static cell per sector (paket12/13/14/15 grid) OR multi-frame: sector-major
   *  layout `frames[sector * frameCount + frame]` (paket19 Voss sheets). */
  frames: Texture[];
  /** Frames per direction; 1 (default) = static cell per direction. */
  frameCount?: number;
  /** Timing/loop rule for paket20 boss multi-frame clips (paket19 Voss clips omit it). */
  anim?: BossFrameRule;
  /** Optional extra row-patch base textures (e.g. paket21 boss closure fixes) destroyed with the clip. */
  extraBases?: Texture[];
}

export class Paket12Atlas {
  readonly unit: string;
  private readonly clips = new Map<Paket12ClipName, Paket12ClipFrames>();
  readonly cell: [number, number];
  readonly pivot: [number, number];
  readonly keyedSheets: string[] = [];

  constructor(unit: string, clips: Map<Paket12ClipName, Paket12ClipFrames>) {
    this.unit = unit;
    this.clips = clips;
    const first = clips.values().next().value as Paket12ClipFrames;
    this.cell = [first.meta.cell[0], first.meta.cell[1]];
    this.pivot = [first.meta.pivot[0], first.meta.pivot[1]];
  }

  hasClip(clip: Paket12ClipName): boolean {
    return this.clips.has(clip);
  }

  clipNames(): Paket12ClipName[] {
    return [...this.clips.keys()];
  }

  /** Frames per direction of a clip (1 = static cell per direction). */
  frameCount(clip: Paket12ClipName): number {
    return this.clips.get(clip)?.frameCount ?? 1;
  }

  /** Paket20 timing/loop rule of a multi-frame clip (undefined for legacy / paket19 clips). */
  animRule(clip: Paket12ClipName): BossFrameRule | undefined {
    return this.clips.get(clip)?.anim;
  }

  /** Texture for one 16-dir cell of a clip. Sector = DIR16_SECTORS index (0=S .. 15=SSW). */
  frame(clip: Paket12ClipName, sector: number, frameIndex = 0): { texture: Texture; meta: Paket12ClipMeta } | null {
    const c = this.clips.get(clip);
    if (!c) return null;
    const s = ((Math.round(sector) % 16) + 16) % 16;
    const fc = c.frameCount ?? 1;
    const f = Math.max(0, Math.min(fc - 1, Math.round(frameIndex)));
    const frame = c.frames[s * fc + f]!;
    return { texture: frame, meta: c.meta };
  }

  destroy(): void {
    for (const c of this.clips.values()) {
      for (const f of c.frames) f.destroy(false);
      c.base.destroy(true);
      if (c.extraBases) for (const eb of c.extraBases) eb.destroy(true);
    }
    this.clips.clear();
  }
}

const atlasCache = new Map<string, Paket12Atlas>();
const atlasPending = new Map<string, Promise<Paket12Atlas | null>>();

export function getLoadedPaket12Atlas(unit: string): Paket12Atlas | undefined {
  return atlasCache.get(unit);
}

/** Diagnostics: units whose 16-dir atlas is currently decoded/keyed. */
export function loadedPaket12Units(): string[] {
  return [...atlasCache.keys()];
}

/** Test seam: replace the DOM decode/key path when set. */
export let paket12SheetDecoder: ((url: string, meta: Paket12ClipMeta, timeoutMs: number) => Promise<Texture>) | null = null;
export function setPaket12SheetDecoder(fn: typeof paket12SheetDecoder): void {
  paket12SheetDecoder = fn;
}

/** Test seam: allow tests with a mocked sheet decoder to also exercise Paket 21 closure/special patches. */
export let paket21BossExtrasEnabled = false;
export function setPaket21BossExtrasEnabled(on: boolean): void {
  paket21BossExtrasEnabled = on;
}

interface BossClosureEntry {
  actorId: string;
  baseFile: string;
  cell: [number, number];
  cols: number;
  rows: Record<string, { file: string; task: string; nativeBaseline: number; minMarginPx: number }>;
}
interface BossSpecialEntry {
  actorId: string;
  file: string;
  task: string;
  cell: [number, number];
  cols: number;
  rows: number;
  frames: number;
  ticksPerFrame: number;
  loop: boolean;
  nativeBaseline: number;
  baselineShiftY: number;
  pivot: [number, number];
}
const PAKET21_BOSS_CLOSURE = bossClosureRaw as unknown as { actors: Record<string, BossClosureEntry> };
const PAKET21_BOSS_SPECIAL = bossSpecialRaw as unknown as { actors: Record<string, BossSpecialEntry> };
const BOSS_SECTOR_LABELS = [
  'S', 'SSE', 'SE', 'ESE', 'E', 'ENE', 'NE', 'NNE', 'N', 'NNW', 'NW', 'WNW', 'W', 'WSW', 'SW', 'SSW',
] as const;

function defaultSheetDecoder(): (url: string, meta: Paket12ClipMeta, timeoutMs: number) => Promise<Texture> {
  return async (url, meta, timeoutMs) => {
    if (typeof document === 'undefined' || typeof fetch === 'undefined') throw new Error('paket12 sheets need a DOM');
    const response = await withTimeout(fetch(url), timeoutMs, `paket12 fetch ${url}`);
    if (!response.ok) throw new Error(`paket12 sheet HTTP ${response.status}: ${url}`);
    const bytes = new Uint8Array(await response.arrayBuffer());
    const blob = new Blob([bytes], { type: 'image/webp' });
    const bmp = await withTimeout(createImageBitmap(blob), timeoutMs, `paket12 decode ${url}`);
    if (webpHasAlpha(bytes)) {
      // Already keyed RGBA sheet (paket12): use the alpha bitmap directly.
      const tex = Texture.from(bmp);
      tex.source.scaleMode = 'linear';
      return tex;
    }
    // Opaque magenta sheet (paket13/14/15): key to alpha into a canvas.
    const cv = document.createElement('canvas');
    cv.width = meta.sheet[0];
    cv.height = meta.sheet[1];
    const ctx = cv.getContext('2d', { willReadFrequently: true })!;
    ctx.drawImage(bmp, 0, 0);
    const img = ctx.getImageData(0, 0, cv.width, cv.height);
    keyMagentaRgba(img.data, cv.width, cv.height);
    ctx.putImageData(img, 0, 0);
    const tex = Texture.from(cv);
    tex.source.scaleMode = 'linear';
    if (typeof bmp.close === 'function') bmp.close();
    return tex;
  };
}

/**
 * Paket20 boss sheets (walk 8 frames + attack 4 / hurt 2 / death 4 for Voss & Gorrathul).
 * Bosses whose paket20 package only ships a new walk sheet keep their existing anim.json
 * clips (attack/hit/death/special) in the same atlas, so nothing regresses for them.
 * Returns null when any expected sheet cannot be decoded -> caller falls back to the
 * paket19 Voss sheets (Voss only) and then to the anim.json clips.
 */
async function loadPaket20BossClips(
  unit: string,
  actor: Paket20BossActor,
  meta: Paket12UnitMeta,
  base: string,
  decode: (url: string, meta: Paket12ClipMeta, timeoutMs: number) => Promise<Texture>,
  timeoutMs: number,
): Promise<Map<Paket12ClipName, Paket12ClipFrames> | null> {
  const clips = new Map<Paket12ClipName, Paket12ClipFrames>();
  const [cw, ch] = actor.cell;
  try {
    for (const clip of PAKET12_CLIP_NAMES) {
      const bossClip: Paket20BossClipName | undefined =
        clip === 'walk' || clip === 'attack' || clip === 'hit' || clip === 'death' ? clip : undefined;
      const p20 = bossClip ? actor.clips[bossClip] : undefined;
      if (p20 && bossClip) {
        const cm: Paket12ClipMeta = {
          file: p20.file,
          sheet: [p20.cols * cw, p20.rows * ch],
          cell: [cw, ch],
          pivot: [p20.pivot[0], p20.pivot[1]],
          baseline: p20.nativeBaseline,
          cols: p20.cols,
          rows: p20.rows,
        };
        const tex = await decode(`${base}${cm.file}`, cm, timeoutMs);
        const texW = Math.round(tex.width);
        const texH = Math.round(tex.height);
        if (texW !== cm.sheet[0] || texH !== cm.sheet[1]) {
          tex.destroy(true);
          throw new Error(`sheet ${texW}x${texH} != manifest ${cm.sheet[0]}x${cm.sheet[1]}`);
        }
        const frames: Texture[] = [];
        for (let s = 0; s < 16; s++) {
          const row = bossRowForSector(s);
          for (let f = 0; f < p20.cols; f++) {
            frames.push(
              new Texture({
                source: tex.source,
                frame: new Rectangle(f * cw, row * ch, cw, ch),
              }),
            );
          }
        }
        const anim: BossFrameRule = { clip: bossClip, frames: p20.frames, ticksPerFrame: p20.ticksPerFrame, loop: p20.loop };
        const extraBases: Texture[] = [];
        // Paket 21 closure row patches for Ashkarath (6 rows) and Vesperion (5 rows).
        const usePaket21Extras = paket12SheetDecoder === null || paket21BossExtrasEnabled;
        const closureEntry = usePaket21Extras && bossClip === 'walk' ? PAKET21_BOSS_CLOSURE.actors[unit] : undefined;
        if (closureEntry) {
          for (let s = 0; s < 16; s++) {
            const label = BOSS_SECTOR_LABELS[s]!;
            const rowPatch = closureEntry.rows[label];
            if (!rowPatch) continue;
            try {
              const rowMeta: Paket12ClipMeta = {
                file: rowPatch.file,
                sheet: [p20.cols * cw, ch],
                cell: [cw, ch],
                pivot: [cw / 2, rowPatch.nativeBaseline + 1],
                baseline: rowPatch.nativeBaseline,
                cols: p20.cols,
                rows: 1,
              };
              const rowTex = await decode(`${base}${rowPatch.file}`, rowMeta, timeoutMs);
              if (Math.round(rowTex.width) === rowMeta.sheet[0] && Math.round(rowTex.height) === rowMeta.sheet[1]) {
                extraBases.push(rowTex);
                for (let f = 0; f < p20.cols; f++) {
                  frames[s * p20.cols + f]!.destroy(false);
                  frames[s * p20.cols + f] = new Texture({
                    source: rowTex.source,
                    frame: new Rectangle(f * cw, 0, cw, ch),
                  });
                }
              } else {
                rowTex.destroy(true);
              }
            } catch (err) {
              console.warn(`[paket21] ${unit}/${label} closure patch skipped:`, err);
            }
          }
        }
        clips.set(clip, { meta: cm, base: tex, frames, frameCount: p20.cols, anim, extraBases });
        continue;
      }
      // Paket 21 special/roar sheets for Voss & Gorrathul (loaded in browser or when enabled in tests).
      const usePaket21Extras = paket12SheetDecoder === null || paket21BossExtrasEnabled;
      const specialEntry = usePaket21Extras && clip === 'special' ? PAKET21_BOSS_SPECIAL.actors[unit] : undefined;
      if (specialEntry) {
        try {
          const sm: Paket12ClipMeta = {
            file: specialEntry.file,
            sheet: [specialEntry.cols * specialEntry.cell[0], specialEntry.rows * specialEntry.cell[1]],
            cell: [specialEntry.cell[0], specialEntry.cell[1]],
            pivot: [specialEntry.pivot[0], specialEntry.pivot[1]],
            baseline: specialEntry.nativeBaseline,
            cols: specialEntry.cols,
            rows: specialEntry.rows,
          };
          const stex = await decode(`${base}${sm.file}`, sm, timeoutMs);
          if (Math.round(stex.width) === sm.sheet[0] && Math.round(stex.height) === sm.sheet[1]) {
            const sframes: Texture[] = [];
            const [scw, sch] = sm.cell;
            for (let s = 0; s < 16; s++) {
              const row = bossRowForSector(s);
              for (let f = 0; f < sm.cols; f++) {
                sframes.push(new Texture({ source: stex.source, frame: new Rectangle(f * scw, row * sch, scw, sch) }));
              }
            }
            const sanim: BossFrameRule = {
              clip: 'special',
              frames: specialEntry.frames,
              ticksPerFrame: specialEntry.ticksPerFrame,
              loop: specialEntry.loop,
            };
            clips.set('special', { meta: sm, base: stex, frames: sframes, frameCount: sm.cols, anim: sanim });
            continue;
          }
          stex.destroy(true);
        } catch (err) {
          console.warn(`[paket21] ${unit} special sheet skipped:`, err);
        }
      }
      // Walk-only bosses (Morvessa/Velen/Vesperion/Ashkarath) keep their existing anim.json
      // attack/hit/death/special sheets; full paket20 sets (Voss/Gorrathul: walk+attack+
      // death+hit) replace the whole atlas like the paket19 Voss sheets did.
      if (actor.clips.attack) continue;
      const om = meta.clips[clip];
      if (!om) continue;
      const tex = await decode(`${base}${om.file}`, om, timeoutMs);
      const texW = Math.round(tex.width);
      const texH = Math.round(tex.height);
      const ocw = om.cell[0];
      const och = om.cell[1];
      if (texW !== om.sheet[0] || texH !== om.sheet[1]) {
        console.warn(`[paket12] ${unit}/${clip}: sheet ${texW}x${texH} != manifest ${om.sheet[0]}x${om.sheet[1]}`);
      }
      const frames: Texture[] = [];
      for (let s = 0; s < 16; s++) {
        const col = s % om.cols;
        const row = Math.floor(s / om.cols);
        frames.push(
          new Texture({
            source: tex.source,
            frame: new Rectangle(col * ocw, row * och, ocw, och),
          }),
        );
      }
      clips.set(clip, { meta: om, base: tex, frames });
    }
    if (!clips.has('walk')) throw new Error('manifest has no walk clip');
    return clips;
  } catch (err) {
    console.warn(`[paket20] ${unit} boss sheets unavailable, falling back:`, err);
    for (const c of clips.values()) {
      for (const f of c.frames) f.destroy(false);
      c.base.destroy(true);
    }
    return null;
  }
}

/**
 * Paket20 enemy sheets (Claim 4): 16 Act 1 families get a new 8-frame 16-dir walk; 8 of them
 * also get 16-dir attack (4) / death (4) / hurt (2). Families without paket20 action sheets
 * keep only `walk` here and fall back to the paket6 2-dir EnemyAnimSprite for actions.
 * Returns null when any expected sheet cannot be decoded -> caller falls back to paket6/legacy.
 */
async function loadPaket20EnemyClips(
  unit: string,
  actor: Paket20EnemyActor,
  base: string,
  decode: (url: string, meta: Paket12ClipMeta, timeoutMs: number) => Promise<Texture>,
  timeoutMs: number,
): Promise<Map<Paket12ClipName, Paket12ClipFrames> | null> {
  const clips = new Map<Paket12ClipName, Paket12ClipFrames>();
  const [cw, ch] = actor.cell;
  try {
    for (const clip of PAKET12_CLIP_NAMES) {
      const enemyClip: Paket20EnemyClipName | undefined =
        clip === 'walk' || clip === 'attack' || clip === 'hit' || clip === 'death' ? clip : undefined;
      const p20 = enemyClip ? actor.clips[enemyClip] : undefined;
      if (!p20 || !enemyClip) continue;
      const cm: Paket12ClipMeta = {
        file: p20.file,
        sheet: [p20.cols * cw, p20.rows * ch],
        cell: [cw, ch],
        pivot: [p20.pivot[0], p20.pivot[1]],
        baseline: p20.nativeBaseline,
        cols: p20.cols,
        rows: p20.rows,
      };
      const tex = await decode(`${base}${cm.file}`, cm, timeoutMs);
      const texW = Math.round(tex.width);
      const texH = Math.round(tex.height);
      if (texW !== cm.sheet[0] || texH !== cm.sheet[1]) {
        tex.destroy(true);
        throw new Error(`sheet ${texW}x${texH} != manifest ${cm.sheet[0]}x${cm.sheet[1]}`);
      }
      const frames: Texture[] = [];
      for (let s = 0; s < 16; s++) {
        const row = enemyRowForSector(p20.directionOrder, s);
        for (let f = 0; f < p20.cols; f++) {
          frames.push(
            new Texture({
              source: tex.source,
              frame: new Rectangle(f * cw, row * ch, cw, ch),
            }),
          );
        }
      }
      const anim: BossFrameRule = { clip: enemyClip, frames: p20.frames, ticksPerFrame: p20.ticksPerFrame, loop: p20.loop };
      clips.set(clip, { meta: cm, base: tex, frames, frameCount: p20.cols, anim });
    }
    if (!clips.has('walk')) throw new Error('manifest has no walk clip');
    return clips;
  } catch (err) {
    console.warn(`[paket20] ${unit} enemy sheets unavailable, falling back:`, err);
    for (const c of clips.values()) {
      for (const f of c.frames) f.destroy(false);
      c.base.destroy(true);
    }
    return null;
  }
}

/**
 * Paket20 mercenary sheets (Claim 4 walk 018-019 + Claim 6 idle 044): the 4 mercenaries get
 * 8-frame 16-dir walk + 4-frame 16-dir idle (both ccw), while keeping their existing anim.json
 * attack/hit/death/special clips in the same atlas.
 * Returns null when any paket20 sheet cannot be decoded -> caller falls back to anim.json.
 */
async function loadPaket20MercClips(
  unit: string,
  actor: Paket20MercActor,
  meta: Paket12UnitMeta,
  base: string,
  decode: (url: string, meta: Paket12ClipMeta, timeoutMs: number) => Promise<Texture>,
  timeoutMs: number,
): Promise<Map<Paket12ClipName, Paket12ClipFrames> | null> {
  const clips = new Map<Paket12ClipName, Paket12ClipFrames>();
  const [cw, ch] = actor.cell;
  try {
    for (const clip of PAKET12_CLIP_NAMES) {
      const mercClip: Paket20MercClipName | undefined = clip === 'walk' || clip === 'idle' ? clip : undefined;
      const p20 = mercClip ? actor.clips[mercClip] : undefined;
      if (p20 && mercClip) {
        const cm: Paket12ClipMeta = {
          file: p20.file,
          sheet: [p20.cols * cw, p20.rows * ch],
          cell: [cw, ch],
          pivot: [p20.pivot[0], p20.pivot[1]],
          baseline: p20.nativeBaseline,
          cols: p20.cols,
          rows: p20.rows,
        };
        const tex = await decode(`${base}${cm.file}`, cm, timeoutMs);
        const texW = Math.round(tex.width);
        const texH = Math.round(tex.height);
        if (texW !== cm.sheet[0] || texH !== cm.sheet[1]) {
          tex.destroy(true);
          throw new Error(`sheet ${texW}x${texH} != manifest ${cm.sheet[0]}x${cm.sheet[1]}`);
        }
        const frames: Texture[] = [];
        for (let s = 0; s < 16; s++) {
          const row = enemyRowForSector(p20.directionOrder, s);
          for (let f = 0; f < p20.cols; f++) {
            frames.push(
              new Texture({
                source: tex.source,
                frame: new Rectangle(f * cw, row * ch, cw, ch),
              }),
            );
          }
        }
        const anim: BossFrameRule = { clip: mercClip, frames: p20.frames, ticksPerFrame: p20.ticksPerFrame, loop: p20.loop };
        clips.set(clip, { meta: cm, base: tex, frames, frameCount: p20.cols, anim });
        continue;
      }
      const om = meta.clips[clip];
      if (!om) continue;
      const otex = await decode(`${base}${om.file}`, om, timeoutMs);
      const ocw = om.cell[0];
      const och = om.cell[1];
      const oframes: Texture[] = [];
      for (let s = 0; s < 16; s++) {
        const col = s % om.cols;
        const row = Math.floor(s / om.cols);
        oframes.push(
          new Texture({
            source: otex.source,
            frame: new Rectangle(col * ocw, row * och, ocw, och),
          }),
        );
      }
      clips.set(clip, { meta: om, base: otex, frames: oframes });
    }
    if (!clips.has('walk')) throw new Error('manifest has no walk clip');
    return clips;
  } catch (err) {
    console.warn(`[paket20] ${unit} merc sheets unavailable, using anim.json fallback:`, err);
    for (const c of clips.values()) {
      for (const f of c.frames) f.destroy(false);
      c.base.destroy(true);
    }
    return null;
  }
}

/**
 * Paket20 Redmarsh NPCs (Claim 5, task 031): Hale, Tull, Zahra get new 16-dir cw
 * idle (4 frames) + walk (8 frames) sheets, while keeping any existing anim.json
 * action clips (e.g. paket12-079 Hale attack) in the same atlas.
 * Returns null when any paket20 sheet cannot be decoded -> caller falls back to anim.json.
 */
async function loadPaket20NpcClips(
  unit: string,
  actor: Paket20NpcActor,
  meta: Paket12UnitMeta,
  base: string,
  decode: (url: string, meta: Paket12ClipMeta, timeoutMs: number) => Promise<Texture>,
  timeoutMs: number,
): Promise<Map<Paket12ClipName, Paket12ClipFrames> | null> {
  const clips = new Map<Paket12ClipName, Paket12ClipFrames>();
  const [cw, ch] = actor.cell;
  try {
    for (const clip of PAKET12_CLIP_NAMES) {
      const npcClip: Paket20NpcClipName | undefined = clip === 'walk' || clip === 'idle' ? clip : undefined;
      const p20 = npcClip ? actor.clips[npcClip] : undefined;
      if (p20 && npcClip) {
        const cm: Paket12ClipMeta = {
          file: p20.file,
          sheet: [p20.cols * cw, p20.rows * ch],
          cell: [cw, ch],
          pivot: [p20.pivot[0], p20.pivot[1]],
          baseline: p20.nativeBaseline,
          cols: p20.cols,
          rows: p20.rows,
        };
        const tex = await decode(`${base}${cm.file}`, cm, timeoutMs);
        const texW = Math.round(tex.width);
        const texH = Math.round(tex.height);
        if (texW !== cm.sheet[0] || texH !== cm.sheet[1]) {
          tex.destroy(true);
          throw new Error(`sheet ${texW}x${texH} != manifest ${cm.sheet[0]}x${cm.sheet[1]}`);
        }
        const frames: Texture[] = [];
        for (let s = 0; s < 16; s++) {
          const row = enemyRowForSector(p20.directionOrder, s);
          for (let f = 0; f < p20.cols; f++) {
            frames.push(
              new Texture({
                source: tex.source,
                frame: new Rectangle(f * cw, row * ch, cw, ch),
              }),
            );
          }
        }
        const anim: BossFrameRule = { clip: npcClip, frames: p20.frames, ticksPerFrame: p20.ticksPerFrame, loop: p20.loop };
        clips.set(clip, { meta: cm, base: tex, frames, frameCount: p20.cols, anim });
        continue;
      }
      const om = meta.clips[clip];
      if (!om) continue;
      const otex = await decode(`${base}${om.file}`, om, timeoutMs);
      const ocw = om.cell[0];
      const och = om.cell[1];
      const oframes: Texture[] = [];
      for (let s = 0; s < 16; s++) {
        const col = s % om.cols;
        const row = Math.floor(s / om.cols);
        oframes.push(
          new Texture({
            source: otex.source,
            frame: new Rectangle(col * ocw, row * och, ocw, och),
          }),
        );
      }
      clips.set(clip, { meta: om, base: otex, frames: oframes });
    }
    if (!clips.has('walk') || !clips.has('idle')) throw new Error('manifest missing walk/idle clip');
    return clips;
  } catch (err) {
    console.warn(`[paket20] ${unit} npc sheets unavailable, using anim.json fallback:`, err);
    for (const c of clips.values()) {
      for (const f of c.frames) f.destroy(false);
      c.base.destroy(true);
    }
    return null;
  }
}

/**
 * Paket19 multi-frame Voss sheets (walk 8 / attack 4 / hurt 2 / death 4 frames x 16 dirs).
 * Returns null when any of the four sheets cannot be decoded, so the caller falls back to
 * the old paket13/paket12 clips from anim.json.
 */
async function loadPaket19VossClips(
  unit: string,
  base: string,
  decode: (url: string, meta: Paket12ClipMeta, timeoutMs: number) => Promise<Texture>,
  timeoutMs: number,
): Promise<Map<Paket12ClipName, Paket12ClipFrames> | null> {
  const clips = new Map<Paket12ClipName, Paket12ClipFrames>();
  const [cw, ch] = PAKET19_VOSS_ANIM.cell;
  try {
    for (const clip of PAKET19_VOSS_CLIP_NAMES) {
      const cm: Paket12ClipMeta = {
        file: PAKET19_VOSS_ANIM.clips[clip].file,
        sheet: vossSheetSize(PAKET19_VOSS_ANIM.clips[clip]),
        cell: [cw, ch],
        pivot: [PAKET19_VOSS_ANIM.pivot[0], PAKET19_VOSS_ANIM.pivot[1]],
        baseline: PAKET19_VOSS_ANIM.baseline,
        cols: PAKET19_VOSS_ANIM.clips[clip].cols,
        rows: PAKET19_VOSS_ANIM.clips[clip].rows,
      };
      const tex = await decode(`${base}${cm.file}`, cm, timeoutMs);
      const texW = Math.round(tex.width);
      const texH = Math.round(tex.height);
      if (texW !== cm.sheet[0] || texH !== cm.sheet[1]) {
        tex.destroy(true);
        throw new Error(`sheet ${texW}x${texH} != manifest ${cm.sheet[0]}x${cm.sheet[1]}`);
      }
      const frames: Texture[] = [];
      for (let s = 0; s < 16; s++) {
        const row = vossRowForSector(s);
        for (let f = 0; f < cm.cols; f++) {
          frames.push(
            new Texture({
              source: tex.source,
              frame: new Rectangle(f * cw, row * ch, cw, ch),
            }),
          );
        }
      }
      clips.set(clip, { meta: cm, base: tex, frames, frameCount: cm.cols });
    }
    return clips;
  } catch (err) {
    console.warn(`[paket19] ${unit} multi-frame Voss sheets unavailable, using paket13/paket12 fallback:`, err);
    for (const c of clips.values()) {
      for (const f of c.frames) f.destroy(false);
      c.base.destroy(true);
    }
    return null;
  }
}

/** Load (once) and cache the keyed 16-dir atlas for one paket12 unit. */
export function loadPaket12Atlas(
  unit: string,
  timeoutMs = DEFAULT_LOAD_TIMEOUT_MS,
): Promise<Paket12Atlas | null> {
  const cached = atlasCache.get(unit);
  if (cached) return Promise.resolve(cached);
  const pending = atlasPending.get(unit);
  if (pending) return pending;
  const meta = paket12UnitMeta(unit);
  const enemy20 = paket20EnemyActorByUnit(unit);
  if (!meta && !enemy20) return Promise.resolve(null);
  const base = import.meta.env?.BASE_URL ?? '/';
  const decode = paket12SheetDecoder ?? defaultSheetDecoder();
  const boss20 = paket20BossActorByUnit(unit);
  const merc20 = paket20MercActorByUnit(unit);
  const npc20 = paket20NpcActorByUnit(unit);
  const promise = (async () => {
    // Paket20 Claim 4: 16 Act 1 enemy families use the new 16-dir sheets (walk for all 16,
    // attack/death/hurt for 8); families without action sheets keep only walk here and the
    // sprite falls back to the paket6 2-dir EnemyAnimSprite for actions. Any decode failure
    // returns null so the renderer falls back to paket6/legacy.
    if (enemy20) {
      const clips20 = await loadPaket20EnemyClips(unit, enemy20, base, decode, timeoutMs);
      return clips20 ? new Paket12Atlas(unit, clips20) : null;
    }
    if (!meta) return null;
    // Paket20 Claim 4: the 4 mercenaries with a new walk sheet keep their anim.json action clips.
    if (merc20) {
      const clips20 = await loadPaket20MercClips(unit, merc20, meta, base, decode, timeoutMs);
      if (clips20) return new Paket12Atlas(unit, clips20);
    }
    // Paket20 Claim 5: Redmarsh NPCs (hale, tull, zahra) keep any existing anim.json action clips.
    if (npc20) {
      const clips20 = await loadPaket20NpcClips(unit, npc20, meta, base, decode, timeoutMs);
      if (clips20) return new Paket12Atlas(unit, clips20);
    }
    // Paket20 Claim 3: six bosses use the new multi-frame 16-dir sheets (walk for all six,
    // attack/death/hurt for Voss & Gorrathul; other clips stay from anim.json when merged).
    if (boss20) {
      const clips20 = await loadPaket20BossClips(unit, boss20, meta, base, decode, timeoutMs);
      if (clips20) return new Paket12Atlas(unit, clips20);
    }
    // Paket19 Claim 1 (fallback for Voss when paket20 is missing): Matriarch Voss uses the
    // paket19 multi-frame sheets when present; any missing/failed sheet falls back to the
    // old anim.json clips below.
    if (unit === PAKET19_VOSS_UNIT) {
      const vossClips = await loadPaket19VossClips(unit, base, decode, timeoutMs);
      if (vossClips) return new Paket12Atlas(unit, vossClips);
    }
    const clips = new Map<Paket12ClipName, Paket12ClipFrames>();
    for (const clip of PAKET12_CLIP_NAMES) {
      const cm = meta.clips[clip];
      if (!cm) continue;
      const tex = await decode(`${base}${cm.file}`, cm, timeoutMs);
      const texW = Math.round(tex.width);
      const texH = Math.round(tex.height);
      const cw = cm.cell[0];
      const ch = cm.cell[1];
      if (texW !== cm.sheet[0] || texH !== cm.sheet[1]) {
        console.warn(`[paket12] ${unit}/${clip}: sheet ${texW}x${texH} != manifest ${cm.sheet[0]}x${cm.sheet[1]}`);
      }
      const frames: Texture[] = [];
      for (let s = 0; s < 16; s++) {
        const col = s % cm.cols;
        const row = Math.floor(s / cm.cols);
        frames.push(new Texture({
          source: tex.source,
          frame: new Rectangle(col * cw, row * ch, cw, ch),
        }));
      }
      clips.set(clip, { meta: cm, base: tex, frames });
    }
    if (clips.size === 0) return null;
    return new Paket12Atlas(unit, clips);
  })()
    .then((atlas) => {
      atlasPending.delete(unit);
      if (atlas) atlasCache.set(unit, atlas);
      return atlas;
    })
    .catch((err) => {
      atlasPending.delete(unit);
      console.warn(`[paket12] ${unit} unavailable:`, err);
      return null;
    });
  atlasPending.set(unit, promise);
  return promise;
}

export function releasePaket12Atlas(unit: string): boolean {
  const atlas = atlasCache.get(unit);
  if (!atlas) return false;
  atlasCache.delete(unit);
  atlas.destroy();
  return true;
}

export function releaseAllPaket12Atlases(): void {
  for (const atlas of atlasCache.values()) atlas.destroy();
  atlasCache.clear();
  atlasPending.clear();
}

export type Paket12ResolvedClip = 'walk' | 'idle' | 'attack' | 'hit' | 'death' | 'special';

export interface Paket12ClipSelection {
  requestedClip: string;
  clip: Paket12ResolvedClip;
  fallback: boolean;
}

/**
 * Map a sim pose onto the available clips of a paket12 unit.
 * Idle-capable NPCs use `idle` when standing; combat actors stay on `walk` cell 0 when standing.
 */
export function resolvePaket12Clip(
  has: (clip: Paket12ClipName) => boolean,
  pose: { clip: string } | undefined,
  moving: boolean,
  opts?: { special?: boolean },
): Paket12ClipSelection {
  // A held special/roar pose never masks the death clip.
  const special = Boolean(opts?.special) && has('special') && pose?.clip !== 'die';
  const requestedClip = special ? 'special' : pose?.clip ?? (moving ? 'walk' : 'stand');
  const pick = (clip: Paket12ResolvedClip, req = requestedClip): Paket12ClipSelection => ({
    requestedClip: req,
    clip,
    fallback: clip !== req && !(req === 'stand' && clip === 'walk') && !(req === 'walk' && clip === 'idle'),
  });
  if (special) return pick('special');
  if (requestedClip === 'cast') {
    if (has('special')) return pick('special', requestedClip === 'cast' ? 'special' : requestedClip);
    if (has('attack')) return pick('attack');
    return pick('walk');
  }
  if (requestedClip === 'attack') {
    if (has('attack')) return pick('attack');
    if (has('special')) return pick('special');
    return pick('walk');
  }
  if (requestedClip === 'hurt') {
    if (has('hit')) return pick('hit');
    if (has('attack')) return pick('attack');
    return pick('walk');
  }
  if (requestedClip === 'die') {
    if (has('death')) return pick('death');
    if (has('hit')) return pick('hit');
    return pick('walk');
  }
  if (requestedClip === 'block') {
    if (has('attack')) return pick('attack');
    if (has('hit')) return pick('hit');
    return pick('idle', requestedClip === 'block' ? 'block' : requestedClip);
  }
  if (requestedClip === 'walk') {
    if (moving || !has('idle')) return pick('walk');
    return pick('idle', requestedClip === 'walk' ? 'walk' : requestedClip);
  }
  // stand / anything else
  if (has('idle')) return pick('idle');
  return pick('walk');
}

export interface Paket12UpdateOpts {
  statusTint?: number;
  stone?: boolean;
  reducedMotion?: boolean;
}

/** 16-direction animated actor sprite with additive hit-flash silhouette. Uniform scale only. */
export class Paket12AnimSprite extends Container {
  readonly sprite = new Sprite();
  private readonly flash = new Sprite();
  private frameKey = '';
  private requestedClip = 'stand';
  private resolvedClip: Paket12ResolvedClip = 'walk';
  private fallback = false;
  private flashAlpha = 0;
  private flashLastTick = -1;
  private prevClip = '';
  private sector = -1;
  private animFrame = 0;
  private lastTick = -1;
  private tickAnchorNow = -1;
  private baseScale: number;
  private specialUntilTick = -1;
  private currentTint = 0xffffff;
  /** Optional paket6 2-dir fallback for action clips missing from a walk-only paket20 enemy atlas. */
  private legacyProvider: (() => EnemyAnimAtlas | undefined) | null = null;
  private legacyRoot: Container | null = null;
  private legacyEnemy: EnemyAnimSprite | null = null;
  private usingLegacy = false;

  constructor(
    readonly atlas: Paket12Atlas,
    readonly displayCellPx: number,
    legacyProvider?: () => EnemyAnimAtlas | undefined,
  ) {
    super();
    this.legacyProvider = legacyProvider ?? null;
    this.baseScale = displayCellPx / atlas.cell[0];
    this.sprite.anchor.set(atlas.pivot[0] / atlas.cell[0], atlas.pivot[1] / atlas.cell[1]);
    this.flash.anchor.copyFrom(this.sprite.anchor);
    this.flash.blendMode = 'add';
    this.flash.tint = 0xffffff;
    this.flash.visible = false;
    this.addChild(this.sprite, this.flash);
    const first = atlas.frame(atlas.hasClip('idle') ? 'idle' : 'walk', 0);
    if (first) {
      this.setPlacement(first.meta);
      this.sprite.texture = first.texture;
      this.flash.texture = first.texture;
    }
    this.scale.set(this.baseScale, this.baseScale);
  }

  /** Attach (or replace) the paket6 fallback provider used for action clips missing in the atlas. */
  setLegacyEnemyProvider(provider: (() => EnemyAnimAtlas | undefined) | null): void {
    this.legacyProvider = provider;
  }

  private setPlacement(meta: Paket12ClipMeta): void {
    this.sprite.anchor.set(meta.pivot[0] / meta.cell[0], meta.pivot[1] / meta.cell[1]);
    this.flash.anchor.copyFrom(this.sprite.anchor);
    // Uniform per-clip scale: one display box (displayCellPx) regardless of the sheet's
    // native cell size, so mixed atlases (paket20 384/400 walk + legacy 400/512 clips)
    // keep every clip at the same visual figure height.
    this.baseScale = this.displayCellPx / meta.cell[0];
  }

  /** Hold the `special` pose for `ticks` sim ticks (boss roar / phase-change callout). */
  triggerSpecial(nowTick: number, ticks = 24): void {
    if (this.atlas.hasClip('special')) this.specialUntilTick = nowTick + Math.max(1, ticks);
  }

  get headOffsetY(): number {
    return this.displayCellPx * 0.87 * Math.abs(this.scale.y);
  }

  get bodyRadiusX(): number {
    return this.displayCellPx * 0.24 * Math.abs(this.scale.x);
  }

  update(
    tick: number,
    moving: boolean,
    dir: number,
    pose: AnimationPose | undefined,
    opts: Paket12UpdateOpts = {},
  ): void {
    const sector = dir16SectorForSimDir(dir);
    const special = this.specialUntilTick >= 0 && tick <= this.specialUntilTick;
    if (this.specialUntilTick >= 0 && !special) this.specialUntilTick = -1;
    // Walk-only paket20 enemy atlases (no attack/hit/death/special): action poses delegate to
    // the paket6 2-dir EnemyAnimSprite when its atlas is available; walk/idle stay 16-dir.
    const legacyAtlas = this.legacyProvider?.();
    const requested = special ? 'special' : pose?.clip ?? (moving ? 'walk' : 'stand');
    const actionRequested =
      special || requested === 'attack' || requested === 'cast' || requested === 'hurt' || requested === 'die' || requested === 'block';
    const atlasServesAction = special
      ? this.atlas.hasClip('special')
      : requested === 'attack' || requested === 'block'
        ? this.atlas.hasClip('attack') || this.atlas.hasClip('special')
        : requested === 'cast'
          ? this.atlas.hasClip('special') || this.atlas.hasClip('attack')
          : requested === 'hurt'
            ? this.atlas.hasClip('hit') || this.atlas.hasClip('attack')
            : requested === 'die'
              ? this.atlas.hasClip('death') || this.atlas.hasClip('hit')
              : true;
    if (legacyAtlas && actionRequested && !atlasServesAction) {
      if (!this.legacyRoot || !this.legacyEnemy || this.legacyEnemy.atlas !== legacyAtlas) {
        if (this.legacyRoot) {
          this.removeChild(this.legacyRoot);
          this.legacyRoot.destroy({ children: true });
        }
        this.legacyRoot = new Container();
        this.legacyEnemy = new EnemyAnimSprite(legacyAtlas);
        this.legacyRoot.addChild(this.legacyEnemy);
        this.addChild(this.legacyRoot);
      }
      this.usingLegacy = true;
      this.legacyRoot.visible = true;
      this.legacyRoot.scale.set(1 / this.baseScale, 1 / this.baseScale);
      this.legacyEnemy.update(tick, moving, dir, pose, opts.statusTint ?? 0, opts.stone ?? false);
      this.requestedClip = requested;
      this.resolvedClip =
        requested === 'attack' || requested === 'block'
          ? 'attack'
          : requested === 'cast'
            ? 'special'
            : requested === 'hurt'
              ? 'hit'
              : requested === 'die'
                ? 'death'
                : 'walk';
      this.fallback = false;
      this.animFrame = 0;
      this.frameKey = `legacy:${this.legacyEnemy.inspect().frame}`;
      this.sector = sector;
      this.sprite.visible = false;
      this.flash.visible = false;
      this.scale.set(this.baseScale, this.baseScale);
      this.prevClip = this.resolvedClip;
      return;
    }
    this.usingLegacy = false;
    if (this.legacyRoot) this.legacyRoot.visible = false;
    this.sprite.visible = true;
    const sel = resolvePaket12Clip(
      (c) => this.atlas.hasClip(c),
      pose,
      moving,
      special ? { special: true } : undefined,
    );
    this.requestedClip = sel.requestedClip;
    this.resolvedClip = sel.clip;
    this.fallback = sel.fallback;
    // Smooth sub-tick phase (render frame rate) for multi-frame clips; 40 ms = 25 Hz sim tick.
    const now = typeof performance !== 'undefined' && typeof performance.now === 'function' ? performance.now() : -1;
    if (now >= 0) {
      if (this.lastTick !== tick || this.tickAnchorNow < 0) {
        this.tickAnchorNow = now;
        this.lastTick = tick;
      }
    }
    const frac = now >= 0 && this.tickAnchorNow >= 0 ? Math.max(0, Math.min(1, (now - this.tickAnchorNow) / 40)) : 0;
    const clock = tick + frac;
    const fc = this.atlas.frameCount(sel.clip);
    let animFrame = 0;
    if (fc > 1) {
      const rule = this.atlas.animRule(sel.clip);
      animFrame = rule
        ? bossFrameIndex(rule, moving, (pose?.age ?? 0) + frac, clock, pose?.clip)
        : vossFrameIndex(sel.clip as 'walk' | 'attack' | 'hit' | 'death', moving, (pose?.age ?? 0) + frac, clock, pose?.clip);
    }
    this.animFrame = animFrame;
    const key = fc > 1 ? `${sel.clip}/${sector}#${animFrame}` : `${sel.clip}/${sector}`;
    if (key !== this.frameKey) {
      const f = this.atlas.frame(sel.clip, sector, animFrame);
      if (f) {
        this.setPlacement(f.meta);
        this.sprite.texture = f.texture;
        this.flash.texture = f.texture;
      }
      this.frameKey = key;
      this.sector = sector;
    }

    const hurtStart = sel.clip === 'hit' && this.prevClip !== 'hit';
    if (hurtStart && !opts.stone) {
      this.flashAlpha = 0.85;
      this.flashLastTick = tick;
    }
    if (this.flashAlpha > 0.02 && !opts.stone) {
      const dt = this.flashLastTick >= 0 ? tick - this.flashLastTick : 0;
      this.flashAlpha = hitFlashDecay(this.flashAlpha, dt);
      this.flashLastTick = tick;
    }
    if (this.flashAlpha <= 0.02 || opts.stone) this.flashAlpha = 0;

    // Uniform scale only: no per-frame or per-clip rescale.
    this.scale.set(this.baseScale, this.baseScale);
    this.flash.visible = this.flashAlpha > 0.02;
    this.flash.alpha = this.flashAlpha;
    if (this.flash.visible) this.flash.position.copyFrom(this.sprite.position);

    const tint = opts.stone ? 0x8a8a8a : opts.statusTint && opts.statusTint > 0 ? opts.statusTint : 0xffffff;
    if (this.sprite.tint !== tint) this.sprite.tint = tint;
    this.currentTint = tint;
    this.prevClip = sel.clip;
  }

  inspect() {
    return {
      kind: 'paket12-actor',
      unit: this.atlas.unit,
      frame: this.frameKey,
      sector: this.sector,
      animFrame: this.animFrame,
      frameCount: this.usingLegacy ? 1 : this.atlas.frameCount(this.resolvedClip),
      requestedClip: this.requestedClip,
      resolvedClip: this.resolvedClip,
      fallback: this.fallback,
      legacy: this.usingLegacy,
      baseScale: this.baseScale,
      displayCellPx: this.displayCellPx,
      color: this.currentTint,
      flash: this.flash.visible,
      visible: this.visible,
    };
  }
}

/** Pool of paket12 16-dir town NPC sprites for the atlas overlay (idle/walk + patrol direction). */
export class Paket12TownPool {
  readonly container = new Container();
  private readonly pool: Paket12AnimSprite[] = [];
  private used = 0;

  constructor() {
    this.container.eventMode = 'none';
    this.container.sortableChildren = true;
  }

  beginFrame(): void {
    this.used = 0;
  }

  /** Draw one NPC for this frame; returns false when its atlas is not loaded yet. */
  draw(
    atlas: Paket12Atlas,
    x: number,
    y: number,
    tickSec: number,
    moving: boolean,
    dir16: number,
    opts?: { scaleMul?: number; zIndex?: number; alpha?: number; clip?: 'idle' | 'attack' | 'special' },
  ): boolean {
    let s = this.pool[this.used];
    if (!s || s.atlas !== atlas) {
      s?.destroy({ children: true });
      s = new Paket12AnimSprite(atlas, PAKET12_DISPLAY_PX.townnpc * (opts?.scaleMul ?? 1));
      this.pool[this.used] = s;
      this.container.addChild(s);
    }
    this.used++;
    // Routine activity clips: attack -> 'attack', special -> 'cast' (maps to special/attack in resolvePaket12Clip).
    // When the atlas has neither special nor attack, leave pose undefined so the NPC plays its idle loop.
    const pose =
      !moving && opts?.clip === 'attack' && (atlas.hasClip('attack') || atlas.hasClip('special'))
        ? ({ clip: 'attack' } as unknown as AnimationPose)
        : !moving && opts?.clip === 'special' && (atlas.hasClip('special') || atlas.hasClip('attack'))
          ? ({ clip: 'cast' } as unknown as AnimationPose)
          : undefined;
    s.update(Math.round(tickSec * 25), moving, dir16, pose, {});
    s.position.set(x, y);
    s.zIndex = opts?.zIndex ?? y;
    s.alpha = opts?.alpha ?? 1;
    s.visible = true;
    return true;
  }

  endFrame(): void {
    for (let i = this.used; i < this.pool.length; i++) this.pool[i]!.visible = false;
  }
}
