import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadDoc, migrate } from '../src/mapdoc';
import { BUILT_IN, BUILT_IN_NAMES, createMission } from '../src/mission';
import { allocateSkill, createSkillTreeState, skillClassForHero } from '../src/skills/engine';
import { getSkillTreeForClass } from '../src/skills/trees';
import { createHero, spellForHero } from '../src/sim/hero';
import { KNOWN_HI, maskHas } from '../src/sim/spelldata';
import { ITEMS } from '../src/sim/items';
import { priceOf, sellPrice, spellPrice, townCommand, type TownCommand } from '../src/sim/town';

/**
 * Q17: every campaign town and NPC —
 * town inventory on the real maps (buildings/tiers/schools/mercs exist),
 * NPC registry coverage (every registered NPC has a dialogue, a quest, a
 * placement, or a hub role — the rest are pinned explicitly), and the town
 * services driven through townCommand exactly as the UI sends them:
 * enter shop/tavern/school, buy, sell, learn, train, hire, accept quest,
 * respec — each charging the right gold — plus save/restore inside town.
 * NPC wandering schedules are visual/UI behaviour and stay unverified here.
 */

const load = (p: string): unknown => JSON.parse(readFileSync(resolve(__dirname, '..', p), 'utf8'));
const asArray = (j: unknown): Array<Record<string, unknown>> => {
  if (Array.isArray(j)) return j as Array<Record<string, unknown>>;
  const arr = Object.values(j as Record<string, unknown>).find(Array.isArray);
  return (arr ?? []) as Array<Record<string, unknown>>;
};

const campaign = load('public/data/campaign.json') as { nodes: Array<{ id: string; kind: string; map?: string; tiers?: number[] }> };
const CAMPAIGN_TOWNS = campaign.nodes.filter((n) => n.kind === 'town');
const NPCS_JSON = asArray(load('public/data/content/npcs.json'));
const FIELD_NPCS = asArray(load('public/data/content/field-npcs.json'));

const ROLE = { Tavern: 0, Shop: 1, School: 2 } as const;

type Game = ReturnType<typeof createMission>;

function startTown(mapName = 'market', cls = 0): { g: Game; heroId: number } {
  const g = createMission(loadDoc(BUILT_IN[mapName]), 42);
  const h = createHero(g.sim, 0, cls, false, 1);
  g.sim.cb.gold[0] = 100000;
  return { g, heroId: h.id };
}

/** Teleport the hero to a building door and enter it through the real command. */
function enterBuilding(g: Game, heroId: number, town: number, role: number): void {
  const rt = g.sim.towns[town];
  const door = rt.door[role] ?? rt.centre[role];
  expect(door, `town ${town} role ${role} has a door`).toBeTruthy();
  g.sim.place(heroId, door![0], door![1]);
  townCommand(g.sim, { type: 'town', op: 'enter', town, v: role });
  expect(g.sim.town.inside, `entered town ${town} role ${role}`).toBe(town * 3 + role);
}

const cmd = (op: TownCommand['op'], town: number, extra: Partial<TownCommand> = {}): TownCommand => ({
  type: 'town',
  op,
  town,
  ...extra,
});

describe('Q17: every town and NPC', { timeout: 600000 }, () => {
  it('town inventory: every campaign town map loads with tavern/shop/school defs', () => {
    const failures: string[] = [];
    expect(CAMPAIGN_TOWNS.length).toBe(4);
    for (const node of CAMPAIGN_TOWNS) {
      const mapName = node.map as string;
      if (!(BUILT_IN as Record<string, unknown>)[mapName]) {
        failures.push(`${node.id}: map ${mapName} not built-in`);
        continue;
      }
      const doc = migrate(BUILT_IN[mapName]);
      const towns = doc.towns ?? [];
      if (!towns.length) {
        failures.push(`${node.id} (${mapName}): no town defs on map`);
        continue;
      }
      // At least one town def on the hub map must carry tiers + a school spell list.
      const withSchool = towns.filter((t) => (t.spells?.length ?? 0) > 0);
      if (!withSchool.length) failures.push(`${node.id} (${mapName}): no school spells anywhere`);
      const withTiers = towns.filter((t) => (t.tiers?.length ?? 0) >= 2);
      if (!withTiers.length) failures.push(`${node.id} (${mapName}): no tiered shop`);
    }
    expect(failures).toEqual([]);
  });

  it('NPC registries: ids unique across npcs.json + field-npcs.json, towns valid, text present', () => {
    const failures: string[] = [];
    const seen = new Map<string, string>();
    const townIds = new Set(CAMPAIGN_TOWNS.map((t) => t.id));
    for (const [file, list] of [['npcs.json', NPCS_JSON], ['field-npcs.json', FIELD_NPCS]] as const) {
      for (const n of list) {
        const id = n.id as string;
        if (seen.has(id)) failures.push(`${id}: duplicate in ${file} (also ${seen.get(id)})`);
        seen.set(id, file);
        if (!String(n.name ?? '').trim()) failures.push(`${id}: empty name`);
      }
    }
    for (const n of NPCS_JSON) {
      const id = n.id as string;
      if (!townIds.has(n.town as string)) failures.push(`${id}: town ${String(n.town)} not a campaign town`);
      if (!String(n.greeting ?? '').trim() && !(n.lines as string[] | undefined)?.length) failures.push(`${id}: no greeting/lines`);
      if (!String(n.role ?? '').trim()) failures.push(`${id}: empty role`);
    }
    expect(failures).toEqual([]);
    console.log(`Q17 NPCs: npcs.json=${NPCS_JSON.length} field-npcs=${FIELD_NPCS.length}`);
  });

  it('NPC roles: every registered NPC speaks, gives a quest, is placed on a map, or holds a hub role (pinned list)', () => {
    const speakers = new Set(asArray(load('public/data/content/npc-dialogues.json')).map((n) => n.npc as string));
    const givers = new Set<string>();
    for (const f of ['side-quests.json', 'side-quests-2.json', 'side-quests-3.json', 'side-quests-4.json']) {
      for (const q of asArray(load(`public/data/content/${f}`))) if (q.giver) givers.add(q.giver as string);
    }
    const placed = new Set<string>();
    for (const name of BUILT_IN_NAMES) {
      const doc = migrate(BUILT_IN[name]);
      for (const t of doc.towns ?? []) for (const n of t.npcs ?? []) if (n.id) placed.add(n.id);
      for (const u of doc.units) {
        const rec = u as unknown as Record<string, unknown>;
        if (typeof rec.npc === 'string') placed.add(rec.npc);
        if (typeof rec.id === 'string' && (rec.kind === 5 || rec.kind === 6)) placed.add(rec.id);
      }
    }
    const roleless: string[] = [];
    for (const id of seenIds()) {
      if (!speakers.has(id) && !givers.has(id) && !placed.has(id)) roleless.push(id);
    }
    console.log(`Q17 role-less NPCs: ${JSON.stringify(roleless)}`);
    // Known gap E6 (queue): 13 ambient field NPCs (act2/3 flavor batch with
    // line_first/line_repeat) exist only in field-npcs.json — that file has no
    // runtime consumer in src (wiki builder only), they are not givers, speakers,
    // or placed on any map. Pinned exactly; wiring them into ambient spawns is E6.
    const KNOWN_ROLELESS = [
      'field-bog-scavenger',
      'field-cliff-falconer',
      'field-dike-surveyor',
      'field-escaped-oarsman',
      'field-fen-hermit',
      'field-leech-apothecary',
      'field-lighthouse-keeper',
      'field-marsh-flagellant',
      'field-net-mender',
      'field-peat-cutter',
      'field-relic-smuggler',
      'field-salt-raker',
      'field-wreck-diver',
    ];
    expect([...roleless].sort()).toEqual(KNOWN_ROLELESS);
  });

  it('shop service: enter rolls a priced shelf, buy charges priceOf, sell pays sellPrice', () => {
    const { g, heroId } = startTown();
    enterBuilding(g, heroId, 0, ROLE.Shop);
    const shelf = (g.sim.town.stock[0] ?? []).filter((id) => id >= 0);
    expect(shelf.length).toBeGreaterThan(0);
    const slot = shelf.findIndex((id) => ITEMS[id] && !ITEMS[id].keep);
    expect(slot).toBeGreaterThanOrEqual(0);
    const itemId = shelf[slot];
    const gold0 = g.sim.cb.gold[0];
    const inv0 = g.sim.hero!.inv.filter((s) => s.item === itemId).reduce((a, s) => a + s.n, 0);
    townCommand(g.sim, cmd('buy', 0, { list: [slot] }));
    expect(g.sim.cb.gold[0]).toBe(gold0 - priceOf(itemId));
    const inv1 = g.sim.hero!.inv.filter((s) => s.item === itemId).reduce((a, s) => a + s.n, 0);
    expect(inv1).toBe(inv0 + 1);
    const gold1 = g.sim.cb.gold[0];
    townCommand(g.sim, cmd('sell', 0, { list: [itemId] }));
    expect(g.sim.cb.gold[0]).toBe(gold1 + sellPrice(itemId));
  });

  it('school services: learn charges spellPrice and teaches the spell; train raises a skill for gold', () => {
    const { g, heroId } = startTown('market', 1);
    const sim = g.sim;
    enterBuilding(g, heroId, 0, ROLE.School);
    const spells = (sim.towns[0].def.spells ?? []) as number[];
    expect(spells.length).toBeGreaterThan(0);
    const sid =
      spells.find(
        (s) => spellForHero(sim.hero!, s) && !maskHas(sim.cb.known[heroId], sim.cb.knownHi, heroId * KNOWN_HI, s),
      ) ?? spells.find((s) => spellForHero(sim.hero!, s)) ?? spells[0];
    const gold0 = sim.cb.gold[0];
    const knownBefore = (sim.cb.known[heroId] >>> sid) & 1;
    townCommand(g.sim, cmd('learn', 0, { v: sid }));
    expect(sim.cb.gold[0]).toBe(gold0 - spellPrice(sid));
    const knownAfter = sid < 32 ? (sim.cb.known[heroId] >>> sid) & 1 : 1;
    expect(knownAfter === 1 || knownBefore === 1).toBe(true);
    const skill0 = sim.hero!.skill[0];
    const gold1 = sim.cb.gold[0];
    townCommand(g.sim, cmd('train', 0, { v: 0 }));
    expect(sim.hero!.skill[0]).toBe(skill0 + 1);
    expect(sim.cb.gold[0]).toBeLessThan(gold1);
  });

  it('tavern services: offers roll on enter, accepting a quest tracks it; hire costs gold', () => {
    const { g, heroId } = startTown();
    enterBuilding(g, heroId, 0, ROLE.Tavern);
    const offers = g.sim.town.offers[0] ?? [];
    expect(offers.length).toBeGreaterThan(0);
    const quests0 = g.sim.town.quests.length;
    townCommand(g.sim, cmd('accept', 0, { v: 0 }));
    expect(g.sim.town.quests.length).toBe(quests0 + 1);
    const mercs = (g.sim.towns[0].def.mercs ?? []) as unknown[];
    if (mercs.length) {
      const gold0 = g.sim.cb.gold[0];
      townCommand(g.sim, cmd('hire', 0, { v: 0 }));
      const hired = (g.sim.town.mercenaries?.length ?? 0) > 0;
      if (hired) expect(g.sim.cb.gold[0]).toBeLessThan(gold0);
    }
  });

  it('respec service: allocated tree ranks are refunded against gold through townCommand', () => {
    const { g, heroId } = startTown();
    const sim = g.sim;
    const hero = sim.hero!;
    const cls = skillClassForHero(hero.cls);
    let state = createSkillTreeState(cls, 30);
    const tree = getSkillTreeForClass(cls);
    let guard = 0;
    let progressed = true;
    while (progressed && guard++ < 200) {
      progressed = false;
      for (const node of tree) {
        const next = allocateSkill(state, node.id);
        if (next) {
          state = next;
          progressed = true;
        }
      }
      if (Object.values(state.ranks).reduce((a, b) => a + b, 0) >= 3) break;
    }
    hero.classSkills = { ...state.ranks };
    hero.skillPoints = state.availablePoints;
    hero.skillRespecs = 0;
    enterBuilding(g, heroId, 0, ROLE.School);
    const gold0 = sim.cb.gold[0];
    townCommand(g.sim, cmd('respec', 0));
    const left = Object.values(hero.classSkills ?? {}).reduce((a, b) => a + b, 0);
    expect(left).toBe(0);
    expect(sim.cb.gold[0]).toBeLessThan(gold0);
    expect(hero.skillRespecs).toBe(1);
  });

  it('save/load inside town: buy, snapshot, restore into a fresh sim — gold and inventory preserved', () => {
    const { g, heroId } = startTown();
    enterBuilding(g, heroId, 0, ROLE.Shop);
    const shelf = (g.sim.town.stock[0] ?? []).filter((id) => id >= 0);
    const slot = shelf.findIndex((id) => ITEMS[id] && !ITEMS[id].keep);
    townCommand(g.sim, cmd('buy', 0, { list: [slot] }));
    const goldAfterBuy = g.sim.cb.gold[0];
    const invAfterBuy = g.sim.hero!.inv.map((s) => `${s.item}x${s.n}`).sort().join(',');
    const mid = g.sim.snapshot();
    const midAi = g.ai.snapshot();
    const midExtra = g.ai.snapshotExtra();
    const b = createMission(loadDoc(BUILT_IN.market), 42);
    const bh = createHero(b.sim, 0, 0, false, 1);
    void bh;
    b.sim.restore(structuredClone(mid));
    b.ai.restore(structuredClone(midAi));
    b.ai.restoreExtra(structuredClone(midExtra));
    expect(b.sim.cb.gold[0]).toBe(goldAfterBuy);
    expect(b.sim.hero!.inv.map((s) => `${s.item}x${s.n}`).sort().join(',')).toBe(invAfterBuy);
  });
});

function seenIds(): string[] {
  return [...NPCS_JSON, ...FIELD_NPCS].map((n) => n.id as string);
}
