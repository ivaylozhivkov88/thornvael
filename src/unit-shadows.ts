import { Container, Graphics } from 'pixi.js';
import { FP, type Sim } from './sim/sim';

export interface UnitShadowsOptions {
  quality?: number;
}

/**
 * V-03 / R-04..R-06: Elliptical ground contact + NW->SE directional shadows
 * under visible living units.
 */
export class UnitShadowsLayer {
  readonly layer: Container;
  private readonly gfx: Graphics;
  private quality: number;

  constructor(opts: UnitShadowsOptions = {}) {
    this.quality = opts.quality ?? 2;
    this.layer = new Container();
    this.layer.label = 'unit-shadows';
    this.gfx = new Graphics();
    this.layer.addChild(this.gfx);
  }

  setQuality(q: number): void {
    this.quality = q;
  }

  update(
    sim: Sim,
    minWx: number,
    maxWx: number,
    minWy: number,
    maxWy: number,
  ): void {
    const gfx = this.gfx;
    gfx.clear();

    const pad = 48;
    const x0 = minWx - pad;
    const x1 = maxWx + pad;
    const y0 = minWy - pad;
    const y1 = maxWy + pad;
    const drawDirectional = this.quality >= 1;

    for (let i = 0; i < sim.count; i++) {
      // Q171: hidden ambient/off-stage units have no sprite on screen — never leave their shadow
      // ellipse behind as a detached black oval on open grass.
      if (sim.cb.hp[i] <= 0 || sim.hidden[i]) continue;
      const x = sim.x[i] / FP;
      const y = sim.y[i] / FP;
      if (x < x0 || x > x1 || y < y0 || y > y1) continue;

      const r = 12;
      // Ground contact shadow directly under unit feet
      gfx.ellipse(x, y + 3, r * 0.95, r * 0.42).fill({ color: 0x05070c, alpha: 0.42 });

      // NW -> SE directional cast shadow
      if (drawDirectional) {
        gfx.ellipse(x + r * 0.55, y + 3 + r * 0.35, r * 1.15, r * 0.48).fill({ color: 0x05070c, alpha: 0.24 });
      }
    }
  }
}
