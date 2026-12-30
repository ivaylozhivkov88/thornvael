/**
 * Blacksmith item upgrades (Paket 23 Block B / wiki "The Blacksmith / Item Upgrades").
 *
 * Rules (approved 30.12.2026):
 * - every gear item has an upgrade level +0..+10;
 * - an attempt costs gold; success raises the level by 1;
 * - a failed attempt never destroys the item and never goes below +0; it may drop one level
 *   with 5% * current level chance (0% at +0, 45% at +9);
 * - Ward is optional per attempt: on failure it prevents the drop, it never raises success odds.
 */
import { registerDynamicItem, type ItemDef, type ItemInstance } from './sim/items';

export const MAX_FORGE_LEVEL = 10;

const RARITY_MULT: Record<string, number> = {
  magic: 1.25,
  rare: 1.6,
  unique: 2.2,
  set: 2.2,
};

export function forgeCost(def: Pick<ItemDef, 'tier'>, quality: string | undefined, level: number): number {
  const lv = Math.max(0, Math.min(MAX_FORGE_LEVEL, Math.floor(level)));
  const tierMult = 1 + 0.1 * (Math.max(1, def.tier) - 1);
  const rarityMult = RARITY_MULT[quality ?? 'normal'] ?? 1;
  return Math.max(5, Math.round(((25 + lv * 20) * tierMult * rarityMult) / 5) * 5);
}

export function forgeWardCost(def: Pick<ItemDef, 'tier'>, quality: string | undefined, level: number): number {
  return Math.max(5, Math.round((forgeCost(def, quality, level) * 0.6) / 5) * 5);
}

/** Chance the item drops one level when an attempt has already failed. */
export function forgeDropChance(level: number): number {
  return Math.min(0.45, Math.max(0, 0.05 * Math.floor(level)));
}

/** Base chance an attempt succeeds (falls from 95% at +0 to 50% at +9). */
export function forgeSuccessChance(level: number): number {
  return Math.max(0.5, 0.95 - 0.05 * Math.floor(level));
}

export interface ForgeOutcome {
  ok: boolean;
  reason?: 'max' | 'gold';
  spent: number;
  success: boolean;
  dropped: boolean;
  before: number;
  after: number;
}

export function forgeAttempt(
  def: Pick<ItemDef, 'tier'>,
  quality: string | undefined,
  level: number,
  gold: number,
  ward: boolean,
  rng: () => number = Math.random,
): ForgeOutcome {
  const before = Math.max(0, Math.min(MAX_FORGE_LEVEL, Math.floor(level)));
  if (before >= MAX_FORGE_LEVEL) {
    return { ok: false, reason: 'max', spent: 0, success: false, dropped: false, before, after: before };
  }
  const cost = forgeCost(def, quality, before);
  const wardCost = ward ? forgeWardCost(def, quality, before) : 0;
  const total = cost + wardCost;
  if (gold < total) {
    return { ok: false, reason: 'gold', spent: 0, success: false, dropped: false, before, after: before };
  }
  const success = rng() < forgeSuccessChance(before);
  let after = before;
  let dropped = false;
  if (success) after = before + 1;
  else if (!ward && before > 0 && rng() < forgeDropChance(before)) {
    after = before - 1;
    dropped = true;
  }
  return { ok: true, spent: total, success, dropped, before, after };
}

function bump(value: number, delta: number): number {
  return value > 0 ? Math.max(0, value + delta) : value;
}

/** Apply a level change to the dynamic item definition (small +1 per level to min/max/def/abs). */
export function applyForgeLevel(sim: { instances?: Map<number, ItemInstance> }, id: number, after: number): ItemInstance | null {
  const inst = sim.instances?.get(id);
  if (!inst) return null;
  const before = inst.upgrade ?? 0;
  const nextLevel = Math.max(0, Math.min(MAX_FORGE_LEVEL, Math.floor(after)));
  if (nextLevel === before) return inst;
  const delta = nextLevel - before;
  const old = inst.def;
  const def: ItemDef = {
    ...old,
    min: bump(old.min, delta),
    max: bump(old.max, delta),
    def: old.cover > 0 ? bump(old.def, delta) : old.def,
    abs: old.cover > 0 ? bump(old.abs, delta) : old.abs,
  };
  const updated: ItemInstance = { ...inst, upgrade: nextLevel, def };
  sim.instances?.set(id, updated);
  registerDynamicItem(id, def);
  return updated;
}

export function forgeLevelLabel(level: number | undefined): string {
  return `+${Math.max(0, Math.min(MAX_FORGE_LEVEL, Math.floor(level ?? 0)))}`;
}
