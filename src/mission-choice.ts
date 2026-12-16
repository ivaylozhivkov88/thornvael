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

/** Scale every living enemy in a script group to `pct` of its maximum health (0..1). Returns how many units changed. */
export function weakenGroup(sim: Sim, group: number, pct: number): number {
  const ids = sim.script?.def.groups[group] ?? [];
  let n = 0;
  for (const u of ids) {
    if (u < 0 || u >= sim.count || sim.cb.hp[u] <= 0 || sim.cb.hpMax[u] <= 0) continue;
    sim.cb.hpMax[u] = Math.max(1, Math.floor(sim.cb.hpMax[u] * pct));
    sim.cb.hp[u] = Math.min(sim.cb.hp[u], sim.cb.hpMax[u]);
    n++;
  }
  return n;
}

/**
 * Scale the visible team-0 roster (hero, mercs and allies). `pct` < 1 wounds them, > 1 strengthens
 * them; `full` restores health to the new maximum. Returns how many units changed.
 */
export function scaleTeam0(sim: Sim, pct: number, full = false, skipHero = false): number {
  const hero = sim.hero?.id ?? 0;
  let n = 0;
  for (let j = 0; j < sim.count; j++) {
    if (sim.team[j] !== 0 || sim.hidden[j] || sim.cb.hpMax[j] <= 0) continue;
    if (skipHero && j === hero) continue;
    sim.cb.hpMax[j] = Math.max(1, Math.floor(sim.cb.hpMax[j] * pct));
    sim.cb.hp[j] = full ? sim.cb.hpMax[j] : Math.min(sim.cb.hp[j], sim.cb.hpMax[j]);
    n++;
  }
  return n;
}

/**
 * Immediate mechanical effect of a mission choice (gold, recruits, weakened waves). Consequences
 * that span later missions ride on the campaign flag instead. Returns what changed.
 */
export function applyChoiceEffect(
  sim: Sim,
  nodeId: string | null | undefined,
  side: ChoiceSide,
): { gold: number; recruited: boolean; weakened?: number; healed?: number } {
  const out: { gold: number; recruited: boolean; weakened?: number; healed?: number } = { gold: 0, recruited: false };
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
  } else if (nodeId === 'm08-alder-bridge') {
    if (side === 'a') {
      // Fire on the deck stalls the third wave (script group 4) and scorches the span.
      const before = sim.cb.gold[0];
      sim.cb.gold[0] = Math.max(0, before - 75);
      out.gold = sim.cb.gold[0] - before;
      const n = weakenGroup(sim, 4, 0.7);
      if (n > 0) out.weakened = n;
    } else {
      // The guild pays for its preserved cargo.
      sim.cb.gold[0] += 150;
      out.gold = 150;
    }
  } else if (nodeId === 'm10-undervault-links' && side === 'a') {
    // Dwarven tribute chest hauled out of the forced vault.
    sim.cb.gold[0] += 120;
    out.gold = 120;
  } else if (nodeId === 'm11-ashbrook-retreat') {
    // Wounded militia wagons pay less now; the treasury chests pay more.
    const gain = side === 'a' ? 50 : 350;
    sim.cb.gold[0] += gain;
    out.gold = gain;
  } else if (nodeId === 'm18-granary-raid' && side === 'a') {
    // Burning the grain covers the withdrawal; the raiders' coin chests are seized (+150 gold).
    sim.cb.gold[0] += 150;
    out.gold = 150;
  } else if (nodeId === 'm14-scattered-scouts' && side === 'a') {
    // The cipher-satchel hides a sealed scout bounty (+120 gold).
    sim.cb.gold[0] += 120;
    out.gold = 120;
  } else if (nodeId === 'm16-wardstone-rupture') {
    if (side === 'a') {
      const n = scaleTeam0(sim, 1.0, true);
      if (n > 0) out.healed = n;
    } else {
      // The acolyte's hoarded shards sell at the next camp (+120 gold).
      sim.cb.gold[0] += 120;
      out.gold = 120;
    }
  } else if (nodeId === 'm17-mire-convoy') {
    if (side === 'a') {
      const n = scaleTeam0(sim, 1.0, true);
      if (n > 0) out.healed = n;
    } else {
      // The burned wagon's strongbox rides out with the convoy (+100 gold).
      sim.cb.gold[0] += 100;
      out.gold = 100;
    }
  } else if (nodeId === 'm20-deep-quarry' && side === 'b') {
    // Crown escort bounty for bringing every freed miner north (+150 gold).
    sim.cb.gold[0] += 150;
    out.gold = 150;
  } else if (nodeId === 'm22-fleeing-column' && side === 'b') {
    // The executed officer's seal and purse (+120 gold).
    sim.cb.gold[0] += 120;
    out.gold = 120;
  } else if (nodeId === 'm23-fork-of-spears' && side === 'a') {
    // Gorrathul's war chest is opened by the foundry blast (+180 gold).
    sim.cb.gold[0] += 180;
    out.gold = 180;
  } else if (nodeId === 'm33-high-stakes-gambit' && side === 'a') {
    // Southern kings' bullion from both reliquary crypts (+200 gold).
    sim.cb.gold[0] += 200;
    out.gold = 200;
  } else if (nodeId === 'm34-clashing-banners' && side === 'a') {
    // The Ashen pay chest is captured (+150 gold).
    sim.cb.gold[0] += 150;
    out.gold = 150;
  } else if (nodeId === 'm35-burning-harbor') {
    if (side === 'a') {
      const n = scaleTeam0(sim, 1.0, true);
      if (n > 0) out.healed = n;
    } else {
      // Salvaged powder from the burning hulks (+180 gold).
      sim.cb.gold[0] += 180;
      out.gold = 180;
    }
  } else if (nodeId === 'm39-flight-of-malrik' && side === 'b') {
    // Malrik's scorched purse and cipher rings (+160 gold).
    sim.cb.gold[0] += 160;
    out.gold = 160;
  } else if (nodeId === 'm40-twofold-assault' && side === 'a') {
    // West Crag siege grain hauled out of the fire (+140 gold).
    sim.cb.gold[0] += 140;
    out.gold = 140;
  } else if (nodeId === 'm43-three-roads-siege' && side === 'a') {
    // Iron Pact staging pay chests (+160 gold).
    sim.cb.gold[0] += 160;
    out.gold = 160;
  } else if (nodeId === 'm45-crown-of-order') {
    if (side === 'a') {
      // The clean azure light of the broken anchors closes every wound.
      const n = scaleTeam0(sim, 1.0, true);
      if (n > 0) out.healed = n;
    } else {
      // Petrified crown tithes (+200 gold).
      sim.cb.gold[0] += 200;
      out.gold = 200;
    }
  } else if (nodeId === 'm46-ember-reckoning') {
    if (side === 'a') {
      // The caldera cools and the line stands whole.
      const n = scaleTeam0(sim, 1.0, true);
      if (n > 0) out.healed = n;
    } else {
      // Vorak's molten hoard (+200 gold).
      sim.cb.gold[0] += 200;
      out.gold = 200;
    }
  }
  return out;
}

/**
 * Cross-mission consequences of an earlier choice, applied once when a later mission starts.
 * m05 beacon -> m06 roster/gold; m10 vault -> m11 garrison strength; m11 wagons -> m12 column.
 */
export function applyMissionStartEffects(
  sim: Sim,
  nodeId: string | null | undefined,
  flags: Readonly<Record<string, unknown>> | null | undefined,
): { gold: number; recruited: number; weakened?: number; bolstered?: number; drained?: number } {
  const out: { gold: number; recruited: number; weakened?: number; bolstered?: number; drained?: number } = {
    gold: 0,
    recruited: 0,
  };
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
  } else if (nodeId === 'm11-ashbrook-retreat') {
    if (flags?.['m10-forced-vault']) {
      // The hours spent prying the vault open cost Ashbrook: its garrison starts at 70% health.
      const n = scaleTeam0(sim, 0.7, false, true);
      if (n > 0) out.weakened = n;
    } else if (flags?.['m10-arrived-early']) {
      // Early arrival rallies the defenders: +15% health and full ranks.
      const n = scaleTeam0(sim, 1.15, true);
      if (n > 0) out.bolstered = n;
    }
  } else if (nodeId === 'm12-redmarsh-border') {
    if (flags?.['m11-saved-wounded']) {
      // The two saved spearmen march into Redmarsh on their own legs.
      if (recruitReserveSpearman(sim, Kind.Warrior)) out.recruited++;
      if (recruitReserveSpearman(sim, Kind.Warrior)) out.recruited++;
    } else if (flags?.['m11-took-gold']) {
      // The wounded left behind: the column arrives at 85% health.
      const n = scaleTeam0(sim, 0.85, false);
      if (n > 0) out.drained = n;
    }
  } else if (nodeId === 'm20-deep-quarry' && flags?.['m18-saved-grain']) {
    // Two grateful refugee-camp farmhands join the company as reserve spearmen.
    if (recruitReserveSpearman(sim, Kind.Warrior)) out.recruited++;
    if (recruitReserveSpearman(sim, Kind.Warrior)) out.recruited++;
  } else if (nodeId === 'm15-outpost-palisade' && flags?.['m14-storm-withdrawal']) {
    // Two rescued scouts, rested by the early withdrawal, join as reserve archers.
    if (recruitReserveSpearman(sim, Kind.Archer)) out.recruited++;
    if (recruitReserveSpearman(sim, Kind.Archer)) out.recruited++;
  } else if (nodeId === 'm21-lean-garrison' && flags?.['m20-drafted-miners']) {
    // Two drafted Deep Quarry miners join the line as reserve spearmen.
    if (recruitReserveSpearman(sim, Kind.Warrior)) out.recruited++;
    if (recruitReserveSpearman(sim, Kind.Warrior)) out.recruited++;
  } else if (nodeId === 'm23-fork-of-spears' && flags?.['m22-spared-officer']) {
    // The rotation schedule leaves the Fork garrison at 90% health when the company arrives.
    const n = weakenGroup(sim, 1013, 0.9);
    if (n > 0) out.weakened = n;
  } else if (nodeId === 'm24-pledge-at-oakhaven' && flags?.['m23-defused-powder']) {
    // Salvaged powder braces the coastal march: +10% max health and full ranks.
    const n = scaleTeam0(sim, 1.1, true);
    if (n > 0) out.bolstered = n;
  } else if (nodeId === 'm34-clashing-banners' && flags?.['m33-bypassed-crypts']) {
    // Breaking the keep early rests the company: +10% max health and full ranks.
    const n = scaleTeam0(sim, 1.1, true);
    if (n > 0) out.bolstered = n;
  } else if (nodeId === 'm35-burning-harbor' && flags?.['m34-quartered-survivors']) {
    // Two quartered mercenary archers take the wall at the harbor.
    if (recruitReserveSpearman(sim, Kind.Archer)) out.recruited++;
    if (recruitReserveSpearman(sim, Kind.Archer)) out.recruited++;
  } else if (nodeId === 'm40-twofold-assault' && flags?.['m39-took-malrik-alive']) {
    // Malrik's confession marks the weak span: the East Crag garrison starts at 90% health.
    const n = weakenGroup(sim, 1006, 0.9);
    if (n > 0) out.weakened = n;
  } else if (nodeId === 'm41-gauntlet-of-iron' && flags?.['m40-east-crag-conscripts']) {
    // Freed conscripts rest the line: +10% max health and full ranks.
    const n = scaleTeam0(sim, 1.1, true);
    if (n > 0) out.bolstered = n;
  } else if (nodeId === 'm44-threshold-choice' && flags?.['m43-held-crossroads']) {
    // Tessa's riders cover the descent: +10% max health and full ranks.
    const n = scaleTeam0(sim, 1.1, true);
    if (n > 0) out.bolstered = n;
  }
  return out;
}
