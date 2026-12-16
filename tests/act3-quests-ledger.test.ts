import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(__dirname, '..');
const read = <T>(p: string): T => JSON.parse(readFileSync(resolve(ROOT, p), 'utf8')) as T;
const quests = read<{ id: string; title: string; steps: { id: string; journal: string }[] }[]>(
  'src/data/act3/quests.json',
);

describe('T-034 piece 4: Act III template quest journals rewritten as ledger prose', () => {
  it('keeps the 26 Act III quests and every step has a journal', () => {
    expect(quests).toHaveLength(26);
    let steps = 0;
    for (const q of quests) {
      expect(q.steps.length, q.id).toBeGreaterThanOrEqual(3);
      for (const s of q.steps) {
        steps++;
        expect(typeof s.journal, `${q.id}.${s.id}`).toBe('string');
      }
    }
    expect(steps).toBe(104);
  });

  it('no step journal contains raw ids or template filler, and all are first person', () => {
    const banned = /npc-|z3-|sq3-|ct3-|mq3-|regarding|Completed field objective|Reported back/i;
    for (const q of quests) {
      for (const s of q.steps) {
        expect(s.journal.length, `${q.id}.${s.id}`).toBeGreaterThan(35);
        expect(s.journal, `${q.id}.${s.id}`).not.toMatch(banned);
        expect(s.journal, `${q.id}.${s.id}`).toMatch(/\b(I|my|me|We|our|ours|us)\b/);
      }
    }
  });

  it('the first step opens the quest and the last step closes it in the ledger voice', () => {
    for (const q of quests) {
      expect(q.steps[0].journal, q.id).toContain(q.title);
      expect(q.steps[q.steps.length - 1].journal, q.id).toMatch(/closed|settled/i);
    }
  });
});
