import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SteppedQuestAdapter } from '../src/sidequests-adapter';
import type { SteppedQuestDef } from '../src/sidequests';

/**
 * Q11 slice 6: the in-game pass at the adapter level — the exact code path main.ts
 * drives (SteppedQuestAdapter.talk/choose/onFoeKilled/resolvePendingCollects/
 * onEscortSafe). Slice 2 drove the raw state machine; this proves accept-at-the-
 * giver, guidance text at every step (takenQuests.task / npcMark), escort fail +
 * re-arm, mid-quest save/load round-trip, rewards, and clean post-state, for
 * every stepped quest, down both choice branches.
 *
 * There is no decline/abandon API in the runtime (talk == accept, verified in
 * main.ts): "refusal" here is walking away — the offer mark stays and the quest
 * is not taken until the giver conversation happens.
 */

const CONTENT_DIR = resolve(__dirname, '..', 'public', 'data', 'content');
const FILES = ['side-quests.json', 'side-quests-2.json', 'side-quests-3.json', 'side-quests-4.json'];
const ALL: SteppedQuestDef[] = FILES.flatMap((f) =>
  JSON.parse(readFileSync(resolve(CONTENT_DIR, f), 'utf8')) as SteppedQuestDef[],
);
const STEPPED = ALL.filter((q) => Array.isArray(q.steps) && q.steps.length > 0);

interface RunResult {
  adapter: SteppedQuestAdapter;
  gold: number;
  xp: number;
  items: string[];
  escortFailed: boolean;
}

function drive(
  def: SteppedQuestDef,
  choiceIndex: number,
  opts: { failEscort?: boolean; saveLoadAfterAdvances?: number } = {},
  failures: string[],
  tag: string,
): RunResult {
  let adapter = new SteppedQuestAdapter([def]);
  let gold = 0;
  let xp = 0;
  const items: string[] = [];
  const attach = (a: SteppedQuestAdapter): void => {
    a.setOnAdvance((results) => {
      for (const r of results) {
        if (r.grantedReward) {
          gold += r.grantedReward.gold;
          xp += r.grantedReward.xp;
          if (r.grantedReward.item) items.push(r.grantedReward.item);
        }
      }
    });
  };
  attach(adapter);
  const giver = def.giver as string;
  let escortFailed = false;
  let advances = 0;
  let reloaded = false;

  // Refuse-by-walking-away: a stranger's talk must not accept, and the offer stays open.
  if (adapter.talk('npc-unrelated-stranger') !== null) failures.push(`${tag}: unrelated talk accepted something`);
  if (adapter.isTaken(def.id)) failures.push(`${tag}: taken before giver talk`);
  if (adapter.npcMark(giver) !== '!') failures.push(`${tag}: no '!' offer mark at giver`);

  // Accept: talk to the giver (the main.ts path). First step must be that accept talk.
  const first = def.steps[0];
  if (first.trigger.type !== 'talk_npc' || first.trigger.ref !== giver) {
    failures.push(`${tag}: first step is not a talk-to-giver accept (${first.trigger.type}/${first.trigger.ref})`);
  }
  const offer = adapter.talk(giver);
  if (!offer?.offer) failures.push(`${tag}: giver talk did not hand out the quest`);
  if (!adapter.isTaken(def.id)) failures.push(`${tag}: not taken after giver talk`);

  for (let guard = 0; guard < 128 && !adapter.isCompleted(def.id); guard++) {
    if (opts.saveLoadAfterAdvances !== undefined && !reloaded && advances >= opts.saveLoadAfterAdvances) {
      const saved = adapter.save();
      adapter = new SteppedQuestAdapter([def], saved);
      attach(adapter);
      reloaded = true;
    }
    const prog = adapter.getState().quests[def.id];
    const step = def.steps.find((s) => s.id === prog.currentStepId);
    if (!step) {
      failures.push(`${tag}: missing current step ${prog.currentStepId}`);
      break;
    }
    // Guidance must exist at every step (the journal/tracker text the player follows).
    const taken = adapter.takenQuests().find((t) => t.id === def.id);
    if (!taken || !taken.task?.trim()) failures.push(`${tag}: no guidance task at step ${step.id}`);
    if (adapter.getJournal(def.id).length === 0) failures.push(`${tag}: empty journal at step ${step.id}`);

    const t = step.trigger;
    if (t.type === 'talk_npc') {
      const out = adapter.talk(t.ref);
      if (!out) failures.push(`${tag}: talk to ${t.ref} returned null at step ${step.id}`);
      advances++;
    } else if (t.type === 'dialogue_choice') {
      const out = adapter.talk(t.ref);
      if (!out?.options?.length) failures.push(`${tag}: choice step ${step.id} gave no options`);
      const res = adapter.choose(def.id, t.ref, choiceIndex);
      if (!res) failures.push(`${tag}: choose(${choiceIndex}) failed at step ${step.id}`);
      advances++;
    } else if (t.type === 'kill_count') {
      const res = adapter.onFoeKilled(t.ref, step.count ?? 1);
      if (!res.length) failures.push(`${tag}: kills did not advance step ${step.id}`);
      advances++;
    } else if (t.type === 'collect_item') {
      const pending = adapter.resolvePendingCollects();
      if (pending.results.length === 0) {
        const res = adapter.onCollectItem(t.ref, step.count ?? 1);
        if (!res.length) failures.push(`${tag}: collect did not advance step ${step.id}`);
      }
      advances++;
    } else if (t.type === 'escort_safe') {
      if (opts.failEscort && !escortFailed) {
        adapter.onLeaveSafeZone();
        if (!adapter.resetEscortStep(def.id)) failures.push(`${tag}: escort reset refused`);
        if (!adapter.isEscortReset(def.id)) failures.push(`${tag}: escort not in reset state after fall-behind`);
        const rearm = adapter.talk(giver);
        if (!rearm) failures.push(`${tag}: re-talk at giver did not re-arm escort`);
        if (adapter.isEscortReset(def.id)) failures.push(`${tag}: escort still reset after re-talk`);
        escortFailed = true;
      }
      adapter.onLeaveSafeZone();
      const res = adapter.onEscortSafe(t.ref);
      if (!res.length) failures.push(`${tag}: escort arrival did not advance step ${step.id}`);
      advances++;
    }
  }
  if (!adapter.isCompleted(def.id)) failures.push(`${tag}: did not complete`);
  return { adapter, gold, xp, items, escortFailed };
}

const hasChoice = (def: SteppedQuestDef): boolean => def.steps.some((s) => s.trigger.type === 'dialogue_choice');
const hasEscort = (def: SteppedQuestDef): boolean => def.steps.some((s) => s.trigger.type === 'escort_safe');

describe('Q11 slice 6: adapter-level in-game pass for every stepped quest', () => {
  it('inventory: 47 stepped quests are the playable set; 56 declarative stay out of the adapter', () => {
    expect(STEPPED.length).toBe(47);
    const adapter = new SteppedQuestAdapter(ALL);
    expect(Object.keys(adapter.getState().quests).length).toBe(47);
  });

  it('every stepped quest: accept at giver, guided steps in order, rewards paid, clean post-state (both branches)', () => {
    const failures: string[] = [];
    for (const def of STEPPED) {
      for (const choiceIndex of hasChoice(def) ? [0, 1] : [0]) {
        const tag = `${def.id}[choice=${choiceIndex}]`;
        const { adapter, gold } = drive(def, choiceIndex, {}, failures, tag);
        if (adapter.isCompleted(def.id)) {
          if (gold !== adapter.getState().totalGold) {
            failures.push(`${tag}: adapter-paid gold ${gold} != state totalGold ${adapter.getState().totalGold}`);
          }
          const done = adapter.takenQuests().find((t) => t.id === def.id);
          if (!done?.completed) failures.push(`${tag}: takenQuests does not report completed`);
          if (adapter.npcMark(def.giver as string) !== null) failures.push(`${tag}: giver still marked after completion`);
          if (adapter.talk(def.giver as string) !== null) failures.push(`${tag}: giver re-offered a completed quest`);
        }
      }
    }
    expect(failures).toEqual([]);
  });

  it('escort quests survive fall-behind + re-arm at the giver, then complete', () => {
    const failures: string[] = [];
    const escorts = STEPPED.filter(hasEscort);
    expect(escorts.length).toBe(4);
    for (const def of escorts) {
      const { adapter, escortFailed } = drive(def, 0, { failEscort: true }, failures, `${def.id}[escort-fail]`);
      if (!escortFailed) failures.push(`${def.id}: fail path never exercised`);
      if (!adapter.isCompleted(def.id)) failures.push(`${def.id}: not completed after re-armed escort`);
    }
    expect(failures).toEqual([]);
  });

  it('mid-quest save/load round-trip loses nothing (gold and completion match the uninterrupted run)', () => {
    const failures: string[] = [];
    for (const def of STEPPED) {
      const plain = drive(def, 0, {}, failures, `${def.id}[plain]`);
      // Reload after the accept + first advance (or immediately if that is all there is).
      const reloaded = drive(def, 0, { saveLoadAfterAdvances: 1 }, failures, `${def.id}[saveload]`);
      if (reloaded.gold !== plain.gold) {
        failures.push(`${def.id}: gold after reload ${reloaded.gold} != uninterrupted ${plain.gold}`);
      }
      const a = plain.adapter.getState().quests[def.id];
      const b = reloaded.adapter.getState().quests[def.id];
      if (JSON.stringify(a.completedStepIds) !== JSON.stringify(b.completedStepIds)) {
        failures.push(`${def.id}: completed steps diverge after reload`);
      }
      if (reloaded.adapter.isTaken(def.id) !== true && plain.adapter.isCompleted(def.id)) {
        failures.push(`${def.id}: quest not taken after reload+completion`);
      }
    }
    expect(failures).toEqual([]);
  });
});
