import { Container, Graphics } from 'pixi.js';
import { isReducedMotionActive } from './atmosphere';

export interface GrassLayerOptions {
  quality?: number;
}

/**
 * V-01: Interactive swaying grass tufts split into back/front layers around units.
 * Bends away from the hero/unit positions and sways with wind; gated by quality tier & reducedMotion.
 */
export class GrassLayer {
  readonly backLayer: Container;
  readonly frontLayer: Container;
  private readonly backGfx: Graphics;
  private readonly frontGfx: Graphics;
  private quality: number;
  private timeSec = 0;

  constructor(opts: GrassLayerOptions = {}) {
    this.quality = opts.quality ?? 2;
    this.backLayer = new Container();
    this.backLayer.label = 'grass-back';
    this.frontLayer = new Container();
    this.frontLayer.label = 'grass-front';

    this.backGfx = new Graphics();
    this.frontGfx = new Graphics();
    this.backLayer.addChild(this.backGfx);
    this.frontLayer.addChild(this.frontGfx);
  }

  setQuality(q: number): void {
    this.quality = q;
  }

  update(
    dtMs: number,
    camX: number,
    camY: number,
    zoom: number,
    viewW: number,
    viewH: number,
    heroX: number,
    heroY: number,
  ): void {
    if (this.quality <= 0 || isReducedMotionActive() || viewW <= 0 || viewH <= 0) {
      this.backLayer.visible = false;
      this.frontLayer.visible = false;
      return;
    }
    this.backLayer.visible = true;
    this.frontLayer.visible = true;
    this.timeSec += Math.min(0.1, Math.max(0, dtMs / 1000));

    const invZ = 1 / Math.max(0.25, zoom);
    const minX = camX * invZ - 32;
    const minY = camY * invZ - 32;
    const maxX = (camX + viewW) * invZ + 32;
    const maxY = (camY + viewH) * invZ + 32;

    const step = this.quality >= 2 ? 48 : 72;
    const startX = Math.floor(minX / step) * step;
    const startY = Math.floor(minY / step) * step;

    this.backGfx.clear();
    this.frontGfx.clear();

    for (let y = startY; y <= maxY; y += step) {
      const target = y <= heroY ? this.backGfx : this.frontGfx;
      for (let x = startX; x <= maxX; x += step) {
        // Deterministic pseudo-random jitter per cell
        const h = ((x * 73856093) ^ (y * 19349663)) >>> 0;
        if ((h & 3) === 0) continue; // ~75% coverage
        const jx = x + ((h >> 4) & 15) - 8;
        const jy = y + ((h >> 8) & 15) - 8;

        const dx = jx - heroX;
        const dy = jy - heroY;
        const distSq = dx * dx + dy * dy;
        let bendX = Math.sin(this.timeSec * 2.1 + jx * 0.04 + jy * 0.02) * 3.2;
        let bendY = 0;
        if (distSq < 1600 && distSq > 1) {
          const dist = Math.sqrt(distSq);
          const push = (1 - dist / 40) * 10;
          bendX += (dx / dist) * push;
          bendY += (dy / dist) * (push * 0.45);
        }

        target.moveTo(jx, jy);
        target.lineTo(jx + bendX - 2, jy - 9 + bendY);
        target.moveTo(jx + 3, jy + 1);
        target.lineTo(jx + 3 + bendX * 1.1, jy - 11 + bendY);
      }
    }
    this.backGfx.stroke({ width: 1.5, color: 0x3b482e, alpha: 0.72 });
    this.frontGfx.stroke({ width: 1.5, color: 0x465436, alpha: 0.78 });
  }
}
