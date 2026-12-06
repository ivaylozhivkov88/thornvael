/**
 * A10 — Loot Drop Feel:
 * - Parabolic bounce arc solver for dropped loot (with gravity & restitution)
 * - Rarity-colored vertical light beam for magic / rare / set / unique drops (capped)
 * - Rarity ping event trigger
 * - Loot filter toggle ('all' | 'magic+' | 'rare+' | 'unique+')
 *
 * RB-01 art pass: beam geometry follows the reference (thin bright core, soft
 * wider halo, ground spot, ~2.2x unit height, vertical alpha 1.0 -> 0) while the
 * palette stays RARITY_COLORS — the single colour source shared with the HUD.
 */

import type { ItemRarity } from '../sim/town';
import type { FxConfig } from './config';
import { RARITY_COLORS } from './cursor-target';
import { FxPool } from './pool';

export type LootFilterMode = 'all' | 'magic+' | 'rare+' | 'unique+';

export type BeamRarity = 'magic' | 'rare' | 'set' | 'unique';

const FILTER_ORDER: readonly LootFilterMode[] = ['all', 'magic+', 'rare+', 'unique+'];
const RARITY_RANK: Readonly<Record<ItemRarity, number>> = {
  normal: 0,
  magic: 1,
  rare: 2,
  set: 3,
  unique: 4,
};

/**
 * Every unit atlas is normalised to a 64 px cell at draw time
 * (`UnitSprite` uses `64 / atlas.cell`), so 2.2x the unit height is 2.2 * 64.
 * The reference 608x1080 render uses a 96 px cell, i.e. the same 2.0-2.4x ratio.
 */
export const BEAM_UNIT_PX = 64;
export const BEAM_HEIGHT_RATIO = 2.2;
export const BEAM_CORE_WIDTH = 2;
export const BEAM_HALO_WIDTH = 6.5;
export const BEAM_SPOT_WIDTH = 14;
export const BEAM_SPOT_HEIGHT = 6;
export const BEAM_SPOT_ALPHA = 0.35;
export const BEAM_CAP_HIGH = 12;
export const BEAM_CAP_LOW = 6;
export const BEAM_PULSE_PERIOD_S = 0.7;
export const BEAM_PULSE_AMPLITUDE = 0.15;

const BEAM_HEIGHT_RATIO_BY_RARITY: Readonly<Record<BeamRarity, number>> = {
  magic: 2.0,
  rare: BEAM_HEIGHT_RATIO,
  set: 2.3,
  unique: 2.4,
};

export interface LootArcDrop {
  id: string;
  rarity: ItemRarity;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  bounceCount: number;
  settled: boolean;
  pinged: boolean;
}

export interface LootBeam {
  id: string;
  x: number;
  y: number;
  color: number;
  /** Height in screen px (see BEAM_HEIGHT_RATIO). */
  height: number;
  /** Thin bright core width at the ground, px. */
  coreWidth: number;
  /** Soft halo width at the ground, px. 0 disables the halo (low quality). */
  haloWidth: number;
  /** Alpha at the ground (fades linearly to 0 at `height`). */
  groundAlpha: number;
  /** Pulse multiplier: 1 for static beams, 0.85..1.15 for unique. */
  brightness: number;
  pulsePhase: number;
  /** Ground spot ellipse; 0 alpha disables it (low quality). */
  spotWidth: number;
  spotHeight: number;
  spotAlpha: number;
  rarity: BeamRarity;
}

/** Vertical alpha ramp: 1.0 at the ground (t=0) fading to 0 at the tip (t=1). */
export function beamAlphaAt(beam: LootBeam, t: number): number {
  const clamped = t <= 0 ? 0 : Math.min(t, 1);
  return Math.max(0, Math.min(1, beam.groundAlpha * (1 - clamped) * beam.brightness));
}

export interface LootPingEvent {
  id: string;
  rarity: ItemRarity;
  x: number;
  y: number;
  color: number;
}

function createBeam(): LootBeam {
  return {
    id: '',
    x: 0,
    y: 0,
    color: RARITY_COLORS.rare,
    height: BEAM_UNIT_PX * BEAM_HEIGHT_RATIO,
    coreWidth: BEAM_CORE_WIDTH,
    haloWidth: BEAM_HALO_WIDTH,
    groundAlpha: 1,
    brightness: 1,
    pulsePhase: 0,
    spotWidth: BEAM_SPOT_WIDTH,
    spotHeight: BEAM_SPOT_HEIGHT,
    spotAlpha: BEAM_SPOT_ALPHA,
    rarity: 'rare',
  };
}

function resetBeam(b: LootBeam): void {
  b.id = '';
  b.x = 0;
  b.y = 0;
  b.color = RARITY_COLORS.rare;
  b.height = BEAM_UNIT_PX * BEAM_HEIGHT_RATIO;
  b.coreWidth = BEAM_CORE_WIDTH;
  b.haloWidth = BEAM_HALO_WIDTH;
  b.groundAlpha = 1;
  b.brightness = 1;
  b.pulsePhase = 0;
  b.spotWidth = BEAM_SPOT_WIDTH;
  b.spotHeight = BEAM_SPOT_HEIGHT;
  b.spotAlpha = BEAM_SPOT_ALPHA;
  b.rarity = 'rare';
}

export class LootDropSystem {
  readonly beams: FxPool<LootBeam>;
  private readonly drops = new Map<string, LootArcDrop>();
  private readonly pendingPings: LootPingEvent[] = [];
  private filterMode: LootFilterMode = 'all';
  /** Beams are cosmetic, so their default visibility ramp starts at magic. */
  private beamFilterMode: LootFilterMode = 'magic+';
  private rngState = 0x243f6a88;

  constructor(private config: FxConfig) {
    // Pool capacity is the hard ceiling; the rarity-aware cap is enforced in spawnBeam.
    this.beams = new FxPool<LootBeam>(24, createBeam, resetBeam, 24);
  }

  setConfig(config: FxConfig): void {
    this.config = config;
    const low = config.quality === 'low';
    // Swap halo/spot detail in place so a live quality change takes effect.
    this.beams.forEachActive((b) => {
      b.haloWidth = low ? 0 : BEAM_HALO_WIDTH;
      b.spotWidth = low ? 0 : BEAM_SPOT_WIDTH;
      b.spotHeight = low ? 0 : BEAM_SPOT_HEIGHT;
      b.spotAlpha = low ? 0 : BEAM_SPOT_ALPHA;
      if (low) b.brightness = 1;
    });
    // Drop beams down to the new budget, weakest rarity first.
    while (this.beams.activeCount > this.beamCap()) {
      const weakest = this.findWeakestBeam();
      if (!weakest) break;
      this.beams.releaseItem(weakest);
    }
  }

  getFilter(): LootFilterMode {
    return this.filterMode;
  }

  setFilter(mode: LootFilterMode): void {
    this.filterMode = mode;
  }

  /** Filter used only for drawing the vertical beams (default: 'magic+'). */
  getBeamFilter(): LootFilterMode {
    return this.beamFilterMode;
  }

  setBeamFilter(mode: LootFilterMode): void {
    this.beamFilterMode = mode;
  }

  /** Cycle through loot filter modes or toggle between 'all' and a target mode. */
  toggleFilter(targetMode?: LootFilterMode): LootFilterMode {
    if (targetMode) {
      this.filterMode = this.filterMode === targetMode ? 'all' : targetMode;
      return this.filterMode;
    }
    const idx = FILTER_ORDER.indexOf(this.filterMode);
    this.filterMode = FILTER_ORDER[(idx + 1) % FILTER_ORDER.length];
    return this.filterMode;
  }

  /** Check whether an item of given rarity passes the active loot filter. */
  isRarityVisible(rarity: ItemRarity): boolean {
    return passesFilter(this.filterMode, rarity);
  }

  /** Check whether a beam of given rarity should be drawn under the beam filter. */
  isBeamVisible(rarity: ItemRarity): boolean {
    return passesFilter(this.beamFilterMode, rarity);
  }

  /**
   * Spawn a loot drop with an initial parabolic arc.
   * Emits a vertical light beam for magic and above, and triggers a ping event.
   */
  spawnDrop(
    id: string,
    x: number,
    y: number,
    rarity: ItemRarity,
    initialVelocity?: { vx: number; vy: number; vz: number },
  ): LootArcDrop {
    const angle = this.nextRand() * Math.PI * 2;
    const horizSpeed = 28 + this.nextRand() * 34;
    const drop: LootArcDrop = {
      id,
      rarity,
      x,
      y,
      z: 6,
      vx: initialVelocity?.vx ?? Math.cos(angle) * horizSpeed,
      vy: initialVelocity?.vy ?? Math.sin(angle) * horizSpeed * 0.7,
      vz: initialVelocity?.vz ?? (this.config.reducedMotion ? 80 : 145 + this.nextRand() * 45),
      bounceCount: 0,
      settled: false,
      pinged: false,
    };
    this.drops.set(id, drop);

    if (RARITY_RANK[rarity] >= RARITY_RANK.magic) {
      this.spawnBeam(id, x, y, rarity as BeamRarity);
    }

    if (rarity !== 'normal') {
      this.pendingPings.push({
        id,
        rarity,
        x,
        y,
        color: RARITY_COLORS[rarity],
      });
      drop.pinged = true;
    }

    return drop;
  }

  private beamCap(): number {
    const budget = this.config.quality === 'low' ? BEAM_CAP_LOW : BEAM_CAP_HIGH;
    return Math.max(0, Math.min(budget, this.config.maxBeams));
  }

  private findWeakestBeam(): LootBeam | null {
    let weakest: LootBeam | null = null;
    let weakestRank = Number.MAX_SAFE_INTEGER;
    this.beams.forEachActive((b) => {
      const rank = RARITY_RANK[b.rarity];
      // Ties: evict the first found (oldest slot order keeps it stable).
      if (rank < weakestRank) {
        weakestRank = rank;
        weakest = b;
      }
    });
    return weakest;
  }

  private spawnBeam(id: string, x: number, y: number, rarity: BeamRarity): void {
    const rank = RARITY_RANK[rarity];
    const cap = this.beamCap();
    if (cap <= 0) return;

    if (this.beams.activeCount >= cap) {
      const weakest = this.findWeakestBeam();
      if (!weakest || RARITY_RANK[weakest.rarity] >= rank) return;
      this.beams.releaseItem(weakest);
    }

    const beam = this.beams.acquire();
    if (!beam) return;
    const low = this.config.quality === 'low';
    beam.id = id;
    beam.x = x;
    beam.y = y;
    beam.rarity = rarity;
    beam.color = RARITY_COLORS[rarity];
    beam.height = BEAM_UNIT_PX * BEAM_HEIGHT_RATIO_BY_RARITY[rarity];
    beam.coreWidth = BEAM_CORE_WIDTH;
    beam.haloWidth = low ? 0 : BEAM_HALO_WIDTH;
    beam.groundAlpha = 1;
    beam.brightness = 1;
    beam.pulsePhase = 0;
    beam.spotWidth = low ? 0 : BEAM_SPOT_WIDTH;
    beam.spotHeight = low ? 0 : BEAM_SPOT_HEIGHT;
    beam.spotAlpha = low ? 0 : BEAM_SPOT_ALPHA;
  }

  /** Look up the beam spawned for a drop id (used by the renderer). */
  getBeam(id: string): LootBeam | undefined {
    let found: LootBeam | undefined;
    this.beams.forEachActive((b) => {
      if (b.id === id) found = b;
    });
    return found;
  }

  getDrop(id: string): LootArcDrop | undefined {
    return this.drops.get(id);
  }

  /** Remove a drop & its beam (e.g. when picked up). */
  removeDrop(id: string): void {
    this.drops.delete(id);
    this.beams.updateEach((b) => b.id !== id);
  }

  /** Drain queued rarity ping events for audio/HUD notification. */
  drainPingEvents(): LootPingEvent[] {
    if (this.pendingPings.length === 0) return [];
    return this.pendingPings.splice(0, this.pendingPings.length);
  }

  /** Step parabolic arc physics and beam pulse animations. */
  update(dtMs: number): void {
    const dt = Math.max(0, dtMs) / 1000;
    const gravity = 540;
    const restitution = 0.45;

    for (const drop of this.drops.values()) {
      if (drop.settled) continue;
      drop.vz -= gravity * dt;
      drop.x += drop.vx * dt;
      drop.y += drop.vy * dt;
      drop.z += drop.vz * dt;

      if (drop.z <= 0) {
        drop.z = 0;
        if (drop.bounceCount < 2 && Math.abs(drop.vz) > 40) {
          drop.vz = -drop.vz * restitution;
          drop.vx *= 0.55;
          drop.vy *= 0.55;
          drop.bounceCount++;
        } else {
          drop.vz = 0;
          drop.vx = 0;
          drop.vy = 0;
          drop.settled = true;
        }
      }
    }

    // Keep beams anchored to their drop's ground position (one pass, no per-drop closure).
    this.beams.forEachActive((b) => {
      const drop = this.drops.get(b.id);
      if (drop) {
        b.x = drop.x;
        b.y = drop.y;
      }
    });

    const pulseEnabled =
      this.config.quality !== 'low' && !this.config.reducedMotion && dt > 0;
    const pulseStep = (Math.PI * 2 * dt) / BEAM_PULSE_PERIOD_S;

    this.beams.updateEach((b) => {
      if (!this.drops.has(b.id)) return false;
      if (pulseEnabled && b.rarity === 'unique') {
        b.pulsePhase += pulseStep;
        b.brightness = 1 + Math.sin(b.pulsePhase) * BEAM_PULSE_AMPLITUDE;
      } else {
        b.pulsePhase = 0;
        b.brightness = 1;
      }
      return true;
    });
  }

  clear(): void {
    this.drops.clear();
    this.beams.clear();
    this.pendingPings.length = 0;
  }

  private nextRand(): number {
    let t = (this.rngState += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
}

function passesFilter(mode: LootFilterMode, rarity: ItemRarity): boolean {
  const rank = RARITY_RANK[rarity];
  switch (mode) {
    case 'magic+':
      return rank >= RARITY_RANK.magic;
    case 'rare+':
      return rank >= RARITY_RANK.rare;
    case 'unique+':
      return rank >= RARITY_RANK.set; // set & unique
    default:
      return true;
  }
}
