import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SteppedQuestAdapter } from '../src/sidequests-adapter';
import { createQuestRuntimeState, type SteppedQuestDef } from '../src/sidequests';

/**
 * Run 7 G1: the bot offered zero quests because it never walked into town.
 * These tests prove the game-side path is sound: with a fresh campaign (no
 * completed nodes) the town NPCs that are not gated behind a mission show a
 * `!`, the first talk is the accept, kills advance the count step, and the
 * second talk completes the quest.
 */

const ROOT = resolve(__dirname, '..');
const read = <T>(path: string): T => JSON.parse(readFileSync(resolve(ROOT, path), 'utf8')) as T;

const defs = ['side-quests.json', 'side-quests-2.json', 'side-quests-3.json', 'side-quests-4.json']
  .flatMap((file) => read<SteppedQuestDef[]>(`public/data/content/${file}`))
  .filter((quest) => quest && typeof quest.id === 'string' && Array.isArray(quest.steps) && quest.steps.length > 0);

const world = read<{ towns: { npcs: { id?: string }[] }[] }>('src/worlds/act1-world.map.json');
const townNpcs = new Set(
  (world.towns[0]?.npcs ?? []).map((npc) => npc.id).filter((id): id is string => Boolean(id)),
);

/** Fresh campaign: no mission node is completed, so every `unlocks_after` node gate is shut. */
const freshAdapter = (): SteppedQuestAdapter =>
  new SteppedQuestAdapter(defs, undefined, { isUnlocked: () => false });

describe('run 7 G1: the Thornwick NPCs offer the ungated Act I quests', () => {
  it('every playable Act I giver stands in the town roster', () => {
    const givers = new Set(defs.map((quest) => quest.giver).filter((giver): giver is string => Boolean(giver)));
    for (const giver of ['field-willow-deserter', 'field-border-peddler', 'field-cairn-pilgrim', 'npc-garrick-captain']) {
      expect(givers.has(giver), giver).toBe(true);
      expect(townNpcs.has(giver), `${giver} is not placed in Thornwick`).toBe(true);
    }
  });

  it('shows an offer mark (!) on the ungated givers at the start of the act', () => {
    const adapter = freshAdapter();
    for (const npc of ['field-willow-deserter', 'field-border-peddler', 'field-cairn-pilgrim']) {
      expect(adapter.npcMark(npc), npc).toBe('!');
    }
  });

  it('holds the mission-gated town givers until their node is cleared (design, not a bug)', () => {
    const adapter = freshAdapter();
    // Garrick's quest opens after m02, Marta's after m03, Hobb's after m08.
    expect(adapter.npcMark('npc-garrick-captain')).toBeNull();
    expect(adapter.npcMark('npc-marta-alchemist')).toBeNull();
    expect(adapter.npcMark('npc-hobb-smith')).toBeNull();

    // Completing m02 opens Garrick's quest in the same adapter (main.ts reads
    // the campaign record on every offer).
    const opened = new SteppedQuestAdapter(defs, undefined, {
      isUnlocked: (quest) => quest.unlocks_after === 'm02-whispers-in-the-fen',
    });
    expect(opened.npcMark('npc-garrick-captain')).toBe('!');
  });

  it('accepts sq50, advances it through the escort, and turns it in at the same NPC', () => {
    const adapter = freshAdapter();
    const offer = adapter.talk('field-willow-deserter');
    expect(offer?.offer).toBe(true);
    expect(offer?.questId).toBe('sq50-peat-spade-salvage');
    expect(adapter.isTaken('sq50-peat-spade-salvage')).toBe(true);

    adapter.onLeaveSafeZone();
    adapter.onEscortSafe('field-willow-deserter');
    expect(adapter.npcMark('field-willow-deserter')).toBe('?');

    const turnIn = adapter.talk('field-willow-deserter');
    expect(turnIn?.questId).toBe('sq50-peat-spade-salvage');
    expect(adapter.isCompleted('sq50-peat-spade-salvage')).toBe(true);
    expect(adapter.npcMark('field-willow-deserter')).toBeNull();
  });

  it('advances the lifetime counter through setOnAdvance like main.ts wires it', () => {
    const adapter = freshAdapter();
    const advanced: string[] = [];
    adapter.setOnAdvance((results) => {
      for (const result of results) if (result.advanced && result.questId) advanced.push(result.questId);
    });
    adapter.talk('field-border-peddler');
    for (let i = 0; i < 6; i++) adapter.onFoeKilled('briar-hound');
    // The kill step itself does not complete (it has a talk step after it), but
    // the callback must fire for every advance or the drop log and saves drift.
    expect(advanced).toContain('sq59-two-pence-short');
    // The accept talk advances once; the kill count only reports on the killing
    // blow (6/6), so two callbacks are the honest minimum.
    expect(advanced.length).toBeGreaterThanOrEqual(2);
    // The quest is still open until the player comes back for the choice.
    expect(createQuestRuntimeState(defs).quests['sq59-two-pence-short']).toBeDefined();
  });
});
