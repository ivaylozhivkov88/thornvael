/**
 * Runtime loader for portrait-matched hero class 16-direction sheets
 * (public/art/hero-classes/manifest.json).
 */
import { Rectangle, Texture } from 'pixi.js';
import {
  HERO_CLASS_ANIM,
  heroClassActor,
  heroClassSheetSize,
  type HeroClassClipManifest,
  type HeroClassKey,
} from './hero-class-anim';
import { DEFAULT_LOAD_TIMEOUT_MS, withTimeout } from './load-pool';
import { PAKET20_HERO_CLIP_NAMES, paket20RowForSector, type Paket20HeroClipName } from './paket20-hero';

export class HeroClassAtlas {
  private readonly resolved = new Map<Paket20HeroClipName, { clip: HeroClassClipManifest; base: Texture; frames: Texture[] }>();
  private destroyed = false;

  private constructor(readonly key: HeroClassKey) {}

  hasClip(clip: Paket20HeroClipName): boolean {
    return this.resolved.has(clip);
  }

  clip(clip: Paket20HeroClipName): HeroClassClipManifest | null {
    return this.resolved.get(clip)?.clip ?? null;
  }

  frameCount(clip: Paket20HeroClipName): number {
    return this.resolved.get(clip)?.clip.frames ?? 0;
  }

  /** Texture for one DIR16 sector (0 = S .. 15 = SSW) and frame index. */
  frame(clip: Paket20HeroClipName, sector: number, frameIndex = 0): Texture | null {
    const c = this.resolved.get(clip);
    if (!c) return null;
    const s = ((Math.round(sector) % 16) + 16) % 16;
    const f = Math.max(0, Math.min(c.clip.frames - 1, Math.round(frameIndex)));
    return c.frames[s * c.clip.frames + f] ?? null;
  }

  static forTest(
    key: HeroClassKey,
    sheets: Partial<Record<Paket20HeroClipName, { base: Texture; frames: Texture[] }>>,
  ): HeroClassAtlas {
    const atlas = new HeroClassAtlas(key);
    const actor = heroClassActor(key);
    if (!actor) return atlas;
    for (const clipName of PAKET20_HERO_CLIP_NAMES) {
      const sheet = sheets[clipName];
      const clip = actor.clips[clipName];
      if (!sheet || !clip) continue;
      atlas.resolved.set(clipName, { clip, base: sheet.base, frames: sheet.frames });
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

  private static readonly cache = new Map<HeroClassKey, HeroClassAtlas>();
  private static readonly pending = new Map<HeroClassKey, Promise<HeroClassAtlas | null>>();

  static loaded(key: HeroClassKey): HeroClassAtlas | undefined {
    return HeroClassAtlas.cache.get(key);
  }

  static release(key: HeroClassKey): boolean {
    const atlas = HeroClassAtlas.cache.get(key);
    if (!atlas) return false;
    HeroClassAtlas.cache.delete(key);
    atlas.destroy();
    return true;
  }

  static load(key: HeroClassKey, timeoutMs = DEFAULT_LOAD_TIMEOUT_MS): Promise<HeroClassAtlas | null> {
    const cached = HeroClassAtlas.cache.get(key);
    if (cached) return Promise.resolve(cached);
    const pending = HeroClassAtlas.pending.get(key);
    if (pending) return pending;
    const actor = heroClassActor(key);
    if (!actor || typeof document === 'undefined' || typeof Image === 'undefined') return Promise.resolve(null);
    const base = import.meta.env?.BASE_URL ?? '/';
    const promise = (async () => {
      const atlas = new HeroClassAtlas(key);
      try {
        for (const clipName of PAKET20_HERO_CLIP_NAMES) {
          const clip = actor.clips[clipName];
          if (!clip) continue;
          const [w, h] = heroClassSheetSize(clip);
          const im = new Image();
          im.src = `${base}${clip.file}`;
          await withTimeout(im.decode(), timeoutMs, `hero-class sheet ${clip.file}`);
          if (im.naturalWidth !== w || im.naturalHeight !== h) {
            throw new Error(`${clip.file}: sheet ${im.naturalWidth}x${im.naturalHeight} != manifest ${w}x${h}`);
          }
          const tex = Texture.from(im);
          tex.source.scaleMode = 'linear';
          const [cw, ch] = HERO_CLASS_ANIM.cell;
          const frames: Texture[] = [];
          for (let s = 0; s < 16; s++) {
            const row = paket20RowForSector(s);
            for (let f = 0; f < clip.frames; f++) {
              frames.push(new Texture({ source: tex.source, frame: new Rectangle(f * cw, row * ch, cw, ch) }));
            }
          }
          atlas.resolved.set(clipName, { clip, base: tex, frames });
        }
        if (atlas.resolved.size === 0) return null;
        HeroClassAtlas.cache.set(key, atlas);
        return atlas;
      } catch (err) {
        atlas.destroy();
        console.warn(`hero-class ${key} load failed:`, err);
        return null;
      } finally {
        HeroClassAtlas.pending.delete(key);
      }
    })();
    HeroClassAtlas.pending.set(key, promise);
    return promise;
  }
}
