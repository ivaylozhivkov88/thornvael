import { describe, expect, it } from 'vitest';
import {
  DIR16_ORDER,
  HERO_FIGURE_PX,
  ISO_TILE_EDGE,
  ISO_TILE_H,
  ISO_TILE_W,
  TILE_EDGE_IN_HERO_HEIGHTS,
  gridToIso,
  gridToTop,
  isBehindProp,
  isoDepth,
  isoToGrid,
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

  it('tile edge covers about three hero heights', () => {
    expect(HERO_FIGURE_PX).toBeCloseTo(276 * 0.26, 5);
    expect(ISO_TILE_EDGE).toBeCloseTo(Math.hypot(192, 96), 5);
    expect(TILE_EDGE_IN_HERO_HEIGHTS).toBeGreaterThan(2.9);
    expect(TILE_EDGE_IN_HERO_HEIGHTS).toBeLessThan(3.1);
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
    const oak = { gx: 8.1, gy: 9.3 };
    // Actor just north of the oak: lower gx+gy -> drawn first -> covered by the tree.
    expect(isoDepth(8.0, 8.4)).toBeLessThan(isoDepth(oak.gx, oak.gy));
    expect(isBehindProp(8.0, 8.4, oak.gx, oak.gy)).toBe(true);
    // Actor just south of the oak: higher gx+gy -> drawn later -> in front of the tree.
    expect(isBehindProp(8.2, 10.2, oak.gx, oak.gy)).toBe(false);
    // Fence segments run along -gy (up-right): depth strictly decreases up the line, so an actor walking
    // up-right (lower gx+gy) is drawn behind the next segment and in front of the one it just passed.
    const fence = [9.9, 9.4, 8.9, 8.4, 7.9, 7.4].map((gy) => isoDepth(9.4, gy));
    expect(fence).toEqual([19.3, 18.8, 18.3, 17.8, 17.3, 16.8]);
    // Actor standing on the line at (9.4, 8.6): behind the lower segment (8.9), in front of (8.4).
    expect(isBehindProp(9.4, 8.6, 9.4, 8.9)).toBe(true);
    expect(isBehindProp(9.4, 8.6, 9.4, 8.4)).toBe(false);
  });

  it('top-down comparison view keeps the same grid with square tiles', () => {
    const t = gridToTop(3, 5);
    expect(t.x).toBe(3 * 192);
    expect(t.y).toBe(5 * 192);
    const back = topToGrid(t.x, t.y);
    expect(back.gx).toBeCloseTo(3, 6);
    expect(back.gy).toBeCloseTo(5, 6);
  });
});
