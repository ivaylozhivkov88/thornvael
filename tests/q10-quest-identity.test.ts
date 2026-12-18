import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const files = ['side-quests.json', 'side-quests-2.json', 'side-quests-3.json', 'side-quests-4.json'];
const quests = files.flatMap(file => JSON.parse(readFileSync(`public/data/content/${file}`, 'utf8')) as {
  id: string; title: string; briefing?: string; summary?: string;
}[]);
const normalized = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ');

describe('Q10 side quest identity', () => {
  it('keeps IDs, titles and briefings distinct across the four files', () => {
    expect(quests.length).toBeGreaterThan(0);
    for (const field of ['id', 'title', 'briefing'] as const) {
      const values = quests.map(q => normalized(field === 'briefing' ? (q.briefing ?? q.summary ?? '') : q[field]));
      expect(values.every(Boolean), field).toBe(true);
      expect(new Set(values).size, field).toBe(values.length);
    }
  });
});
