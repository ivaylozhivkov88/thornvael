import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseCampaign } from '../src/campaign';
import { afterMission, canEnter, hubActForRecord, newRecord, startNewGamePlusRecord } from '../src/flow';

const campaign = parseCampaign(JSON.parse(readFileSync('public/data/campaign.json', 'utf8')));
const maps = new Set(campaign.nodes.map(n => n.map));
const result = { text: '', up: 0, size: 0, gold: 0 };

describe('Q10 campaign transitions', () => {
  it.each([1, 2])('opens the selected Act IV ending for branch %i', branch => {
    let record = newRecord(campaign, { cls: 0, female: false }, 1);
    for (const node of campaign.nodes.filter(n => n.kind === 'mission')) {
      if (node.id === (branch === 1 ? 'm46-ember-reckoning' : 'm45-crown-of-order')) continue;
      expect(canEnter(record, node.id, maps, campaign), node.id).toBe(true);
      const failed = afterMission(campaign, record, node.id, false, null, result);
      expect(failed.progress).toEqual(record.progress);
      record = afterMission(campaign, record, node.id, true, null,
        node.id === 'm44-threshold-choice' ? { ...result, branch } : result);
      if (node.id === 'm11-ashbrook-retreat') expect(hubActForRecord(campaign, record)).toBe(2);
      if (node.id === 'm23-fork-of-spears') expect(hubActForRecord(campaign, record)).toBe(3);
    }
    const other = branch === 1 ? 'm46-ember-reckoning' : 'm45-crown-of-order';
    expect(canEnter(record, other, maps, campaign)).toBe(false);
    const nightmare = startNewGamePlusRecord(campaign, record, 2);
    const hell = startNewGamePlusRecord(campaign, nightmare, 3);
    expect(nightmare.progress.completed).toEqual([]);
    expect(hell.progress.ngPlusTier).toBe(2);
    expect(hell.progress.difficulty).toBe(3);
  });
});
