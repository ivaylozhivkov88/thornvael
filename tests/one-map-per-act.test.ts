import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { CampaignNode } from '../src/campaign';
import type { MapDoc } from '../src/mapdoc';
import { BUILT_IN } from '../src/mission';
import { BUILT_IN_NAMES } from '../src/mission-runtime';
import { missionZoneIds, nodePlacement, zoneIdForNode } from '../src/world-zones';

const ROOT = resolve(__dirname, '..');
const readJson = <T>(...parts: string[]): T => JSON.parse(readFileSync(join(ROOT, ...parts), 'utf8')) as T;

const campaign = readJson<{ nodes: CampaignNode[] }>('public', 'data', 'campaign.json');
const worlds: Record<number, MapDoc> = {
  1: readJson('src', 'worlds', 'act1-world.map.json'),
  2: readJson('src', 'worlds', 'act2-world.map.json'),
  3: readJson('src', 'worlds', 'act3-world.map.json'),
  4: readJson('src', 'worlds', 'act4-world.map.json'),
};
const ACTS = [1, 2, 3, 4] as const;
const isAct2to4Map = (file: string): boolean => /^m(1[2-9]|2\d|3\d|4[0-6])-.*\.map\.json$/.test(file);

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return path.endsWith('.ts') ? [path] : [];
  });
}

describe('one stitched world per act', () => {
  it('every campaign node resolves to act<act>-world (Act II–IV runtime map)', () => {
    for (const node of campaign.nodes) {
      const act = (node.act ?? 1) as 1 | 2 | 3 | 4;
      expect(nodePlacement(act, node, worlds[act]).map).toBe(`act${act}-world`);
    }
  });

  it('the registry serves the act world for every Act II–IV node map key', () => {
    for (const node of campaign.nodes.filter((n) => (n.act ?? 1) >= 2 && n.kind === 'mission')) {
      const act = (node.act ?? 1) as 2 | 3 | 4;
      const world = `act${act}-world`;
      expect(BUILT_IN_NAMES.has(world), `${world} registered`).toBe(true);
      expect(BUILT_IN[node.map], `${node.id} (${node.map}) aliases ${world}`).toBe(BUILT_IN[world]);
    }
  });

  it('no source file imports a per-mission Act II–IV map and none is left on disk', () => {
    const offenders: string[] = [];
    for (const file of sourceFiles(join(ROOT, 'src'))) {
      const code = readFileSync(file, 'utf8');
      for (const match of code.matchAll(/['"]([^'"]*\/missions\/[^'"]+)['"]/g)) {
        const spec = match[1];
        if (/\/m(1[2-9]|2\d|3\d|4[0-6])-[^/]*\.map\.json$/.test(spec)) offenders.push(`${file} → ${spec}`);
      }
    }
    expect(offenders).toEqual([]);
    const left = readdirSync(join(ROOT, 'src', 'missions')).filter(isAct2to4Map);
    expect(left).toEqual([]);
  });

  it('every mission zone id is defined in its act world', () => {
    for (const act of ACTS) {
      const doc = worlds[act];
      const ids = new Set((doc.zones ?? []).map((z) => z.id));
      for (const node of campaign.nodes.filter((n) => (n.act ?? 1) === act && n.kind === 'mission')) {
        expect(ids.has(zoneIdForNode(node, [...ids])), `act${act} ${node.id}`).toBe(true);
      }
    }
  });

  it('every world has exactly one town zone reachable from every mission zone', () => {
    for (const act of ACTS) {
      const doc = worlds[act];
      const zones = doc.zones ?? [];
      const towns = zones.filter((z) => z.group === 0);
      expect(
        towns.map((z) => z.id),
        `act${act} town zones`,
      ).toEqual(['town']);
      const byId = new Map(zones.map((z) => [z.id, z]));
      const neighbours = new Map<string, string[]>();
      for (const zone of zones) {
        const links = new Set<string>((zone.doors ?? []).map((d) => d.to).filter((id) => byId.has(id)));
        neighbours.set(zone.id, [...links]);
      }
      const seen = new Set<string>(['town']);
      const queue = ['town'];
      for (let i = 0; i < queue.length; i++) {
        for (const next of neighbours.get(queue[i]) ?? []) {
          if (seen.has(next)) continue;
          seen.add(next);
          queue.push(next);
        }
      }
      const unreachable = missionZoneIds(doc).filter((id) => !seen.has(id));
      expect(unreachable, `act${act} zones unreachable from town`).toEqual([]);
    }
  });
});
