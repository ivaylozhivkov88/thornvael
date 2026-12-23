/**
 * Runtime loader for 16-direction hero layer sets (`public/art/sprites/<set>-16/`)
 * and their derived overlay pieces (`public/sprites/hero16/`). Fetches the
 * manifest, normalises it, decodes the 16 PNGs per sex once and hands out
 * textures with their restored-cell offsets.
 */
import { Rectangle, Texture } from 'pixi.js';
import { DEFAULT_LOAD_TIMEOUT_MS, fetchWithTimeout, withTimeout } from './load-pool';
import {
  DIR4_FRAMES,
  DIR4_SECTORS,
  DIR16_CELL,
  DIR16_SECTORS,
  HERO16_PIECES_PATH,
  HERO_BODY_WEAPONS_MANIFEST,
  HERO_BODY_WEAPONS_PATH,
  dir4BodyTrimmedFile,
  dir4TrimmedFile,
  dir16FramePlacement,
  dir16PieceFile,
  dir16TrimmedFile,
  normalizeBodyWeaponManifest,
  normalizeDir4AttackManifest,
  normalizeDir4BodyManifest,
  normalizeDir16Manifest,
  normalizeDir16PiecesManifest,
  HERO_BODY_ANIMS,
  heroBodySet,
  type Dir4FrameMeta,
  type Dir16FrameMeta,
  type Dir16SetDef,
  type Dir16SetManifest,
  type Dir16Sex,
} from './hero16';

/**
 * Warm the five 4-dir body animation atlases (walk/cast/hit-flinch/block-parry/death)
 * for one sex in the background, so the first hit, block, cast or death does not wait
 * for sixteen PNG decodes. Missing sets are ignored (fallbacks stay in place).
 */
export function preloadHeroBodySets(sex: Dir16Sex): void {
  for (const anim of HERO_BODY_ANIMS) {
    const def = heroBodySet(anim, sex);
    if (def) void Dir16Atlas.load(def, sex, false).catch(() => {});
  }
}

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
  private static bodyWeaponsJson: Promise<unknown> | null = null;

  private static loadBodyWeaponsJson(timeoutMs: number): Promise<unknown> {
    if (!Dir16Atlas.bodyWeaponsJson) {
      const request = (async () => {
        const response = await fetchWithTimeout(`${import.meta.env.BASE_URL}${HERO_BODY_WEAPONS_PATH}${HERO_BODY_WEAPONS_MANIFEST}`, timeoutMs);
        if (!response.ok) throw new Error(`hero16 body weapons manifest: HTTP ${response.status}`);
        return response.json() as Promise<unknown>;
      })();
      Dir16Atlas.bodyWeaponsJson = request;
      request.catch(() => { if (Dir16Atlas.bodyWeaponsJson === request) Dir16Atlas.bodyWeaponsJson = null; });
    }
    return Dir16Atlas.bodyWeaponsJson;
  }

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
      if (setDef.sheet) {
        // 4x4 sheet layer (paket12-14 hero gear): one webp holds all 16 directions. Each
        // cell is a sub-texture; placement is normalised into the 512-cell space around the
        // per-sheet feet pivot, so the shared renderer scale (0.1) and ground offset apply
        // unchanged and there is no per-frame rescale.
        const sheet = setDef.sheet;
        const im = new Image();
        im.src = `${base}${sheet.file}`;
        await withTimeout(im.decode(), timeoutMs, `hero16 sheet image ${sheet.file}`);
        const sheetTex = Texture.from(im);
        sheetTex.source.scaleMode = 'linear';
        const [cw, ch] = sheet.cell;
        const extra = sheet.scale ?? 1;
        const kx = (DIR16_CELL / cw) * extra;
        const ky = (DIR16_CELL / ch) * extra;
        const framesSheet: Dir16Frame[] = [];
        for (let i = 0; i < 16; i++) {
          const col = i % 4;
          const row = Math.floor(i / 4);
          const sector = DIR16_SECTORS[i]!;
          const texture = new Texture({ source: sheetTex.source, frame: new Rectangle(col * cw, row * ch, cw, ch) });
          framesSheet.push({
            sector,
            meta: { sector, bbox: [0, 0, DIR16_CELL, DIR16_CELL], trimmedSize: [DIR16_CELL, DIR16_CELL] },
            texture,
            offsetX: -sheet.pivot[0] * kx,
            offsetY: -sheet.pivot[1] * ky,
            width: cw * kx,
            height: ch * ky,
          });
        }
        const atlasSheet = new Dir16Atlas(setDef.id, sex, false, framesSheet);
        Dir16Atlas.resolved.set(key, atlasSheet);
        return atlasSheet;
      }
      if (setDef.slot === 'body-anim') {
        const folder = `${base}art/sprites/${setDef.folder}/`;
        const response = await fetchWithTimeout(`${folder}${setDef.manifest}`, timeoutMs);
        if (!response.ok) throw new Error(`hero16 body manifest ${setDef.id}: HTTP ${response.status}`);
        const manifestBody = normalizeDir4BodyManifest(await response.json());
        const framesBody: Dir16Frame[] = [];
        for (const dir of DIR4_SECTORS) {
          for (const frameNo of DIR4_FRAMES) {
            const meta = manifestBody.frames.find((f) => f.direction === dir && f.frame === frameNo)!;
            const file = dir4BodyTrimmedFile(setDef, sex, dir, frameNo);
            const im = new Image();
            im.src = folder + file;
            await withTimeout(im.decode(), timeoutMs, `hero16 body image ${file}`);
            const texture = Texture.from(im);
            texture.source.scaleMode = 'linear';
            framesBody.push({ sector: dir, meta, texture, ...dir16FramePlacement(meta) });
          }
        }
        const atlasBody = new Dir16Atlas(setDef.id, sex, false, framesBody, 4);
        Dir16Atlas.resolved.set(key, atlasBody);
        return atlasBody;
      }
      if (piece && setDef.slot === 'weapon' && setDef.kind) {
        const manifestW = normalizeBodyWeaponManifest(await Dir16Atlas.loadBodyWeaponsJson(timeoutMs), setDef.kind, sex);
        const folder = `${base}${HERO_BODY_WEAPONS_PATH}`;
        const textures = new Map<string, Texture>();
        for (const dir of DIR4_SECTORS) {
          const im = new Image();
          im.src = folder + manifestW[dir].file;
          await withTimeout(im.decode(), timeoutMs, `hero16 body weapon ${manifestW[dir].file}`);
          const texture = Texture.from(im);
          texture.source.scaleMode = 'linear';
          textures.set(dir, texture);
        }
        const framesW: Dir16Frame[] = [];
        for (let i = 0; i < 16; i++) {
          const sector = DIR16_SECTORS[i]!;
          const dir = DIR4_SECTORS[Math.floor(i / 4) % 4]!;
          const meta = manifestW[dir];
          framesW.push({ sector, meta, texture: textures.get(dir)!, ...dir16FramePlacement(meta) });
        }
        const atlasW = new Dir16Atlas(setDef.id, sex, true, framesW, 1);
        Dir16Atlas.resolved.set(key, atlasW);
        return atlasW;
      }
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
