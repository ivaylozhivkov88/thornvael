import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(__dirname, '..');
const read = <T>(p: string): T => JSON.parse(readFileSync(resolve(ROOT, p), 'utf8')) as T;
const glossary = read<{ id: string; title: string; related?: string[] }[]>('src/wiki/data/glossary.json');
const index = read<{ entries: { r: string; t: string }[] }>('src/wiki/data/index.json');

describe('T-042: wiki speaks the game language, not RTS "squad" wording', () => {
  it('build script and wiki sections no longer author squad wording', () => {
    expect(readFileSync(resolve(ROOT, 'tools/build-wiki-data.mjs'), 'utf8')).not.toMatch(/squad/i);
    expect(readFileSync(resolve(ROOT, 'src/wiki/sections.ts'), 'utf8')).not.toMatch(/squad/i);
  });

  it('stance glossary entry is company-stances and every reference points to it', () => {
    const entry = glossary.find((g) => g.id === 'company-stances');
    expect(entry, 'company-stances entry').toBeDefined();
    expect(entry!.title).toMatch(/Company Stances/);
    expect(glossary.some((g) => /squad-stances/i.test(g.id))).toBe(false);
    expect(glossary.flatMap((g) => g.related ?? []).filter((r) => /company-stances/.test(r)).length).toBeGreaterThanOrEqual(3);
    expect(index.entries.some((e) => e.r === 'glossary/company-stances')).toBe(true);
    expect(index.entries.some((e) => /squad-stances/i.test(e.r))).toBe(false);
  });

  it('content and text JSON carry no player-facing squad wording (only structural keys remain)', () => {
    const hits: string[] = [];
    for (const root of ['public/data/content', 'public/data/text']) {
      for (const f of readdirSync(resolve(ROOT, root)).filter((x) => x.endsWith('.json'))) {
        let text = readFileSync(resolve(ROOT, root, f), 'utf8');
        // Structural identifiers/keys stay as they are; everything else is prose.
        text = text
          .replace(/"category":\s*"squad"/g, '"category":"X"')
          .replace(/"hint_key":\s*"squad"/g, '"hint_key":"X"')
          .replace(/"full-squad-hired"/g, '"full-X-hired"');
        const m = text.match(/.{0,30}\bsquads?\b.{0,30}/gi);
        if (m) hits.push(`${root}/${f}: ${m.slice(0, 2).join(' | ')}`);
      }
    }
    expect(hits).toEqual([]);
  });
});
