import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { generateMap } from '../src/map';
import type { SteppedQuestDef } from '../src/sidequests';
import { SteppedQuestAdapter } from '../src/sidequests-adapter';
import { Sim } from '../src/sim/sim';

const files = ['side-quests.json', 'side-quests-2.json', 'side-quests-3.json', 'side-quests-4.json'];
const all = files.flatMap(
  (f) =>
    JSON.parse(
      readFileSync(resolve(__dirname, '..', 'public', 'data', 'content', f), 'utf8'),
    ) as SteppedQuestDef[],
);
const defs = all.filter((q) => q.act === 1 && q.steps?.length);
const GARRICK = 'npc-garrick-captain';
const SAWYER = 'field-greywood-sawyer';

describe('quests are taken and turned in by talking', () => {
  it('nothing is taken before a conversation, even if foes die', () => {
    const a = new SteppedQuestAdapter(all); // the game passes the whole file
    expect(a.takenQuests()).toEqual([]);
    expect(a.npcMark(GARRICK)).toBe('!');
    expect(a.onFoeKilled('briar-hound')).toEqual([]);
    expect(a.onFamilyCleared('briar-hound')).toEqual([]);
  });

  it('take, hunt, recover and get paid once', () => {
    const a = new SteppedQuestAdapter(defs);
    const taken = a.talk(GARRICK)!;
    expect(taken.questId).toBe('sq51-cellar-tally-books');
    expect(taken.rewards).toEqual([]);
    expect(a.takenQuests()).toHaveLength(1);
    expect(a.npcMark(GARRICK)).toBeNull();
    a.onKillFamily('briar-hound', 8);
    a.onCollectItem('Ring of the Scribe', 1);
    expect(a.npcMark(GARRICK)).toBe('?');
    const done = a.talk(GARRICK)!;
    const terminal = defs
      .find((q) => q.id === 'sq51-cellar-tally-books')!
      .steps.find((s) => s.id === 'step-4')!;
    expect(done.rewards).toEqual([
      expect.objectContaining({ gold: terminal.reward?.gold, xp: terminal.reward?.xp }),
    ]);
    expect(a.takenQuests()[0].completed).toBe(true);
    expect(a.talk(GARRICK)).toBeNull(); // no further quest is chained on Garrick
  });

  it('offers a visible choice and pays the picked branch', () => {
    const a = new SteppedQuestAdapter(defs);
    a.talk(SAWYER);
    a.onKillFamily('thorn-boar', 8);
    const ask = a.talk(SAWYER)!;
    expect(ask.questId).toBe('sq53-crosscut-blades');
    expect(ask.options).toHaveLength(2);
    const done = a.choose(ask.questId, SAWYER, 1)!;
    expect(done.rewards.length).toBeGreaterThan(0);
    expect(a.takenQuests()[0].completed).toBe(true);
  });

  it('a quest taken after its foes died does not get stuck', () => {
    const a = new SteppedQuestAdapter(defs);
    a.talk('field-fen-peatcutter');
    a.onFamilyCleared('briar-hound');
    expect(a.npcMark('field-fen-peatcutter')).toBe('?');
    expect(a.talk('field-fen-peatcutter')!.rewards.length).toBeGreaterThan(0);
  });

  it('the first act world holds each giver and enough foes for every quest', () => {
    const world = JSON.parse(readFileSync(resolve(__dirname, '..', 'src', 'worlds', 'act1-world.map.json'), 'utf8'));
    const text = JSON.stringify(world);
    for (const q of defs) {
      expect(text).toContain(`"${q.giver}"`);
      for (const s of q.steps) {
        if (s.trigger.type !== 'kill_count') continue;
        const found = text.split(`"${s.trigger.ref}"`).length - 1;
        expect(found, q.id).toBeGreaterThan(s.count ?? 1);
      }
    }
  });
});

describe('quest reward command', () => {
  it('pays gold deterministically and survives snapshot/restore', () => {
    const mk = (): Sim => new Sim(generateMap(7), 5, [0, 0]);
    const a = mk();
    const b = mk();
    const before = a.cb.gold[0];
    for (const s of [a, b]) s.step([{ type: 'reward', gold: 250, xp: 300 }]);
    expect(a.cb.gold[0]).toBe(before + 250);
    expect(b.hash()).toBe(a.hash());
    const c = mk();
    c.restore(a.snapshot());
    expect(c.hash()).toBe(a.hash());
  });
});
