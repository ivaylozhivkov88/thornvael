import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(__dirname, '..');
const read = <T>(p: string): T => JSON.parse(readFileSync(resolve(ROOT, p), 'utf8')) as T;
interface Section { h: string; p?: string[]; list?: string[] }
interface Entry { id: string; related?: string[]; sections: Section[]; tags: { cls?: string; school?: string } }
const spells = read<Entry[]>('src/wiki/data/spells.json');
const classes = read<Entry[]>('src/wiki/data/classes.json').filter((c) => !c.id.startsWith('hero-'));
const glossary = read<{ id: string }[]>('src/wiki/data/glossary.json');
const index = read<{ entries: { r: string }[] }>('src/wiki/data/index.json');

describe('T-042 piece 3: class pages list their class spells and common spell schools', () => {
  it('every spell carries a class tag: common, archer or necromancer', () => {
    const byCls: Record<string, number> = {};
    for (const s of spells) byCls[s.tags.cls ?? 'missing'] = (byCls[s.tags.cls ?? 'missing'] ?? 0) + 1;
    expect(byCls.archer).toBeGreaterThanOrEqual(17);
    expect(byCls.necromancer).toBeGreaterThanOrEqual(19);
    expect(byCls.common).toBe(50);
    expect(byCls.missing).toBeUndefined();
  });

  it('each of the four classes has Class Spells and Common Spell Schools sections', () => {
    expect(classes.map((c) => c.id).sort()).toEqual(['archer', 'mage', 'necromancer', 'warrior']);
    for (const c of classes) {
      const secs = c.sections.map((s) => s.h);
      expect(secs, c.id).toContain('Class Spells');
      expect(secs, c.id).toContain('Common Spell Schools');
      const common = c.sections.find((s) => s.h === 'Common Spell Schools')!;
      const text = (common.list ?? []).join(' ');
      expect(text, c.id).toMatch(/Fire — 9 spells/);
      expect(text, c.id).toMatch(/Earth — 16 spells/);
    }
  });

  it('archer and necromancer list their bound spells; warrior and mage link common schools', () => {
    for (const [cls, min] of [
      ['archer', 17],
      ['necromancer', 19],
    ] as const) {
      const c = classes.find((x) => x.id === cls)!;
      const list = c.sections.find((s) => s.h === 'Class Spells')!.list ?? [];
      expect(list.length, cls).toBeGreaterThanOrEqual(min);
      expect((c.related ?? []).filter((r) => r.startsWith('spell/')).length, cls).toBe(8);
      for (const r of (c.related ?? []).filter((x) => x.startsWith('spell/'))) {
        expect(index.entries.some((e) => e.r === r), `${cls} ${r}`).toBe(true);
      }
    }
    for (const cls of ['warrior', 'mage']) {
      const c = classes.find((x) => x.id === cls)!;
      const list = c.sections.find((s) => s.h === 'Class Spells')!.list ?? [];
      expect(list.length, cls).toBe(0);
      const rel = (c.related ?? []).filter((r) => r.startsWith('glossary/school-'));
      expect(rel.length, cls).toBe(5);
      for (const r of rel) {
        expect(glossary.some((g) => `glossary/${g.id}` === r), `${cls} ${r}`).toBe(true);
      }
    }
  });
});
