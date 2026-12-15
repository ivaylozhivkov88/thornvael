import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { actMissionNodes, completeClearedZones, parseCampaign } from '../src/campaign';
import { afterMission, newRecord, type CampaignRecord } from '../src/flow';
import { clearedNodeIds, clearedZoneIds, tileInZone, type ZoneFoe } from '../src/world-zones';
import type { ZoneObjectiveState } from '../src/zone-objectives';

/**
 * T-013 piece 1: Act II runs on one continuous map (act2-world). Every mission m12–m23 is one zone;
 * the zone clears when its garrison and its objective are done, the node completes, and the next
 * mission unlocks. Clearing m23 opens Oakhaven and m24 (Act III).
 */

const campaign = parseCampaign(
  JSON.parse(readFileSync(new URL('../public/data/campaign.json', import.meta.url), 'utf8')),
);

interface WorldZone {
  id: string;
  name: string;
  group: number;
  x: number;
  y: number;
  w: number;
  h: number;
  objective?: { kind: 'fetch' | 'take' | 'su' | 'boss'; label: string; item?: number | string; unit?: number };
}

const world = JSON.parse(
  readFileSync(new URL('../src/worlds/act2-world.map.json', import.meta.url), 'utf8'),
) as {
  zones: WorldZone[];
  units: { x: number; y: number; team: number; group?: number; dormant?: boolean; family?: string }[];
  triggers: { id: string; acts: { k: string; a: number[] }[] }[];
};

const zones = world.zones;
const missionZones = zones.filter((z) => /^m\d\d$/.test(z.id));
const zoneOf = (id: string): WorldZone => {
  const z = zones.find((v) => v.id === id);
  if (!z) throw new Error(`act2-world has no zone ${id}`);
  return z;
};

function worldFoes(): ZoneFoe[] {
  return world.units.map((u) => ({
    x: u.x,
    y: u.y,
    team: u.team,
    group: u.group,
    alive: true,
    hidden: Boolean(u.dormant),
  }));
}

function reveal(foes: ZoneFoe[], zoneId: string): void {
  const group = zoneOf(zoneId).group;
  world.units.forEach((u, i) => {
    if (u.group === group) foes[i].hidden = false;
  });
}

function wipe(foes: ZoneFoe[], zoneId: string): void {
  const zone = zoneOf(zoneId);
  world.units.forEach((u, i) => {
    if (u.team !== 0 && tileInZone(zone, u.x, u.y)) foes[i].alive = false;
  });
}

const doneByRun = new WeakMap<ZoneFoe[], Set<string>>();
function doneObjectives(foes: ZoneFoe[]): Set<string> {
  let set = doneByRun.get(foes);
  if (!set) {
    set = new Set<string>();
    doneByRun.set(foes, set);
  }
  return set;
}

function objectiveStates(foes: ZoneFoe[]): Map<string, ZoneObjectiveState> {
  const done = doneObjectives(foes);
  const map = new Map<string, ZoneObjectiveState>();
  for (const zone of zones) {
    const o = zone.objective;
    if (!o) continue;
    map.set(zone.id, {
      kind: o.kind,
      itemHeld: done.has(zone.id),
      unitAlive: o.unit !== undefined ? foes[o.unit]?.alive : undefined,
    });
  }
  return map;
}

function clearZone(foes: ZoneFoe[], zoneId: string): void {
  reveal(foes, zoneId);
  wipe(foes, zoneId);
  doneObjectives(foes).add(zoneId);
}

function applyCleared(rec: CampaignRecord, foes: ZoneFoe[]): CampaignRecord {
  const cleared = clearedZoneIds(zones, foes, objectiveStates(foes));
  const nodes = clearedNodeIds(campaign, zones, cleared);
  const res = completeClearedZones(campaign, rec.progress, nodes);
  return res.changed ? { ...rec, progress: res.progress } : rec;
}

const last = { text: '', up: 3, size: 4, gold: 0 };
const hero = { cls: 0, female: false };

/** A record that has just finished Act I (all eleven missions won in order). */
function afterActOne(): CampaignRecord {
  let rec = newRecord(campaign, hero, 1);
  for (const n of actMissionNodes(campaign, 1)) rec = afterMission(campaign, rec, n.id, true, null, last);
  return rec;
}

describe('T-013 Act II zone clearance on act2-world (m12-m23)', () => {
  it('has exactly the twelve mission zones m12..m23 in campaign order', () => {
    expect(missionZones.map((z) => z.id).sort()).toEqual(
      ['m12', 'm13', 'm14', 'm15', 'm16', 'm17', 'm18', 'm19', 'm20', 'm21', 'm22', 'm23'].sort(),
    );
    for (const z of missionZones) expect(z.group, z.id).toBeGreaterThan(0);
  });

  it('m12 is open after Act I and nothing beyond it', () => {
    const rec = afterActOne();
    expect(rec.progress.unlocked).toContain('town-redmarsh');
    expect(rec.progress.unlocked).toContain('m12-redmarsh-border');
    expect(rec.progress.unlocked).not.toContain('m13-twin-passes');
  });

  it('clearing m12..m23 in order completes each node and opens the next until Act III', () => {
    let rec = afterActOne();
    const foes = worldFoes();
    const nodeIds = [
      'm12-redmarsh-border',
      'm13-twin-passes',
      'm14-scattered-scouts',
      'm15-outpost-palisade',
      'm16-wardstone-rupture',
      'm17-mire-convoy',
      'm18-granary-raid',
      'm19-hexer-capture',
      'm20-deep-quarry',
      'm21-lean-garrison',
      'm22-fleeing-column',
      'm23-fork-of-spears',
    ];
    for (let i = 0; i < nodeIds.length; i++) {
      const zoneId = `m${12 + i}`;
      clearZone(foes, zoneId);
      rec = applyCleared(rec, foes);
      expect(rec.progress.completed, `after ${zoneId}`).toContain(nodeIds[i]);
      if (i + 1 < nodeIds.length) {
        expect(rec.progress.unlocked, `after ${zoneId}`).toContain(nodeIds[i + 1]);
      } else {
        expect(rec.progress.unlocked).toContain('town-oakhaven');
        expect(rec.progress.unlocked).toContain('m24-pledge-at-oakhaven');
      }
    }
    const wonIds = new Set(rec.progress.completed);
    for (const id of nodeIds) expect(wonIds.has(id), id).toBe(true);
  });

  it('a boss zone does not clear while its boss stands', () => {
    const foes = worldFoes();
    reveal(foes, 'm23');
    wipe(foes, 'm23');
    const boss = zoneOf('m23').objective?.unit;
    expect(boss).toBeDefined();
    expect(world.units[boss!].family).toBe('gorrathul');
    foes[boss!].alive = true;
    expect(clearedZoneIds(zones, foes, objectiveStates(foes))).not.toContain('m23');
    foes[boss!].alive = false;
    expect(clearedZoneIds(zones, foes, objectiveStates(foes))).toContain('m23');
  });

  it('an unexplored (dormant) Act II zone never counts as cleared', () => {
    const foes = worldFoes();
    expect(clearedZoneIds(zones, foes, objectiveStates(foes))).toEqual([]);
  });

  it('losing m23 never completes it and never opens Act III', () => {
    let rec = afterActOne();
    const foes = worldFoes();
    for (let i = 0; i < 11; i++) {
      clearZone(foes, `m${12 + i}`);
      rec = applyCleared(rec, foes);
    }
    expect(rec.progress.unlocked).toContain('m23-fork-of-spears');
    const lost = afterMission(campaign, rec, 'm23-fork-of-spears', false, null, last);
    expect(lost.progress.completed).not.toContain('m23-fork-of-spears');
    expect(lost.progress.unlocked).not.toContain('m24-pledge-at-oakhaven');
  });
});
