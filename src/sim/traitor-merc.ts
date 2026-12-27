/**
 * Q7: Act 1 Traitor Mercenary 3-Stage Betrayal Encounter
 *
 * Pure deterministic state machine + Sim integration:
 * 1. `whisper`: triggered once in Act 1 after the hero has hired a mercenary and cleared a pack.
 * 2. `betrayal`: the hired mercenary turns hostile with a concise line and drops a clue
 *    (`Blood-Marked Coin` or `Bounty Writ`).
 * 3. `reckoning`: the traitor's former crew intercepts him and confronts the hero with a
 *    `spare` / `hand_over` choice, settling gold + XP deterministically.
 */

import { DEFS, Ord, hashStr } from './combat';
import { Did, addHeroXp, addItem } from './hero';
import { CLS_BOTH, Ik, type ItemDef } from './item-types';
import { FP } from './path';
import type { Sim } from './sim';

export type TraitorStage = 'idle' | 'whisper' | 'betrayal' | 'reckoning' | 'resolved';
export type ReckoningChoice = 'spare' | 'hand_over';
export type TraitorClueItem = 'Blood-Marked Coin' | 'Bounty Writ';

export const TRAITOR_CLUE_ITEMS: readonly TraitorClueItem[] = ['Blood-Marked Coin', 'Bounty Writ'];

export const TRAITOR_DIALOGUE = {
  whisper: 'Word along the Thornwick road: someone in your pay has been trading routes for marked silver.',
  betrayal: 'Nothing personal, captain—the bounty pays triple what your purse ever did!',
  reckoning: 'That turncoat sold our old crew before he sold you. Hand him over, or let him walk—your call.',
  hand_over: 'Iron chains clink shut. The crew pays out the bounty on the spot.',
  spare: 'The crew spits in the dust and backs off—you let the turncoat run, and keep your conscience clear.',
} as const;

export const TRAITOR_REWARDS: Record<ReckoningChoice, { readonly gold: number; readonly xp: number }> = {
  hand_over: { gold: 180, xp: 150 },
  spare: { gold: 0, xp: 200 },
};

const WHISPER_DELAY_BASE = 75;
const BETRAYAL_DELAY_BASE = 150;
const DOWNED_RECKONING_CAP = 5;
const PACK_CLEAR_RADIUS_FP = 8 * FP;
const PACK_CLEAR_RADIUS_SQ = PACK_CLEAR_RADIUS_FP * PACK_CLEAR_RADIUS_FP;

const STAGE_CODE: Record<TraitorStage, number> = {
  idle: 0,
  whisper: 1,
  betrayal: 2,
  reckoning: 3,
  resolved: 4,
};

const CHOICE_CODE: Record<ReckoningChoice, number> = {
  spare: 1,
  hand_over: 2,
};

export interface TraitorMercState {
  act: number;
  stage: TraitorStage;
  rngState: number;
  triggeredOnce: boolean;
  hiredMercUnitId: number;
  hiredMercName: string;
  enemyKillsSinceHire: number;
  packsCleared: number;
  stageTicksRemaining: number;
  whisperTick: number;
  betrayalTick: number;
  reckoningTick: number;
  resolvedTick: number;
  clueName: TraitorClueItem | null;
  clueItemId: number;
  ambushHuntersCount: number;
  choice: ReckoningChoice | null;
  rewardGold: number;
  rewardXp: number;
  lastDialogue: string | null;
}

function nextU32(state: TraitorMercState): number {
  state.rngState = (state.rngState + 0x6d2b79f5) >>> 0;
  let t = state.rngState;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return (t ^ (t >>> 14)) >>> 0;
}

function rngInt(state: TraitorMercState, n: number): number {
  return n <= 1 ? 0 : nextU32(state) % n;
}

/** Create a fresh deterministic traitor-mercenary encounter state. */
export function createTraitorMercState(seed: number, act = 1): TraitorMercState {
  return {
    act: act | 0,
    stage: 'idle',
    rngState: ((seed ^ 0x517cc1b7) >>> 0) || 1,
    triggeredOnce: false,
    hiredMercUnitId: -1,
    hiredMercName: '',
    enemyKillsSinceHire: 0,
    packsCleared: 0,
    stageTicksRemaining: 0,
    whisperTick: -1,
    betrayalTick: -1,
    reckoningTick: -1,
    resolvedTick: -1,
    clueName: null,
    clueItemId: -1,
    ambushHuntersCount: 0,
    choice: null,
    rewardGold: 0,
    rewardXp: 0,
    lastDialogue: null,
  };
}

/** Deep-copy a traitor-mercenary state for snapshots and restores. */
export function cloneTraitorMercState(s: TraitorMercState): TraitorMercState {
  return { ...s };
}

/** Mix all traitor-mercenary state fields into the deterministic sim hash. */
export function hashTraitorMercState(s: TraitorMercState, mix: (v: number) => void): void {
  mix(s.act);
  mix(STAGE_CODE[s.stage]);
  mix(s.rngState);
  mix(s.triggeredOnce ? 1 : 0);
  mix(s.hiredMercUnitId + 1);
  hashStr(mix, s.hiredMercName);
  mix(s.enemyKillsSinceHire);
  mix(s.packsCleared);
  mix(s.stageTicksRemaining);
  mix(s.whisperTick + 1);
  mix(s.betrayalTick + 1);
  mix(s.reckoningTick + 1);
  mix(s.resolvedTick + 1);
  hashStr(mix, s.clueName ?? '');
  mix(s.clueItemId + 1);
  mix(s.ambushHuntersCount);
  mix(s.choice ? CHOICE_CODE[s.choice] : 0);
  mix(s.rewardGold);
  mix(s.rewardXp);
  hashStr(mix, s.lastDialogue ?? '');
}

/** True when `state` holds non-default progress worth persisting in snapshots. */
export function hasTraitorMercProgress(s: TraitorMercState): boolean {
  return (
    s.stage !== 'idle' ||
    s.triggeredOnce ||
    s.hiredMercUnitId >= 0 ||
    s.enemyKillsSinceHire > 0 ||
    s.packsCleared > 0
  );
}

/** Bind a hired mercenary in Act 1 if the arc has not started yet. */
export function registerHiredMerc(state: TraitorMercState, mercUnitId: number, mercName: string): boolean {
  if (state.act !== 1 || state.triggeredOnce || state.stage !== 'idle' || state.hiredMercUnitId >= 0) {
    return false;
  }
  if (mercUnitId < 0) return false;
  state.hiredMercUnitId = mercUnitId;
  state.hiredMercName = mercName;
  state.enemyKillsSinceHire = 0;
  return true;
}

/** Record an Act 1 pack clear; triggers Stage 1 (`whisper`) once after hiring a merc. */
export function recordPackCleared(state: TraitorMercState, tick: number): boolean {
  state.packsCleared++;
  if (state.act !== 1 || state.triggeredOnce || state.stage !== 'idle' || state.hiredMercUnitId < 0) {
    return false;
  }
  state.stage = 'whisper';
  state.triggeredOnce = true;
  state.whisperTick = tick;
  state.clueName = TRAITOR_CLUE_ITEMS[rngInt(state, TRAITOR_CLUE_ITEMS.length)];
  state.stageTicksRemaining = WHISPER_DELAY_BASE + rngInt(state, 51);
  state.lastDialogue = TRAITOR_DIALOGUE.whisper;
  return true;
}

/** Advance Stage 1 (`whisper`) -> Stage 2 (`betrayal`). */
export function triggerBetrayal(state: TraitorMercState, tick: number): boolean {
  if (state.stage !== 'whisper') return false;
  state.stage = 'betrayal';
  state.betrayalTick = tick;
  if (!state.clueName) {
    state.clueName = TRAITOR_CLUE_ITEMS[rngInt(state, TRAITOR_CLUE_ITEMS.length)];
  }
  state.ambushHuntersCount = 2;
  state.stageTicksRemaining = BETRAYAL_DELAY_BASE + rngInt(state, 51);
  state.lastDialogue = TRAITOR_DIALOGUE.betrayal;
  return true;
}

/** Advance Stage 2 (`betrayal`) -> Stage 3 (`reckoning`). */
export function triggerReckoning(state: TraitorMercState, tick: number): boolean {
  if (state.stage !== 'betrayal') return false;
  state.stage = 'reckoning';
  state.reckoningTick = tick;
  state.stageTicksRemaining = 0;
  state.lastDialogue = TRAITOR_DIALOGUE.reckoning;
  return true;
}

/** Settle the Stage 3 (`reckoning`) choice (`spare` or `hand_over`) deterministically. */
export function resolveTraitorChoice(
  state: TraitorMercState,
  choice: ReckoningChoice,
  tick: number,
): { resolved: boolean; gold: number; xp: number; dialogue: string | null } {
  if (state.stage !== 'reckoning') {
    return { resolved: false, gold: 0, xp: 0, dialogue: null };
  }
  const reward = TRAITOR_REWARDS[choice];
  const dialogue = choice === 'hand_over' ? TRAITOR_DIALOGUE.hand_over : TRAITOR_DIALOGUE.spare;
  state.stage = 'resolved';
  state.choice = choice;
  state.resolvedTick = tick;
  state.rewardGold = reward.gold;
  state.rewardXp = reward.xp;
  state.lastDialogue = dialogue;
  return { resolved: true, gold: reward.gold, xp: reward.xp, dialogue };
}

/** Pure tick progression for `whisper -> betrayal -> reckoning`. */
export function stepTraitorState(
  state: TraitorMercState,
  tick: number,
  options?: { traitorDowned?: boolean; canBetray?: boolean },
): TraitorStage | null {
  if (state.act !== 1) return null;

  if (state.stage === 'whisper') {
    if (state.stageTicksRemaining > 0) state.stageTicksRemaining--;
    if (state.stageTicksRemaining === 0 && (options?.canBetray ?? true)) {
      if (triggerBetrayal(state, tick)) return 'betrayal';
    }
    return null;
  }

  if (state.stage === 'betrayal') {
    if (options?.traitorDowned && state.stageTicksRemaining > DOWNED_RECKONING_CAP) {
      state.stageTicksRemaining = DOWNED_RECKONING_CAP;
    }
    if (state.stageTicksRemaining > 0) state.stageTicksRemaining--;
    if (state.stageTicksRemaining === 0) {
      if (triggerReckoning(state, tick)) return 'reckoning';
    }
    return null;
  }

  return null;
}

function makeClueItemDef(name: TraitorClueItem): ItemDef {
  const lore =
    name === 'Blood-Marked Coin'
      ? 'A notched silver crown stamped with a red wax thumbprint—the retainer fee of a turncoat.'
      : 'A crumpled bounty writ naming your company and signed by an unnamed Thornwick broker.';
  return {
    name,
    kind: Ik.Key,
    slot: -1,
    tier: 1,
    w: 0,
    cls: CLS_BOTH,
    need: 0,
    needv: 0,
    min: 0,
    max: 0,
    acc: 0,
    cover: 0,
    def: 0,
    abs: 0,
    res: [0, 0, 0, 0, 0],
    attr: [0, 0, 0, 0],
    hp: 0,
    mana: 0,
    pow: 0,
    heal: 0,
    restore: 0,
    grow: 0,
    spell: -1,
    rarity: 'normal',
    keep: true,
    lore,
  };
}

function findActiveMercenary(sim: Sim): number {
  const heroId = sim.hero?.id ?? -1;
  const def = sim.script?.def;
  const hasAnchors = Boolean(
    def &&
      (def.dormant.some((u) => sim.team[u] === 0) || def.vip.some((u) => sim.team[u] === 0)),
  );
  for (let i = 0; i < sim.count; i++) {
    if (i === heroId || sim.team[i] !== 0 || sim.hidden[i] || sim.cb.hp[i] <= 0) continue;
    if (hasAnchors && def && !def.dormant.includes(i) && !def.vip.includes(i)) continue;
    return i;
  }
  return -1;
}

/** Called from `combat.ts` when an enemy dies; detects Act 1 pack clearance for Q7. */
export function onAct1EnemySlain(sim: Sim, slainUnitId: number): boolean {
  const st = sim.traitorMerc;
  if (sim.act !== 1 || st.stage !== 'idle' || st.triggeredOnce || st.hiredMercUnitId < 0) {
    return false;
  }
  const mercId = st.hiredMercUnitId;
  if (mercId >= sim.count || sim.team[mercId] !== 0 || sim.hidden[mercId] || sim.cb.hp[mercId] <= 0) {
    return false;
  }

  st.enemyKillsSinceHire++;
  const sx = sim.x[slainUnitId];
  const sy = sim.y[slainUnitId];
  let nearbyLivingEnemy = false;
  for (let u = 0; u < sim.count; u++) {
    if (u === slainUnitId || sim.team[u] === 0 || sim.hidden[u] || sim.cb.hp[u] <= 0) continue;
    const dx = sim.x[u] - sx;
    const dy = sim.y[u] - sy;
    if (dx * dx + dy * dy <= PACK_CLEAR_RADIUS_SQ) {
      nearbyLivingEnemy = true;
      break;
    }
  }

  if (!nearbyLivingEnemy && (st.enemyKillsSinceHire >= 2 || sim.cb.alive[1] === 0)) {
    const triggered = recordPackCleared(st, sim.tick);
    if (triggered) {
      sim.cb.emit(6, sim.x[mercId], sim.y[mercId], 0, 0);
    }
    return triggered;
  }
  return false;
}

function executeSimBetrayal(sim: Sim): void {
  const st = sim.traitorMerc;
  const mercId = st.hiredMercUnitId;
  if (mercId < 0 || mercId >= sim.count || sim.cb.hp[mercId] <= 0 || sim.hidden[mercId]) return;

  sim.team[mercId] = 1;
  sim.stop(mercId);
  if (sim.hero && sim.cb.hp[sim.hero.id] > 0) {
    sim.cb.ord[mercId] = Ord.Attack;
    sim.cb.tgt[mercId] = sim.hero.id;
    sim.cb.aux[mercId] = 0;
  } else {
    sim.cb.ord[mercId] = Ord.Guard;
    sim.cb.tgt[mercId] = -1;
  }
  if (sim.town.mercenaries?.length) {
    const idx = sim.town.mercenaries.findIndex((m) => m.unitId === mercId);
    if (idx >= 0) sim.town.mercenaries.splice(idx, 1);
  }

  const clueName = st.clueName ?? 'Blood-Marked Coin';
  const clueInst = sim.createItemInstance(0, 'quest', makeClueItemDef(clueName));
  st.clueItemId = clueInst.id;

  let dropped = false;
  for (let b = 0; b < sim.cb.bI.length; b++) {
    if (sim.cb.bI[b]) continue;
    sim.cb.bX[b] = sim.x[mercId];
    sim.cb.bY[b] = sim.y[mercId];
    sim.cb.bI[b] = clueInst.id + 1;
    dropped = true;
    break;
  }
  if (!dropped && sim.hero) {
    addItem(sim.hero, clueInst.id);
  }

  sim.cb.recount(sim.team);
  sim.markGridDirty();
  sim.cb.emit(14, sim.x[mercId], sim.y[mercId], clueInst.id, Did.Drop);
  sim.cb.emit(6, sim.x[mercId], sim.y[mercId], 1, 0);
}

function executeSimReckoning(sim: Sim): void {
  const st = sim.traitorMerc;
  const mercId = st.hiredMercUnitId;
  if (mercId >= 0 && mercId < sim.count && sim.cb.hp[mercId] > 0 && !sim.hidden[mercId]) {
    sim.stop(mercId);
    sim.cb.ord[mercId] = Ord.Still;
    sim.cb.tgt[mercId] = -1;
  }
  const hId = sim.hero?.id ?? 0;
  if (hId >= 0 && hId < sim.count) {
    sim.cb.emit(6, sim.x[hId], sim.y[hId], 0, 0);
  }
}

/** Per-tick deterministic driver called inside `Sim.step` during Act 1 combat. */
export function stepTraitorMercSim(sim: Sim): void {
  const st = sim.traitorMerc;
  if (sim.act !== 1 || !sim.combat) return;

  if (st.stage === 'idle' && !st.triggeredOnce && st.hiredMercUnitId < 0) {
    // Check once per second with zero heap allocations for pre-placed / carryover mercs.
    if (sim.tick === 1 || sim.tick % 25 === 1) {
      const mercId = findActiveMercenary(sim);
      if (mercId >= 0) {
        const recName = sim.town.mercenaries?.find((m) => m.unitId === mercId)?.name;
        registerHiredMerc(st, mercId, recName ?? DEFS[sim.cb.kind[mercId]]?.name ?? 'Mercenary');
      }
    }
    return;
  }

  if (st.stage === 'reckoning') {
    const mercId = st.hiredMercUnitId;
    if (mercId >= 0 && mercId < sim.count && sim.cb.hp[mercId] > 0 && !sim.hidden[mercId]) {
      sim.cb.ord[mercId] = Ord.Still;
      sim.cb.tgt[mercId] = -1;
    }
    return;
  }

  const mercId = st.hiredMercUnitId;
  const heroAlive = Boolean(sim.hero && sim.cb.hp[sim.hero.id] > 0 && !sim.hidden[sim.hero.id]);
  const mercAlive =
    mercId >= 0 && mercId < sim.count && sim.cb.hp[mercId] > 0 && !sim.hidden[mercId];

  const transition = stepTraitorState(st, sim.tick, {
    canBetray: heroAlive && mercAlive,
    traitorDowned: !mercAlive,
  });

  if (transition === 'betrayal') {
    executeSimBetrayal(sim);
  } else if (transition === 'reckoning') {
    executeSimReckoning(sim);
  }
}

/** Command handler for `{ type: 'traitor_choice', choice }`: settles rewards and completes Q7. */
export function applyTraitorChoice(sim: Sim, choice: ReckoningChoice): boolean {
  const st = sim.traitorMerc;
  const res = resolveTraitorChoice(st, choice, sim.tick);
  if (!res.resolved) return false;

  if (res.gold > 0) {
    sim.cb.gold[0] = (sim.cb.gold[0] ?? 0) + res.gold;
  }
  if (res.xp > 0) {
    addHeroXp(sim, res.xp);
  }

  const mercId = st.hiredMercUnitId;
  if (mercId >= 0 && mercId < sim.count) {
    sim.stop(mercId);
    sim.hidden[mercId] = 1;
    sim.cb.ord[mercId] = Ord.Still;
    sim.cb.tgt[mercId] = -1;
    sim.cb.recount(sim.team);
    sim.markGridDirty();
  }

  const hId = sim.hero?.id ?? 0;
  if (hId >= 0 && hId < sim.count) {
    if (res.gold > 0) sim.cb.emit(20, sim.x[hId], sim.y[hId], res.gold, 0);
    if (res.xp > 0) sim.cb.emit(6, sim.x[hId], sim.y[hId], 1, 0);
  }
  return true;
}
