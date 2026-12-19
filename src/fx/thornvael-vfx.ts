/**
 * VFX1 — thornvael-vfx pilot: shadow bolt / energy wave.
 *
 * Data + layers (docs/skills/thornvael-vfx/SKILL.md, templates/effect-def.json):
 *   origin (hero hand) -> target (enemy center), impact, ground contact at feet.
 * Roles below the scene (z-order): ground | back | core | pigment | highlight |
 * fragments | front | flash. The dark pigment mass is drawn normal-blend and
 * stays dark; additive is used only for the thin core, rim highlights, sparks
 * and a local <= 2-frame flash. Mass and dust dissolve by noise threshold
 * (erosion), never by a uniform fade. All randomness is seeded and pooled —
 * the same seed + origin/target produces the same effect.
 *
 * Pure module (no pixi.js import) so guard tests run without a DOM/WebGL.
 */

export type VfxRole =
  | 'ground'
  | 'back'
  | 'core'
  | 'pigment'
  | 'highlight'
  | 'fragments'
  | 'front'
  | 'flash';

export type VfxBlend = 'normal' | 'additive' | 'screen';

export interface VfxLayerDef {
  role: VfxRole;
  blend: VfxBlend;
  startMs: number;
  durationMs: number;
  easing?: 'linear' | 'easeOut';
  /** Noise-threshold dissolve (alpha threshold), never a uniform fade. */
  erosion?: { thresholdFrom: number; thresholdTo: number };
}

export interface ShadowBoltEffectDef {
  id: string;
  seed: number;
  durationMs: number;
  impactTimeMs: number;
  origin: 'hero-hand';
  target: 'enemy-center';
  groundContact: 'target-feet';
  budget: {
    maxLayers: number;
    maxParticles: number;
    maxFlashFrames: number;
    maxFlashAlpha: number;
  };
  flash: {
    durationMs: number;
    secondOffsetMs: number;
    secondDurationMs: number;
    intensity: number;
    secondIntensity: number;
    radius: number;
    color: number;
  };
  particles: {
    dustPuffs: number;
    sparks: number;
    pool: true;
    seeded: true;
  };
  layers: readonly VfxLayerDef[];
}

export const SHADOW_BOLT_EFFECT: ShadowBoltEffectDef = {
  id: 'shadow-bolt',
  seed: 1,
  durationMs: 700,
  impactTimeMs: 380,
  origin: 'hero-hand',
  target: 'enemy-center',
  groundContact: 'target-feet',
  budget: { maxLayers: 8, maxParticles: 120, maxFlashFrames: 2, maxFlashAlpha: 0.72 },
  // 30 ms = at most 2 rendered frames at 60 fps; localized radius, capped alpha.
  flash: {
    durationMs: 30,
    secondOffsetMs: 17,
    secondDurationMs: 13,
    intensity: 0.72,
    secondIntensity: 0.3,
    radius: 20,
    color: 0xf2e4ff,
  },
  particles: { dustPuffs: 6, sparks: 14, pool: true, seeded: true },
  layers: [
    { role: 'ground', blend: 'normal', startMs: 380, durationMs: 320, easing: 'easeOut' },
    { role: 'back', blend: 'normal', startMs: 0, durationMs: 380, easing: 'easeOut' },
    { role: 'core', blend: 'additive', startMs: 0, durationMs: 380, easing: 'easeOut' },
    { role: 'pigment', blend: 'normal', startMs: 0, durationMs: 700, erosion: { thresholdFrom: 0, thresholdTo: 0.85 } },
    { role: 'highlight', blend: 'additive', startMs: 0, durationMs: 700, easing: 'easeOut' },
    { role: 'fragments', blend: 'additive', startMs: 380, durationMs: 300, easing: 'easeOut' },
    { role: 'front', blend: 'normal', startMs: 0, durationMs: 700 },
    { role: 'flash', blend: 'additive', startMs: 380, durationMs: 30 },
  ],
};

/** Astral (shadow) bolt spells that launch a projectile: Weaken, Mana Burn, Siphon Ley, Marrow Dart. */
export const SHADOW_BOLT_SPELLS: ReadonlySet<number> = new Set([20, 30, 46, 48]);

export const MAX_SHADOW_BOLTS = 3;
export const SHADOW_BOLT_OP_CAPACITY = 360;

const OP_GROUND = 'ground' as const;
const OP_MASS = 'mass' as const;
const OP_ADD = 'add' as const;
export type ShadowBoltOpGroup = 'ground' | 'mass' | 'add';

export type ShadowBoltOpKind =
  | 'fillCircle'
  | 'strokeCircle'
  | 'fillEllipse'
  | 'strokeEllipse'
  | 'line';

/** Pooled draw command. Fields are mutated in place; never allocated per frame. */
export interface ShadowBoltOp {
  kind: ShadowBoltOpKind;
  group: ShadowBoltOpGroup;
  x: number;
  y: number;
  r: number;
  rx: number;
  ry: number;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  width: number;
  color: number;
  alpha: number;
}

/** Deterministic mulberry32 PRNG (same seed -> same stream). */
export function seededRng(seed: number): () => number {
  let a = (seed >>> 0) || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash01(n: number): number {
  let x = n | 0;
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
  x ^= x >>> 16;
  return (x >>> 0) / 4294967296;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function easeOut(t: number): number {
  const u = 1 - t;
  return 1 - u * u;
}

interface DustParam {
  angle: number;
  speed: number;
  delayMs: number;
  lifeMs: number;
  size: number;
  rise: number;
  wobble: number;
  noiseA: number;
  noiseB: number;
  tone: number;
}
interface SparkParam {
  angle: number;
  speed: number;
  delayMs: number;
  lifeMs: number;
  size: number;
  tone: number;
}
interface TravelCell {
  across: number;
  radius: number;
  noise: number;
  tone: number;
  phase: number;
}
interface PoolCell {
  angle: number;
  dist: number;
  radius: number;
  noise: number;
  tone: number;
  drift: number;
}
interface LaunchSpark {
  angle: number;
  speed: number;
  delayMs: number;
  lifeMs: number;
}

const MAX_DUST = 6;
const MAX_SPARKS = 14;
const MAX_TRAVEL_CELLS = 16;
const MAX_POOL_CELLS = 20;
const MAX_LAUNCH_SPARKS = 5;

const DARK_TONES = [0x1b0630, 0x2a0c4a, 0x360f5e] as const;
const DARK_FOLD = 0x240a3e;
const DARK_FOLD_BACK = 0x2b0c4d;
const DARK_COOL = 0x180a26;
const DUST_TONES = [0x6a5a78, 0x534663, 0x7a6c85] as const;
const CORE_COLOR = 0xfbf5ff;
const RIM_COLORS = [0xb46bff, 0x9a5cff, 0xc79bff] as const;
const SPARK_COLORS = [0xe9d5ff, 0xc084fc, 0xd8b4fe] as const;

interface BoltSlot {
  active: boolean;
  seed: number;
  ageMs: number;
  // world px points: hand, target center, ground contact
  hx: number;
  hy: number;
  tcx: number;
  tcy: number;
  gx: number;
  gy: number;
  ux: number;
  uy: number;
  nx: number;
  ny: number;
  len: number;
  dust: DustParam[];
  sparks: SparkParam[];
  cells: TravelCell[];
  pool: PoolCell[];
  launch: LaunchSpark[];
}

function makeSlot(): BoltSlot {
  return {
    active: false,
    seed: 1,
    ageMs: 0,
    hx: 0,
    hy: 0,
    tcx: 0,
    tcy: 0,
    gx: 0,
    gy: 0,
    ux: 1,
    uy: 0,
    nx: 0,
    ny: 1,
    len: 1,
    dust: Array.from({ length: MAX_DUST }, () => ({
      angle: 0,
      speed: 0,
      delayMs: 0,
      lifeMs: 1,
      size: 1,
      rise: 0,
      wobble: 0,
      noiseA: 1,
      noiseB: 1,
      tone: 0,
    })),
    sparks: Array.from({ length: MAX_SPARKS }, () => ({
      angle: 0,
      speed: 0,
      delayMs: 0,
      lifeMs: 1,
      size: 1,
      tone: 0,
    })),
    cells: Array.from({ length: MAX_TRAVEL_CELLS }, () => ({
      across: 0,
      radius: 1,
      noise: 1,
      tone: 0,
      phase: 0,
    })),
    pool: Array.from({ length: MAX_POOL_CELLS }, () => ({
      angle: 0,
      dist: 0,
      radius: 1,
      noise: 1,
      tone: 0,
      drift: 0,
    })),
    launch: Array.from({ length: MAX_LAUNCH_SPARKS }, () => ({
      angle: 0,
      speed: 0,
      delayMs: 0,
      lifeMs: 1,
    })),
  };
}

function makeOp(): ShadowBoltOp {
  return {
    kind: 'fillCircle',
    group: OP_ADD,
    x: 0,
    y: 0,
    r: 0,
    rx: 0,
    ry: 0,
    x0: 0,
    y0: 0,
    x1: 0,
    y1: 0,
    width: 1,
    color: 0xffffff,
    alpha: 0,
  };
}

export interface ShadowBoltTriggerPoints {
  /** Caster tile center in world px (fixed-point cast event * TILE / FP). */
  ox: number;
  oy: number;
  /** Target tile center in world px. */
  tx: number;
  ty: number;
}

export class ShadowBoltRuntime {
  readonly def = SHADOW_BOLT_EFFECT;
  readonly ops: ShadowBoltOp[] = Array.from({ length: SHADOW_BOLT_OP_CAPACITY }, makeOp);
  opCount = 0;
  private readonly slots: BoltSlot[] = Array.from({ length: MAX_SHADOW_BOLTS }, makeSlot);
  private quality = 2;
  private reducedMotion = false;
  private reducedFlash = false;
  /** Number of casts triggered (for diagnostics/tests). */
  triggerCount = 0;

  get activeCount(): number {
    let n = 0;
    for (const s of this.slots) if (s.active) n++;
    return n;
  }

  get isReducedFlash(): boolean {
    return this.reducedFlash;
  }

  setQuality(q: number): void {
    this.quality = q <= 0 ? 0 : q === 1 ? 1 : 2;
    if (this.quality === 0) this.clear();
  }

  setReducedMotion(on: boolean): void {
    this.reducedMotion = on;
  }

  setReducedFlash(on: boolean): void {
    this.reducedFlash = on;
  }

  clear(): void {
    for (const s of this.slots) s.active = false;
    this.opCount = 0;
  }

  private maxConcurrent(): number {
    if (this.quality === 0) return 0;
    return this.quality === 1 ? 2 : MAX_SHADOW_BOLTS;
  }

  /**
   * Start the effect from caster tile center to target tile center.
   * Origin is the hero hand, target is the enemy center, ground contact is the
   * target's feet. Same seed + points -> identical effect.
   */
  trigger(ox: number, oy: number, tx: number, ty: number, seed: number = this.def.seed): boolean {
    if (this.quality === 0) return false;
    let slot: BoltSlot | null = null;
    for (const s of this.slots) {
      if (!s.active) {
        slot = s;
        break;
      }
    }
    if (!slot) {
      // Pool is at its cap: recycle the oldest cast (bounded work, no allocation).
      let oldest = this.slots[0];
      for (const s of this.slots) if (s.ageMs > oldest.ageMs) oldest = s;
      slot = oldest;
    }
    let dx = tx - ox;
    let dy = ty - oy;
    let len = Math.hypot(dx, dy);
    if (len < 0.001) {
      dx = 1;
      dy = 0;
      len = 1;
    }
    const ux = dx / len;
    const uy = dy / len;
    const nx = -uy;
    const ny = ux;

    slot.active = true;
    slot.seed = seed >>> 0;
    slot.ageMs = 0;
    slot.len = len;
    slot.ux = ux;
    slot.uy = uy;
    slot.nx = nx;
    slot.ny = ny;
    // Hero hand (slightly toward the target, raised), enemy center, target feet.
    slot.hx = ox + ux * 10;
    slot.hy = oy - 14 + uy * 6;
    slot.tcx = tx;
    slot.tcy = ty - 12;
    slot.gx = tx;
    slot.gy = ty + 16;

    const rng = seededRng(slot.seed);
    const base = Math.atan2(uy, ux);
    for (let i = 0; i < MAX_DUST; i++) {
      const d = slot.dust[i];
      // Fan out along the ground around the impact, biased sideways/slightly back.
      d.angle = base + Math.PI + (i / MAX_DUST - 0.5) * Math.PI * 1.15 + (rng() - 0.5) * 0.45;
      d.speed = 26 + rng() * 30;
      d.delayMs = rng() * 110;
      d.lifeMs = 260 + rng() * 160;
      d.size = 5.5 + rng() * 5;
      d.rise = 6 + rng() * 10;
      d.wobble = rng() * Math.PI * 2;
      d.noiseA = 0.25 + rng() * 0.75;
      d.noiseB = 0.2 + rng() * 0.75;
      d.tone = Math.floor(rng() * 3);
    }
    for (let i = 0; i < MAX_SPARKS; i++) {
      const s = slot.sparks[i];
      s.angle = base + Math.PI + (rng() - 0.5) * Math.PI * 1.7;
      s.speed = 70 + rng() * 130;
      s.delayMs = rng() * 60;
      s.lifeMs = 170 + rng() * 150;
      s.size = 1.3 + rng() * 1.6;
      s.tone = Math.floor(rng() * 3);
    }
    for (let i = 0; i < MAX_TRAVEL_CELLS; i++) {
      const c = slot.cells[i];
      c.across = rng() * 2 - 1;
      c.radius = 6.2 + rng() * 3.4;
      // Noise floor above the early erosion threshold so gaps come from the
      // seeded holes + rising threshold, not from immediate deletion.
      c.noise = 0.2 + rng() * 0.8;
      c.tone = Math.floor(rng() * 3);
      c.phase = rng() * Math.PI * 2;
    }
    for (let i = 0; i < MAX_POOL_CELLS; i++) {
      const c = slot.pool[i];
      c.angle = rng() * Math.PI * 2;
      c.dist = 4 + rng() * 24;
      c.radius = 5.5 + rng() * 6.5;
      c.noise = 0.4 + rng() * 0.6;
      c.tone = Math.floor(rng() * 3);
      c.drift = 8 + rng() * 18;
    }
    for (let i = 0; i < MAX_LAUNCH_SPARKS; i++) {
      const l = slot.launch[i];
      l.angle = base + (rng() - 0.5) * 2.3;
      l.speed = 40 + rng() * 70;
      l.delayMs = rng() * 30;
      l.lifeMs = 120 + rng() * 110;
    }
    this.triggerCount++;
    return true;
  }

  /** Advance every live cast and rebuild the pooled draw-op list (allocation free). */
  update(dtMs: number): void {
    this.opCount = 0;
    if (this.quality === 0) return;
    for (const slot of this.slots) {
      if (!slot.active) continue;
      slot.ageMs += dtMs;
      if (slot.ageMs >= this.def.durationMs) {
        slot.active = false;
        continue;
      }
      this.emitSlot(slot);
    }
  }

  // ---- pooled op writers ----
  private take(kind: ShadowBoltOpKind, group: ShadowBoltOpGroup, color: number, alpha: number): ShadowBoltOp | null {
    if (alpha <= 0.01 || this.opCount >= SHADOW_BOLT_OP_CAPACITY) return null;
    const op = this.ops[this.opCount++];
    op.kind = kind;
    op.group = group;
    op.color = color;
    op.alpha = alpha > 1 ? 1 : alpha;
    return op;
  }

  private fillCircle(group: ShadowBoltOpGroup, x: number, y: number, r: number, color: number, alpha: number): void {
    if (r <= 0.15) return;
    const op = this.take('fillCircle', group, color, alpha);
    if (!op) return;
    op.x = x;
    op.y = y;
    op.r = r;
  }

  private strokeCircle(group: ShadowBoltOpGroup, x: number, y: number, r: number, color: number, alpha: number, width: number): void {
    const op = this.take('strokeCircle', group, color, alpha);
    if (!op) return;
    op.x = x;
    op.y = y;
    op.r = r;
    op.width = width;
  }

  private fillEllipse(group: ShadowBoltOpGroup, x: number, y: number, rx: number, ry: number, color: number, alpha: number): void {
    if (rx <= 0.2 || ry <= 0.2) return;
    const op = this.take('fillEllipse', group, color, alpha);
    if (!op) return;
    op.x = x;
    op.y = y;
    op.rx = rx;
    op.ry = ry;
  }

  private strokeEllipse(group: ShadowBoltOpGroup, x: number, y: number, rx: number, ry: number, color: number, alpha: number, width: number): void {
    if (rx <= 0.2 || ry <= 0.2) return;
    const op = this.take('strokeEllipse', group, color, alpha);
    if (!op) return;
    op.x = x;
    op.y = y;
    op.rx = rx;
    op.ry = ry;
    op.width = width;
  }

  private line(group: ShadowBoltOpGroup, x0: number, y0: number, x1: number, y1: number, color: number, alpha: number, width: number): void {
    const op = this.take('line', group, color, alpha);
    if (!op) return;
    op.x0 = x0;
    op.y0 = y0;
    op.x1 = x1;
    op.y1 = y1;
    op.width = width;
  }

  // ---- per-slot simulation -> ops ----
  private emitSlot(slot: BoltSlot): void {
    const def = this.def;
    const age = slot.ageMs;
    const imp = def.impactTimeMs;
    const erosionTo = 0.85;
    const pigmentLayer = def.layers.find((l) => l.role === 'pigment');
    const pigDur = pigmentLayer?.durationMs ?? def.durationMs;
    const threshold = erosionTo * clamp01(age / pigDur);

    if (age < imp) this.emitTravel(slot, age, threshold);
    if (age >= imp) this.emitImpact(slot, age - imp, threshold);
  }

  private emitTravel(slot: BoltSlot, age: number, threshold: number): void {
    const { hx, hy, ux, uy, nx, ny, len, cells } = slot;
    const imp = this.def.impactTimeMs;
    const q = clamp01(age / imp);
    const p = easeOut(q);
    const tipS = p * len;

    // Launch burst at the hand (small local ring + a few sparks, no screen flash).
    const launchMs = 140;
    if (age <= launchMs) {
      const lt = age / launchMs;
      if (!this.reducedMotion) {
        this.strokeCircle(OP_ADD, hx, hy, 5 + 15 * easeOut(lt), RIM_COLORS[0], (this.quality === 1 ? 0.35 : 0.55) * (1 - lt), 1.8);
      }
      const nLaunch = this.reducedMotion ? 2 : this.quality === 1 ? 3 : MAX_LAUNCH_SPARKS;
      for (let i = 0; i < nLaunch; i++) {
        const l = slot.launch[i];
        const local = age - l.delayMs;
        if (local < 0 || local >= l.lifeMs) continue;
        const t = local / l.lifeMs;
        const dist = l.speed * (local / 1000) * (1 - 0.35 * t);
        const x = hx + Math.cos(l.angle) * dist;
        const y = hy + Math.sin(l.angle) * dist;
        this.fillCircle(OP_ADD, x, y, 1.9 * (1 - 0.5 * t), SPARK_COLORS[i % 3], 0.8 * (1 - t));
      }
    }

    // Core: bright near-white tip along the axis + thin trail behind it (additive, small coverage).
    const tipX = hx + ux * tipS;
    const tipY = hy + uy * tipS;
    const pulse = 0.72 + 0.28 * Math.sin(q * Math.PI);
    this.fillCircle(OP_ADD, tipX - ux * 9, tipY - uy * 9, 4.1 * pulse, CORE_COLOR, 0.5);
    this.fillCircle(OP_ADD, tipX - ux * 5, tipY - uy * 5, 5.1 * pulse, CORE_COLOR, 0.68);
    this.fillCircle(OP_ADD, tipX, tipY, 6.2 * pulse, CORE_COLOR, 0.92);
    // Glow stays on the rim, not over the dark mass.
    this.strokeCircle(OP_ADD, tipX, tipY, 9.2, RIM_COLORS[2], 0.42, 1.4);

    // Pigment: wavy dark mass behind the tip with structural gaps + seeded holes.
    const cellCount = this.quality === 1 ? 10 : cells.length;
    for (let j = 0; j < cellCount; j++) {
      const c = cells[j];
      if (j % 5 === 2) continue; // structural gap so ground/hero show through
      if (c.noise <= threshold) continue; // erosion by noise threshold
      const s = tipS - 10 - j * 8.2 * (0.85 + 0.3 * p);
      if (s < 2) continue;
      const lateral = Math.sin(q * 7 + j * 0.9 + c.phase) * (2.4 + 3.2 * Math.abs(c.across)) + c.across * 3.2;
      const x = hx + ux * s + nx * lateral;
      const y = hy + uy * s + ny * lateral;
      const r = c.radius * (0.75 + 0.35 * p) * (1 - (j / cellCount) * 0.55);
      this.fillCircle(OP_MASS, x, y, r, DARK_TONES[c.tone], 0.92);
    }

    // Back outer fold: slower (0.82x), own phase, curled behind the mass.
    const backLead = tipS * 0.82;
    const backPhase = age * 0.009;
    for (let k = 0; k < 6; k++) {
      if (k === 3) continue; // gap in the fold
      const s = backLead - k * 13 * (0.9 + 0.2 * p);
      if (s < 4) continue;
      const hole = hash01(slot.seed * 31 + k * 977 + 5);
      if (hole <= threshold * 0.7) continue;
      const lat = -(12 + 4 * Math.sin(backPhase + k * 0.85 + 0.5) + 1.5 * Math.sin(backPhase * 1.7 + k * 0.3));
      const x = hx + ux * s + nx * lat;
      const y = hy + uy * s + ny * lat;
      const r = 4.6 - k * 0.32;
      this.fillCircle(OP_MASS, x, y, r, DARK_FOLD, 0.88);
      if (k < 4) {
        const xr = hx + ux * s + nx * (lat - r - 1.5);
        const yr = hy + uy * s + ny * (lat - r - 1.5);
        this.fillCircle(OP_ADD, xr, yr, 2.2, RIM_COLORS[0], 0.48 * (1 - k * 0.14));
      }
    }

    // Front outer fold: faster (1.14x), different phase/frequency, curled ahead on the other side.
    const frontLead = Math.min(len, tipS * 1.14);
    const frontPhase = age * 0.013 + 1.9;
    for (let k = 0; k < 5; k++) {
      if (k === 2 && q < 0.55) continue; // gap in the fold while in flight
      const s = frontLead - k * 11 * (0.9 + 0.15 * p);
      if (s < 6) continue;
      const hole = hash01(slot.seed * 47 + k * 613 + 9);
      if (hole <= threshold * 0.7) continue;
      const lat = 12 + 4 * Math.sin(frontPhase + k * 0.75) + 1.5 * Math.sin(frontPhase * 1.4 + k * 0.4);
      const x = hx + ux * s + nx * lat;
      const y = hy + uy * s + ny * lat;
      const r = 4.8 - k * 0.38;
      this.fillCircle(OP_MASS, x, y, r, DARK_FOLD_BACK, 0.85);
      const xr = hx + ux * s + nx * (lat + r + 1.5);
      const yr = hy + uy * s + ny * (lat + r + 1.5);
      this.fillCircle(OP_ADD, xr, yr, 2.0, RIM_COLORS[1], 0.44 * (1 - k * 0.13));
    }
  }

  private emitImpact(slot: BoltSlot, ia: number, threshold: number): void {
    const def = this.def;
    const { tcx, tcy, gx, gy, ux, uy, nx, ny } = slot;
    const releaseMs = def.durationMs - def.impactTimeMs;
    const r = clamp01(ia / releaseMs);

    // ---- ground: ring + tile light + cracks + 5-9 pooled dust puffs from contact ----
    const groundMs = 320;
    if (ia <= groundMs) {
      const gt = ia / groundMs;
      const ge = easeOut(gt);
      const rx = 12 + 46 * ge;
      const ry = rx * 0.42;
      const gAlpha = this.reducedMotion ? 0.6 : 0.78;
      this.strokeEllipse(OP_GROUND, gx, gy, rx, ry, 0x7a46b8, gAlpha * (1 - gt), 2.5);
      this.fillEllipse(OP_GROUND, gx, gy, rx * 0.8, ry * 0.8, 0x3a1a66, 0.16 * (1 - gt));
      for (let k = 0; k < 4; k++) {
        const a = hash01(slot.seed * 17 + k * 271) * Math.PI * 2;
        const lenC = rx * 0.78;
        this.line(OP_GROUND, gx + Math.cos(a) * 6, gy + Math.sin(a) * 2.6, gx + Math.cos(a) * lenC, gy + Math.sin(a) * lenC * 0.42, 0x1a0c26, 0.55 * (1 - gt), 1.4);
      }
    }
    const dustCount = this.reducedMotion ? 3 : this.quality === 1 ? 4 : def.particles.dustPuffs;
    for (let i = 0; i < dustCount; i++) {
      const d = slot.dust[i];
      const local = ia - d.delayMs;
      if (local < 0 || local >= d.lifeMs) continue;
      const t = local / d.lifeMs;
      // Erosion: each sub-puff disappears abruptly when the threshold crosses its noise.
      const er = t * 0.95;
      const dist = d.speed * (local / 1000) * (1 - 0.3 * t);
      const px = gx + Math.cos(d.angle) * (14 + dist);
      const py = gy + Math.sin(d.angle) * (14 + dist) * 0.45 - d.rise * t;
      const size = d.size * (0.7 + 0.6 * t);
      const tone = DUST_TONES[d.tone];
      if (d.noiseA > er) this.fillCircle(OP_GROUND, px, py, size, tone, 0.52);
      if (d.noiseB > er) {
        this.fillCircle(OP_GROUND, px + Math.cos(d.wobble) * size * 0.6, py - 2, size * 0.7, DUST_TONES[(d.tone + 1) % 3], 0.44);
      }
    }

    // ---- pigment pool at the target: dark cells erode/cool, never additive/fade ----
    const poolCount = this.quality === 1 ? 12 : slot.pool.length;
    const driftScale = (ia / 1000) * 20;
    for (let i = 0; i < poolCount; i++) {
      const c = slot.pool[i];
      if (c.noise <= threshold) continue; // erosion removes whole cells (holes)
      const dist = c.dist + c.drift * (driftScale / 20);
      const x = tcx + Math.cos(c.angle) * dist * 1.25;
      const y = tcy + Math.sin(c.angle) * dist * 0.8;
      const radius = c.radius * (1 - 0.25 * r);
      const color = r < 0.5 ? DARK_TONES[c.tone] : DARK_COOL;
      this.fillCircle(OP_MASS, x, y, radius, color, 0.9);
    }

    // ---- impact fold-back: two outer folds curl back around the target ----
    if (ia <= 420) {
      const foldT = clamp01(ia / 300);
      const rad = 14 + 18 * Math.sin(foldT * Math.PI);
      const base = Math.atan2(uy, ux);
      for (let f = 0; f < 2; f++) {
        const angle0 = base + Math.PI + (f === 0 ? -0.62 : 0.62);
        const sweep = f === 0 ? -1.0 : 1.15;
        for (let k = 0; k < 7; k++) {
          const cellNoise = hash01(slot.seed * 59 + k * 431 + f * 13);
          if (cellNoise <= threshold) continue;
          const ang = angle0 + sweep * (k / 6);
          const x = tcx + Math.cos(ang) * rad;
          const y = tcy + Math.sin(ang) * rad * 0.85;
          const rc = (4.6 - k * 0.34) * (1 - 0.3 * r);
          this.fillCircle(OP_MASS, x, y, rc, DARK_FOLD, 0.86);
          if (k < 5) {
            const xr = x + Math.cos(ang) * (rc + 1.6);
            const yr = y + Math.sin(ang) * (rc + 1.6);
            this.fillCircle(OP_ADD, xr, yr, 1.5, RIM_COLORS[2], 0.46 * (1 - 0.45 * r));
          }
        }
      }
    }

    // ---- core collapses into the target then leaves (short, bright, tiny) ----
    if (ia <= 110) {
      const ct = ia / 110;
      const cx = tcx - ux * 6 * (1 - ct);
      const cy = tcy - uy * 6 * (1 - ct);
      this.fillCircle(OP_ADD, cx, cy, 6.4 * (1 - ct) + 2, CORE_COLOR, 0.9 * (1 - ct * ct));
      this.strokeCircle(OP_ADD, tcx, tcy, 10 + 10 * ct, RIM_COLORS[2], 0.4 * (1 - ct), 1.4);
    }

    // ---- fragments: pooled sparks with staggered clocks and gravity ----
    const sparkCount = this.reducedMotion ? 5 : this.quality === 1 ? 8 : def.particles.sparks;
    for (let i = 0; i < sparkCount; i++) {
      const s = slot.sparks[i];
      const local = ia - s.delayMs;
      if (local < 0 || local >= s.lifeMs) continue;
      const t = local / s.lifeMs;
      const tSec = local / 1000;
      const vx = Math.cos(s.angle) * s.speed;
      const vy = Math.sin(s.angle) * s.speed - 30;
      const x = tcx + vx * tSec * 0.8;
      const y = tcy + vy * tSec * 0.8 + 110 * tSec * tSec;
      this.fillCircle(OP_ADD, x, y, s.size * (1 - 0.4 * t), SPARK_COLORS[s.tone], 0.85 * (1 - t));
    }

    // ---- wider pressure front: thin low-alpha ring (not a white frame) ----
    const frontMs = 140;
    if (ia <= frontMs && !this.reducedMotion) {
      const pt = ia / frontMs;
      const pr = 16 + 36 * easeOut(pt);
      this.strokeCircle(OP_ADD, tcx, tcy, pr, RIM_COLORS[2], 0.3 * (1 - pt) * (this.reducedMotion ? 0.5 : 1), 2);
    }

    // ---- local flash: <= 2 frames @60fps, capped intensity, offset second pulse ----
    if (!this.reducedFlash && !this.reducedMotion) {
      const f = def.flash;
      const scale = this.quality === 1 ? 0.5 : 1;
      const cap = def.budget.maxFlashAlpha;
      if (ia <= f.durationMs) {
        const a = Math.min(cap, f.intensity * scale * (1 - ia / f.durationMs));
        this.fillCircle(OP_ADD, tcx, tcy, f.radius * (this.quality === 1 ? 0.8 : 1), f.color, a);
      }
      if (ia >= f.secondOffsetMs && ia <= f.secondOffsetMs + f.secondDurationMs) {
        const st = (ia - f.secondOffsetMs) / f.secondDurationMs;
        const a = Math.min(cap, f.secondIntensity * scale * (1 - st));
        this.fillCircle(OP_ADD, tcx + nx * 7, tcy + ny * 7, f.radius * 0.5, f.color, a);
      }
    }
  }
}
