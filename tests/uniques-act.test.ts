import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const CONTENT = resolve(__dirname, '..', 'public', 'data', 'content');

interface UniqueRecord {
  id?: string;
  act?: number;
  tier?: number;
}

const read = (file: string): UniqueRecord[] =>
  JSON.parse(readFileSync(resolve(CONTENT, file), 'utf8')) as UniqueRecord[];

// docs/design/loot-and-skills.md maps ilvl to 5 equipment tiers and four acts:
// tiers 1-4 belong to acts 1-4, and tier 5 (`ilvl 41-50`) is the endgame slice
// of Act 4 (Caldera, `ilvl 36-50`). Tier is therefore a safe act proxy.
const actForTier = (tier: number): number => (tier >= 5 ? 4 : tier);

describe('unique act tags', () => {
  it('only uses act 1-4 where an act is present', () => {
    const all = ['uniques.json', 'uniques-2.json', 'uniques-3.json'].flatMap(read);
    for (const unique of all) {
      if (unique.act === undefined) continue;
      expect(unique.act, unique.id).toBeGreaterThanOrEqual(1);
      expect(unique.act, unique.id).toBeLessThanOrEqual(4);
    }
  });

  it('derives act from the documented tier map', () => {
    for (const unique of [...read('uniques-2.json'), ...read('uniques-3.json')]) {
      if (unique.tier === undefined) continue;
      expect(unique.act, unique.id).toBe(actForTier(unique.tier));
    }
  });

  it('leaves no tiered unique without an act', () => {
    for (const unique of [...read('uniques-2.json'), ...read('uniques-3.json')]) {
      if (unique.tier === undefined) continue;
      expect(unique.act, unique.id).toBeDefined();
    }
  });
});
