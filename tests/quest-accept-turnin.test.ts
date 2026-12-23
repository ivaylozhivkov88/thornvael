import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { AdvanceStepResult, SteppedQuestDef } from '../src/sidequests';
import { SteppedQuestAdapter } from '../src/sidequests-adapter';

const CONTENT_DIR = resolve(__dirname, '..', 'public', 'data', 'content');
const ALL = ['side-quests.json', 'side-quests-2.json', 'side-quests-3.json', 'side-quests-4.json'].flatMap(
  (f) => JSON.parse(readFileSync(resolve(CONTENT_DIR, f), 'utf8')) as SteppedQuestDef[],
);

const VANE = 'field-willow-deserter';
const MERRIN = 'field-border-peddler';
const TALIA = 'field-ravenwatch-runner';
const HOBB = 'npc-hobb-smith';
const ALDOUS = 'field-cairn-pilgrim';
const DURN = 'field-foreman-durn';
const NAMES: Record<string, string> = {
  [VANE]: 'Corporal Vane',
  [MERRIN]: 'Peddler Merrin',
  [ALDOUS]: 'Brother Aldous',
};
const names = (id: string): string => NAMES[id] ?? id;

describe('quest accept / turn-in dialog views (previewTalk)', () => {
  it('offers a quest without taking it and keeps the offer after a decline', () => {
    const a = new SteppedQuestAdapter(ALL);
    const before = JSON.stringify(a.save());
    const view = a.previewTalk(VANE)!;
    expect(view.kind).toBe('offer');
    expect(view.offer).toBe(true);
    expect(view.questId).toBe('sq50-peat-spade-salvage');
    expect(view.title).toBe('Silt and Sorrow');
    expect(view.text).toMatch(/Corporal Vane will guide/);
    expect(view.final).toBe(false);
    expect(view.rewards).toEqual([]);
    // Preview is read-only: the quest is not taken, the giver still offers it, no event fired.
    expect(a.isTaken('sq50-peat-spade-salvage')).toBe(false);
    expect(a.npcMark(VANE)).toBe('!');
    expect(JSON.stringify(a.save())).toBe(before);
    a.declineOffer(view.questId, VANE);
    expect(a.isTaken('sq50-peat-spade-salvage')).toBe(false);
    expect(a.previewTalk(VANE)?.kind).toBe('offer');
  });

  it('accepts on click, previews the escort objective, then completes and pays once', () => {
    const a = new SteppedQuestAdapter(ALL);
    const advances: AdvanceStepResult[] = [];
    a.setOnAdvance((res) => advances.push(...res));
    const offer = a.previewTalk(VANE)!;
    const accepted = a.acceptOffer(offer.questId, VANE)!;
    expect(accepted.advanced).toBe(true);
    expect(a.isTaken('sq50-peat-spade-salvage')).toBe(true);
    expect(a.npcMark(VANE)).toBeNull();
    expect(advances).toHaveLength(1);

    const progress = a.previewTalk(VANE, names)!;
    expect(progress.kind).toBe('progress');
    expect(progress.text.toLowerCase()).toContain('escort');
    expect(progress.text.toLowerCase()).toContain('corporal vane');

    a.onLeaveSafeZone();
    a.onEscortSafe(VANE);
    expect(a.npcMark(VANE)).toBe('?');
    const turn = a.previewTalk(VANE)!;
    expect(turn.kind).toBe('turnin');
    expect(turn.final).toBe(true);
    expect(turn.rewards[0]).toMatchObject({ gold: 90, xp: 265, item: 'uniq-alder-flatbow' });
    // Preview never pays; only the Complete click advances and grants.
    const beforeComplete = advances.length;
    expect(a.isCompleted('sq50-peat-spade-salvage')).toBe(false);
    const done = a.completeTalk(turn.questId, VANE);
    expect(done).toHaveLength(1);
    expect(advances.length).toBe(beforeComplete + 1);
    expect(done[0].completedQuest).toBe(true);
    expect(done[0].grantedReward).toMatchObject({ gold: 90, xp: 265, item: 'uniq-alder-flatbow' });
    expect(a.isCompleted('sq50-peat-spade-salvage')).toBe(true);
    expect(a.npcMark(VANE)).toBeNull();
    // A second Complete click can never pay the reward twice.
    expect(a.completeTalk(turn.questId, VANE)).toEqual([]);
    expect(advances.filter((r) => r.completedQuest)).toHaveLength(1);
  });

  it('shows the choice, then a turn-in preview, and opens the next quest in the chain', () => {
    const a = new SteppedQuestAdapter(ALL, undefined, { isUnlocked: () => false });
    expect(a.npcMark(TALIA)).toBeNull();
    const offer = a.previewTalk(MERRIN)!;
    expect(offer.questId).toBe('sq59-two-pence-short');
    a.acceptOffer(offer.questId, MERRIN);
    for (let i = 0; i < 6; i++) a.onFoeKilled('briar-hound');
    expect(a.npcMark(MERRIN)).toBe('?');
    const choice = a.previewTalk(MERRIN)!;
    expect(choice.kind).toBe('choice');
    expect(choice.options).toHaveLength(3);
    expect(a.takenQuests()[0].completed).toBe(false);

    const chosen = a.chooseStep(choice.questId, MERRIN, 0)!;
    expect(chosen.advanced).toBe(true);
    // The trailing talk step to the same NPC is a Complete click, not an auto-complete.
    expect(a.isCompleted('sq59-two-pence-short')).toBe(false);
    const turn = a.previewTalk(MERRIN)!;
    expect(turn.kind).toBe('turnin');
    expect(turn.final).toBe(true);
    expect(turn.rewards[0]).toMatchObject({ gold: 120, xp: 180, flag: 'flag_toll_restored' });
    expect(a.completeTalk(turn.questId, MERRIN)[0].completedQuest).toBe(true);
    expect(a.getState().flags.flag_toll_restored).toBe(true);

    // Follow-up chain: completing Two Pence Short unlocks Iron for the Muster at Talia.
    expect(a.npcMark(TALIA)).toBe('!');
    const next = a.previewTalk(TALIA)!;
    expect(next.kind).toBe('offer');
    expect(next.questId).toBe('sq60-iron-for-the-muster');
  });

  it('hands Master Hobb straight to the price choice instead of an empty second talk', () => {
    const a = new SteppedQuestAdapter(ALL, undefined, { isUnlocked: () => false });
    a.talk(MERRIN);
    for (let i = 0; i < 6; i++) a.onFoeKilled('briar-hound');
    a.choose('sq59-two-pence-short', MERRIN, 0);
    expect(a.isCompleted('sq59-two-pence-short')).toBe(true);

    const offer = a.previewTalk(TALIA)!;
    expect(offer.questId).toBe('sq60-iron-for-the-muster');
    a.acceptOffer(offer.questId, TALIA);

    const hobbs = a.previewTalk(HOBB)!;
    expect(hobbs.kind).toBe('turnin');
    expect(hobbs.final).toBe(false);
    // Still waiting on the same talk until Complete is clicked.
    expect(a.previewTalk(HOBB)!.kind).toBe('turnin');
    const stepped = a.completeTalk('sq60-iron-for-the-muster', HOBB);
    expect(stepped[0].completedQuest).toBe(false);
    const choice = a.previewTalk(HOBB)!;
    expect(choice.kind).toBe('choice');
    expect(choice.options).toEqual([
      'Pay Hobb his ninety gold',
      "Break open the bailiff's audit store",
      'Promise Hobb first pick of the next salvage',
    ]);
    expect(a.chooseStep('sq60-iron-for-the-muster', HOBB, 2)?.advanced).toBe(true);
    expect(a.previewTalk(HOBB)).toBeNull();

    const back = a.previewTalk(TALIA)!;
    expect(back.kind).toBe('turnin');
    expect(back.final).toBe(true);
    expect(back.rewards[0]).toMatchObject({ gold: 80, xp: 200, flag: 'flag_hobb_favour' });
    const done = a.completeTalk('sq60-iron-for-the-muster', TALIA);
    expect(done[0].completedQuest).toBe(true);
    expect(a.getState().flags.flag_hobb_favour).toBe(true);
  });

  it('opens the choice immediately after accepting a quest that starts with one (sq65)', () => {
    const a = new SteppedQuestAdapter(ALL);
    const offer = a.previewTalk(DURN)!;
    expect(offer.kind).toBe('offer');
    expect(offer.questId).toBe('sq65-tithe-vault-seals');
    a.acceptOffer(offer.questId, DURN);
    expect(a.npcMark(DURN)).toBe('?');
    const choice = a.previewTalk(DURN)!;
    expect(choice.kind).toBe('choice');
    expect(choice.options).toEqual([
      'Break the seals and feed the farmsteads',
      "Seal the vault for the bailiff's audit",
    ]);
  });

  it('walks Brother Aldous through sq62: accept, hunt, relics and a flagged turn-in', () => {
    const a = new SteppedQuestAdapter(ALL);
    const offer = a.previewTalk(ALDOUS)!;
    expect(offer.kind).toBe('offer');
    expect(offer.questId).toBe('sq62-kiln-row-reliquary');
    a.acceptOffer(offer.questId, ALDOUS);
    const hunt = a.previewTalk(ALDOUS)!;
    expect(hunt.kind).toBe('progress');
    expect(hunt.text).toContain('Cinderling (0/6)');

    a.onKillFamily('cinderling', 6);
    expect(a.getState().quests['sq62-kiln-row-reliquary'].currentStepId).toBe('step-3');
    expect(a.resolvePendingCollects().grants).toEqual([{ ref: 'Bone Ring', count: 2 }]);
    expect(a.getState().quests['sq62-kiln-row-reliquary'].currentStepId).toBe('step-4');
    expect(a.resolvePendingCollects().grants).toEqual([{ ref: 'Stone Charm', count: 1 }]);
    expect(a.getState().quests['sq62-kiln-row-reliquary'].currentStepId).toBe('step-5');

    expect(a.npcMark(ALDOUS)).toBe('?');
    const turn = a.previewTalk(ALDOUS)!;
    expect(turn.kind).toBe('turnin');
    expect(turn.final).toBe(true);
    expect(turn.rewards[0]).toMatchObject({
      gold: 65,
      xp: 100,
      item: 'uniq-briar-stalker-hood',
      flag: 'flag_kiln_reliquary',
    });
    const done = a.completeTalk(turn.questId, ALDOUS);
    expect(done[0].completedQuest).toBe(true);
    expect(a.getState().flags.flag_kiln_reliquary).toBe(true);
    expect(a.isCompleted('sq62-kiln-row-reliquary')).toBe(true);
    expect(a.npcMark(ALDOUS)).toBeNull();
  });

  it('re-arms a failed escort from the giver preview without touching state until asked', () => {
    const a = new SteppedQuestAdapter(ALL);
    a.talk(VANE);
    a.onLeaveSafeZone();
    expect(a.resetEscortStep('sq50-peat-spade-salvage')).toBe(true);
    const fallback = a.previewTalk(VANE)!;
    expect(fallback.kind).toBe('escort_reset');
    expect(fallback.text).toMatch(/fell behind/);
    // Preview alone must not re-arm the escort.
    expect(a.isEscortReset('sq50-peat-spade-salvage')).toBe(true);
    expect(a.rearmEscort('sq50-peat-spade-salvage')).toBe(true);
    expect(a.isEscortReset('sq50-peat-spade-salvage')).toBe(false);
    const progress = a.previewTalk(VANE, names)!;
    expect(progress.kind).toBe('progress');
    expect(progress.text.toLowerCase()).toContain('escort');
    expect(progress.text.toLowerCase()).toContain('corporal vane');
  });
});
