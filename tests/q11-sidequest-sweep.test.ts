import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  advanceQuestStep,
  createQuestRuntimeState,
  type QuestTriggerEvent,
  type SteppedQuestDef,
} from '../src/sidequests';

const CONTENT_DIR = resolve(__dirname, '..', 'public', 'data', 'content');
const FILES = ['side-quests.json', 'side-quests-2.json', 'side-quests-3.json', 'side-quests-4.json'];
const ALL: SteppedQuestDef[] = FILES.flatMap((f) =>
  JSON.parse(readFileSync(resolve(CONTENT_DIR, f), 'utf8')) as SteppedQuestDef[],
);

/**
 * Q11 slice 2: drive every stepped side quest through the runtime state machine by
 * feeding each step its matching trigger event, in order. This proves accept→steps→
 * completion→rewards wiring per quest id (the manual in-game pass remains for feel).
 */
describe('Q11 sweep: every stepped side quest completes through its own triggers', () => {
  it(`inventory holds (files=${FILES.length})`, () => {
    expect(ALL.length).toBe(103);
    expect(new Set(ALL.map((q) => q.id)).size).toBe(103);
  });

  it('declarative quests (no steps[]) are well-formed and start completed in the stepped runtime', () => {
    const declarative = ALL.filter((q) => !Array.isArray((q as { steps?: unknown }).steps));
    const stepped = ALL.filter((q) => Array.isArray(q.steps));
    expect(stepped.length + declarative.length).toBe(ALL.length);
    expect(stepped.length).toBeGreaterThan(0);
    for (const def of declarative) {
      const raw = def as unknown as { reward?: { gold?: unknown }; objective?: unknown; objectives?: unknown };
      expect(typeof raw.reward?.gold, def.id).toBe('number');
      expect(raw.objective !== undefined || raw.objectives !== undefined, def.id).toBe(true);
      const state = createQuestRuntimeState([def]);
      expect(state.quests[def.id].completed, def.id).toBe(true);
    }
  });

  it('each stepped quest advances step-by-step to completion and pays its taken-path gold', () => {
    const failures: string[] = [];
    for (const def of ALL.filter((q) => Array.isArray(q.steps))) {
      // Choice-bearing quests are swept down both branches (branch rewards differ).
      const hasChoice = def.steps.some((s) => s.trigger.type === 'dialogue_choice');
      for (const choiceIndex of hasChoice ? [0, 1] : [0]) {
        const state = createQuestRuntimeState([def]);
        const prog = state.quests[def.id];
        const tag = `${def.id}[choice=${choiceIndex}]`;
        let expectedGold = 0;
        let guard = 0;
        while (!prog.completed && guard++ < 64) {
          const step = def.steps.find((s) => s.id === prog.currentStepId);
          if (!step) {
            failures.push(`${tag}: missing step def ${prog.currentStepId}`);
            break;
          }
          const ev: QuestTriggerEvent = {
            type: step.trigger.type,
            ref: step.trigger.ref,
            count: step.count ?? 1,
            choiceIndex,
          };
          // Kill steps also bank family kills the way the live adapter does.
          if (step.trigger.type === 'kill_count') {
            state.killTotals[step.trigger.ref] = (state.killTotals[step.trigger.ref] ?? 0) + (step.count ?? 1);
          }
          const res = advanceQuestStep(state, def.id, ev);
          if (!res.advanced) {
            failures.push(`${tag}: step ${step.id} (${step.trigger.type}/${step.trigger.ref}) did not advance`);
            break;
          }
          expectedGold += res.grantedReward?.gold ?? 0;
        }
        if (!prog.completed) {
          failures.push(`${tag}: did not complete within guard`);
          continue;
        }
        if (state.totalGold !== expectedGold) {
          failures.push(`${tag}: gold ${state.totalGold} != granted rewards sum ${expectedGold}`);
        }
      }
    }
    expect(failures).toEqual([]);
  });
});
