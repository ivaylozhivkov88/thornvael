import { Texture } from 'pixi.js';

export type BossTelegraphId = 'morvessa' | 'gorrathul' | 'vesperion' | 'ashkarath';
export type BossTelegraphKind = 'cone' | 'ring' | 'glyph' | 'line';

const KINDS: readonly BossTelegraphKind[] = ['cone', 'ring', 'glyph', 'line'];

export interface CleanTelegraphEntry {
  image: string;
  size: { w: number; h: number };
  anchor: { x: number; y: number };
}

export interface CleanTelegraphSprite {
  texture: Texture;
  size: { w: number; h: number };
  anchor: { x: number; y: number };
}

export interface TelegraphPlacement {
  scaleX: number;
  scaleY: number;
  rotation: number;
  anchorX: number;
  anchorY: number;
  alpha: number;
}

/**
 * T-016: the 16 clean cropped boss telegraphs in `public/boss-telegraphs/<boss>/<kind>.png`
 * (caption bar and frame cut away, anchors per kind in `index.json`) are drawn on the ground
 * layer with additive blending. The index is fetched lazily on the first telegraph draw, and
 * each PNG is loaded on demand, so boot is untouched; until a clean texture is ready the
 * caller falls back to the placeholder frames in `art-wave3/boss-telegraphs.png`.
 */
export class BossTelegraphLibrary {
  private started = false;
  private indexReady = false;
  private entries = new Map<string, CleanTelegraphEntry>();
  private loading = new Map<string, Promise<CleanTelegraphSprite | null>>();
  private sprites = new Map<string, CleanTelegraphSprite>();
  private failed = new Set<string>();
  private base = './';

  private ensureIndex(): void {
    if (this.started) return;
    this.started = true;
    if (typeof fetch !== 'function' || typeof Image === 'undefined') return;
    this.base = import.meta.env.BASE_URL ?? './';
    void (async () => {
      try {
        const res = await fetch(`${this.base}boss-telegraphs/index.json`);
        if (!res.ok) return;
        const doc = (await res.json()) as {
          bosses?: Record<string, Partial<Record<BossTelegraphKind, CleanTelegraphEntry>>>;
        };
        for (const [boss, kinds] of Object.entries(doc?.bosses ?? {})) {
          for (const kind of KINDS) {
            const e = kinds?.[kind];
            if (!e?.image || !(e.size?.w > 0) || !(e.size?.h > 0)) continue;
            this.entries.set(`${boss}/${kind}`, {
              image: e.image,
              size: { w: e.size.w, h: e.size.h },
              anchor: e.anchor ?? { x: 0.5, y: 0.5 },
            });
          }
        }
        this.indexReady = true;
      } catch {
        /* atlas fallback keeps drawing */
      }
    })();
  }

  /** Starts loading the four clean telegraphs for a boss once it is visible. */
  preloadBoss(boss: string): void {
    for (const kind of KINDS) this.get(boss, kind);
  }

  /** Returns the ready clean telegraph texture, starting its image load on first request. */
  get(boss: string, kind: BossTelegraphKind): CleanTelegraphSprite | undefined {
    this.ensureIndex();
    const key = `${boss}/${kind}`;
    const ready = this.sprites.get(key);
    if (ready) return ready;
    if (!this.indexReady || this.failed.has(key) || this.loading.has(key)) return undefined;
    const entry = this.entries.get(key);
    if (!entry) {
      this.failed.add(key);
      return undefined;
    }
    this.loading.set(
      key,
      new Promise<CleanTelegraphSprite | null>((resolve) => {
        const img = new Image();
        img.onload = () => {
          try {
            const texture = Texture.from(img);
            texture.source.scaleMode = 'linear';
            resolve({ texture, size: { ...entry.size }, anchor: { ...entry.anchor } });
          } catch {
            resolve(null);
          }
        };
        img.onerror = () => resolve(null);
        img.src = `${this.base}boss-telegraphs/${entry.image}`;
      }).then((sprite) => {
        this.loading.delete(key);
        if (sprite) this.sprites.set(key, sprite);
        else this.failed.add(key);
        return sprite;
      }),
    );
    return undefined;
  }

  /** Test helper: clear cached index/textures. */
  reset(): void {
    this.started = false;
    this.indexReady = false;
    this.entries.clear();
    this.loading.clear();
    this.sprites.clear();
    this.failed.clear();
  }
}

export const bossTelegraphArt = new BossTelegraphLibrary();

/**
 * Placement of a clean telegraph around `(x, y)` in world pixels. Sizes are normalised to the
 * footprint the old 128 px placeholder frames used (`128 * radiusPx / 58`), so telegraphs keep
 * their in-game reach while the higher-resolution art stays sharp.
 */
export function explicitTelegraphPlacement(
  kind: BossTelegraphKind,
  size: { w: number; h: number },
  anchor: { x: number; y: number },
  radiusPx: number,
  angle: number,
  chargeRatio: number,
): TelegraphPlacement {
  const footprint = Math.max(0.25, radiusPx / 58) * 128;
  const step = Math.min(3, Math.max(0, Math.floor(chargeRatio * 4)));
  const pulse = 1 + step * 0.04;
  if (kind === 'cone') {
    const s = footprint / Math.max(size.w, size.h);
    return {
      scaleX: s,
      scaleY: s,
      rotation: angle + Math.PI / 2,
      anchorX: anchor.x,
      anchorY: anchor.y,
      alpha: 0.8 + step * 0.04,
    };
  }
  if (kind === 'line') {
    const s = (Math.max(64, radiusPx * 1.05) * pulse) / size.w;
    return {
      scaleX: s,
      scaleY: s,
      rotation: angle,
      anchorX: anchor.x,
      anchorY: anchor.y,
      alpha: 0.75 + step * 0.05,
    };
  }
  const s = (footprint * pulse) / Math.max(size.w, size.h);
  return {
    scaleX: s,
    scaleY: s,
    rotation: 0,
    anchorX: anchor.x,
    anchorY: anchor.y,
    alpha: kind === 'glyph' ? 0.85 + step * 0.03 : 0.75 + step * 0.05,
  };
}
