import { Container, Rectangle, Sprite, Texture } from 'pixi.js';
import animManifest from '../../public/art/paket6/enemy-anim.json' with { type: 'json' };
import type { AnimationPose } from './combat-animation';
import { DEFAULT_LOAD_TIMEOUT_MS } from './load-pool';
import { hitFlashDecay, secondaryMotion } from './units';

export interface EnemyArtFrames {
  stand: string;
  walk: string[];
  attack: string[];
  cast: string[];
  hurt: string[];
  die: string[];
}

export interface EnemyFamilyArt {
  family: string;
  act: number;
  cell: number;
  scale: number;
  cellSize: number;
  pivot: [number, number];
  frames: EnemyArtFrames;
  missing: { cast: boolean };
}

export interface EnemyAnimManifest {
  version: number;
  baseCellPx: number;
  pivot: [number, number];
  cellSize: number;
  source: string;
  decodedSheets: string[];
  families: Record<string, EnemyFamilyArt>;
  missingCells: Array<{ sheet: string; cell: number; file: string; opaque_px: number; reason: string }>;
  unmappedFamilies: string[];
}

export const ENEMY_ANIM = animManifest as unknown as EnemyAnimManifest;
/** Family ids with paket-6 animation art (35 of the 44 monster families). */
export const ENEMY_ANIM_FAMILIES: readonly string[] = Object.keys(ENEMY_ANIM.families);

/** Resolve a monster family id (or super-unique family) to its paket-6 animation entry. */
export function enemyFamilyArt(family: string | null | undefined): EnemyFamilyArt | undefined {
  if (!family) return undefined;
  return ENEMY_ANIM.families[family];
}

export type EnemyResolvedClip = 'stand' | 'walk' | 'attack' | 'cast' | 'hurt' | 'die';

export interface EnemyFrameSelection {
  requestedClip: string;
  resolvedClip: EnemyResolvedClip;
  frameIndex: number;
  frameKey: string;
  rel: string;
  fallback: boolean;
}

/**
 * Map a sim animation pose onto the paket-6 enemy frames.
 *  - stand  -> paket-5 standing pose (or first walk frame when no pose exists for that act)
 *  - walk   -> 4 walk frames looped from the 8-frame sim pose
 *  - attack -> wind-up on frames 0-1, impact on frames 2-3 (impact starts on the hit tick)
 *  - cast   -> special-cast frame when the cell exists; otherwise the attack wind-up/impact
 *  - hurt   -> hit frame
 *  - die    -> death frame (held)
 *  - block  -> attack wind-up (enemies never block in the sim)
 * Empty special-cast cells are never referenced: they fall back to attack art.
 */
export function resolveEnemyFrame(
  art: EnemyFamilyArt,
  pose: { clip: string; frame: number } | undefined,
  moving: boolean,
): EnemyFrameSelection {
  const frames = art.frames;
  const requestedClip = pose?.clip ?? (moving ? 'walk' : 'stand');
  const simFrame = Math.max(0, pose?.frame ?? 0);
  const pick = (clip: EnemyResolvedClip, index: number, key: string): EnemyFrameSelection => {
    const list = clip === 'stand' ? [frames.stand] : frames[clip];
    const rel = list[Math.max(0, Math.min(list.length - 1, index))]!;
    return {
      requestedClip,
      resolvedClip: clip,
      frameIndex: index,
      frameKey: `${clip}/${key}/${index}`,
      rel,
      fallback: clip !== requestedClip,
    };
  };
  const attackFrame = (): EnemyFrameSelection => {
    if (frames.attack.length >= 2) {
      const impact = simFrame >= 2;
      return pick('attack', impact ? 1 : 0, impact ? 'impact' : 'windup');
    }
    if (frames.attack.length === 1) return pick('attack', 0, 'windup');
    return pick('stand', 0, 'stand');
  };

  if (requestedClip === 'walk' && frames.walk.length > 0) {
    const n = frames.walk.length;
    return pick('walk', ((simFrame % n) + n) % n, 'loop');
  }
  if (requestedClip === 'attack') return attackFrame();
  if (requestedClip === 'cast') {
    if (frames.cast.length > 0) return pick('cast', 0, 'cast');
    return attackFrame();
  }
  if (requestedClip === 'hurt' && frames.hurt.length > 0) return pick('hurt', 0, 'hit');
  if (requestedClip === 'die' && frames.die.length > 0) return pick('die', 0, 'death');
  if (requestedClip === 'block') return attackFrame();
  return pick('stand', 0, 'stand');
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
    img.onerror = () => done(new Error(`Failed to load enemy frame ${url}`));
    img.src = url;
  });
}

/** One GPU texture (2048x1024 canvas, <=10 uniform 400px cells) for one enemy family. */
export class EnemyAnimAtlas {
  readonly frames = new Map<string, Texture>();
  readonly rels: readonly string[];

  constructor(
    readonly family: string,
    readonly art: EnemyFamilyArt,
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

function uniqueFramePaths(art: EnemyFamilyArt): string[] {
  const out: string[] = [];
  const add = (rel: string | undefined): void => {
    if (rel && !out.includes(rel)) out.push(rel);
  };
  add(art.frames.stand);
  for (const rel of art.frames.walk) add(rel);
  for (const rel of art.frames.attack) add(rel);
  for (const rel of art.frames.cast) add(rel);
  for (const rel of art.frames.hurt) add(rel);
  for (const rel of art.frames.die) add(rel);
  return out;
}

export async function loadEnemyAnimAtlas(
  family: string,
  timeoutMs = DEFAULT_LOAD_TIMEOUT_MS,
): Promise<EnemyAnimAtlas> {
  const art = enemyFamilyArt(family);
  if (!art) throw new Error(`No paket-6 enemy art for family ${family}`);
  if (typeof document === 'undefined' || typeof Image === 'undefined') {
    throw new Error(`Enemy atlas ${family} needs a DOM`);
  }
  const rels = uniqueFramePaths(art);
  if (rels.length > ATLAS_COLS * 2) throw new Error(`Enemy ${family}: ${rels.length} frames exceed 5x2 atlas`);
  const base = `${import.meta.env.BASE_URL ?? '/'}`;
  // Load the <=10 cells one at a time: decoding 10 PNGs in parallel per family across the
  // preload pool can exhaust Chromium's per-page resource budget (ERR_INSUFFICIENT_RESOURCES).
  const images: HTMLImageElement[] = [];
  for (const rel of rels) images.push(await loadImage(`${base}${rel}`, timeoutMs));
  const canvas = document.createElement('canvas');
  canvas.width = ATLAS_W;
  canvas.height = ATLAS_H;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  for (let i = 0; i < images.length; i++) {
    const img = images[i]!;
    ctx.drawImage(img, (i % ATLAS_COLS) * ATLAS_CELL, Math.floor(i / ATLAS_COLS) * ATLAS_CELL, ATLAS_CELL, ATLAS_CELL);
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
  return new EnemyAnimAtlas(family, art, frames, baseTexture);
}

/**
 * Two-direction (right art, mirrored for left) animated enemy sprite for paket 6.
 * Uniform 400px cell, pivot from the manifest, one uniform per-family scale — never
 * re-scaled per frame. Used in place of the legacy 16-direction UnitSprite for families
 * that have decoded paket-6 art; other families keep their existing atlas.
 */
export class EnemyAnimSprite extends Container {
  readonly sprite = new Sprite();
  private readonly flash = new Sprite();
  private frameKey = '';
  private frameRel = '';
  private requestedClip = 'stand';
  private resolvedClip: EnemyResolvedClip = 'stand';
  private fallback = false;
  private facing = 1;
  private flashAlpha = 0;
  private flashLastTick = -1;
  private prevResolved = '';
  private prevFrame = -1;
  private readonly baseScale: number;
  private reducedMotion = false;
  private static nextMotionPhase = 0;
  private readonly motionPhase = (EnemyAnimSprite.nextMotionPhase++ % 8) * 0.7;

  constructor(readonly atlas: EnemyAnimAtlas, scaleMul = 1) {
    super();
    const art = atlas.art;
    this.baseScale = (ENEMY_ANIM.baseCellPx / art.cellSize) * art.scale * scaleMul;
    const anchorX = art.pivot[0] / art.cellSize;
    const anchorY = art.pivot[1] / art.cellSize;
    this.sprite.anchor.set(anchorX, anchorY);
    this.flash.anchor.set(anchorX, anchorY);
    this.flash.blendMode = 'add';
    this.flash.tint = 0xffffff;
    this.flash.visible = false;
    this.addChild(this.sprite, this.flash);
    const first = atlas.textureFor(art.frames.stand);
    if (first) {
      this.sprite.texture = first;
      this.flash.texture = first;
      this.frameRel = art.frames.stand;
    }
    this.scale.set(this.baseScale, this.baseScale);
  }

  get art(): EnemyFamilyArt {
    return this.atlas.art;
  }

  /** Disable procedural squash/stretch and breathing when reduced motion is active. */
  setReducedMotion(on: boolean): void {
    this.reducedMotion = on;
  }

  /** World-pixel offset from feet to the top of the figure (uniform cell pivot, no per-frame flip). */
  get headOffsetY(): number {
    return this.atlas.art.cellSize * 0.9 * this.scale.y;
  }

  /** Ground selection-ring radius in world pixels, matched to the 400px cell at base scale. */
  get bodyRadiusX(): number {
    return this.atlas.art.cellSize * 0.24 * Math.abs(this.scale.x);
  }

  update(
    tick: number,
    moving: boolean,
    dir: number,
    pose: AnimationPose | undefined,
    statusTint = 0,
    stone = false,
  ): void {
    const dx = Math.cos((dir * Math.PI) / 8);
    if (dx < -0.05) this.facing = -1;
    else if (dx > 0.05) this.facing = 1;

    const sel = resolveEnemyFrame(this.atlas.art, pose, moving);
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
      sel.resolvedClip === 'hurt' &&
      sel.frameIndex === 0 &&
      (this.prevResolved !== 'hurt' || this.prevFrame !== 0);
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

    const motion = stone || this.reducedMotion
      ? { scaleX: 1, scaleY: 1 }
      : secondaryMotion({ clip: sel.resolvedClip, frame: sel.frameIndex } as AnimationPose, tick, moving, this.motionPhase);
    this.scale.set(this.baseScale * motion.scaleX, this.baseScale * motion.scaleY);
    this.sprite.scale.x = this.facing;
    this.flash.scale.x = this.facing;
    this.flash.visible = this.flashAlpha > 0.02;
    this.flash.alpha = this.flashAlpha;
    if (this.flash.visible) {
      this.flash.position.copyFrom(this.sprite.position);
    }

    const tint = stone ? 0x8a8a8a : statusTint > 0 ? statusTint : 0xffffff;
    if (this.sprite.tint !== tint) this.sprite.tint = tint;

    this.prevResolved = sel.resolvedClip;
    this.prevFrame = sel.frameIndex;
  }

  inspect() {
    return {
      kind: 'paket6-enemy',
      unit: this.atlas.family,
      artFamily: this.atlas.art.family,
      act: this.atlas.art.act,
      cell: this.atlas.art.cell,
      frame: this.frameKey,
      frameRel: this.frameRel,
      requestedClip: this.requestedClip,
      resolvedClip: this.resolvedClip,
      fallback: this.fallback,
      facing: this.facing,
      baseScale: this.baseScale,
      headOffsetY: this.headOffsetY,
      bodyRadiusX: this.bodyRadiusX,
      scaleX: this.scale.x,
      scaleY: this.scale.y,
      source: this.atlas.source.source.uid,
      visible: this.visible,
      filters: this.sprite.filters ? true : false,
      color: this.sprite.tint,
      flash: this.flash.visible,
    };
  }
}
