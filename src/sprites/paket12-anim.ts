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
  frames: Texture[];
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

  /** Texture for one 16-dir cell of a clip. Sector = DIR16_SECTORS index (0=S .. 15=SSW). */
  frame(clip: Paket12ClipName, sector: number): { texture: Texture; meta: Paket12ClipMeta } | null {
    const c = this.clips.get(clip);
    if (!c) return null;
    const s = ((Math.round(sector) % 16) + 16) % 16;
    const frame = c.frames[s]!;
    return { texture: frame, meta: c.meta };
  }

  destroy(): void {
    for (const c of this.clips.values()) {
      for (const f of c.frames) f.destroy(false);
      c.base.destroy(true);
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
  if (!meta) return Promise.resolve(null);
  const base = import.meta.env?.BASE_URL ?? '/';
  const decode = paket12SheetDecoder ?? defaultSheetDecoder();
  const promise = (async () => {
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
  private readonly baseScale: number;
  private specialUntilTick = -1;
  private currentTint = 0xffffff;

  constructor(readonly atlas: Paket12Atlas, readonly displayCellPx: number) {
    super();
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

  private setPlacement(meta: Paket12ClipMeta): void {
    this.sprite.anchor.set(meta.pivot[0] / meta.cell[0], meta.pivot[1] / meta.cell[1]);
    this.flash.anchor.copyFrom(this.sprite.anchor);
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
    const sel = resolvePaket12Clip(
      (c) => this.atlas.hasClip(c),
      pose,
      moving,
      special ? { special: true } : undefined,
    );
    this.requestedClip = sel.requestedClip;
    this.resolvedClip = sel.clip;
    this.fallback = sel.fallback;
    const key = `${sel.clip}/${sector}`;
    if (key !== this.frameKey) {
      const f = this.atlas.frame(sel.clip, sector);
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
      requestedClip: this.requestedClip,
      resolvedClip: this.resolvedClip,
      fallback: this.fallback,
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
    const pose =
      !moving && opts?.clip === 'attack'
        ? ({ clip: 'attack' } as unknown as AnimationPose)
        : !moving && opts?.clip === 'special'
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
