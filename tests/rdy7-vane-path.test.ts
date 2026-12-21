import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SteppedQuestAdapter, isEscortSafePlace } from '../src/sidequests-adapter';
import type { SteppedQuestDef } from '../src/sidequests';

const ROOT = resolve(__dirname, '..');
const read = <T>(path: string): T => JSON.parse(readFileSync(resolve(ROOT, path), 'utf8')) as T;
const defs = ['side-quests.json', 'side-quests-2.json', 'side-quests-3.json', 'side-quests-4.json']
  .flatMap((file) => read<SteppedQuestDef[]>(`public/data/content/${file}`))
  .filter((quest) => quest && typeof quest.id === 'string' && Array.isArray(quest.steps) && quest.steps.length > 0);
const mainSrc = readFileSync(resolve(ROOT, 'src/main.ts'), 'utf8');

describe('RDY7: Corporal Vane escort path (sq50-peat-spade-salvage)', () => {
  it('town node with regions is only safe inside its town/post regions', () => {
    // Inside the town region: safe, the escort tether pauses.
    expect(
      isEscortSafePlace({
        insideTown: false,
        isTownNode: true,
        hasRegions: true,
        region: { zone: 'town', name: 'town/town-thornwick' },
        nearWaypoint: false,
      }),
    ).toBe(true);
    // Outside all regions in an act world opened on a town node: field, escort arms.
    expect(
      isEscortSafePlace({
        insideTown: false,
        isTownNode: true,
        hasRegions: true,
        region: null,
        nearWaypoint: false,
      }),
    ).toBe(false);
    expect(
      isEscortSafePlace({
        insideTown: false,
        isTownNode: true,
        hasRegions: true,
        region: { zone: 'm01-outskirts', name: 'Thornwick Outskirts' },
        nearWaypoint: false,
      }),
    ).toBe(false);
    expect(
      isEscortSafePlace({
        insideTown: false,
        isTownNode: false,
        hasRegions: true,
        region: { zone: 'x', name: 'post' },
        nearWaypoint: false,
      }),
    ).toBe(true);
    expect(
      isEscortSafePlace({
        insideTown: false,
        isTownNode: false,
        hasRegions: true,
        region: null,
        nearWaypoint: true,
      }),
    ).toBe(true);
    expect(
      isEscortSafePlace({
        insideTown: true,
        isTownNode: false,
        hasRegions: true,
        region: null,
        nearWaypoint: false,
      }),
    ).toBe(true);
    // A standalone town map without regions stays safe everywhere.
    expect(
      isEscortSafePlace({
        insideTown: false,
        isTownNode: true,
        hasRegions: false,
        region: null,
        nearWaypoint: false,
      }),
    ).toBe(true);
  });

  it('sq50 accepts at Vane, arms only after leaving the town region, completes on return, pays once', () => {
    const adapter = new SteppedQuestAdapter(defs, undefined, { isUnlocked: () => false });
    const offer = adapter.talk('field-willow-deserter');
    expect(offer?.offer).toBe(true);
    expect(offer?.questId).toBe('sq50-peat-spade-salvage');
    // Returning while still in town never closes the escort.
    expect(adapter.onEscortSafe('field-willow-deserter')).toEqual([]);
    adapter.onLeaveSafeZone();
    expect(adapter.onEscortSafe('field-willow-deserter').length).toBeGreaterThan(0);
    const done = adapter.talk('field-willow-deserter');
    expect(done?.questId).toBe('sq50-peat-spade-salvage');
    expect(adapter.isCompleted('sq50-peat-spade-salvage')).toBe(true);
    expect(done?.rewards).toHaveLength(1);
    expect(done?.rewards[0]).toMatchObject({ gold: 90, xp: 265, item: 'uniq-alder-flatbow' });
  });

  it('main.ts uses the region-aware escort safe check', () => {
    expect(mainSrc).toContain('isEscortSafePlace({');
    expect(mainSrc).not.toContain('if (isTownNode || sim.town.inside >= 0) return true;');
  });

  it('showQuestTalk does not queue a second reward command (onAdvance already granted it)', () => {
    expect(mainSrc).not.toContain('queue({ type: "reward"');
  });
});
