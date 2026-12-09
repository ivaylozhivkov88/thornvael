import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { type SteppedQuestDef } from '../src/sidequests';
import { SteppedQuestAdapter } from '../src/sidequests-adapter';

/**
 * The gloves cleanup, quest side: the glove items are gone from the data, so the three
 * fetch steps that used to ask for them had to be retargeted onto real gear. Act II must
 * contain no `collect_item` on a name that does not exist, and the retargeted chains must
 * still close, because a collect step behind a cleared hunt is owed outright.
 */

const ROOT = resolve(__dirname, '..');
const read = <T>(path: string): T => JSON.parse(readFileSync(resolve(ROOT, path), 'utf8')) as T;

const FILES = ['side-quests.json', 'side-quests-2.json', 'side-quests-3.json', 'side-quests-4.json'];

interface Step {
  id: string;
  kind: string;
  target: string;
  count?: number;
  trigger: { type: string; ref: string; requires_step?: string };
  journal?: string;
  next: string | null;
  reward?: { gold?: number; xp?: number; item?: string | null };
}
interface Quest {
  id: string;
  act?: number;
  giver?: string;
  title?: string;
  briefing?: string;
  summary?: string;
  objectives?: string[];
  objective?: { type: string; target: string; count: number };
  accept_line?: string;
  complete_line?: string;
  twist?: string | null;
  steps?: Step[];
}
interface DialogueNode {
  npc: string;
  node: string;
  quest_id?: string;
  text: string;
}

const allQuests = FILES.flatMap((f) => read<Quest[]>(`public/data/content/${f}`));
const byId = new Map(allQuests.map((q) => [q.id, q]));
const itemNames = new Set(
  read<{ items: { name: string }[] }>('public/data/items.json').items.map((i) => i.name),
);
const dialogues = read<DialogueNode[]>('public/data/content/npc-dialogues.json');

/** The three quests that used to fetch a piece of the removed glove slot. */
const RETARGETED = [
  { id: 'sq59-whale-rib-rawhide', was: 'Studded Bracers', now: 'Studded Leather Armor' },
  { id: 'sq62-arroyo-firepot-oil', was: 'Iron Gauntlets', now: 'Iron Helm' },
  { id: 'sq68-milestone-glyph-chisels', was: 'Leather Gloves', now: 'Padded Jerkin' },
];

const GLOVE_WORDS = /glove|gauntlet|bracer|mitt|vambrace|handwrap|cuff/i;

describe('Act II — every recovery names gear that exists', () => {
  it('has no collect_item step on a name missing from items.json', () => {
    const missing: string[] = [];
    for (const q of allQuests) {
      if (q.act !== 2) continue;
      for (const s of q.steps ?? []) {
        if (s.trigger.type !== 'collect_item') continue;
        if (!itemNames.has(s.trigger.ref)) missing.push(`${q.id}.${s.id}: ${s.trigger.ref}`);
      }
    }
    expect(missing).toEqual([]);
  });
});

describe('Act II — the retargeted glove quests', () => {
  it.each(RETARGETED)('$id collects $now instead of $was', ({ id, was, now }) => {
    const quest = byId.get(id);
    expect(quest, `missing quest ${id}`).toBeDefined();
    const fetch = quest!.steps!.find((s) => s.trigger.type === 'collect_item');
    expect(fetch, `${id} has no collect step`).toBeDefined();
    expect(fetch!.trigger.ref).toBe(now);
    expect(fetch!.target).toBe(now);
    expect(itemNames.has(now), `${now} is not an item`).toBe(true);
    expect(itemNames.has(was), `${was} should be gone from items.json`).toBe(false);
  });

  it.each(RETARGETED)('$id still closes: the hunt hands over $now', ({ id, now }) => {
    const def = byId.get(id)!;
    const hunt = def.steps!.find((s) => s.trigger.type === 'kill_count')!;
    const adapter = new SteppedQuestAdapter([def as unknown as SteppedQuestDef], undefined, {
      isUnlocked: () => true,
    });

    expect(adapter.talk(def.giver!)?.questId).toBe(id);
    adapter.onKillFamily(hunt.trigger.ref, hunt.count ?? 1);
    expect(adapter.getState().quests[id].currentStepId).toBe('step-3');

    // The item is owed, not rolled: it is in pendingCollects before any loot happens.
    expect(adapter.getPendingCollects().map((p) => p.ref)).toEqual([now]);
    expect(adapter.resolvePendingCollects().grants).toEqual([{ ref: now, count: 1 }]);

    expect(adapter.talk(def.giver!)?.questId).toBe(id);
    expect(adapter.isCompleted(id)).toBe(true);
  });

  it.each(RETARGETED)('$id never names a glove in its own text or dialogue', ({ id }) => {
    const q = byId.get(id)!;
    const authored = [
      q.title,
      q.briefing,
      q.summary,
      q.twist,
      q.accept_line,
      q.complete_line,
      q.objective?.target,
      ...(q.objectives ?? []),
      ...(q.steps ?? []).flatMap((s) => [s.target, s.journal]),
    ].filter((v): v is string => typeof v === 'string');

    const offenders = authored.filter((line) => GLOVE_WORDS.test(line));
    expect(offenders, `${id} still talks about gloves`).toEqual([]);

    const spoken = dialogues
      .filter((d) => d.quest_id === id)
      .map((d) => d.text)
      .filter((line) => GLOVE_WORDS.test(line));
    expect(spoken, `${id} dialogue still talks about gloves`).toEqual([]);
  });
});

describe('Act II — the marrow-needle is Voss’s', () => {
  const uniques = read<{ id: string; name: string; lore?: string }[]>('public/data/content/uniques.json');

  it('drops the retired display name', () => {
    expect(uniques.map((u) => u.name)).not.toContain("Saelen's Marrow-Needle");
    expect(uniques.some((u) => u.name.includes('Saelen'))).toBe(false);
  });

  it('keeps the same artifact id under the new name', () => {
    const artifact = uniques.find((u) => u.id === 'uniq-kaelen-marrow-needle');
    expect(artifact).toBeDefined();
    expect(artifact!.name).toBe("Voss's Marrow-Needle");
  });
});
