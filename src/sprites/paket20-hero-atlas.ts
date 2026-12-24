/**
 * Runtime loader for the paket 20 hero / heroine 16-direction multi-frame sheets
 * (public/art/paket20/hero-anim.json + 7 WebP per sex). Each sheet is alpha WebP, so the
 * decoder uses it directly (no chroma key at load). Missing / broken sheets resolve to null
 * and the caller keeps the hero16 / legacy visuals as fallback.
 */
import { Rectangle, Texture } from 'pixi.js';
import type { Dir16Sex } from './hero16';
import { DEFAULT_LOAD_TIMEOUT_MS, withTimeout } from './load-pool';
import {
  PAKET20_HERO_ANIM,
  PAKET20_HERO_CLIP_NAMES,
  paket20Clip,
  paket20RowForSector,
  paket20SheetSize,
  type Paket20HeroClipManifest,
  type Paket20HeroClipName,
} from './paket20-hero';

export class Paket20HeroAtlas {
  private readonly resolved = new Map<Paket20HeroClipName, { clip: Paket20HeroClipManifest; base: Texture; frames: Texture[] }>();
  private destroyed = false;

  private constructor(readonly sex: Dir16Sex) {}

  hasClip(clip: Paket20HeroClipName): boolean {
    return this.resolved.has(clip);
  }

  clip(clip: Paket20HeroClipName): Paket20HeroClipManifest | null {
    return this.resolved.get(clip)?.clip ?? null;
  }

  frameCount(clip: Paket20HeroClipName): number {
    return this.resolved.get(clip)?.clip.frames ?? 0;
  }

  /** Texture for one direction/frame. Sector = DIR16 index (0 = S .. 15 = SSW); frames are sector-major. */
  frame(clip: Paket20HeroClipName, sector: number, frameIndex = 0): Texture | null {
    const c = this.resolved.get(clip);
    if (!c) return null;
    const s = ((Math.round(sector) % 16) + 16) % 16;
    const f = Math.max(0, Math.min(c.clip.frames - 1, Math.round(frameIndex)));
    return c.frames[s * c.clip.frames + f] ?? null;
  }

  /** Test seam: build an atlas from pre-made textures (same layout as the real loader). */
  static forTest(
    sex: Dir16Sex,
    sheets: Partial<Record<Paket20HeroClipName, { base: Texture; frames: Texture[] }>>,
  ): Paket20HeroAtlas {
    const atlas = new Paket20HeroAtlas(sex);
    for (const clip of PAKET20_HERO_CLIP_NAMES) {
      const sheet = sheets[clip];
      if (!sheet) continue;
      atlas.resolved.set(clip, { clip: paket20Clip(sex, clip), base: sheet.base, frames: sheet.frames });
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

  private static readonly cache = new Map<Dir16Sex, Paket20HeroAtlas>();
  private static readonly pending = new Map<Dir16Sex, Promise<Paket20HeroAtlas | null>>();

  static loaded(sex: Dir16Sex): Paket20HeroAtlas | undefined {
    return Paket20HeroAtlas.cache.get(sex);
  }

  static release(sex: Dir16Sex): boolean {
    const atlas = Paket20HeroAtlas.cache.get(sex);
    if (!atlas) return false;
    Paket20HeroAtlas.cache.delete(sex);
    atlas.destroy();
    return true;
  }

  /**
   * Load (once) the 7 sheets of one sex. Any missing, undecodable or wrongly sized sheet
   * fails the whole set, so the hero never mixes new and old body art mid-animation.
   */
  static load(sex: Dir16Sex, timeoutMs = DEFAULT_LOAD_TIMEOUT_MS): Promise<Paket20HeroAtlas | null> {
    const cached = Paket20HeroAtlas.cache.get(sex);
    if (cached) return Promise.resolve(cached);
    const pending = Paket20HeroAtlas.pending.get(sex);
    if (pending) return pending;
    if (typeof document === 'undefined' || typeof Image === 'undefined') return Promise.resolve(null);
    const base = import.meta.env?.BASE_URL ?? '/';
    const promise = (async () => {
      const atlas = new Paket20HeroAtlas(sex);
      try {
        for (const clipName of PAKET20_HERO_CLIP_NAMES) {
          const clip = paket20Clip(sex, clipName);
          const [w, h] = paket20SheetSize(clip);
          const im = new Image();
          im.src = `${base}${clip.file}`;
          await withTimeout(im.decode(), timeoutMs, `paket20 hero sheet ${clip.file}`);
          if (im.naturalWidth !== w || im.naturalHeight !== h) {
            throw new Error(`${clip.file}: sheet ${im.naturalWidth}x${im.naturalHeight} != manifest ${w}x${h}`);
          }
          const tex = Texture.from(im);
          tex.source.scaleMode = 'linear';
          const [cw, ch] = PAKET20_HERO_ANIM.cell;
          const frames: Texture[] = [];
          for (let s = 0; s < 16; s++) {
            const row = paket20RowForSector(s);
            for (let f = 0; f < clip.frames; f++) {
              frames.push(new Texture({ source: tex.source, frame: new Rectangle(f * cw, row * ch, cw, ch) }));
            }
          }
          atlas.resolved.set(clipName, { clip, base: tex, frames });
        }
        return atlas;
      } catch (err) {
        console.warn(`[paket20] ${sex} hero sheets unavailable, keeping hero16/legacy fallback:`, err);
        atlas.destroy();
        return null;
      }
    })().then((atlas) => {
      Paket20HeroAtlas.pending.delete(sex);
      if (atlas && !Paket20HeroAtlas.cache.has(sex)) Paket20HeroAtlas.cache.set(sex, atlas);
      return atlas;
    });
    Paket20HeroAtlas.pending.set(sex, promise);
    return promise;
  }
}
