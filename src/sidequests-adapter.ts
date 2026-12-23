import {
  advanceQuestStep,
  createQuestRuntimeState,
  deserializeQuestSave,
  getQuestJournalText,
  serializeQuestSave,
  type AdvanceStepResult,
  type GrantedStepReward,
  type QuestStepDef,
  type QuestRuntimeState,
  type SteppedQuestDef,
  type SteppedQuestSaveV2,
} from './sidequests';

export interface TalkOutcome {
  questId: string;
  title: string;
  text: string;
  rewards: GrantedStepReward[];
  /** Set when the NPC waits for a decision; answer with `choose`. */
  options: string[] | null;
  /** True when this conversation handed out a new quest (the offer is the accept). */
  offer?: boolean;
}

/**
 * What a conversation with an NPC looks like before the player commits to it
 * (`previewTalk`), so the dialog can show Accept / Decline / Complete buttons.
 * `rewards` is the preview of what the pending action pays (never the payout itself).
 */
export type QuestTalkKind = 'offer' | 'turnin' | 'choice' | 'progress' | 'escort_reset';

export interface QuestTalkView extends TalkOutcome {
  kind: QuestTalkKind;
  /** True when completing this talk step finishes the quest. */
  final: boolean;
}

/** An escort step that is being walked right now: the NPC trails the hero. */
export interface PendingEscort {
  questId: string;
  ref: string;
  target: string;
  giver: string;
  title: string;
}

export interface TakenQuest {
  id: string;
  title: string;
  briefing: string;
  done: string[];
  task: string | null;
  completed: boolean;
}

/** A collect_item step the hero is standing on: the quest item is owed, not rolled. */
export interface PendingCollect {
  questId: string;
  stepId: string;
  ref: string;
  count: number;
}

export interface CollectResolution {
  grants: { ref: string; count: number }[];
  results: AdvanceStepResult[];
}

const titleCase = (ref: string): string => ref.replace(/(^|-)([a-z])/g, (_m, d, c) => (d ? ' ' : '') + c.toUpperCase());

/**
 * Whether a hunt step stands in front of `stepId`. A recovery is owed only for work already
 * done; without a cleared hunt the item has to be found in the field (never handed over free).
 */
function huntPrecedes(def: SteppedQuestDef, stepId: string): boolean {
  const at = def.steps.findIndex((s) => s.id === stepId);
  if (at <= 0) return false;
  return def.steps.slice(0, at).some((s) => s.trigger.type === 'kill_count');
}

/** The reward a step will pay when it closes, shown in the turn-in dialog before the click. */
function stepRewardPreview(step: QuestStepDef): GrantedStepReward | null {
  const r = step.reward;
  if (!r) return null;
  const gold = r.gold ?? 0;
  const xp = r.xp ?? 0;
  const item = r.item ?? null;
  const flag = r.flag ?? null;
  if (!gold && !xp && !item && !flag) return null;
  return { stepId: step.id, gold, xp, item, flag };
}

/**
 * Whether a tile counts as an escort's safe ground (town zone, post or waypoint camp).
 * A town node still has to leave its own town region before the escort arms: an act world
 * opened on a town node carries regions, so `isTownNode` alone must not mark the whole map safe.
 */
export function isEscortSafePlace(input: {
  insideTown: boolean;
  isTownNode: boolean;
  hasRegions: boolean;
  region?: { zone?: string; name?: string } | null;
  nearWaypoint: boolean;
}): boolean {
  if (input.insideTown) return true;
  if (input.region) {
    if (input.region.zone === 'town' || input.region.zone?.startsWith('town') || input.region.name === 'post') return true;
  } else if (!input.hasRegions && input.isTownNode) {
    return true;
  }
  return input.nearWaypoint;
}

/**
 * Pure adapter over `src/sidequests.ts` stepped quest runtime for `main.ts` / `townui.ts` integration.
 */
export class SteppedQuestAdapter {
  private state: QuestRuntimeState;
  private readonly questIds: string[];
  private readonly isUnlocked: (def: SteppedQuestDef) => boolean;
  private onAdvance?: (results: AdvanceStepResult[]) => void;
  /** Escort quests the hero has carried into the field; only these may complete. */
  private readonly armedEscorts = new Set<string>();
  /** Escorts that fell behind: the NPC went back to the giver and must be picked up again. */
  private readonly resetEscorts = new Set<string>();

  constructor(defs: readonly SteppedQuestDef[], saved?: unknown, options?: { isUnlocked?: (def: SteppedQuestDef) => boolean }) {
    // Entries without steps are not playable yet (later acts); they are never offered.
    const playable = defs.filter((d) => d.steps?.length);
    this.questIds = playable.map((d) => d.id);
    this.isUnlocked = options?.isUnlocked ?? (() => true);
    this.state = saved ? deserializeQuestSave(saved, playable) : createQuestRuntimeState(playable);
  }

  setOnAdvance(cb?: (results: AdvanceStepResult[]) => void): void {
    this.onAdvance = cb;
  }

  getPendingEscortTargets(): string[] {
    return this.getPendingEscorts().map((e) => e.ref);
  }

  /** Every escort step being walked, with the giver and title the tracker needs. */
  getPendingEscorts(): PendingEscort[] {
    const out: PendingEscort[] = [];
    for (const qid of this.questIds) {
      const prog = this.state.quests[qid];
      const def = this.state.defs[qid];
      if (!prog || !def || prog.completed || !prog.currentStepId) continue;
      if (this.resetEscorts.has(qid)) continue;
      const step = Array.isArray(def.steps) ? def.steps.find((s) => s.id === prog.currentStepId) : undefined;
      if (!step || step.trigger.type !== 'escort_safe') continue;
      if (step.trigger.requires_step && !prog.completedStepIds.includes(step.trigger.requires_step)) continue;
      out.push({
        questId: qid,
        ref: step.trigger.ref,
        target: step.target,
        giver: def.giver ?? '',
        title: def.title,
      });
    }
    return out;
  }

  /** True while the escort for this quest has to be picked up from the giver again. */
  isEscortReset(questId: string): boolean {
    return this.resetEscorts.has(questId);
  }

  /**
   * The hero ran too far and the escorted one fell behind (C-09). Only the step
   * resets: the quest stays taken, the NPC waits at the giver, and talking to
   * them again re-arms the walk. Returns false when no escort is in progress.
   */
  resetEscortStep(questId: string): boolean {
    const step = this.currentStep(questId);
    if (!step || step.trigger.type !== 'escort_safe' || this.resetEscorts.has(questId)) return false;
    this.armedEscorts.delete(questId);
    this.resetEscorts.add(questId);
    return true;
  }

  /**
   * The hero walked out of a safe area: an escort that is waiting becomes real,
   * because the escorted NPC has to survive the journey back. Accepting a quest
   * and turning around in the same square never counts as an escort (C-09).
   */
  onLeaveSafeZone(): void {
    for (const qid of this.questIds) {
      if (this.resetEscorts.has(qid)) continue;
      if (this.currentStep(qid)?.trigger.type === 'escort_safe') this.armedEscorts.add(qid);
    }
  }

  /** Escort quests whose target is in the field with the hero, so arriving counts. */
  private armedEscortQuestFor(targetRef: string): string | null {
    for (const qid of this.armedEscorts) {
      const step = this.currentStep(qid);
      if (step?.trigger.type === 'escort_safe' && step.trigger.ref === targetRef) return qid;
    }
    return null;
  }

  getState(): QuestRuntimeState {
    return this.state;
  }

  save(): SteppedQuestSaveV2 {
    return serializeQuestSave(this.state);
  }

  /** A quest is taken once its first step (talking to the giver) is done. */
  isTaken(questId: string): boolean {
    return (this.state.quests[questId]?.completedStepIds.length ?? 0) > 0;
  }

  /** '?' = an active quest waits for this NPC, '!' = the NPC has a new quest. */
  npcMark(npcId: string): '!' | '?' | null {
    if (this.activeIds().some((q) => this.waitsFor(q, npcId))) return '?';
    return this.offer(npcId) ? '!' : null;
  }

  /**
   * What talking to `npcId` would show right now, without touching quest state.
   * The dialog uses this to offer explicit Accept / Decline / Complete buttons:
   * - `offer`: a new quest can be taken (accept with `acceptOffer`, or leave it with `declineOffer`)
   * - `turnin` / `choice`: an active step waits here (`completeTalk` / `chooseStep`)
   * - `progress`: the giver repeats the current objective
   * - `escort_reset`: the escorted NPC fell behind and waits here to leave again (`rearmEscort`)
   */
  previewTalk(npcId: string, npcName: (id: string) => string = titleCase): QuestTalkView | null {
    for (const qid of this.resetEscorts) {
      const step = this.currentStep(qid);
      if (!step || step.trigger.type !== 'escort_safe' || this.state.defs[qid].giver !== npcId) continue;
      return {
        kind: 'escort_reset',
        questId: qid,
        title: this.state.defs[qid].title,
        text: `${npcName(step.target)} fell behind on the road and waits here to set out again.`,
        rewards: [],
        options: null,
        final: false,
      };
    }
    const waiting = this.activeIds().find((q) => this.waitsFor(q, npcId));
    if (waiting) {
      const step = this.currentStep(waiting)!;
      const def = this.state.defs[waiting];
      if (step.trigger.type === 'dialogue_choice') {
        const branches = Array.isArray(step.next) ? step.next : [];
        return {
          kind: 'choice',
          questId: waiting,
          title: def.title,
          text: step.journal,
          rewards: [],
          options: step.options ?? branches.map((_n, i) => `Option ${i + 1}`),
          final: false,
        };
      }
      const preview = stepRewardPreview(step);
      return {
        kind: 'turnin',
        questId: waiting,
        title: def.title,
        text: step.journal,
        rewards: preview ? [preview] : [],
        options: null,
        final: step.next === null,
      };
    }
    const own = this.activeIds().find((q) => this.state.defs[q].giver === npcId);
    if (own) {
      const def = this.state.defs[own];
      return {
        kind: 'progress',
        questId: own,
        title: def.title,
        text: this.task(own, npcName) ?? '',
        rewards: [],
        options: null,
        final: false,
      };
    }
    const next = this.offer(npcId);
    if (!next) return null;
    const def = this.state.defs[next];
    return {
      kind: 'offer',
      questId: next,
      title: def.title,
      text: def.briefing ?? def.summary ?? def.steps[0].journal,
      rewards: [],
      options: null,
      offer: true,
      final: false,
    };
  }

  /** Accepts the quest offered by `npcId`; the opening talk step is the acceptance step. */
  acceptOffer(questId: string, npcId: string): AdvanceStepResult | null {
    if (this.offer(npcId) !== questId) return null;
    const res = advanceQuestStep(this.state, questId, { type: 'talk_npc', ref: npcId });
    if (!res.advanced) return null;
    this.onAdvance?.([res]);
    return res;
  }

  /** Declines the offer for now: nothing changes and the giver keeps offering it. */
  declineOffer(_questId: string, _npcId: string): void {
    // Intentionally empty: leaving the dialog is the decline.
  }

  /** Turns in (or moves on) the talk step waiting at `npcId`, paying its reward once. */
  completeTalk(questId: string, npcId: string): AdvanceStepResult[] {
    const out: AdvanceStepResult[] = [];
    const step = this.currentStep(questId);
    if (!step || step.trigger.type !== 'talk_npc' || step.trigger.ref !== npcId) return out;
    if (!this.stepReady(questId, step)) return out;
    const res = advanceQuestStep(this.state, questId, { type: 'talk_npc', ref: npcId });
    if (!res.advanced) return out;
    out.push(res);
    this.onAdvance?.([res]);
    return out;
  }

  /** Re-arms an escort after the escorted NPC fell behind, once the giver is told. */
  rearmEscort(questId: string): boolean {
    return this.resetEscorts.delete(questId);
  }

  /** Advances a dialogue choice without auto-completing a talk step that follows it. */
  chooseStep(questId: string, npcId: string, choiceIndex: number): AdvanceStepResult | null {
    const step = this.currentStep(questId);
    if (!step || step.trigger.type !== 'dialogue_choice' || step.trigger.ref !== npcId) return null;
    if (!this.stepReady(questId, step)) return null;
    const res = advanceQuestStep(this.state, questId, { type: 'dialogue_choice', ref: npcId, choiceIndex });
    if (!res.advanced) return null;
    this.onAdvance?.([res]);
    return res;
  }

  /** One conversation: turns in, reminds, or hands out at most one quest. */
  talk(npcId: string, npcName: (id: string) => string = titleCase): TalkOutcome | null {
    // A failed escort waits at the giver: this conversation picks them up again.
    for (const qid of this.resetEscorts) {
      const step = this.currentStep(qid);
      if (!step || step.trigger.type !== 'escort_safe' || this.state.defs[qid].giver !== npcId) continue;
      this.resetEscorts.delete(qid);
      return {
        questId: qid,
        title: this.state.defs[qid].title,
        text: `${npcName(step.target)} fell behind on the road and waits here to set out again.`,
        rewards: [],
        options: null,
      };
    }
    const waiting = this.activeIds().find((q) => this.waitsFor(q, npcId));
    if (waiting) {
      const step = this.currentStep(waiting)!;
      if (step.trigger.type !== 'dialogue_choice') return this.turnIn(waiting, npcId);
      const branches = Array.isArray(step.next) ? step.next : [];
      return this.outcome(waiting, step.journal, [], step.options ?? branches.map((_n, i) => `Option ${i + 1}`));
    }
    const own = this.activeIds().find((q) => this.state.defs[q].giver === npcId);
    if (own) {
      // A count step the hero has already satisfied (kills banked in an older
      // save, or a family wiped while the quest was open) closes on this talk
      // instead of repeating the task text forever (run 6, D2).
      const settled = this.settleSatisfiedCountStep(own);
      const after = this.currentStep(own);
      const rewards = settled?.grantedReward ? [settled.grantedReward] : [];
      if (after?.trigger.type === 'talk_npc' && after.trigger.ref === npcId) {
        return this.turnIn(own, npcId);
      }
      return this.outcome(own, settled ? (after?.journal ?? '') : (this.task(own, npcName) ?? ''), rewards, null);
    }
    const next = this.offer(npcId);
    if (!next) return null;
    const accepted = this.acceptOffer(next, npcId);
    if (!accepted || !this.isTaken(next)) return null;
    const def = this.state.defs[next];
    return { ...this.outcome(next, def.briefing ?? def.summary ?? def.steps[0].journal, [], null), offer: true };
  }

  /** Answers a choice step; turns the quest in at once if the same NPC takes the result. */
  choose(questId: string, npcId: string, choiceIndex: number): TalkOutcome | null {
    const step = this.currentStep(questId);
    const res = this.chooseStep(questId, npcId, choiceIndex);
    if (!res) return null;
    const after = this.currentStep(questId);
    if (after?.trigger.type === 'talk_npc' && after.trigger.ref === npcId && this.stepReady(questId, after)) {
      return this.turnIn(questId, npcId);
    }
    const rest = this.task(questId, (id) => titleCase(id.replace(/^npc-/, '')));
    return this.outcome(questId, rest ?? step!.journal, res.grantedReward ? [res.grantedReward] : [], null);
  }

  /**
   * A kill counts for kill steps. During a fetch step, each kill of the hunted
   * family recovers one item (there are no ground items for quests yet), so a
   * "bring 5" step needs five kills — one kill must not close it.
   */
  onFoeKilled(family: string, count = 1): AdvanceStepResult[] {
    return this.dispatch({ type: 'kill_count', ref: family, count });
  }

  /**
   * No living foe of this family is left on a map that had them: the step they
   * block counts as done, so a quest taken late can't get stuck.
   */
  onFamilyCleared(family: string): AdvanceStepResult[] {
    const out: AdvanceStepResult[] = [];
    // two passes: clearing a kill step opens the fetch step behind it
    for (let pass = 0; pass < 2; pass++) {
      for (const qid of this.activeIds()) {
        if (!this.unlocked(this.state.defs[qid])) continue;
        const step = this.currentStep(qid);
        if (!step || this.huntFamily(qid) !== family) continue;
        // Collect steps are settled by `resolvePendingCollects` so the item is
        // actually granted; clearing the family must only close the kill step.
        if (step.trigger.type !== 'kill_count') continue;
        const res = advanceQuestStep(this.state, qid, {
          type: step.trigger.type,
          ref: step.trigger.ref,
          count: step.count ?? 1,
        });
        if (res.advanced) out.push(res);
      }
    }
    return out;
  }

  takenQuests(npcName: (id: string) => string = titleCase): TakenQuest[] {
    return this.questIds
      .filter((q) => this.isTaken(q))
      .map((q) => {
        const def = this.state.defs[q];
        const prog = this.state.quests[q];
        return {
          id: q,
          title: def.title,
          briefing: def.briefing ?? def.summary ?? '',
          done: def.steps.filter((s, i) => i > 0 && prog.completedStepIds.includes(s.id)).map((s) => s.journal),
          task: this.task(q, npcName),
          completed: prog.completed,
        };
      });
  }

  private currentStep(questId: string): QuestStepDef | null {
    const prog = this.state.quests[questId];
    if (!prog || prog.completed) return null;
    return this.state.defs[questId]?.steps.find((s) => s.id === prog.currentStepId) ?? null;
  }

  private activeIds(): string[] {
    return this.questIds.filter((q) => this.isTaken(q) && !this.state.quests[q].completed);
  }

  /** A step's own `requires_step` gate is satisfied (completed earlier in the chain). */
  private stepReady(questId: string, step: QuestStepDef): boolean {
    const req = step.trigger.requires_step;
    return !req || (this.state.quests[questId]?.completedStepIds.includes(req) ?? false);
  }

  private waitsFor(questId: string, npcId: string): boolean {
    const step = this.currentStep(questId);
    if (!step) return false;
    const t = step.trigger;
    if (t.type === 'escort_safe') return false;
    if ((t.type !== 'talk_npc' && t.type !== 'dialogue_choice') || t.ref !== npcId) return false;
    return this.stepReady(questId, step);
  }

  /**
   * `unlocks_after` names either another quest in this pack (its completion opens
   * this one) or an external key such as a campaign mission node, resolved by the
   * caller's `isUnlocked`. An explicit caller gate stays authoritative, so a
   * caller that says "everything is open" is not overruled by a quest-id chain:
   * this keeps sandbox/test adapters working while the game's own gate
   * (`progress.completed`, which holds campaign node ids) enforces the chain.
   */
  private unlocked(def: SteppedQuestDef): boolean {
    const after = def.unlocks_after;
    if (!after) return true;
    if (this.state.defs[after]) {
      return this.state.quests[after]?.completed === true || this.isUnlocked(def);
    }
    return this.isUnlocked(def);
  }

  private offer(npcId: string): string | null {
    if (this.activeIds().some((q) => this.state.defs[q].giver === npcId)) return null;
    // Walk the giver's chain in order: a quest that is taken, finished or still
    // gated behind a mission must not hide the next one that is actually open.
    for (const q of this.questIds) {
      const def = this.state.defs[q];
      if (def.giver !== npcId) continue;
      if (this.isTaken(q) || this.state.quests[q].completed) continue;
      if (!this.unlocked(def)) continue;
      return q;
    }
    return null;
  }

  private huntFamily(questId: string): string | null {
    return this.state.defs[questId].steps.find((s) => s.trigger.type === 'kill_count')?.trigger.ref ?? null;
  }

  private task(questId: string, npcName: (id: string) => string): string | null {
    const step = this.currentStep(questId);
    if (!step) return null;
    const { type, ref } = step.trigger;
    if (type === 'kill_count') {
      const n = this.state.quests[questId].stepCounts[step.id] ?? 0;
      return `Slay: ${titleCase(ref)} (${n}/${step.count ?? 1})`;
    }
    if (type === 'collect_item') {
      const family = this.huntFamily(questId);
      const n = this.state.quests[questId].stepCounts[step.id] ?? 0;
      const need = step.count ?? 1;
      const tally = need > 1 ? ` (${n}/${need})` : '';
      return `Recover: ${step.target}${tally}${family ? ` (hunt another ${titleCase(family)})` : ''}`;
    }
    if (type === 'escort_safe') {
      if (this.resetEscorts.has(questId)) return `Collect ${npcName(step.target)} from ${npcName(this.state.defs[questId].giver ?? '')}`;
      return `Escort ${npcName(step.target)} to a safe waypoint`;
    }
    return `Speak with ${npcName(ref)}`;
  }

  private turnIn(questId: string, npcId: string): TalkOutcome {
    const rewards: GrantedStepReward[] = [];
    let text = '';
    // An already-satisfied count step (kills banked before this code existed, or
    // a family wiped while the quest was open) closes on this talk; otherwise the
    // NPC repeats the task text forever (run 6, D2).
    const settled = this.settleSatisfiedCountStep(questId);
    if (settled) {
      const step = this.state.defs[questId].steps.find((s) => s.id === settled.stepId);
      text = step?.journal ?? '';
      if (settled.grantedReward) rewards.push(settled.grantedReward);
    }
    const apply = (type: 'talk_npc' | 'escort_safe', ref: string): void => {
      const step = this.currentStep(questId);
      if (!step || step.trigger.type !== type) return;
      if (!this.stepReady(questId, step)) return;
      const res = advanceQuestStep(this.state, questId, { type, ref });
      if (!res.advanced) return;
      this.onAdvance?.([res]);
      text = step.journal;
      if (res.grantedReward) rewards.push(res.grantedReward);
    };
    apply('talk_npc', npcId);
    // A talk step can hand straight over to a choice at the same NPC (sq60 step-2 →
    // step-3 at Hobb): show those options in this conversation, not after a re-talk.
    const next = this.currentStep(questId);
    if (next?.trigger.type === 'dialogue_choice' && next.trigger.ref === npcId && this.stepReady(questId, next)) {
      const branches = Array.isArray(next.next) ? next.next : [];
      return this.outcome(
        questId,
        text || next.journal,
        rewards,
        next.options ?? branches.map((_n, i) => `Option ${i + 1}`),
      );
    }
    return this.outcome(questId, text, rewards, null);
  }

  /** Close a kill/collect step whose count was already met before this talk. */
  private settleSatisfiedCountStep(questId: string): AdvanceStepResult | null {
    const step = this.currentStep(questId);
    if (!step) return null;
    if (step.trigger.type !== 'kill_count' && step.trigger.type !== 'collect_item') return null;
    const need = step.count ?? 1;
    const have = this.state.quests[questId].stepCounts[step.id] ?? 0;
    if (have < need) return null;
    const res = advanceQuestStep(this.state, questId, { type: step.trigger.type, ref: step.trigger.ref });
    if (!res.advanced) return null;
    this.onAdvance?.([res]);
    return res;
  }

  private outcome(questId: string, text: string, rewards: GrantedStepReward[], options: string[] | null): TalkOutcome {
    return { questId, title: this.state.defs[questId].title, text, rewards, options };
  }

  onTalkNpc(npcId: string): AdvanceStepResult[] {
    return this.dispatch({ type: 'talk_npc', ref: npcId });
  }

  onCollectItem(itemRef: string, count = 1): AdvanceStepResult[] {
    return this.dispatch({ type: 'collect_item', ref: itemRef, count });
  }

  /**
   * Collect steps never wait on a lucky loot roll. Once the kill step in front
   * of one is done, the quest registers the item and its full count here; the
   * caller grants it with `addItem` and `resolvePendingCollects` closes the step.
   */
  getPendingCollects(): PendingCollect[] {
    const out: PendingCollect[] = [];
    for (const qid of this.activeIds()) {
      if (!this.unlocked(this.state.defs[qid])) continue;
      const step = this.currentStep(qid);
      if (!step || step.trigger.type !== 'collect_item') continue;
      // The item is owed only for a recovery behind a cleared hunt. A collect step with no
      // kill step in front of it has nothing to be owed for, so it must be found in the
      // field instead of being handed over the tick the quest is accepted (sq62).
      const def = this.state.defs[qid];
      if (!def || !huntPrecedes(def, step.id)) continue;
      const need = step.count ?? 1;
      const have = this.state.quests[qid].stepCounts[step.id] ?? 0;
      if (have >= need) continue;
      out.push({ questId: qid, stepId: step.id, ref: step.trigger.ref, count: need - have });
    }
    return out;
  }

  /** Advances every collect step the hero is owed and reports the items to hand over. */
  resolvePendingCollects(): CollectResolution {
    const grants: { ref: string; count: number }[] = [];
    const results: AdvanceStepResult[] = [];
    for (const pending of this.getPendingCollects()) {
      const res = advanceQuestStep(this.state, pending.questId, {
        type: 'collect_item',
        ref: pending.ref,
        count: pending.count,
      });
      if (!res.advanced) continue;
      grants.push({ ref: pending.ref, count: pending.count });
      results.push(res);
    }
    return { grants, results };
  }

  onKillFamily(family: string, count = 1): AdvanceStepResult[] {
    return this.onFoeKilled(family, count);
  }

  onEscortSafe(targetRef: string): AdvanceStepResult[] {
    const questId = this.armedEscortQuestFor(targetRef);
    if (!questId) return [];
    this.armedEscorts.delete(questId);
    this.resetEscorts.delete(questId);
    return this.dispatch({ type: 'escort_safe', ref: targetRef });
  }

  onDialogueChoice(npcId: string, choiceIndex: number): AdvanceStepResult[] {
    return this.dispatch({ type: 'dialogue_choice', ref: npcId, choiceIndex });
  }

  getJournal(questId: string): string[] {
    return getQuestJournalText(this.state, questId);
  }

  isCompleted(questId: string): boolean {
    return Boolean(this.state.quests[questId]?.completed);
  }

  private dispatch(event: {
    type: 'talk_npc' | 'collect_item' | 'kill_count' | 'escort_safe' | 'dialogue_choice';
    ref: string;
    count?: number;
    choiceIndex?: number;
  }): AdvanceStepResult[] {
    const out: AdvanceStepResult[] = [];
    let eventUsed = false;
    // Every kill feeds the lifetime counter the step baselines are cut from, so
    // a quest accepted after a family has already been farmed starts at zero.
    if (event.type === 'kill_count') {
      this.state.killTotals[event.ref] = (this.state.killTotals[event.ref] ?? 0) + (event.count ?? 1);
    }
    for (const qid of this.questIds) {
      if (!this.unlocked(this.state.defs[qid])) continue;
      // One conversation (or kill tick) may finish a quest or start one, not both:
      // turning in sq01 must not silently hand out sq03 in the same event.
      if (!this.isTaken(qid) && eventUsed) continue;
      const step = this.currentStep(qid);
      let ev = event;
      if (step && event.type === 'kill_count' && step.trigger.type === 'collect_item') {
        // A kill of the hunted family recovers one quest item per kill.
        if (this.huntFamily(qid) !== event.ref) continue;
        ev = { type: 'collect_item', ref: step.trigger.ref, count: event.count ?? 1 };
      }
      const res = advanceQuestStep(this.state, qid, ev);
      if (res.advanced) {
        out.push(res);
        eventUsed = true;
      }
    }
    if (out.length > 0) this.onAdvance?.(out);
    return out;
  }
}
