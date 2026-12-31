import { describe, expect, it } from 'vitest';
import {
  DIR16_ORDER,
  HERO_FIGURE_PX,
  HERO_LIGHT_RADIUS_H,
  HERO_LIGHT_RADIUS_PX,
  ISO_TILE_EDGE,
  ISO_TILE_H,
  ISO_TILE_W,
  SCALE_STANDARD,
  TILE_EDGE_IN_HERO_HEIGHTS,
  TOP_TILE,
  gridToIso,
  gridToTop,
  isBehindProp,
  isoDepth,
  isoToGrid,
  scalePx,
  screenVelToGrid,
  sectorForScreenVector,
  topToGrid,
} from '../src/iso-projection';

describe('isometric prototype math (Phase 0)', () => {
  it('uses 2:1 diamond tiles and round-trips grid <-> screen', () => {
    expect(ISO_TILE_W / ISO_TILE_H).toBe(2);
    for (const [gx, gy] of [[0, 0], [3.25, 7.5], [13, 1], [6.4, 6.4]]) {
      const p = gridToIso(gx!, gy!);
      const back = isoToGrid(p.x, p.y);
      expect(back.gx).toBeCloseTo(gx!, 6);
      expect(back.gy).toBeCloseTo(gy!, 6);
    }
    // one step +gx is down-right by half a tile width and half a tile height
    const origin = gridToIso(0, 0);
    const step = gridToIso(1, 0);
    expect(step.x - origin.x).toBeCloseTo(ISO_TILE_W / 2, 6);
    expect(step.y - origin.y).toBeCloseTo(ISO_TILE_H / 2, 6);
    const stepGy = gridToIso(0, 1);
    expect(stepGy.x - origin.x).toBeCloseTo(-ISO_TILE_W / 2, 6);
    expect(stepGy.y - origin.y).toBeCloseTo(ISO_TILE_H / 2, 6);
    // screen velocity -> grid delta is the inverse of the projection
    const v = screenVelToGrid(100, 50);
    const iso = gridToIso(v.dx, v.dy);
    expect(iso.x).toBeCloseTo(100, 6);
    expect(iso.y).toBeCloseTo(50, 6);
  });

  it('hero is >= 1.5x the old 72 px and the tile edge covers about three hero heights', () => {
    expect(HERO_FIGURE_PX).toBeCloseTo(276 * 0.432, 5);
    expect(HERO_FIGURE_PX).toBeGreaterThanOrEqual(72 * 1.5);
    expect(ISO_TILE_EDGE).toBeCloseTo(Math.hypot(320, 160), 5);
    expect(TILE_EDGE_IN_HERO_HEIGHTS).toBeGreaterThan(2.95);
    expect(TILE_EDGE_IN_HERO_HEIGHTS).toBeLessThan(3.05);
  });

  it('world scale standard: door 1, house 2, tower 3, tree 3-4, fence 0.6, barrel 0.35, rock <= 0.5 hero heights', () => {
    expect(SCALE_STANDARD.hero).toBe(1);
    expect(SCALE_STANDARD.door).toBe(1);
    expect(SCALE_STANDARD.house).toBe(2);
    expect(SCALE_STANDARD.tower).toBe(3);
    expect(SCALE_STANDARD.treeMin).toBe(3);
    expect(SCALE_STANDARD.treeMax).toBe(4);
    expect(SCALE_STANDARD.fence).toBe(0.6);
    expect(SCALE_STANDARD.barrel).toBe(0.35);
    expect(SCALE_STANDARD.rockMax).toBe(0.5);
    expect(scalePx(SCALE_STANDARD.fence)).toBeCloseTo(HERO_FIGURE_PX * 0.6, 5);
    // Fence sits at waist/chest height, well under the hero; a 3.5x tree towers over the hero.
    expect(scalePx(SCALE_STANDARD.fence)).toBeLessThan(HERO_FIGURE_PX * 0.7);
    expect(scalePx(3.5)).toBeGreaterThan(HERO_FIGURE_PX * 3);
    expect(scalePx(SCALE_STANDARD.rockMax)).toBeLessThanOrEqual(HERO_FIGURE_PX * 0.5 + 1e-9);
    // Lighting E5: the soft light circle around the hero has radius 2.5 hero heights.
    expect(HERO_LIGHT_RADIUS_H).toBe(2.5);
    expect(HERO_LIGHT_RADIUS_PX).toBeCloseTo(2.5 * HERO_FIGURE_PX, 6);
    expect(HERO_LIGHT_RADIUS_PX).toBeGreaterThan(250);
  });

  it('maps 16 screen movement directions to the right sprite sheet rows', () => {
    expect(DIR16_ORDER).toHaveLength(16);
    expect(DIR16_ORDER[0]).toBe('S');
    expect(DIR16_ORDER[4]).toBe('W');
    expect(DIR16_ORDER[8]).toBe('N');
    expect(DIR16_ORDER[12]).toBe('E');
    // Cardinal screen vectors.
    expect(DIR16_ORDER[sectorForScreenVector(0, 1)]).toBe('S');
    expect(DIR16_ORDER[sectorForScreenVector(1, 0)]).toBe('E');
    expect(DIR16_ORDER[sectorForScreenVector(0, -1)]).toBe('N');
    expect(DIR16_ORDER[sectorForScreenVector(-1, 0)]).toBe('W');
    // All 16 compass vectors hit 16 distinct rows in clockwise order from south (screen +y down).
    for (let k = 0; k < 16; k++) {
      const angle = Math.PI / 2 + (k * Math.PI) / 8;
      expect(sectorForScreenVector(Math.cos(angle), Math.sin(angle))).toBe(k);
    }
    // Isometric floor axes: W/A/S/D screen vectors (up/left/down/right) and their diagonals.
    expect(DIR16_ORDER[sectorForScreenVector(0, -1)]).toBe('N');
    expect(DIR16_ORDER[sectorForScreenVector(-1, 1)]).toBe('SW');
    expect(DIR16_ORDER[sectorForScreenVector(1, -1)]).toBe('NE');
    // Zero vector keeps row 0.
    expect(sectorForScreenVector(0, 0)).toBe(0);
  });

  it('y-sorts an actor behind/in front of a prop by floor depth', () => {
    const oak = { gx: 7.12, gy: 7.94 };
    // Actor just north of the oak: lower gx+gy -> drawn first -> covered by the tree.
    expect(isoDepth(7.0, 7.7)).toBeLessThan(isoDepth(oak.gx, oak.gy));
    expect(isBehindProp(7.0, 7.7, oak.gx, oak.gy)).toBe(true);
    // Actor just south of the oak: higher gx+gy -> drawn later -> in front of the tree.
    expect(isBehindProp(7.3, 8.2, oak.gx, oak.gy)).toBe(false);
    // Fence segments run along -gy (up-right): depth strictly decreases up the line, so an actor walking
    // up-right (lower gx+gy) is drawn behind the next segment and in front of the one it just passed.
    const fence = [7.6, 7.37, 7.14, 6.91, 6.68, 6.45].map((gy) => isoDepth(8.0, gy));
    [15.6, 15.37, 15.14, 14.91, 14.68, 14.45].forEach((d, i) => expect(fence[i]).toBeCloseTo(d, 6));
    for (let i = 1; i < fence.length; i++) expect(fence[i]!).toBeLessThan(fence[i - 1]!);
    // Actor standing on the line at (8.0, 7.25): behind the lower segment (7.37), in front of (7.14).
    expect(isBehindProp(8.0, 7.25, 8.0, 7.37)).toBe(true);
    expect(isBehindProp(8.0, 7.25, 8.0, 7.14)).toBe(false);
  });

  it('top-down comparison view keeps the same grid with square tiles', () => {
    const t = gridToTop(3, 5);
    expect(t.x).toBe(3 * TOP_TILE);
    expect(t.y).toBe(5 * TOP_TILE);
    expect(TOP_TILE).toBe(320);
    const back = topToGrid(t.x, t.y);
    expect(back.gx).toBeCloseTo(3, 6);
    expect(back.gy).toBeCloseTo(5, 6);
  });
});
