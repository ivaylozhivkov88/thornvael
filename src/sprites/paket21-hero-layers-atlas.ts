/**
 * Runtime loader for Paket 21 + 22 Tier 1 hero / heroine 16-direction overlay layers
 * (armor walk/run, sword walk/run/attack, spear walk/run/attack, shield walk/run).
 * Missing / undecodable sheets resolve to null so the base Paket 20 body keeps rendering cleanly.
 */
import { Rectangle, Texture } from 'pixi.js';
import type { Dir16Sex } from './hero16';
import { DEFAULT_LOAD_TIMEOUT_MS, withTimeout } from './load-pool';
import {
  PAKET21_HERO_LAYERS,
  layerRowForSector,
  paket21LayerClip,
  type HeroLayerClipName,
  type HeroLayerSlot,
  type Paket21LayerClipManifest,
} from './paket21-hero-layers';

const ALL_SLOTS: readonly HeroLayerSlot[] = ['armor', 'sword', 'spear', 'shield'];
const ALL_CLIPS: readonly HeroLayerClipName[] = ['walk', 'run', 'attack'];

export class Paket21HeroLayersAtlas {
  private readonly resolved = new Map<
    string,
    { clip: Paket21LayerClipManifest; base: Texture; frames: Texture[] }
  >();
  private destroyed = false;

  private constructor(readonly sex: Dir16Sex) {}

  private key(slot: HeroLayerSlot, clip: HeroLayerClipName): string {
    return `${slot}:${clip}`;
  }

  has(slot: HeroLayerSlot, clip: HeroLayerClipName): boolean {
    return this.resolved.has(this.key(slot, clip));
  }

  clip(slot: HeroLayerSlot, clip: HeroLayerClipName): Paket21LayerClipManifest | null {
    return this.resolved.get(this.key(slot, clip))?.clip ?? null;
  }

  frame(slot: HeroLayerSlot, clip: HeroLayerClipName, sector: number, frameIndex = 0): Texture | null {
    const entry = this.resolved.get(this.key(slot, clip));
    if (!entry) return null;
    const s = ((Math.round(sector) % 16) + 16) % 16;
    const f = Math.max(0, Math.min(entry.clip.frames - 1, Math.round(frameIndex)));
    return entry.frames[s * entry.clip.frames + f] ?? null;
  }

  static forTest(
    sex: Dir16Sex,
    sheets: Record<string, { base: Texture; frames: Texture[] }>,
  ): Paket21HeroLayersAtlas {
    const atlas = new Paket21HeroLayersAtlas(sex);
    for (const slot of ALL_SLOTS) {
      for (const clipName of ALL_CLIPS) {
        const clip = paket21LayerClip(sex, slot, clipName);
        const sheet = sheets[`${slot}:${clipName}`];
        if (!clip || !sheet) continue;
        atlas.resolved.set(`${slot}:${clipName}`, { clip, base: sheet.base, frames: sheet.frames });
      }
    }
    return atlas;
  }

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    for (const c of this.resolved.values()) {
      for (const f of c.frames) f.destroy(false);
      c.base.destroy(true);
    }
    this.resolved.clear();
  }

  private static readonly cache = new Map<Dir16Sex, Paket21HeroLayersAtlas>();
  private static readonly pending = new Map<Dir16Sex, Promise<Paket21HeroLayersAtlas | null>>();

  static loaded(sex: Dir16Sex): Paket21HeroLayersAtlas | undefined {
    return Paket21HeroLayersAtlas.cache.get(sex);
  }

  static release(sex: Dir16Sex): boolean {
    const atlas = Paket21HeroLayersAtlas.cache.get(sex);
    if (!atlas) return false;
    Paket21HeroLayersAtlas.cache.delete(sex);
    atlas.destroy();
    return true;
  }

  static load(sex: Dir16Sex, timeoutMs = DEFAULT_LOAD_TIMEOUT_MS): Promise<Paket21HeroLayersAtlas | null> {
    const cached = Paket21HeroLayersAtlas.cache.get(sex);
    if (cached) return Promise.resolve(cached);
    const pending = Paket21HeroLayersAtlas.pending.get(sex);
    if (pending) return pending;
    if (typeof document === 'undefined' || typeof Image === 'undefined') return Promise.resolve(null);
    const base = import.meta.env?.BASE_URL ?? '/';
    const promise = (async () => {
      const atlas = new Paket21HeroLayersAtlas(sex);
      try {
        const [cw, ch] = PAKET21_HERO_LAYERS.cell;
        for (const slot of ALL_SLOTS) {
          for (const clipName of ALL_CLIPS) {
            const clip = paket21LayerClip(sex, slot, clipName);
            if (!clip) continue;
            const w = clip.cols * cw;
            const h = clip.rows * ch;
            const im = new Image();
            im.src = `${base}${clip.file}`;
            await withTimeout(im.decode(), timeoutMs, `paket21 layer sheet ${clip.file}`);
            if (im.naturalWidth !== w || im.naturalHeight !== h) {
              throw new Error(`${clip.file}: sheet ${im.naturalWidth}x${im.naturalHeight} != ${w}x${h}`);
            }
            const tex = Texture.from(im);
            tex.source.scaleMode = 'linear';
            const frames: Texture[] = [];
            for (let s = 0; s < 16; s++) {
              const row = layerRowForSector(s);
              for (let f = 0; f < clip.frames; f++) {
                frames.push(new Texture({ source: tex.source, frame: new Rectangle(f * cw, row * ch, cw, ch) }));
              }
            }
            atlas.resolved.set(`${slot}:${clipName}`, { clip, base: tex, frames });
          }
        }
        return atlas;
      } catch (err) {
        console.warn(`[paket21-22] ${sex} hero layers unavailable:`, err);
        atlas.destroy();
        return null;
      }
    })().then((atlas) => {
      Paket21HeroLayersAtlas.pending.delete(sex);
      if (atlas && !Paket21HeroLayersAtlas.cache.has(sex)) Paket21HeroLayersAtlas.cache.set(sex, atlas);
      return atlas;
    });
    Paket21HeroLayersAtlas.pending.set(sex, promise);
    return promise;
  }
}
