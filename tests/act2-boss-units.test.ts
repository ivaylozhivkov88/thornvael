import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import './setup';
import { BOSS_MOD_IDS } from '../src/mapdoc';
import { monsterFamilyById } from '../src/sim/data';
import { getSuperUniqueById, getSuperUniquesForAct } from '../src/sim/super-uniques';
import { objectiveComplete, type ZoneObjective } from '../src/zone-objectives';

const ROOT = resolve(__dirname, '..');
const read = <T>(file: string): T => JSON.parse(readFileSync(resolve(ROOT, file), 'utf8')) as T;

interface MapUnit {
  kind: number;
  team: number;
  x: number;
  y: number;
  group?: number;
  pack?: number;
  tier?: number;
  family?: string;
  bossMods?: string[];
  dormant?: boolean;
  vip?: boolean;
}

interface MapZone {
  id: string;
  name: string;
  group: number;
  x: number;
  y: number;
  w: number;
  h: number;
  units: number;
  objective?: ZoneObjective;
}

interface BossDef {
  id: string;
  title: string;
  mission: string;
  family?: string;
  tier?: number;
  mods?: string[];
}

const act2 = read<{ units: MapUnit[]; zones: MapZone[] }>('src/worlds/act2-world.map.json');
const bosses = read<Record<string, BossDef>>('public/data/content/bosses.json');
const campaign = read<{ nodes: { id: string; act?: number; kind?: string }[] }>('public/data/campaign.json');

/** Campaign node ids of the Act II wilderness missions, keyed by their zone short id (m16, m19, …). */
const act2Missions = new Map(
  campaign.nodes
    .filter((n) => n.act === 2 && n.kind === 'mission')
    .map((n) => [n.id.split('-')[0], n.id] as const),
);

/** Every bosses.json record whose `mission` is one of the Act II campaign nodes. */
const act2Bosses = Object.values(bosses).filter((b) => [...act2Missions.values()].includes(b.mission));

/** The zone a mission id (`m16-wardstone-rupture`) plays on (`m16`). */
const zoneForMission = (mission: string): MapZone | undefined =>
  act2.zones.find((z) => z.id === mission.split('-')[0]);

const inZone = (u: MapUnit, zone: MapZone): boolean =>
  u.x >= zone.x && u.x < zone.x + zone.w && u.y >= zone.y && u.y < zone.y + zone.h;

/**
 * The unit that represents a story boss: same monster family, inside the mission's zone and in its
 * group. Nothing but the family can tell two Act II bosses apart, and every family is unique here.
 */
const bossUnits = (boss: BossDef): { index: number; unit: MapUnit; zone: MapZone }[] => {
  const zone = zoneForMission(boss.mission);
  if (!zone) return [];
  return act2.units
    .map((unit, index) => ({ index, unit, zone }))
    .filter(({ unit }) => unit.family === boss.family && unit.group === zone.group && inZone(unit, zone));
};

describe('Act II story bosses stand on the act map as real units', () => {
  it('binds exactly the three Act II boss missions to zones on act2-world', () => {
    expect(act2Bosses.map((b) => b.mission).sort()).toEqual(
      ['m16-wardstone-rupture', 'm19-hexer-capture', 'm23-fork-of-spears'].sort(),
    );
    for (const boss of act2Bosses) expect(zoneForMission(boss.mission), `${boss.id} zone`).toBeTruthy();
  });

  it.each(act2Bosses.map((b) => [b.id, b] as const))('%s is exactly one boss unit in its zone', (_id, boss) => {
    const matches = bossUnits(boss);
    expect(matches, `${boss.id} (${boss.family}) units on the map`).toHaveLength(1);
    const { unit, zone } = matches[0];
    expect(zone.group, `${boss.id} zone group`).toBeTypeOf('number');
    expect(unit.team, `${boss.id} is hostile`).toBe(1);
    expect(unit.vip, `${boss.id} is marked VIP`).toBe(true);
    expect(unit.bossMods ?? [], `${boss.id} has boss affixes`).not.toHaveLength(0);
  });

  it.each(act2Bosses.map((b) => [b.id, b] as const))('%s carries its authored family, tier and affixes', (_id, boss) => {
    expect(boss.family, `${boss.id} authored family`).toBeTruthy();
    expect(monsterFamilyById(boss.family!), `${boss.id} -> ${boss.family} resolves in monsters.json`).toBeDefined();
    expect(boss.tier, `${boss.id} authored tier`).toBeTypeOf('number');

    const [{ unit }] = bossUnits(boss);
    expect(unit.family).toBe(boss.family);
    expect(unit.tier).toBe(boss.tier);
    const mods = unit.bossMods ?? [];
    // `boss` is the map's existing rank marker (main.ts ranks it a story boss, combat.ts weights it).
    expect(mods).toContain('boss');
    for (const mod of boss.mods ?? []) expect(mods, `${boss.id} keeps the ${mod} affix`).toContain(mod);
    for (const mod of mods) expect(BOSS_MOD_IDS as readonly string[]).toContain(mod);
  });

  it('keeps every unit inside its zone walkable ground, and each zone’s unit count truthful', () => {
    for (const zone of act2.zones) {
      const units = act2.units.filter((u) => u.group === zone.group);
      if (zone.group === 0) continue;
      expect(units.length, `${zone.id} units metadata`).toBe(zone.units);
      for (const unit of units) {
        expect(inZone(unit, zone), `${zone.id} unit (${unit.x},${unit.y}) inside its rectangle`).toBe(true);
      }
    }
  });
});

describe('Act II zone objectives can actually be closed', () => {
  const withObjective = act2.zones.filter((z) => z.objective);

  it('marks a live unit for every take / su / boss objective', () => {
    for (const zone of withObjective) {
      const o = zone.objective!;
      if (o.kind === 'fetch') continue;
      expect(o.unit, `${zone.id} objective unit`).toBeTypeOf('number');
      const unit = act2.units[o.unit as number];
      expect(unit, `${zone.id} objective unit exists`).toBeTruthy();
      expect(unit.group, `${zone.id} objective unit is in the zone`).toBe(zone.group);
      expect(inZone(unit, zone), `${zone.id} objective unit inside its rectangle`).toBe(true);
      expect(unit.bossMods ?? [], `${zone.id} objective unit is an elite`).not.toHaveLength(0);
    }
  });

  it('completes each objective only on its authored condition', () => {
    for (const zone of withObjective) {
      const o = zone.objective!;
      if (o.kind === 'fetch') {
        expect(objectiveComplete(o, { kind: o.kind, itemHeld: false }), `${zone.id} not yet`).toBe(false);
        expect(objectiveComplete(o, { kind: o.kind, itemHeld: true }), `${zone.id} done`).toBe(true);
        continue;
      }
      expect(objectiveComplete(o, { kind: o.kind, unitAlive: true }), `${zone.id} while alive`).toBe(false);
      if (o.kind === 'take') {
        expect(objectiveComplete(o, { kind: o.kind, unitAlive: true, itemHeld: true }), `${zone.id} alive`).toBe(false);
        expect(objectiveComplete(o, { kind: o.kind, unitAlive: false, itemHeld: false }), `${zone.id} no drop`).toBe(
          false,
        );
        expect(objectiveComplete(o, { kind: o.kind, unitAlive: false, itemHeld: true }), `${zone.id} done`).toBe(true);
      } else {
        expect(objectiveComplete(o, { kind: o.kind, unitAlive: false }), `${zone.id} dead`).toBe(true);
      }
    }
  });

  it('points m23 at the real Gorrathul unit', () => {
    const zone = act2.zones.find((z) => z.id === 'm23')!;
    const gorrathul = act2Bosses.find((b) => b.id === 'gorrathul')!;
    const [{ index }] = bossUnits(gorrathul);
    expect(zone.objective?.kind).toBe('boss');
    expect(zone.objective?.unit).toBe(index);
    expect(zone.objective?.label.length ?? 0).toBeGreaterThan(10);
  });
});

describe('The four Act II Super-Unique hunts stay intact', () => {
  const suIds = getSuperUniquesForAct(2).map((su) => su.id);

  it('still owns exactly one `su` objective each, in the zone authored for it', () => {
    const placed = new Map<string, MapZone>();
    for (const zone of act2.zones) {
      const o = zone.objective;
      if (!o || o.kind !== 'su' || !o.su) continue;
      expect(placed.has(o.su), `${o.su} placed twice (${placed.get(o.su)?.id} and ${zone.id})`).toBe(false);
      placed.set(o.su, zone);
    }
    expect([...placed.keys()].sort()).toEqual([...suIds].sort());
    for (const [id, zone] of placed) {
      expect(getSuperUniqueById(id)?.act, `${id} is an Act II hunt`).toBe(2);
      expect(zone.objective?.unit).toBeTypeOf('number');
    }
  });

  it('keeps the m16 and m19 story bosses beside, not instead of, the Super-Unique hunt', () => {
    for (const bossId of ['lady-selene', 'matriarch-voss']) {
      const boss = act2Bosses.find((b) => b.id === bossId)!;
      const zone = zoneForMission(boss.mission)!;
      const objective = zone.objective!;
      const [{ index }] = bossUnits(boss);
      // One objective per zone: the hunt stays the clear condition, the story boss is a second target.
      expect(objective.kind, `${zone.id} objective kind`).toBe('su');
      expect(objective.unit, `${zone.id} objective target`).not.toBe(index);
      expect(act2.units[objective.unit as number].family, `${zone.id} hunt family`).not.toBe(boss.family);
      expect(act2.units[index].vip, `${zone.id} boss stands as its own unit`).toBe(true);
    }
  });
});
