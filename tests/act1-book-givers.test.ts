import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadDoc } from '../src/mapdoc';

/**
 * Act I quest givers must physically stand in the town the player actually walks through.
 *
 * The continuous Act I campaign loads `act1-world.map.json`; `thornwick-market.map.json` is
 * only the standalone town mission. A giver that exists on the market map but not in the
 * stitched world's `towns[0].npcs` can never be talked to (quest offers key on `npc.id`), so
 * its quest is unobtainable no matter how well the content file is authored.
 */

const ROOT = resolve(__dirname, '..');
const read = <T>(path: string): T => JSON.parse(readFileSync(resolve(ROOT, path), 'utf8')) as T;

interface Npc {
  id?: string;
  name: string;
  x: number;
  y: number;
}
interface World {
  w: number;
  h: number;
  units: { team: number; x: number; y: number }[];
  towns: { npcs: Npc[] }[];
}
interface Quest {
  id: string;
  act?: number;
  town?: string;
  giver: string;
  unlocks_after?: string;
}

const isAct1Quest = (q: Quest): boolean =>
  q.act === 1 ||
  q.town === 'town-thornwick' ||
  /^sq-m(0[1-9]|10|11)\b/.test(q.id) ||
  Boolean(q.unlocks_after && /^m(0[1-9]|10|11)\b/.test(q.unlocks_after));

const quests = ['side-quests.json', 'side-quests-2.json', 'side-quests-3.json', 'side-quests-4.json']
  .flatMap((f) => read<Quest[]>(`public/data/content/${f}`))
  .filter(isAct1Quest);

const world = read<World>('src/worlds/act1-world.map.json');
const market = read<World>('src/missions/thornwick-market.map.json');

/** Givers still allowed to be absent from the played world. Empty on purpose: the gap is closed. */
const UNPLACED_GIVERS = new Set<string>([]);

const worldGivers = new Set((world.towns[0]?.npcs ?? []).map((n) => n.id).filter((id): id is string => Boolean(id)));
const giverIds = [...new Set(quests.map((q) => q.giver))];

/** The seven givers the readiness audit (2026-12-04) found missing from the stitched world. */
const PREVIOUSLY_MISSING = [
  'sq49-rusted-toll-chain',
  'sq50-peat-spade-salvage',
  'sq52-tallow-for-lantern-pass',
  'sq53-crosscut-blades',
  'sq54-sleet-cairn-oil',
  'sq-m07-frozen-survey',
  'sq-m10-dwarven-paychest',
].map((id) => quests.find((q) => q.id === id)!);

describe('Act I givers stand in the played world', () => {
  it('places every Act I quest giver as an NPC id in act1-world, with no allowlist', () => {
    const unplaced = giverIds.filter((g) => !worldGivers.has(g) && !UNPLACED_GIVERS.has(g));
    expect(unplaced.sort()).toEqual([]);
  });

  it('keeps the allowlist empty, so this gate could not have passed before the fix', () => {
    expect(UNPLACED_GIVERS.size).toBe(0);
    // Before the fix these seven were only on thornwick-market, not in act1-world.
    const marketOnly = new Set(
      (market.towns[0]?.npcs ?? []).map((n) => n.id).filter((id): id is string => Boolean(id)),
    );
    expect(PREVIOUSLY_MISSING).toHaveLength(7);
    for (const q of PREVIOUSLY_MISSING) expect(marketOnly.has(q.giver)).toBe(true);
  });

  it('fixes the seven audited quests specifically', () => {
    for (const q of PREVIOUSLY_MISSING) {
      expect(worldGivers.has(q.giver), `${q.id} giver ${q.giver} still missing`).toBe(true);
    }
  });

  it('copies every Act I field NPC from the market map into the world', () => {
    const marketIds = new Set((market.towns[0]?.npcs ?? []).map((n) => n.id).filter((id): id is string => Boolean(id)));
    const fieldNpcs = read<{ id: string; act?: number }[]>('public/data/content/field-npcs.json');
    const missing = fieldNpcs
      .filter((n) => n.act === 1 && marketIds.has(n.id) && !worldGivers.has(n.id))
      .map((n) => n.id);
    expect(missing.sort()).toEqual([]);
  });

  it('never stacks two town NPCs on one tile', () => {
    const seen = new Map<string, string>();
    const clashes: string[] = [];
    for (const npc of world.towns[0]?.npcs ?? []) {
      const key = `${npc.x},${npc.y}`;
      const other = seen.get(key);
      if (other) clashes.push(`${npc.name} shares ${key} with ${other}`);
      else seen.set(key, npc.name);
    }
    expect(clashes).toEqual([]);
  });

  it('lets the hero walk to every giver from the town spawn', () => {
    const { map } = loadDoc(world);
    const { w, h, blocked } = map;
    const spawn = world.units.find((u) => u.team === 0)!;
    const seen = new Uint8Array(w * h);
    const start = spawn.y * w + spawn.x;
    const queue = [start];
    seen[start] = 1;
    for (let i = 0; i < queue.length; i++) {
      const t = queue[i];
      const x = t % w;
      for (const n of [x > 0 ? t - 1 : -1, x < w - 1 ? t + 1 : -1, t - w, t + w]) {
        if (n >= 0 && n < w * h && !seen[n] && !blocked[n]) {
          seen[n] = 1;
          queue.push(n);
        }
      }
    }
    const givers = (world.towns[0]?.npcs ?? []).filter((n) => n.id && worldGivers.has(n.id));
    const unreachable = givers.filter((n) => !seen[n.y * w + n.x]).map((n) => `${n.id}@${n.x},${n.y}`);
    expect(unreachable.sort()).toEqual([]);
  });
});
