import { Container, Rectangle, Sprite, Texture } from 'pixi.js';
import bossManifest from '../../public/art/paket6/boss-anim.json' with { type: 'json' };
import type { AnimationPose } from './combat-animation';
import { DEFAULT_LOAD_TIMEOUT_MS } from './load-pool';
import { hitFlashDecay } from './units';

export interface BossArtFrames {
  idle: string;
  walk: string;
  attack: string[];
  roar: string;
  phase2: string;
  death: string;
}

export interface BossArtDef {
  slug: string;
  cell: number;
  scale: number;
  cellSize: number;
  pivot: [number, number];
  frames: BossArtFrames;
  dataIds: string[];
  liveInMaps: string | null;
  status: 'live' | 'data-only' | 'missing-data';
  note: string;
}

export interface BossAnimManifest {
  version: number;
  paket: number;
  baseCellPx: number;
  pivot: [number, number];
  cellSize: number;
  source: string;
  decodedSheets: string[];
  slots: Array<{ slug: string; cell: number; scale: number }>;
  bosses: Record<string, BossArtDef>;
  bindings: Record<string, string>;
  liveInMaps: Record<string, string>;
  dataOnly: Record<string, string>;
  missingData: Record<string, string>;
  noPaket6ArtBosses: string[];
  missingCells: Array<{ sheet: string; cell: number; file: string; opaque_px: number; reason: string }>;
  declaredSlugs: string[];
}

export const BOSS_ANIM = bossManifest as unknown as BossAnimManifest;
/** The 12 paket-6 boss art slugs (with decoded idle/walk/attack/roar/phase2/death frames). */
export const PAKET6_BOSS_SLUGS: readonly string[] = Object.keys(BOSS_ANIM.bosses);

/** Resolve a data boss id (unit family / super-unique id / bosses.json id) to a paket-6 boss slug. */
export function bossSlugForDataId(id: string | null | undefined): string | undefined {
  if (!id) return undefined;
  const key = id.trim().toLowerCase();
  if (BOSS_ANIM.bosses[key]) return key;
  return BOSS_ANIM.bindings[key];
}

/** Resolve a data boss id to its paket-6 boss art definition, or undefined when the boss keeps legacy art. */
export function bossAnimArt(id: string | null | undefined): BossArtDef | undefined {
  const slug = bossSlugForDataId(id);
  return slug ? BOSS_ANIM.bosses[slug] : undefined;
}

export type BossResolvedClip = 'idle' | 'walk' | 'attack' | 'roar' | 'phase2' | 'die';

export interface BossFrameSelection {
  requestedClip: string;
  resolvedClip: BossResolvedClip;
  frameIndex: number;
  frameKey: string;
  rel: string;
  phase2: boolean;
  roaring: boolean;
  fallback: boolean;
}

/**
 * Map a sim animation pose onto the paket-6 boss frames.
 *  - stand / cast / hurt / block -> idle frame, or the phase-2 frame once phase 2 is active
 *  - walk   -> the authored walk pose (single uniform frame per boss)
 *  - attack -> wind-up on sim frames 0-1, impact on frames 2-3 (impact lands on hit tick)
 *  - roar   -> roar frame while a roar window is active (intro / aggro / phase change)
 *  - die    -> death frame (held while the corpse remains)
 * Only decoded cells 1..12 are referenced; the empty R4 cells 13..16 are never wired.
 */
export function resolveBossFrame(
  art: BossArtDef,
  pose: { clip: string; frame: number } | undefined,
  opts: { moving: boolean; phase2: boolean; roaring: boolean },
): BossFrameSelection {
  const frames = art.frames;
  const requestedClip = pose?.clip ?? (opts.moving ? 'walk' : 'stand');
  const simFrame = Math.max(0, pose?.frame ?? 0);
  const pick = (clip: BossResolvedClip, index: number, key: string, rel: string, fallback = false): BossFrameSelection => ({
    requestedClip,
    resolvedClip: clip,
    frameIndex: index,
    frameKey: `${clip}/${key}/${index}`,
    rel,
    phase2: opts.phase2,
    roaring: opts.roaring,
    fallback,
  });
  if (requestedClip === 'die') return pick('die', 0, 'death', frames.death);
  if (opts.roaring) return pick('roar', 0, 'roar', frames.roar);
  if (requestedClip === 'attack' || requestedClip === 'cast') {
    if (frames.attack.length >= 2) {
      const impact = simFrame >= 2;
      return pick('attack', impact ? 1 : 0, impact ? 'impact' : 'windup', frames.attack[impact ? 1 : 0]!, false);
    }
    if (frames.attack.length === 1) return pick('attack', 0, 'windup', frames.attack[0]!);
  }
  // Once phase 2 opens, the awakened pose is the boss's base look for idle and walk
  // (there is no separate phase-2 walk sheet; attacks keep the authored attack frames).
  if (opts.phase2) return pick('phase2', 0, 'phase2', frames.phase2, requestedClip !== 'stand' && requestedClip !== 'phase2');
  if (requestedClip === 'walk' && opts.moving) return pick('walk', 0, 'walk', frames.walk);
  return pick('idle', 0, 'idle', frames.idle, requestedClip !== 'stand' && requestedClip !== 'idle');
}

const ATLAS_W = 2048;
const ATLAS_H = 1024;
const ATLAS_COLS = 5;
const ATLAS_CELL = 400;

function loadImage(url: string, timeoutMs: number): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    let settled = false;
    const done = (err: Error | null): void => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (err) reject(err);
      else resolve(img);
    };
    const timer = timeoutMs > 0 && Number.isFinite(timeoutMs)
      ? setTimeout(() => done(new Error(`Timeout after ${timeoutMs}ms: ${url}`)), timeoutMs)
      : undefined;
    img.onload = () => done(null);
    img.onerror = () => done(new Error(`Failed to load boss frame ${url}`));
    img.src = url;
  });
}

/** One GPU texture (2048x1024 canvas, 7 uniform 400px cells) for one paket-6 boss. */
export class BossAnimAtlas {
  readonly frames: Map<string, Texture>;
  readonly rels: readonly string[];

  constructor(
    readonly slug: string,
    readonly art: BossArtDef,
    frames: Map<string, Texture>,
    readonly source: Texture,
  ) {
    this.frames = frames;
    this.rels = [...frames.keys()];
  }

  textureFor(rel: string): Texture | undefined {
    return this.frames.get(rel);
  }

  destroy(): void {
    this.frames.clear();
    this.source.destroy(true);
  }
}

export function uniqueBossFramePaths(art: BossArtDef): string[] {
  const out: string[] = [];
  const add = (rel: string | undefined): void => {
    if (rel && !out.includes(rel)) out.push(rel);
  };
  add(art.frames.idle);
  add(art.frames.walk);
  for (const rel of art.frames.attack) add(rel);
  add(art.frames.roar);
  add(art.frames.phase2);
  add(art.frames.death);
  return out;
}

export async function loadBossAnimAtlas(
  idOrSlug: string,
  timeoutMs = DEFAULT_LOAD_TIMEOUT_MS,
): Promise<BossAnimAtlas> {
  const art = bossAnimArt(idOrSlug);
  if (!art) throw new Error(`No paket-6 boss art for ${idOrSlug}`);
  if (typeof document === 'undefined' || typeof Image === 'undefined') {
    throw new Error(`Boss atlas ${art.slug} needs a DOM`);
  }
  const rels = uniqueBossFramePaths(art);
  if (rels.length > ATLAS_COLS * 2) throw new Error(`Boss ${art.slug}: ${rels.length} frames exceed 5x2 atlas`);
  const base = `${import.meta.env.BASE_URL ?? '/'}`;
  // Load one cell at a time: parallel decode of many 400px PNGs can exhaust the
  // Chromium page's resource budget (ERR_INSUFFICIENT_RESOURCES).
  const images: HTMLImageElement[] = [];
  for (const rel of rels) images.push(await loadImage(`${base}${rel}`, timeoutMs));
  const canvas = document.createElement('canvas');
  canvas.width = ATLAS_W;
  canvas.height = ATLAS_H;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  for (let i = 0; i < images.length; i++) {
    ctx.drawImage(images[i]!, (i % ATLAS_COLS) * ATLAS_CELL, Math.floor(i / ATLAS_COLS) * ATLAS_CELL, ATLAS_CELL, ATLAS_CELL);
  }
  const baseTexture = Texture.from(canvas);
  baseTexture.source.scaleMode = 'linear';
  const frames = new Map<string, Texture>();
  rels.forEach((rel, i) => {
    frames.set(rel, new Texture({
      source: baseTexture.source,
      frame: new Rectangle((i % ATLAS_COLS) * ATLAS_CELL, Math.floor(i / ATLAS_COLS) * ATLAS_CELL, ATLAS_CELL, ATLAS_CELL),
    }));
  });
  return new BossAnimAtlas(art.slug, art, frames, baseTexture);
}

/**
 * Two-direction (right art, mirrored for left) animated boss sprite for paket 6.
 * Uniform 400px cell, pivot [200,400] from the manifest, one uniform per-boss scale —
 * never re-scaled per frame. Used in place of the legacy 16-direction UnitSprite for
 * data bosses that have paket-6 boss art; story bosses without paket-6 cells keep their
 * existing UnitAtlas.
 */
export class BossAnimSprite extends Container {
  readonly sprite = new Sprite();
  private readonly flash = new Sprite();
  private frameKey = '';
  private frameRel = '';
  private requestedClip = 'stand';
  private resolvedClip: BossResolvedClip = 'idle';
  private fallback = false;
  private facing = 1;
  private flashAlpha = 0;
  private flashLastTick = -1;
  private prevResolved = '';
  private tick = 0;
  private phase: 1 | 2 = 1;
  private roarUntilTick = -1;
  private readonly baseScale: number;

  constructor(readonly atlas: BossAnimAtlas, scaleMul = 1) {
    super();
    const art = atlas.art;
    this.baseScale = (BOSS_ANIM.baseCellPx / art.cellSize) * art.scale * scaleMul;
    const anchorX = art.pivot[0] / art.cellSize;
    const anchorY = art.pivot[1] / art.cellSize;
    this.sprite.anchor.set(anchorX, anchorY);
    this.flash.anchor.set(anchorX, anchorY);
    this.flash.blendMode = 'add';
    this.flash.tint = 0xffffff;
    this.flash.visible = false;
    this.addChild(this.sprite, this.flash);
    const first = atlas.textureFor(art.frames.idle);
    if (first) {
      this.sprite.texture = first;
      this.flash.texture = first;
      this.frameRel = art.frames.idle;
    }
    this.scale.set(this.baseScale, this.baseScale);
  }

  get art(): BossArtDef {
    return this.atlas.art;
  }

  /** World-pixel offset from feet to the top of the figure (uniform cell pivot). */
  get headOffsetY(): number {
    return this.atlas.art.cellSize * 0.9 * this.scale.y;
  }

  /** Ground selection-ring radius in world pixels, matched to the 400px cell at base scale. */
  get bodyRadiusX(): number {
    return this.atlas.art.cellSize * 0.24 * Math.abs(this.scale.x);
  }

  get currentPhase(): 1 | 2 {
    return this.phase;
  }

  setPhase(phase: 1 | 2): void {
    this.phase = phase;
  }

  /** Hold the roar frame for `ticks` simulation ticks starting at `nowTick`. */
  triggerRoar(nowTick: number, ticks = 24): void {
    this.roarUntilTick = nowTick + Math.max(1, ticks);
  }

  update(
    tick: number,
    moving: boolean,
    dir: number,
    pose: AnimationPose | undefined,
    phase2 = false,
    statusTint = 0,
    stone = false,
  ): void {
    this.tick = tick;
    const dx = Math.cos((dir * Math.PI) / 8);
    if (dx < -0.05) this.facing = -1;
    else if (dx > 0.05) this.facing = 1;
    const roaring = this.roarUntilTick >= 0 && tick <= this.roarUntilTick;
    if (this.roarUntilTick >= 0 && !roaring) this.roarUntilTick = -1;
    this.phase = phase2 ? 2 : 1;

    const sel = resolveBossFrame(this.atlas.art, pose, { moving, phase2, roaring });
    this.requestedClip = sel.requestedClip;
    this.resolvedClip = sel.resolvedClip;
    this.fallback = sel.fallback;
    if (sel.frameKey !== this.frameKey) {
      const tex = this.atlas.textureFor(sel.rel);
      if (tex) {
        this.sprite.texture = tex;
        this.flash.texture = tex;
      }
      this.frameKey = sel.frameKey;
      this.frameRel = sel.rel;
    }

    const hurtStart =
      sel.resolvedClip === 'idle' &&
      sel.requestedClip === 'hurt' &&
      this.prevResolved !== 'hurt';
    if (hurtStart && !stone) {
      this.flashAlpha = 0.85;
      this.flashLastTick = tick;
    }
    if (this.flashAlpha > 0.02 && !stone) {
      const dt = this.flashLastTick >= 0 ? tick - this.flashLastTick : 0;
      this.flashAlpha = hitFlashDecay(this.flashAlpha, dt);
      this.flashLastTick = tick;
    }
    if (this.flashAlpha <= 0.02 || stone) this.flashAlpha = 0;

    // Uniform base scale only: no per-frame rescale/bbox fitting.
    this.scale.set(this.baseScale, this.baseScale);
    this.sprite.scale.x = this.facing;
    this.flash.scale.x = this.facing;
    this.flash.visible = this.flashAlpha > 0.02;
    this.flash.alpha = this.flashAlpha;
    if (this.flash.visible) this.flash.position.copyFrom(this.sprite.position);

    const tint = stone ? 0x8a8a8a : statusTint > 0 ? statusTint : 0xffffff;
    if (this.sprite.tint !== tint) this.sprite.tint = tint;

    this.prevResolved = sel.resolvedClip;
  }

  inspect() {
    return {
      kind: 'paket6-boss',
      unit: this.atlas.slug,
      boss: this.atlas.slug,
      cell: this.atlas.art.cell,
      frame: this.frameKey,
      frameRel: this.frameRel,
      requestedClip: this.requestedClip,
      resolvedClip: this.resolvedClip,
      phase: this.phase,
      phase2: this.phase === 2,
      roaring: this.roarUntilTick >= 0 && this.tick <= this.roarUntilTick,
      fallback: this.fallback,
      facing: this.facing,
      baseScale: this.baseScale,
      headOffsetY: this.headOffsetY,
      bodyRadiusX: this.bodyRadiusX,
      scaleX: this.scale.x,
      scaleY: this.scale.y,
      source: this.atlas.source.source.uid,
      visible: this.visible,
      filters: Boolean(this.sprite.filters),
      color: this.sprite.tint,
      flash: this.flash.visible,
    };
  }
}
