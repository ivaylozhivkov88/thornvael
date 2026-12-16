import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { hasExplicitMonsterRole } from '../src/sim/bot';

describe('Q8: every monster family has an explicit tactical role entry', () => {
  it('all families in public/data/monsters.json are in a role set (no silent fallback)', () => {
    const data = JSON.parse(readFileSync(resolve(__dirname, '../public/data/monsters.json'), 'utf8')) as {
      families: Array<{ id: string }>;
    };
    expect(data.families.length).toBeGreaterThan(0);
    const missing = data.families.map((f) => f.id).filter((id) => !hasExplicitMonsterRole(id));
    expect(missing).toEqual([]);
  });
});
