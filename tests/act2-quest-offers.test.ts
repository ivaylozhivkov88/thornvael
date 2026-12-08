import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { type SteppedQuestDef } from '../src/sidequests';
import { SteppedQuestAdapter } from '../src/sidequests-adapter';

/**
 * Act II, wave 1: the Redmarsh vertical slice. Two real givers, two stepped quests and one
 * authored zone objective on m12, driven end to end through the live content files.
 */

const ROOT = resolve(__dirname, '..');
const read = <T>(path: string): T => JSON.parse(readFileSync(resolve(ROOT, path), 'utf8')) as T;

const FILES = ['side-quests.json', 'side-quests-2.json', 'side-quests-3.json', 'side-quests-4.json'];
const act2Quests = FILES.flatMap((f) => read<SteppedQuestDef[]>(`public/data/content/${f}`)).filter(
  (q) => q.act === 2 && Array.isArray(q.steps) && q.steps.length > 0,
);

interface MapNpc {
  id?: string;
  name: string;
  x: number;
  y: number;
  text?: string;
}
interface MapUnit {
  family?: string;
  group?: number;
  bossMods?: string[];
}
interface MapZone {
  id: string;
  group?: number;
  objective?: { kind: string; label?: string; item?: number | string; unit?: number };
}
interface MapDoc {
  units: MapUnit[];
  towns: { npcs: MapNpc[] }[];
  zones: MapZone[];
}

const world = read<MapDoc>('src/worlds/act2-world.map.json');
const itemNames = new Set(
  read<{ items: { name: string }[] }>('public/data/items.json').items.map((i) => i.name),
);

const byId = new Map(act2Quests.map((q) => [q.id, q]));

/** Wave 2a added the rest of Act II, so a pilot playthrough drives its own quest alone:
 * a giver hands out one contract per conversation. */
const openAdapter = (questId: string): SteppedQuestAdapter =>
  new SteppedQuestAdapter([byId.get(questId)!], undefined, { isUnlocked: () => true });

describe('Act II wave 1 — Redmarsh quest offers', () => {
  it('ships the two pilot quests with steps', () => {
    const ids = act2Quests.map((q) => q.id);
    expect(ids).toContain('sq07-the-canyon-audit');
    expect(ids).toContain('sq09-the-bitter-well');
  });

  const cases = [
    { giver: 'npc-bram-quartermaster', quest: 'sq07-the-canyon-audit', family: 'gloom-stag', item: 'Ring of the Scribe' },
    { giver: 'npc-tull-water-seller', quest: 'sq09-the-bitter-well', family: 'glasswing', item: 'Storm Charm' },
  ] as const;

  for (const c of cases) {
    it(`${c.quest}: offer, accept, hunt, recover, turn in`, () => {
      const adapter = openAdapter(c.quest);

      expect(adapter.npcMark(c.giver)).toBe('!');
      const offer = adapter.talk(c.giver);
      expect(offer?.questId).toBe(c.quest);
      expect(offer?.offer).toBe(true);
      expect(offer?.rewards).toEqual([]);
      expect(adapter.isTaken(c.quest)).toBe(true);

      // Accepting must not hand over the quest item or pre-close anything.
      expect(adapter.getPendingCollects()).toEqual([]);
      expect(adapter.getState().quests[c.quest].currentStepId).toBe('step-2');
      expect(adapter.getState().quests[c.quest].stepCounts).toEqual({});
      expect(adapter.npcMark(c.giver)).toBeNull();

      // The hunt step closes only on real kills of a family that stands in m12.
      adapter.onKillFamily(c.family, 1);
      expect(adapter.getState().quests[c.quest].currentStepId).toBe('step-2');
      adapter.onKillFamily(c.family, 5);
      expect(adapter.getState().quests[c.quest].currentStepId).toBe('step-3');

      const pending = adapter.getPendingCollects();
      expect(pending).toEqual([{ questId: c.quest, stepId: 'step-3', ref: c.item, count: 1 }]);
      expect(adapter.resolvePendingCollects().grants).toEqual([{ ref: c.item, count: 1 }]);
      expect(adapter.getState().quests[c.quest].currentStepId).toBe('step-4');

      const turnIn = adapter.talk(c.giver);
      expect(turnIn?.questId).toBe(c.quest);
      expect(adapter.isCompleted(c.quest)).toBe(true);
      expect(adapter.getJournal(c.quest).length).toBeGreaterThanOrEqual(3);
      expect(adapter.npcMark(c.giver)).toBeNull();
      expect(adapter.talk(c.giver)).toBeNull();
    });
  }

  it('gates both pilots on the m12 campaign node', () => {
    const adapter = new SteppedQuestAdapter(act2Quests, undefined, { isUnlocked: () => false });
    for (const c of cases) {
      expect(act2Quests.find((q) => q.id === c.quest)?.unlocks_after).toBe('m12-redmarsh-border');
      expect(adapter.npcMark(c.giver)).toBeNull();
    }
  });
});

describe('Act II wave 1 — Redmarsh map wiring', () => {
  it('keeps the stitched world intact (town + m12–m23)', () => {
    expect(world.zones.map((z) => z.id)).toEqual([
      'town',
      'm12',
      'm13',
      'm14',
      'm15',
      'm16',
      'm17',
      'm18',
      'm19',
      'm20',
      'm21',
      'm22',
      'm23',
    ]);
  });

  it('places the three town givers with the ids the quests use', () => {
    const ids = new Set(world.towns[0].npcs.map((n) => n.id).filter(Boolean));
    for (const id of ['npc-bram-quartermaster', 'npc-tull-water-seller', 'npc-zahra-scholar']) {
      expect(ids.has(id), `${id} missing from the act2 town`).toBe(true);
    }
    // Ids stay kebab-case and unique, like Act I: town NPCs are `npc-*`, the field
    // givers stay in their `field-*` ids so their Act I kin keep the same naming.
    const all = world.towns[0].npcs.map((n) => n.id).filter((id): id is string => Boolean(id));
    expect(new Set(all).size).toBe(all.length);
    for (const id of all) expect(id).toMatch(/^(npc|field)-[a-z0-9]+(?:-[a-z0-9]+)+$/);
  });

  it('gives m12 a real take objective on a unit that stands in its own group', () => {
    const zone = world.zones.find((z) => z.id === 'm12');
    expect(zone?.objective).toBeDefined();
    const o = zone!.objective!;
    expect(o.kind).toBe('take');
    expect(typeof o.label).toBe('string');
    expect(o.unit).toBeGreaterThanOrEqual(0);

    const unit = world.units[o.unit!];
    expect(unit).toBeDefined();
    expect(unit.group).toBe(zone!.group);
    expect(unit.family).toBeTruthy();
    expect(itemNames.has(String(o.item)) || typeof o.item === 'number').toBe(true);
  });

  it('points every pilot kill step at a family that stands in m12', () => {
    const m12 = world.zones.find((z) => z.id === 'm12')!;
    const families = new Set(
      world.units.filter((u) => u.group === m12.group && u.family).map((u) => u.family as string),
    );
    // Wave 2a's quests hunt their own zones; this guard still covers the m12 pilots.
    for (const id of ['sq07-the-canyon-audit', 'sq09-the-bitter-well']) {
      const q = act2Quests.find((x) => x.id === id)!;
      for (const step of q.steps) {
        if (step.trigger.type === 'kill_count') {
          expect(families.has(step.trigger.ref), `${q.id} hunts ${step.trigger.ref}, not in m12`).toBe(true);
        }
      }
    }
  });
});
