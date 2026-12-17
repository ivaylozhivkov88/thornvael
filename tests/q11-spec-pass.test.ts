import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { sideQuestBonusGold, sqFinish, sqTrack, startSideQuests } from '../src/sidequests';

/**
 * Q11 slice 6b: the declarative side quests (56 of 103, no steps[]) are playable
 * through the mission-keyed spec system in sidequests.ts (startSideQuests picks
 * the mission's own specs + two generic ones; sqTrack counts kills/gold;
 * sqFinish pays the capped win bonus). Drive that real path for every spec:
 * reachable via some mission key, objectives satisfiable, finish-on-win only.
 */

const CONTENT = resolve(__dirname, '..', 'public/data/content');
const load = (f: string): unknown => JSON.parse(readFileSync(resolve(CONTENT, f), 'utf8'));

interface SpecObj { type: string; args: Record<string, string | number> }
interface Spec { id: string; mission: string; objectives: SpecObj[]; reward_bonus: number }

const SPECS = (load('quest-specs.json') as { quest_specs: Spec[] }).quest_specs;

// Serve the content files startSideQuests fetches, from disk.
const realFetch = globalThis.fetch;
globalThis.fetch = (async (url: unknown) => {
  const name = String(url).split('/').pop() as string;
  const body = JSON.parse(readFileSync(resolve(CONTENT, name), 'utf8')) as unknown;
  return { ok: true, json: async () => body } as Response;
}) as typeof fetch;
afterAll(() => {
  globalThis.fetch = realFetch;
});

/** Feed sqTrack one alive tick then one dead tick with the given per-family kills. */
function feedKills(perFamily: Map<string, number>, gold: number): void {
  const families: string[] = [];
  for (const [fam, n] of perFamily) for (let i = 0; i < n; i++) families.push(fam);
  const count = families.length;
  const team = new Array<number>(count).fill(1);
  const family = families;
  sqTrack(count, team, new Array<number>(count).fill(100), family, gold);
  sqTrack(count, team, new Array<number>(count).fill(0), family, gold);
}

function killPlan(spec: Spec): { perFamily: Map<string, number>; gold: number } {
  const perFamily = new Map<string, number>();
  let gold = 1000;
  let anyKills = 0;
  for (const o of spec.objectives) {
    const n = Number(o.args.count ?? o.args.amount ?? 1);
    if (o.type === 'kill_family') {
      const fam = String(o.args.family);
      perFamily.set(fam, Math.max(perFamily.get(fam) ?? 0, n));
    } else if (o.type === 'kill_any') {
      anyKills = Math.max(anyKills, n);
    } else if (o.type === 'hold_gold') {
      gold = Math.max(gold, n);
    }
  }
  const have = [...perFamily.values()].reduce((a, b) => a + b, 0);
  if (anyKills > have) perFamily.set('spec-fodder', (perFamily.get('spec-fodder') ?? 0) + (anyKills - have));
  return { perFamily, gold };
}

describe('Q11 slice 6b: mission-keyed spec system drives every declarative quest', { timeout: 180000 }, () => {
  it('every spec (99) is reachable via its own mission key or a generic pick', async () => {
    const keys = [...new Set(SPECS.map((s) => s.mission))].filter((k) => k !== 'any');
    const reachable = new Set<string>();
    for (const key of keys) {
      const active = await startSideQuests(key);
      for (const a of active) reachable.add(a.id);
      // The mission's own specs must all be offered for that key.
      for (const s of SPECS.filter((x) => x.mission === key)) {
        expect(active.map((a) => a.id), `${key} offers ${s.id}`).toContain(s.id);
      }
    }
    expect([...reachable].sort()).toEqual(SPECS.map((s) => s.id).sort());
  });

  it('every spec completes on a win once its objectives are fed, and never on a loss', async () => {
    const failures: string[] = [];
    // Map each 'any' spec to one key that picks it (proven reachable above).
    const keys = [...new Set(SPECS.map((s) => s.mission))].filter((k) => k !== 'any');
    const keyFor = new Map<string, string>();
    for (const key of keys) {
      const active = await startSideQuests(key);
      for (const a of active) if (!keyFor.has(a.id)) keyFor.set(a.id, key);
    }
    for (const spec of SPECS) {
      const key = spec.mission === 'any' ? keyFor.get(spec.id) : spec.mission;
      if (!key) {
        failures.push(`${spec.id}: no key picks it`);
        continue;
      }
      // Loss first: nothing finishes.
      await startSideQuests(key);
      const plan = killPlan(spec);
      feedKills(plan.perFamily, plan.gold);
      const lost = sqFinish(false, false);
      if (lost.some((q) => q.id === spec.id)) failures.push(`${spec.id}: finished on a loss`);
      // Win with objectives fed: finishes, bonus within the Q4 cap.
      await startSideQuests(key);
      feedKills(plan.perFamily, plan.gold);
      const won = sqFinish(true, false);
      if (!won.some((q) => q.id === spec.id)) failures.push(`${spec.id}: objectives fed but not finished on win`);
      const bonus = sideQuestBonusGold(plan.gold, spec.reward_bonus);
      if (bonus > 250) failures.push(`${spec.id}: bonus ${bonus} exceeds cap`);
    }
    expect(failures).toEqual([]);
  });

  it('all 56 declarative side-quest ids exist as specs (titles resolve in the tracker)', async () => {
    const files = ['side-quests.json', 'side-quests-2.json', 'side-quests-3.json', 'side-quests-4.json'];
    const all = files.flatMap((f) => load(f) as Array<{ id: string; steps?: unknown }>);
    const declarative = all.filter((q) => !Array.isArray(q.steps));
    expect(declarative.length).toBe(56);
    const specIds = new Set(SPECS.map((s) => s.id));
    for (const q of declarative) expect(specIds.has(q.id), q.id).toBe(true);
  });
});
