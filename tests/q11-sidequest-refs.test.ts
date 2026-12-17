import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { BUILT_IN, BUILT_IN_NAMES } from '../src/mission';
import { jsonUnique } from '../src/sim/affixes';
import { itemId } from '../src/sim/items';

const CONTENT = resolve(__dirname, '..', 'public/data/content');
const load = (f: string): Array<Record<string, unknown>> => {
  const j = JSON.parse(readFileSync(resolve(CONTENT, f), 'utf8')) as unknown;
  if (Array.isArray(j)) return j as Array<Record<string, unknown>>;
  const arr = (j as { npcs?: unknown[] }).npcs ?? Object.values(j as Record<string, unknown>).find(Array.isArray);
  return (arr ?? []) as Array<Record<string, unknown>>;
};

const FILES = ['side-quests.json', 'side-quests-2.json', 'side-quests-3.json', 'side-quests-4.json'];
const ALL = FILES.flatMap((f) => load(f).map((q) => ({ f, q })));
const QUEST_IDS = new Set(ALL.map((x) => x.q.id as string));
const camp = JSON.parse(readFileSync(resolve(__dirname, '../public/data/campaign.json'), 'utf8')) as {
  nodes: Array<{ id: string }>;
};
for (const n of camp.nodes) QUEST_IDS.add(n.id);
const NPC_IDS = new Set(load('npcs.json').map((n) => n.id as string));
// Field NPCs and dialogue speakers are the other two giver registries the runtime uses.
for (const n of load('field-npcs.json')) if (typeof n.id === 'string') NPC_IDS.add(n.id);
for (const n of load('npc-dialogues.json')) if (typeof n.npc === 'string') NPC_IDS.add(n.npc);
// Map town NPCs (givers can live in map town defs, not only npcs.json).
for (const name of BUILT_IN_NAMES) {
  const doc = BUILT_IN[name] as { towns?: Array<{ npcs?: Array<{ id?: string }> }> } | undefined;
  if (!doc) continue;
  for (const t of doc.towns ?? []) for (const n of t.npcs ?? []) if (n.id) NPC_IDS.add(n.id);
}

describe('Q11 slice 4: side-quest references resolve (giver, unlocks_after, reward items)', () => {
  it('every giver exists in a runtime NPC registry', () => {
    const bad: string[] = [];
    for (const { f, q } of ALL) {
      const giver = q.giver as string | undefined;
      if (giver && !NPC_IDS.has(giver)) bad.push(`${f}:${q.id as string} giver=${giver}`);
    }
    expect(bad).toEqual([]);
    // Regression pin for the act3 giver gap found by this sweep: the eight sq-m*
    // givers used to exist only in src/data/act3/towns.json (never imported by src),
    // so the UI fell back to slug words. They are now real npcs.json records
    // (the registry town-npcs.ts imports) — keep them resolvable there.
    const npcsJsonIds = new Set(load('npcs.json').map((n) => n.id as string));
    for (const id of [
      'npc-wellwright-maren',
      'npc-corin-scout',
      'npc-venn-pilot',
      'npc-tobb-sapper',
      'npc-orin-artificer',
      'npc-mara-captain',
      'npc-rolf-gunner',
      'npc-odo-shipwright',
    ]) {
      expect(npcsJsonIds.has(id), id).toBe(true);
    }
  });

  it('every unlocks_after points at a real quest or campaign node', () => {
    const bad: string[] = [];
    for (const { f, q } of ALL) {
      const u = q.unlocks_after as string | undefined;
      if (u && !QUEST_IDS.has(u)) bad.push(`${f}:${q.id as string} unlocks_after=${u}`);
    }
    expect(bad).toEqual([]);
  });

  it('every reward item resolves via jsonUnique() or the item registry', () => {
    const bad: string[] = [];
    const check = (where: string, item: unknown): void => {
      if (typeof item !== 'string' || item === '') return;
      if (jsonUnique(item) === undefined && itemId(item) < 0) bad.push(`${where} item=${item}`);
    };
    for (const { f, q } of ALL) {
      const where = `${f}:${q.id as string}`;
      const reward = q.reward as { item?: unknown } | undefined;
      check(where, reward?.item);
      const steps = (q.steps as Array<{ reward?: { item?: unknown } }> | undefined) ?? [];
      for (const s of steps) check(where, s.reward?.item);
    }
    expect(bad).toEqual([]);
  });
});
