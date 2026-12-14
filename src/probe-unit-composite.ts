/**
 * Reddit palette probe (step 2a): assemble the hero / party mercenaries from
 * their 4 `UnitSprite.layers` into one `RenderTexture` and draw a single sprite
 * per unit instead of 4 separate layer sprites every frame.
 *
 * The RenderTexture is rebuilt only when the unit's appearance signature changes
 * (animation frame texture, palette tint, layer scale, atlas). Equipment swaps
 * change the tint/palette key and therefore trigger exactly one rebuild; a
 * static idle frame with unchanged layers costs one texture bind / draw call.
 *
 * Off by default: `createProbeUnitCompositor(renderer)` returns null when the
 * probe flag is off and no RenderTexture is ever created.
 */
import { Container, RenderTexture, Sprite, type Texture } from 'pixi.js';
import type { Sim } from './sim/sim';
import type { UnitSprite } from './sprites/units';
import { partyMercIds } from './party';
import { isRedditProbeEnabled } from './probe-flags';

export interface CompositeSignatureParts {
  /** Stable id of the atlas/unit art this sprite uses. */
  readonly unit: string;
  /** Per-layer appearance: texture identity, tint, and scale. */
  readonly layers: readonly {
    readonly texture: string | number;
    readonly tint: number;
    readonly sx: number;
    readonly sy: number;
  }[];
  /** Optional equipment / helmet descriptor, so a swap forces a rebuild. */
  readonly equipment?: string;
}

/** Deterministic key; changes whenever any layer's look, frame or equipment changes. */
export function compositeSignature(parts: CompositeSignatureParts): string {
  const layers = parts.layers
    .map((l) => `${l.texture}:${l.tint}:${l.sx}:${l.sy}`)
    .join(',');
  return `${parts.unit}|${parts.equipment ?? ''}|${layers}`;
}

/** Pure rebuild tracker keyed by unit slot. No Pixi/DOM dependencies. */
export class UnitCompositeTracker {
  private readonly sigs = new Map<number, string>();
  private builds = 0;

  /** True exactly when the slot has no cached signature or its signature changed. */
  needsBuild(slot: number, signature: string): boolean {
    if (this.sigs.get(slot) === signature) return false;
    this.sigs.set(slot, signature);
    this.builds++;
    return true;
  }

  signatureOf(slot: number): string | undefined {
    return this.sigs.get(slot);
  }

  forget(slot: number): void {
    this.sigs.delete(slot);
  }

  clear(): void {
    this.sigs.clear();
  }

  get buildCount(): number {
    return this.builds;
  }

  get tracked(): number {
    return this.sigs.size;
  }
}

interface RendererLike {
  resolution?: number;
  render?(options: { container: Container; target: RenderTexture; clear?: boolean }): void;
}

interface CompositeEntry {
  sprite: UnitSprite;
  rt: RenderTexture;
  overlay: Sprite;
  sig: string;
  width: number;
  height: number;
  resolution: number;
}

function layerSignature(sprite: UnitSprite, equipment?: string): string {
  return compositeSignature({
    unit: sprite.atlas.unit,
    layers: sprite.layers.map((l) => ({
      texture: (l.texture as Texture & { uid?: number })?.uid ?? 0,
      tint: l.tint,
      sx: Math.round(l.scale.x * 10000) / 10000,
      sy: Math.round(l.scale.y * 10000) / 10000,
    })),
    equipment,
  });
}

/**
 * Builds and maintains per-slot RenderTextures for the hero and party mercs.
 * Only constructed from `createProbeUnitCompositor` when the probe is enabled.
 */
export class ProbeUnitCompositor {
  private readonly entries = new Map<number, CompositeEntry>();
  private readonly tracker = new UnitCompositeTracker();
  private readonly temp = new Container();
  private readonly tempLayers = [new Sprite(), new Sprite(), new Sprite(), new Sprite()];
  private mercs = new Set<number>();

  constructor(private readonly renderer: RendererLike) {
    for (const l of this.tempLayers) {
      l.anchor.set(0, 0);
      this.temp.addChild(l);
    }
    this.temp.visible = true;
    activeCompositor = this;
  }

  /** Once per drawn frame: resolve which slots are party mercenaries. */
  begin(sim: Sim): void {
    this.mercs = new Set(partyMercIds(sim, false));
  }

  /** Called for a visible `UnitSprite`. Only hero + merc slots are composited. */
  sync(slot: number, sprite: UnitSprite, isHero: boolean): void {
    if (!isHero && !this.mercs.has(slot)) return;
    if (!this.renderer.render || typeof this.renderer.render !== 'function') return;
    const layers = sprite.layers;
    if (!layers.length) return;
    const tex = layers[0].texture;
    if (!tex) return;

    const sig = layerSignature(sprite, isHero ? `hero` : 'merc');
    let entry = this.entries.get(slot);
    if (entry && entry.sprite !== sprite) {
      this.disposeEntry(entry);
      this.entries.delete(slot);
      this.tracker.forget(slot);
      entry = undefined;
    }
    if (!entry) {
      const resolution = this.renderResolution();
      const w = Math.max(1, Math.ceil(layers[0].texture.width * layers[0].scale.x));
      const h = Math.max(1, Math.ceil(layers[0].texture.height * layers[0].scale.y));
      const rt = RenderTexture.create({ width: w, height: h, resolution });
      const overlay = new Sprite(rt);
      overlay.anchor.set(0.5, 0.85);
      overlay.position.set(0, 0);
      sprite.addChildAt(overlay, 0);
      entry = { sprite, rt, overlay, sig: '', width: w, height: h, resolution };
      this.entries.set(slot, entry);
    }
    if (!this.tracker.needsBuild(slot, sig)) return;

    // Size follows the active frame (all 4 layers share one frame rect).
    const width = Math.max(1, Math.ceil(layers[0].texture.width * layers[0].scale.x));
    const height = Math.max(1, Math.ceil(layers[0].texture.height * layers[0].scale.y));
    const resolution = this.renderResolution();
    if (width !== entry.width || height !== entry.height || resolution !== entry.resolution) {
      entry.rt.resize(width, height, resolution);
      entry.width = width;
      entry.height = height;
      entry.resolution = resolution;
      entry.rt.source.update();
    }

    for (let i = 0; i < this.tempLayers.length; i++) {
      const src = layers[i];
      const dst = this.tempLayers[i]!;
      dst.texture = src.texture;
      dst.tint = src.tint;
      dst.alpha = src.alpha;
      dst.scale.set(src.scale.x, src.scale.y);
      dst.position.set(0, 0);
      dst.visible = !!src.texture;
    }
    this.renderer.render({ container: this.temp, target: entry.rt, clear: true });

    // Hide the original layer sprites only after the baked texture is ready so
    // a failed render never leaves the unit invisible.
    for (const l of layers) l.visible = false;
    entry.overlay.visible = true;
    entry.sig = sig;
  }

  private renderResolution(): number {
    const base = this.renderer.resolution && this.renderer.resolution > 0 ? this.renderer.resolution : 1;
    // 2x supersample (capped at 4) keeps the baked sprite crisp at max zoom.
    return Math.min(4, Math.max(1, base * 2));
  }

  private disposeEntry(entry: CompositeEntry): void {
    const sprite = entry.sprite;
    if (!sprite.destroyed) {
      if (entry.overlay.parent === sprite) sprite.removeChild(entry.overlay);
      for (const l of sprite.layers) l.visible = true;
    }
    if (!entry.overlay.destroyed) entry.overlay.destroy({ children: false, texture: false, textureSource: false });
    entry.rt.destroy(true);
  }

  /** Number of baked slots currently alive (diagnostics/tests). */
  get activeSlots(): number {
    return this.entries.size;
  }

  get buildCount(): number {
    return this.tracker.buildCount;
  }

  /** Drop every baked texture and restore the original layer sprites. */
  clear(): void {
    for (const entry of this.entries.values()) this.disposeEntry(entry);
    this.entries.clear();
    this.tracker.clear();
    if (activeCompositor === this) activeCompositor = null;
  }
}

let activeCompositor: ProbeUnitCompositor | null = null;

/**
 * Probe diagnostics for the baked-unit path: how many slots hold a RenderTexture
 * and how many bakes happened so far. Null when the probe is off.
 */
export function compositeDiagnostics(): { slots: number; builds: number } | null {
  if (!activeCompositor) return null;
  return { slots: activeCompositor.activeSlots, builds: activeCompositor.buildCount };
}

/**
 * Factory used by the renderer hook. Returns null when the probe is off (and
 * creates no RenderTexture), or when the renderer cannot render to a texture.
 */
export function createProbeUnitCompositor(
  renderer: RendererLike | null | undefined,
  probeEnabled: boolean = isRedditProbeEnabled(),
): ProbeUnitCompositor | null {
  if (!probeEnabled || !renderer || typeof renderer.render !== 'function') return null;
  return new ProbeUnitCompositor(renderer);
}
