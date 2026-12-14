import { MERC_CAP } from './party';

/**
 * Mercenary slot bookkeeping for the Reddit palette probe (step 1).
 *
 * The shipped campaign hires exactly one mercenary (`MERC_CAP`), so every
 * helper here returns that same limit while the probe is off. With the probe
 * on, the roster is clamped to a fixed number of slots instead of growing
 * without bound - the experiment is "do players prefer a hard slot count?".
 *
 * Pure functions only: no DOM, no module state, no side effects.
 */

/** Slots today's game allows (one, matching the tavern and carryover cap). */
export const MERCENARY_BASELINE_SLOTS = MERC_CAP;

/** Slots the probe offers (a hard cap, still clamped from whatever the roster asks for). */
export const REDDIT_MERCENARY_SLOTS = 2;

/** Absolute ceiling a tavern panel could ever render, probe or not. */
export const MERCENARY_SLOT_HARD_MAX = 8;

export interface MercenarySlots {
  /** Slots the mode allows. */
  readonly max: number;
  /** Slots actually taken, clamped to `max`. */
  readonly used: number;
  /** Slots still free. */
  readonly free: number;
  /** `used >= max`. */
  readonly full: boolean;
  /** Compact `used/max` label for the HUD. */
  readonly label: string;
}

/** Whole, non-negative count; `NaN`/negatives collapse to 0 and `Infinity` means "as many as allowed". */
function wholeCount(value: number): number {
  if (Number.isNaN(value) || value <= 0) return 0;
  if (!Number.isFinite(value)) return Number.MAX_SAFE_INTEGER;
  return Math.floor(value);
}

/** How many mercenary slots this mode allows. Off = exactly today's cap. */
export function mercenarySlotLimit(probeEnabled = false): number {
  return probeEnabled ? REDDIT_MERCENARY_SLOTS : MERCENARY_BASELINE_SLOTS;
}

/** How many of `requested` mercenaries actually get a slot. */
export function clampMercenaryCount(requested: number, probeEnabled = false): number {
  return Math.min(mercenarySlotLimit(probeEnabled), wholeCount(requested));
}

/** True when no further mercenary fits. */
export function isMercenaryFull(requested: number, probeEnabled = false): boolean {
  return clampMercenaryCount(requested, probeEnabled) >= mercenarySlotLimit(probeEnabled);
}

/** Slot summary for a HUD row. */
export function describeSlots(requested: number, probeEnabled = false): MercenarySlots {
  const max = mercenarySlotLimit(probeEnabled);
  const used = clampMercenaryCount(requested, probeEnabled);
  return { max, used, free: max - used, full: used >= max, label: `${used}/${max}` };
}

/** The front slots of a hire roster; ids keep their order so the pick stays stable. */
export function clampMercenaryRoster(ids: readonly number[], probeEnabled = false): number[] {
  return ids.slice(0, clampMercenaryCount(ids.length, probeEnabled));
}
