import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  ACT1_CLEARED_FLAG,
  actMissionNodes,
  actProgress,
  completeClearedZones,
  parseCampaign,
} from '../src/campaign';
import { afterMission, newRecord, saveAndExitRecord, type CampaignRecord } from '../src/flow';
import { clearedNodeIds, clearedZoneIds, tileInZone, zoneGarrison, type ZoneFoe } from '../src/world-zones';
import type { ZoneObjectiveState } from '../src/zone-objectives';

/**
 * A-06 / A-07: Act I is one continuous world, so a mission is won zone by zone. A zone is cleared
 * when its garrison is dead; the node completes only after its *last* zone falls. The finale (m11,
 * Morvessa) raises `act1-cleared` and opens Act II. Nothing of this may fire on a defeat or a leave.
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
  readFileSync(new URL('../src/worlds/act1-world.map.json', import.meta.url), 'utf8'),
) as {
  zones: WorldZone[];
  units: { x: number; y: number; team: number; group?: number; dormant?: boolean; family?: string }[];
  triggers: { id: string; acts: { k: string; a: number[] }[] }[];
};

const zones = world.zones;
const zoneOf = (id: string): WorldZone => {
  const z = zones.find((v) => v.id === id);
  if (!z) throw new Error(`act1-world has no zone ${id}`);
  return z;
};

/** Every unit as the live world would hold it: dormant ones are phased out until their group is revealed. */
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

/** `phaseInGroup`: entering a zone reveals its garrison group. */
function reveal(foes: ZoneFoe[], zoneId: string): void {
  const group = zoneOf(zoneId).group;
  world.units.forEach((u, i) => {
    if (u.group === group) foes[i].hidden = false;
  });
}

/** Kills every hostile standing in the zone rectangle (spawn tile membership, like the runtime). */
function wipe(foes: ZoneFoe[], zoneId: string): void {
  const zone = zoneOf(zoneId);
  world.units.forEach((u, i) => {
    if (u.team !== 0 && tileInZone(zone, u.x, u.y)) foes[i].alive = false;
  });
}

/** Zones whose objective the test has „played“ for one foe list (fetch item picked up, take drop collected). */
const doneByRun = new WeakMap<ZoneFoe[], Set<string>>();
function doneObjectives(foes: ZoneFoe[]): Set<string> {
  let set = doneByRun.get(foes);
  if (!set) {
    set = new Set<string>();
    doneByRun.set(foes, set);
  }
  return set;
}

/**
 * Objective states the way `main.ts` reports them: the hero carries an objective's item once the
 * test has played that zone, and the marked unit's life comes from the foe list.
 */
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

/** Clears a zone the way the runtime sees it: phase its group in, then play its objective. */
function clearZone(foes: ZoneFoe[], zoneId: string): void {
  reveal(foes, zoneId);
  wipe(foes, zoneId);
  doneObjectives(foes).add(zoneId);
}

/** Applies whatever nodes are fully cleared to a real record (the main.ts sync path, pure part). */
function applyCleared(rec: CampaignRecord, foes: ZoneFoe[]): CampaignRecord {
  const cleared = clearedZoneIds(zones, foes, objectiveStates(foes));
  const nodes = clearedNodeIds(campaign, zones, cleared);
  const res = completeClearedZones(campaign, rec.progress, nodes);
  return res.changed ? { ...rec, progress: res.progress } : rec;
}

const m01Zones = zones.filter((z) => z.id.startsWith('m01-')).map((z) => z.id);
const last = { text: '', up: 3, size: 4, gold: 0 };
const hero = { cls: 0, female: false };

describe('A-06 zone clearance works per zone, not per world', () => {
  it('clears the zone whose garrison died, and nothing else', () => {
    const foes = worldFoes();
    clearZone(foes, 'm01-outskirts');

    const cleared = clearedZoneIds(zones, foes, objectiveStates(foes));
    expect(cleared).toEqual(['m01-outskirts']);
    // The rest of the world — and even the other five m01 zones — are untouched.
    expect(clearedNodeIds(campaign, zones, cleared)).toEqual([]);

    const rec = applyCleared(newRecord(campaign, hero, 1), foes);
    expect(rec.progress.completed).toEqual([]);
    expect(actProgress(campaign, rec.progress, 1)).toEqual({ done: 0, total: 11 });
    expect(rec.progress.unlocked).not.toContain('m02-whispers-in-the-fen');
  });

  it('does not clear an unexplored zone whose garrison is still phased out', () => {
    const foes = worldFoes();
    // Nothing revealed: no zone has met its objective yet, so no zone reads as cleared.
    expect(clearedZoneIds(zones, foes, objectiveStates(foes))).toEqual([]);
    // The town never counts as a mission zone.
    expect(zones.find((z) => z.id === 'town')?.group).toBe(0);
  });

  it('completes m01 only after its sixth and last zone falls, then opens m02', () => {
    let rec = newRecord(campaign, hero, 1);
    const foes = worldFoes();

    for (const zoneId of m01Zones.slice(0, -1)) {
      clearZone(foes, zoneId);
      rec = applyCleared(rec, foes);
      expect(rec.progress.completed, `after ${zoneId}`).toEqual([]);
      expect(rec.progress.unlocked).not.toContain('m02-whispers-in-the-fen');
    }

    clearZone(foes, m01Zones[m01Zones.length - 1]);
    rec = applyCleared(rec, foes);
    expect(rec.progress.completed).toEqual(['m01-blood-at-the-ford']);
    expect(rec.progress.unlocked).toContain('m02-whispers-in-the-fen');
  });

  it('opens the next mission as soon as the previous mission node completes', () => {
    let rec = newRecord(campaign, hero, 1);
    const foes = worldFoes();
    for (const zoneId of m01Zones) clearZone(foes, zoneId);
    rec = applyCleared(rec, foes);

    expect(rec.progress.unlocked).toContain('m02-whispers-in-the-fen');
    clearZone(foes, 'm02');
    rec = applyCleared(rec, foes);
    expect(rec.progress.completed).toContain('m02-whispers-in-the-fen');
    expect(rec.progress.unlocked).toContain('m03-nightfall-at-ravenwatch');
  });

  it('holds a cleared zone until the campaign chain opens its node', () => {
    const foes = worldFoes();
    clearZone(foes, 'm05');
    const cleared = clearedZoneIds(zones, foes, objectiveStates(foes));
    expect(cleared).toContain('m05');
    const rec = applyCleared(newRecord(campaign, hero, 1), foes);
    expect(rec.progress.completed).toEqual([]);
  });
});

describe('run 6 D3: a zone clears on its own garrison, not on foreign packs sharing its box', () => {
  const zone = { id: 'm-test', name: 'Test', group: 1002, x: 0, y: 0, w: 40, h: 40 };

  it('clears when its living spatial garrison is dead even if a hidden or out-of-box unit lives', () => {
    const foes: ZoneFoe[] = [
      { x: 10, y: 10, team: 1, group: 1002, alive: false },
      { x: 11, y: 10, team: 1, group: 1002, alive: false },
      // Dormant neighbour pack inside the box: not part of the live garrison.
      { x: 20, y: 20, team: 1, group: 2, alive: true, hidden: true },
      // A live hostile outside the rectangle.
      { x: 100, y: 100, team: 1, group: 1002, alive: true },
    ];
    expect(clearedZoneIds([zone], foes)).toEqual(['m-test']);
  });

  it('does not clear while one garrison unit inside the box still lives', () => {
    const foes: ZoneFoe[] = [
      { x: 10, y: 10, team: 1, group: 1002, alive: false },
      { x: 11, y: 10, team: 1, group: 1002, alive: true },
    ];
    expect(clearedZoneIds([zone], foes)).toEqual([]);
  });

  it('ignores a living foreign-group pack phased in inside the box (the m01-outskirts blocker)', () => {
    const foes: ZoneFoe[] = [
      { x: 10, y: 10, team: 1, group: 1002, alive: false },
      { x: 20, y: 20, team: 1, group: 2, alive: true },
      { x: 21, y: 20, team: 1, group: 2, alive: true },
    ];
    expect(clearedZoneIds([zone], foes)).toEqual(['m-test']);

    // Sanity: with the foreign pack gone the spatial answer is the same, so the
    // group rule only removes intruders, never adds well-wishers.
    expect(clearedZoneIds([zone], foes.slice(0, 1))).toEqual(['m-test']);
  });

  it('still refuses to clear an unrevealed zone whose own group is dormant', () => {
    const foes: ZoneFoe[] = [
      { x: 10, y: 10, team: 1, group: 1002, alive: true, hidden: true },
      { x: 20, y: 20, team: 1, group: 2, alive: false },
    ];
    expect(clearedZoneIds([zone], foes)).toEqual([]);
  });
});

describe('design C: scattered ambience never gates a zone clear', () => {
  const zone = { id: 'm-test', name: 'Test', group: 1002, x: 0, y: 0, w: 60, h: 60 };
  const authored = (x: number, alive = true): ZoneFoe => ({ x, y: 10, team: 1, group: 1002, alive });
  const ambient = (x: number, alive = true): ZoneFoe => ({
    x,
    y: 20,
    team: 1,
    group: 1002,
    alive,
    scattered: true,
  });
  const boss = (x: number, alive = true): ZoneFoe => ({ x, y: 30, team: 1, group: 6201, alive });

  it('clears on the 3 authored units even with 40 scattered foes still alive', () => {
    const scattered = Array.from({ length: 40 }, (_, i) => ambient(i));
    const foes = [authored(1), authored(2), authored(3), ...scattered];

    // The live garrison is exactly the authored squad.
    expect(zoneGarrison(zone, foes)).toHaveLength(3);
    expect(clearedZoneIds([zone], foes)).toEqual([]);

    for (const foe of foes.slice(0, 3)) foe.alive = false;
    expect(clearedZoneIds([zone], foes)).toEqual(['m-test']);
    // Ambience stays killable and alive; it simply does not matter.
    expect(scattered.every((f) => f.alive)).toBe(true);
  });

  it('does not clear while one authored unit lives, whatever died around it', () => {
    const foes = [authored(1, false), authored(2, false), authored(3), ambient(4, false)];
    expect(clearedZoneIds([zone], foes)).toEqual([]);
  });

  it('never lets a living boss pack gate the clear', () => {
    const foes = [authored(1, false), authored(2, false), authored(3, false), boss(10), boss(11)];
    expect(zoneGarrison(zone, foes)).toHaveLength(3);
    expect(clearedZoneIds([zone], foes)).toEqual(['m-test']);
  });
});

describe('A-13 elite packs are optional: they never gate a zone clear', () => {
  const eliteZones = ['m01-outskirts', 'm01-willows', 'm01-ford', 'm01-granary'];

  it.each(eliteZones)('%s: the named elite pack carries its own group', (zoneId) => {
    const zone = zoneOf(zoneId);
    const elitePack = world.units.filter(
      (u) =>
        u.team === 1 &&
        tileInZone(zone, u.x, u.y) &&
        u.group !== undefined &&
        u.group !== zone.group &&
        u.group !== 2,
    );
    expect(elitePack).toHaveLength(4);
    expect(new Set(elitePack.map((u) => u.group)).size).toBe(1);
  });

  it.each(eliteZones)('%s clears with the elite pack still alive', (zoneId) => {
    const foes = worldFoes();
    const zone = zoneOf(zoneId);
    reveal(foes, zoneId);
    world.units.forEach((u, i) => {
      if (u.team !== 0 && tileInZone(zone, u.x, u.y) && u.group === zone.group) foes[i].alive = false;
    });
    doneObjectives(foes).add(zoneId);
    expect(clearedZoneIds([zone], foes, objectiveStates(foes))).toEqual([zoneId]);
  });
});

describe('run 7 N2: every Act I boss pack is revealed by a zone-entry trigger', () => {
  const bossGroups = new Set(
    world.units
      .map((u) => u.group ?? 0)
      .filter((g) => g >= 6201 && g < 6300),
  );
  const phasedBy = new Map<number, string>();
  for (const trigger of world.triggers) {
    for (const act of trigger.acts) {
      if (act.k === 'phaseInGroup') phasedBy.set(act.a[0], trigger.id);
    }
  }

  it('covers all four named packs (outskirts, willows, ford, granary)', () => {
    expect([...bossGroups].sort((a, b) => a - b)).toEqual([6201, 6202, 6203, 6204]);
    for (const group of bossGroups) {
      expect(phasedBy.get(group), `group ${group} has no phaseInGroup trigger`).toBeTruthy();
    }
  });

  it.each([...bossGroups].sort((a, b) => a - b))('group %i stands inside the zone its trigger reveals', (group) => {
    const trigger = phasedBy.get(group);
    expect(trigger).toBeTruthy();
    const members = world.units.filter((u) => u.group === group);
    expect(members.length).toBe(4);
    const zonesHolding = zones.filter((z) => members.every((u) => tileInZone(z, u.x, u.y)));
    expect(zonesHolding).toHaveLength(1);
    // The trigger is the entry trigger of that zone.
    expect(trigger).toBe(`enter-${zonesHolding[0].id}`);
  });

  it('the ford is clearable at 80% from authored units: 12 of 15, bosses not required', () => {
    const zone = zoneOf('m01-ford');
    const authored = world.units.filter((u) => u.team !== 0 && u.group === zone.group);
    expect(authored).toHaveLength(15);
    expect(Math.ceil(authored.length * 0.8)).toBe(12);
    // With the boss pack revealed, the zone holds 19 killable units, so even a
    // 16/19 rule is reachable; the boss stays optional for the zone clear.
    const revealable = world.units.filter(
      (u) => u.team !== 0 && tileInZone(zone, u.x, u.y) && phasedBy.has(u.group ?? 0),
    );
    expect(revealable).toHaveLength(19);
  });
});

describe('A-07 the m11 finale raises act1-cleared only when Morvessa falls', () => {
  const act1 = actMissionNodes(campaign, 1);

  /** Wins m01–m10 through the zone path, revealing and wiping each mission zone in order. */
  function clearThroughM10(): { rec: CampaignRecord; foes: ZoneFoe[] } {
    let rec = newRecord(campaign, hero, 1);
    const foes = worldFoes();
    for (const node of act1.slice(0, 10)) {
      const nodeZones = zones.filter((z) => z.group !== 0 && z.id.startsWith(node.id.slice(0, 3)));
      for (const zone of nodeZones) clearZone(foes, zone.id);
      rec = applyCleared(rec, foes);
      expect(rec.progress.completed, node.id).toContain(node.id);
    }
    return { rec, foes };
  }

  it('m11 does not clear while Morvessa still stands', () => {
    const { rec, foes } = clearThroughM10();
    expect(rec.progress.unlocked).toContain('m11-ashbrook-retreat');
    expect(rec.progress.flags?.[ACT1_CLEARED_FLAG]).toBeUndefined();

    reveal(foes, 'm11');
    wipe(foes, 'm11');
    const morvessa = world.units.findIndex((u) => u.group === 1017 && u.family === 'morvessa');
    expect(morvessa).toBeGreaterThanOrEqual(0);
    foes[morvessa].alive = true; // the Widow survives her escort

    expect(clearedZoneIds(zones, foes, objectiveStates(foes))).not.toContain('m11');
    const stillOpen = applyCleared(rec, foes);
    expect(stillOpen.progress.completed).not.toContain('m11-ashbrook-retreat');
    expect(stillOpen.progress.flags?.[ACT1_CLEARED_FLAG]).toBeUndefined();
    expect(stillOpen.progress.unlocked).not.toContain('m12-redmarsh-border');
    expect(stillOpen.progress.unlocked).not.toContain('town-redmarsh');
  });

  it('killing Morvessa clears m11, raises act1-cleared and opens Act II', () => {
    const { rec, foes } = clearThroughM10();
    reveal(foes, 'm11');
    wipe(foes, 'm11');

    const won = applyCleared(rec, foes);
    expect(won.progress.completed).toContain('m11-ashbrook-retreat');
    expect(actProgress(campaign, won.progress, 1)).toEqual({ done: 11, total: 11 });
    expect(won.progress.flags?.[ACT1_CLEARED_FLAG]).toBe(true);
    expect(won.progress.unlocked).toContain('m12-redmarsh-border');
    expect(won.progress.unlocked).toContain('town-redmarsh');
  });

  it('the victory result path records m11 for the same record', () => {
    const { rec, foes } = clearThroughM10();
    reveal(foes, 'm11');
    wipe(foes, 'm11');
    const zoneCleared = applyCleared(rec, foes);
    const after = afterMission(campaign, zoneCleared, 'm11-ashbrook-retreat', true, null, last);
    expect(after.progress.completed.filter((id) => id === 'm11-ashbrook-retreat')).toHaveLength(1);
    expect(after.progress.flags?.[ACT1_CLEARED_FLAG]).toBe(true);
    expect(after.progress.unlocked).toContain('m12-redmarsh-border');
  });

  it('a premature defeat or a Save & Exit never raises act1-cleared', () => {
    const { rec, foes } = clearThroughM10();
    reveal(foes, 'm11');
    wipe(foes, 'm11');
    const morvessa = world.units.findIndex((u) => u.group === 1017 && u.family === 'morvessa');
    foes[morvessa].alive = true;

    // The hero dies in m11: afterMission(false) keeps the record untouched.
    const lost = afterMission(campaign, rec, 'm11-ashbrook-retreat', false, null, last);
    expect(lost.progress.completed).not.toContain('m11-ashbrook-retreat');
    expect(lost.progress.flags?.[ACT1_CLEARED_FLAG]).toBeUndefined();

    // Save & Exit from m11 goes to town with the same completed list.
    const exited = saveAndExitRecord(campaign, rec, null);
    expect(exited.progress.completed).not.toContain('m11-ashbrook-retreat');
    expect(exited.progress.flags?.[ACT1_CLEARED_FLAG]).toBeUndefined();
    expect(exited.progress.unlocked).not.toContain('m12-redmarsh-border');
  });
});
