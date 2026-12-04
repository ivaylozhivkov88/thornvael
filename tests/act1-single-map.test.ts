import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ACT1_TOWN_SPAWN, nodeUrl, worldMapOf } from '../src/flow';
import { actOf, parseCampaign, type CampaignNode } from '../src/campaign';

/**
 * Act I is ONE continuous map (`src/worlds/act1-world.map.json`), town included. The standalone
 * `thornwick-market` and `m01…m11` maps are authoring sources only; the runtime must never open them
 * for an Act I node, because that is what split the town in two (audit P1-3 / P1-5).
 */

const ROOT = resolve(__dirname, '..');
const read = <T>(path: string): T => JSON.parse(readFileSync(resolve(ROOT, path), 'utf8')) as T;

const campaign = parseCampaign(read<unknown>('public/data/campaign.json'));
const act1 = campaign.nodes.filter((n: CampaignNode) => actOf(n) === 1);

interface World {
  w: number;
  h: number;
  units: { team: number; x: number; y: number; dormant?: boolean; kind?: number }[];
  towns: { npcs: { id?: string }[] }[];
  zones: { id: string; x: number; y: number; w: number; h: number; group?: number }[];
}
interface Quest {
  id: string;
  act?: number;
  town?: string;
  giver: string;
  unlocks_after?: string;
}

const world = read<World>('src/worlds/act1-world.map.json');

const isAct1Quest = (q: Quest): boolean =>
  q.act === 1 ||
  q.town === 'town-thornwick' ||
  /^sq-m(0[1-9]|10|11)\b/.test(q.id) ||
  Boolean(q.unlocks_after && /^m(0[1-9]|10|11)\b/.test(q.unlocks_after));

const questGivers = [
  ...new Set(
    ['side-quests.json', 'side-quests-2.json', 'side-quests-3.json', 'side-quests-4.json']
      .flatMap((f) => read<Quest[]>(`public/data/content/${f}`))
      .filter(isAct1Quest)
      .map((q) => q.giver),
  ),
];

const townNpcIds = new Set(
  (world.towns[0]?.npcs ?? []).map((n) => n.id).filter((id): id is string => Boolean(id)),
);

describe('Act I runs on the single continuous map', () => {
  it('has the town plus the eleven missions, all Act I', () => {
    expect(act1.some((n) => n.id === 'town-thornwick')).toBe(true);
    expect(act1.filter((n) => n.kind === 'mission').length).toBeGreaterThanOrEqual(11);
  });

  it('resolves every Act I node, town included, to act1-world', () => {
    for (const node of act1) {
      expect(worldMapOf(node), `${node.id} map`).toBe('act1-world');
      expect(nodeUrl(node), `${node.id} url`).toContain('mission=act1-world');
    }
  });

  it('never points an Act I node at the standalone market or a solo mission map', () => {
    const urls = act1.map((n) => nodeUrl(n));
    expect(urls.some((u) => u.includes('thornwick-market'))).toBe(false);
    expect(urls.some((u) => /mission=m(0[1-9]|1[01])/.test(u))).toBe(false);
  });

  it('puts the town spawn inside the Act I town region, on walkable town ground', () => {
    const town = world.zones.find((z) => z.id === 'town');
    expect(town, 'act1-world must keep its town region').toBeDefined();
    const inside =
      ACT1_TOWN_SPAWN.x >= town!.x &&
      ACT1_TOWN_SPAWN.y >= town!.y &&
      ACT1_TOWN_SPAWN.x < town!.x + town!.w &&
      ACT1_TOWN_SPAWN.y < town!.y + town!.h;
    expect(inside).toBe(true);
    // The map itself spawns the player hero at the same tile, so a plain mission load lands in town.
    const hero = world.units.find((u) => u.team === 0 && !u.dormant);
    expect(hero).toBeDefined();
    expect({ x: hero!.x, y: hero!.y }).toEqual(ACT1_TOWN_SPAWN);
  });

  it('keeps every Act I quest giver standing in the town region of the continuous world', () => {
    const missing = questGivers.filter((g) => !townNpcIds.has(g)).sort();
    expect(missing).toEqual([]);
  });
});
