import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const nodes = JSON.parse(readFileSync('public/data/content/npc-dialogues.json', 'utf8')) as {
  id: string;
  text: string;
  choices?: { label: string; next: string }[];
}[];
const normalize = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ');

describe('Q10 dialogue review', () => {
  it('distinguishes the three quest states for Marlow and Dunstan', () => {
    for (const npc of ['marlow', 'dunstan']) {
      const states = ['before', 'during', 'after'].map(state =>
        nodes.find(n => n.id === `dlg-${npc}-quest-${state}`),
      );
      expect(states.every(Boolean)).toBe(true);
      expect(new Set(states.map(n => normalize(n!.text))).size).toBe(3);
    }
  });

  it('keeps choice labels distinct within each node', () => {
    for (const node of nodes) {
      const labels = (node.choices ?? []).map(c => normalize(c.label));
      expect(new Set(labels).size, node.id).toBe(labels.length);
    }
  });

  it('gives both Fenwick responses their own reply', () => {
    const node = nodes.find(n => n.id === 'dlg-fenwick-ford-strongbox');
    const replies = node?.choices?.map(c => nodes.find(n => n.id === c.next)) ?? [];
    expect(replies).toHaveLength(2);
    expect(replies.every(Boolean)).toBe(true);
    expect(new Set(replies.map(n => n!.text)).size).toBe(2);
  });
});
