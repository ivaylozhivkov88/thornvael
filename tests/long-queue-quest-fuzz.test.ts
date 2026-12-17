import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  advanceQuestStep,
  createQuestRuntimeState,
  deserializeQuestSave,
  getQuestJournalText,
  serializeQuestSave,
  type QuestTriggerEvent,
  type SteppedQuestDef,
} from '../src/sidequests';

const read = (p: string): SteppedQuestDef[] => JSON.parse(readFileSync(resolve(__dirname, '..', p), 'utf8')) as SteppedQuestDef[];
const QUESTS = [...read('src/data/act3/quests.json'), ...read('src/data/act4/quests.json')];
const EVENT_TYPES = ['talk_npc', 'collect_item', 'kill_count', 'escort_safe', 'dialogue_choice'] as const;
const BANNED = /npc-|z[34]-|sq[34]-|ct[34]-|mq[34]-|field-|step-\d/;

function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function noiseEvent(rand: () => number, quest: SteppedQuestDef): QuestTriggerEvent {
  const defs = quest.steps;
  const pick = defs[Math.floor(rand() * defs.length)]!;
  const useRealRef = rand() < 0.5;
  return {
    type: useRealRef ? pick.trigger.type : EVENT_TYPES[Math.floor(rand() * EVENT_TYPES.length)]!,
    ref: useRealRef ? pick.trigger.ref : `noise-${Math.floor(rand() * 1000)}`,
    count: 1 + Math.floor(rand() * 2),
    choiceIndex: Math.floor(rand() * 2),
  };
}

function drive(seed: number, withNoise: boolean): { final: string; journals: string[]; steps: number } {
  const rand = rng(seed);
  const state = createQuestRuntimeState(QUESTS);
  const journals: string[] = [];
  let steps = 0;

  for (const quest of QUESTS) {
    const prog = state.quests[quest.id]!;
    if (withNoise) {
      for (let n = 0; n < 6; n++) {
        const before = JSON.stringify(prog.completedStepIds);
        const ev = noiseEvent(rand, quest);
        const curStep = quest.steps.find((s) => s.id === prog.currentStepId);
        const mismatch = !curStep || curStep.trigger.type !== ev.type || curStep.trigger.ref !== ev.ref;
        const res = advanceQuestStep(state, quest.id, ev);
        if (mismatch) {
          expect(res.advanced, `${quest.id}: mismatched noise must not advance`).toBe(false);
          expect(JSON.stringify(prog.completedStepIds), `${quest.id}: completed steps unchanged`).toBe(before);
        }
        const ids = prog.completedStepIds;
        expect(new Set(ids).size, `${quest.id}: completedStepIds unique`).toBe(ids.length);
      }
    }

    let guard = 0;
    while (!prog.completed && prog.currentStepId) {
      expect(guard++, `${quest.id}: drive loop bounded`).toBeLessThan(quest.steps.length * 3 + 10);
      const step = quest.steps.find((s) => s.id === prog.currentStepId);
      expect(step, `${quest.id}: current ${prog.currentStepId} exists`).toBeDefined();
      const ev: QuestTriggerEvent = {
        type: step!.trigger.type,
        ref: step!.trigger.ref,
        count: step!.count ?? 1,
        choiceIndex: Math.floor(rand() * 2),
      };
      const res = advanceQuestStep(state, quest.id, ev);
      expect(res.advanced, `${quest.id}.${step!.id}: matching event advances`).toBe(true);
      expect(prog.completedStepIds, `${quest.id}: step recorded`).toContain(step!.id);
      expect(prog.claimedRewards.length, `${quest.id}: rewards once`).toBe(new Set(prog.claimedRewards).size);
      steps++;
      for (const line of getQuestJournalText(state, quest.id)) {
        expect(line.length, `${quest.id}: journal length`).toBeGreaterThan(35);
        expect(line, `${quest.id}: raw id leak`).not.toMatch(BANNED);
        expect(line, `${quest.id}: first person`).toMatch(/\b(I|my|me|We|our|ours|us)\b/);
      }
      // Save/load roundtrip at a deterministic point in the quest.
      if (withNoise && rand() < 0.35) {
        const snapshot = serializeQuestSave(state);
        const restored = deserializeQuestSave(JSON.parse(JSON.stringify(snapshot)), QUESTS);
        expect(serializeQuestSave(restored), `${quest.id}: save roundtrip`).toEqual(snapshot);
      }
    }

    expect(prog.completed, `${quest.id}: completes`).toBe(true);
    expect(prog.currentStepId, `${quest.id}: ends with null step`).toBeNull();
    const titles = new Set(getQuestJournalText(state, quest.id));
    expect(titles.size, `${quest.id}: journal lines unique`).toBe(prog.completedStepIds.length);
    journals.push(...getQuestJournalText(state, quest.id));
  }

  const gold = QUESTS.flatMap((q) => q.steps).reduce((n, s) => n + (s.reward?.gold ?? 0), 0);
  const xp = QUESTS.flatMap((q) => q.steps).reduce((n, s) => n + (s.reward?.xp ?? 0), 0);
  expect(state.totalGold, 'total gold equals sum of step rewards').toBe(gold);
  expect(state.totalXp, 'total xp equals sum of step rewards').toBe(xp);
  return { final: JSON.stringify(serializeQuestSave(state)), journals, steps };
}

const QUESTS_FOR_TEST = QUESTS.length;

describe('long queue phase 10.5: seeded quest-state fuzz stays consistent and replayable', () => {
  it('covers all act3 + act4 quest definitions', () => {
    expect(QUESTS_FOR_TEST).toBe(60);
    expect(QUESTS.flatMap((q) => q.steps)).toHaveLength(240);
  });

  it.each([1, 7, 13, 29, 101])('seed %i drives every quest to completion with noise and save/load', (seed) => {
    const a = drive(seed, true);
    const b = drive(seed, true);
    expect(a.final, `seed ${seed} replay determinism`).toBe(b.final);
    expect(a.steps).toBe(b.steps);
    expect(a.journals.length).toBe(240);
  });
});
