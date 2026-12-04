import type { CampaignNode } from './campaign';
import { bakeBlocked, type MapObject } from './map';
import { type MapDoc, rleDecode } from './mapdoc';

/**
 * The stitched act worlds (`act<act>-world`) hold one zone per campaign node: a single town zone
 * (`id: "town"`) plus one zone per mission (`id: "m12"`, `id: "m24"`, ...). Gameplay every act runs
 * on that one map; the small `src/missions/mNN-*.map.json` files are data sources only.
 */

export type Act = 1 | 2 | 3 | 4;

export type WorldZone = NonNullable<MapDoc['zones']>[number];

export interface NodePlacement {
  /** Registry key of the stitched world, e.g. `act2-world`. */
  map: string;
  /** Zone of the world the node plays in: `town` for a town node, `m12` for `m12-redmarsh-border`. */
  zoneId: string;
}

export const worldMapFor = (act: Act): string => `act${act}-world`;

/** The mission tag of a node (`m12-redmarsh-border` → `m12`). */
function missionTag(node: Pick<CampaignNode, 'id' | 'kind'>): string {
  if (node.kind === 'town') return 'town';
  const tag = /^(m\d{2})-/.exec(node.id)?.[1];
  if (!tag) throw new Error(`Campaign node "${node.id}" has no stitched-world zone (expected an mNN- prefix).`);
  return tag;
}

/**
 * The world zone a campaign node occupies. Without the world's zone ids the canonical tag is
 * returned (`m12`). With them, the id is normalised by prefix: Act I splits the opening mission
 * into `m01-outskirts` … `m01-warcamp`, so `m01-blood-at-the-ford` resolves to `m01-outskirts`.
 */
export function zoneIdForNode(node: Pick<CampaignNode, 'id' | 'kind'>, zoneIds?: readonly string[]): string {
  const tag = missionTag(node);
  if (!zoneIds) return tag;
  if (zoneIds.includes(tag)) return tag;
  const prefixed = zoneIds.find((id) => id.startsWith(`${tag}-`));
  if (prefixed) return prefixed;
  throw new Error(`Campaign node "${node.id}" has no zone in its act world (looked for "${tag}" or "${tag}-*").`);
}

/** Where a campaign node plays: its act's stitched world and the zone inside it. */
export function nodePlacement(act: Act, node: Pick<CampaignNode, 'id' | 'kind'>, doc?: MapDoc): NodePlacement {
  return {
    map: worldMapFor(act),
    zoneId: zoneIdForNode(
      node,
      doc?.zones?.map((z) => z.id),
    ),
  };
}

/** Look the zone up in a world document; a missing zone is a data defect, so it throws. */
export function zoneOf(doc: MapDoc, zoneId: string): WorldZone {
  const zone = doc.zones?.find((z) => z.id === zoneId);
  if (!zone) {
    const known = (doc.zones ?? []).map((z) => z.id).join(', ') || '(none)';
    throw new Error(`World "${doc.name}" has no zone "${zoneId}". Known zones: ${known}.`);
  }
  return zone;
}

export interface Tile {
  x: number;
  y: number;
}

/**
 * The tile the hero starts on when a node is entered:
 * - town nodes: the town centre,
 * - mission nodes: the zone's town-side door (the first door back to a zone without a monster group).
 * A blocked candidate is nudged to the nearest walkable tile inside the same zone.
 */
export function spawnTileForZone(doc: MapDoc, zoneId: string): Tile {
  const zone = zoneOf(doc, zoneId);
  let x = zone.x + Math.floor(zone.w / 2);
  let y = zone.y + Math.floor(zone.h / 2);
  if (zone.group !== 0) {
    const townDoor =
      zone.doors?.find((d) => doc.zones?.some((other) => other.id === d.to && other.group === 0)) ?? zone.doors?.[0];
    if (townDoor) {
      x = townDoor.x;
      y = townDoor.y;
    }
  }
  return nearestWalkable(doc, zone, x, y);
}

/** Spawn tile for a campaign node loaded from its act's world document. */
export function spawnTileForNode(doc: MapDoc, act: Act, node: Pick<CampaignNode, 'id' | 'kind'>): Tile {
  const placement = nodePlacement(act, node, doc);
  return spawnTileForZone(doc, placement.zoneId);
}

function nearestWalkable(doc: MapDoc, zone: WorldZone, startX: number, startY: number): Tile {
  const w = doc.w;
  const h = doc.h;
  const terrain = rleDecode(doc.terrain, w * h);
  const objects: MapObject[] = doc.objects.map((o) => ({ kind: o.kind, x: o.x, y: o.y }));
  const blocked = bakeBlocked(w, h, terrain, objects);
  const x0 = Math.max(0, zone.x);
  const y0 = Math.max(0, zone.y);
  const x1 = Math.min(w - 1, zone.x + zone.w - 1);
  const y1 = Math.min(h - 1, zone.y + zone.h - 1);
  const inside = (x: number, y: number): boolean => x >= x0 && x <= x1 && y >= y0 && y <= y1;
  const walkable = (x: number, y: number): boolean => inside(x, y) && blocked[y * w + x] === 0;
  const sx = Math.min(x1, Math.max(x0, Math.floor(startX)));
  const sy = Math.min(y1, Math.max(y0, Math.floor(startY)));
  if (walkable(sx, sy)) return { x: sx, y: sy };
  const seen = new Uint8Array(w * h);
  const queue: number[] = [sy * w + sx];
  seen[queue[0]] = 1;
  for (let i = 0; i < queue.length; i++) {
    const cell = queue[i];
    const cx = cell % w;
    const cy = (cell / w) | 0;
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const nx = cx + dx;
      const ny = cy + dy;
      if (!inside(nx, ny)) continue;
      const k = ny * w + nx;
      if (seen[k]) continue;
      seen[k] = 1;
      if (blocked[k] === 0) return { x: nx, y: ny };
      queue.push(k);
    }
  }
  throw new Error(`Zone "${zone.id}" in "${doc.name}" has no walkable spawn tile.`);
}

/** Zone ids in a world that have a monster group (the campaign mission zones). */
export function missionZoneIds(doc: MapDoc): string[] {
  return (doc.zones ?? []).filter((z) => z.group !== 0).map((z) => z.id);
}
