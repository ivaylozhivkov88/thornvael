import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { FLAG_REGISTRY } from '../src/campaign-flags';

const load = (p: string): unknown => JSON.parse(readFileSync(resolve(__dirname, '..', p), 'utf8'));
const asArray = (j: unknown): Array<Record<string, unknown>> => {
  if (Array.isArray(j)) return j as Array<Record<string, unknown>>;
  const arr = Object.values(j as Record<string, unknown>).find(Array.isArray);
  return (arr ?? []) as Array<Record<string, unknown>>;
};

interface Choice {
  label?: string;
  next?: string;
  sets_flag?: string;
  requires_flag?: string;
}
interface DlgNode {
  id: string;
  npc?: string;
  node?: string;
  text?: string;
  choices?: Choice[];
}

const DIALOGUES = asArray(load('public/data/content/npc-dialogues.json')) as unknown as DlgNode[];

/** NPC registries the runtime actually reads: npcs.json, field-npcs.json, per-act towns.json data. */
function npcRegistry(): Set<string> {
  const ids = new Set<string>();
  for (const f of ['public/data/content/npcs.json', 'public/data/content/field-npcs.json']) {
    for (const n of asArray(load(f))) if (typeof n.id === 'string') ids.add(n.id);
  }
  const townsDir = resolve(__dirname, '../src/data');
  if (existsSync(townsDir)) {
    for (const act of readdirSync(townsDir)) {
      const p = resolve(townsDir, act, 'towns.json');
      if (!existsSync(p)) continue;
      const towns = asArray(load(p));
      for (const t of towns) {
        for (const id of (t.npcs as string[] | undefined) ?? []) ids.add(id);
      }
    }
  }
  return ids;
}

/** Every flag producer the runtime can set: dialogue choices, missions.json choice flags, campaign registry. */
function flagProducers(): Set<string> {
  const out = new Set<string>(Object.keys(FLAG_REGISTRY));
  for (const n of DIALOGUES) for (const c of n.choices ?? []) if (c.sets_flag) out.add(c.sets_flag);
  const missions = load('public/data/content/missions.json');
  const walk = (v: unknown): void => {
    if (Array.isArray(v)) {
      v.forEach(walk);
      return;
    }
    if (v && typeof v === 'object') {
      for (const [k, val] of Object.entries(v as Record<string, unknown>)) {
        if ((k === 'flag_a' || k === 'flag_b') && typeof val === 'string') out.add(val);
        walk(val);
      }
    }
  };
  walk(missions);
  return out;
}

describe('Q12 slice 1: dialogue graph integrity (337 nodes)', () => {
  it('node ids unique, texts and labels non-empty, every next resolves or ends', () => {
    expect(DIALOGUES.length).toBeGreaterThan(300);
    expect(new Set(DIALOGUES.map((n) => n.id)).size).toBe(DIALOGUES.length);
    const ids = new Set(DIALOGUES.map((n) => n.id));
    const bad: string[] = [];
    for (const n of DIALOGUES) {
      if (!n.text?.trim()) bad.push(`${n.id}: empty text`);
      if (!n.npc?.trim()) bad.push(`${n.id}: empty npc`);
      for (const c of n.choices ?? []) {
        if (!c.label?.trim()) bad.push(`${n.id}: empty choice label`);
        if (c.next && c.next !== 'end' && !ids.has(c.next)) bad.push(`${n.id} -> ${c.next}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('every dialogue speaker exists in a runtime NPC registry (known orphan entries pinned)', () => {
    const registry = npcRegistry();
    // Known gap (found by this sweep): one entry node each for Aldric/Elowen/Toren exists
    // in npc-dialogues (and cutscenes/missions refs), but no NPC def in any registry —
    // matches TASKS "7 NPC без собствен диалог" (Aldric, Elowen, Toren …). Pinned, not grown.
    const KNOWN_ORPHAN_SPEAKERS = new Set(['npc-aldric-bailiff', 'npc-elowen-scholar', 'npc-toren-master']);
    const missing = [...new Set(DIALOGUES.map((n) => n.npc).filter((x): x is string => !!x))]
      .filter((id) => !registry.has(id) && !KNOWN_ORPHAN_SPEAKERS.has(id));
    expect(missing).toEqual([]);
    for (const id of KNOWN_ORPHAN_SPEAKERS) expect(registry.has(id), id).toBe(false);
  });

  it('every requires_flag is produced by some dialogue choice, mission choice, or the campaign registry', () => {
    const producers = flagProducers();
    const missing = new Set<string>();
    for (const n of DIALOGUES) {
      for (const c of n.choices ?? []) {
        if (c.requires_flag && !producers.has(c.requires_flag)) missing.add(c.requires_flag);
      }
    }
    expect([...missing]).toEqual([]);
  });

  it('every node is reachable from a dialogueFor root (entry/greeting/quest_) via choices', () => {
    const byId = new Map(DIALOGUES.map((n) => [n.id, n]));
    const isRoot = (n: DlgNode): boolean => /^(entry|greeting|quest)_?/.test(String(n.node)) || n.node === 'greeting';
    const seen = new Set<string>();
    const stack = DIALOGUES.filter(isRoot).map((n) => n.id);
    while (stack.length) {
      const id = stack.pop() as string;
      if (seen.has(id)) continue;
      seen.add(id);
      const node = byId.get(id);
      if (!node) continue;
      for (const c of node.choices ?? []) if (c.next && c.next !== 'end') stack.push(c.next);
    }
    const unreachable = DIALOGUES.filter((n) => !seen.has(n.id)).map((n) => n.id);
    expect(unreachable).toEqual([]);
    // The seven single-node "greeting" NPCs from TASKS (Aldric…Orla) are reachable only
    // through pickGreetingNode's npcNodes[0] fallback — pin that they stay single-node.
    const bareGreetings = DIALOGUES.filter((n) => n.node === 'greeting');
    expect(bareGreetings.map((n) => n.npc).sort()).toEqual([
      'npc-aldric-bailiff',
      'npc-elowen-scholar',
      'npc-orla-archivist',
      'npc-toren-master',
      'npc-vance-marshal',
      'npc-veyra-marshal',
      'npc-elda-weaponsmith',
    ].sort());
  });

  it('town barks are non-empty and keyed to real campaign towns', () => {
    const barks = asArray(load('public/data/content/town-barks.json'));
    const camp = load('public/data/campaign.json') as { nodes: Array<{ id: string; kind: string }> };
    const townIds = new Set(camp.nodes.filter((n) => n.kind === 'town').map((n) => n.id));
    const bad: string[] = [];
    for (const b of barks) {
      if (!String(b.line ?? '').trim()) bad.push('empty bark line');
      if (typeof b.town === 'string' && !townIds.has(b.town)) bad.push(`unknown town ${b.town}`);
    }
    expect(barks.length).toBeGreaterThan(0);
    expect(bad).toEqual([]);
  });
});
