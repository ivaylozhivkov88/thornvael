/**
 * Phase 0 isometric prototype math (pure, no DOM): 2:1 diamond tiles, screen/grid mapping,
 * 16-direction row mapping, tile-to-hero scale and the world scale standard.
 *
 * Grid -> screen (y down):  sx = (gx - gy) * HALF_W,  sy = (gx + gy) * HALF_H.
 * +gx is down-right on screen, +gy is down-left; the diamond is exactly 2:1 (640 x 320 px).
 */

export const ISO_TILE_W = 640;
export const ISO_TILE_H = 320;
export const ISO_HALF_W = ISO_TILE_W / 2;
export const ISO_HALF_H = ISO_TILE_H / 2;

/** Square tile used only by the top-down comparison view. */
export const TOP_TILE = 320;

/** Hero class sheet cell is 320 px; drawn at 0.432 => 138 px cell, figure ~119 px tall (276 px figure in the cell). */
export const HERO_CELL = 320;
export const HERO_BASELINE = 306;
export const HERO_SCALE = 0.432;
export const HERO_FIGURE_PX = 276 * HERO_SCALE; // 119.23 px

/**
 * World scale standard (Ivan, 31.12.2026), in hero heights (1 H = HERO_FIGURE_PX = 119 px):
 * hero = one doorway, house ≈ 2x hero, tower ≈ 3x hero, tree 3-4x hero, fence to the waist/chest,
 * barrel to the knee, rock to the waist at most. Tile scale follows the hero, not the other way round.
 */
export const SCALE_STANDARD = {
  hero: 1,
  door: 1,
  house: 2,
  tower: 3,
  treeMin: 3,
  treeMax: 4,
  fence: 0.6,
  barrel: 0.35,
  rockMax: 0.5,
} as const;

/** World height in pixels for a size given in hero heights. */
export const scalePx = (heroHeights: number): number => heroHeights * HERO_FIGURE_PX;

/** Lighting E5: soft light circle around the hero, radius 2.5 hero heights (Ivan, 31.12.2026). */
export const HERO_LIGHT_RADIUS_H = 2.5;
export const HERO_LIGHT_RADIUS_PX = HERO_LIGHT_RADIUS_H * HERO_FIGURE_PX;

/** Diamond edge length in pixels: sqrt(320^2 + 160^2) = 357.77 px. */
export const ISO_TILE_EDGE = Math.hypot(ISO_HALF_W, ISO_HALF_H);
/** Tile edge in hero heights: 357.77 / 119.23 = 3.001 (~3 hero heights). */
export const TILE_EDGE_IN_HERO_HEIGHTS = ISO_TILE_EDGE / HERO_FIGURE_PX;

/** Sheet row order for 16 directions: clockwise from south (matches hero-classes manifest + legacy unit sheets). */
export const DIR16_ORDER = [
  'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW',
  'N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE',
] as const;

export interface ScreenPos {
  x: number;
  y: number;
}

export function gridToIso(gx: number, gy: number): ScreenPos {
  return { x: (gx - gy) * ISO_HALF_W, y: (gx + gy) * ISO_HALF_H };
}

export function isoToGrid(x: number, y: number): { gx: number; gy: number } {
  return {
    gx: (x / ISO_HALF_W + y / ISO_HALF_H) / 2,
    gy: (-x / ISO_HALF_W + y / ISO_HALF_H) / 2,
  };
}

export function gridToTop(gx: number, gy: number): ScreenPos {
  return { x: gx * TOP_TILE, y: gy * TOP_TILE };
}

export function topToGrid(x: number, y: number): { gx: number; gy: number } {
  return { gx: x / TOP_TILE, gy: y / TOP_TILE };
}

/** Grid-space delta for a screen-space velocity (linear inverse of the projection). */
export function screenVelToGrid(vx: number, vy: number): { dx: number; dy: number } {
  return {
    dx: (vx / ISO_HALF_W + vy / ISO_HALF_H) / 2,
    dy: (-vx / ISO_HALF_W + vy / ISO_HALF_H) / 2,
  };
}

/**
 * Sheet row (0 = S, 1 = SSW, ... clockwise from south; 4 = W, 8 = N, 12 = E) for a screen-space
 * movement vector. Screen angle 0 = east, +y down; row k faces 90deg + k * 22.5deg.
 */
export function sectorForScreenVector(vx: number, vy: number): number {
  if (vx === 0 && vy === 0) return 0;
  const angle = Math.atan2(vy, vx);
  return ((Math.round((angle - Math.PI / 2) / (Math.PI / 8)) % 16) + 16) % 16;
}

/** Painter's depth on the isometric floor: larger = closer to the camera = drawn later. */
export function isoDepth(gx: number, gy: number): number {
  return gx + gy;
}

/** True when an actor at (actorGx, actorGy) stands behind a prop at (propGx, propGy) on the iso floor. */
export function isBehindProp(actorGx: number, actorGy: number, propGx: number, propGy: number): boolean {
  return isoDepth(actorGx, actorGy) < isoDepth(propGx, propGy);
}
