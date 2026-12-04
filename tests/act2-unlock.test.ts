import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { actMissionNodes, nodeOf, parseCampaign } from '../src/campaign';
import { afterMission, canEnter, hubActForRecord, newRecord, type CampaignRecord } from '../src/flow';

const campaign = parseCampaign(
  JSON.parse(readFileSync(new URL('../public/data/campaign.json', import.meta.url), 'utf8')),
);
const act1 = actMissionNodes(campaign, 1);
const last = { text: '', up: 3, size: 4, gold: 50 };
const hero = { cls: 0, female: false };

/** The real screen-flow path: a mission win goes through afterMission -> completeNode. */
const afterWin = (rec: CampaignRecord, id: string): CampaignRecord => afterMission(campaign, rec, id, true, null, last);

describe('Act II unlocks when Act I is cleared (B1-03)', () => {
  const maps = new Set(campaign.nodes.map((n) => n.map));

  it('m12 is closed before the Act I chain and open after m11', () => {
    let rec = newRecord(campaign, hero, 1);
    expect(canEnter(rec, 'm12-redmarsh-border', maps, campaign)).toBe(false);
    for (const node of act1) rec = afterWin(rec, node.id);
    expect(rec.progress.unlocked).toContain('m12-redmarsh-border');
    expect(canEnter(rec, 'm12-redmarsh-border', maps, campaign)).toBe(true);
    expect(rec.progress.unlocked).toContain('town-redmarsh');
    expect(nodeOf(campaign, 'm12-redmarsh-border').act).toBe(2);
  });

  it('the hub opens on the next act once the finale is cleared, and stays on Act I before that', () => {
    let rec = newRecord(campaign, hero, 1);
    expect(hubActForRecord(campaign, rec)).toBe(1);
    for (const node of act1.slice(0, 10)) rec = afterWin(rec, node.id);
    expect(hubActForRecord(campaign, rec)).toBe(1);
    rec = afterWin(rec, 'm11-ashbrook-retreat');
    expect(hubActForRecord(campaign, rec)).toBe(2);
  });

  it('the hub returns to Act II after Save and Exit from the Act I finale', () => {
    let rec = newRecord(campaign, hero, 1);
    for (const node of act1) rec = afterWin(rec, node.id);
    rec = { ...rec, progress: { ...rec.progress, node: 'town-thornwick' } };
    expect(hubActForRecord(campaign, rec)).toBe(2);
  });
});
