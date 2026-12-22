import type { Sim } from './sim';
import { getItemDef } from './items';
import { Slot } from './item-types';

/** Spell id of Shield Bash in the public/data/spells.json order. */
export const SHIELD_BASH_SID = 32;

/**
 * MANDATORY RULE (Ivaylo, 2026-12-21): block/parry and Shield Bash are active ONLY when
 * a real shield is equipped on the hero. The same equipment slot drives the paperdoll
 * portrait, the in-world hero sprite layer stack and this rule, so "on the portrait AND
 * on the sprite" is one source of truth. Without a shield block chance is 0 (heroBlocks
 * returns before rolling) and Shield Bash cannot be ordered or autocast.
 */
export function heroHasShield(hero: { eq: readonly number[] } | null | undefined): boolean {
  if (!hero) return false;
  const sid = hero.eq[Slot.Shield];
  if (sid < 0) return false;
  return !!getItemDef(sid);
}

/** Non-hero units (mercenaries) keep their own kit; the hero is gated on the equipped shield. */
export function unitCanUseShield(sim: Sim, i: number): boolean {
  const hero = sim.hero;
  if (hero && i === hero.id) return heroHasShield(hero);
  return true;
}
