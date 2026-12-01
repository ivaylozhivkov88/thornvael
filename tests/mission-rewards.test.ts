import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ALL_UNIQUE_ARTIFACTS, jsonUnique } from '../src/sim/affixes';

const dir = resolve(__dirname, '..', 'src', 'missions');
const content = resolve(__dirname, '..', 'public', 'data', 'content');
const REWARD_ACTS = new Set(['giveMoney', 'giveXp', 'addItem', 'giveItem', 'dropGold']);

/** Campaign mission number -> map file (m01..m04 predate the numbered file names). */
const EARLY: Record<number, string> = { 1: 'blood-at-the-ford', 2: 'whispers-in-the-fen', 3: 'nightfall-at-ravenwatch', 4: 'the-sunken-sanctum' };
function mapFile(n: number): string {
  if (EARLY[n]) return `${EARLY[n]}.map.json`;
  const p = `m${String(n).padStart(2, '0')}-`;
  const f = readdirSync(dir).find((x) => x.startsWith(p) && x.endsWith('.map.json'));
  if (!f) throw new Error(`no map file for mission ${n}`);
  return f;
}
function rewardCount(file: string): number {
  const m = JSON.parse(readFileSync(resolve(dir, file), 'utf8')) as { triggers?: { acts?: { k: string }[] }[] };
  let c = 0;
  for (const t of m.triggers ?? []) for (const a of t.acts ?? []) if (REWARD_ACTS.has(a.k)) c++;
  return c;
}

/**
 * Missions known to still lack a scripted reward (plan-14 item 11). Shrink this list as rewards are added;
 * the test fails both for a new gap and for a listed mission that now has a reward.
 */
const KNOWN_REWARD_GAPS: readonly number[] = [27, 29, 37, 38, 39, 40, 42, 43, 44, 45, 46];

describe('every mission has a reward', () => {
  const missions = Array.from({ length: 46 }, (_, i) => i + 1);
  const gaps = missions.filter((n) => rewardCount(mapFile(n)) === 0);

  it('lists the missions with no scripted reward exactly', () => {
    expect(gaps).toEqual(KNOWN_REWARD_GAPS);
  });
});

describe('unique item pools', () => {
  it('uniques.json, uniques-2.json and uniques-3.json all resolve through jsonUnique', () => {
    let total = 0;
    for (const f of ['uniques.json', 'uniques-2.json', 'uniques-3.json']) {
      const list = JSON.parse(readFileSync(resolve(content, f), 'utf8')) as { id: string }[];
      expect(list.length, f).toBeGreaterThan(0);
      for (const u of list) { expect(jsonUnique(u.id), u.id).toBeDefined(); total++; }
    }
    expect(ALL_UNIQUE_ARTIFACTS.length).toBeGreaterThanOrEqual(total);
  });

  it('every uniq-* id named in any side-quest file resolves (100%)', () => {
    const ids = new Set<string>();
    for (const f of ['side-quests.json', 'side-quests-2.json', 'side-quests-3.json', 'side-quests-4.json'])
      for (const m of readFileSync(resolve(content, f), 'utf8').matchAll(/uniq-[a-z0-9-]+/g)) ids.add(m[0]);
    const missing = [...ids].filter((id) => !jsonUnique(id));
    expect(missing).toEqual([]);
  });
});
