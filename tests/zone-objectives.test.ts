import { describe, expect, it } from 'vitest';
import { clearedZoneIds, type ZoneFoe } from '../src/world-zones';
import { objectiveComplete, objectiveLine, type ZoneObjective, type ZoneObjectiveState } from '../src/zone-objectives';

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
