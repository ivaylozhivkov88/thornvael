import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  ACT1_CLEARED_FLAG,
  actMissionNodes,
  actProgress,
  completeClearedZones,
  nodeForZone,
  nodeOf,
  newProgress,
  parseCampaign,
  type CampaignProgress,
} from '../src/campaign';
import { afterMission, canEnter, hubActForRecord, newRecord, parseRecord, type CampaignRecord } from '../src/flow';

const campaign = parseCampaign(
  JSON.parse(readFileSync(new URL('../public/data/campaign.json', import.meta.url), 'utf8')),
);
const act1 = actMissionNodes(campaign, 1);
const last = { text: '', up: 3, size: 4, gold: 50 };
const hero = { cls: 0, female: false };

/** The real screen-flow path: a mission win goes through afterMission -> completeNode. */
const afterWin = (rec: CampaignRecord, id: string): CampaignRecord => afterMission(campaign, rec, id, true, null, last);

/** Win the whole Act I chain one zone at a time, keeping the real record shape. */
function clearAct1(): CampaignRecord {
  let rec = newRecord(campaign, hero, 1);
  for (const node of act1) {
    expect(rec.progress.unlocked, `${node.id} should be open`).toContain(node.id);
    rec = afterWin(rec, node.id);
  }
  return rec;
}

describe('Act I completion is recorded per zone (B1-04)', () => {
  it('Act I has exactly eleven mission zones', () => {
    expect(act1).toHaveLength(11);
    expect(act1[0].id).toBe('m01-blood-at-the-ford');
    expect(act1[10].id).toBe('m11-ashbrook-retreat');
  });

  it('the hub progress grows one zone at a time and the flag appears only on the eleventh', () => {
    let rec = newRecord(campaign, hero, 1);
    for (let i = 0; i < act1.length; i++) {
      const id = act1[i].id;
      expect(rec.progress.unlocked, id).toContain(id);
      rec = afterWin(rec, id);
      expect(actProgress(campaign, rec.progress, 1), `after ${id}`).toEqual({
        done: i + 1,
        total: 11,
      });
      expect(rec.progress.completed, `completed after ${id}`).toHaveLength(i + 1);
      expect(rec.progress.completed, `completed list after ${id}`).toContain(id);
      if (i < act1.length - 1) expect(rec.progress.flags?.[ACT1_CLEARED_FLAG], `flag after ${id}`).toBeUndefined();
    }
    expect(rec.progress.flags?.[ACT1_CLEARED_FLAG]).toBe(true);
  });

  it('re-completing the finale keeps act1-cleared set once and does not duplicate the node', () => {
    const rec = clearAct1();
    expect(rec.progress.flags?.[ACT1_CLEARED_FLAG]).toBe(true);
    const again = afterWin(rec, 'm11-ashbrook-retreat');
    expect(again.progress.completed.filter((id) => id === 'm11-ashbrook-retreat')).toHaveLength(1);
    expect(again.progress.flags?.[ACT1_CLEARED_FLAG]).toBe(true);
    expect(actProgress(campaign, again.progress, 1)).toEqual({
      done: 11,
      total: 11,
    });
  });

  it('a saved record keeps per-zone completion and the clear flag across a fresh load', () => {
    const rec = clearAct1();
    const loaded = parseRecord(JSON.parse(JSON.stringify(rec)));
    expect(loaded).not.toBeNull();
    expect(actProgress(campaign, loaded!.progress, 1)).toEqual({
      done: 11,
      total: 11,
    });
    expect(loaded!.progress.completed).toEqual(act1.map((n) => n.id));
    expect(loaded!.progress.flags?.[ACT1_CLEARED_FLAG]).toBe(true);
  });

  it('an old record without flags still loads and shows its real progress', () => {
    const old: CampaignProgress = {
      difficulty: 1,
      unlocked: ['m01-blood-at-the-ford', 'm02-whispers-in-the-fen', 'm03-nightfall-at-ravenwatch'],
      completed: ['m01-blood-at-the-ford', 'm02-whispers-in-the-fen'],
      node: 'm03-nightfall-at-ravenwatch',
      townVisits: 0,
    };
    const loaded = parseRecord({
      v: 1,
      progress: old,
      hero,
      carry: null,
      last: null,
    });
    expect(loaded).not.toBeNull();
    expect(actProgress(campaign, loaded!.progress, 1)).toEqual({
      done: 2,
      total: 11,
    });
    expect(loaded!.progress.flags?.[ACT1_CLEARED_FLAG]).toBeUndefined();
  });

  it('maps every connected-world zone to its campaign node and completes cleared zones', () => {
    const world = JSON.parse(readFileSync(new URL('../src/worlds/act1-world.map.json', import.meta.url), 'utf8')) as {
      zones: { id: string; group: number }[];
    };
    const seen = new Set<string>();
    for (const zone of world.zones) {
      if (!zone.group) continue;
      const node = nodeForZone(campaign, zone.id);
      expect(node, zone.id).not.toBeNull();
      if (node) seen.add(node.id);
    }
    expect(seen.size).toBe(11);

    let progress = newProgress(campaign, 1);
    const res = completeClearedZones(
      campaign,
      progress,
      act1.map((n) => n.id),
    );
    progress = res.progress;
    expect(res.changed).toBe(true);
    expect(actProgress(campaign, progress, 1)).toEqual({ done: 11, total: 11 });
    expect(progress.flags?.[ACT1_CLEARED_FLAG]).toBe(true);

    // A zone cleared out of chain order is held until the campaign opens it.
    const locked = completeClearedZones(campaign, newProgress(campaign, 1), ['m05-lantern-passage']);
    expect(locked.changed).toBe(false);
    expect(locked.progress.completed).toEqual([]);

    // Idempotent: a second pass over the same zones changes nothing.
    expect(
      completeClearedZones(
        campaign,
        progress,
        act1.map((n) => n.id),
      ).changed,
    ).toBe(false);
  });
});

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
    let rec = clearAct1();
    rec = { ...rec, progress: { ...rec.progress, node: 'town-thornwick' } };
    expect(hubActForRecord(campaign, rec)).toBe(2);
  });
});
