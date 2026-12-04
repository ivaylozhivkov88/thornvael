import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { actMissionNodes, completeNode, newProgress, parseCampaign } from '../src/campaign';
import { hasFlag, raisedDeedLines } from '../src/campaign-flags';
import { afterMission, newRecord, parseRecord, type CampaignRecord } from '../src/flow';

const campaign = parseCampaign(
  JSON.parse(readFileSync(new URL('../public/data/campaign.json', import.meta.url), 'utf8')),
);
const act1 = actMissionNodes(campaign, 1);
const last = { text: 'The field is won.', up: 3, size: 4, gold: 50 };
const hero = { cls: 0, female: false };

/** Clear Act I up to (not including) `id`, the way the connected world does. */
function recordBefore(id: string): CampaignRecord {
  let rec = newRecord(campaign, hero, 1);
  for (const node of act1) {
    if (node.id === id) return rec;
    rec = afterMission(campaign, rec, node.id, true, null, last);
  }
  return rec;
}

const DEEDS = [
  { flag: 'canceledTobinsLien', node: 'm02-whispers-in-the-fen', line: "Tobin's farm" },
  { flag: 'sparedRavenwatchTraitor', node: 'm03-nightfall-at-ravenwatch', line: 'traitor was taken alive' },
  { flag: 'donatedGalleryFourSilver', node: 'm10-undervault-links', line: 'gallery toll' },
  { flag: 'returnedVelenMedallion', node: 'm11-ashbrook-retreat', line: "Velen's medallion" },
] as const;

describe('Act I flags are raised by the real mission outcome (C-11)', () => {
  for (const { flag, node, line } of DEEDS) {
    it(`${flag} is raised by winning ${node} and shows its deed line`, () => {
      const rec = recordBefore(node);
      expect(hasFlag(rec.progress, flag)).toBe(false);
      expect(rec.progress.unlocked).toContain(node);

      const won = afterMission(campaign, rec, node, true, null, last);
      expect(hasFlag(won.progress, flag)).toBe(true);
      expect(won.last?.win).toBe(true);
      expect(won.last?.text).toContain(line);
      expect(won.last?.text).toContain(last.text);

      // The flag survives a fresh save load, and the deed line is not repeated on a re-win.
      const loaded = parseRecord(JSON.parse(JSON.stringify(won)))!;
      expect(hasFlag(loaded.progress, flag)).toBe(true);
      const again = afterMission(campaign, loaded, node, true, null, last);
      expect(again.last?.text).toBe(last.text);
    });

    it(`${flag} is not raised by losing ${node}`, () => {
      const rec = recordBefore(node);
      const lost = afterMission(campaign, rec, node, false, null, last);
      expect(hasFlag(lost.progress, flag)).toBe(false);
      expect(lost.last?.text).toBe(last.text);
    });
  }

  it('the four Act I deeds are all unraised on a fresh record', () => {
    const fresh = newProgress(campaign, 1);
    for (const { flag } of DEEDS) expect(hasFlag(fresh, flag), flag).toBe(false);
  });

  it('raisedDeedLines reports only flags the result actually raised', () => {
    let p = newProgress(campaign, 1);
    p = completeNode(campaign, { ...p, unlocked: [...p.unlocked, 'm10-undervault-links'] }, 'm10-undervault-links');
    const before = newProgress(campaign, 1);
    const lines = raisedDeedLines(before, p);
    expect(lines).toHaveLength(1);
    expect(lines[0]).toContain('gallery toll');
    expect(raisedDeedLines(p, p)).toEqual([]);
  });
});
