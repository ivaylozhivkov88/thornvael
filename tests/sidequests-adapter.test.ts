import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { type SteppedQuestDef } from '../src/sidequests';
import { SteppedQuestAdapter } from '../src/sidequests-adapter';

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

describe('SteppedQuestAdapter (Task 4)', () => {
  const files = ['side-quests.json', 'side-quests-2.json', 'side-quests-3.json', 'side-quests-4.json'];
  const act1Quests = files.flatMap((f) => loadJson<SteppedQuestDef[]>(f)).filter(isAct1Quest);

  it('drives all 13 Act 1 quests to completion via adapter dispatchers', () => {
    expect(act1Quests).toHaveLength(13);

    for (const q of act1Quests) {
      const adapter = new SteppedQuestAdapter([q]);
      const stepById = new Map(q.steps.map((s) => [s.id, s]));
      let guard = 0;

      while (!adapter.isCompleted(q.id) && guard < 20) {
        guard++;
        const curId = adapter.getState().quests[q.id].currentStepId!;
        const step = stepById.get(curId)!;
        const cnt = step.count ?? 1;

        switch (step.trigger.type) {
          case 'talk_npc':
            adapter.onTalkNpc(step.trigger.ref);
            break;
          case 'collect_item':
            adapter.onCollectItem(step.trigger.ref, cnt);
            break;
          case 'kill_count':
            adapter.onKillFamily(step.trigger.ref, cnt);
            break;
          case 'escort_safe':
            adapter.onLeaveSafeZone();
            adapter.onEscortSafe(step.trigger.ref);
            break;
          case 'dialogue_choice':
            adapter.onDialogueChoice(step.trigger.ref, 0);
            break;
        }
      }

      expect(adapter.isCompleted(q.id)).toBe(true);
      expect(adapter.getJournal(q.id).length).toBeGreaterThanOrEqual(3);
    }
  });
});

function quest(
  id: string,
  giver: string,
  steps: SteppedQuestDef['steps'],
  unlocks_after?: string,
): SteppedQuestDef {
  return { id, title: id.toUpperCase(), giver, unlocks_after, briefing: `Brief ${id}`, steps };
}

const talk = (ref: string, next: string | null): SteppedQuestDef['steps'][number] => ({
  id: `talk-${ref}-${next ?? 'end'}`,
  kind: 'talk',
  target: ref,
  trigger: { type: 'talk_npc', ref },
  journal: `Spoke with ${ref}`,
  next,
});

describe('SteppedQuestAdapter offer chain', () => {
  const giver = 'npc-garrick-captain';
  const locked = quest('sq-locked', giver, [talk(giver, null)], 'm02-whispers-in-the-fen');
  const open = quest('sq-open', giver, [talk(giver, null)], 'm01-blood-at-the-ford');

  it('offers a gated quest only after its prerequisite mission', () => {
    const cold = new SteppedQuestAdapter([locked, open], undefined, { isUnlocked: () => false });
    expect(cold.npcMark(giver)).toBeNull();

    const ready = new SteppedQuestAdapter([locked, open], undefined, { isUnlocked: () => true });
    expect(ready.npcMark(giver)).toBe('!');
    expect(ready.talk(giver)?.questId).toBe('sq-locked');
  });

  it('skips a blocked quest instead of hiding the open one behind it', () => {
    const adapter = new SteppedQuestAdapter([locked, open], undefined, {
      isUnlocked: (d) => !d.unlocks_after || d.unlocks_after === 'm01-blood-at-the-ford',
    });
    expect(adapter.talk(giver)?.questId).toBe('sq-open');
  });

  it('moves on to the next quest once the first is finished', () => {
    const first = quest('sq-first', giver, [talk(giver, null)]);
    const second = quest('sq-second', giver, [talk(giver, null)]);
    const adapter = new SteppedQuestAdapter([first, second]);
    adapter.talk(giver);
    expect(adapter.isCompleted('sq-first')).toBe(true);
    adapter.talk(giver);
    expect(adapter.isCompleted('sq-second')).toBe(true);
  });
});

describe('SteppedQuestAdapter Act I offers (B1-09)', () => {
  const files = ['side-quests.json', 'side-quests-2.json', 'side-quests-3.json', 'side-quests-4.json'];
  const act1 = files.flatMap((f) => loadJson<SteppedQuestDef[]>(f)).filter((q) => q.act === 1);
  const GARRICK = 'npc-garrick-captain';

  it('offers the giver quest once and does not re-offer it after completion', () => {
    const adapter = new SteppedQuestAdapter(act1);

    expect(adapter.npcMark(GARRICK)).toBe('!');
    expect(adapter.talk(GARRICK)?.questId).toBe('sq51-cellar-tally-books');
    expect(adapter.npcMark(GARRICK)).toBeNull();

    adapter.onKillFamily('briar-hound', 8);
    adapter.onCollectItem('Ring of the Scribe', 1);
    adapter.onTalkNpc(GARRICK);
    expect(adapter.isCompleted('sq51-cellar-tally-books')).toBe(true);

    expect(adapter.npcMark(GARRICK)).toBeNull();
    expect(adapter.talk(GARRICK)).toBeNull();
  });

  it('offers the other givers only their own untaken quest', () => {
    const adapter = new SteppedQuestAdapter(act1);
    expect(adapter.talk('field-willow-deserter')?.questId).toBe('sq50-peat-spade-salvage');
    expect(adapter.talk('npc-garrick-captain')?.questId).toBe('sq51-cellar-tally-books');
    expect(adapter.talk('field-greywood-sawyer')?.questId).toBe('sq53-crosscut-blades');
    expect(adapter.talk('field-surveyor-hal')?.questId).toBe('sq54-sleet-cairn-oil');
    expect(adapter.talk('npc-marta-alchemist')?.questId).toBe('sq56-green-slag-cullets');
    expect(adapter.talk('npc-hobb-smith')?.questId).toBe('sq57-turnip-ditch-relics');
    expect(adapter.talk('field-border-peddler')?.questId).toBe('sq59-two-pence-short');
    expect(adapter.talk('field-ravenwatch-runner')?.questId).toBe('sq60-iron-for-the-muster');
    expect(adapter.talk('npc-fenwick-ferryman')?.questId).toBe('sq61-see-them-past-the-stakes');
    expect(adapter.talk('field-cairn-pilgrim')?.questId).toBe('sq62-kiln-row-reliquary');
    expect(adapter.talk('field-fen-peatcutter')?.questId).toBe('sq63-peat-cut-hounds');
    expect(adapter.talk('field-ford-herbalist')?.questId).toBe('sq64-pilgrim-past-the-ford');
    expect(adapter.talk('field-foreman-durn')?.questId).toBe('sq65-tithe-vault-seals');
    // The four retired givers keep their place in town but offer nothing.
    for (const retired of ['field-ashbrook-watchman', 'field-bridge-tinker', 'field-alder-ferryman', 'field-ford-tollkeeper'])
      expect(adapter.talk(retired)?.questId, retired).toBeUndefined();
  });
});

describe('SteppedQuestAdapter guaranteed quest collects (Q2)', () => {
  const files = ['side-quests.json', 'side-quests-2.json', 'side-quests-3.json', 'side-quests-4.json'];
  const act1 = files.flatMap((f) => loadJson<SteppedQuestDef[]>(f)).filter(isAct1Quest);
  const itemNames = new Set(
    JSON.parse(readFileSync(resolve(__dirname, '..', 'public', 'data', 'items.json'), 'utf8')).items.map(
      (i: { name: string }) => i.name,
    ),
  );

  it('queues sq51 ring on the kill step and closes the fetch without any loot roll', () => {
    const q = act1.find((d) => d.id === 'sq51-cellar-tally-books')!;
    const adapter = new SteppedQuestAdapter([q]);
    adapter.onTalkNpc('npc-garrick-captain');
    expect(adapter.getPendingCollects()).toEqual([]);

    adapter.onKillFamily('briar-hound', 8);
    const pending = adapter.getPendingCollects();
    expect(pending).toEqual([
      { questId: 'sq51-cellar-tally-books', stepId: 'step-3', ref: 'Ring of the Scribe', count: 1 },
    ]);
    expect(itemNames.has('Ring of the Scribe')).toBe(true);

    const res = adapter.resolvePendingCollects();
    expect(res.grants).toEqual([{ ref: 'Ring of the Scribe', count: 1 }]);
    expect(adapter.getState().quests[q.id].currentStepId).toBe('step-4');
    expect(adapter.getPendingCollects()).toEqual([]);
  });

  it('queues sq56 ember charm on the kill step, not at the mercy of rollLoot', () => {
    const q = act1.find((d) => d.id === 'sq56-green-slag-cullets')!;
    const adapter = new SteppedQuestAdapter([q]);
    adapter.onTalkNpc('npc-marta-alchemist');
    adapter.onKillFamily('cinder-shaman', 3);

    expect(adapter.getPendingCollects()).toEqual([
      { questId: 'sq56-green-slag-cullets', stepId: 'step-3', ref: 'Ember Charm', count: 1 },
    ]);
    expect(itemNames.has('Ember Charm')).toBe(true);
    expect(adapter.resolvePendingCollects().grants).toEqual([{ ref: 'Ember Charm', count: 1 }]);
    expect(adapter.getState().quests[q.id].currentStepId).toBe('step-4');
  });

  it('clearing the family only closes the kill step, never the fetch without the item', () => {
    const q = act1.find((d) => d.id === 'sq51-cellar-tally-books')!;
    const adapter = new SteppedQuestAdapter([q]);
    adapter.onTalkNpc('npc-garrick-captain');
    adapter.onFamilyCleared('briar-hound');
    expect(adapter.getState().quests[q.id].currentStepId).toBe('step-3');
    expect(adapter.getPendingCollects()).toHaveLength(1);
  });

  it('never hands over the sq62 reliquary before the kiln row is cleared', () => {
    const q = act1.find((d) => d.id === 'sq62-kiln-row-reliquary')!;
    const adapter = new SteppedQuestAdapter([q]);
    adapter.onTalkNpc('field-cairn-pilgrim');

    // Accepting alone must not fill the pack: the hunt step stands first.
    expect(adapter.getState().quests[q.id].currentStepId).toBe('step-2');
    expect(adapter.getPendingCollects()).toEqual([]);
    expect(adapter.resolvePendingCollects().grants).toEqual([]);

    adapter.onKillFamily('cinderling', 6);
    expect(adapter.resolvePendingCollects().grants).toEqual([{ ref: 'Bone Ring', count: 2 }]);
    expect(adapter.getState().quests[q.id].currentStepId).toBe('step-4');
    expect(adapter.resolvePendingCollects().grants).toEqual([{ ref: 'Stone Charm', count: 1 }]);
    expect(adapter.getState().quests[q.id].currentStepId).toBe('step-5');
  });

  it('leaves a collect step with no hunt in front of it to the field pickup', () => {
    const pick = quest('sq-pure-collect', 'npc-x', [
      talk('npc-x', 'collect'),
      {
        id: 'collect',
        kind: 'fetch',
        target: 'Bone Ring',
        count: 2,
        trigger: { type: 'collect_item', ref: 'Bone Ring' },
        journal: 'Picked the rings up myself',
        next: null,
      },
    ]);
    const adapter = new SteppedQuestAdapter([pick]);
    adapter.onTalkNpc('npc-x');

    expect(adapter.getPendingCollects()).toEqual([]);
    expect(adapter.resolvePendingCollects().grants).toEqual([]);
    expect(adapter.isCompleted(pick.id)).toBe(false);

    adapter.onCollectItem('Bone Ring', 2);
    expect(adapter.isCompleted(pick.id)).toBe(true);
  });
});

describe('SteppedQuestAdapter fetch counting', () => {
  const giver = 'npc-marta-alchemist';
  const fetch = quest('sq-fetch-five', giver, [
    talk(giver, 'kill'),
    {
      id: 'kill',
      kind: 'kill',
      target: 'briar-hound',
      count: 2,
      trigger: { type: 'kill_count', ref: 'briar-hound' },
      journal: 'Cleared the hounds',
      next: 'collect',
    },
    {
      id: 'collect',
      kind: 'fetch',
      target: 'Weighted Tariff Strongbox',
      count: 5,
      trigger: { type: 'collect_item', ref: 'Weighted Tariff Strongbox' },
      journal: 'Recovered the strongbox',
      next: null,
      reward: { gold: 10 },
    },
  ]);

  it('counts one recovered item per kill instead of closing the step at once', () => {
    const adapter = new SteppedQuestAdapter([fetch]);
    adapter.onTalkNpc(giver);
    adapter.onKillFamily('briar-hound', 2);
    expect(adapter.getState().quests[fetch.id].currentStepId).toBe('collect');

    adapter.onKillFamily('briar-hound', 1);
    expect(adapter.getState().quests[fetch.id].stepCounts.collect).toBe(1);
    expect(adapter.isCompleted(fetch.id)).toBe(false);

    adapter.onKillFamily('briar-hound', 4);
    expect(adapter.isCompleted(fetch.id)).toBe(true);
  });

  it('only completes an escort step after the hero has left a safe area', () => {
    const escortQuest = {
      id: 'sq-escort-test',
      act: 1,
      town: 'town-thornwick',
      giver,
      title: 'Escort Test',
      briefing: 'Walk them home.',
      steps: [
        {
          id: 'talk',
          kind: 'talk' as const,
          target: giver,
          trigger: { type: 'talk_npc' as const, ref: giver },
          journal: 'Took the job',
          next: 'escort',
        },
        {
          id: 'escort',
          kind: 'escort' as const,
          target: 'field-border-peddler',
          trigger: {
            type: 'escort_safe' as const,
            ref: 'field-border-peddler',
            requires_step: 'talk',
          },
          journal: 'Brought them home',
          next: null,
          reward: { gold: 10 },
        },
      ],
    } as unknown as SteppedQuestDef;

    const adapter = new SteppedQuestAdapter([escortQuest]);
    adapter.onTalkNpc(giver);
    expect(adapter.getPendingEscortTargets()).toEqual(['field-border-peddler']);

    // Still in town: turning straight around must not count.
    expect(adapter.onEscortSafe('field-border-peddler')).toEqual([]);
    expect(adapter.isCompleted(escortQuest.id)).toBe(false);

    adapter.onLeaveSafeZone();
    adapter.onEscortSafe('field-border-peddler');
    expect(adapter.isCompleted(escortQuest.id)).toBe(true);
  });
});
