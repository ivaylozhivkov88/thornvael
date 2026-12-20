import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { CampaignNode } from '../src/campaign';
import type { MapDoc } from '../src/mapdoc';
import { ALL_UNIQUE_ARTIFACTS, jsonUnique } from '../src/sim/affixes';
import { Slot } from '../src/sim/item-types';
import { zoneIdForNode } from '../src/world-zones';

const ROOT = resolve(__dirname, '..');
const content = resolve(ROOT, 'public', 'data', 'content');
const REWARD_ACTS = new Set(['giveMoney', 'giveXp', 'addItem', 'giveItem', 'dropGold']);

/**
 * Campaign missions play on the act's single stitched world, so a mission's reward is granted by its
 * zone's `enter-<zone>` trigger. The per-mission maps were folded into those triggers with their
 * gold and item rewards preserved (gold piles become a one-off payout on entering the zone).
 */
const campaign = JSON.parse(readFileSync(resolve(ROOT, 'public', 'data', 'campaign.json'), 'utf8')) as {
  nodes: CampaignNode[];
};
const worlds: MapDoc[] = [1, 2, 3, 4].map(
  (act) => JSON.parse(readFileSync(resolve(ROOT, 'src', 'worlds', `act${act}-world.map.json`), 'utf8')) as MapDoc,
);

function rewardCount(node: CampaignNode): number {
  const act = (node.act ?? 1) as 1 | 2 | 3 | 4;
  const doc = worlds[act - 1];
  const zoneId = zoneIdForNode(
    node,
    (doc.zones ?? []).map((z) => z.id),
  );
  const trigger = (doc.triggers ?? []).find((t) => t.id === `enter-${zoneId}`);
  if (!trigger) throw new Error(`no enter-${zoneId} trigger in act${act}-world`);
  return (trigger.acts ?? []).filter((a) => REWARD_ACTS.has(a.k)).length;
}

/**
 * Missions known to still lack a scripted reward (plan-14 item 11). Shrink this list as rewards are added;
 * the test fails both for a new gap and for a listed mission that now has a reward.
 */
const KNOWN_REWARD_GAPS: readonly number[] = [27, 29, 37, 38, 39, 40, 42, 43, 44, 45, 46];

describe('every mission has a reward', () => {
  const gaps = campaign.nodes
    .filter((n) => n.kind === 'mission')
    .filter((n) => rewardCount(n) === 0)
    .map((n) => Number(/^m(\d{2})/.exec(n.id)?.[1]))
    .sort((a, b) => a - b);

  it('lists the missions with no scripted reward exactly', () => {
    expect(gaps).toEqual(KNOWN_REWARD_GAPS);
  });
});

describe('unique item pools', () => {
  it('uses the declared slot of content-only chronicle reward bases', () => {
    expect(jsonUnique('uniq-copper-grounding-ring')?.def.slot).toBe(Slot.Ring);
    expect(jsonUnique('uniq-alder-flatbow')?.def.slot).toBe(Slot.Weapon);
    expect(jsonUnique('uniq-watchmans-arming-sword')?.def.slot).toBe(Slot.Weapon);
    expect(jsonUnique('uniq-flintbound-cuirass')?.def.slot).toBe(Slot.Armor);
    expect(jsonUnique('uniq-leaden-parish-amulet')?.def.slot).toBe(Slot.Amulet);
  });
  it('uniques.json, uniques-2.json and uniques-3.json all resolve through jsonUnique', () => {
    let total = 0;
    for (const f of ['uniques.json', 'uniques-2.json', 'uniques-3.json']) {
      const list = JSON.parse(readFileSync(resolve(content, f), 'utf8')) as { id: string }[];
      expect(list.length, f).toBeGreaterThan(0);
      for (const u of list) {
        expect(jsonUnique(u.id), u.id).toBeDefined();
        total++;
      }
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
