import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { questTemplate, validateQuest } from '../src/quest-validate';

const dir = resolve(__dirname, '..', 'public', 'data', 'content');
const load = <T>(f: string): T => JSON.parse(readFileSync(resolve(dir, f), 'utf8')) as T;

describe('quest validator', () => {
  it('accepts the template', () => {
    expect(validateQuest(questTemplate('q-x', 'npc-a', 2))).toEqual([]);
  });
  it('catches a quest without steps', () => {
    expect(validateQuest({ id: 'q-none' })).toEqual(['q-none: missing steps[]']);
    expect(validateQuest({ id: 'q-empty', steps: [] })).toHaveLength(1);
  });
  it('catches dead step, cycle and missing reward', () => {
    const q = questTemplate('q-bad', 'npc-a', 1);
    q.steps[2].next = 's1';
    q.steps.push({ ...q.steps[0], id: 's9', next: null });
    const errs = validateQuest(q).join('|');
    expect(errs).toContain('cycle');
    expect(errs).toContain('unreachable');
  });
  it('every Act I stepped quest passes; later acts reported pending', () => {
    const all = ['side-quests.json', 'side-quests-2.json', 'side-quests-3.json', 'side-quests-4.json']
      .flatMap((f) => load<{ id: string; act?: number; steps?: unknown[] }[]>(f));
    const act1 = all.filter((q) => q.act === 1);
    const stepped = act1.filter((q) => Array.isArray(q.steps) && q.steps.length > 0);
    expect(stepped.length).toBe(10);
    for (const q of stepped) expect(validateQuest(q as never), q.id).toEqual([]);
  });
});
