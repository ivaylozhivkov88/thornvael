import { describe, expect, it } from 'vitest';
import { DEFAULT_STORY_FLAGS, getActiveDialogueLines, type StoryFlags } from '../src/story-complete';
import { migrateFlags, setFlag } from '../src/campaign-flags';
import { newProgress, parseCampaign } from '../src/campaign';
import campaignRaw from '../public/data/campaign.json';

const SCENE = 'mq2_02_twin_passes_intel';
const ids = (f: StoryFlags) => getActiveDialogueLines(SCENE, f).map((l) => l.id);

describe('Act I choices have later effects (plan-14 3.1)', () => {
  it('sparing the Ravenwatch traitor unlocks his Act II line; executing does not', () => {
    const spared = ids({ ...DEFAULT_STORY_FLAGS, sparedRavenwatchTraitor: true });
    const executed = ids({ ...DEFAULT_STORY_FLAGS, sparedRavenwatchTraitor: false });
    expect(spared).toContain('mq2_02_l2_traitor');
    expect(executed).not.toContain('mq2_02_l2_traitor');
  });

  it('the registry flag survives migration and still drives the same line', () => {
    const c = parseCampaign(campaignRaw);
    const p = migrateFlags(setFlag(newProgress(c, 1), 'sparedRavenwatchTraitor', true));
    const story = { ...DEFAULT_STORY_FLAGS, sparedRavenwatchTraitor: !!p.flags?.sparedRavenwatchTraitor };
    expect(ids(story)).toContain('mq2_02_l2_traitor');
  });
});
