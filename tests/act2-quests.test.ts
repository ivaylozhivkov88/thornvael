import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { type SteppedQuestDef } from '../src/sidequests';
import { SteppedQuestAdapter } from '../src/sidequests-adapter';

/**
 * Act II, wave 2a: eleven stepped quests across m12–m22.
 *
 * The wave-1 pilots (sq07/sq09) live in `act2-quest-offers.test.ts`. This file holds the
 * content gate for the rest: every hunt names a family that actually stands in the zone the
 * quest unlocks in, every recovery names a real item, every giver stands in the Act II town,
 * and every quest carries before/during/after dialogue.
 */

const ROOT = resolve(__dirname, '..');
const read = <T>(path: string): T => JSON.parse(readFileSync(resolve(ROOT, path), 'utf8')) as T;

const FILES = ['side-quests.json', 'side-quests-2.json', 'side-quests-3.json', 'side-quests-4.json'];

const WAVE_2A = [
  'sq07-the-canyon-audit',
  'sq08-rubbings-in-blood',
  'sq09-the-bitter-well',
  'sq10-granary-smokers',
  'sq11-canopic-tar',
  'sq12-empty-waterskins',
  'sq29-salt-crust-beacons',
  'sq30-jawbone-wind-chimes',
  'sq31-brine-barrel-reckoning',
  'sq32-vinegar-for-highgate',
  'sq33-quartz-splinter-harvest',
  'sq34-pit-prop-timbers',
  'sq35-milestone-dispatch',
];

interface Step {
  id: string;
  kind: string;
  target: string;
  count?: number;
  trigger: { type: string; ref: string; requires_step?: string };
  journal?: string;
  next: string | null;
  reward?: { gold?: number; xp?: number; item?: string | null };
}
/** The on-disk shape: `objective` here is the quest-wide hint block, where SteppedQuestDef
 * declares a plain string, so this interface stands alone and casts at the adapter boundary. */
interface Quest {
  id: string;
  title: string;
  giver: string;
  act?: number;
  town?: string;
  unlocks_after?: string;
  briefing?: string;
  steps: Step[];
  objectives?: string[];
  objective?: { type: string; target: string; count: number };
  accept_line?: string;
  complete_line?: string;
  reward?: { gold?: number; xp?: number; item?: string | null };
}
interface MapNpc {
  id?: string;
  name: string;
}
interface MapUnit {
  family?: string;
  group?: number;
}
interface MapZone {
  id: string;
  group?: number;
}
interface MapDoc {
  units: MapUnit[];
  towns: { npcs: MapNpc[] }[];
  zones: MapZone[];
}
interface DialogueNode {
  id: string;
  npc: string;
  node: string;
  quest_id?: string;
  quest_state?: string;
  text: string;
  choices: { next: string }[];
}

const allQuests = FILES.flatMap((f) => read<Quest[]>(`public/data/content/${f}`));
const byId = new Map(allQuests.map((q) => [q.id, q]));
const wave = WAVE_2A.map((id) => byId.get(id)!);
const world = read<MapDoc>('src/worlds/act2-world.map.json');
const itemNames = new Set(
  read<{ items: { name: string }[] }>('public/data/items.json').items.map((i) => i.name),
);
const dialogues = read<DialogueNode[]>('public/data/content/npc-dialogues.json');
const townNpcIds = new Set(
  (world.towns[0]?.npcs ?? []).map((n) => n.id).filter((id): id is string => Boolean(id)),
);

/** Families standing in the zone a quest unlocks in, with how many units carry each. */
const familiesInZone = (zoneId: string): Map<string, number> => {
  const zone = world.zones.find((z) => z.id === zoneId);
  const out = new Map<string, number>();
  if (!zone || zone.group === undefined) return out;
  for (const u of world.units) {
    if (u.group !== zone.group || !u.family) continue;
    out.set(u.family, (out.get(u.family) ?? 0) + 1);
  }
  return out;
};

/** m16-wardstone-rupture -> m16 */
const zoneOf = (q: Quest): string => (q.unlocks_after ?? '').split('-')[0];

describe('Act II wave 2a — quest data', () => {
  it('ships steps for the thirteen wave-2a quests and nothing else of Act II', () => {
    const stepped = allQuests.filter((q) => q.act === 2 && (q.steps?.length ?? 0) > 0).map((q) => q.id);
    expect(stepped.sort()).toEqual([...WAVE_2A].sort());
  });

  it('keeps every quest at four steps: talk, hunt, recover, report', () => {
    for (const q of wave) {
      expect(q.steps.map((s) => s.trigger.type), `${q.id} step order`).toEqual([
        'talk_npc',
        'kill_count',
        'collect_item',
        'talk_npc',
      ]);
      expect(q.steps.map((s) => s.id)).toEqual(['step-1', 'step-2', 'step-3', 'step-4']);
    }
  });

  it('starts and ends each quest at its giver', () => {
    for (const q of wave) {
      expect(q.steps[0].trigger.ref, `${q.id} briefing`).toBe(q.giver);
      expect(q.steps[3].trigger.ref, `${q.id} turn-in`).toBe(q.giver);
      expect(q.steps[3].next).toBeNull();
      expect(q.steps[1].trigger.requires_step).toBe('step-1');
      expect(q.steps[2].trigger.requires_step).toBe('step-2');
      expect(q.steps[3].trigger.requires_step).toBe('step-3');
    }
  });

  it('gives every quest journal text for every step', () => {
    for (const q of wave) {
      for (const s of q.steps) {
        expect((s.journal ?? '').trim().length, `${q.id}.${s.id} journal`).toBeGreaterThan(15);
      }
    }
  });

  it('keeps objectives at one line per step', () => {
    for (const q of wave) {
      expect(q.objectives?.length, `${q.id} objectives`).toBe(q.steps.length);
      for (const line of q.objectives ?? []) expect(line.trim().length).toBeGreaterThan(10);
      expect((q.accept_line ?? '').trim().length, `${q.id} accept_line`).toBeGreaterThan(40);
      expect((q.complete_line ?? '').trim().length, `${q.id} complete_line`).toBeGreaterThan(40);
    }
  });
});

describe('Act II wave 2a — hunts and recoveries exist in the world', () => {
  it('hunts only families that stand in the zone the quest unlocks in, with enough of them', () => {
    const short: string[] = [];
    for (const q of wave) {
      const kill = q.steps[1];
      const families = familiesInZone(zoneOf(q));
      const have = families.get(kill.trigger.ref) ?? 0;
      const need = kill.count ?? 1;
      if (have === 0) short.push(`${q.id}: ${kill.trigger.ref} is not in ${zoneOf(q)}`);
      else if (have < need) short.push(`${q.id}: ${kill.trigger.ref} need ${need}, ${zoneOf(q)} has ${have}`);
    }
    expect(short).toEqual([]);
  });

  it('names the same family and count in the objective block', () => {
    for (const q of wave) {
      expect(q.objective).toBeDefined();
      expect(q.objective!.type).toBe('kill');
      expect(q.objective!.target).toBe(q.steps[1].trigger.ref);
      expect(q.objective!.count).toBe(q.steps[1].count);
    }
  });

  it('recovers only real items, one from the hunt', () => {
    for (const q of wave) {
      const fetch = q.steps[2];
      expect(itemNames.has(fetch.trigger.ref), `${q.id}: ${fetch.trigger.ref} is not an item`).toBe(true);
      expect(fetch.count).toBe(1);
      expect(fetch.target).toBe(fetch.trigger.ref);
    }
  });

  it('gives every quest a reward on its turn-in step', () => {
    for (const q of wave) {
      const reward = q.steps[3].reward;
      expect(reward, `${q.id} turn-in reward`).toBeDefined();
      expect(reward!.gold).toBeGreaterThan(0);
      expect(reward!.xp).toBeGreaterThan(0);
    }
  });

  it('stands every giver in the Act II town with the id the quest uses', () => {
    for (const q of wave) {
      expect(townNpcIds.has(q.giver), `${q.id} giver ${q.giver} is not in town`).toBe(true);
    }
  });

  it('points every quest at a real campaign node', () => {
    const nodes = new Set(read<{ nodes: { id: string }[] }>('public/data/campaign.json').nodes.map((n) => n.id));
    for (const q of wave) expect(nodes.has(q.unlocks_after ?? ''), `${q.id} gate`).toBe(true);
  });
});

describe('Act II wave 2a — dialogue', () => {
  it('binds before, during and after nodes to every quest', () => {
    const states = new Map<string, Set<string>>();
    for (const d of dialogues) {
      if (!d.quest_id || !d.quest_state) continue;
      if (!states.has(d.quest_id)) states.set(d.quest_id, new Set());
      states.get(d.quest_id)!.add(d.quest_state);
    }
    for (const q of wave) {
      expect([...(states.get(q.id) ?? [])].sort(), `${q.id} states`).toEqual(['after', 'before', 'during']);
    }
  });

  it('speaks the quest nodes in the giver’s own voice', () => {
    for (const q of wave) {
      const own = dialogues.filter((d) => d.quest_id === q.id);
      expect(own).toHaveLength(3);
      for (const d of own) expect(d.npc, `${q.id} ${d.node}`).toBe(q.giver);
    }
  });
});

describe('Act II wave 2a — adapter playthrough', () => {
  const cases = wave.map((q) => ({
    id: q.id,
    giver: q.giver,
    family: q.steps[1].trigger.ref,
    kills: q.steps[1].count ?? 1,
    item: q.steps[2].trigger.ref,
  }));

  for (const c of cases) {
    it(`${c.id}: offer, accept, hunt, recover, turn in`, () => {
      // One quest at a time: a giver offers one contract per conversation, so drive each
      // quest through its own adapter instead of queueing the whole giver's chain.
      const adapter = new SteppedQuestAdapter(
        [byId.get(c.id)! as unknown as SteppedQuestDef],
        undefined,
        { isUnlocked: () => true },
      );

      expect(adapter.npcMark(c.giver)).toBe('!');
      const offer = adapter.talk(c.giver);
      expect(offer?.questId).toBe(c.id);
      expect(offer?.offer).toBe(true);
      expect(adapter.getState().quests[c.id].currentStepId).toBe('step-2');

      adapter.onKillFamily(c.family, c.kills - 1);
      expect(adapter.getState().quests[c.id].currentStepId).toBe('step-2');
      adapter.onKillFamily(c.family, 1);
      expect(adapter.getState().quests[c.id].currentStepId).toBe('step-3');

      expect(adapter.getPendingCollects()).toEqual([
        { questId: c.id, stepId: 'step-3', ref: c.item, count: 1 },
      ]);
      expect(adapter.resolvePendingCollects().grants).toEqual([{ ref: c.item, count: 1 }]);
      expect(adapter.getState().quests[c.id].currentStepId).toBe('step-4');

      const turnIn = adapter.talk(c.giver);
      expect(turnIn?.questId).toBe(c.id);
      expect(adapter.isCompleted(c.id)).toBe(true);
      expect(adapter.getJournal(c.id).length).toBeGreaterThanOrEqual(3);
      expect(adapter.npcMark(c.giver)).toBeNull();
    });
  }

  it('stays locked while the zone mission is unfinished', () => {
    const adapter = new SteppedQuestAdapter(wave as unknown as SteppedQuestDef[], undefined, {
      isUnlocked: () => false,
    });
    for (const c of cases) expect(adapter.npcMark(c.giver)).toBeNull();
  });
});
