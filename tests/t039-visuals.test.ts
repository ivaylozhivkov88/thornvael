import { describe, expect, it } from 'vitest';
import {
  getBiomeAtmosphereConfig,
  normalizeAtmosphereBiome,
  resolveRegionAtmosphere,
} from '../src/atmosphere';
import { AtmosphereLayers } from '../src/atmosphere-layers';
import { GrassLayer } from '../src/grass-layer';
import { WaterLayer } from '../src/water-layer';
import { Terrain } from '../src/map';
import type { GameMap } from '../src/map';

function waterMap(): GameMap {
  const w = 16;
  const h = 16;
  const terrain = new Uint8Array(w * h);
  terrain[5 * w + 5] = Terrain.Water;
  return {
    w,
    h,
    terrain,
    height: new Uint8Array(w * h),
    blocked: new Uint8Array(w * h),
    objects: [],
    light: new Uint8Array(w * h).fill(200),
  };
}

describe('T-039 visuals: atmosphere, grass and water layers', () => {
  it('gives every key biome a particle config and keeps winter on snow', () => {
    expect(normalizeAtmosphereBiome('snow')).toBe('highlands');
    const highlands = getBiomeAtmosphereConfig('highlands');
    expect(highlands.layers.some((l) => l.effect === 'snow')).toBe(true);
    const marsh = getBiomeAtmosphereConfig('marsh');
    expect(marsh.layers.some((l) => l.effect === 'fog' || l.effect === 'fireflies' || l.effect === 'spores')).toBe(true);
    const region = resolveRegionAtmosphere({ weather: 'fog' } as never, 'forest');
    expect(region.biome).toBe('marsh');
  });

  it('constructs and updates the three visual layers at every quality without throwing', () => {
    const map = waterMap();
    for (const quality of [0, 1, 2]) {
      const water = new WaterLayer({ quality });
      water.update(16, map, 0, 15, 0, 15);
      expect(typeof water.layer.visible).toBe('boolean');

      const grass = new GrassLayer({ quality });
      grass.update(16, 0, 0, 1, 640, 480, 8, 8);
      expect(grass.backLayer.visible || quality === 0).toBe(true);

      const layers = new AtmosphereLayers({ quality });
      layers.update(16, 0, 0, 640, 480, 160, 'marsh');
      expect(layers.layer.children.length).toBeGreaterThanOrEqual(2);
    }
  });
});
