/**
 * A4 — Spell VFX Polish:
 * - Unified school color language:
 *   - fire: orange
 *   - frost (water): cyan
 *   - arcane (astral): violet
 *   - shadow: green-black
 *   - holy / earth: gold-ochre
 *   - air: electric sky-white
 * - Additive glow descriptors
 * - Transient ground light bursts
 *
 * RB-06 — readable per-school silhouettes (RITEBORN-SPEC §5):
 *   every cast lays down a ground decal with a shape that still reads in a
 *   frozen frame. The core of every effect is near-white; the school colour
 *   lives only in the halo / rim. Decals live in their own pooled list
 *   (1.2 s), while the bright core burst keeps its 0.26–0.38 s life.
 */

import type { FxConfig } from './config';
import { FxPool } from './pool';

export type SpellSchool = 'fire' | 'frost' | 'arcane' | 'shadow' | 'holy' | 'earth' | 'air';

/**
 * Near-white cores. Riteborn's rule (SPEC §5): the core is almost white and
 * the school colour only lights the rim, so every school still reads as a
 * "light" first and a colour second.
 */
const CORE_WARM_WHITE = 0xfff6e2; // fire / earth — barely warm
const CORE_WHITE = 0xffffff; // frost / shadow / air — pure
const CORE_LILAC_WHITE = 0xfffbff; // arcane — a hint of violet
const CORE_HOLY_WHITE = 0xfff9e8; // holy — a hint of gold

export interface SpellSchoolPalette {
  school: SpellSchool;
  primary: number;
  core: number;
  glow: number;
  ring: number;
}

export const SPELL_SCHOOL_PALETTES: Readonly<Record<SpellSchool, SpellSchoolPalette>> = {
  fire: {
    school: 'fire',
    primary: 0xff6a1a,
    core: CORE_WARM_WHITE,
    glow: 0xff3b00,
    ring: 0xff9436,
  },
  frost: {
    school: 'frost',
    primary: 0x38d8ff,
    core: CORE_WHITE,
    glow: 0x0088ff,
    ring: 0x7ae8ff,
  },
  arcane: {
    school: 'arcane',
    primary: 0xb858ff,
    core: CORE_LILAC_WHITE,
    glow: 0x7020e0,
    ring: 0xd48aff,
  },
  shadow: {
    school: 'shadow',
    primary: 0x28c868,
    core: CORE_WHITE,
    glow: 0x0c2416,
    ring: 0x1a7a42,
  },
  holy: {
    school: 'holy',
    primary: 0xe8b838,
    core: CORE_HOLY_WHITE,
    glow: 0xb88618,
    ring: 0xffd860,
  },
  earth: {
    school: 'earth',
    primary: 0xd4a43c,
    core: CORE_WARM_WHITE,
    glow: 0x8c6218,
    ring: 0xb59a6a,
  },
  air: {
    school: 'air',
    primary: 0x6ac8ff,
    core: CORE_WHITE,
    glow: 0x3888ff,
    ring: 0xd8f0ff,
  },
};

/** Recognisable ground silhouette shapes (one per school). */
export type SpellDecalShape =
  | 'boneSpikes' // earth — column + crown of stone/bone spikes
  | 'echoRing' // shadow — dark ring + thin outward echoes
  | 'concentric' // arcane — concentric rings / pulse
  | 'iceNeedles' // frost — needles in a circle
  | 'emberRing' // fire — ring + rising sparks
  | 'lightColumn' // holy — column of light + arch
  | 'windArc'; // air — thin travelling wave / arc

export interface SpellSilhouette {
  school: SpellSchool;
  shape: SpellDecalShape;
  /** Base world-space radius in px at 96 px knight. */
  radius: number;
  /** Vertical extent as a multiple of the radius. */
  height: number;
  /** Baseline number of spikes / needles / sparks / rings. */
  detail: number;
  /** Rotation speed, radians per second of life. */
  spin: number;
}

export const SPELL_SILHOUETTES: Readonly<Record<SpellSchool, SpellSilhouette>> = {
  earth: { school: 'earth', shape: 'boneSpikes', radius: 44, height: 1.5, detail: 7, spin: 0 },
  shadow: { school: 'shadow', shape: 'echoRing', radius: 50, height: 0.55, detail: 5, spin: -0.7 },
  arcane: { school: 'arcane', shape: 'concentric', radius: 54, height: 0.5, detail: 3, spin: 1.5 },
  frost: { school: 'frost', shape: 'iceNeedles', radius: 50, height: 1.0, detail: 8, spin: 0 },
  fire: { school: 'fire', shape: 'emberRing', radius: 46, height: 1.1, detail: 6, spin: 0.5 },
  holy: { school: 'holy', shape: 'lightColumn', radius: 48, height: 2.2, detail: 2, spin: 0 },
  air: { school: 'air', shape: 'windArc', radius: 58, height: 0.6, detail: 3, spin: 2.2 },
};

/** Total decal lifetime: long enough to read, short enough to stay under 1.6 s. */
export const SPELL_DECAL_LIFE_MS = 1200;

/** Resolve numeric SpellDef.school (1..5) or string name to a SpellSchool. */
export function resolveSpellSchool(school: SpellSchool | number): SpellSchool {
  if (typeof school === 'string') {
    if (school in SPELL_SCHOOL_PALETTES) return school;
    return 'arcane';
  }
  switch (school) {
    case 1:
      return 'fire';
    case 2:
      return 'frost';
    case 3:
      return 'air';
    case 4:
      return 'earth';
    case 5:
      return 'arcane';
    default:
      return 'arcane';
  }
}

export function getSpellSchoolPalette(school: SpellSchool | number): SpellSchoolPalette {
  return SPELL_SCHOOL_PALETTES[resolveSpellSchool(school)];
}

export function getSpellSilhouette(school: SpellSchool | number): SpellSilhouette {
  return SPELL_SILHOUETTES[resolveSpellSchool(school)];
}

export interface GlowDescriptor {
  x: number;
  y: number;
  radius: number;
  color: number;
  alpha: number;
  blendMode: 'add';
  school: SpellSchool;
}

export interface GroundLightBurst {
  x: number;
  y: number;
  startRadius: number;
  endRadius: number;
  currentRadius: number;
  color: number;
  coreColor: number;
  alpha: number;
  lifeMs: number;
  maxLifeMs: number;
  school: SpellSchool;
  blendMode: 'add';
}

/**
 * Pooled ground decal. All animation state is written in place by update() —
 * the renderer only reads it, so a frame is allocation free.
 */
export interface SpellGroundDecal {
  x: number;
  y: number;
  school: SpellSchool;
  shape: SpellDecalShape;
  color: number;
  coreColor: number;
  ringColor: number;
  glowColor: number;
  /** Base world-space radius. */
  size: number;
  height: number;
  /** Baseline detail count (spikes/needles/sparks/rings). */
  detail: number;
  /** Actual detail count for this emit (lower on 'low'). */
  count: number;
  spinRate: number;
  /** 0..1 lifetime progress. */
  t: number;
  /** Fade alpha already combined with the school base alpha. */
  alpha: number;
  /** Radial spread 1 → ~1.35 over the life. */
  spread: number;
  /** 0..1 growth of spikes / needles / column. */
  rise: number;
  /** Current rotation, radians. */
  spin: number;
  /** Breathing term 0.5..1.5, 1 when reduced motion. */
  pulse: number;
  lifeMs: number;
  maxLifeMs: number;
  blendMode: 'add';
}

function createBurst(): GroundLightBurst {
  return {
    x: 0,
    y: 0,
    startRadius: 10,
    endRadius: 48,
    currentRadius: 10,
    color: 0xff6a1a,
    coreColor: 0xffd26a,
    alpha: 0.85,
    lifeMs: 0,
    maxLifeMs: 280,
    school: 'fire',
    blendMode: 'add',
  };
}

function resetBurst(b: GroundLightBurst): void {
  b.x = 0;
  b.y = 0;
  b.startRadius = 10;
  b.endRadius = 48;
  b.currentRadius = 10;
  b.color = 0xff6a1a;
  b.coreColor = 0xffd26a;
  b.alpha = 0.85;
  b.lifeMs = 0;
  b.maxLifeMs = 280;
  b.school = 'fire';
  b.blendMode = 'add';
}

function createDecal(): SpellGroundDecal {
  return {
    x: 0,
    y: 0,
    school: 'fire',
    shape: 'emberRing',
    color: 0xff6a1a,
    coreColor: 0xfff6e2,
    ringColor: 0xff9436,
    glowColor: 0xff3b00,
    size: 46,
    height: 1.1,
    detail: 6,
    count: 6,
    spinRate: 0.5,
    t: 0,
    alpha: 0,
    spread: 1,
    rise: 0,
    spin: 0,
    pulse: 1,
    lifeMs: 0,
    maxLifeMs: SPELL_DECAL_LIFE_MS,
    blendMode: 'add',
  };
}

function resetDecal(d: SpellGroundDecal): void {
  d.x = 0;
  d.y = 0;
  d.school = 'fire';
  d.shape = 'emberRing';
  d.color = 0xff6a1a;
  d.coreColor = 0xfff6e2;
  d.ringColor = 0xff9436;
  d.glowColor = 0xff3b00;
  d.size = 46;
  d.height = 1.1;
  d.detail = 6;
  d.count = 6;
  d.spinRate = 0.5;
  d.t = 0;
  d.alpha = 0;
  d.spread = 1;
  d.rise = 0;
  d.spin = 0;
  d.pulse = 1;
  d.lifeMs = 0;
  d.maxLifeMs = SPELL_DECAL_LIFE_MS;
  d.blendMode = 'add';
}

export class SpellVfxSystem {
  readonly lightBursts: FxPool<GroundLightBurst>;
  readonly groundDecals: FxPool<SpellGroundDecal>;

  constructor(private config: FxConfig) {
    this.lightBursts = new FxPool<GroundLightBurst>(32, createBurst, resetBurst, config.maxLightBursts);
    // One decal per burst, under the same simultaneous-effect ceiling.
    this.groundDecals = new FxPool<SpellGroundDecal>(32, createDecal, resetDecal, config.maxLightBursts);
  }

  setConfig(config: FxConfig): void {
    this.config = config;
    this.lightBursts.setCap(config.maxLightBursts);
    this.groundDecals.setCap(config.maxLightBursts);
  }

  /** Build an additive glow descriptor for a spell projectile, aura, or impact. */
  createGlowDescriptor(
    x: number,
    y: number,
    school: SpellSchool | number,
    radius = 28,
    intensity = 0.75,
  ): GlowDescriptor {
    const resolved = resolveSpellSchool(school);
    const palette = SPELL_SCHOOL_PALETTES[resolved];
    const alphaScale = this.config.quality === 'low' ? 0.65 : 1.0;
    return {
      x,
      y,
      radius,
      color: palette.glow,
      alpha: Math.max(0, Math.min(1, intensity * alphaScale)),
      blendMode: 'add',
      school: resolved,
    };
  }

  /**
   * Lay down the school's ground silhouette. Returns null only when the pool
   * is disabled; otherwise it always produces a decal so the shape is never
   * lost on 'low' — only the decoration count drops.
   */
  emitSpellSilhouette(
    x: number,
    y: number,
    school: SpellSchool | number,
    radius = 52,
  ): SpellGroundDecal | null {
    const decal = this.groundDecals.acquire();
    if (!decal) return null;
    const resolved = resolveSpellSchool(school);
    const palette = SPELL_SCHOOL_PALETTES[resolved];
    const silhouette = SPELL_SILHOUETTES[resolved];
    const low = this.config.quality === 'low';

    decal.x = x;
    decal.y = y;
    decal.school = resolved;
    decal.shape = silhouette.shape;
    decal.color = palette.primary;
    decal.coreColor = palette.core;
    decal.ringColor = palette.ring;
    decal.glowColor = palette.glow;
    // Keep the silhouette size roughly cast-scaled, but bound it so the shape
    // stays legible on both small bolts and AoE impacts.
    decal.size = Math.max(silhouette.radius, Math.min(96, radius * 0.95));
    decal.height = silhouette.height;
    decal.detail = silhouette.detail;
    decal.count = low ? Math.max(3, Math.round(silhouette.detail * 0.65)) : silhouette.detail;
    decal.spinRate = silhouette.spin;
    decal.t = 0;
    decal.alpha = 0;
    decal.spread = 1;
    decal.rise = 0;
    decal.spin = 0;
    decal.pulse = 1;
    decal.lifeMs = 0;
    decal.maxLifeMs = SPELL_DECAL_LIFE_MS;
    decal.blendMode = 'add';
    return decal;
  }

  /** Emit a transient ground light burst that briefly illuminates terrain on cast/impact. */
  emitGroundLightBurst(
    x: number,
    y: number,
    school: SpellSchool | number,
    radius = 52,
    durationMs = 280,
  ): GroundLightBurst | null {
    const burst = this.lightBursts.acquire();
    if (!burst) return null;
    const resolved = resolveSpellSchool(school);
    const palette = SPELL_SCHOOL_PALETTES[resolved];
    burst.x = x;
    burst.y = y;
    burst.startRadius = Math.max(8, radius * 0.3);
    burst.endRadius = radius;
    burst.currentRadius = burst.startRadius;
    burst.color = palette.primary;
    burst.coreColor = palette.core;
    burst.alpha = this.config.reducedMotion ? 0.5 : 0.85;
    burst.lifeMs = 0;
    burst.maxLifeMs = Math.max(80, durationMs);
    burst.school = resolved;
    burst.blendMode = 'add';
    // The bright core is the first 0.3–0.5 s; the silhouette is what remains.
    this.emitSpellSilhouette(x, y, resolved, radius);
    return burst;
  }

  update(dtMs: number): void {
    this.lightBursts.updateEach((b) => {
      b.lifeMs += dtMs;
      if (b.lifeMs >= b.maxLifeMs) return false;
      const t = b.lifeMs / b.maxLifeMs;
      const easeOut = 1 - (1 - t) * (1 - t);
      b.currentRadius = b.startRadius + (b.endRadius - b.startRadius) * easeOut;
      b.alpha = (this.config.reducedMotion ? 0.5 : 0.85) * (1 - t);
      return true;
    });

    const motion = !this.config.reducedMotion;
    const baseAlpha = this.config.reducedMotion ? 0.55 : 0.85;
    this.groundDecals.updateEach((d) => {
      d.lifeMs += dtMs;
      if (d.lifeMs >= d.maxLifeMs) return false;
      const t = d.lifeMs / d.maxLifeMs;
      const easeOut = 1 - (1 - t) * (1 - t);
      const fadeIn = t < 0.08 ? t / 0.08 : 1;
      const fadeOut = t > 0.6 ? 1 - (t - 0.6) / 0.4 : 1;
      d.t = t;
      d.alpha = baseAlpha * fadeIn * fadeOut;
      d.spread = 1 + 0.35 * easeOut;
      d.rise = motion ? Math.min(1, t / 0.35) : 1;
      d.spin = motion ? d.spinRate * (d.lifeMs / 1000) : 0;
      d.pulse = motion ? 1 + 0.5 * Math.sin(t * Math.PI * 3) : 1;
      return true;
    });
  }

  clear(): void {
    this.lightBursts.clear();
    this.groundDecals.clear();
  }
}
