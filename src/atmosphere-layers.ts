import { Container, Graphics } from 'pixi.js';
import { isReducedMotionActive } from './atmosphere';

export interface AtmosphereLayersOptions {
  quality?: number;
}

/**
 * V-05.2–V-05.4: Parallax creeping fog layers and additive dawn/dusk light rays.
 * Coordinates with AestheticVfxSystem by keeping fog subtle so the scene never turns milky.
 */
export class AtmosphereLayers {
  readonly layer: Container;
  private readonly fogLayer: Graphics;
  private readonly rayLayer: Graphics;
  private quality: number;
  private timeSec = 0;
  private lastW = 0;
  private lastH = 0;

  constructor(opts: AtmosphereLayersOptions = {}) {
    this.quality = opts.quality ?? 2;
    this.layer = new Container();
    this.layer.label = 'atmosphere-layers';

    this.fogLayer = new Graphics();
    this.fogLayer.label = 'parallax-fog';
    this.rayLayer = new Graphics();
    this.rayLayer.label = 'light-rays';
    this.rayLayer.blendMode = 'add';

    this.layer.addChild(this.fogLayer, this.rayLayer);
  }

  setQuality(q: number): void {
    this.quality = q;
  }

  update(
    dtMs: number,
    camX: number,
    camY: number,
    viewW: number,
    viewH: number,
    daylight: number,
    biome: string,
  ): void {
    if (this.quality <= 0 || isReducedMotionActive() || viewW <= 0 || viewH <= 0) {
      this.layer.visible = false;
      return;
    }
    this.layer.visible = true;
    this.timeSec += Math.min(0.1, Math.max(0, dtMs / 1000));

    const dlNorm = Math.max(0, Math.min(1, daylight / 255));
    // Stronger mist at dawn/dusk/night; subtle during bright noon
    const biomeBoost = biome === 'marsh' || biome === 'swamp' ? 1.35 : biome === 'volcanic' ? 0.85 : 1.0;
    const fogAlpha = (0.06 + 0.1 * (1 - dlNorm)) * biomeBoost;
    // Light rays peak around dawn/dusk (dlNorm ~ 0.45..0.75)
    const rayStrength = Math.max(0, 1 - Math.abs(dlNorm - 0.6) * 2.2) * (this.quality >= 2 ? 0.09 : 0.045);

    this.redraw(camX, camY, viewW, viewH, fogAlpha, rayStrength);
  }

  private redraw(
    camX: number,
    camY: number,
    viewW: number,
    viewH: number,
    fogAlpha: number,
    rayStrength: number,
  ): void {
    this.lastW = viewW;
    this.lastH = viewH;

    this.fogLayer.clear();
    const bands = this.quality >= 2 ? 3 : 2;
    for (let b = 0; b < bands; b++) {
      const parallax = 0.18 + b * 0.14;
      const driftX = this.timeSec * (10 + b * 6) - camX * parallax;
      const driftY = Math.sin(this.timeSec * 0.25 + b) * 14 - camY * (parallax * 0.4);
      const bandW = Math.max(260, viewW * 0.42);
      const bandH = Math.max(120, viewH * 0.22);
      const stepX = bandW * 0.85;
      const count = Math.ceil(viewW / stepX) + 2;
      const startX = ((driftX % stepX) + stepX) % stepX - stepX;
      const baseY = viewH * (0.28 + b * 0.26) + (driftY % 60);

      for (let i = 0; i < count; i++) {
        const cx = startX + i * stepX + bandW * 0.5;
        this.fogLayer.ellipse(cx, baseY, bandW * 0.55, bandH * 0.5);
        this.fogLayer.fill({ color: 0x8ea09a, alpha: fogAlpha / bands });
      }
    }

    this.rayLayer.clear();
    if (rayStrength > 0.005) {
      const rayCount = this.quality >= 2 ? 4 : 2;
      for (let r = 0; r < rayCount; r++) {
        const sway = Math.sin(this.timeSec * 0.35 + r * 1.7) * 24;
        const x0 = viewW * (0.12 + r * 0.24) + sway;
        const topW = 55 + (r % 2) * 25;
        const botW = 190 + (r % 2) * 50;
        const xEnd = x0 + viewH * 0.38; // NW -> SE diagonal rays
        this.rayLayer.poly([
          x0, -20,
          x0 + topW, -20,
          xEnd + botW, viewH + 20,
          xEnd, viewH + 20,
        ]);
        this.rayLayer.fill({ color: 0xffd090, alpha: rayStrength });
      }
    }
  }
}
