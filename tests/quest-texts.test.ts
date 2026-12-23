import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { GameMap } from '../src/map';
import { jsonUnique } from '../src/sim/affixes';
import { Kind } from '../src/sim/combat';
import { createHero } from '../src/sim/hero';
import { getItemDef, itemId } from '../src/sim/items';
import { Sim } from '../src/sim/sim';
import {
  advanceQuestStep,
  createQuestRuntimeState,
  type GrantedStepReward,
  type QuestTriggerType,
  type SteppedQuestDef,
} from '../src/sidequests';
import { grantSteppedQuestRewards } from '../src/sidequests-rewards';

interface QuestReward {
  gold?: number;
  xp?: number;
  item?: string | null;
  flag?: string | null;
}

interface QuestStep {
  id: string;
  kind: string;
  target: string;
  count?: number;
  trigger: { type: string; ref: string; requires_step?: string; sets_flag?: string };
  journal: string;
  next: string | string[] | null;
  reward?: QuestReward;
}

interface QuestDef {
  id: string;
  act?: number;
  town?: string;
  giver: string;
  title: string;
  unlocks_after?: string;
  accept_line?: string;
  complete_line?: string;
  reward?: QuestReward;
  steps?: QuestStep[];
}

const CONTENT_DIR = resolve(__dirname, '..', 'public', 'data', 'content');

function read<T>(name: string): T {
  return JSON.parse(readFileSync(resolve(CONTENT_DIR, name), 'utf8')) as T;
}

const SIDE_QUEST_FILES = ['side-quests.json', 'side-quests-2.json', 'side-quests-3.json', 'side-quests-4.json'];
const allSideQuests = SIDE_QUEST_FILES.flatMap((f) => read<QuestDef[]>(f));
const sideQuests3 = read<QuestDef[]>('side-quests-3.json');

/**
 * Promised rewards for the four Act 1 side quests that closed the chain
 * (sq62-sq65). Each unique already existed in uniques-3.json, but the data
 * only paid gold/XP while the NPC lines promised the item.
 */
const PROMISED_REWARDS: Record<string, { item: string; name: RegExp; line: RegExp }> = {
  'sq62-kiln-row-reliquary': { item: 'uniq-briar-stalker-hood', name: /Thicket Cap/i, line: /\bcap\b/i },
  'sq63-peat-cut-hounds': { item: 'uniq-willow-snare-bow', name: /Willow-Creek String/i, line: /\b(bow|string)\b/i },
  'sq64-pilgrim-past-the-ford': { item: 'uniq-ford-wader-greaves', name: /Silt-Plodder Boots/i, line: /\b(waders|greaves)\b/i },
  'sq65-tithe-vault-seals': { item: 'uniq-granary-tithe-seal', name: /Tithe-Vault Signet/i, line: /\bsignet\b/i },
};

function isAct1Quest(q: QuestDef): boolean {
  return (
    q.act === 1 ||
    q.town === 'town-thornwick' ||
    Boolean(q.unlocks_after && /^m(0[1-9]|10|11)\b/.test(q.unlocks_after)) ||
    /^sq-m(0[1-9]|10|11)\b/.test(q.id)
  );
}

describe('sq62-sq65 promised rewards are paid in data', () => {
  it('pins the four quests and their matching Act 1 uniques', () => {
    for (const [questId, expected] of Object.entries(PROMISED_REWARDS)) {
      const quest = sideQuests3.find((q) => q.id === questId);
      expect(quest, questId).toBeDefined();
      expect(quest!.act, `${questId} act`).toBe(1);

      const unique = jsonUnique(expected.item);
      expect(unique, `${questId} unique ${expected.item}`).toBeDefined();
      expect(unique!.def.name).toMatch(expected.name);
      expect(itemId(unique!.base), `${questId} base ${unique!.base}`).toBeGreaterThanOrEqual(0);
    }
  });

  it('puts the promised item on the quest reward and every terminal step', () => {
    for (const [questId, expected] of Object.entries(PROMISED_REWARDS)) {
      const quest = sideQuests3.find((q) => q.id === questId)!;
      expect(quest.reward?.item, `${questId} quest reward item`).toBe(expected.item);

      const terminal = (quest.steps ?? []).filter((s) => s.next === null);
      expect(terminal.length, `${questId} terminal steps`).toBeGreaterThanOrEqual(1);
      for (const step of terminal) {
        expect(step.reward?.item, `${questId}.${step.id} terminal reward item`).toBe(expected.item);
      }
    }
  });

  it('keeps the accept/complete lines aligned with the item that is granted', () => {
    for (const [questId, expected] of Object.entries(PROMISED_REWARDS)) {
      const quest = sideQuests3.find((q) => q.id === questId)!;
      const text = `${quest.accept_line ?? ''} ${quest.complete_line ?? ''}`;
      expect(text, `${questId} promises the item in its lines`).toMatch(expected.line);
    }
  });

  it('grants the promised unique once per completion branch through the runtime', () => {
    for (const [questId, expected] of Object.entries(PROMISED_REWARDS)) {
      const quest = sideQuests3.find((q) => q.id === questId)!;
      const hasChoice = (quest.steps ?? []).some((s) => Array.isArray(s.next));
      const branches = hasChoice ? [0, 1] : [0];
      const uniqueName = jsonUnique(expected.item)!.def.name;

      for (const choiceIdx of branches) {
        const state = createQuestRuntimeState([quest as unknown as SteppedQuestDef]);
        const stepById = new Map((quest.steps ?? []).map((s) => [s.id, s]));
        const granted: GrantedStepReward[] = [];
        let guard = 0;

        while (!state.quests[quest.id].completed && guard < 20) {
          guard++;
          const curId = state.quests[quest.id].currentStepId;
          expect(curId, `${questId} current step`).not.toBeNull();
          const step = stepById.get(curId!)!;
          const res = advanceQuestStep(state, quest.id, {
            type: step.trigger.type as QuestTriggerType,
            ref: step.trigger.ref,
            count: step.count ?? 1,
            choiceIndex: choiceIdx,
          });
          expect(res.advanced, `${questId}.${step.id} branch ${choiceIdx}`).toBe(true);
          if (res.grantedReward) granted.push(res.grantedReward);
        }

        expect(state.quests[quest.id].completed, `${questId} completed`).toBe(true);
        const itemRewards = granted.filter((r) => r.item);
        expect(itemRewards, `${questId} branch ${choiceIdx} item rewards`).toHaveLength(1);
        expect(itemRewards[0].item).toBe(expected.item);

        // The same reward result really lands in the hero's pack as the unique.
        const sim = new Sim(field(), 7, [0, 1], { kinds: [Kind.Mage, Kind.Golem], combat: true });
        sim.place(0, 5, 5);
        sim.place(1, 20, 20);
        createHero(sim, 0, 1, false, 1);
        const applied = grantSteppedQuestRewards(sim, [
          { advanced: true, completedQuest: true, stepId: null, grantedReward: itemRewards[0], questId: quest.id },
        ]);
        expect(applied.items).toEqual([uniqueName]);
        expect(sim.hero!.inv.some((slot) => getItemDef(slot.item)?.name === uniqueName)).toBe(true);
      }
    }
  });
});

function field(w = 24, h = 24): GameMap {
  return {
    w,
    h,
    terrain: new Uint8Array(w * h),
    height: new Uint8Array(w * h),
    blocked: new Uint8Array(w * h),
    objects: [],
    light: new Uint8Array(w * h).fill(200),
  };
}

describe('Act 1 quest counts in data', () => {
  it('has exactly 11 main quests in campaign.json Act 1 (12 nodes incl. the town hub)', () => {
    const campaign = JSON.parse(readFileSync(resolve(CONTENT_DIR, '..', 'campaign.json'), 'utf8')) as {
      acts: string[];
      nodes: Array<{ id: string; act: number }>;
    };
    expect(campaign.acts).toHaveLength(4);
    const act1Nodes = campaign.nodes.filter((n) => n.act === 1);
    const main = act1Nodes.filter((n) => /^m\d/.test(n.id));
    const towns = act1Nodes.filter((n) => /^town-/.test(n.id));
    expect(main.map((n) => n.id)).toEqual([
      'm01-blood-at-the-ford',
      'm02-whispers-in-the-fen',
      'm03-nightfall-at-ravenwatch',
      'm04-the-sunken-sanctum',
      'm05-lantern-passage',
      'm06-greywood-supply',
      'm07-split-vanguard',
      'm08-alder-bridge',
      'm09-ironhide-hunt',
      'm10-undervault-links',
      'm11-ashbrook-retreat',
    ]);
    expect(towns.map((n) => n.id)).toEqual(['town-thornwick']);
    expect(main).toHaveLength(11);
    expect(act1Nodes).toHaveLength(12);
  });

  it('has exactly 13 side quests in Act 1 across side-quests*.json', () => {
    const act1 = allSideQuests.filter(isAct1Quest);
    const ids = act1.map((q) => q.id).sort();
    expect(ids).toHaveLength(13);
    expect(new Set(ids).size).toBe(13);
    expect(ids).toEqual([
      'sq50-peat-spade-salvage',
      'sq51-cellar-tally-books',
      'sq53-crosscut-blades',
      'sq54-sleet-cairn-oil',
      'sq56-green-slag-cullets',
      'sq57-turnip-ditch-relics',
      'sq59-two-pence-short',
      'sq60-iron-for-the-muster',
      'sq61-see-them-past-the-stakes',
      'sq62-kiln-row-reliquary',
      'sq63-peat-cut-hounds',
      'sq64-pilgrim-past-the-ford',
      'sq65-tithe-vault-seals',
    ]);
    for (const q of act1) {
      expect(Array.isArray(q.steps), `${q.id} steps`).toBe(true);
      expect(q.steps!.length, `${q.id} steps length`).toBeGreaterThanOrEqual(3);
    }
  });
});

describe('ready authored texts are present in data (no placeholders)', () => {
  it('keeps loading tips, item flavor, boss dialogue and achievements populated', () => {
    const tips = read<Array<{ text: string }>>('loading-tips.json');
    expect(tips.length).toBeGreaterThanOrEqual(120);
    expect(tips.every((t) => t.text.trim().length > 10 && !/TODO|placeholder|TBD/i.test(t.text))).toBe(true);

    const flavor = read<Record<string, { flavor?: string; inspect?: string }>>('item-flavor.json');
    expect(Object.keys(flavor).length).toBeGreaterThanOrEqual(200);
    expect(Object.values(flavor).every((v) => (v.flavor ?? '').trim().length > 5)).toBe(true);

    const achievements = read<unknown[]>('achievements.json');
    expect(achievements.length).toBeGreaterThanOrEqual(50);

    const bossDialogue = read<unknown>('boss-dialogue.json');
    expect(JSON.stringify(bossDialogue).length).toBeGreaterThan(1000);
  });
});
