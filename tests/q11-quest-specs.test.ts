import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const loadJson = (p: string): unknown => JSON.parse(readFileSync(resolve(__dirname, '..', p), 'utf8'));

interface Spec {
  id: string;
  mission: string;
  reward_bonus: number;
  objectives: Array<{ type: string; args: Record<string, string | number> }>;
}

const specs = (loadJson('public/data/content/quest-specs.json') as { quest_specs: Spec[] }).quest_specs;
const camp = loadJson('public/data/campaign.json') as { nodes: Array<{ id: string }> };
const monsters = loadJson('public/data/monsters.json') as {
  families: Array<{ id: string }>;
  bosses?: Array<{ id: string }>;
};
const NODE_IDS = new Set(camp.nodes.map((n) => n.id));
// Specs key missions by short prefix ("m01" for node "m01-blood-at-the-ford").
const missionResolves = (key: string): boolean =>
  key === 'any' || NODE_IDS.has(key) || [...NODE_IDS].some((id) => id.startsWith(`${key}-`));
const FAMILIES = new Set(monsters.families.map((f) => f.id));
for (const b of monsters.bosses ?? []) FAMILIES.add(b.id);

describe('Q11 slice 5: quest-specs data integrity', () => {
  it('every spec id is unique and every mission key is a campaign node or "any"', () => {
    expect(new Set(specs.map((s) => s.id)).size).toBe(specs.length);
    const bad = specs.filter((s) => !missionResolves(s.mission)).map((s) => `${s.id}:${s.mission}`);
    expect(bad).toEqual([]);
  });

  it('objectives reference real families and sane amounts; bonuses are sane', () => {
    const bad: string[] = [];
    for (const s of specs) {
      if (!(s.reward_bonus >= 0 && s.reward_bonus <= 100)) bad.push(`${s.id}: bonus ${s.reward_bonus}`);
      if (!s.objectives?.length) bad.push(`${s.id}: no objectives`);
      for (const o of s.objectives ?? []) {
        if (o.type === 'kill_family' && !FAMILIES.has(String(o.args.family))) bad.push(`${s.id}: family ${o.args.family}`);
        const n = Number(o.args.count ?? o.args.amount ?? 1);
        if (!(n > 0)) bad.push(`${s.id}: bad count ${n}`);
      }
    }
    expect(bad).toEqual([]);
  });
});
