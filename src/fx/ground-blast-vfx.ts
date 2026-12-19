/**
 * VFX3 — thornvael-vfx pilot: ground blast.
 *
 * A low dust ring expands from the contact point, 5-9 dust puffs rise low
 * and dissolve by noise threshold (erosion, never a uniform fade), sparks
 * and chunks fly out with lag/gravity, and a local <= 2-frame flash marks
 * the impact. Gaps between puffs keep the ground visible through the blast.
 * Pure module (no pixi.js import) so guard tests run without a DOM/WebGL.
 */
import { seededRng } from './thornvael-vfx';
import type { VfxLayerDef } from './thornvael-vfx';

export interface GroundBlastEffectDef {
  id: string;
  seed: number;
  durationMs: number;
  impactTimeMs: number;
  groundContact: 'impact-point';
  budget: { maxLayers: number; maxParticles: number; maxFlashFrames: number; maxFlashAlpha: number };
  flash: {
    durationMs: number;
    secondOffsetMs: number;
    secondDurationMs: number;
    intensity: number;
    secondIntensity: number;
    radius: number;
    color: number;
  };
  particles: { dustPuffs: number; sparks: number; chunks: number; pool: true; seeded: true };
  layers: readonly VfxLayerDef[];
}

export const GROUND_BLAST_EFFECT: GroundBlastEffectDef = {
  id: 'ground-blast',
  seed: 3,
  durationMs: 650,
  impactTimeMs: 0,
  groundContact: 'impact-point',
  budget: { maxLayers: 4, maxParticles: 40, maxFlashFrames: 2, maxFlashAlpha: 0.7 },
  flash: {
    durationMs: 30,
    secondOffsetMs: 17,
    secondDurationMs: 13,
    intensity: 0.7,
    secondIntensity: 0.28,
    radius: 18,
    color: 0xffd9a8,
  },
  particles: { dustPuffs: 7, sparks: 10, chunks: 5, pool: true, seeded: true },
  layers: [
    { role: 'ground', blend: 'normal', startMs: 0, durationMs: 650, easing: 'easeOut', erosion: { thresholdFrom: 0, thresholdTo: 0.9 } },
    { role: 'pigment', blend: 'normal', startMs: 0, durationMs: 650, erosion: { thresholdFrom: 0, thresholdTo: 0.9 } },
    { role: 'fragments', blend: 'additive', startMs: 0, durationMs: 380, easing: 'easeOut' },
    { role: 'flash', blend: 'additive', startMs: 0, durationMs: 30 },
  ],
};

export const MAX_GROUND_BLASTS = 4;
export const GROUND_BLAST_OP_CAPACITY = 200;

const MAX_DUST = 7;
const MAX_SPARKS = 10;
const MAX_CHUNKS = 5;

export type GroundBlastOpGroup = 'ground' | 'add';
export type GroundBlastOpKind = 'fillCircle' | 'strokeCircle' | 'fillEllipse' | 'strokeEllipse' | 'line';

export interface GroundBlastOp {
  kind: GroundBlastOpKind;
  group: GroundBlastOpGroup;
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

interface DustPuff { angle: number; speed: number; delayMs: number; lifeMs: number; size: number; noise: number; tone: number }
interface Spark { angle: number; speed: number; delayMs: number; lifeMs: number; size: number }
interface Chunk { angle: number; speed: number; delayMs: number; lifeMs: number; len: number; spin: number }

interface BlastSlot {
  active: boolean;
  seed: number;
  ageMs: number;
  gx: number;
  gy: number;
  dust: DustPuff[];
  sparks: Spark[];
  chunks: Chunk[];
}

function makeOp(): GroundBlastOp {
  return { kind: 'fillCircle', group: 'ground', x: 0, y: 0, r: 0, rx: 0, ry: 0, x0: 0, y0: 0, x1: 0, y1: 0, width: 0, color: 0, alpha: 0 };
}
function makeSlot(): BlastSlot {
  return {
    active: false, seed: 0, ageMs: 0, gx: 0, gy: 0,
    dust: Array.from({ length: MAX_DUST }, () => ({ angle: 0, speed: 0, delayMs: 0, lifeMs: 0, size: 0, noise: 0, tone: 0 })),
    sparks: Array.from({ length: MAX_SPARKS }, () => ({ angle: 0, speed: 0, delayMs: 0, lifeMs: 0, size: 0 })),
    chunks: Array.from({ length: MAX_CHUNKS }, () => ({ angle: 0, speed: 0, delayMs: 0, lifeMs: 0, len: 0, spin: 0 })),
  };
}

const DUST_TONES = [0x6b5433, 0x59452c, 0x7d6540] as const;
const SPARK_TONES = [0xffd9a8, 0xffb36b, 0xfff1d6] as const;
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

export class GroundBlastRuntime {
  readonly def = GROUND_BLAST_EFFECT;
  readonly ops: GroundBlastOp[] = Array.from({ length: GROUND_BLAST_OP_CAPACITY }, makeOp);
  opCount = 0;
  private readonly slots: BlastSlot[] = Array.from({ length: MAX_GROUND_BLASTS }, makeSlot);
  private quality = 2;
  private reducedMotion = false;
  private reducedFlash = false;
  triggerCount = 0;

  get activeCount(): number {
    let n = 0;
    for (const s of this.slots) if (s.active) n++;
    return n;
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

  /** Start a ground blast at the contact point (world px). Same seed + point = same effect. */
  trigger(gx: number, gy: number, seed: number = this.def.seed): boolean {
    if (this.quality === 0) return false;
    let slot: BlastSlot | null = null;
    for (const s of this.slots) {
      if (!s.active) { slot = s; break; }
    }
    if (!slot) {
      let oldest = this.slots[0]!;
      for (const s of this.slots) if (s.ageMs > oldest.ageMs) oldest = s;
      slot = oldest;
    }
    slot.active = true;
    slot.seed = seed >>> 0;
    slot.ageMs = 0;
    slot.gx = gx;
    slot.gy = gy;

    const rng = seededRng(slot.seed);
    for (let i = 0; i < MAX_DUST; i++) {
      const d = slot.dust[i]!;
      // Full ring of low puffs with gaps between neighbours (angle jitter < sector).
      d.angle = (i / MAX_DUST) * Math.PI * 2 + (rng() - 0.5) * 0.55;
      d.speed = 22 + rng() * 26;
      d.delayMs = rng() * 90;
      d.lifeMs = 380 + rng() * 220;
      d.size = 7 + rng() * 6;
      d.noise = 0.25 + rng() * 0.75;
      d.tone = Math.floor(rng() * 3);
    }
    for (let i = 0; i < MAX_SPARKS; i++) {
      const s = slot.sparks[i]!;
      s.angle = -Math.PI / 2 + (rng() - 0.5) * Math.PI * 1.5; // upward-biased fan
      s.speed = 60 + rng() * 110;
      s.delayMs = rng() * 40;
      s.lifeMs = 180 + rng() * 160;
      s.size = 1.3 + rng() * 1.5;
    }
    for (let i = 0; i < MAX_CHUNKS; i++) {
      const c = slot.chunks[i]!;
      c.angle = rng() * Math.PI * 2;
      c.speed = 45 + rng() * 70;
      c.delayMs = 20 + rng() * 70;
      c.lifeMs = 240 + rng() * 160;
      c.len = 4 + rng() * 5;
      c.spin = (rng() - 0.5) * 6;
    }
    this.triggerCount++;
    return true;
  }

  update(dtMs: number): void {
    this.opCount = 0;
    if (this.quality === 0) return;
    const dustLimit = this.reducedMotion ? 4 : this.quality === 1 ? 5 : MAX_DUST;
    const sparkLimit = this.reducedMotion ? 5 : this.quality === 1 ? 7 : MAX_SPARKS;
    const flashScale = this.reducedFlash || this.reducedMotion ? 0 : this.quality === 1 ? 0.6 : 1;

    for (const slot of this.slots) {
      if (!slot.active) continue;
      slot.ageMs += dtMs;
      const age = slot.ageMs;
      if (age >= this.def.durationMs) {
        slot.active = false;
        continue;
      }
      const p = clamp01(age / this.def.durationMs);
      const gx = slot.gx;
      const gy = slot.gy;

      // Low dust ring expanding from the contact point (light on tiles fades, ring is light).
      const ringRx = 8 + 40 * p;
      this.push('strokeEllipse', 'ground', gx, gy, 0, ringRx, ringRx * 0.32, 0, 0, 0, 0, 2.5, 0xcbb27a, 0.6 * (1 - p * 0.8));
      // Hot ground light spot under the blast, brief.
      if (age < 220) {
        this.push('fillEllipse', 'ground', gx, gy, 0, 26 + 10 * p, (26 + 10 * p) * 0.4, 0, 0, 0, 0, 0, 0xffc98a, 0.35 * (1 - age / 220));
      }

      // Dust puffs: rise low, expand, die by noise threshold (erosion, not fade).
      for (let i = 0; i < dustLimit; i++) {
        const d = slot.dust[i]!;
        const t = age - d.delayMs;
        if (t < 0 || t > d.lifeMs) continue;
        const k = t / d.lifeMs;
        if (d.noise < k * 0.95) continue; // erosion threshold passed this puff
        const dist = d.speed * (t / 1000);
        const x = gx + Math.cos(d.angle) * dist;
        const y = gy + Math.sin(d.angle) * dist * 0.45 - 7 * (t / 1000);
        const r = d.size * (1 + k * 1.1);
        this.push('fillCircle', 'ground', x, y, 0, r, 0, 0, 0, 0, 0, 0, DUST_TONES[d.tone]!, 0.65);
        this.push('fillCircle', 'ground', x, y - r * 0.25, 0, r * 0.55, 0, 0, 0, 0, 0, 0, DUST_TONES[(d.tone + 1) % 3]!, 0.6);
      }

      // Sparks: additive, upward fan, gravity, lagged starts.
      for (let i = 0; i < sparkLimit; i++) {
        const s = slot.sparks[i]!;
        const t = age - s.delayMs;
        if (t < 0 || t > s.lifeMs) continue;
        const k = t / 1000;
        const x = gx + Math.cos(s.angle) * s.speed * k;
        const y = gy + Math.sin(s.angle) * s.speed * k + 60 * k * k;
        const fade = clamp01(1 - t / s.lifeMs);
        this.push('fillCircle', 'add', x, y, 0, s.size * fade + 0.4, 0, 0, 0, 0, 0, 0, SPARK_TONES[i % 3]!, 0.8 * fade);
      }

      // Chunks: short streaks flying out, spinning orientation.
      for (let i = 0; i < MAX_CHUNKS; i++) {
        const c = slot.chunks[i]!;
        const t = age - c.delayMs;
        if (t < 0 || t > c.lifeMs) continue;
        const k = t / 1000;
        const x = gx + Math.cos(c.angle) * c.speed * k;
        const y = gy + Math.sin(c.angle) * c.speed * k * 0.6 + 30 * k * k;
        const a = c.angle + c.spin * k;
        const fade = clamp01(1 - t / c.lifeMs);
        this.push('line', 'add', 0, 0, 0, 0, 0, x - Math.cos(a) * c.len * 0.5, y - Math.sin(a) * c.len * 0.5, x + Math.cos(a) * c.len * 0.5, y + Math.sin(a) * c.len * 0.5, 1.6, 0xffe2b0, 0.7 * fade);
      }

      // Local flash at impact: <= 2 frames + smaller second pulse.
      if (flashScale > 0) {
        const f = this.def.flash;
        if (age < f.durationMs) {
          this.push('fillCircle', 'add', gx, gy - 6, 0, f.radius, 0, 0, 0, 0, 0, 0, f.color, f.intensity * flashScale);
        }
        if (age >= f.secondOffsetMs && age < f.secondOffsetMs + f.secondDurationMs) {
          this.push('fillCircle', 'add', gx + 3, gy - 8, 0, f.radius * 0.55, 0, 0, 0, 0, 0, 0, f.color, f.secondIntensity * flashScale);
        }
      }
    }
  }

  private push(
    kind: GroundBlastOpKind, group: GroundBlastOpGroup,
    x: number, y: number, r: number, rx: number, ry: number,
    x0: number, y0: number, x1: number, y1: number,
    width: number, color: number, alpha: number,
  ): void {
    if (this.opCount >= this.ops.length) return;
    const op = this.ops[this.opCount++]!;
    op.kind = kind;
    op.group = group;
    op.x = x; op.y = y; op.r = r !== 0 ? r : rx; op.rx = rx; op.ry = ry;
    op.x0 = x0; op.y0 = y0; op.x1 = x1; op.y1 = y1;
    op.width = width; op.color = color; op.alpha = alpha;
  }
}
