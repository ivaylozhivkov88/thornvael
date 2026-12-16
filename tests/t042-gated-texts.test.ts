import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(__dirname, '..');
const read = <T>(p: string): T => JSON.parse(readFileSync(resolve(ROOT, p), 'utf8')) as T;
interface GlossaryEntry {
  id: string;
  title: string;
  summary: string;
  img?: { src: string };
  related?: string[];
  gate?: { a?: number; m?: string };
  sections: { h: string; p?: string[] }[];
}
const glossary = read<GlossaryEntry[]>('src/wiki/data/glossary.json');
const index = read<{ entries: { r: string }[] }>('src/wiki/data/index.json');
const IDS = ['cycle-motivation', 'balance-philosophy', 'the-ledger', 'labyrinth-cycle'];

describe('T-042 piece 7: motivation, balance, THE LEDGER and labyrinth texts are Act IV gated', () => {
  it('all four design notes exist, are indexed and carry a gate', () => {
    for (const id of IDS) {
      const e = glossary.find((g) => g.id === id);
      expect(e, id).toBeDefined();
      expect(e!.gate, `${id} gate`).toEqual({ a: 4 });
      expect(e!.summary.length, `${id} text`).toBeGreaterThan(120);
      expect(e!.sections[0].p?.[0].length ?? 0, `${id} overview`).toBeGreaterThan(120);
      expect(existsSync(resolve(ROOT, 'public', e!.img!.src)), `${id} img`).toBe(true);
      expect(index.entries.some((x) => x.r === `glossary/${id}`), `${id} indexed`).toBe(true);
    }
  });

  it('gated notes point at each other and mention the key terms', () => {
    const byId = Object.fromEntries(glossary.map((g) => [g.id, g]));
    expect(byId['the-ledger'].summary).toMatch(/THE LEDGER/);
    expect(byId['the-ledger'].summary).toMatch(/ledger line/);
    expect(byId['labyrinth-cycle'].summary).toMatch(/99 on Hell/);
    expect(byId['labyrinth-cycle'].summary).toMatch(/Act IV is tied to the start of Act I/);
    expect(byId['cycle-motivation'].summary).toMatch(/ending explains the beginning/);
    expect(byId['balance-philosophy'].summary).toMatch(/No choice is labelled good or evil/);
    for (const id of IDS) {
      const rel = (byId[id].related ?? []).filter((r) => r.startsWith('glossary/'));
      expect(rel.length, id).toBeGreaterThanOrEqual(2);
      for (const r of rel) expect(byId[r.replace(/^glossary\//, '')], `${id} -> ${r}`).toBeDefined();
    }
  });
});
