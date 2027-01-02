import type { Sim } from './sim/sim';

/**
 * Q33 (2026-01-02): the party is the hero plus at most two hired mercenaries (MERC_CAP = 2).
 * Rivals refuse to serve together in the tavern (src/sim/mercenary-bonds.ts), while friends
 * can be hired side by side and gain a small bond bonus near each other. The HUD, the army
 * counter and the carryover must never treat extra team-0 bodies as party members.
 */
export const MERC_CAP = 2;

/**
 * A team-0 unit counts as a party mercenary when the mission authored it as one:
 * a reserved (dormant) slot that carryover and the tavern fill, or a `vip` ally the script
 * hands to the player (e.g. the fen scout). Ambient bodies a map simply starts with — allied
 * NPCs such as the Alder Bridge soldiers, alternate hero placeholders — are not party members.
 *
 * A sim with no authored party anchors (synthetic maps, hand-built test sims, maps whose only
 * dormant units are enemies) has nothing to tell the two apart, so every living team-0 unit
 * except the hero is treated as party. This keeps the helper faithful outside the campaign.
 */
export function partyMercIds(sim: Sim, includeFallen = false): number[] {
  const heroId = sim.hero?.id ?? -1;
  const def = sim.script?.def;
  const authored = new Set<number>();
  let anchors = false;
  if (def) {
    for (const i of def.dormant) {
      if (sim.team[i] === 0) {
        authored.add(i);
        anchors = true;
      }
    }
    for (const i of def.vip) {
      if (sim.team[i] === 0) {
        authored.add(i);
        anchors = true;
      }
    }
  }
  const strict = !!def && anchors;
  const ids: number[] = [];
  for (let i = 0; i < sim.count; i++) {
    if (i === heroId || sim.team[i] !== 0 || sim.hidden[i]) continue;
    if (!includeFallen && sim.cb.hp[i] <= 0) continue;
    if (strict && !authored.has(i)) continue;
    ids.push(i);
  }
  return ids;
}

/** The front `cap` mercenaries of a party list (hero is handled separately). */
export function capMercs(ids: readonly number[], cap = MERC_CAP): number[] {
  return ids.slice(0, Math.max(0, cap));
}
