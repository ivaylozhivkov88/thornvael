import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * The three Thornwick hub quests frozen in .planning/THORNWICK-QUESTS-3.md.
 * They are the only Act I quests that never send the player to a mission map:
 * every step must work from the town hub and the field waypoints.
 */

interface Step {
  id: string;
  kind: string;
  count?: number;
  trigger: { type: string; ref: string };
  reward?: { item?: string | null };
}

interface Quest {
  id: string;
  act?: number;
  giver: string;
  steps?: Step[];
  reward?: { item?: string | null };
}

const ROOT = resolve(__dirname, '..');
const read = <T>(path: string): T => JSON.parse(readFileSync(resolve(ROOT, path), 'utf8')) as T;

const HUB_IDS = [
  'sq59-two-pence-short',
  'sq60-iron-for-the-muster',
  'sq61-see-them-past-the-stakes',
];
const ALLOWED_KINDS = new Set(['talk', 'kill', 'choice', 'escort']);

const quests = ['side-quests.json', 'side-quests-2.json', 'side-quests-3.json', 'side-quests-4.json']
  .flatMap((f) => read<Quest[]>(`public/data/content/${f}`));
const hub = quests.filter((q) => HUB_IDS.includes(q.id));

const world = read<{
  units: { family?: string }[];
  towns: { npcs: { id?: string }[] }[];
}>('src/worlds/act1-world.map.json');
const townNpcs = new Set(
  (world.towns[0]?.npcs ?? []).map((n) => n.id).filter((id): id is string => Boolean(id)),
);
const fieldNpcs = new Set(read<{ id: string }[]>('public/data/content/field-npcs.json').map((n) => n.id));

const familyCounts = new Map<string, number>();
for (const unit of world.units) {
  if (unit.family) familyCounts.set(unit.family, (familyCounts.get(unit.family) ?? 0) + 1);
}

const uniqueIds = new Set(
  ['uniques.json', 'uniques-2.json', 'uniques-3.json', 'uniques-act1-chronicle.json']
    .flatMap((f) => read<{ id: string }[]>(`public/data/content/${f}`))
    .map((u) => u.id),
);

describe('Thornwick hub quests', () => {
  it('ships exactly the three frozen hub quest ids', () => {
    expect(hub.map((q) => q.id).sort()).toEqual([...HUB_IDS].sort());
  });

  it('uses only talk, kill, choice and escort steps', () => {
    for (const q of hub) {
      for (const step of q.steps ?? []) {
        expect(ALLOWED_KINDS.has(step.kind), `${q.id}.${step.id} kind ${step.kind}`).toBe(true);
      }
    }
  });

  it('hunts only families that really exist in the Act I world, in the requested quantity', () => {
    for (const q of hub) {
      for (const step of q.steps ?? []) {
        if (step.kind !== 'kill' && step.trigger.type !== 'kill_count') continue;
        const have = familyCounts.get(step.trigger.ref) ?? 0;
        expect(have, `${q.id} ${step.trigger.ref}: need ${step.count ?? 1}, world has ${have}`).toBeGreaterThanOrEqual(
          step.count ?? 1,
        );
      }
    }
  });

  it('pays only reward items that exist in the unique catalogues', () => {
    for (const q of hub) {
      const items = [
        q.reward?.item,
        ...(q.steps ?? []).map((step) => step.reward?.item),
      ].filter((id): id is string => Boolean(id));
      for (const item of items) {
        expect(uniqueIds.has(item), `${q.id} unknown reward item ${item}`).toBe(true);
      }
    }
  });

  it('places every giver in the town zone or the Act I field roster', () => {
    for (const q of hub) {
      expect(townNpcs.has(q.giver) || fieldNpcs.has(q.giver), `${q.id} giver ${q.giver}`).toBe(true);
    }
  });
});
