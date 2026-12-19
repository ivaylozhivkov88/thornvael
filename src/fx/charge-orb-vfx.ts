/**
 * VFX2 — thornvael-vfx pilot: charge orb / aura.
 *
 * A dark orb gathers at the caster's hand (charge phase), then releases: the
 * torn shell splits outward and erodes by noise threshold while the dark core
 * cools. The dark centre stays dark (normal blend, protected); additive is
 * used only for the rim highlight, release shards and a local <= 2-frame
 * flash. Gaps in both shell layers keep the caster/ground readable.
 * Pure module (no pixi.js) so guard tests run without a DOM/WebGL.
 */
import { seededRng } from './thornvael-vfx';
import type { VfxLayerDef } from './thornvael-vfx';

export interface ChargeOrbEffectDef {
  id: string;
  seed: number;
  chargeMs: number;
  releaseMs: number;
  durationMs: number;
  origin: 'hero-hand';
  groundContact: 'caster-feet';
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
  particles: { rimCells: number; shards: number; dustPuffs: number; pool: true; seeded: true };
  layers: readonly VfxLayerDef[];
}

export const CHARGE_ORB_EFFECT: ChargeOrbEffectDef = {
  id: 'charge-orb',
  seed: 2,
  chargeMs: 700,
  releaseMs: 500,
  durationMs: 1200,
  origin: 'hero-hand',
  groundContact: 'caster-feet',
  budget: { maxLayers: 7, maxParticles: 60, maxFlashFrames: 2, maxFlashAlpha: 0.7 },
  flash: {
    durationMs: 30,
    secondOffsetMs: 17,
    secondDurationMs: 13,
    intensity: 0.7,
    secondIntensity: 0.28,
    radius: 16,
    color: 0xd9c8ff,
  },
  particles: { rimCells: 12, shards: 8, dustPuffs: 4, pool: true, seeded: true },
  layers: [
    { role: 'ground', blend: 'normal', startMs: 700, durationMs: 500, easing: 'easeOut' },
    { role: 'back', blend: 'normal', startMs: 0, durationMs: 1200 },
    { role: 'pigment', blend: 'normal', startMs: 0, durationMs: 1200, erosion: { thresholdFrom: 0, thresholdTo: 0.85 } },
    { role: 'highlight', blend: 'additive', startMs: 0, durationMs: 1200, easing: 'easeOut' },
    { role: 'front', blend: 'normal', startMs: 0, durationMs: 1200 },
    { role: 'fragments', blend: 'additive', startMs: 700, durationMs: 420, easing: 'easeOut' },
    { role: 'flash', blend: 'additive', startMs: 700, durationMs: 30 },
  ],
};

/** Mage self-buff casts that gather a charge orb first: Meditation, Time Warp. */
export const CHARGE_ORB_SPELLS: ReadonlySet<number> = new Set([23, 31]);

export const MAX_CHARGE_ORBS = 2;
export const CHARGE_ORB_OP_CAPACITY = 220;

const MAX_RIM = 12;
const MAX_SHARDS = 8;
const MAX_DUST = 4;
const MAX_CUTS = 3;

export type ChargeOrbOpGroup = 'ground' | 'mass' | 'add';
export type ChargeOrbOpKind = 'fillCircle' | 'strokeCircle' | 'fillEllipse' | 'strokeEllipse' | 'line';

/** Pooled draw command, same shape as the shadow-bolt ops. */
export interface ChargeOrbOp {
  kind: ChargeOrbOpKind;
  group: ChargeOrbOpGroup;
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

interface RimCell { angle: number; noise: number; phase: number; tone: number }
interface Shard { angle: number; speed: number; delayMs: number; lifeMs: number; size: number; noise: number }
interface DustPuff { angle: number; speed: number; delayMs: number; lifeMs: number; size: number; noise: number }
interface CutLine { phase: number; dir: number; off: number }

interface OrbSlot {
  active: boolean;
  seed: number;
  ageMs: number;
  hx: number;
  hy: number;
  gx: number;
  gy: number;
  rim: RimCell[];
  shards: Shard[];
  dust: DustPuff[];
  cuts: CutLine[];
}

function makeOp(): ChargeOrbOp {
  return { kind: 'fillCircle', group: 'mass', x: 0, y: 0, r: 0, rx: 0, ry: 0, x0: 0, y0: 0, x1: 0, y1: 0, width: 0, color: 0, alpha: 0 };
}
function makeSlot(): OrbSlot {
  return {
    active: false, seed: 0, ageMs: 0, hx: 0, hy: 0, gx: 0, gy: 0,
    rim: Array.from({ length: MAX_RIM }, () => ({ angle: 0, noise: 0, phase: 0, tone: 0 })),
    shards: Array.from({ length: MAX_SHARDS }, () => ({ angle: 0, speed: 0, delayMs: 0, lifeMs: 0, size: 0, noise: 0 })),
    dust: Array.from({ length: MAX_DUST }, () => ({ angle: 0, speed: 0, delayMs: 0, lifeMs: 0, size: 0, noise: 0 })),
    cuts: Array.from({ length: MAX_CUTS }, () => ({ phase: 0, dir: 1, off: 0 })),
  };
}

const CORE_DARK = 0x14082e;
const CORE_DEEP = 0x050310;
const CORE_COOL = 0x0a0618;
const SHELL_BACK = 0x2a1160;
const SHELL_FRONT = 0x3b1d6e;
const RIM_TONES = [0x9a6bff, 0xb78cff, 0x7c4dff] as const;
const SHARD_TONES = [0xcdb4ff, 0x9a6bff, 0xe6dcff] as const;
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

export class ChargeOrbRuntime {
  readonly def = CHARGE_ORB_EFFECT;
  readonly ops: ChargeOrbOp[] = Array.from({ length: CHARGE_ORB_OP_CAPACITY }, makeOp);
  opCount = 0;
  private readonly slots: OrbSlot[] = Array.from({ length: MAX_CHARGE_ORBS }, makeSlot);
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

  /** Start a charge orb at the caster's hand. cx,cy = caster tile center (world px). */
  trigger(cx: number, cy: number, seed: number = this.def.seed): boolean {
    if (this.quality === 0) return false;
    let slot: OrbSlot | null = null;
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
    // Hand point: offset toward the caster's front-right and raised, so the orb
    // gathers beside the head instead of covering the face.
    slot.hx = cx + 14;
    slot.hy = cy - 18;
    slot.gx = cx;
    slot.gy = cy + 14;

    const rng = seededRng(slot.seed);
    for (let i = 0; i < MAX_RIM; i++) {
      const c = slot.rim[i]!;
      c.angle = (i / MAX_RIM) * Math.PI * 2 + (rng() - 0.5) * 0.3;
      c.noise = 0.35 + rng() * 0.65;
      c.phase = rng() * Math.PI * 2;
      c.tone = Math.floor(rng() * 3);
    }
    for (let i = 0; i < MAX_SHARDS; i++) {
      const s = slot.shards[i]!;
      s.angle = rng() * Math.PI * 2;
      s.speed = 55 + rng() * 85;
      s.delayMs = i * 28 + rng() * 40;
      s.lifeMs = 240 + rng() * 160;
      s.size = 1.6 + rng() * 1.8;
      s.noise = 0.3 + rng() * 0.7;
    }
    for (let i = 0; i < MAX_DUST; i++) {
      const d = slot.dust[i]!;
      d.angle = (i / MAX_DUST) * Math.PI * 2 + (rng() - 0.5) * 0.7;
      d.speed = 18 + rng() * 22;
      d.delayMs = rng() * 130;
      d.lifeMs = 280 + rng() * 180;
      d.size = 5 + rng() * 4.5;
      d.noise = 0.3 + rng() * 0.7;
    }
    for (let i = 0; i < MAX_CUTS; i++) {
      const c = slot.cuts[i]!;
      c.phase = rng() * Math.PI * 2;
      c.dir = i % 2 === 0 ? 1 : -1;
      c.off = (rng() - 0.5) * 0.5;
    }
    this.triggerCount++;
    return true;
  }

  update(dtMs: number): void {
    this.opCount = 0;
    if (this.quality === 0) return;
    const chargeMs = this.def.chargeMs;
    const releaseMs = this.def.releaseMs;
    const rimLimit = this.quality === 1 || this.reducedMotion ? 8 : MAX_RIM;
    const shardLimit = this.reducedMotion ? 4 : this.quality === 1 ? 5 : MAX_SHARDS;
    const dustLimit = this.reducedMotion || this.quality === 1 ? 2 : MAX_DUST;
    const flashScale = this.reducedFlash || this.reducedMotion ? 0 : this.quality === 1 ? 0.6 : 1;

    for (const slot of this.slots) {
      if (!slot.active) continue;
      slot.ageMs += dtMs;
      const age = slot.ageMs;
      if (age >= this.def.durationMs) {
        slot.active = false;
        continue;
      }
      const charging = age < chargeMs;
      const pCharge = clamp01(age / chargeMs);
      const pRelease = charging ? 0 : clamp01((age - chargeMs) / releaseMs);
      // Orb grows during charge, then the core erodes/shrinks through release.
      const coreR = (5 + 13 * pCharge) * (charging ? 1 : 1 - 0.55 * pRelease);
      const hx = slot.hx;
      const hy = slot.hy + Math.sin(age * 0.006 + slot.seed) * 1.5 * (charging ? 1 : 0.3);

      // Ground reaction at the caster's feet, release phase only.
      if (!charging) {
        this.push('strokeEllipse', 'ground', slot.gx, slot.gy, 0, 8 + 34 * pRelease, (8 + 34 * pRelease) * 0.35, 0, 0, 0, 0, 1.6, 0x8a6bff, 0.55 * (1 - pRelease));
        for (let i = 0; i < dustLimit; i++) {
          const d = slot.dust[i]!;
          const t = age - chargeMs - d.delayMs;
          if (t < 0 || t > d.lifeMs) continue;
          const k = t / 1000;
          const dist = d.speed * k;
          // Erosion: puff vanishes when the rising threshold passes its noise.
          if (d.noise < pRelease * 0.95) continue;
          this.push('fillCircle', 'ground', slot.gx + Math.cos(d.angle) * dist, slot.gy - 3 + Math.sin(d.angle) * dist * 0.4 - 5 * k, 0, d.size * (1 + k * 1.6), 0, 0, 0, 0, 0, 0, 0x6b5a8a, 0.4);
        }
      }

      // Back shell: torn rim cells behind the core (normal blend, pigment family).
      for (let i = 0; i < rimLimit; i++) {
        const c = slot.rim[i]!;
        if (!this.rimVisible(c.noise, charging, pRelease)) continue;
        const rr = coreR + 5 + (charging ? 2 * pCharge : 9 * pRelease);
        this.push('fillCircle', 'mass', hx - 3 + Math.cos(c.angle) * rr, hy - 2 + Math.sin(c.angle) * rr, 0, 3.4, 0, 0, 0, 0, 0, 0, SHELL_BACK, 0.85);
      }

      // Protected dark core (normal blend) + deeper centre. Never additive.
      const coreColor = charging ? CORE_DARK : CORE_COOL;
      this.push('fillCircle', 'mass', hx, hy, 0, coreR, 0, 0, 0, 0, 0, 0, coreColor, 1);
      this.push('fillCircle', 'mass', hx, hy + 1, 0, coreR * 0.55, 0, 0, 0, 0, 0, 0, CORE_DEEP, 0.9);

      // Inner cuts: dark slashes slowly rotating across the core (normal blend).
      for (let i = 0; i < MAX_CUTS; i++) {
        const cut = slot.cuts[i]!;
        const a = cut.phase + age * 0.0035 * cut.dir;
        const rr = coreR * 0.82;
        const px = -Math.sin(a) * coreR * cut.off;
        const py = Math.cos(a) * coreR * cut.off;
        this.push('line', 'mass', 0, 0, 0, 0, 0, hx + Math.cos(a) * rr + px, hy + Math.sin(a) * rr + py, hx - Math.cos(a) * rr + px, hy - Math.sin(a) * rr + py, 1.8, 0x000000, 0.55);
      }

      // Front shell: torn cells in front, different phase/gaps than the back.
      for (let i = 0; i < rimLimit; i++) {
        const c = slot.rim[i]!;
        if (!this.rimVisible(c.noise * 0.9 + 0.05, charging, pRelease)) continue;
        const rr = coreR + 7 + (charging ? 2 * pCharge : 12 * pRelease);
        this.push('fillCircle', 'mass', hx + 3 + Math.cos(c.angle + 0.4) * rr, hy + 2 + Math.sin(c.angle + 0.4) * rr, 0, 3, 0, 0, 0, 0, 0, 0, SHELL_FRONT, 0.9);
      }

      // Rim highlight: additive ONLY on the outer rim, pulsing off-phase per cell.
      const rimPulse = (i: number, phase: number) => 0.4 + 0.35 * Math.sin(age * 0.012 + phase + i * 0.9);
      for (let i = 0; i < rimLimit; i++) {
        const c = slot.rim[i]!;
        if (!this.rimVisible(c.noise, charging, pRelease)) continue;
        const rr = coreR + 6 + (charging ? 2 * pCharge : 10 * pRelease);
        const a = c.angle + 0.4;
        this.push('fillCircle', 'add', hx + 3 + Math.cos(a) * rr, hy + 2 + Math.sin(a) * rr, 0, 1.7, 0, 0, 0, 0, 0, 0, RIM_TONES[c.tone]!, Math.max(0.12, rimPulse(i, c.phase)));
      }

      if (!charging) {
        // Release shards: shell fragments fly out with lag, gravity and noise death.
        for (let i = 0; i < shardLimit; i++) {
          const s = slot.shards[i]!;
          const t = age - chargeMs - s.delayMs;
          if (t < 0 || t > s.lifeMs) continue;
          if (s.noise < pRelease * 0.9) continue;
          const k = t / 1000;
          const dist = s.speed * k;
          const x = hx + Math.cos(s.angle) * dist;
          const y = hy + Math.sin(s.angle) * dist + 22 * k * k;
          const fade = clamp01(1 - t / s.lifeMs);
          this.push('fillCircle', 'add', x, y, 0, s.size * fade + 0.4, 0, 0, 0, 0, 0, 0, SHARD_TONES[i % 3]!, 0.75 * fade);
        }
        // Local flash at release: <= 2 frames at 60fps + smaller second pulse.
        if (flashScale > 0) {
          const rel = age - chargeMs;
          const f = this.def.flash;
          if (rel < f.durationMs) {
            this.push('fillCircle', 'add', hx, hy, 0, f.radius, 0, 0, 0, 0, 0, 0, f.color, f.intensity * flashScale);
          }
          if (rel >= f.secondOffsetMs && rel < f.secondOffsetMs + f.secondDurationMs) {
            this.push('fillCircle', 'add', hx + 3, hy - 2, 0, f.radius * 0.55, 0, 0, 0, 0, 0, 0, f.color, f.secondIntensity * flashScale);
          }
        }
      }
    }
  }

  private rimVisible(noise: number, charging: boolean, pRelease: number): boolean {
    // Charge: seeded structural gaps (noise floor). Release: erosion threshold rises.
    const threshold = charging ? 0.45 : 0.45 + 0.5 * pRelease;
    return noise > threshold;
  }

  private push(
    kind: ChargeOrbOpKind, group: ChargeOrbOpGroup,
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
