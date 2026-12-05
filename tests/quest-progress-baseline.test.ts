import { describe, expect, it } from 'vitest';
import type { SteppedQuestDef } from '../src/sidequests';
import { SteppedQuestAdapter } from '../src/sidequests-adapter';

/**
 * Run 6, D2: kill progress must count only kills earned after the quest was
 * accepted. The bot used lifetime family totals, so a quest taken after a pack
 * was already farmed read as "ready" while the game counted nothing.
 */
const GIVER = 'npc-test-giver';

const killQuest: SteppedQuestDef = {
  id: 'sq-baseline',
  title: 'Baseline Test',
  giver: GIVER,
  briefing: 'Thin the hounds.',
  steps: [
    {
      id: 'accept',
      kind: 'talk',
      target: GIVER,
      trigger: { type: 'talk_npc', ref: GIVER },
      journal: 'Took the job',
      next: 'kill',
    },
    {
      id: 'kill',
      kind: 'kill',
      target: 'briar-hound',
      count: 3,
      trigger: { type: 'kill_count', ref: 'briar-hound' },
      journal: 'Thinned the hounds',
      next: 'report',
    },
    {
      id: 'report',
      kind: 'talk',
      target: GIVER,
      trigger: { type: 'talk_npc', ref: GIVER },
      journal: 'Reported back',
      next: null,
      reward: { gold: 25 },
    },
  ],
};

describe('quest kill progress baseline (run 6 D2)', () => {
  it('counts no kills that happened before the quest was accepted', () => {
    const adapter = new SteppedQuestAdapter([killQuest]);
    // The hero farms hounds first, then accepts the job.
    adapter.onKillFamily('briar-hound', 7);
    adapter.talk(GIVER);

    const prog = adapter.getState().quests[killQuest.id];
    expect(prog.currentStepId).toBe('kill');
    expect(prog.stepCounts.kill ?? 0).toBe(0);
    expect(adapter.isCompleted(killQuest.id)).toBe(false);
  });

  it('completes the requirement with kills earned after acceptance only', () => {
    const adapter = new SteppedQuestAdapter([killQuest]);
    adapter.onKillFamily('briar-hound', 5);
    adapter.talk(GIVER);

    adapter.onKillFamily('briar-hound', 2);
    expect(adapter.getState().quests[killQuest.id].currentStepId).toBe('kill');
    expect(adapter.isCompleted(killQuest.id)).toBe(false);

    adapter.onKillFamily('briar-hound', 1);
    expect(adapter.getState().quests[killQuest.id].currentStepId).toBe('report');
    expect(adapter.talk(GIVER)?.rewards.map((r) => r.gold)).toEqual([25]);
    expect(adapter.isCompleted(killQuest.id)).toBe(true);
  });

  it('keeps the baseline across save and load', () => {
    const adapter = new SteppedQuestAdapter([killQuest]);
    adapter.onKillFamily('briar-hound', 4);
    adapter.talk(GIVER);
    const save = JSON.parse(JSON.stringify(adapter.save())) as unknown;

    const resumed = new SteppedQuestAdapter([killQuest], save);
    expect(resumed.getState().quests[killQuest.id].stepCounts.kill ?? 0).toBe(0);

    resumed.onKillFamily('briar-hound', 3);
    expect(resumed.getState().quests[killQuest.id].currentStepId).toBe('report');
    expect(resumed.talk(GIVER)?.questId).toBe(killQuest.id);
    expect(resumed.isCompleted(killQuest.id)).toBe(true);
  });

  it('turns in an old save whose requirement was already satisfied', () => {
    // Saves written before the baseline existed only carried `stepCounts`.
    const oldSave = {
      version: 2,
      quests: {
        [killQuest.id]: {
          questId: killQuest.id,
          currentStepId: 'kill',
          completedStepIds: ['accept'],
          stepCounts: { kill: 3 },
          completed: false,
          claimedRewards: [],
        },
      },
      flags: {},
      totalGold: 0,
      totalXp: 0,
      items: [],
    };

    const adapter = new SteppedQuestAdapter([killQuest], oldSave);
    const out = adapter.talk(GIVER);
    expect(out?.questId).toBe(killQuest.id);
    expect(adapter.isCompleted(killQuest.id)).toBe(true);
    expect(adapter.getState().quests[killQuest.id].completedStepIds).toEqual(
      expect.arrayContaining(['accept', 'kill', 'report']),
    );
  });
});
