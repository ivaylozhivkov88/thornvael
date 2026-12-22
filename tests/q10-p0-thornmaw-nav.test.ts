import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { nextZoneNavLeg } from '../src/connected-world';
import { loadDoc, type MapDoc } from '../src/mapdoc';
import { zoneTasks } from '../src/missionui';
import { Pather } from '../src/sim/path';

/**
 * Q10 P0: hero Q10A stopped at an invisible wall on the way to Thornmaw the Ironroot
 * (objective 315m, Navigate did not move the hero). From the granary south wall
 * (607, 171) the straight line to Thornmaw (607, 486) crosses the rock belt between
 * the two zones; A* exhausts its 4096-expansion budget exploring the wall side and
 * returns null, so the raw move order is dropped. The authored road is the granary
 * door (720, 171) -> bluff arrival (720, 397), then the walk to Thornmaw.
 */

const raw = JSON.parse(
  readFileSync(new URL('../src/worlds/act1-world.map.json', import.meta.url), 'utf8'),
);
const loaded = loadDoc(raw);
const doc = loaded.doc;
const pather = new Pather(loaded.map);
const THORNMAW = { x: 607, y: 486 };

const tileInZone = (zone: { x: number; y: number; w: number; h: number }, x: number, y: number) =>
  x >= zone.x && x < zone.x + zone.w && y >= zone.y && y < zone.y + zone.h;

describe('Q10 P0 Thornmaw the Ironroot navigation', () => {
  it('reproduces the blocked wall: a raw move from (607,171) to Thornmaw has no path', () => {
    expect(pather.find(607, 171, THORNMAW.x, THORNMAW.y)).toBeNull();
  });

  it('points the m01-bluff objective at Thornmaw at (607,486)', () => {
    const tasks = zoneTasks(
      doc,
      () => true,
      (i) => [doc.units[i].x, doc.units[i].y],
      (id) => id !== 'm01-bluff',
    );
    const required = tasks.find((t) => !t.optional)!;
    expect(required.id).toBe('hunt-m01-bluff');
    expect(required.text).toContain('Slay Thornmaw the Ironroot');
    expect([required.targetX, required.targetY]).toEqual([THORNMAW.x, THORNMAW.y]);
  });

  it('routes Navigate from the granary wall to the granary door, not into the wall', () => {
    const leg = nextZoneNavLeg(doc, 607.5, 171.5, THORNMAW.x, THORNMAW.y);
    expect(leg).toEqual({ x: 720, y: 171, door: true, via: 'm01-bluff' });
    const path = pather.find(607, 171, leg!.x, leg!.y);
    expect(path).not.toBeNull();
    expect([path![path!.length - 2] >> 8, path![path!.length - 1] >> 8]).toEqual([720, 171]);
  });

  it('after the door, the bluff arrival tile routes straight to Thornmaw', () => {
    const bluff = doc.zones!.find((z) => z.id === 'm01-bluff')!;
    const back = bluff.doors!.find((d) => d.to === 'm01-granary')!;
    expect([back.x, back.y]).toEqual([720, 397]);
    const leg = nextZoneNavLeg(doc, back.x + 0.5, back.y + 0.5, THORNMAW.x, THORNMAW.y);
    expect(leg).toEqual({ x: THORNMAW.x, y: THORNMAW.y, door: false });
    const path = pather.find(back.x, back.y, THORNMAW.x, THORNMAW.y);
    expect(path).not.toBeNull();
    expect([path![path!.length - 2] >> 8, path![path!.length - 1] >> 8]).toEqual([
      THORNMAW.x,
      THORNMAW.y,
    ]);
  });

  it('walks the full authored door chain from Thornwick to Thornmaw', () => {
    let hx = 28.5;
    let hy = 22.5;
    const doors: [number, number][] = [];
    let final: [number, number] | null = null;
    for (let i = 0; i < 12; i++) {
      const leg = nextZoneNavLeg(doc, hx, hy, THORNMAW.x, THORNMAW.y)!;
      expect(leg).not.toBeNull();
      if (!leg.door) {
        final = [leg.x, leg.y];
        break;
      }
      const zone = doc.zones!.find((z) => tileInZone(z, Math.floor(hx), Math.floor(hy)))!;
      const next = doc.zones!.find((z) => z.id === leg.via)!;
      expect(zone.doors!.some((d) => d.to === next.id && d.x === leg.x && d.y === leg.y)).toBe(true);
      doors.push([leg.x, leg.y]);
      const back = next.doors!.find((d) => d.to === zone.id)!;
      hx = back.x + 0.5;
      hy = back.y + 0.5;
    }
    expect(doors).toEqual([
      [55, 21],
      [222, 70],
      [449, 133],
      [586, 85],
      [720, 171],
    ]);
    expect(final).toEqual([THORNMAW.x, THORNMAW.y]);
  });

  it('every zone door of every act world is routeable', () => {
    const dir = 'src/worlds';
    const files = readdirSync(dir).filter((name) => /^act\d-world\.map\.json$/.test(name));
    expect(files.length).toBe(4);
    for (const file of files) {
      const world = JSON.parse(readFileSync(join(dir, file), 'utf8')) as MapDoc;
      for (const zone of world.zones ?? []) {
        const hx = zone.x + zone.w / 2;
        const hy = zone.y + zone.h / 2;
        for (const door of zone.doors ?? []) {
          const target = world.zones!.find((z) => z.id === door.to);
          if (!target) continue;
          const tx = target.x + target.w / 2;
          const ty = target.y + target.h / 2;
          const leg = nextZoneNavLeg(world, hx, hy, tx, ty);
          expect(leg, `${file}: ${zone.id} -> ${door.to}`).not.toBeNull();
          expect(leg!.door, `${file}: ${zone.id} -> ${door.to} must walk a door`).toBe(true);
        }
      }
    }
  });
});
