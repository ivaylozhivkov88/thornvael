import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { isSupportedAchievementTrigger } from '../src/achievements';

const CONTENT = resolve(__dirname, '..', 'public', 'data', 'content');
const idOf = (entry: unknown): string | undefined =>
  entry && typeof entry === 'object' && 'id' in entry && typeof entry.id === 'string'
    ? entry.id
    : undefined;

describe('achievement trigger loader guard', () => {
  it('accepts supported runtime triggers with args', () => {
    const triggers = JSON.parse(readFileSync(resolve(CONTENT, 'achievement-triggers.json'), 'utf8')).triggers as unknown[];
    const kills = triggers.find((entry) => idOf(entry) === 'hundred-slain');

    expect(isSupportedAchievementTrigger(kills)).toBe(true);
  });

  it('rejects codex and quest records', () => {
    // Synthetic shapes copied from the generated batches: a codex entry has no
    // `type`/`args`, and a quest has objectives instead of a trigger payload.
    const codexEntry = {
      id: 'cdx-synthetic-place',
      category: 'place',
      title: 'A Synthetic Place',
      body: 'Body text.',
      unlock_hint: 'Inspect the fixture.',
      act: 2,
      mission: 'm00',
    };
    const questEntry = {
      id: 'sq-synthetic-quest',
      mission: 'm00',
      act: 2,
      title: 'A Synthetic Quest',
      giver: 'Fixture Giver',
      summary: 'Summary text.',
      objectives: ['Do the fixture'],
      reward: { xp: 10, gold: 5 },
      accept_line: 'Accept.',
      complete_line: 'Complete.',
    };

    expect(isSupportedAchievementTrigger(codexEntry)).toBe(false);
    expect(isSupportedAchievementTrigger(questEntry)).toBe(false);
    expect(isSupportedAchievementTrigger({ id: 'broken', type: 'hero_level' })).toBe(false);
  });

  it('keeps only real triggers in the later trigger batch', () => {
    const records = JSON.parse(readFileSync(resolve(CONTENT, 'achievement-triggers-2.json'), 'utf8')) as unknown[];

    expect(records.length).toBeGreaterThan(0);
    expect(records.filter((entry) => !isSupportedAchievementTrigger(entry))).toEqual([]);
  });
});
