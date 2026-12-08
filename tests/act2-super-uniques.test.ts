import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { getSuperUniqueById, getSuperUniquesForAct } from '../src/sim/super-uniques';
import type { ZoneObjective } from '../src/zone-objectives';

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

/** The 4 hand-authored Act II Super-Uniques that must stand in the world (never random-only). */
const ACT2_SU_IDS = getSuperUniquesForAct(2).map((su) => su.id);

describe('Act II Super-Uniques placed in the world', () => {
  it('ships four Act II Super-Unique definitions', () => {
    expect(ACT2_SU_IDS.length).toBe(4);
    expect(new Set(ACT2_SU_IDS).size).toBe(4);
  });

  it('marks every Act II Super-Unique exactly once as a zone objective', () => {
    const seen = new Map<string, string>();
    for (const zone of act2.zones) {
      const o = zone.objective;
      if (!o || o.kind !== 'su' || !o.su) continue;
      expect(seen.has(o.su), `${o.su} placed twice (${seen.get(o.su)} and ${zone.id})`).toBe(false);
      seen.set(o.su, zone.id);
    }
    expect([...seen.keys()].sort()).toEqual([...ACT2_SU_IDS].sort());
  });

  it('points every su objective at a living VIP elite of the zone group', () => {
    for (const zone of act2.zones) {
      const o = zone.objective;
      if (!o || o.kind !== 'su' || !o.su) continue;

      const def = getSuperUniqueById(o.su);
      expect(def, `${zone.id} su id ${o.su} resolves`).toBeTruthy();
      expect(def?.act, `${zone.id} su belongs to Act II`).toBe(2);

      expect(typeof o.unit, `${zone.id} unit index`).toBe('number');
      const index = o.unit as number;
      expect(Number.isInteger(index) && index >= 0 && index < act2.units.length, `${zone.id} unit in range`).toBe(
        true,
      );

      const unit = act2.units[index];
      expect(unit.group, `${zone.id} unit belongs to the zone group`).toBe(zone.group);
      expect(unit.x >= zone.x && unit.x < zone.x + zone.w, `${zone.id} unit x inside zone`).toBe(true);
      expect(unit.y >= zone.y && unit.y < zone.y + zone.h, `${zone.id} unit y inside zone`).toBe(true);
      expect(unit.vip, `${zone.id} carrier is a VIP`).toBe(true);
      expect((unit.bossMods ?? []).length > 0, `${zone.id} carrier is an elite`).toBe(true);
    }
  });

  it('keeps one objective per zone and never reuses a carrier', () => {
    const zones = act2.zones.filter((z) => z.units > 0);
    const used = new Set<number>();
    for (const zone of zones) {
      expect(zone.objective, `${zone.id} objective`).toBeTruthy();
      const o = zone.objective!;
      if (o.unit === undefined) continue;
      expect(used.has(o.unit), `${zone.id} reuses unit ${o.unit}`).toBe(false);
      used.add(o.unit);
    }
    expect(used.size).toBe(12);
  });
});
