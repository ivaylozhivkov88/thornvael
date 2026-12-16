import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ALL_SKILL_NODES } from '../src/skills/trees';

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
const SPELLS_NEW = load('public/data/content/spells-new.json'); // wiki/codex flavor file

const NUM_FIELDS = ['cost', 'cd', 'reach', 'min', 'max'] as const;

describe('spell numbers agree across every source that names the spell (E3)', () => {
  it('shared names carry identical cost/cd/reach/min/max in runtime, skill-data and spells-new', () => {
    const sources: Array<[string, SpellNums[]]> = [
      ['spells.json', RUNTIME],
      ['skill-data.json', SKILL_DATA],
      ['spells-new.json', SPELLS_NEW],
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

  it('spells-new mana cost matches the tree node manaCost for same-named nodes', () => {
    const nodeByName = new Map(ALL_SKILL_NODES.map((n) => [n.name, n]));
    let checked = 0;
    for (const e of SPELLS_NEW) {
      const node = nodeByName.get(e.name);
      if (!node || node.manaCost === undefined || e.cost === undefined) continue;
      checked++;
      expect(e.cost, `${e.name} spells-new cost vs tree manaCost`).toBe(node.manaCost);
    }
    expect(checked).toBeGreaterThanOrEqual(4); // Gale Pin, Quicklime Cloud, Bone Splinter, Rite of Ash, …
  });
});
