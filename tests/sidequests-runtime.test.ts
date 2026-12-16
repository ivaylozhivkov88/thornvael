import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  SIDEQUEST_BONUS_CAP,
  advanceQuestStep,
  createQuestRuntimeState,
  deserializeQuestSave,
  getQuestJournalText,
  migrateQuestSave,
  serializeQuestSave,
  sideQuestBonusGold,
  type SteppedQuestDef,
  type SteppedQuestSaveV1,
} from '../src/sidequests';

const CONTENT_DIR = resolve(__dirname, '..', 'public', 'data', 'content');

function loadJson<T>(name: string): T {
  return JSON.parse(readFileSync(resolve(CONTENT_DIR, name), 'utf8')) as T;
}

function isAct1Quest(q: SteppedQuestDef): boolean {
  return (
    q.act === 1 ||
    q.town === 'town-thornwick' ||
    Boolean(q.unlocks_after && /^m(0[1-9]|10|11)\b/.test(q.unlocks_after)) ||
    /^sq-m(0[1-9]|10|11)\b/.test(q.id)
  );
}

const questFiles = ['side-quests.json', 'side-quests-2.json', 'side-quests-3.json', 'side-quests-4.json'];
const allQuests = questFiles.flatMap((f) => loadJson<SteppedQuestDef[]>(f));
const act1Quests = allQuests.filter(isAct1Quest);

describe('side quest win bonus is capped', () => {
  it('pays the percent at low gold and never more than the cap at high gold', () => {
    expect(SIDEQUEST_BONUS_CAP).toBe(250);
    expect(sideQuestBonusGold(0, 20)).toBe(0);
    expect(sideQuestBonusGold(500, 10)).toBe(50);
    expect(sideQuestBonusGold(100000, 22)).toBe(250);
    // Three finished quests can add at most 3 caps per mission — no exponential carryover growth.
    expect(3 * sideQuestBonusGold(1000000, 22)).toBeLessThanOrEqual(750);
    expect(sideQuestBonusGold(-100, 20)).toBe(0);
    expect(sideQuestBonusGold(1000, 0)).toBe(0);
  });
});

describe('Stepped Side-Quest Runtime (Act 1)', () => {
  it('loads all 13 Act 1 stepped quests', () => {
    expect(act1Quests).toHaveLength(13);
    for (const q of act1Quests) {
      expect(Array.isArray(q.steps)).toBe(true);
      expect(q.steps.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('simulates every Act 1 quest start-to-finish headlessly and grants rewards strictly once', () => {
    for (const q of act1Quests) {
      // Test branch 0 (and branch 1 if any choice step exists)
      const hasChoice = q.steps.some((s) => Array.isArray(s.next));
      const branches = hasChoice ? [0, 1] : [0];

      for (const choiceIdx of branches) {
        const state = createQuestRuntimeState([q]);
        const stepById = new Map(q.steps.map((s) => [s.id, s]));
        let guard = 0;

        while (!state.quests[q.id].completed && guard < 20) {
          guard++;
          const curId = state.quests[q.id].currentStepId;
          expect(curId).not.toBeNull();
          const step = stepById.get(curId!)!;
          expect(step).toBeDefined();

          // Wrong trigger ref must not advance
          const wrongRes = advanceQuestStep(state, q.id, {
            type: step.trigger.type,
            ref: '__wrong_ref__',
          });
          expect(wrongRes.advanced).toBe(false);

          // If count > 1, partial progress should not complete the step yet
          const reqCount = step.count ?? 1;
          if (reqCount > 1) {
            const partial = advanceQuestStep(state, q.id, {
              type: step.trigger.type,
              ref: step.trigger.ref,
              count: 1,
            });
            expect(partial.advanced).toBe(false);
            const remaining = reqCount - 1;
            const res = advanceQuestStep(state, q.id, {
              type: step.trigger.type,
              ref: step.trigger.ref,
              count: remaining,
              choiceIndex: choiceIdx,
            });
            expect(res.advanced).toBe(true);
          } else {
            const res = advanceQuestStep(state, q.id, {
              type: step.trigger.type,
              ref: step.trigger.ref,
              choiceIndex: choiceIdx,
            });
            expect(res.advanced).toBe(true);
          }

          if (step.trigger.sets_flag) {
            expect(state.flags[step.trigger.sets_flag]).toBe(true);
          }
          if (step.reward?.flag) {
            expect(state.flags[step.reward.flag]).toBe(true);
          }
        }

        expect(state.quests[q.id].completed).toBe(true);
        expect(state.quests[q.id].currentStepId).toBeNull();

        const journal = getQuestJournalText(state, q.id);
        expect(journal.length).toBeGreaterThanOrEqual(3);

        // Re-triggering after completion must not double-grant rewards
        const goldBefore = state.totalGold;
        const xpBefore = state.totalXp;
        const itemsBefore = state.items.length;
        const lastStep = q.steps[q.steps.length - 1];
        const replay = advanceQuestStep(state, q.id, {
          type: lastStep.trigger.type,
          ref: lastStep.trigger.ref,
        });
        expect(replay.advanced).toBe(false);
        expect(replay.grantedReward).toBeNull();
        expect(state.totalGold).toBe(goldBefore);
        expect(state.totalXp).toBe(xpBefore);
        expect(state.items.length).toBe(itemsBefore);
      }
    }
  });

  it('supports mid-quest serializeQuestSave / deserializeQuestSave without losing or duplicating progress', () => {
    const q = act1Quests.find((item) => item.id === 'sq63-peat-cut-hounds')!;
    expect(q).toBeDefined();

    const state1 = createQuestRuntimeState(act1Quests);
    // Advance step-1 (talk_npc)
    const r1 = advanceQuestStep(state1, q.id, { type: 'talk_npc', ref: 'field-fen-peatcutter' });
    expect(r1.advanced).toBe(true);
    // Partial progress on step-2 (kill_count 5 of 6)
    const r2a = advanceQuestStep(state1, q.id, { type: 'kill_count', ref: 'briar-hound', count: 5 });
    expect(r2a.advanced).toBe(false);

    const saved = serializeQuestSave(state1);
    expect(saved.version).toBe(2);
    expect(saved.quests[q.id].currentStepId).toBe('step-2');
    expect(saved.quests[q.id].stepCounts['step-2']).toBe(5);

    const jsonRoundtrip = JSON.parse(JSON.stringify(saved));
    const state2 = deserializeQuestSave(jsonRoundtrip, act1Quests);
    expect(state2.quests[q.id].currentStepId).toBe('step-2');
    expect(state2.quests[q.id].stepCounts['step-2']).toBe(5);
    expect(getQuestJournalText(state2, q.id)).toHaveLength(2);

    // Remaining 1 kill completes step-2
    const r2b = advanceQuestStep(state2, q.id, { type: 'kill_count', ref: 'briar-hound', count: 1 });
    expect(r2b.advanced).toBe(true);
    expect(state2.quests[q.id].currentStepId).toBe('step-3');

    // Step-3 is the report-to-giver talk that pays the reward.
    const r3 = advanceQuestStep(state2, q.id, {
      type: 'talk_npc',
      ref: 'field-fen-peatcutter',
    });
    expect(r3.advanced).toBe(true);
    expect(r3.completedQuest).toBe(true);
    expect(r3.grantedReward?.gold).toBe(q.steps[2].reward?.gold);
    expect(state2.quests[q.id].claimedRewards).toEqual(['step-3']);
  });

  it('migrates legacy v1 quest saves to v2', () => {
    const firstId = act1Quests[0].id;
    const secondId = act1Quests[1].id;
    const v1: SteppedQuestSaveV1 = {
      version: 1,
      activeSteps: {
        [firstId]: 'step-3',
      },
      completedQuests: [secondId],
      flags: { 'thornwick-trusted': true },
    };

    const migrated = migrateQuestSave(v1);
    expect(migrated.version).toBe(2);
    expect(migrated.quests[firstId].currentStepId).toBe('step-3');
    expect(migrated.quests[firstId].completed).toBe(false);
    expect(migrated.quests[secondId].completed).toBe(true);
    expect(migrated.quests[secondId].currentStepId).toBeNull();
    expect(migrated.flags['thornwick-trusted']).toBe(true);

    const restored = deserializeQuestSave(v1, act1Quests);
    expect(restored.quests[firstId].currentStepId).toBe('step-3');
    expect(restored.quests[secondId].completed).toBe(true);
  });
});
