import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { SteppedQuestDef } from '../src/sidequests';
import { SteppedQuestAdapter } from '../src/sidequests-adapter';
import { CITY_QUEST_BARKS } from '../src/city-quest-barks';

/**
 * `unlocks_after` chains (ESTIMATES B1-09 / queue A-03).
 *
 * The id space is verified here: `CampaignProgress.completed` holds campaign
 * node ids (`m01-blood-at-the-ford`, `m03-nightfall-at-ravenwatch`, ...), never
 * quest ids. So a field quest is gated by the mission node of its region, while
 * the Thornwick city quests chain on their own quest ids.
 */

const ROOT = resolve(__dirname, '..');
const read = <T>(path: string): T => JSON.parse(readFileSync(resolve(ROOT, path), 'utf8')) as T;

const FILES = ['side-quests.json', 'side-quests-2.json', 'side-quests-3.json', 'side-quests-4.json'];
const defs = FILES.flatMap((f) => read<SteppedQuestDef[]>(`public/data/content/${f}`)).filter(
  (d) => Array.isArray(d.steps) && d.steps.length > 0,
);
const byId = new Map(defs.map((d) => [d.id, d]));
const campaign = read<{ nodes: { id: string }[] }>('public/data/campaign.json');
const nodeIds = new Set(campaign.nodes.map((n) => n.id));
const questIds = new Set(defs.map((d) => d.id));

/** Mirrors `main.ts:5216`: only campaign-completed node ids unlock a quest. */
function missionGate(completed: readonly string[]) {
  return (d: SteppedQuestDef) => !d.unlocks_after || completed.includes(d.unlocks_after);
}

function adapterWith(completed: readonly string[], saved?: unknown): SteppedQuestAdapter {
  return new SteppedQuestAdapter(defs, saved, { isUnlocked: missionGate(completed) });
}

const roots = defs.filter((d) => !d.unlocks_after).map((d) => d.id);

describe('unlocks_after chains', () => {
  it('uses only ids that exist as quests or campaign nodes (no orphaned chain links)', () => {
    for (const q of defs) {
      if (!q.unlocks_after) continue;
      const known = questIds.has(q.unlocks_after) || nodeIds.has(q.unlocks_after);
      expect(known, `${q.id} -> unknown unlocks_after "${q.unlocks_after}"`).toBe(true);
    }
  });

  it('offers only the chain roots before anything is completed', () => {
    // sq62–sq65 are the signature quests of the four opening zones (outskirts,
    // willows, ford, granary) and chain in that order (A-13), so only the first
    // one is a root. Everything else must stay locked until its gate is met.
    expect(roots.sort()).toEqual([
      'sq49-rusted-toll-chain',
      'sq59-two-pence-short',
      'sq62-kiln-row-reliquary',
    ]);

    const a = adapterWith([]);
    for (const q of defs) {
      const mark = q.giver ? a.npcMark(q.giver) : null;
      if (roots.includes(q.id)) expect(mark, `${q.id} should be offered`).toBe('!');
      else expect(mark, `${q.id} should stay locked`).toBeNull();
    }
  });

  it('opens sq60 the moment sq59 is completed (city chain, live)', () => {
    const a = adapterWith([]);
    expect(a.npcMark('field-ravenwatch-runner')).toBeNull();

    expect(a.talk('field-border-peddler')?.questId).toBe('sq59-two-pence-short');
    a.onKillFamily('briar-hound', 6);
    const choice = a.talk('field-border-peddler');
    expect(choice?.options).toHaveLength(3);
    a.choose('sq59-two-pence-short', 'field-border-peddler', 0);
    expect(a.isCompleted('sq59-two-pence-short')).toBe(true);

    // No reload, no new adapter: the same instance re-reads its quest state.
    expect(a.npcMark('field-ravenwatch-runner')).toBe('!');
    expect(a.talk('field-ravenwatch-runner')?.questId).toBe('sq60-iron-for-the-muster');
    // sq61 must still wait for sq60.
    expect(a.npcMark('npc-fenwick-ferryman')).toBeNull();
  });

  it('opens the m01 field chain in order (sq49 -> sq50 -> sq58)', () => {
    const a = adapterWith([]);
    expect(a.npcMark('field-willow-deserter')).toBeNull();
    expect(a.npcMark('field-ford-tollkeeper')).toBeNull();

    // sq49: talk, kill 12 briar hounds, talk.
    a.talk('field-ashbrook-watchman');
    a.onKillFamily('briar-hound', 12);
    a.talk('field-ashbrook-watchman');
    expect(a.isCompleted('sq49-rusted-toll-chain')).toBe(true);
    expect(a.npcMark('field-willow-deserter')).toBe('!');
    expect(a.npcMark('field-ford-tollkeeper')).toBeNull();

    // sq50: talk, leave town, escort, talk.
    a.talk('field-willow-deserter');
    a.onLeaveSafeZone();
    a.onEscortSafe('field-willow-deserter');
    a.talk('field-willow-deserter');
    expect(a.isCompleted('sq50-peat-spade-salvage')).toBe(true);

    expect(a.npcMark('field-ford-tollkeeper')).toBe('!');
    expect(a.talk('field-ford-tollkeeper')?.questId).toBe('sq58-weir-pike-heads');
  });

  it('opens a mission-gated field quest only after its campaign node is completed', () => {
    const completed: string[] = [];
    const a = new SteppedQuestAdapter(defs, undefined, { isUnlocked: missionGate(completed) });
    expect(a.npcMark('npc-garrick-captain')).toBeNull(); // sq51 waits for m02

    completed.push('m02-whispers-in-the-fen');
    expect(a.npcMark('npc-garrick-captain')).toBe('!');
    expect(a.talk('npc-garrick-captain')?.questId).toBe('sq51-cellar-tally-books');
  });

  it('keeps the same lock state across a save/load round trip', () => {
    const a = adapterWith([]);
    a.talk('field-border-peddler');
    a.onKillFamily('briar-hound', 6);
    a.choose('sq59-two-pence-short', 'field-border-peddler', 1);
    const saved = a.save();

    const loaded = adapterWith([], saved);
    expect(loaded.isCompleted('sq59-two-pence-short')).toBe(true);
    expect(loaded.npcMark('field-ravenwatch-runner')).toBe('!');
    expect(loaded.npcMark('npc-fenwick-ferryman')).toBeNull();
    expect(loaded.npcMark('field-ashbrook-watchman')).toBe('!');
    expect(loaded.npcMark('field-willow-deserter')).toBeNull();
  });

  it('does not chain a quest behind itself or leave a quest-id cycle', () => {
    const seen = new Set<string>();
    for (const root of roots) {
      let id: string | undefined = root;
      const path = new Set<string>();
      while (id && questIds.has(id)) {
        expect(path.has(id), `cycle through ${id}`).toBe(false);
        path.add(id);
        const next = [...byId.values()].find((q) => q.unlocks_after === id);
        id = next?.id;
      }
      for (const p of path) seen.add(p);
    }
    // Every quest is either in a quest-id chain from a root, or gated by a
    // campaign mission node (which no quest-id chain can reach).
    for (const q of defs) {
      const missionGated = Boolean(q.unlocks_after && nodeIds.has(q.unlocks_after));
      expect(seen.has(q.id) || missionGated, `${q.id} is neither chained nor mission-gated`).toBe(true);
    }
  });
});

describe('city quest flags feed the m03 barks', () => {
  const questFlagLines = new Map(
    CITY_QUEST_BARKS.map((bark) => [bark.flag, bark.line] as const),
  );

  it('declares the flags the city quests actually write', () => {
    const written = new Set<string>();
    for (const id of ['sq59-two-pence-short', 'sq60-iron-for-the-muster', 'sq61-see-them-past-the-stakes']) {
      for (const step of byId.get(id)?.steps ?? []) {
        const flag = step.reward?.flag;
        if (flag) written.add(flag);
      }
    }
    expect(written.size).toBeGreaterThan(0);
    for (const flag of written) expect(questFlagLines.has(flag), `no bark for ${flag}`).toBe(true);
  });
});
