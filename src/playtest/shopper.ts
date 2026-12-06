/**
 * Pure shopping / progression helpers for the scripted player.
 *
 * The driver decides what to buy, but both the "score this item" number and the
 * "is this an upgrade" rule live here so the bridge and the tests agree. Nothing
 * in this module touches the simulation: it only compares item definitions and
 * plain shelf/equipment summaries.
 */

import type { ItemDef } from "../sim/item-types";
import { SLOT_NAMES } from "../sim/item-types";

/**
 * One comparable power number for an item, used for both an equipped piece and
 * a shelf entry (the same function, otherwise the comparison lies):
 * average blow damage + defence + absorption + resistances + hp/10 + attributes.
 */
export function itemScore(def: ItemDef | null | undefined): number {
  if (!def) return 0;
  const damage = ((def.min ?? 0) + (def.max ?? 0)) / 2;
  const defence = (def.def ?? 0) + (def.abs ?? 0);
  const res = (def.res ?? [0, 0, 0, 0, 0]).reduce((sum, v) => sum + v, 0);
  const attr = (def.attr ?? [0, 0, 0, 0]).reduce((sum, v) => sum + v, 0);
  const hp = (def.hp ?? 0) / 10;
  const mana = (def.mana ?? 0) / 10;
  return damage + defence + res + hp + mana + attr;
}

/** One shelf entry, as the bridge sends it to the driver. */
export interface GearShelfEntry {
  /** Shelf slot the buy order expects. */
  slot: number;
  id: number;
  name?: string;
  price: number;
  kind?: "heal" | "mana" | "gear";
  /** Equipment slot (0..7) for gear; absent for consumables. */
  eqSlot?: number;
  /** `itemScore` of the item definition. */
  score?: number;
}

/** One worn piece, as the bridge sends it to the driver. */
export interface EquippedEntry {
  slot: number;
  id: number;
  name?: string;
  score: number;
}

export interface GearPick {
  /** Shelf slot to pass to the buy action. */
  slot: number;
  id: number;
  price: number;
  score: number;
  eqSlot: number;
  slotName: string;
  /** Relative gain over the worn piece (1.0 = twice as strong). */
  gain: number;
}

export interface ChooseGearInput {
  shop: readonly GearShelfEntry[] | undefined;
  equipped: readonly EquippedEntry[] | undefined;
  gold: number;
  /** Gold that must stay in the purse after the purchase (default 150). */
  reserve?: number;
  /** Minimum relative gain over the worn piece (default 0.08 = 8 %). */
  minGain?: number;
}

/**
 * The best affordable gear upgrade on the shelf, or null. A piece must beat the
 * worn one in the same slot by at least `minGain` (8 % by default), and the
 * purse must still hold `reserve` gold afterwards.
 */
export function chooseGearUpgrade(input: ChooseGearInput): GearPick | null {
  const reserve = input.reserve ?? 150;
  const minGain = input.minGain ?? 0.08;
  const worn = new Map<number, number>();
  for (const piece of input.equipped ?? []) worn.set(piece.slot, piece.score);
  let best: GearPick | null = null;
  for (const entry of input.shop ?? []) {
    if (entry.kind !== "gear") continue;
    if (typeof entry.eqSlot !== "number" || entry.eqSlot < 0) continue;
    const score = entry.score ?? 0;
    if (score <= 0) continue;
    if ((input.gold ?? 0) - entry.price < reserve) continue;
    const current = worn.get(entry.eqSlot) ?? 0;
    if (current > 0 && score < current * (1 + minGain)) continue;
    if (score <= current) continue;
    const gain = current > 0 ? score / current - 1 : Number.POSITIVE_INFINITY;
    if (!best || score - (worn.get(entry.eqSlot) ?? 0) > best.score - (worn.get(best.eqSlot) ?? 0)) {
      best = {
        slot: entry.slot,
        id: entry.id,
        price: entry.price,
        score,
        eqSlot: entry.eqSlot,
        slotName: SLOT_NAMES[entry.eqSlot] ?? `slot ${entry.eqSlot}`,
        gain,
      };
    }
  }
  return best;
}

/** Body for warrior, Agility for archer, Mind for mage/necromancer. */
export function statAttrForClass(cls: number | undefined): number {
  if (cls === 2) return 1;
  if (cls === 1 || cls === 3) return 2;
  return 0;
}

export interface ClassSkillOption {
  id: string;
  name?: string;
  rank: number;
  maxRank: number;
  canRank: boolean;
  tier?: number;
}

/**
 * The class skill to rank next: keep investing in the highest rank already
 * bought, else take the lowest-tier node that unlocks (the tree gates by tier).
 */
export function chooseClassSkill(
  options: readonly ClassSkillOption[] | undefined,
): ClassSkillOption | null {
  const open = (options ?? []).filter((o) => o.canRank);
  if (open.length === 0) return null;
  return [...open].sort((a, b) => {
    if (b.rank !== a.rank) return b.rank - a.rank;
    if ((a.tier ?? 0) !== (b.tier ?? 0)) return (a.tier ?? 0) - (b.tier ?? 0);
    return (a.name ?? a.id).localeCompare(b.name ?? b.id);
  })[0];
}
