import { describe, expect, it } from 'vitest';
import { HERO_FIGURE_PX, SCALE_STANDARD, scalePx } from '../src/iso-projection';
import {
  buildIsoZone,
  HERO_RADIUS,
  ISO_CELL_TILES,
  ISO_TERRAIN,
  isoZoneWalkable,
  OUTSKIRTS_DEFAULT_SPAWN,
  type RawWorld,
} from '../src/iso-zone-data';
import act1 from '../src/worlds/act1-world.map.json';

const world = act1 as unknown as RawWorld;
const zone = buildIsoZone(world, 'm01-outskirts');

describe('ISO-5 real Act 1 zone adapter (m01-outskirts)', () => {
  it('slices the real zone rectangle into iso diamonds', () => {
    expect(zone.id).toBe('m01-outskirts');
    expect(zone.name).toBe('Thornwick Outskirts');
    expect(zone.logicalW).toBe(157);
    expect(zone.logicalH).toBe(142);
    expect(zone.cellTiles).toBe(ISO_CELL_TILES);
    expect(ISO_CELL_TILES).toBe(7);
    expect(zone.w).toBe(Math.ceil(157 / 7));
    expect(zone.h).toBe(Math.ceil(142 / 7));
    expect(zone.w).toBe(23);
    expect(zone.h).toBe(21);
    expect(zone.terrain.length).toBe(zone.w * zone.h);
  });

  it('keeps the real terrain tile counts and marks no water/rock in the first zone', () => {
    expect(zone.counts.grass).toBe(19466);
    expect(zone.counts.dirt).toBe(2828);
    expect(zone.counts.water).toBe(0);
    expect(zone.counts.rock).toBe(0);
    expect(zone.counts.isoGrass + zone.counts.isoDirt + zone.counts.isoOther).toBe(zone.w * zone.h);
    expect(zone.counts.isoDirt).toBeGreaterThan(20);
    expect(zone.counts.isoGrass).toBeGreaterThan(300);
    for (const t of zone.terrain) expect([ISO_TERRAIN.grass, ISO_TERRAIN.dirt, ISO_TERRAIN.water]).toContain(t);
  });

  it('maps the real map objects onto Muse iso props with the approved height standard', () => {
    expect(zone.props.length).toBe(275);
    const byKind: Record<string, number> = {};
    for (const p of zone.props) byKind[p.kind] = (byKind[p.kind] ?? 0) + 1;
    expect(byKind.house).toBe(2);
    expect(byKind.barrels).toBe(6);
    expect((byKind.oak ?? 0) + (byKind.pine ?? 0) + (byKind.deadTree ?? 0)).toBe(267);
    for (const p of zone.props) {
      if (p.kind === 'house') expect(p.heightPx).toBeCloseTo(scalePx(SCALE_STANDARD.house), 6);
      else if (p.kind === 'barrels') expect(p.heightPx).toBeCloseTo(scalePx(SCALE_STANDARD.barrel), 6);
      else {
        expect(p.heightPx).toBeGreaterThanOrEqual(scalePx(SCALE_STANDARD.treeMin) - 1e-6);
        expect(p.heightPx).toBeLessThanOrEqual(scalePx(SCALE_STANDARD.treeMax) + 1e-6);
      }
      // Every prop stays inside its own iso diamond (never on a cell border).
      expect(p.gx - Math.floor(p.gx)).toBeGreaterThanOrEqual(0.09);
      expect(p.gx - Math.floor(p.gx)).toBeLessThanOrEqual(0.91);
      expect(p.gy - Math.floor(p.gy)).toBeGreaterThanOrEqual(0.09);
      expect(p.gy - Math.floor(p.gy)).toBeLessThanOrEqual(0.91);
    }
  });

  it('places the hero at the real town-door entry point on walkable ground', () => {
    expect(OUTSKIRTS_DEFAULT_SPAWN.wx).toBe(66.5);
    expect(OUTSKIRTS_DEFAULT_SPAWN.wy).toBe(21.5);
    expect(zone.spawn.gx).toBeGreaterThanOrEqual(0.45);
    expect(zone.spawn.gy).toBeGreaterThanOrEqual(0.45);
    expect(isoZoneWalkable(zone, zone.spawn.gx, zone.spawn.gy)).toBe(true);
  });

  it('blocks movement outside the zone and inside prop footprints', () => {
    expect(isoZoneWalkable(zone, 0.1, 1)).toBe(false);
    expect(isoZoneWalkable(zone, zone.w - 0.1, 1)).toBe(false);
    expect(isoZoneWalkable(zone, 1, 0.1)).toBe(false);
    const house = zone.props.find((p) => p.kind === 'house')!;
    expect(isoZoneWalkable(zone, house.gx, house.gy)).toBe(false);
    // Just outside the house footprint at least one direction is walkable (unless another prop is in the way).
    let freeNearHouse = false;
    for (let k = 0; k < 8 && !freeNearHouse; k++) {
      const ang = (k * Math.PI) / 4;
      const d = house.collide + HERO_RADIUS + 0.08;
      const nx = house.gx + Math.cos(ang) * d;
      const ny = house.gy + Math.sin(ang) * d;
      if (nx < 0.5 || ny < 0.5 || nx > zone.w - 0.5 || ny > zone.h - 0.5) continue;
      const clearOther = zone.props.every(
        (p) => p === house || Math.hypot(nx - p.gx, ny - p.gy) >= p.collide + HERO_RADIUS + 1e-6,
      );
      if (clearOther) {
        expect(isoZoneWalkable(zone, nx, ny)).toBe(true);
        freeNearHouse = true;
      }
    }
    expect(freeNearHouse).toBe(true);
    expect(HERO_RADIUS).toBe(0.15);
    expect(HERO_FIGURE_PX).toBeGreaterThan(119);
  });

  it('throws for an unknown zone and accepts an explicit spawn override', () => {
    expect(() => buildIsoZone(world, 'nope')).toThrow();
    const raw = world.zones.find((z) => z.id === 'm01-outskirts')!;
    const custom = buildIsoZone(world, 'm01-outskirts', { wx: raw.x + 8 * 7 + 3, wy: raw.y + 9 * 7 + 3 });
    expect(custom.spawn.gx).toBeGreaterThan(8);
    expect(custom.spawn.gx).toBeLessThan(9);
    expect(isoZoneWalkable(custom, custom.spawn.gx, custom.spawn.gy)).toBe(true);
  });
});
