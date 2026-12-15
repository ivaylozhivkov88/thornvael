// Optional field choices (QUESTS.md): campaign flags, branch epilogues and immediate effects.
// Pure helpers so the mission UI, main.ts and tests share one rule set.
import type { OptionalChoice, Scene } from './missioncontent';
import { Kind, Ord } from './sim/combat';
import { FP, type Sim } from './sim/sim';

export type ChoiceSide = 'a' | 'b';

export const choiceFlag = (oc: OptionalChoice, side: ChoiceSide): string =>
  side === 'a' ? oc.flag_a : oc.flag_b;

/** True while neither side of the choice has been recorded in the campaign flags. */
export function choicePending(
  oc: OptionalChoice | undefined,
  flags: Readonly<Record<string, unknown>> | null | undefined,
): boolean {
  if (!oc) return false;
  const f = flags ?? {};
  return !f[oc.flag_a] && !f[oc.flag_b];
}

/** The winning side recorded in the flags, or null before the choice. */
export function chosenSide(
  oc: OptionalChoice | undefined,
  flags: Readonly<Record<string, unknown>> | null | undefined,
): ChoiceSide | null {
  if (!oc) return null;
  const f = flags ?? {};
  if (f[oc.flag_a]) return 'a';
  if (f[oc.flag_b]) return 'b';
  return null;
}

/** Extra epilogue lines for the side the player chose (empty before any choice). */
export function choiceEpilogue(
  oc: OptionalChoice | undefined,
  flags: Readonly<Record<string, unknown>> | null | undefined,
): Scene[] {
  const side = chosenSide(oc, flags);
  if (!oc || !side) return [];
  return (side === 'a' ? oc.epilogue_a : oc.epilogue_b) ?? [];
}

/**
 * Reveal one hidden reserve soldier next to the hero as a recruited mercenary.
 * Mirrors applyCarryover's reserve placement so the recruit survives into the next node.
 */
export function recruitReserveSpearman(sim: Sim, kind: number = Kind.Warrior): boolean {
  const hero = sim.hero?.id ?? 0;
  const forHire = new Set(sim.towns.flatMap((t) => (t.def.mercs ?? []).map((m) => m.unit)));
  let slot = -1;
  for (let j = 0; j < sim.count; j++) {
    if (j === hero || sim.team[j] !== 0 || !sim.hidden[j] || sim.cb.hp[j] <= 0) continue;
    if (forHire.has(j)) continue;
    if (sim.cb.kind[j] === kind) {
      slot = j;
      break;
    }
  }
  if (slot < 0) return false;
  const a = 2.4;
  sim.x[slot] = sim.tx[slot] = sim.cb.px[slot] = sim.x[hero] + Math.round(Math.cos(a) * 1.2 * FP);
  sim.y[slot] = sim.ty[slot] = sim.cb.py[slot] = sim.y[hero] + Math.round(Math.sin(a) * 1.2 * FP);
  sim.stop(slot);
  sim.hidden[slot] = 0;
  sim.cb.hp[slot] = sim.cb.hpMax[slot];
  sim.cb.ord[slot] = Ord.Defend;
  sim.cb.aux[slot] = hero;
  sim.cb.tgt[slot] = -1;
  sim.cb.recount(sim.team);
  return true;
}

/**
 * Immediate mechanical effect of a mission choice (gold, recruits). Consequences that
 * span later missions ride on the campaign flag instead. Returns what changed.
 */
export function applyChoiceEffect(
  sim: Sim,
  nodeId: string | null | undefined,
  side: ChoiceSide,
): { gold: number; recruited: boolean } {
  const out = { gold: 0, recruited: false };
  if (nodeId === 'm01-blood-at-the-ford') {
    if (side === 'a') {
      const before = sim.cb.gold[0];
      sim.cb.gold[0] = Math.max(0, before - 40);
      out.gold = sim.cb.gold[0] - before;
      out.recruited = recruitReserveSpearman(sim, Kind.Warrior);
    } else {
      sim.cb.gold[0] += 120;
      out.gold = 120;
    }
  } else if (nodeId === 'm04-the-sunken-sanctum' && side === 'b') {
    // Drowning Mordred's grimoire in consecrated silver pays out the purified metal.
    sim.cb.gold[0] += 200;
    out.gold = 200;
  } else if (nodeId === 'm06-greywood-supply' && side === 'a') {
    // Saved imperial iron is weighed and paid for at Hobb's forge.
    sim.cb.gold[0] += 120;
    out.gold = 120;
  }
  return out;
}

/**
 * Cross-mission consequences of an earlier choice, applied once when a later mission starts.
 * m05's beacon decision changes who arrives (or what can be seized) at Greywood (m06).
 */
export function applyMissionStartEffects(
  sim: Sim,
  nodeId: string | null | undefined,
  flags: Readonly<Record<string, unknown>> | null | undefined,
): { gold: number; recruited: number } {
  const out = { gold: 0, recruited: 0 };
  if (nodeId === 'm06-greywood-supply') {
    if (flags?.['m05-lit-beacon']) {
      // The highland watch saw the flame and sends two archers down to Greywood.
      if (recruitReserveSpearman(sim, Kind.Archer)) out.recruited++;
      if (recruitReserveSpearman(sim, Kind.Archer)) out.recruited++;
    } else if (flags?.['m05-kept-beacon-dark']) {
      // Tarn's couriers rode unaware into Greywood; their pay chest is intercepted.
      sim.cb.gold[0] += 120;
      out.gold = 120;
    }
  }
  return out;
}
