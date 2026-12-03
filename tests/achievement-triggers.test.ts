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

  it('rejects codex and quest records mixed into the later trigger batch', () => {
    const records = JSON.parse(readFileSync(resolve(CONTENT, 'achievement-triggers-2.json'), 'utf8')) as unknown[];
    const codexEntry = records.find((entry) => idOf(entry) === 'cdx-m25');
    const questEntry = records.find((entry) => idOf(entry) === 'sq-m07-frozen-survey');

    expect(isSupportedAchievementTrigger(codexEntry)).toBe(false);
    expect(isSupportedAchievementTrigger(questEntry)).toBe(false);
    expect(isSupportedAchievementTrigger({ id: 'broken', type: 'hero_level' })).toBe(false);
  });
});
