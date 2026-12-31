/**
 * Phase 1 isometric camera - real Act 1 zone data adapter (ISO-5).
 *
 * Reads the real `act1-world` map document (RLE terrain + objects + zone rectangles) and slices one
 * zone (the first wilderness zone, Thornwick Outskirts) into a compact, render-ready description for
 * the approved isometric scale standard: one 2:1 iso diamond (640x320 px, edge = 3 hero heights)
 * spans ISO_CELL_TILES logical map tiles, so the painted iso tile scale and the real zone density
 * line up (hero 119 px = ~3.7 logical tiles = the real game's hero-to-tile ratio).
 * Pure data: no quest, sim, balance or map-data changes.
 */
import { SCALE_STANDARD, scalePx } from './iso-projection';

export interface RawWorldObject {
  kind: number;
  x: number;
  y: number;
}
export interface RawWorldZone {
  id: string;
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  doors?: Array<{ to: string; x: number; y: number }>;
}
export interface RawWorld {
  w: number;
  h: number;
  terrain: readonly number[];
  objects: readonly RawWorldObject[];
  zones: readonly RawWorldZone[];
}

/** Terrain codes from src/map.ts (Terrain): 0 Grass, 1 Dirt, 2 Water, 3 Rock, 4 Marsh. */
export const ISO_TERRAIN = { grass: 0, dirt: 1, water: 2, rock: 3, marsh: 4 } as const;

/** Logical map tiles per isometric diamond (1 iso cell = ISO_CELL_TILES x ISO_CELL_TILES logical tiles). */
export const ISO_CELL_TILES = 7;

export type ZonePropKind = 'oak' | 'pine' | 'deadTree' | 'house' | 'barrels';

export interface ZoneProp {
  kind: ZonePropKind;
  /** Local iso-grid centre in iso cells (0..w / 0..h). */
  gx: number;
  gy: number;
  /** World grid position from the map document (logical tiles). */
  wx: number;
  wy: number;
  /** Displayed sprite height in px (hero-height standard). */
  heightPx: number;
  collide: number;
  /** Map object kind (0 tree, 1 house, 2 barrel). */
  sourceKind: number;
}

export interface IsoZone {
  id: string;
  name: string;
  /** World rectangle of the zone inside the act world (logical tiles). */
  x: number;
  y: number;
  /** Logical zone size in map tiles (157x142 for m01-outskirts). */
  logicalW: number;
  logicalH: number;
  /** Iso grid size in diamonds (ceil(logical / ISO_CELL_TILES)). */
  w: number;
  h: number;
  /** Logical map tiles per iso diamond. */
  cellTiles: number;
  /** Local iso terrain grid, length w*h, values ISO_TERRAIN codes. */
  terrain: Uint8Array;
  /** Logical terrain tile counts in the zone + iso diamond counts. */
  counts: {
    grass: number;
    dirt: number;
    water: number;
    rock: number;
    marsh: number;
    isoGrass: number;
    isoDirt: number;
    isoOther: number;
  };
  props: ZoneProp[];
  spawn: { gx: number; gy: number };
  /** World logical-tile position of the spawn point. */
  spawnWorld: { gx: number; gy: number };
  /** Iso cells that block movement (water, rock). */
  blocked: Uint8Array;
}

/** RLE decode identical to src/mapdoc.ts rleDecode (value, count pairs). */
export function decodeRle(rle: readonly number[], n: number): Uint8Array {
  const out = new Uint8Array(n);
  let p = 0;
  for (let i = 0; i + 1 < rle.length && p < n; i += 2) {
    const v = rle[i]! & 0xff;
    const c = rle[i + 1]!;
    const end = Math.min(n, p + c);
    out.fill(v, p, end);
    p = end;
  }
  return out;
}

function hash2(gx: number, gy: number): number {
  let h = Math.imul(gx + 374761393, 668265263) ^ Math.imul(gy + 1274126177, 2246822519);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export const HERO_RADIUS = 0.15;

/** Default entry point of Thornwick Outskirts in the real game (town door at world 66,21 -> 66.5,21.5). */
export const OUTSKIRTS_DEFAULT_SPAWN = { wx: 66.5, wy: 21.5 } as const;

/** Keep a prop inside its own iso cell so objects never stack on a cell border. */
function isoPos(logical: number): number {
  const f = logical / ISO_CELL_TILES;
  const center = Math.floor(f) + 0.5;
  return center + Math.max(-0.4, Math.min(0.4, (f - center) * 0.8));
}

function propForObject(obj: RawWorldObject, wx: number, wy: number, zone: RawWorldZone): ZoneProp {
  const gx = isoPos(wx - zone.x + 0.5);
  const gy = isoPos(wy - zone.y + 0.5);
  if (obj.kind === 1) {
    return {
      kind: 'house',
      gx,
      gy,
      wx,
      wy,
      heightPx: scalePx(SCALE_STANDARD.house),
      collide: 0.42,
      sourceKind: obj.kind,
    };
  }
  if (obj.kind === 2) {
    return {
      kind: 'barrels',
      gx,
      gy,
      wx,
      wy,
      heightPx: scalePx(SCALE_STANDARD.barrel),
      collide: 0.12,
      sourceKind: obj.kind,
    };
  }
  // Trees (kind 0): deterministic mix of oak / pine / dead tree, height 3.1..3.9 hero heights.
  const h = hash2(wx, wy);
  const kind: ZonePropKind = h < 0.42 ? 'oak' : h < 0.74 ? 'pine' : 'deadTree';
  const tall = 3.1 + hash2(wx + 7, wy + 13) * 0.8;
  return {
    kind,
    gx,
    gy,
    wx,
    wy,
    heightPx: scalePx(Math.min(SCALE_STANDARD.treeMax, Math.max(SCALE_STANDARD.treeMin, tall))),
    collide: 0.14,
    sourceKind: obj.kind,
  };
}

/**
 * Build the isometric-ready description of one real zone from the act world document.
 * `spawnWorld` is the hero entry point in world logical-tile coordinates (defaults to the town door).
 */
export function buildIsoZone(world: RawWorld, zoneId: string, spawnWorld?: { wx: number; wy: number }): IsoZone {
  const zone = world.zones.find((z) => z.id === zoneId);
  if (!zone) throw new Error(`zone ${zoneId} not found`);
  const fullTerrain = decodeRle(world.terrain, world.w * world.h);
  const w = Math.ceil(zone.w / ISO_CELL_TILES);
  const h = Math.ceil(zone.h / ISO_CELL_TILES);
  const terrain = new Uint8Array(w * h);
  const blocked = new Uint8Array(w * h);
  const counts = { grass: 0, dirt: 0, water: 0, rock: 0, marsh: 0, isoGrass: 0, isoDirt: 0, isoOther: 0 };
  // 1) Logical terrain counts (real map tiles) + per-iso-cell composition (majority vote, dirt needs >= 45%).
  const cellDirt = new Uint16Array(w * h);
  const cellTotal = new Uint16Array(w * h);
  const cellBlocked = new Uint16Array(w * h);
  for (let ly = 0; ly < zone.h; ly++) {
    for (let lx = 0; lx < zone.w; lx++) {
      const t = fullTerrain[(zone.y + ly) * world.w + (zone.x + lx)] ?? 0;
      if (t === ISO_TERRAIN.grass) counts.grass++;
      else if (t === ISO_TERRAIN.dirt) counts.dirt++;
      else if (t === ISO_TERRAIN.water) counts.water++;
      else if (t === ISO_TERRAIN.rock) counts.rock++;
      else if (t === ISO_TERRAIN.marsh) counts.marsh++;
      const ci = Math.floor(ly / ISO_CELL_TILES) * w + Math.floor(lx / ISO_CELL_TILES);
      cellTotal[ci]!++;
      if (t === ISO_TERRAIN.dirt) cellDirt[ci]!++;
      if (t === ISO_TERRAIN.water || t === ISO_TERRAIN.rock) cellBlocked[ci]!++;
    }
  }
  for (let i = 0; i < w * h; i++) {
    const total = cellTotal[i]! || 1;
    const dirtFrac = cellDirt[i]! / total;
    const blockedFrac = cellBlocked[i]! / total;
    let t: number = ISO_TERRAIN.grass;
    if (blockedFrac >= 0.5) t = ISO_TERRAIN.water;
    else if (dirtFrac >= 0.45) t = ISO_TERRAIN.dirt;
    terrain[i] = t;
    if (t === ISO_TERRAIN.dirt) counts.isoDirt++;
    else if (t === ISO_TERRAIN.grass) counts.isoGrass++;
    else counts.isoOther++;
    if (t === ISO_TERRAIN.water) blocked[i] = 1;
  }
  const props: ZoneProp[] = [];
  for (const o of world.objects) {
    if (o.x < zone.x || o.y < zone.y || o.x >= zone.x + zone.w || o.y >= zone.y + zone.h) continue;
    props.push(propForObject(o, o.x, o.y, zone));
  }
  // Entry point: the town door of the zone when no explicit spawn is passed.
  const door = zone.doors?.find((d) => d.to === 'town');
  const want = spawnWorld ?? (door ? { wx: door.x + 0.5, wy: door.y + 0.5 } : OUTSKIRTS_DEFAULT_SPAWN);
  const isWalkable = (gx: number, gy: number): boolean => {
    if (gx < 0.45 || gy < 0.45 || gx > w - 0.45 || gy > h - 0.45) return false;
    if (blocked[Math.floor(gy) * w + Math.floor(gx)]) return false;
    for (const p of props) {
      if (Math.hypot(gx - p.gx, gy - p.gy) < p.collide + HERO_RADIUS) return false;
    }
    return true;
  };
  let sgx = (want.wx - zone.x) / ISO_CELL_TILES;
  let sgy = (want.wy - zone.y) / ISO_CELL_TILES;
  sgx = Math.max(0.5, Math.min(w - 0.5, sgx));
  sgy = Math.max(0.5, Math.min(h - 0.5, sgy));
  if (!isWalkable(sgx, sgy)) {
    let found = false;
    for (let r = 1; r <= 12 && !found; r++) {
      for (let dy = -r; dy <= r && !found; dy++) {
        for (let dx = -r; dx <= r && !found; dx++) {
          if (Math.abs(dx) !== r && Math.abs(dy) !== r) continue;
          const nx = Math.floor(sgx) + 0.5 + dx;
          const ny = Math.floor(sgy) + 0.5 + dy;
          if (isWalkable(nx, ny)) {
            sgx = nx;
            sgy = ny;
            found = true;
          }
        }
      }
    }
  }
  return {
    id: zone.id,
    name: zone.name,
    x: zone.x,
    y: zone.y,
    logicalW: zone.w,
    logicalH: zone.h,
    w,
    h,
    cellTiles: ISO_CELL_TILES,
    terrain,
    counts,
    props,
    spawn: { gx: sgx, gy: sgy },
    spawnWorld: { gx: zone.x + sgx * ISO_CELL_TILES, gy: zone.y + sgy * ISO_CELL_TILES },
    blocked,
  };
}

/** Walkability at a local iso-grid position: in bounds, on a non-blocked diamond and clear of props. */
export function isoZoneWalkable(zone: IsoZone, nx: number, ny: number): boolean {
  if (nx < 0.45 || ny < 0.45 || nx > zone.w - 0.45 || ny > zone.h - 0.45) return false;
  if (zone.blocked[Math.floor(ny) * zone.w + Math.floor(nx)]) return false;
  for (const p of zone.props) {
    if (Math.hypot(nx - p.gx, ny - p.gy) < p.collide + HERO_RADIUS) return false;
  }
  return true;
}
