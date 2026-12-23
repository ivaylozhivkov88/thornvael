import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

interface SpellNums {
  name: string;
  cost?: number;
  cd?: number;
  reach?: number;
  min?: number;
  max?: number;
}

const load = (p: string): SpellNums[] => {
  const j = JSON.parse(readFileSync(resolve(__dirname, '..', p), 'utf8')) as unknown;
  if (Array.isArray(j)) return j as SpellNums[];
  const arr = (j as { spells?: SpellNums[] }).spells;
  if (!arr) throw new Error(`no spells array in ${p}`);
  return arr;
};

const RUNTIME = load('public/data/spells.json'); // what the sim actually casts
const SKILL_DATA = load('public/data/content/skill-data.json'); // canonical class-skill file (Q6)
// Balance A: public/data/content/spells-new.json is wiki/codex flavor ONLY
// (see spells-new.meta.json). It is deliberately NOT a balance source of truth.

const NUM_FIELDS = ['cost', 'cd', 'reach', 'min', 'max'] as const;

describe('spell numbers agree across every runtime source that names the spell (E3)', () => {
  it('shared names carry identical cost/cd/reach/min/max in runtime spells.json and skill-data.json', () => {
    const sources: Array<[string, SpellNums[]]> = [
      ['spells.json', RUNTIME],
      ['skill-data.json', SKILL_DATA],
    ];
    const byName = new Map<string, Array<[string, SpellNums]>>();
    for (const [src, arr] of sources) {
      for (const e of arr) {
        const key = e.name.toLowerCase();
        byName.set(key, [...(byName.get(key) ?? []), [src, e]]);
      }
    }
    let shared = 0;
    for (const [name, entries] of byName) {
      if (entries.length < 2) continue;
      shared++;
      for (const f of NUM_FIELDS) {
        const vals = entries.map(([, e]) => e[f]).filter((v) => v !== undefined);
        expect(new Set(vals).size, `${name}.${f} across ${entries.map(([s]) => s).join(',')}`).toBe(1);
      }
    }
    // Heartseeker is the known triple-source spell; keep the guard non-vacuous.
    expect(shared).toBeGreaterThanOrEqual(18);
    expect(byName.has('heartseeker')).toBe(true);
  });

  it('Balance A: spells-new.json is explicitly wiki/codex-only and not a runtime/balance source', () => {
    const meta = JSON.parse(
      readFileSync(resolve(__dirname, '..', 'public/data/content/spells-new.meta.json'), 'utf8'),
    ) as { status?: string; runtime?: boolean; sourceOfTruth?: boolean };
    expect(meta.status).toBe('wiki/codex-only');
    expect(meta.runtime).toBe(false);
    expect(meta.sourceOfTruth).toBe(false);
    // Runtime SPELLS are loaded from spells.json only (parseSpells/data.ts).
    const dataSrc = readFileSync(resolve(__dirname, '..', 'src/sim/data.ts'), 'utf8');
    expect(dataSrc).not.toContain('spells-new');
  });
});
