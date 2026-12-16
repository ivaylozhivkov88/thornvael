import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { type SteppedQuestDef } from '../src/sidequests';
import { SteppedQuestAdapter } from '../src/sidequests-adapter';

const ROOT = resolve(__dirname, '..');
const read = <T>(p: string): T => JSON.parse(readFileSync(resolve(ROOT, p), 'utf8')) as T;
const quests = read<SteppedQuestDef[]>('public/data/content/side-quests-4.json').filter((q) => q.act === 4);
const ids = quests.map((q) => q.id).sort();

interface MapUnit { family?: string; group?: number }
interface MapDoc { units: MapUnit[]; zones: { id: string; group?: number }[] }
const world = read<MapDoc>('src/worlds/act4-world.map.json');
const fieldNpcs = new Set(read<{ id: string; act: number }[]>('public/data/content/field-npcs.json').filter((n) => n.act === 4).map((n) => n.id));
const itemNames = new Set(read<{ items: { name: string }[] }>('public/data/items.json').items.map((i) => i.name));
const campaign = read<{ nodes: { id: string; act?: number; kind?: string }[] }>('public/data/campaign.json');
const act4Missions = new Set(campaign.nodes.filter((n) => n.act === 4 && n.kind === 'mission').map((n) => n.id));

const MISSION_BY_ID: Record<string, string> = {
  'sq-m36-beacon-cairns': 'm36-heartland-march',
  'sq-m37-grounded-rods': 'm37-shattered-beacons',
  'sq-m38-mortar-barrels': 'm38-besieged-wall',
  'sq-m39-dropped-codices': 'm39-flight-of-malrik',
  'sq-m40-leysalt-stores': 'm40-twofold-assault',
  'sq-m41-golem-cores': 'm41-gauntlet-of-iron',
  'sq-m42-slag-sluices': 'm42-outer-rampart',
  'sq-m43-signal-towers': 'm43-three-roads-siege',
  'sq-m44-warden-tablets': 'm44-threshold-choice',
  'sq-m45-fractured-resonators': 'm45-crown-of-order',
  'sq-m46-quench-braziers': 'm46-ember-reckoning',
};

const openAdapter = (quest: SteppedQuestDef): SteppedQuestAdapter =>
  new SteppedQuestAdapter([quest], undefined, { isUnlocked: () => true });

describe('T-035 piece 4: the eleven Act IV side quests are playable stepped quests', () => {
  it('ships exactly the eleven sq-m36..sq-m46 quests with unlocked campaign nodes', () => {
    expect(ids).toEqual(Object.keys(MISSION_BY_ID).sort());
    for (const q of quests) {
      expect(q.unlocks_after, q.id).toBe(MISSION_BY_ID[q.id]);
      expect(act4Missions.has(q.unlocks_after!), q.id).toBe(true);
      expect(fieldNpcs.has(q.giver ?? ''), `${q.id} giver ${q.giver}`).toBe(true);
      expect(q.steps, q.id).toHaveLength(4);
    }
  });

  it('uses real Act IV enemy families in the mission zone and real item names, with clean journals', () => {
    for (const q of quests) {
      const node = MISSION_BY_ID[q.id];
      const zoneId = node.slice(0, 3);
      const zone = world.zones.find((z) => z.id === zoneId);
      expect(zone, `${q.id} zone ${zoneId}`).toBeDefined();
      const kill = q.steps[1];
      expect(kill.trigger.type, q.id).toBe('kill_count');
      expect(['kill_count', 'collect_item'].includes(kill.trigger.type), q.id).toBe(true);
      const families = new Set(world.units.filter((u) => u.group === zone!.group).map((u) => u.family).filter(Boolean));
      expect(families.has(kill.target), `${q.id} kill family ${kill.target}`).toBe(true);
      expect(kill.count ?? 0, q.id).toBeGreaterThanOrEqual(3);
      const fetchStep = q.steps[2];
      expect(fetchStep.trigger.type, q.id).toBe('collect_item');
      expect(itemNames.has(fetchStep.target), `${q.id} item ${fetchStep.target}`).toBe(true);
      for (const step of q.steps) {
        expect(step.journal.length, `${q.id} ${step.id}`).toBeGreaterThan(30);
        expect(step.journal, `${q.id} ${step.id} raw id`).not.toMatch(/npc-|field-|z4-|m3\d-|m4\d-|undefined|\bnull\b/i);
      }
      expect(q.steps[0].journal, q.id).not.toMatch(/I took up/i);
      expect(q.steps[3].trigger, q.id).toMatchObject({ type: 'talk_npc', ref: q.giver, requires_step: 'step-3' });
    }
  });

  for (const q of quests) {
    it(`${q.id}: offer, hunt, recover, turn in`, () => {
      const adapter = openAdapter(q);
      const giver = q.giver!;
      expect(adapter.npcMark(giver)).toBe('!');
      const offer = adapter.talk(giver);
      expect(offer?.questId).toBe(q.id);
      expect(offer?.offer).toBe(true);
      expect(adapter.isTaken(q.id)).toBe(true);
      expect(adapter.getState().quests[q.id].currentStepId).toBe('step-2');
      expect(adapter.npcMark(giver)).toBeNull();

      const family = q.steps[1].target;
      const count = q.steps[1].count ?? 1;
      adapter.onKillFamily(family, 1);
      expect(adapter.getState().quests[q.id].currentStepId).toBe('step-2');
      adapter.onKillFamily(family, count - 1);
      expect(adapter.getState().quests[q.id].currentStepId).toBe('step-3');

      const pending = adapter.getPendingCollects();
      expect(pending).toEqual([{ questId: q.id, stepId: 'step-3', ref: q.steps[2].target, count: 1 }]);
      expect(adapter.resolvePendingCollects().grants).toEqual([{ ref: q.steps[2].target, count: 1 }]);
      expect(adapter.getState().quests[q.id].currentStepId).toBe('step-4');

      const turnIn = adapter.talk(giver);
      expect(turnIn?.questId).toBe(q.id);
      expect(adapter.isCompleted(q.id)).toBe(true);
      expect(adapter.getJournal(q.id).length).toBeGreaterThanOrEqual(3);
      expect(adapter.npcMark(giver)).toBeNull();
      expect(adapter.talk(giver)).toBeNull();
    });
  }
});
