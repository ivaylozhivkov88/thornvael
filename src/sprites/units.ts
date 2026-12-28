import { Container, Rectangle, Sprite, Texture } from 'pixi.js';
import { checkSheet, frameName, type UnitSheet } from './contract';
import { animationFrame, palette, sheetDirection } from './palette';
import type { AnimationPose } from './combat-animation';
import { DEFAULT_LOAD_TIMEOUT_MS, fetchWithTimeout, withTimeout } from './load-pool';
import { HelmetSprite, type HelmetForm } from './helmets';
import { Dir16Atlas } from './dir16-atlas';
import {
  DIR16_DISPLAY_SCALE,
  DIR16_GROUND_OFFSET,
  DIR4_SECTORS,
  dir4FrameForAttackAge,
  dir4FrameForAttackTimeline,
  dir4FrameIndex,
  dir4SectorForDir16Sector,
  dir16SectorForSimDir,
  dir16SectorName,
  heroBodyFrame,
  type Dir4FrameMeta,
  type Dir16Sex,
  type HeroBodyAnim,
  type HeroLayerEntry,
} from './hero16';
import { Paket20HeroAtlas } from './paket20-hero-atlas';
import {
  paket20Clip,
  paket20ClipFor,
  paket20DisplayPlacement,
  paket20FrameIndex,
  type Paket20HeroClipName,
} from './paket20-hero';
import { Paket21HeroLayersAtlas } from './paket21-hero-layers-atlas';
import {
  layerDisplayPlacement,
  layerZOrderForSector,
  selectHeroLayerSlots,
  type HeroLayerClipName,
  type HeroLayerSlot,
} from './paket21-hero-layers';
import { HeroClassAtlas } from './hero-class-atlas';
import {
  heroClassActor,
  heroClassClipResolve,
  heroClassDisplayPlacement,
  heroClassFrameIndex,
  heroClassKeyFor,
  type HeroClassKey,
} from './hero-class-anim';

export const UNIT_ART = ['hero', 'hero-warrior', 'hero-warrior-mixamo', 'archer', 'golem', 'warrior', 'mage', 'gnoll', 'imp',
  'briar-hound', 'thorn-boar', 'flintback', 'mire-wisp', 'cinder-shaman', 'quill-fiend', 'necromancer'] as const;
/** Monster family -> dedicated body art (families without an entry use their sim kind's art). */
export const FAMILY_ART: Readonly<Record<string, (typeof UNIT_ART)[number]>> = {
  'briar-hound': 'briar-hound', 'thorn-boar': 'thorn-boar', 'flintback': 'flintback',
  'mire-wisp': 'mire-wisp', 'fallen-shaman': 'cinder-shaman', 'quill-fiend': 'quill-fiend',
};
export const BOSS_ART = ['morvessa', 'gorrathul', 'vesperion', 'ashkarath'] as const;
export const ALL_UNIT_ART = [...UNIT_ART, ...BOSS_ART] as const;
export type UnitArt = typeof ALL_UNIT_ART[number];
export const EXTENDED_MONSTER_ART = [
  'anvilmaw-smith',
  'ash-weaver',
  'basalt-brute',
  'cinderhorn',
  'cinderling',
  'claw-viper',
  'crowned-maw',
  'doom-knight',
  'dune-beast',
  'dune-lurker',
  'dune-scarab',
  'fetish-blowdart',
  'frost-bell',
  'glasswing',
  'gloom-stag',
  'greater-mummy',
  'hollow-king',
  'hollow-knight',
  'ironbark',
  'lantern-eel',
  'maggot-swarm',
  'night-orchard',
  'pale-burrower',
  'redglass-drake',
  'rift-moth',
  'rootbound',
  'ruin-mite',
  'salt-crab',
  'sand-raider',
  'silt-colossus',
  'spore-matron',
  'storm-kite',
  'stormtree',
  'wendigo-bruiser',
  'witch-doctor',
] as const;
export type ExtendedMonsterArt = typeof EXTENDED_MONSTER_ART[number];
export type AnyUnitArt = UnitArt | ExtendedMonsterArt;
/** Extended monster families -> dedicated sprite sheet id (lazy-loaded per mission). */
export const EXTENDED_FAMILY_ART: Readonly<Record<string, ExtendedMonsterArt>> = Object.fromEntries(
  EXTENDED_MONSTER_ART.map((id) => [id, id]),
) as Readonly<Record<string, ExtendedMonsterArt>>;
export type BossArt = typeof BOSS_ART[number];
export type HeroWeaponVisual = 'sword' | 'bow' | 'staff';
export const HERO_ARMOUR_TINTS = [
  0x71797e, // Tier 0: Realistic Steel Plate (authentic shaded gothic steel armor)
  0x808a96, // Tier 1: Polished Steel Plate (gleaming dark steel)
  0x8a6f4d, // Tier 2: Hardened Bronze Scale (antique bronze)
  0x71797e, // Tier 3: Heavy Gothic Plate (realistic steel plate)
  0xb8923a, // Tier 4: Ornate Gilded Plate (ceremonial gold crest on dark steel)
  0x5a7d9a, // Tier 5: Astral Meteorite Steel (deep celestial shaded cobalt)
] as const;

/** Minimal description of a worn armour piece used for its stable presentation colour. */
export interface EquipmentPaletteInput {
  name: string;
  slot?: number;
  tier?: number;
  rarity?: string;
  set?: string;
  affixes?: readonly string[];
}

/** Deterministic 32-bit FNV-1a hash: the same text always yields the same number. */
function stableHash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** RGB integer -> [hue 0..360, saturation 0..1, lightness 0..1]. */
function rgbToHsl(color: number): [number, number, number] {
  const r = ((color >> 16) & 0xff) / 255;
  const g = ((color >> 8) & 0xff) / 255;
  const b = (color & 0xff) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h: number;
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return [h * 60, s, l];
}

/** HSL -> RGB integer, keeping the result inside the sRGB cube. */
function hslToRgb(hue: number, sat: number, light: number): number {
  const h = ((hue % 360) + 360) % 360 / 360;
  if (sat === 0) {
    const v = Math.round(light * 255);
    return (v << 16) | (v << 8) | v;
  }
  const q = light < 0.5 ? light * (1 + sat) : light + sat - light * sat;
  const p = 2 * light - q;
  const channel = (t: number): number => {
    let n = t;
    if (n < 0) n += 1;
    if (n > 1) n -= 1;
    if (n < 1 / 6) return p + (q - p) * 6 * n;
    if (n < 1 / 2) return q;
    if (n < 2 / 3) return p + (q - p) * (2 / 3 - n) * 6;
    return p;
  };
  const r = Math.round(channel(h + 1 / 3) * 255);
  const g = Math.round(channel(h) * 255);
  const b = Math.round(channel(h - 1 / 3) * 255);
  return (r << 16) | (g << 8) | b;
}

/**
 * Stable per-item armour colour. The item's identity (name, slot, rarity, set, affixes) is
 * hashed once, so the same piece always paints the same tint across reloads and saves — no RNG.
 * Hue is nudged ±30° around the tier's base tint and saturation/lightness are clamped to a
 * muted range, so a piece still reads as its tier (steel, bronze, gilded, astral) while two
 * pieces of the same tier stay distinguishable. Returns undefined when nothing is worn, which
 * lets the caller fall back to the tier tint.
 */
export function equipmentArmourTint(item?: EquipmentPaletteInput | null, tier = 0): number | undefined {
  if (!item) return undefined;
  const t = Math.max(0, Math.min(HERO_ARMOUR_TINTS.length - 1, Math.floor(tier) || 0));
  const [baseHue, baseSat, baseLight] = rgbToHsl(HERO_ARMOUR_TINTS[t]!);
  const key = [
    item.name,
    item.slot ?? '',
    item.rarity ?? '',
    item.set ?? '',
    (item.affixes ?? []).join(','),
  ].join('|').toLowerCase();
  const h = stableHash(key);
  const hue = baseHue + ((h % 61) - 30);
  // Independent bit slices keep hue and material variation from moving together.
  const sat = Math.min(0.5, Math.max(0.2, baseSat + (((h >>> 8) % 17) - 8) / 100));
  const light = Math.min(0.62, Math.max(0.34, baseLight + (((h >>> 16) % 13) - 6) / 100));
  return hslToRgb(hue, sat, light);
}
export const HEROIC_UNIT_SCALE = 1.35;
/** Hero body art per class index (0 warrior, 1 mage, 2 archer, 3 necromancer).
 *  The warrior uses the pre-rendered 3D turnaround produced by tools/render-sprites.py;
 *  every other class keeps the hand-authored sheet it shipped with. */
export const HERO_CLASS_ART: Readonly<Record<number, UnitArt>> = {
  0: 'hero-warrior',
  1: 'mage',
  2: 'archer',
  3: 'necromancer',
};
/** Same routing, but the warrior slot points at the higher-detail Mixamo render
 *  (`tools/render-mixamo.py`, see .planning/MIXAMO-SPRITES.md). Kept as a separate record so
 *  the owner can A/B the two warriors without editing the default above. */
export const HERO_CLASS_ART_MIXAMO: Readonly<Record<number, UnitArt>> = {
  ...HERO_CLASS_ART,
  0: 'hero-warrior-mixamo',
};
export const HERO_ART_VARIANTS = ['hero-warrior', 'hero-warrior-mixamo'] as const;
export type HeroArtVariant = (typeof HERO_ART_VARIANTS)[number];
/** Atlas id for a hero class index; unknown classes fall back to the warrior render. */
export function heroArtForClass(cls: number | undefined): UnitArt {
  return HERO_CLASS_ART[cls ?? 0] ?? HERO_CLASS_ART[0]!;
}
/** Variant-aware resolver: the default stays the Quaternius render until the owner picks. */
export function heroArtForClassVariant(cls: number | undefined, variant: HeroArtVariant): UnitArt {
  const map = variant === 'hero-warrior-mixamo' ? HERO_CLASS_ART_MIXAMO : HERO_CLASS_ART;
  return map[cls ?? 0] ?? map[0] ?? HERO_CLASS_ART[0]!;
}
/** The hero sheet the game actually draws, kept at source resolution on fine pointers.
 *  The other hero* sheets are legacy/preview art; they take the 2048 GPU cap so three
 *  4096x4096 composites are never resident at once (192 MB -> 64 MB). */
export const ACTIVE_HERO_ART: UnitArt = heroArtForClassVariant(0, 'hero-warrior-mixamo');

export interface BossSpriteContract {
  contract: number;
  unit: BossArt;
  directions: number;
  cell: readonly [number, number];
  anims: Readonly<Record<string, number>>;
  mask: string;
}

export interface BossSpriteDef {
  id: BossArt;
  name: string;
  baseArt: BossArt;
  scale: number;
  paletteTier: number;
  auraTint: number;
  signatureColor: number;
  contract: BossSpriteContract;
}

export const BOSS_SPRITE_DEFS: Record<BossArt, BossSpriteDef> = {
  morvessa: {
    id: 'morvessa',
    name: 'Morvessa, the Silk Widow',
    baseArt: 'morvessa',
    scale: 1.45,
    paletteTier: 5,
    auraTint: 0x3cd070, // Venomous emerald glow
    signatureColor: 0x228b22,
    contract: {
      contract: 1,
      unit: 'morvessa',
      directions: 16,
      cell: [48, 48] as const,
      anims: { stand: 4, walk: 8, attack: 4, cast: 4, hurt: 2, die: 4 },
      mask: 'morvessa-mask.png',
    },
  },
  gorrathul: {
    id: 'gorrathul',
    name: 'Gorrathul, the Sand Glutton',
    baseArt: 'gorrathul',
    scale: 1.85,
    paletteTier: 5,
    auraTint: 0x60c8ff, // Glacial frost subterranean aura
    signatureColor: 0x1e90ff,
    contract: {
      contract: 1,
      unit: 'gorrathul',
      directions: 16,
      cell: [48, 48] as const,
      anims: { stand: 4, walk: 8, attack: 4, cast: 4, hurt: 2, die: 4 },
      mask: 'gorrathul-mask.png',
    },
  },
  vesperion: {
    id: 'vesperion',
    name: 'Vesperion, the Hollow Choir',
    baseArt: 'vesperion',
    scale: 1.6,
    paletteTier: 5,
    auraTint: 0xa870ff, // Stormcaller astral aura
    signatureColor: 0x9370db,
    contract: {
      contract: 1,
      unit: 'vesperion',
      directions: 16,
      cell: [48, 48] as const,
      anims: { stand: 4, walk: 8, attack: 4, cast: 4, hurt: 2, die: 4 },
      mask: 'vesperion-mask.png',
    },
  },
  'ashkarath': {
    id: 'ashkarath',
    name: 'Ashkarath, the Cinder King',
    baseArt: 'ashkarath',
    scale: 1.75,
    paletteTier: 5,
    auraTint: 0xff3b1a, // Infernal crimson hellfire
    signatureColor: 0xdc143c,
    contract: {
      contract: 1,
      unit: 'ashkarath',
      directions: 16,
      cell: [48, 48] as const,
      anims: { stand: 4, walk: 8, attack: 4, cast: 4, hurt: 2, die: 4 },
      mask: 'ashkarath-mask.png',
    },
  },
};

export function isBossArt(id: string): id is BossArt {
  return (BOSS_ART as readonly string[]).includes(id);
}

export function bossSpriteDef(id: string): BossSpriteDef | undefined {
  return isBossArt(id) ? BOSS_SPRITE_DEFS[id] : undefined;
}

async function pixels(url: string, timeoutMs = DEFAULT_LOAD_TIMEOUT_MS): Promise<ImageData> {
  const im = new Image();
  im.src = url;
  await withTimeout(im.decode(), timeoutMs, `image decode ${url}`);
  const cv = document.createElement('canvas');
  cv.width = im.naturalWidth; cv.height = im.naturalHeight;
  const ctx = cv.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(im, 0, 0);
  return ctx.getImageData(0, 0, cv.width, cv.height);
}

/** Hand the main thread back so the loading screen / running game can paint a frame. */
function yieldToMain(): Promise<void> {
  const sched = (globalThis as unknown as { scheduler?: { yield?: () => Promise<void> } }).scheduler;
  if (sched && typeof sched.yield === 'function') return sched.yield();
  if (typeof MessageChannel !== 'undefined') {
    return new Promise<void>((resolve) => {
      const ch = new MessageChannel();
      ch.port1.onmessage = () => {
        ch.port1.close();
        resolve();
      };
      ch.port2.postMessage(null);
    });
  }
  return new Promise<void>((resolve) => setTimeout(resolve, 0));
}

/**
 * T-044: split the RGB mask into 4 role layers and solidify alpha in short row
 * slices, yielding to the event loop every ~6 ms. Same pixels as
 * splitMask() + solidAlpha(), but a 2048² atlas no longer blocks one long task
 * (measured 150–270 ms per sheet) while the loading screen or the game is live.
 */
export async function splitAndSolidLayersChunked(
  color: Uint8ClampedArray,
  mask: Uint8ClampedArray,
  w: number,
  h: number,
): Promise<Uint8ClampedArray[]> {
  if (color.length !== mask.length || color.length % 4) throw new Error('Mismatched mask pixels');
  const layers = Array.from({ length: 4 }, () => new Uint8ClampedArray(color.length));
  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
  let row = 0;
  while (row < h) {
    const sliceStart = now();
    do {
      const rowEnd = Math.min(h, row + 2);
      let p = row * w * 4;
      const end = rowEnd * w * 4;
      for (; p < end; p += 4) {
        const a = color[p + 3]!;
        if (!a) continue;
        const high = Math.max(mask[p]!, mask[p + 1]!, mask[p + 2]!);
        const role = mask[p + 3] && high > 32 ? (mask[p] === high ? 1 : mask[p + 1] === high ? 2 : 3) : 0;
        const layer = layers[role]!;
        if (role === 0) {
          layer[p] = color[p]!; layer[p + 1] = color[p + 1]!; layer[p + 2] = color[p + 2]!;
        } else {
          const light = Math.max(color[p]!, color[p + 1]!, color[p + 2]!);
          layer[p] = layer[p + 1] = layer[p + 2] = light;
        }
        layer[p + 3] = a < 24 ? 0 : a >= 128 ? 255 : Math.round(((a - 24) * 255) / 104);
      }
      row = rowEnd;
    } while (row < h && now() - sliceStart < 6);
    if (row < h) await yieldToMain();
  }
  return layers;
}

export class UnitAtlas {
  private readonly frames = new Map<string, readonly Texture[]>();
  readonly cell: readonly [number, number];
  readonly animations: Readonly<Record<string, number>>;
  private backingCanvas: HTMLCanvasElement | null = null;
  private blankCanvas: HTMLCanvasElement | null = null;
  private reloadMeta: { colorUrl: string; maskUrl: string; w: number; h: number } | null = null;
  /** Set once at least one visible UnitSprite using this atlas has been drawn in a render pass. */
  gpuUploaded = false;

  private constructor(
    readonly unit: AnyUnitArt,
    readonly source: Texture,
    sheet: UnitSheet,
    readonly texScale = 1,
  ) {
    this.cell = Object.freeze([...sheet.meta.thornvael!.cell]) as readonly [number, number];
    this.animations = Object.freeze({ ...sheet.meta.thornvael!.anims });
    const { w, h } = sheet.meta.size;
    const qw = Math.round(w * texScale);
    const qh = Math.round(h * texScale);
    for (const [name, f] of Object.entries(sheet.frames)) {
      const r = f.frame;
      const rw = Math.max(1, Math.round(r.w * texScale));
      const rh = Math.max(1, Math.round(r.h * texScale));
      const rx = Math.round(r.x * texScale);
      const ry = Math.round(r.y * texScale);
      this.frames.set(name, Array.from({ length: 4 }, (_, layer) => new Texture({
        source: source.source,
        frame: new Rectangle(rx + (layer % 2) * qw, ry + Math.floor(layer / 2) * qh, rw, rh),
      })));
    }
  }

  private static async buildCompositeCanvas(
    colorUrl: string,
    maskUrl: string,
    w: number,
    h: number,
    texScale: number,
    timeoutMs: number,
  ): Promise<HTMLCanvasElement> {
    const color = await pixels(colorUrl, timeoutMs);
    const mask = await pixels(maskUrl, timeoutMs);
    if (color.width !== w || color.height !== h || mask.width !== w || mask.height !== h) {
      throw new Error(`Unit atlas dimensions differ from metadata`);
    }
    const qw = Math.round(w * texScale);
    const qh = Math.round(h * texScale);
    const cv = document.createElement('canvas');
    cv.width = qw * 2;
    cv.height = qh * 2;
    const ctx = cv.getContext('2d')!;
    ctx.imageSmoothingEnabled = texScale < 1;
    if (texScale < 1) ctx.imageSmoothingQuality = 'high';
    const tmp = document.createElement('canvas');
    tmp.width = w;
    tmp.height = h;
    const tmpCtx = tmp.getContext('2d')!;
    const layers = await splitAndSolidLayersChunked(color.data, mask.data, w, h);
    for (let layer = 0; layer < 4; layer++) {
      tmpCtx.putImageData(new ImageData(new Uint8ClampedArray(layers[layer]!), w, h), 0, 0);
      ctx.drawImage(tmp, 0, 0, w, h, (layer % 2) * qw, Math.floor(layer / 2) * qh, qw, qh);
      if (layer < 3) await yieldToMain();
    }
    tmp.width = 0;
    tmp.height = 0;
    return cv;
  }

  static async load(unit: AnyUnitArt, timeoutMs = DEFAULT_LOAD_TIMEOUT_MS): Promise<UnitAtlas> {
    const base = `${import.meta.env.BASE_URL}sprites/`;
    const response = await fetchWithTimeout(`${base}${unit}.json`, timeoutMs);
    if (!response.ok) throw new Error(`Unit atlas ${unit}: HTTP ${response.status}`);
    const sheet = await response.json() as UnitSheet;
    const errors = checkSheet(sheet);
    if (errors.length) throw new Error(`Unit atlas ${unit}: ${errors.join('; ')}`);
    if (sheet.meta.thornvael!.unit !== unit) throw new Error(`Wrong unit atlas: ${unit}`);
    const { w, h } = sheet.meta.size;
    // Cap composite 4-quadrant GPU texture at 2048x2048 (16 MB). The hero is the one sheet the
    // player stares at, drawn near 90 px on a desktop, so a halved composite (48 px cells) reads
    // soft and see-through; keep it at source resolution there. A coarse pointer draws it near
    // 1:1 at 48 px, so phones keep the small texture.
    const coarse = typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches;
    // Only the live hero sheet keeps source resolution; legacy/preview hero sheets
    // take the cap so a single preview cannot pin three 4096^2 textures at once.
    const keepSource = unit === ACTIVE_HERO_ART && !coarse;
    const texScale = keepSource ? 1 : Math.min(1, 2048 / Math.max(1, w * 2, h * 2));
    const colorUrl = base + sheet.meta.image;
    const maskUrl = base + sheet.meta.thornvael!.mask;
    const cv = await UnitAtlas.buildCompositeCanvas(colorUrl, maskUrl, w, h, texScale, timeoutMs);
    const texture = Texture.from(cv);
    texture.source.scaleMode = 'linear';
    const atlas = new UnitAtlas(unit, texture, sheet, texScale);
    atlas.backingCanvas = cv;
    atlas.reloadMeta = { colorUrl, maskUrl, w, h };
    return atlas;
  }

  /** Zero CPU canvas backing after GPU upload so atlas RAM stays near zero. */
  releaseCpuBacking(): void {
    if (!this.backingCanvas) return;
    this.backingCanvas.width = 0;
    this.backingCanvas.height = 0;
    this.backingCanvas = null;
  }

  /** Regenerate canvas pixels from cached sprite PNGs on WebGL context restore. */
  async reloadGpu(timeoutMs = DEFAULT_LOAD_TIMEOUT_MS): Promise<void> {
    if (!this.reloadMeta) {
      this.source?.source?.update();
      return;
    }
    const { colorUrl, maskUrl, w, h } = this.reloadMeta;
    const cv = await UnitAtlas.buildCompositeCanvas(colorUrl, maskUrl, w, h, this.texScale, timeoutMs);
    const src = this.source.source as { resource?: unknown; update: () => void };
    src.resource = cv;
    src.update();
    this.backingCanvas = cv;
  }

  /** Rebuild a destroyed source from the retained canvas so a debug preview can keep
   *  drawing it after the VRAM manager evicted it. Synchronous: safe inside destroy. */
  rebindFromCanvas(): boolean {
    const cv = this.backingCanvas;
    if (!cv || cv.width === 0 || cv.height === 0) return false;
    this.adoptTexture(Texture.from(cv, true));
    return true;
  }

  /** Last-resort placeholder so a released source is never bound by a sprite. */
  adoptBlankSource(): void {
    if (!this.blankCanvas && typeof document !== 'undefined') {
      const cv = document.createElement('canvas');
      cv.width = 1;
      cv.height = 1;
      cv.getContext('2d')?.fillRect(0, 0, 1, 1);
      this.blankCanvas = cv;
    }
    if (this.blankCanvas) this.adoptTexture(Texture.from(this.blankCanvas, true));
  }

  /** Rebuild a destroyed source from the sprite URLs when no canvas was retained. */
  async reacquireSource(timeoutMs = DEFAULT_LOAD_TIMEOUT_MS): Promise<void> {
    if (!this.reloadMeta) return;
    const { colorUrl, maskUrl, w, h } = this.reloadMeta;
    const cv = await UnitAtlas.buildCompositeCanvas(colorUrl, maskUrl, w, h, this.texScale, timeoutMs);
    this.adoptTexture(Texture.from(cv, true));
    this.backingCanvas = cv;
  }

  private adoptTexture(texture: Texture): void {
    texture.source.scaleMode = 'linear';
    (this as unknown as { source: Texture }).source = texture;
    for (const list of this.frames.values()) for (const tex of list) tex.source = texture.source;
  }

  get(name: string): readonly Texture[] {
    const textures = this.frames.get(name);
    if (!textures) throw new Error(`Missing unit frame ${name}`);
    return textures;
  }

  hasClip(clip: string): boolean { return (this.animations[clip] ?? 0) > 0; }
}

export interface SecondaryMotion {
  scaleX: number;
  scaleY: number;
}

/**
 * SPR2: procedural secondary motion over the existing animation frames —
 * idle breathing (scaleY ±1.5%), walk bob/lean, attack anticipation +
 * stretch, hurt recoil. Pure function of (pose, tick, phase) so it is
 * unit-testable off-DOM; UnitSprite applies it to its container scale.
 */
export function secondaryMotion(
  pose: { clip: string; frame: number } | undefined,
  tick: number,
  moving: boolean,
  phase = 0,
): SecondaryMotion {
  const clip = pose?.clip ?? (moving ? 'walk' : 'stand');
  const frame = pose?.frame ?? 0;
  switch (clip) {
    case 'stand': {
      const sway = Math.sin(tick * 0.08 + phase);
      return { scaleX: 1 + 0.006 * sway, scaleY: 1 + 0.015 * sway };
    }
    case 'walk': {
      const s = Math.sin(tick * 0.42 + phase);
      return { scaleX: 1 + 0.012 * s, scaleY: 1 - 0.018 * Math.abs(s) };
    }
    case 'attack':
    case 'cast': {
      if (frame <= 0) return { scaleX: 1.05, scaleY: 0.94 };
      if (frame === 1) return { scaleX: 0.96, scaleY: 1.06 };
      if (frame === 2) return { scaleX: 0.98, scaleY: 1.03 };
      return { scaleX: 1.015, scaleY: 0.985 };
    }
    case 'hurt':
      return frame === 0 ? { scaleX: 1.03, scaleY: 0.92 } : { scaleX: 1, scaleY: 1 };
    default:
      return { scaleX: 1, scaleY: 1 };
  }
}

/** SPR3: per-tick decay of the additive hit-flash silhouette (0.82/tick, clamped). */
export function hitFlashDecay(alpha: number, ticks: number): number {
  const d = Math.max(0, Math.min(3, ticks));
  return alpha * Math.pow(0.82, d);
}

// SPR4: outline marking for the hero and bosses only (regular monsters and
// townsfolk stay unfiltered — a filter per unit costs a render pass each).
// pixi-filters is loaded lazily for the same DOM reason as PX1 in vfx.ts:
// its top level touches `document`, which breaks node-side unit tests.
export interface OutlineSpec {
  thickness: number;
  color: number;
  alpha: number;
  quality: number;
}

export function outlineSpecFor(isHeroUnit: boolean, bossDef?: BossSpriteDef): OutlineSpec | null {
  if (bossDef) return { thickness: 3, color: bossDef.signatureColor, alpha: 1, quality: 0.15 };
  // Look addendum 2: the hero outline is a thin, clean rim so the art stays readable inside.
  if (isHeroUnit) return { thickness: 1, color: 0xf2c14e, alpha: 0.55, quality: 0.15 };
  return null;
}

type OutlineFilterInstance = InstanceType<typeof import('pixi-filters')['OutlineFilter']>;
type PixiFiltersModule = typeof import('pixi-filters');
let pixiFiltersPromise: Promise<PixiFiltersModule> | null = null;
function loadPixiFilters(): Promise<PixiFiltersModule> {
  if (!pixiFiltersPromise) pixiFiltersPromise = import('pixi-filters');
  return pixiFiltersPromise;
}

interface Hero16View {
  entry: HeroLayerEntry;
  sprite: Sprite;
  atlas: Dir16Atlas | null;
  requested: boolean;
  sector: number;
  frameKey: string;
}

const hero16ViewKey = (entry: Pick<HeroLayerEntry, 'setId' | 'sex' | 'piece'>): string =>
  `${entry.setId}:${entry.sex}:${entry.piece ? 'piece' : 'full'}`;

export class UnitSprite extends Container {
  readonly layers = Array.from({ length: 4 }, () => new Sprite());
  private frameKey = '';
  private paletteKey = '';
  private requestedClip = 'stand';
  private resolvedClip = 'stand';
  private finished = false;
  private unresolved = false;
  weaponType: HeroWeaponVisual = 'sword';
  armorTier = 0;
  private helmetSprite: HelmetSprite | null = null;
  private helmetForm: HelmetForm | null = null;
  private helmetTint = 0;
  // 16-direction hero slot layers (weapon first; armor/helmet sets join the same stack).
  private hero16Root: Container | null = null;
  private hero16Layers: readonly HeroLayerEntry[] = [];
  private readonly hero16Views = new Map<string, Hero16View>();
  private hero16Key = '';
  private hero16Active = false;
  private hero16Sector = -1;
  private hero16Frame = '';
  /** Active 4-dir hero body animation (walk/cast/hit-flinch/block-parry/death) or null. */
  private heroBodyAnim: HeroBodyAnim | null = null;
  /** Test seam: unit tests swap this so 16-dir layer state can run without decoding images. */
  static hero16Loader: (entry: HeroLayerEntry) => Promise<Dir16Atlas | null> =
    (entry) => Dir16Atlas.load(entry.def, entry.sex, entry.piece);
  /** Test seam for the paket 20 hero / heroine multi-frame sheets (default: public/art/paket20/). */
  static paket20Loader: (sex: Dir16Sex) => Promise<Paket20HeroAtlas | null> = (sex) => Paket20HeroAtlas.load(sex);
  /** Test seam for the paket 21 + 22 Tier 1 hero / heroine overlay layers. */
  static paket21LayersLoader: (sex: Dir16Sex) => Promise<Paket21HeroLayersAtlas | null> = (sex) =>
    Paket21HeroLayersAtlas.load(sex);
  /** Test seam for portrait-matched hero class sheets (public/art/hero-classes/). */
  static heroClassLoader: (key: HeroClassKey) => Promise<HeroClassAtlas | null> = (key) =>
    HeroClassAtlas.load(key);
  // Portrait-matched hero class sprite (takes precedence over paket20 / hero16 / legacy when loaded).
  private heroClassAtlas: HeroClassAtlas | null = null;
  private heroClassRequested: HeroClassKey | null = null;
  private heroClassSprite: Sprite | null = null;
  private heroClassActive = false;
  private heroClassClip: Paket20HeroClipName | null = null;
  private heroClassFrame = '';
  private heroClassSector = -1;
  private heroClassAnimFrame = 0;
  // Paket 20 Claim 1: multi-frame 16-dir hero sheets replace the hero16 stack when loaded.
  private paket20Atlas: Paket20HeroAtlas | null = null;
  private paket20Requested: Dir16Sex | null = null;
  private paket20Sprite: Sprite | null = null;
  private paket20Active = false;
  private paket20Clip: Paket20HeroClipName | null = null;
  private paket20Frame = '';
  private paket20Sector = -1;
  private paket20AnimFrame = 0;
  private paket20LastTick = -1;
  private paket20TickAnchorNow = -1;
  // Paket 21 + 22 Tier 1 overlay layers (armor, sword, spear, shield) on top of/behind paket20Sprite.
  private paket21LayersAtlas: Paket21HeroLayersAtlas | null = null;
  private paket21LayersRequested: Dir16Sex | null = null;
  private readonly paket21LayerSprites = new Map<HeroLayerSlot, Sprite>();
  private readonly paket21LayerFrames = new Map<HeroLayerSlot, string>();
  private paket21ActiveSlots: HeroLayerSlot[] = [];
  // SPR2: base scale captured on first update (set by the renderer at spawn),
  // breathing phase desynced per instance so a crowd does not pulse in unison.
  private baseScaleX = 0;
  private baseScaleY = 0;
  private reducedMotion = false;
  private static nextMotionPhase = 0;
  private readonly motionPhase = (UnitSprite.nextMotionPhase++ % 8) * 0.7;
  // SPR3: additive hit-flash silhouette (mirrors layer 0, decays per tick).
  private flashSprite: Sprite | null = null;
  private flashAlpha = 0;
  private flashLastTick = -1;
  private prevResolvedClip = '';
  private prevFrameN = -1;
  // SPR4: lazily-created OutlineFilter (hero/bosses only), applied to the
  // container so layers, helmet and the SPR3 flash are outlined together.
  private outlineFilter: OutlineFilterInstance | null = null;
  private outlineRequested = false;
  private outlineDestroyed = false;

  constructor(readonly atlas: UnitAtlas, readonly bossDef?: BossSpriteDef, readonly heroicScale = 1) {
    super();
    const scaleMul = bossDef ? bossDef.scale : heroicScale;
    const invTexScale = atlas.texScale > 0 ? 1 / atlas.texScale : 1;
    for (const s of this.layers) {
      s.anchor.set(0.5, 0.85);
      s.scale.set((64 / atlas.cell[0]) * invTexScale * scaleMul, (64 / atlas.cell[1]) * invTexScale * scaleMul);
      this.addChild(s);
    }
  }

  /** Attach (or clear) the drawn helmet. Called once per hero per drawn frame. */
  setHelmet(form: HelmetForm | null, tint = 0): void {
    this.helmetForm = form;
    this.helmetTint = tint;
    if (!form) {
      if (this.helmetSprite) {
        this.helmetSprite.setHelmet(null, 0);
        this.helmetSprite.visible = false;
      }
      return;
    }
    if (!this.helmetSprite) {
      const scaleMul = this.bossDef ? this.bossDef.scale : this.heroicScale;
      this.helmetSprite = new HelmetSprite(this.atlas.cell, this.atlas.texScale, scaleMul);
      this.addChild(this.helmetSprite);
    }
    this.helmetSprite.setHelmet(form, tint);
  }

  /**
   * Set the 16-direction slot layers for this sprite (weapon now; future armor-16 /
   * helmet-16 join the same list). An empty list keeps the legacy atlas body. Each
   * slot is its own view, so swapping a sword for an axe replaces only the weapon
   * layer and leaves the other slots untouched.
   */
  setHero16(layers: readonly HeroLayerEntry[]): void {
    const key = layers.map(hero16ViewKey).join('|');
    if (key === this.hero16Key) return;
    this.hero16Key = key;
    this.hero16Layers = layers;
    if (!layers.length) {
      this.hero16Active = false;
      this.hero16Sector = -1;
      this.hero16Frame = '';
      if (this.hero16Root) this.hero16Root.visible = false;
      for (const view of this.hero16Views.values()) view.sprite.visible = false;
      for (const s of this.layers) s.visible = true;
      return;
    }
    if (!this.hero16Root) {
      this.hero16Root = new Container();
      this.hero16Root.visible = false;
      this.addChildAt(this.hero16Root, 0);
    }
    const wanted = new Set(layers.map(hero16ViewKey));
    for (const [k, view] of this.hero16Views) {
      if (wanted.has(k)) continue;
      view.sprite.destroy();
      this.hero16Views.delete(k);
    }
    for (const entry of layers) {
      const k = hero16ViewKey(entry);
      let view = this.hero16Views.get(k);
      if (!view) {
        const sprite = new Sprite();
        sprite.anchor.set(0, 0);
        sprite.visible = false;
        this.hero16Root.addChild(sprite);
        view = { entry, sprite, atlas: null, requested: false, sector: -1, frameKey: '' };
        this.hero16Views.set(k, view);
      } else {
        view.entry = entry;
      }
      if (!view.atlas && !view.requested) {
        view.requested = true;
        const target = view;
        void UnitSprite.hero16Loader(entry).then((atlas) => {
          const cur = this.hero16Views.get(k);
          if (cur !== target) return;
          if (!atlas) { cur.requested = false; return; }
          cur.atlas = atlas;
          cur.frameKey = '';
        }).catch(() => {
          const cur = this.hero16Views.get(k);
          if (cur === target) cur.requested = false;
        });
      }
    }
    // Re-append in slot order (armor -> weapon -> helmet) so the stack draws bottom-up.
    for (const entry of layers) {
      const view = this.hero16Views.get(hero16ViewKey(entry));
      if (view && this.hero16Root.children.includes(view.sprite)) this.hero16Root.addChild(view.sprite);
    }
  }

  /** Disable procedural squash/stretch and breathing when reduced motion is active. */
  setReducedMotion(on: boolean): void {
    this.reducedMotion = on;
  }

  /** Tell the sprite which 4-dir body animation (if any) the hero is playing this frame. */
  setHeroBody(anim: HeroBodyAnim | null): void {
    this.heroBodyAnim = anim;
  }

  update(
    tick: number,
    moving: boolean,
    dir: number,
    team: number,
    armour: number,
    level: number,
    stone: boolean,
    pose?: AnimationPose,
    statusTint = 0,
    isHero = false,
    weaponType: HeroWeaponVisual = 'sword',
    armourItemTint = 0,
    haste = false,
    heroOpts?: { running?: boolean; female?: boolean; hasArmor?: boolean; hasShield?: boolean; weaponKind?: string; cls?: number },
  ): void {
    this.weaponType = weaponType;
    this.armorTier = armour;
    const isHeroUnit = this.atlas.unit === 'hero' || isHero;

    // Portrait-matched hero class sheets (e.g. archer-f matching portrait-archer-f.png).
    const wantedClassKey = isHeroUnit ? heroClassKeyFor(heroOpts?.cls, heroOpts?.female) : null;
    if (wantedClassKey && this.heroClassRequested !== wantedClassKey) {
      this.heroClassRequested = wantedClassKey;
      this.heroClassAtlas = null;
      const targetKey = wantedClassKey;
      void UnitSprite.heroClassLoader(targetKey)
        .then((atlas) => {
          if (atlas && this.heroClassRequested === targetKey) this.heroClassAtlas = atlas;
        })
        .catch(() => { /* keep paket20/hero16 fallback */ });
    } else if (!wantedClassKey && this.heroClassRequested !== null) {
      this.heroClassRequested = null;
      this.heroClassAtlas = null;
    }

    // Paket 20 hero / heroine sheets: request once per sex (missing/broken -> stays on the
    // hero16 / legacy visuals below, so the old art is always the fallback).
    const heroSex: Dir16Sex | null = heroOpts
      ? heroOpts.female ? 'female' : 'male'
      : (this.hero16Layers[0]?.sex ?? null);
    if (isHeroUnit && heroSex && !this.paket20Atlas && this.paket20Requested !== heroSex) {
      this.paket20Requested = heroSex;
      const targetSex = heroSex;
      void UnitSprite.paket20Loader(targetSex)
        .then((atlas) => {
          if (atlas && this.paket20Requested === targetSex) this.paket20Atlas = atlas;
        })
        .catch(() => { /* keep the hero16/legacy fallback */ });
    }
    if (isHeroUnit && heroSex && !this.paket21LayersAtlas && this.paket21LayersRequested !== heroSex) {
      this.paket21LayersRequested = heroSex;
      const targetSex = heroSex;
      void UnitSprite.paket21LayersLoader(targetSex)
        .then((atlas) => {
          if (atlas && this.paket21LayersRequested === targetSex) this.paket21LayersAtlas = atlas;
        })
        .catch(() => { /* keep base body without Tier 1 overlays */ });
    }

    // SPR4: request the outline filter once for hero/boss units. The import
    // failure case (no DOM in node tests) is swallowed permanently — no retry
    // loop per frame. Quality gating and the current-target outline need a
    // render.ts hook (forbidden file), left as a documented remainder.
    const spec = outlineSpecFor(isHeroUnit, this.bossDef);
    if (spec && !this.outlineRequested && !this.outlineDestroyed) {
      this.outlineRequested = true;
      const wanted = spec;
      void loadPixiFilters()
        .then((mod) => {
          if (this.outlineDestroyed || this.outlineFilter) return;
          this.outlineFilter = new mod.OutlineFilter({
            thickness: wanted.thickness,
            color: wanted.color,
            alpha: wanted.alpha,
            quality: wanted.quality,
          });
          this.filters = [this.outlineFilter];
        })
        .catch(() => { /* keep outlineRequested set: never retry per frame */ });
    }
    if (!spec && this.filters) this.filters = null;

    // Weapon type visual adjust: Staff attack dispatches cast animation; Bow uses ranged cadence
    let req = pose?.clip ?? (moving ? 'walk' : 'stand');
    if (isHeroUnit && !moving) {
      if (weaponType === 'staff' && req === 'attack' && this.atlas.hasClip('cast')) {
        req = 'cast';
      }
    }
    this.requestedClip = req;
    this.resolvedClip = this.atlas.hasClip(this.requestedClip) ? this.requestedClip : moving ? 'walk' : 'stand';
    this.finished = pose?.finished ?? false;
    this.unresolved = pose?.unresolved ?? false;

    let n = pose && this.resolvedClip === this.requestedClip
      ? Math.min(this.atlas.animations[this.resolvedClip] - 1, Math.max(0, pose.frame))
      : animationFrame(tick, moving);

    // Stance adjustments for weapon types when standing
    if (isHeroUnit && !moving && (!pose || pose.clip === 'stand')) {
      if (weaponType === 'staff') {
        n = Math.floor(tick / 12) % 2;
      } else if (weaponType === 'bow') {
        n = (Math.floor(tick / 10) % 2) + 2;
      }
    }

    const key = frameName(this.atlas.unit, this.resolvedClip, sheetDirection(dir), n);
    if (key !== this.frameKey) {
      this.atlas.get(key).forEach((tex, i) => { this.layers[i].texture = tex; });
      this.frameKey = key;
    }

    // 16-direction hero slot layers: when every active layer is loaded they replace the
    // legacy multi-layer body; while loading (or for bow/staff/no weapon chains) it stays.
    const bodyBase = this.hero16Layers[0]?.def.slot === 'body-anim';
    const hero16Ready = bodyBase
      ? !!this.hero16Views.get(hero16ViewKey(this.hero16Layers[0]!))?.atlas
      : this.hero16Layers.length > 0 && this.hero16Layers.every((layer) => {
        const view = this.hero16Views.get(hero16ViewKey(layer));
        return !!view?.atlas;
      });
    this.hero16Active = hero16Ready;
    if (this.hero16Root) this.hero16Root.visible = hero16Ready;
    for (const layer of this.layers) layer.visible = !hero16Ready;
    if (hero16Ready) {
      const sector = dir16SectorForSimDir(dir);
      this.hero16Sector = sector;
      const pendingTint = this.bossDef && statusTint === 0 ? this.bossDef.auraTint : statusTint;
      const layerTint = stone ? 0x8a8a8a : pendingTint > 0 ? pendingTint : 0xffffff;
      const scale = DIR16_DISPLAY_SCALE;
      if (bodyBase) {
        // 4-dir body animation base + equipped slot overlays (weapon, armour/robe,
        // boots, helmet, shield) drawn on the same ground pivot. The overlays follow
        // the body's per-frame bbox drift (bob / crouch / fall) without rescaling.
        const baseEntry = this.hero16Layers[0]!;
        const baseView = this.hero16Views.get(hero16ViewKey(baseEntry))!;
        const baseAtlas = baseView.atlas!;
        const rowIndex = Math.floor((((sector % 16) + 16) % 16) / 4) % 4;
        const dir4 = DIR4_SECTORS[rowIndex]!;
        const anim = baseEntry.def.anim ?? this.heroBodyAnim ?? 'walk';
        const frameNo = heroBodyFrame(anim, pose?.age ?? 0, tick, haste, pose?.walkDist);
        const frameIndex = rowIndex * 4 + (frameNo - 1);
        const frame = baseAtlas.frame(frameIndex);
        const refMeta = baseAtlas.frame(rowIndex * 4).meta as Dir4FrameMeta;
        const curMeta = frame.meta as Dir4FrameMeta;
        const followX = ((curMeta.bbox[0] + curMeta.bbox[2]) - (refMeta.bbox[0] + refMeta.bbox[2])) / 2;
        const followY = ((curMeta.bbox[1] + curMeta.bbox[3]) - (refMeta.bbox[1] + refMeta.bbox[3])) / 2;
        const framePart = `${dir4}${frameNo}`;
        const viewKey = `${baseEntry.setId}/${baseEntry.sex}/${framePart}`;
        if (baseView.frameKey !== viewKey) {
          baseView.sprite.texture = frame.texture;
          baseView.sector = sector;
          baseView.frameKey = viewKey;
        }
        baseView.sprite.position.set(frame.offsetX * scale, frame.offsetY * scale + DIR16_GROUND_OFFSET);
        baseView.sprite.scale.set(scale, scale);
        if (baseView.sprite.tint !== layerTint) baseView.sprite.tint = layerTint;
        baseView.sprite.visible = true;
        const rowSector = rowIndex * 4;
        for (const entry of this.hero16Layers.slice(1)) {
          const view = this.hero16Views.get(hero16ViewKey(entry))!;
          if (!view.atlas) {
            view.sprite.visible = false;
            continue;
          }
          const oframe = view.atlas.frame(rowSector);
          const oKey = `${entry.setId}/${entry.sex}/${dir4}`;
          if (view.frameKey !== oKey) {
            view.sprite.texture = oframe.texture;
            view.sector = rowSector;
            view.frameKey = oKey;
          }
          view.sprite.position.set((oframe.offsetX + followX) * scale, (oframe.offsetY + followY) * scale + DIR16_GROUND_OFFSET);
          view.sprite.scale.set(scale, scale);
          if (view.sprite.tint !== layerTint) view.sprite.tint = layerTint;
          view.sprite.visible = true;
        }
        this.hero16Frame = `${baseEntry.setId}/${baseEntry.sex}/${framePart}`;
      } else {
        const attack4Frame = pose
          ? pose.attackPhase
            ? dir4FrameForAttackTimeline(pose.age, pose.attackPhase)
            : dir4FrameForAttackAge(pose.age)
          : 1;
        const attackStack = this.hero16Layers.some((l) => l.def.slot === 'weapon-attack' || l.def.slot === 'weapon-attack-4dir');
        let frameLabel = '';
        let attackFrameLabel = '';
        for (const entry of this.hero16Layers) {
          const view = this.hero16Views.get(hero16ViewKey(entry))!;
          let frameIndex = sector;
          let framePart: string = dir16SectorName(sector);
          if (entry.def.slot === 'weapon-attack-4dir') {
            const dir4 = dir4SectorForDir16Sector(sector);
            frameIndex = dir4FrameIndex(dir4, attack4Frame);
            framePart = `${dir4}${attack4Frame}`;
          }
          const frame = view.atlas!.frame(frameIndex);
          const viewKey = `${entry.setId}/${entry.sex}/${framePart}`;
          if (view.frameKey !== viewKey) {
            view.sprite.texture = frame.texture;
            view.sector = sector;
            view.frameKey = viewKey;
          }
          // Attack poses stand lower than the carrying cells; shift the helmet overlay
          // down 36 cell px (3.6 display px) so it sits on the attack-pose head.
          const helmetShift = attackStack && entry.def.slot === 'helmet' ? 36 : 0;
          view.sprite.position.set(frame.offsetX * scale, (frame.offsetY + helmetShift) * scale + DIR16_GROUND_OFFSET);
          view.sprite.scale.set(scale, scale);
          if (view.sprite.tint !== layerTint) view.sprite.tint = layerTint;
          view.sprite.visible = true;
          const label = `${entry.setId}/${entry.sex}/${framePart}`;
          frameLabel = label;
          if (entry.def.slot === 'weapon-attack-4dir' || entry.def.slot === 'weapon-attack') attackFrameLabel = label;
        }
        this.hero16Frame = attackFrameLabel || frameLabel;
      }
    } else {
      this.hero16Sector = -1;
      this.hero16Frame = '';
      for (const view of this.hero16Views.values()) view.sprite.visible = false;
    }

    // Portrait-matched hero class sheets override paket20 / hero16 / legacy when loaded.
    const classAtlas = isHeroUnit && wantedClassKey ? this.heroClassAtlas : null;
    const classActor = classAtlas ? heroClassActor(classAtlas.key) : null;
    const requestedHeroClip = paket20ClipFor({ poseClip: pose?.clip, moving, running: heroOpts?.running === true });
    const resolvedClassClip = classActor ? heroClassClipResolve(classActor, requestedHeroClip) : null;
    if (classAtlas && resolvedClassClip && classAtlas.hasClip(resolvedClassClip.name)) {
      if (!this.heroClassSprite) {
        this.heroClassSprite = new Sprite();
        this.heroClassSprite.visible = false;
        this.addChildAt(this.heroClassSprite, 0);
      }
      const now = typeof performance !== 'undefined' && typeof performance.now === 'function' ? performance.now() : -1;
      if (now >= 0) {
        if (this.paket20LastTick !== tick || this.paket20TickAnchorNow < 0) {
          this.paket20TickAnchorNow = now;
          this.paket20LastTick = tick;
        }
      }
      const frac = now >= 0 && this.paket20TickAnchorNow >= 0 ? Math.max(0, Math.min(1, (now - this.paket20TickAnchorNow) / 40)) : 0;
      const clock = tick + frac;
      const age = Math.max(0, pose?.age ?? 0) + frac;
      const animFrame = heroClassFrameIndex(resolvedClassClip.name, resolvedClassClip.clip, moving, age, clock, pose?.clip);
      const sector = dir16SectorForSimDir(dir);
      const cSprite = this.heroClassSprite;
      const cKey = `${classAtlas.key}/${resolvedClassClip.name}/${sector}#${animFrame}`;
      if (cKey !== this.heroClassFrame) {
        const tex = classAtlas.frame(resolvedClassClip.name, sector, animFrame);
        if (tex) cSprite.texture = tex;
        this.heroClassFrame = cKey;
      }
      const place = heroClassDisplayPlacement(resolvedClassClip.clip);
      cSprite.anchor.set(0, 0);
      cSprite.position.set(place.x, place.y);
      cSprite.scale.set(place.scale, place.scale);
      const cTint = stone ? 0x8a8a8a : statusTint > 0 ? statusTint : 0xffffff;
      if (cSprite.tint !== cTint) cSprite.tint = cTint;
      cSprite.visible = true;
      this.heroClassActive = true;
      this.heroClassClip = resolvedClassClip.name;
      this.heroClassSector = sector;
      this.heroClassAnimFrame = animFrame;

      // Hide paket20 / paket21 / hero16 / legacy layers cleanly.
      this.paket20Active = false;
      this.paket20Clip = null;
      this.paket20Sector = -1;
      if (this.paket20Sprite) this.paket20Sprite.visible = false;
      for (const ls of this.paket21LayerSprites.values()) ls.visible = false;
      this.paket21ActiveSlots = [];
      this.hero16Active = false;
      if (this.hero16Root) this.hero16Root.visible = false;
      for (const layer of this.layers) layer.visible = false;
      for (const view of this.hero16Views.values()) view.sprite.visible = false;
    } else {
      this.heroClassActive = false;
      this.heroClassClip = null;
      this.heroClassSector = -1;
      if (this.heroClassSprite) this.heroClassSprite.visible = false;
    }

    // Paket 20 Claim 1: hero / heroine multi-frame 16-dir clips (idle/walk/run/attack/cast/
    // hurt/die). Active only when all 7 sheets for the sex loaded; then the old stack hides.
    const paket20Atlas = isHeroUnit && !this.heroClassActive ? this.paket20Atlas : null;
    if (paket20Atlas) {
      if (!this.paket20Sprite) {
        this.paket20Sprite = new Sprite();
        this.paket20Sprite.visible = false;
        this.addChildAt(this.paket20Sprite, 0);
      }
      const clipName = paket20ClipFor({ poseClip: pose?.clip, moving, running: heroOpts?.running === true });
      const clip = paket20Clip(paket20Atlas.sex, clipName);
      const now = typeof performance !== 'undefined' && typeof performance.now === 'function' ? performance.now() : -1;
      if (now >= 0) {
        if (this.paket20LastTick !== tick || this.paket20TickAnchorNow < 0) {
          this.paket20TickAnchorNow = now;
          this.paket20LastTick = tick;
        }
      }
      const frac = now >= 0 && this.paket20TickAnchorNow >= 0 ? Math.max(0, Math.min(1, (now - this.paket20TickAnchorNow) / 40)) : 0;
      const clock = tick + frac;
      const age = Math.max(0, pose?.age ?? 0) + frac;
      const animFrame = paket20FrameIndex(clipName, clip, moving, age, clock, pose?.clip);
      const sector = dir16SectorForSimDir(dir);
      const pFrame = this.paket20Sprite;
      const pKey = `${paket20Atlas.sex}/${clipName}/${sector}#${animFrame}`;
      if (pKey !== this.paket20Frame) {
        const tex = paket20Atlas.frame(clipName, sector, animFrame);
        if (tex) pFrame.texture = tex;
        this.paket20Frame = pKey;
      }
      const place = paket20DisplayPlacement(clip);
      pFrame.anchor.set(0, 0);
      pFrame.position.set(place.x, place.y);
      pFrame.scale.set(place.scale, place.scale);
      const pTint = stone ? 0x8a8a8a : statusTint > 0 ? statusTint : 0xffffff;
      if (pFrame.tint !== pTint) pFrame.tint = pTint;
      pFrame.visible = true;
      this.paket20Active = true;
      this.paket20Clip = clipName;
      this.paket20Sector = sector;
      this.paket20AnimFrame = animFrame;

      // Paket 21 + 22 Tier 1 overlay layers (armor, sword, spear, shield) aligned to the body.
      const layersAtlas = this.paket21LayersAtlas;
      if (layersAtlas && (clipName === 'walk' || clipName === 'run' || clipName === 'attack')) {
        const layerClipName = clipName as HeroLayerClipName;
        const wanted = selectHeroLayerSlots({
          clip: clipName,
          // Suppress the opaque monochrome gray female armor overlay (paket21/22 heroine-armor-*)
          // so the full-color painted heroine-walk/run body stays visible below the neck.
          hasArmor: !heroOpts?.female && (heroOpts?.hasArmor ?? false),
          hasShield: heroOpts?.hasShield ?? false,
          weaponKind: heroOpts?.weaponKind ?? weaponType,
        });
        const { back, front } = layerZOrderForSector(sector, wanted);
        const activeSet = new Set<HeroLayerSlot>([...back, ...front]);
        const ordered: HeroLayerSlot[] = [...back, ...front];
        for (const [slot, ls] of this.paket21LayerSprites) {
          if (!activeSet.has(slot)) ls.visible = false;
        }
        const renderLayerSlot = (slot: HeroLayerSlot, targetIdx: number) => {
          const lc = layersAtlas.clip(slot, layerClipName);
          if (!lc) return;
          let ls = this.paket21LayerSprites.get(slot);
          if (!ls) {
            ls = new Sprite();
            ls.anchor.set(0, 0);
            ls.visible = false;
            this.paket21LayerSprites.set(slot, ls);
          }
          if (ls.parent !== this) this.addChildAt(ls, Math.min(targetIdx, this.children.length));
          else if (this.getChildIndex(ls) !== targetIdx) this.setChildIndex(ls, Math.min(targetIdx, this.children.length - 1));
          const lKey = `${layersAtlas.sex}/${slot}/${layerClipName}/${sector}#${animFrame}`;
          if (lKey !== this.paket21LayerFrames.get(slot)) {
            const ltex = layersAtlas.frame(slot, layerClipName, sector, animFrame);
            if (ltex) ls.texture = ltex;
            this.paket21LayerFrames.set(slot, lKey);
          }
          const lPlace = layerDisplayPlacement(lc);
          ls.position.set(lPlace.x, lPlace.y);
          ls.scale.set(lPlace.scale, lPlace.scale);
          if (ls.tint !== pTint) ls.tint = pTint;
          ls.visible = true;
        };
        // Position back layers behind paket20Sprite, then paket20Sprite, then front layers.
        let cursor = 0;
        for (const slot of back) renderLayerSlot(slot, cursor++);
        if (this.getChildIndex(pFrame) !== cursor) this.setChildIndex(pFrame, cursor);
        cursor++;
        for (const slot of front) renderLayerSlot(slot, cursor++);
        this.paket21ActiveSlots = ordered;
      } else {
        for (const ls of this.paket21LayerSprites.values()) ls.visible = false;
        this.paket21ActiveSlots = [];
      }

      // The old hero16 stack and the legacy atlas body stay hidden while paket 20 is active.
      this.hero16Active = false;
      if (this.hero16Root) this.hero16Root.visible = false;
      for (const layer of this.layers) layer.visible = false;
      for (const view of this.hero16Views.values()) view.sprite.visible = false;
    } else if (!this.heroClassActive) {
      this.paket20Active = false;
      this.paket20Clip = null;
      this.paket20Sector = -1;
      if (this.paket20Sprite) this.paket20Sprite.visible = false;
      for (const ls of this.paket21LayerSprites.values()) ls.visible = false;
      this.paket21ActiveSlots = [];
    }

    // SPR3: additive hit-flash silhouette. Triggered when the hurt clip starts
    // (frame 0 entry), decays per sim tick. It is a pure overlay: layer tints
    // (palette and status colour) are never replaced, so a poisoning/burning
    // unit keeps its status colour under the flash.
    if (!this.flashSprite) {
      this.flashSprite = new Sprite(this.layers[0]!.texture);
      this.flashSprite.anchor.set(0.5, 0.85);
      this.flashSprite.blendMode = 'add';
      this.flashSprite.tint = 0xffffff;
      this.flashSprite.visible = false;
      this.addChild(this.flashSprite);
    }
    const hurtStart = this.resolvedClip === 'hurt' && n === 0 && (this.prevResolvedClip !== 'hurt' || this.prevFrameN !== 0);
    if (hurtStart && !stone) {
      this.flashAlpha = 0.85;
      this.flashLastTick = tick;
    }
    if (this.flashAlpha > 0.02 && !stone) {
      const dtTicks = this.flashLastTick >= 0 ? tick - this.flashLastTick : 0;
      this.flashAlpha = hitFlashDecay(this.flashAlpha, dtTicks);
      this.flashLastTick = tick;
    }
    if (this.flashAlpha <= 0.02 || stone) this.flashAlpha = 0;
    this.flashSprite.visible = this.flashAlpha > 0.02;
    if (this.flashSprite.visible) {
      const lastEntry = this.hero16Layers[this.hero16Layers.length - 1];
      const top = this.heroClassActive && this.heroClassSprite
        ? this.heroClassSprite
        : this.paket20Active && this.paket20Sprite
          ? this.paket20Sprite
          : this.hero16Active && lastEntry
            ? this.hero16Views.get(hero16ViewKey(lastEntry))?.sprite
            : undefined;
      if (top) {
        this.flashSprite.texture = top.texture;
        this.flashSprite.anchor.set(0, 0);
        this.flashSprite.position.copyFrom(top.position);
        this.flashSprite.scale.copyFrom(top.scale);
      } else {
        this.flashSprite.anchor.set(0.5, 0.85);
        this.flashSprite.position.set(0, 0);
        this.flashSprite.texture = this.layers[0]!.texture;
        this.flashSprite.scale.copyFrom(this.layers[0]!.scale);
      }
      this.flashSprite.alpha = this.flashAlpha;
    }
    this.prevResolvedClip = this.resolvedClip;
    this.prevFrameN = n;

    const effectiveTint = this.bossDef && statusTint === 0 ? this.bossDef.auraTint : statusTint;
    const pk = `${team}:${armour}:${level}:${stone}:${effectiveTint}:${isHeroUnit}:${weaponType}:${armourItemTint}`;
    if (pk !== this.paletteKey) {
      if (stone) {
        this.layers.forEach((l) => { l.tint = 0x8a8a8a; });
      } else if (effectiveTint > 0) {
        this.layers.forEach((l) => { l.tint = effectiveTint; });
      } else if (isHeroUnit && team === 0) {
        // Heroic dark fantasy materials:
        // layer 0: base full-RGB (preserves authentic skin tones on face/beard, dark leather boots/gloves, weapon hilts, shadows)
        this.layers[0].tint = 0xffffff;
        // layer 1: deep heraldic midnight navy mantle & crest
        this.layers[1].tint = 0x1e40af;
        // layer 2: the worn item's stable colour, or the tier tint when nothing is equipped
        this.layers[2].tint = armourItemTint || (HERO_ARMOUR_TINTS[Math.min(HERO_ARMOUR_TINTS.length - 1, Math.max(0, armour))] ?? 0x71797e);
        // layer 3: antique burnished gold accents, lion crest & pommel
        this.layers[3].tint = weaponType === 'staff' ? 0x67e8f9 : weaponType === 'bow' ? 0xa3e635 : 0xf59e0b;
      } else {
        palette(team, armour, level).forEach((tint, i) => {
          this.layers[i].tint = tint;
        });
      }
      this.paletteKey = pk;
    }

    if (this.helmetSprite && this.helmetForm) {
      const helmetTint = stone ? 0x8a8a8a : effectiveTint > 0 ? effectiveTint : (this.helmetTint || 0xffffff);
      this.helmetSprite.update(this.resolvedClip, dir, n, helmetTint);
    }

    // SPR2: secondary motion over the existing frames (breathing / bob /
    // squash-and-stretch / recoil). Stone units and reduced-motion stay rigid.
    if (this.baseScaleX <= 0 && this.scale.x > 0) {
      this.baseScaleX = this.scale.x;
      this.baseScaleY = this.scale.y;
    }
    if (this.baseScaleX > 0) {
      const disableProceduralMotion = this.heroClassActive || this.paket20Active || this.hero16Active;
      if (stone || this.reducedMotion || disableProceduralMotion) {
        this.scale.set(this.baseScaleX, this.baseScaleY);
      } else {
        const motion = secondaryMotion(pose, tick, moving, this.motionPhase);
        this.scale.set(this.baseScaleX * motion.scaleX, this.baseScaleY * motion.scaleY);
      }
    }
  }

  override destroy(options?: Parameters<Container['destroy']>[0]): void {
    this.outlineDestroyed = true;
    this.outlineFilter?.destroy();
    this.outlineFilter = null;
    if (this.filters) this.filters = null;
    this.hero16Views.clear();
    this.hero16Layers = [];
    this.heroClassSprite = null;
    this.heroClassAtlas = null;
    this.paket20Sprite = null;
    this.paket20Atlas = null;
    this.paket21LayerSprites.clear();
    this.paket21LayerFrames.clear();
    this.paket21LayersAtlas = null;
    this.paket21ActiveSlots = [];
    super.destroy(options);
  }

  /** Read-only diagnostics for browser regression tests and the art budget spike. */
  inspect() {
    return {
      unit: this.atlas.unit,
      frame: this.frameKey,
      colors: this.layers.map((s) => s.tint),
      requestedClip: this.requestedClip,
      resolvedClip: this.resolvedClip,
      fallback: this.requestedClip !== this.resolvedClip,
      finished: this.finished,
      unresolved: this.unresolved,
      sources: new Set(this.layers.map((s) => s.texture.source.uid)).size,
      source: this.atlas.source.source.uid,
      filters: this.layers.some((s) => !!s.filters),
      outline: !!this.outlineFilter,
      visible: this.visible,
      weaponType: this.weaponType,
      armorTier: this.armorTier,
      heroicScale: this.heroicScale,
      helmet: this.helmetSprite?.inspect() ?? null,
      hero16: this.inspectHero16(),
      paket20: {
        active: this.paket20Active,
        sex: this.paket20Atlas?.sex ?? this.paket20Requested,
        clip: this.paket20Clip,
        frame: this.paket20Frame,
        sector: this.paket20Sector,
        animFrame: this.paket20AnimFrame,
        frameCount: this.paket20Clip && this.paket20Atlas ? this.paket20Atlas.frameCount(this.paket20Clip) : 0,
        layers: this.paket21ActiveSlots,
      },
      heroClass: {
        active: this.heroClassActive,
        key: this.heroClassAtlas?.key ?? this.heroClassRequested,
        clip: this.heroClassClip,
        frame: this.heroClassFrame,
        sector: this.heroClassSector,
        animFrame: this.heroClassAnimFrame,
        frameCount: this.heroClassClip && this.heroClassAtlas ? this.heroClassAtlas.frameCount(this.heroClassClip) : 0,
      },
    };
  }

  private inspectHero16() {
    const lastEntry = this.hero16Layers[this.hero16Layers.length - 1];
    const lastView = lastEntry ? this.hero16Views.get(hero16ViewKey(lastEntry)) : undefined;
    return {
      active: this.hero16Active,
      layers: this.hero16Layers.map((entry) => {
        const view = this.hero16Views.get(hero16ViewKey(entry));
        return { slot: entry.slot, set: entry.setId, sex: entry.sex, piece: entry.piece, loaded: !!view?.atlas, sector: view?.sector ?? -1 };
      }),
      sector: this.hero16Sector,
      sectorName: this.hero16Sector >= 0 ? dir16SectorName(this.hero16Sector) : null,
      frame: this.hero16Frame,
      source: this.hero16Active && lastView ? lastView.sprite.texture.source.uid : 0,
    };
  }
}
