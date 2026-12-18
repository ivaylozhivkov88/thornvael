import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseCampaign } from '../src/campaign';
import { newRecord, nextDifficultyAfterVictory, parseRecord, startNewGamePlusRecord } from '../src/flow';

const campaign = parseCampaign(JSON.parse(readFileSync('public/data/campaign.json', 'utf8')));

describe('Q10 difficulty cycle saves', () => {
  it('round-trips each new cycle and starts with fresh mission progress', () => {
    let record = newRecord(campaign, { cls: 0, female: false }, 1);
    record.progress = { ...record.progress, completed: ['m01-blood-at-the-ford'], purseClaimed: true };
    for (const [tier, difficulty] of [[1, 2], [2, 3]]) {
      record = startNewGamePlusRecord(campaign, record, nextDifficultyAfterVictory(record.progress.difficulty));
      const restored = parseRecord(JSON.parse(JSON.stringify(record)));
      expect(restored).not.toBeNull();
      record = restored!;
      expect(record.progress.ngPlusTier).toBe(tier);
      expect(record.progress.difficulty).toBe(difficulty);
      expect(record.progress.completed).toEqual([]);
      expect(record.progress.purseClaimed).toBe(true);
    }
    expect(nextDifficultyAfterVictory(3)).toBe(3);
  });
});
