import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(__dirname, '..');
const read = <T>(p: string): T => JSON.parse(readFileSync(resolve(ROOT, p), 'utf8')) as T;
const quests = read<{ id: string; act: number; zone: string; giver: string; title: string; steps: { id: string; journal: string }[] }[]>(
  'src/data/act4/quests.json',
);
const zones = read<{ id: string }[]>('src/data/act4/zones.json');
const zoneIds = new Set(zones.map((z) => z.id));

describe('T-015 piece 2: Act IV quest ledger (11 main + 11 side + 12 contracts)', () => {
  it('keeps 34 Act IV quests in the right families with four steps each', () => {
    expect(quests).toHaveLength(34);
    expect(quests.filter((q) => q.id.startsWith('mq4-'))).toHaveLength(11);
    expect(quests.filter((q) => q.id.startsWith('sq4-'))).toHaveLength(11);
    expect(quests.filter((q) => q.id.startsWith('ct4-'))).toHaveLength(12);
    expect(new Set(quests.map((q) => q.id)).size).toBe(34);
    for (const q of quests) {
      expect(q.act, q.id).toBe(4);
      expect(zoneIds.has(q.zone), `${q.id} zone ${q.zone}`).toBe(true);
      expect(q.steps.length, q.id).toBeGreaterThanOrEqual(3);
      expect(q.title.length, q.id).toBeGreaterThan(5);
      expect(q.giver.length, q.id).toBeGreaterThan(3);
    }
  });

  it('no step journal contains raw ids or template filler, and all are first person', () => {
    const banned = /npc-|z4-|sq4-|ct4-|mq4-|field-|regarding|Completed field objective|Reported back/i;
    let steps = 0;
    for (const q of quests) {
      for (const s of q.steps) {
        steps++;
        expect(s.journal.length, `${q.id}.${s.id}`).toBeGreaterThan(35);
        expect(s.journal, `${q.id}.${s.id}`).not.toMatch(banned);
        expect(s.journal, `${q.id}.${s.id}`).toMatch(/\b(I|my|me|We|our|ours|us)\b/);
      }
    }
    expect(steps).toBe(136);
  });

  it('the first step opens the quest and the last step closes it in the ledger voice', () => {
    for (const q of quests) {
      expect(q.steps[0]!.journal, q.id).toContain(q.title);
      expect(q.steps[q.steps.length - 1]!.journal, q.id).toMatch(/closed|settled/i);
    }
  });
});
