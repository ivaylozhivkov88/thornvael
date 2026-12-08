import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { clearedZoneIds, type ZoneFoe } from '../src/world-zones';
import { objectiveComplete, objectiveLine, type ZoneObjective, type ZoneObjectiveState } from '../src/zone-objectives';

const ROOT = resolve(__dirname, '..');
const act2 = JSON.parse(readFileSync(resolve(ROOT, 'src', 'worlds', 'act2-world.map.json'), 'utf8')) as {
  units: { x: number; y: number; group: number; family?: string; vip?: boolean; bossMods?: string[] }[];
  zones: {
    id: string;
    name: string;
    group: number;
    x: number;
    y: number;
    w: number;
    h: number;
    units: number;
    objective?: ZoneObjective;
  }[];
};
const itemNames = new Set(
  (JSON.parse(readFileSync(resolve(ROOT, 'public', 'data', 'items.json'), 'utf8')) as { items: { name: string }[] })
    .items.map((i) => i.name),
);
/** Town is the Act II hub: no garrison, so it never carries a clear objective. */
const ACT2_MISSION_ZONES = ['m12', 'm13', 'm14', 'm15', 'm16', 'm17', 'm18', 'm19', 'm20', 'm21', 'm22', 'm23'] as const;

const zone = (objective?: ZoneObjective) => ({
  id: 'm-test',
  name: 'Test Zone',
  group: 42,
  x: 0,
  y: 0,
  w: 20,
  h: 20,
  ...(objective ? { objective } : {}),
});

const foe = (alive: boolean, x = 5, y = 5): ZoneFoe => ({ x, y, group: 42, team: 1, alive });

const state = (overrides: Partial<ZoneObjectiveState> = {}): ZoneObjectiveState => ({
  kind: 'fetch',
  ...overrides,
});

describe('objectiveComplete', () => {
  it('fetch clears on the item alone, so 0 kills is a valid clear', () => {
    const o: ZoneObjective = { kind: 'fetch', label: 'Take it', item: 9 };
    expect(objectiveComplete(o, state({ itemHeld: true }))).toBe(true);
    expect(objectiveComplete(o, state({ itemHeld: false }))).toBe(false);
  });

  it('take needs the elite dead and its quest drop picked up', () => {
    const o: ZoneObjective = { kind: 'take', label: 'Elite', item: 9, unit: 3 };
    expect(objectiveComplete(o, state({ kind: 'take', unitAlive: true, itemHeld: true }))).toBe(false);
    expect(objectiveComplete(o, state({ kind: 'take', unitAlive: false, itemHeld: false }))).toBe(false);
    expect(objectiveComplete(o, state({ kind: 'take', unitAlive: false, itemHeld: true }))).toBe(true);
  });

  it('su and boss clear when their unit dies', () => {
    for (const kind of ['su', 'boss'] as const) {
      const o: ZoneObjective = { kind, label: 'Named' };
      expect(objectiveComplete(o, state({ kind, unitAlive: true }))).toBe(false);
      expect(objectiveComplete(o, state({ kind, unitAlive: false }))).toBe(true);
    }
  });

  it('a missing unit state never counts as dead', () => {
    expect(objectiveComplete({ kind: 'boss', label: 'x' }, state({ kind: 'boss' }))).toBe(false);
  });
});

describe('clearedZoneIds with objectives', () => {
  it('clears a fetch zone with every foe still alive', () => {
    const zones = [zone({ kind: 'fetch', label: 'Take the reliquary', item: 'Drowned Reliquary' })];
    const foes = [foe(true), foe(true)];
    expect(clearedZoneIds(zones, foes)).toEqual([]);
    const objectives = new Map([['m-test', state({ kind: 'fetch', itemHeld: true })]]);
    expect(clearedZoneIds(zones, foes, objectives)).toEqual(['m-test']);
  });

  it('does not clear a take zone before the drop is picked up', () => {
    const zones = [zone({ kind: 'take', label: 'Elite', item: 9, unit: 3 })];
    const dead = [foe(false)];
    const objectives = new Map([['m-test', state({ kind: 'take', unitAlive: false, itemHeld: false })]]);
    expect(clearedZoneIds(zones, dead, objectives)).toEqual([]);
    objectives.set('m-test', state({ kind: 'take', unitAlive: false, itemHeld: true }));
    expect(clearedZoneIds(zones, dead, objectives)).toEqual(['m-test']);
  });

  it('does not clear a su zone while the named unit lives', () => {
    const zones = [zone({ kind: 'su', label: 'Named', unit: 7 })];
    const objectives = new Map([['m-test', state({ kind: 'su', unitAlive: true })]]);
    expect(clearedZoneIds(zones, [foe(true)], objectives)).toEqual([]);
    objectives.set('m-test', state({ kind: 'su', unitAlive: false }));
    expect(clearedZoneIds(zones, [foe(true)], objectives)).toEqual(['m-test']);
  });

  it('does not clear a boss zone from a dead garrison alone', () => {
    const zones = [zone({ kind: 'boss', label: 'Boss', unit: 1 })];
    const allDead = [foe(false), foe(false)];
    const objectives = new Map([['m-test', state({ kind: 'boss', unitAlive: true })]]);
    expect(clearedZoneIds(zones, allDead, objectives)).toEqual([]);
  });

  it('keeps the garrison fallback for zones without an objective', () => {
    const zones = [zone()];
    expect(clearedZoneIds(zones, [foe(false)])).toEqual(['m-test']);
    expect(clearedZoneIds(zones, [foe(true)])).toEqual([]);
  });
});

describe('objectiveLine', () => {
  it('uses the authored label, or a readable default', () => {
    expect(objectiveLine({ kind: 'fetch', label: 'Open the Granary Strongbox' })).toBe('Open the Granary Strongbox');
    expect(objectiveLine({ kind: 'take', label: '' })).toContain('elite');
    expect(objectiveLine(undefined)).toBeNull();
  });
});

describe('Act II authored zone objectives', () => {
  const zones = act2.zones;
  const unitAt = (index: number) => act2.units[index];

  it('ships 13 zones, and every mission zone m12–m23 carries an objective', () => {
    expect(zones.length).toBe(13);
    expect(zones.filter((z) => z.units > 0).length).toBe(12);
    for (const id of ACT2_MISSION_ZONES) {
      const zone = zones.find((z) => z.id === id);
      expect(zone, `${id} exists`).toBeTruthy();
      expect(zone?.objective, `${id} objective`).toBeTruthy();
    }
    // The town hub has no garrison, so nothing to clear there.
    const town = zones.find((z) => z.id === 'town');
    expect(town?.units).toBe(0);
    expect(town?.objective).toBeUndefined();
  });

  it('marks a real elite of the zone’s own group for every take / su / boss objective', () => {
    for (const zone of zones) {
      const o = zone.objective;
      if (!o || o.kind === 'fetch') continue;
      expect(typeof o.unit, `${zone.id} unit index`).toBe('number');
      const index = o.unit as number;
      expect(Number.isInteger(index) && index >= 0 && index < act2.units.length, `${zone.id} unit in range`).toBe(
        true,
      );
      const unit = unitAt(index);
      expect(unit.group, `${zone.id} unit belongs to the zone group`).toBe(zone.group);
      expect(unit.x >= zone.x && unit.x < zone.x + zone.w, `${zone.id} unit x inside zone`).toBe(true);
      expect(unit.y >= zone.y && unit.y < zone.y + zone.h, `${zone.id} unit y inside zone`).toBe(true);
      expect((unit.bossMods ?? []).length > 0, `${zone.id} unit is an elite`).toBe(true);
      if (o.kind === 'take') {
        expect(itemNames.has(String(o.item)), `${zone.id} take item resolves`).toBe(true);
      }
      expect(o.label.length, `${zone.id} label`).toBeGreaterThan(10);
    }
  });

  it('keeps each elite target inside the zone it guards and never reuses a target', () => {
    const used = new Set<number>();
    for (const zone of zones) {
      const o = zone.objective;
      if (!o || o.kind === 'fetch' || o.unit === undefined) continue;
      expect(used.has(o.unit), `${zone.id} reuses unit ${o.unit}`).toBe(false);
      used.add(o.unit);
    }
    expect(used.size).toBe(12);
  });

  it('places any fetch objective inside its zone rectangle with a real item', () => {
    for (const zone of zones) {
      const o = zone.objective;
      if (!o || o.kind !== 'fetch') continue;
      expect(itemNames.has(String(o.item)), `${zone.id} fetch item resolves`).toBe(true);
      expect(o.x! >= zone.x && o.x! < zone.x + zone.w, `${zone.id} fetch x inside zone`).toBe(true);
      expect(o.y! >= zone.y && o.y! < zone.y + zone.h, `${zone.id} fetch y inside zone`).toBe(true);
    }
  });

  it('completes the authored Act II objectives only when their condition is met', () => {
    const take = zones.find((z) => z.id === 'm13')!.objective!;
    expect(objectiveComplete(take, { kind: 'take', unitAlive: true, itemHeld: true })).toBe(false);
    expect(objectiveComplete(take, { kind: 'take', unitAlive: false, itemHeld: false })).toBe(false);
    expect(objectiveComplete(take, { kind: 'take', unitAlive: false, itemHeld: true })).toBe(true);

    const boss = zones.find((z) => z.id === 'm23')!.objective!;
    expect(boss.kind).toBe('boss');
    expect(objectiveComplete(boss, { kind: 'boss', unitAlive: true })).toBe(false);
    expect(objectiveComplete(boss, { kind: 'boss', unitAlive: false })).toBe(true);

    const fetch: ZoneObjective = { kind: 'fetch', label: 'Take the Fen Lantern', item: 'Fen Lantern', x: 1, y: 1 };
    expect(objectiveComplete(fetch, { kind: 'fetch', itemHeld: false })).toBe(false);
    expect(objectiveComplete(fetch, { kind: 'fetch', itemHeld: true })).toBe(true);
  });
});
