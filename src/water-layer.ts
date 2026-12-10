import { Container, Graphics } from 'pixi.js';
import { isReducedMotionActive } from './atmosphere';
import { Terrain, TILE, type GameMap } from './map';

export interface WaterLayerOptions {
  quality?: number;
}

/**
 * V-02: Lightweight water surface shimmer & ripple overlay for visible water tiles.
 * Gated by quality >= 1 and !isReducedMotionActive().
 */
export class WaterLayer {
  readonly layer: Container;
  private readonly gfx: Graphics;
  private quality: number;
  private timeSec = 0;

  constructor(opts: WaterLayerOptions = {}) {
    this.quality = opts.quality ?? 2;
    this.layer = new Container();
    this.layer.label = 'water-shimmer';
    this.gfx = new Graphics();
    this.layer.addChild(this.gfx);
  }

  setQuality(q: number): void {
    this.quality = q;
  }

  update(
    dtMs: number,
    map: GameMap,
    minTx: number,
    maxTx: number,
    minTy: number,
    maxTy: number,
  ): void {
    if (this.quality < 1 || isReducedMotionActive()) {
      this.layer.visible = false;
      return;
    }
    this.layer.visible = true;
    this.timeSec += Math.min(0.1, Math.max(0, dtMs / 1000));

    const gfx = this.gfx;
    gfx.clear();

    const mw = map.w;
    const mh = map.h;
    const x0 = Math.max(0, minTx);
    const x1 = Math.min(mw - 1, maxTx);
    const y0 = Math.max(0, minTy);
    const y1 = Math.min(mh - 1, maxTy);
    const stride = this.quality >= 2 ? 1 : 2;

    for (let ty = y0; ty <= y1; ty += stride) {
      const row = ty * mw;
      for (let tx = x0; tx <= x1; tx += stride) {
        if (map.terrain[row + tx] !== Terrain.Water) continue;

        const h = ((tx * 73856093) ^ (ty * 19349663)) >>> 0;
        if ((h & 3) > 1) continue; // ~50% of water tiles

        const phase = this.timeSec * 2.1 + (h & 255) * 0.04;
        const wave = 0.5 + 0.5 * Math.sin(phase);
        const alpha = 0.08 + 0.14 * wave;

        const wx = tx * TILE + 6 + ((h >> 4) & 15);
        const wy = ty * TILE + 8 + ((h >> 8) & 15);
        const len = 6 + ((h >> 12) & 7);
        const drift = Math.sin(phase * 0.7) * 2.5;

        gfx.moveTo(wx + drift, wy).lineTo(wx + drift + len, wy);
        gfx.stroke({ color: 0xb8e0ff, width: 1.2, alpha });

        if (this.quality >= 2 && (h & 15) === 0) {
          const rPhase = (this.timeSec * 0.65 + ((h >> 16) & 63) * 0.02) % 1;
          const rAlpha = (1 - rPhase) * 0.16;
          if (rAlpha > 0.01) {
            gfx.circle(wx + len * 0.5, wy, 2 + rPhase * 8);
            gfx.stroke({ color: 0xd8f0ff, width: 1, alpha: rAlpha });
          }
        }
      }
    }
  }
}
