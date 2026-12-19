import { Container, Graphics, Sprite, Texture } from 'pixi.js';
import { Kind } from './sim/combat';
import { FP, type Sim } from './sim/sim';
import { bossSpriteDef } from './sprites/units';

export interface UnitShadowsOptions {
  quality?: number;
}

/**
 * SPR1: soft ground contact shadows under visible living units.
 *
 * Contact shadows are pooled sprites with a pre-rendered radial-gradient
 * texture (soft edges, no hard ellipse rim) sized per unit: bosses and the
 * hero cast wider shadows than small critters, so units sit on the ground
 * instead of floating over a one-size oval. Radius mirrors the renderer's
 * visual scale choices (boss def scale, KIND_LOOK table, champion ×1.2);
 * family-visual ×1.32 is approximated away (render.ts-local table).
 * A NW->SE directional cast shadow is added at quality >= 1.
 * Without a DOM (unit tests) the layer falls back to graphics ellipses.
 */
export class UnitShadowsLayer {
  readonly layer: Container;
  private readonly gfx: Graphics;
  private quality: number;
  private readonly pool: Sprite[] = [];
  private shadowTexture: Texture | null = null;
  private textureTried = false;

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

  /** Soft radial-gradient contact-shadow texture, built lazily (DOM-guarded for tests). */
  private getTexture(): Texture | null {
    if (this.textureTried) return this.shadowTexture;
    this.textureTried = true;
    if (typeof document === 'undefined') return null;
    const size = 64;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(5,7,12,0.52)');
    grad.addColorStop(0.55, 'rgba(5,7,12,0.34)');
    grad.addColorStop(1, 'rgba(5,7,12,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    this.shadowTexture = Texture.from(canvas);
    return this.shadowTexture;
  }

  private spriteAt(index: number, tex: Texture): Sprite {
    let sprite = this.pool[index];
    if (!sprite) {
      sprite = new Sprite(tex);
      sprite.anchor.set(0.5);
      this.layer.addChild(sprite);
      this.pool[index] = sprite;
    }
    return sprite;
  }

  update(
    sim: Sim,
    minWx: number,
    maxWx: number,
    minWy: number,
    maxWy: number,
  ): void {
    const tex = this.getTexture();
    const pad = 48;
    const x0 = minWx - pad;
    const x1 = maxWx + pad;
    const y0 = minWy - pad;
    const y1 = maxWy + pad;
    const drawDirectional = this.quality >= 1;

    if (!tex) {
      // Fallback (tests/no canvas): hard ellipses, still sized per unit.
      const gfx = this.gfx;
      gfx.clear();
      for (let i = 0; i < sim.count; i++) {
        if (sim.cb.hp[i] <= 0 || sim.hidden[i]) continue;
        const x = sim.x[i] / FP;
        const y = sim.y[i] / FP;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        const r = shadowRadiusFor(sim, i);
        gfx.ellipse(x, y + 3, r * 0.95, r * 0.42).fill({ color: 0x05070c, alpha: 0.42 });
        if (drawDirectional) {
          gfx.ellipse(x + r * 0.55, y + 3 + r * 0.35, r * 1.15, r * 0.48).fill({ color: 0x05070c, alpha: 0.24 });
        }
      }
      return;
    }

    this.gfx.clear();
    let used = 0;
    for (let i = 0; i < sim.count; i++) {
      // Q171: hidden ambient/off-stage units have no sprite on screen — never leave their shadow
      // ellipse behind as a detached black oval on open grass.
      if (sim.cb.hp[i] <= 0 || sim.hidden[i]) continue;
      const x = sim.x[i] / FP;
      const y = sim.y[i] / FP;
      if (x < x0 || x > x1 || y < y0 || y > y1) continue;
      const r = shadowRadiusFor(sim, i);

      const contact = this.spriteAt(used++, tex);
      contact.visible = true;
      contact.position.set(x, y + 3);
      contact.scale.set((2 * r) / 64, ((2 * r) / 64) * 0.55);
      contact.alpha = 1;

      if (drawDirectional) {
        const cast = this.spriteAt(used++, tex);
        cast.visible = true;
        cast.position.set(x + r * 0.55, y + 3 + r * 0.35);
        cast.scale.set(((2 * r) / 64) * 1.35, ((2 * r) / 64) * 1.35 * 0.42);
        cast.alpha = 0.55;
      }
    }
    for (let i = used; i < this.pool.length; i++) this.pool[i]!.visible = false;
  }

  destroyTexture(): void {
    this.shadowTexture?.destroy(true);
    this.shadowTexture = null;
    this.textureTried = false;
  }
}

/** Visual scale by kind, mirroring render.ts KIND_LOOK (kept local to avoid a render import cycle). */
const KIND_SHADOW_SCALE: Readonly<Record<number, number>> = {
  [Kind.Warrior]: 1.35,
  [Kind.Archer]: 1.25,
  [Kind.Hero]: 1.85,
  [Kind.Mage]: 1.28,
  [Kind.Gnoll]: 1.35,
  [Kind.Golem]: 1.85,
  [Kind.Imp]: 1.22,
};

/**
 * Contact-shadow radius (world px) for a unit: boss def scale, else kind
 * scale with the champion ×1.2 multiplier the renderer applies — so rats and
 * bosses no longer share one fixed oval.
 */
export function shadowRadiusFor(sim: Sim, i: number): number {
  const famId = (sim.cb.family?.[i] ?? '') as string;
  const boss = famId ? bossSpriteDef(famId) : null;
  if (boss) return Math.max(6, 9 * boss.scale);
  const champMul = (sim.cb.bossMods?.[i]?.length ?? 0) > 0 ? 1.2 : 1;
  const scale = (KIND_SHADOW_SCALE[sim.cb.kind[i]] ?? 1) * champMul;
  return Math.max(5, 9 * scale);
}
