import { Container, Sprite, Texture } from 'pixi.js';
import { TILE, type GameMap, type MapObject } from '../map';
import { paintTerrainChunk, type SceneryPlacement } from '../terrain';
import { DEFAULT_MOBILE_VRAM_BUDGET, defaultVramBudgetBytes, estimateTextureBytes, type LruVramManager } from './vram-manager';

export const STATIC_PROP_CHUNK_SIZE = 32;

export interface StaticPropBatchItem {
  readonly x: number;
  readonly y: number;
  readonly dynamic?: boolean;
}

export interface StaticPropChunkBatch<T extends StaticPropBatchItem = StaticPropBatchItem> {
  readonly cx: number;
  readonly cy: number;
  readonly key: string;
  readonly items: T[];
  readonly cacheAsTexture: boolean;
}

export interface StaticBatchSummary<T extends StaticPropBatchItem = StaticPropBatchItem> {
  readonly chunkSize: number;
  readonly totalItems: number;
  readonly batchCount: number;
  readonly batches: StaticPropChunkBatch<T>[];
  readonly byKey: Map<string, StaticPropChunkBatch<T>>;
  readonly cacheAsTexture: boolean;
}

/**
 * Group static world props/objects into spatial chunk batches (default 32x32 tiles)
 * so per-frame culling and static container caching operate per chunk instead of per item.
 */
export function groupStaticPropsByChunk<T extends StaticPropBatchItem>(
  items: readonly T[],
  chunkSize = STATIC_PROP_CHUNK_SIZE,
): StaticBatchSummary<T> {
  const chunk = Number.isFinite(chunkSize) && chunkSize > 0 ? Math.floor(chunkSize) : STATIC_PROP_CHUNK_SIZE;
  const byKey = new Map<string, StaticPropChunkBatch<T>>();
  const batches: StaticPropChunkBatch<T>[] = [];
  let totalItems = 0;

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (!item || item.dynamic === true) continue;
    if (!Number.isFinite(item.x) || !Number.isFinite(item.y)) continue;
    const cx = Math.floor(item.x / chunk);
    const cy = Math.floor(item.y / chunk);
    const key = `${cx},${cy}`;
    let batch = byKey.get(key);
    if (!batch) {
      batch = { cx, cy, key, items: [], cacheAsTexture: true };
      byKey.set(key, batch);
      batches.push(batch);
    }
    batch.items.push(item);
    totalItems++;
  }

  return {
    chunkSize: chunk,
    totalItems,
    batchCount: batches.length,
    batches,
    byKey,
    cacheAsTexture: batches.length > 0,
  };
}

type CacheableContainer = Container & {
  cacheAsTexture?: (val: boolean) => void;
  updateCacheTexture?: () => void;
  isCachedAsTexture?: boolean;
};

/**
 * Guarded PixiJS v8 `cacheAsTexture` toggle that tolerates destroyed containers,
 * headless test mocks, and WebGL context loss/restore.
 */
export function setContainerCacheAsTexture(
  container: Container | null | undefined,
  enabled: boolean,
): boolean {
  if (!container || container.destroyed) return false;
  const maybe = container as CacheableContainer;
  if (typeof maybe.cacheAsTexture !== 'function') return false;
  try {
    if (enabled) {
      if (!maybe.isCachedAsTexture) maybe.cacheAsTexture(true);
      else maybe.updateCacheTexture?.();
      return true;
    }
    if (maybe.isCachedAsTexture) maybe.cacheAsTexture(false);
    return false;
  } catch {
    return false;
  }
}

/** Refresh a cached container's backing texture after WebGL context restoration. */
export function invalidateCachedContainer(container: Container | null | undefined): boolean {
  if (!container || container.destroyed) return false;
  const maybe = container as CacheableContainer;
  if (!maybe.isCachedAsTexture) return false;
  try {
    maybe.updateCacheTexture?.();
    return true;
  } catch {
    return false;
  }
}

export interface ChunkCoord {
  cx: number;
  cy: number;
  key: string;
  distSq: number;
}

export interface TileViewport {
  readonly x0: number;
  readonly y0: number;
  readonly x1: number;
  readonly y1: number;
}

export function chunkSizeForMap(mapW: number, mapH: number): number {
  return Math.max(mapW, mapH) > 128 ? 32 : 16;
}

/**
 * Compute the camera's visible chunk ring (+1 chunk border around `vt`),
 * sorted closest-first and capped at `maxChunks`. Pure, deterministic, no DOM/Pixi.
 */
export function neededChunkCoords(
  mapW: number,
  mapH: number,
  vt: TileViewport,
  chunk = chunkSizeForMap(mapW, mapH),
  maxChunks = 24,
  winter = 0,
): ChunkCoord[] {
  if (mapW <= 0 || mapH <= 0 || chunk <= 0 || maxChunks <= 0) return [];
  const maxCxBound = Math.ceil(mapW / chunk) - 1;
  const maxCyBound = Math.ceil(mapH / chunk) - 1;
  const minCx = Math.max(0, Math.floor(vt.x0 / chunk) - 1);
  const maxCx = Math.min(maxCxBound, Math.floor(vt.x1 / chunk) + 1);
  const minCy = Math.max(0, Math.floor(vt.y0 / chunk) - 1);
  const maxCy = Math.min(maxCyBound, Math.floor(vt.y1 / chunk) + 1);

  const centerCx = (vt.x0 + vt.x1) / (2 * chunk);
  const centerCy = (vt.y0 + vt.y1) / (2 * chunk);

  const needed: ChunkCoord[] = [];
  for (let cy = minCy; cy <= maxCy; cy++) {
    for (let cx = minCx; cx <= maxCx; cx++) {
      const dx = cx + 0.5 - centerCx;
      const dy = cy + 0.5 - centerCy;
      needed.push({ cx, cy, key: `${cx},${cy},${winter}`, distSq: dx * dx + dy * dy });
    }
  }
  needed.sort((a, b) => a.distSq - b.distSq);
  return needed.slice(0, maxChunks);
}

interface BakedChunk {
  cx: number;
  cy: number;
  key: string;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  tex: Texture;
  sprite: Sprite;
  lastUsed: number;
}

/**
 * Bounded 24-slot LRU/distance-evicted cache of pre-baked terrain chunks.
 */
export class TerrainChunkCache {
  readonly chunks = new Container();
  private readonly maxChunks: number;
  private chunk = 16;
  private chunkAccessSeq = 0;
  private terrainArt?: HTMLImageElement;
  private scenery: readonly SceneryPlacement[] = [];
  private vram?: LruVramManager;
  private nextSlotId = 0;
  private readonly chunkPool: BakedChunk[] = [];
  private readonly chunkMap = new Map<string, BakedChunk>();
  private staticBatches?: StaticBatchSummary<MapObject>;

  constructor(maxChunks?: number) {
    this.maxChunks = maxChunks ?? (defaultVramBudgetBytes() <= DEFAULT_MOBILE_VRAM_BUDGET ? 12 : 24);
  }

  init(map: GameMap, terrainArt: HTMLImageElement, scenery: readonly SceneryPlacement[], vram?: LruVramManager): void {
    this.terrainArt = terrainArt;
    this.scenery = scenery;
    this.vram = vram;
    this.chunk = chunkSizeForMap(map.w, map.h);
    this.staticBatches = groupStaticPropsByChunk(map.objects, this.chunk);
    this.chunks.cullable = false;
  }

  getBatchStats(): {
    chunkSize: number;
    activeChunks: number;
    pooledChunks: number;
    staticPropBatches: number;
    cacheAsTexture: boolean;
  } {
    let activeChunks = 0;
    for (const p of this.chunkPool) {
      if (p.sprite.visible) activeChunks++;
    }
    return {
      chunkSize: this.chunk,
      activeChunks,
      pooledChunks: this.chunkPool.length,
      staticPropBatches: this.staticBatches?.batchCount ?? 0,
      cacheAsTexture: Boolean(this.chunks.isCachedAsTexture || this.staticBatches?.cacheAsTexture),
    };
  }

  invalidateCache(): void {
    invalidateCachedContainer(this.chunks);
  }

  update(
    map: GameMap,
    vt: TileViewport,
    winter = 0,
  ): void {
    if (!this.terrainArt) return;
    const chunk = this.chunk;
    const chunkSizePx = chunk * TILE;
    const centerCx = (vt.x0 + vt.x1) / (2 * chunk);
    const centerCy = (vt.y0 + vt.y1) / (2 * chunk);

    const toBake = neededChunkCoords(map.w, map.h, vt, chunk, this.maxChunks, winter);
    const activeKeys = new Set(toBake.map((n) => n.key));
    const seq = ++this.chunkAccessSeq;

    for (const req of toBake) {
      let item = this.chunkMap.get(req.key);
      if (item) {
        item.lastUsed = seq;
        item.sprite.visible = true;
        continue;
      }

      if (this.chunkPool.length < this.maxChunks) {
        const cv = document.createElement('canvas');
        cv.width = cv.height = chunkSizePx;
        const ctx = cv.getContext('2d')!;
        paintTerrainChunk(ctx, map, req.cx, req.cy, this.terrainArt, this.scenery, chunk, { winter });
        const tex = Texture.from(cv);
        const sprite = new Sprite(tex);
        sprite.position.set(req.cx * chunkSizePx, req.cy * chunkSizePx);
        sprite.visible = true;
        this.chunks.addChild(sprite);

        item = {
          cx: req.cx,
          cy: req.cy,
          key: req.key,
          canvas: cv,
          ctx,
          tex,
          sprite,
          lastUsed: seq,
        };
        this.chunkPool.push(item);
        this.chunkMap.set(req.key, item);
        if (this.vram) {
          const slotKey = `chunk:slot-${this.nextSlotId++}`;
          this.vram.register({
            key: slotKey,
            bytes: estimateTextureBytes(chunkSizePx, chunkSizePx),
            pinned: true,
            onEvict: () => {},
          });
        }
      } else {
        let victim: BakedChunk | null = null;
        let maxDist = -1;
        for (const p of this.chunkPool) {
          if (!activeKeys.has(p.key)) {
            const d = (p.cx + 0.5 - centerCx) ** 2 + (p.cy + 0.5 - centerCy) ** 2;
            if (d > maxDist) {
              maxDist = d;
              victim = p;
            }
          }
        }

        if (!victim) {
          let oldest = Infinity;
          for (const p of this.chunkPool) {
            if (!activeKeys.has(p.key) && p.lastUsed < oldest) {
              oldest = p.lastUsed;
              victim = p;
            }
          }
        }

        if (victim) {
          this.chunkMap.delete(victim.key);
          victim.cx = req.cx;
          victim.cy = req.cy;
          victim.key = req.key;
          victim.lastUsed = seq;
          victim.ctx.clearRect(0, 0, chunkSizePx, chunkSizePx);
          paintTerrainChunk(victim.ctx, map, req.cx, req.cy, this.terrainArt, this.scenery, chunk, { winter });
          victim.tex.source.update();
          victim.sprite.position.set(req.cx * chunkSizePx, req.cy * chunkSizePx);
          victim.sprite.visible = true;
          this.chunkMap.set(req.key, victim);
        }
      }
    }

    for (const p of this.chunkPool) {
      if (!activeKeys.has(p.key)) {
        p.sprite.visible = false;
      }
    }
  }

  destroy(): void {
    setContainerCacheAsTexture(this.chunks, false);
    for (const p of this.chunkPool) {
      p.canvas.width = 0;
      p.canvas.height = 0;
      p.tex.destroy(true);
      p.sprite.destroy();
    }
    this.chunkPool.length = 0;
    this.chunkMap.clear();
    this.terrainArt = undefined;
    this.scenery = [];
    const safeChildren = this.chunks.children.every((c) => typeof (c as { emit?: unknown }).emit === 'function');
    if (safeChildren) {
      this.chunks.destroy({ children: true });
    } else {
      this.chunks.children.length = 0;
      this.chunks.destroy({ children: false });
    }
  }
}
