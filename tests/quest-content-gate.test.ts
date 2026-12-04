import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { jsonUnique } from '../src/sim/affixes';
import { itemId } from '../src/sim/items';

/**
 * Quest content gate.
 *
 * Structural checks already live in `act1-quests.test.ts` (steps, reachability, NPC ids),
 * `quest-validate.test.ts` (cycles, terminal rewards) and `act1-dialogues.test.ts` (NPC lines).
 * This file covers what those cannot: whether a quest's *content* actually exists in the world —
 * the kill targets, the fetched items, the givers and the dialogue bound to each quest.
 *
 * The allowlists below are known, already catalogued gaps (ACT1-CONTENT-AUDIT.md). They may only
 * shrink: adding a new id to one of them fails the "no new gaps" test, because the ceilings are
 * pinned to today's numbers.
 */

const dir = resolve(__dirname, '..');
const read = <T>(p: string): T => JSON.parse(readFileSync(resolve(dir, p), 'utf8')) as T;

interface Step {
  kind: string;
  target: string;
  count?: number;
  trigger: { type: string; ref: string };
}
interface Quest {
  id: string;
  act?: number;
  town?: string;
  mission?: string;
  giver: string;
  unlocks_after?: string;
  steps?: Step[];
}

const isAct1Quest = (q: Quest): boolean =>
  q.act === 1 ||
  q.town === 'town-thornwick' ||
  /^sq-m(0[1-9]|10|11)\b/.test(q.id) ||
  Boolean(q.unlocks_after && /^m(0[1-9]|10|11)\b/.test(q.unlocks_after));

const quests = ['side-quests.json', 'side-quests-2.json', 'side-quests-3.json', 'side-quests-4.json']
  .flatMap((f) => read<Quest[]>(`public/data/content/${f}`))
  .filter(isAct1Quest);
const world = read<{
  units: { team: number; family?: string; group?: number }[];
  towns: { npcs: { id?: string }[] }[];
}>('src/worlds/act1-world.map.json');
/** The town NPCs of the map the player actually walks through, not the standalone market mission. */
const townNpcIds = (): Set<string> =>
  new Set((world.towns[0]?.npcs ?? []).map((n) => n.id).filter((id): id is string => Boolean(id)));
const itemNames = new Set(read<{ items: { name: string }[] }>('public/data/items.json').items.map((i) => i.name));
const dialogues = read<{ quest_id?: string; quest_state?: string }[]>('public/data/content/npc-dialogues.json');

const killSteps = quests.flatMap((q) =>
  (q.steps ?? []).filter((s) => s.trigger.type === 'kill_count').map((s) => ({ q, s })),
);
const fetchSteps = quests.flatMap((q) =>
  (q.steps ?? []).filter((s) => s.trigger.type === 'collect_item').map((s) => ({ q, s })),
);

/** Monster families in the Act I world, with how many units carry each one. */
const familyUnits = new Map<string, number>();
for (const u of world.units) if (u.family) familyUnits.set(u.family, (familyUnits.get(u.family) ?? 0) + 1);

/** Kinds that never spawn in the Act I world (C-05). Empty: every kill target now has a spawn. */
const UNSPAWNED_FAMILIES = new Set<string>([]);

/** Fetch steps whose ref is free text with no matching item definition (C-07). Empty: every ref resolves. */
const UNRESOLVED_ITEM_REFS = new Set<string>([]);

/** Act I givers that are not placed as NPCs on the Thornwick map (C-04). Empty: every giver stands in town. */
const UNPLACED_GIVERS = new Set<string>([]);

/** Act I quests with no `quest_id` dialogue node bound to them yet (C-12). */
const QUESTS_WITHOUT_DIALOGUE = new Set([
  'sq-m07-frozen-survey',
  'sq-m10-dwarven-paychest',
  'sq03-broken-picket',
  'sq06-glass-in-the-thicket',
  'sq25-weir-eel-traps',
  'sq26-cold-hearth-coal',
  'sq27-rue-for-the-grey-itch',
  'sq49-rusted-toll-chain',
  'sq50-peat-spade-salvage',
  'sq51-cellar-tally-books',
  'sq52-tallow-for-lantern-pass',
  'sq54-sleet-cairn-oil',
  'sq55-chalk-bluff-stakes',
  'sq57-turnip-ditch-relics',
  'sq58-weir-pike-heads',
]);

describe('Quest content gate — Act I', () => {
  it('covers all 22 Act I quests', () => {
    expect(quests).toHaveLength(22);
  });

  it('every kill step names a monster that exists in the Act I world, with enough of them', () => {
    const short: string[] = [];
    for (const { q, s } of killSteps) {
      const have = familyUnits.get(s.trigger.ref) ?? 0;
      if (have === 0 && UNSPAWNED_FAMILIES.has(s.trigger.ref)) continue;
      const need = s.count ?? 1;
      if (have < need) short.push(`${q.id}.${s.trigger.ref}: need ${need}, world has ${have}`);
    }
    expect(short).toEqual([]);
  });

  it('introduces no kill target that neither spawns nor is a catalogued gap', () => {
    const unknown = new Set<string>();
    for (const { s } of killSteps) {
      if ((familyUnits.get(s.trigger.ref) ?? 0) > 0) continue;
      if (!UNSPAWNED_FAMILIES.has(s.trigger.ref)) unknown.add(s.trigger.ref);
    }
    expect([...unknown].sort()).toEqual([]);
  });

  it('every collect_item ref resolves to a real item, except the catalogued free-text fetch steps', () => {
    const unresolved = new Set(fetchSteps.map(({ s }) => s.trigger.ref).filter((r) => !itemNames.has(r)));
    const unknown = [...unresolved].filter((r) => !UNRESOLVED_ITEM_REFS.has(r)).sort();
    expect(unknown).toEqual([]);
  });

  it(`keeps the number of untyped fetch refs at ${UNRESOLVED_ITEM_REFS.size} or fewer`, () => {
    const unresolved = new Set(fetchSteps.map(({ s }) => s.trigger.ref).filter((r) => !itemNames.has(r)));
    expect(unresolved.size).toBeLessThanOrEqual(UNRESOLVED_ITEM_REFS.size);
  });

  it('spawns enough of every hunted family for all Act I quests, in any order', () => {
    // A quest that kills a family and then fetches an object from it spends
    // kills on both steps, so demand is the sum, not the max (B1-06).
    const demand = new Map<string, number>();
    for (const q of quests) {
      const kill = (q.steps ?? []).find((s) => s.trigger.type === 'kill_count');
      if (!kill) continue;
      let need = 0;
      for (const s of q.steps ?? []) {
        if (s.trigger.type === 'kill_count') need += s.count ?? 1;
        else if (s.trigger.type === 'collect_item') need += s.count ?? 1;
      }
      demand.set(kill.trigger.ref, (demand.get(kill.trigger.ref) ?? 0) + need);
    }
    const short = [...demand]
      .filter(([family, need]) => (familyUnits.get(family) ?? 0) < need)
      .map(([family, need]) => `${family}: need ${need}, world has ${familyUnits.get(family) ?? 0}`);
    expect(short.sort()).toEqual([]);
  });

  it('keeps every hunted family in at least two zones, so no single clear can strand a kill quest', () => {
    const families = new Set(killSteps.map(({ s }) => s.trigger.ref));
    const zones = new Map<string, Set<number>>();
    for (const u of world.units) {
      if (!u.family || u.group === undefined) continue;
      if (!zones.has(u.family)) zones.set(u.family, new Set());
      zones.get(u.family)!.add(u.group);
    }
    const thin = [...families]
      .filter((f) => (zones.get(f)?.size ?? 0) < 2)
      .map((f) => `${f}: ${[...(zones.get(f) ?? [])].join(',') || 'nowhere'}`);
    expect(thin.sort()).toEqual([]);
  });

  it('spreads the bluff fire families into the later zones as well', () => {
    // sq06 unlocks after m09 and sq26 after m03, while m01-bluff is cleared before m02; a single
    // bluff-only brood can therefore never satisfy them. Keep cinderlings, shamans and glasswings
    // in at least two later zones as content grows.
    const groupsOf = (family: string): Set<number> =>
      new Set(world.units.filter((u) => u.family === family && u.group !== undefined).map((u) => u.group!));
    for (const family of ['cinderling', 'cinder-shaman', 'glasswing']) {
      const groups = groupsOf(family);
      expect(groups.size, `${family} zones`).toBeGreaterThanOrEqual(3);
      expect(groups.has(1006), `${family} keeps its m01-bluff brood`).toBe(true);
      expect(groups.has(1016), `${family} reaches m10`).toBe(true);
      expect(groups.has(1017), `${family} reaches m11`).toBe(true);
    }
  });

  it('gives every Act I quest at least two different step kinds', () => {
    const thin = quests.filter((q) => new Set((q.steps ?? []).map((s) => s.kind)).size < 2).map((q) => q.id);
    expect(thin).toEqual([]);
  });

  it('gives every Act I quest a talk step, so each one can be briefed by an NPC', () => {
    const silent = quests.filter((q) => !(q.steps ?? []).some((s) => s.kind === 'talk')).map((q) => q.id);
    expect(silent).toEqual([]);
  });

  it('places every quest giver in the town of the played world, except the catalogued field givers', () => {
    const townNpcs = townNpcIds();
    const unplaced = [...new Set(quests.map((q) => q.giver))].filter(
      (g) => !townNpcs.has(g) && !UNPLACED_GIVERS.has(g),
    );
    expect(unplaced.sort()).toEqual([]);
  });

  it('keeps the number of unplaced givers at the catalogued ceiling', () => {
    const townNpcs = townNpcIds();
    const unplaced = [...new Set(quests.map((q) => q.giver))].filter((g) => !townNpcs.has(g));
    expect(unplaced.length).toBeLessThanOrEqual(UNPLACED_GIVERS.size);
  });

  it('stands every Act I field NPC in town, so none of them is mute and invisible', () => {
    const fieldNpcs = read<{ id: string; act?: number }[]>('public/data/content/field-npcs.json');
    const townNpcs = townNpcIds();
    const missing = fieldNpcs.filter((n) => n.act === 1 && !townNpcs.has(n.id)).map((n) => n.id);
    expect(missing.sort()).toEqual([]);
  });

  it('binds dialogue to every Act I quest, except the catalogued ones', () => {
    const bound = new Set(dialogues.filter((d) => d.quest_id).map((d) => d.quest_id));
    const orphans = quests.filter((q) => !bound.has(q.id) && !QUESTS_WITHOUT_DIALOGUE.has(q.id)).map((q) => q.id);
    expect(orphans).toEqual([]);
    expect(quests.filter((q) => !bound.has(q.id)).length).toBeLessThanOrEqual(QUESTS_WITHOUT_DIALOGUE.size);
  });

  it('resolves every quest reward item to a real id instead of losing it silently', () => {
    const refs = new Set<string>();
    for (const q of quests) {
      const top = (q as unknown as { reward?: { item?: string | null } }).reward?.item;
      if (top) refs.add(top);
      for (const s of q.steps ?? []) {
        const item = (s as unknown as { reward?: { item?: string | null } }).reward?.item;
        if (item) refs.add(item);
      }
    }
    const broken = [...refs].filter((r) => itemId(r) < 0 && !jsonUnique(r)).sort();
    expect(broken).toEqual([]);
    expect(refs.size).toBeGreaterThan(0);
  });

  it('gives every bound quest all three quest states (before, during, after)', () => {
    const states = new Map<string, Set<string>>();
    for (const d of dialogues) {
      if (!d.quest_id || !d.quest_state) continue;
      if (!states.has(d.quest_id)) states.set(d.quest_id, new Set());
      states.get(d.quest_id)!.add(d.quest_state);
    }
    const partial = [...states.entries()]
      .filter(([, s]) => !['before', 'during', 'after'].every((x) => s.has(x)))
      .map(([id, s]) => `${id}: ${[...s].sort().join('/')}`);
    expect(partial).toEqual([]);
  });
});
