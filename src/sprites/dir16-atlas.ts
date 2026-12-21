/**
 * Runtime loader for 16-direction hero layer sets (`public/art/sprites/<set>-16/`)
 * and their derived overlay pieces (`public/sprites/hero16/`). Fetches the
 * manifest, normalises it, decodes the 16 PNGs per sex once and hands out
 * textures with their restored-cell offsets.
 */
import { Texture } from 'pixi.js';
import { DEFAULT_LOAD_TIMEOUT_MS, fetchWithTimeout, withTimeout } from './load-pool';
import {
  DIR4_FRAMES,
  DIR4_SECTORS,
  DIR16_SECTORS,
  HERO16_PIECES_PATH,
  dir4TrimmedFile,
  dir16FramePlacement,
  dir16PieceFile,
  dir16TrimmedFile,
  normalizeDir4AttackManifest,
  normalizeDir16Manifest,
  normalizeDir16PiecesManifest,
  type Dir4FrameMeta,
  type Dir16FrameMeta,
  type Dir16SetDef,
  type Dir16SetManifest,
  type Dir16Sex,
} from './hero16';

export interface Dir16Frame {
  sector: string;
  meta: Dir16FrameMeta | Dir4FrameMeta;
  texture: Texture;
  offsetX: number;
  offsetY: number;
  width: number;
  height: number;
}

export class Dir16Atlas {
  private readonly frames: Dir16Frame[];

  private constructor(
    readonly setId: string,
    readonly sex: Dir16Sex,
    readonly piece: boolean,
    frames: readonly Dir16Frame[],
    readonly framesPerDir: 1 | 4 = 1,
  ) {
    this.frames = [...frames];
  }

  frame(sector: number): Dir16Frame {
    return this.frames[((Math.round(sector) % 16) + 16) % 16]!;
  }

  static loaded(): Dir16Atlas[] {
    return [...Dir16Atlas.resolved.values()];
  }

  private static readonly resolved = new Map<string, Dir16Atlas>();
  private static readonly pending = new Map<string, Promise<Dir16Atlas | null>>();
  private static piecesJson: Promise<unknown> | null = null;

  private static loadPiecesJson(base: string, timeoutMs: number): Promise<unknown> {
    if (!Dir16Atlas.piecesJson) {
      const request = (async () => {
        const response = await fetchWithTimeout(`${base}${HERO16_PIECES_PATH}pieces.json`, timeoutMs);
        if (!response.ok) throw new Error(`hero16 pieces manifest: HTTP ${response.status}`);
        return response.json() as Promise<unknown>;
      })();
      Dir16Atlas.piecesJson = request;
      request.catch(() => { if (Dir16Atlas.piecesJson === request) Dir16Atlas.piecesJson = null; });
    }
    return Dir16Atlas.piecesJson;
  }

  static load(setDef: Dir16SetDef, sex: Dir16Sex, piece = false, timeoutMs = DEFAULT_LOAD_TIMEOUT_MS): Promise<Dir16Atlas | null> {
    const key = `${setDef.id}:${sex}:${piece ? 'piece' : 'full'}`;
    const ready = Dir16Atlas.resolved.get(key);
    if (ready) return Promise.resolve(ready);
    const cached = Dir16Atlas.pending.get(key);
    if (cached) return cached;
    const base = import.meta.env.BASE_URL;
    const promise = (async () => {
      if (setDef.slot === 'weapon-attack-4dir') {
        const folder = `${base}art/sprites/${setDef.folder}/`;
        const response = await fetchWithTimeout(`${folder}${setDef.manifest}`, timeoutMs);
        if (!response.ok) throw new Error(`hero16 4dir manifest ${setDef.id}: HTTP ${response.status}`);
        const manifest4 = normalizeDir4AttackManifest(await response.json(), sex);
        const frames4: Dir16Frame[] = [];
        for (const dir of DIR4_SECTORS) {
          for (const frameNo of DIR4_FRAMES) {
            const meta = manifest4.frames.find((f) => f.direction === dir && f.frame === frameNo)!;
            const file = dir4TrimmedFile(setDef, sex, dir, frameNo);
            const im = new Image();
            im.src = folder + file;
            await withTimeout(im.decode(), timeoutMs, `hero16 image ${file}`);
            const texture = Texture.from(im);
            texture.source.scaleMode = 'linear';
            frames4.push({ sector: dir, meta, texture, ...dir16FramePlacement(meta) });
          }
        }
        const atlas4 = new Dir16Atlas(setDef.id, sex, false, frames4, 4);
        Dir16Atlas.resolved.set(key, atlas4);
        return atlas4;
      }
      let manifest: Dir16SetManifest;
      let imageBase: string;
      if (piece) {
        manifest = normalizeDir16PiecesManifest(await Dir16Atlas.loadPiecesJson(base, timeoutMs), setDef.slot, sex);
        imageBase = `${base}${HERO16_PIECES_PATH}`;
      } else {
        const folder = `${base}art/sprites/${setDef.folder}/`;
        const response = await fetchWithTimeout(`${folder}${setDef.manifest}`, timeoutMs);
        if (!response.ok) throw new Error(`hero16 manifest ${setDef.id}: HTTP ${response.status}`);
        manifest = normalizeDir16Manifest(await response.json(), sex);
        imageBase = folder;
      }
      const frameDir = imageBase;
      const frames: Dir16Frame[] = [];
      for (const sector of DIR16_SECTORS) {
        const file = piece ? dir16PieceFile(sex, setDef.slot, sector) : dir16TrimmedFile(setDef, sex, sector);
        const im = new Image();
        im.src = frameDir + file;
        await withTimeout(im.decode(), timeoutMs, `hero16 image ${file}`);
        const texture = Texture.from(im);
        texture.source.scaleMode = 'linear';
        const meta = manifest.frames[sector];
        const placement = dir16FramePlacement(meta);
        frames.push({ sector, meta, texture, ...placement });
      }
      const atlas = new Dir16Atlas(setDef.id, sex, piece, frames);
      Dir16Atlas.resolved.set(key, atlas);
      return atlas;
    })().catch((err) => {
      console.warn(`[hero16] ${setDef.id}/${sex}${piece ? '/piece' : ''} unavailable:`, err);
      return null;
    }).then((atlas) => {
      Dir16Atlas.pending.delete(key);
      if (atlas && !Dir16Atlas.resolved.has(key)) Dir16Atlas.resolved.set(key, atlas);
      return atlas;
    });
    Dir16Atlas.pending.set(key, promise);
    return promise;
  }
}
