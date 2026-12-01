import { describe, expect, it } from 'vitest';
import { parseCampaign, completeNode, newProgress, type CampaignProgress } from '../src/campaign';
import { FLAG_REGISTRY, getFlag, hasFlag, mergeQuestFlags, migrateFlags, setFlag } from '../src/campaign-flags';
import { parseRecord } from '../src/flow';
import { DEFAULT_STORY_FLAGS } from '../src/story-complete';
import campaignRaw from '../public/data/campaign.json';

const campaign = parseCampaign(campaignRaw);
const hero = { cls: 0, female: false };

describe('campaign flag registry', () => {
  it('registry covers every StoryFlags key', () => {
    for (const k of Object.keys(DEFAULT_STORY_FLAGS)) expect(FLAG_REGISTRY[k], k).toBeDefined();
  });

  it('a flag set in Act I is read in Act IV', () => {
    let p = setFlag(newProgress(campaign, 1), 'sq-spared-miller', true);
    p = completeNode(campaign, { ...p, unlocked: [...p.unlocked, 'm10-undervault-links'] }, 'm10-undervault-links');
    // later acts keep the flag and add their own
    p = { ...p, unlocked: [...p.unlocked, 'm44-threshold-choice'] };
    p = completeNode(campaign, p, 'm44-threshold-choice', 2);
    expect(hasFlag(p, 'sq-spared-miller')).toBe(true);
    expect(hasFlag(p, 'hasMorvessaRing')).toBe(true);
    expect(getFlag(p, 'chosenBranch')).toBe('ember');
  });

  it('migrates an old record (storyFlags + quest save) and survives parseRecord', () => {
    const old: CampaignProgress = {
      ...newProgress(campaign, 1),
      storyFlags: { ...DEFAULT_STORY_FLAGS, sparedRavenwatchTraitor: true },
      quests: { version: 2, flags: { 'q-flag': true, 'q-off': false } },
    };
    delete (old as { flags?: unknown }).flags;
    delete (old as { flagsV?: unknown }).flagsV;
    const rec = parseRecord({ v: 1, progress: old, hero, carry: null, last: null });
    expect(rec).not.toBeNull();
    const f = rec!.progress.flags!;
    expect(f.sparedRavenwatchTraitor).toBe(true);
    expect(f['q-flag']).toBe(true);
    expect(f['q-off']).toBeUndefined();
    expect(f.hasMorvessaRing).toBeUndefined();
    // idempotent
    expect(migrateFlags(rec!.progress)).toBe(rec!.progress);
    expect(JSON.parse(JSON.stringify(rec))).toEqual(rec);
  });

  it('mergeQuestFlags copies only true flags', () => {
    const p = mergeQuestFlags(newProgress(campaign, 1), { a: true, b: false });
    expect(hasFlag(p, 'a')).toBe(true);
    expect(hasFlag(p, 'b')).toBe(false);
  });
});
