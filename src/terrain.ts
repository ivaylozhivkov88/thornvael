/** Static scenery only: no Pixi objects, simulation RNG or frame-time work. */
import sheet from '../public/terrain/terrain.json';
import objSheet from '../public/objects/objects.json';
import propsWave2Sheet from '../public/props-wave2/props-wave2.json';
import wave3Sheet from '../public/objects/wave3-objects.json';
import storySheet from '../public/props-story/props-story.json';
import natureSheet from '../public/objects/nature-props.json';
import { ObjectKind, TILE, Terrain, type GameMap, type MapObject } from './map';
import type { Region } from './mapdoc';

/** Packed RGBA atlas frame (Pixi format, anchor relative to the sprite box). */
interface PackedFrame {
  frame: { x: number; y: number; w: number; h: number };
  anchor?: { x: number; y: number };
}
interface PackedAtlas {
  meta: { image: string };
  frames: Record<string, PackedFrame>;
}
type ModernSheet = 'wave3' | 'story' | 'nature' | 'wave2';
interface ModernRef {
  sheet: ModernSheet;
  key: string;
  scale: number;
}

export interface TerrainFrame {
  x: number;
  y: number;
  w: number;
  h: number;
  /** Pixel offset from the object's map tile origin to the image top-left. */
  anchor?: number[];
}

export const TERRAIN_SHEET = sheet as {
  image: string;
  size: number[];
  frames: Record<string, TerrainFrame>;
};
const NAMES = ['grass', 'dirt', 'water', 'rock', 'marsh'] as const;
// Hand-authored kinds carry 8 variants; the rest still ship 4.
const VARIANT_COUNT: Record<string, number> = { grass: 8, dirt: 8, marsh: 8 };
const variantsFor = (kind: number): number => VARIANT_COUNT[NAMES[kind]] ?? 4;
// Higher-priority neighbours feather into the lower-priority tile. Never change map data.
const PRIORITY = [1, 0, 4, 3, 2];
const DX = [0, 1, 0, -1];
const DY = [-1, 0, 1, 0];

/** Coordinate-only variation: independent of map seed/RNG, traversal and chunk size. */
export function terrainVariant(x: number, y: number, kind: number, count = 4): number {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(kind + 1, 2246822519)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) % count;
}

/** N/E/S/W overlay source kind, or -1. Read neighbours in world space across chunks. */
export function terrainEdge(map: GameMap, x: number, y: number, side: number): number {
  const nx = x + DX[side];
  const ny = y + DY[side];
  if (nx < 0 || ny < 0 || nx >= map.w || ny >= map.h) return -1;
  const here = map.terrain[y * map.w + x];
  const next = map.terrain[ny * map.w + nx];
  return PRIORITY[next] > PRIORITY[here] ? next : -1;
}

let pending: Promise<HTMLImageElement> | undefined;

/** One decoded atlas shared by renderer instances. A failed request can be retried. */
export function loadTerrainArt(): Promise<HTMLImageElement> {
  if (!pending) {
    pending = new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => {
        if (image.naturalWidth !== sheet.size[0] || image.naturalHeight !== sheet.size[1]) {
          reject(new Error('Terrain atlas dimensions do not match terrain.json'));
        } else resolve(image);
      };
      image.onerror = () => reject(new Error(`Could not load terrain atlas: ${sheet.image}`));
      image.src = `${import.meta.env.BASE_URL}terrain/${sheet.image}`;
    }).catch((error: unknown) => {
      pending = undefined;
      throw error;
    });
  }
  return pending;
}

/** Biome skin: a 128x32 strip (4 tiles) that replaces the Dirt ground tiles. Set before the renderer bakes chunks. */
export const BIOME_SKINS: Record<string, string> = { desert: 'sand', crypt: 'crypt', highlands: 'highland', volcanic: 'ash' };
/** Feature zones: soft-edged patches of another ground (graveyard, ruined paving, snow...) that the map walks into. */
export const BIOME_ZONES: Record<string, string[]> = {
  forest: ['crypt', 'highland'],
  marsh: ['ruinstone'],
  desert: ['ruinstone', 'highland'],
  crypt: ['ruinstone'],
  highlands: ['crypt', 'snow'],
  volcanic: ['ruinstone'],
  oasis: ['sand'],
};
const skins = new Map<string, HTMLImageElement>();
let mainSkin: HTMLImageElement | null = null;
/** Volcanic maps: the ash skin replaces Grass tiles too, so no green patches show through. */
let skinCoversGrass = false;
let zoneSkins: HTMLImageElement[] = [];
let zoneNames: string[] = [];
let objImage: HTMLImageElement | null = null;
let propsWave2Img: HTMLImageElement | null = null;
let wave3Img: HTMLImageElement | null = null;
let storyImg: HTMLImageElement | null = null;
let natureImg: HTMLImageElement | null = null;

/**
 * Old pixel `objects.png` frame names still authored in the act worlds, re-pointed at the new
 * painted atlases (wave3-objects = ruins/rocks/camp/bones, props-story = story landmarks,
 * nature-props = trees/bushes/campfire, props-wave2 = graves/fences/banners). The map files stay
 * untouched; only the visual atlas changes.
 */
export const MODERN_OBJECT_FRAMES: Record<string, ModernRef> = {
  'camp/palisade': { sheet: 'wave2', key: 'props/fence-wood', scale: 1.25 },
  'camp/banner': { sheet: 'wave2', key: 'banners/thornwatch', scale: 1.0 },
  'camp/fire': { sheet: 'nature', key: 'nature/campfire', scale: 1.4 },
  'camp/crates': { sheet: 'wave3', key: 'camp/supply-crates', scale: 0.3 },
  'camp/tent': { sheet: 'wave3', key: 'camp/canvas-tent', scale: 0.34 },
  'camp/rack': { sheet: 'wave3', key: 'camp/weapon-rack', scale: 0.3 },
  'highland/log': { sheet: 'wave2', key: 'flora/driftwood', scale: 1.2 },
  'highland/gorse': { sheet: 'nature', key: 'nature/bush', scale: 1.15 },
  'highland/oak': { sheet: 'nature', key: 'nature/oak', scale: 0.74 },
  'highland/pine-a': { sheet: 'nature', key: 'nature/pine', scale: 0.74 },
  'highland/pine-b': { sheet: 'nature', key: 'nature/pine', scale: 0.68 },
  'highland/standing-stone': { sheet: 'story', key: 'story/boundary-obelisk', scale: 0.85 },
  'rocks/boulder-m': { sheet: 'wave3', key: 'rocks/mossy-crag', scale: 0.28 },
  'rocks/boulder-l': { sheet: 'wave3', key: 'rocks/granite-boulder', scale: 0.32 },
  'rocks/cluster': { sheet: 'wave3', key: 'rocks/granite-boulder', scale: 0.26 },
  'rocks/slab': { sheet: 'wave3', key: 'rocks/slate-outcrop', scale: 0.28 },
  'rocks/spire': { sheet: 'wave3', key: 'rocks/sandstone-spire', scale: 0.3 },
  'ruins/arch': { sheet: 'wave3', key: 'ruins/stone-arch', scale: 0.36 },
  'ruins/wall': { sheet: 'wave3', key: 'ruins/crumbled-wall', scale: 0.34 },
  'ruins/column-broken': { sheet: 'wave3', key: 'ruins/broken-pillar', scale: 0.34 },
  'ruins/column': { sheet: 'wave3', key: 'ruins/broken-pillar', scale: 0.38 },
  'ruins/statue': { sheet: 'story', key: 'story/cairn', scale: 0.78 },
  'ruins/rubble': { sheet: 'wave3', key: 'ruins/altar-slab', scale: 0.28 },
  'bones/tombstone': { sheet: 'wave2', key: 'graves/tombstone', scale: 1.0 },
  'bones/sarcophagus': { sheet: 'wave2', key: 'graves/slab', scale: 1.45 },
  'bones/ribcage': { sheet: 'wave3', key: 'bones/ribcage', scale: 0.32 },
  'bones/pile': { sheet: 'wave3', key: 'bones/skull-pile', scale: 0.28 },
  'bones/skullspike': { sheet: 'wave3', key: 'bones/impaled-banner', scale: 0.32 },
  'volcanic/dead-a': { sheet: 'nature', key: 'nature/dead-tree', scale: 0.8 },
  'volcanic/dead-b': { sheet: 'nature', key: 'nature/dead-tree', scale: 0.72 },
  'volcanic/obsidian': { sheet: 'wave3', key: 'volcanic/obsidian', scale: 0.32 },
  'volcanic/vent': { sheet: 'wave3', key: 'volcanic/vent', scale: 0.32 },
  'volcanic/stump': { sheet: 'wave3', key: 'volcanic/stump', scale: 0.3 },
  'volcanic/logs': { sheet: 'wave3', key: 'volcanic/logs', scale: 0.32 },
  'desert/palm-a': { sheet: 'wave3', key: 'desert/palm-a', scale: 0.36 },
  'desert/palm-b': { sheet: 'wave3', key: 'desert/palm-b', scale: 0.36 },
  'desert/cactus': { sheet: 'wave3', key: 'desert/cactus', scale: 0.32 },
  'desert/dead': { sheet: 'nature', key: 'nature/dead-tree', scale: 0.7 },
  'desert/thorn': { sheet: 'nature', key: 'nature/bush', scale: 1.0 },
};

/** New painted decor sprinkled inside the feature-skin patches (crypt, ruinstone, highland, sand, snow). */
export const MODERN_ZONE_DECOR: Record<string, ModernRef[]> = {
  crypt: [
    { sheet: 'wave3', key: 'bones/ribcage', scale: 0.3 },
    { sheet: 'wave3', key: 'bones/skull-pile', scale: 0.26 },
    { sheet: 'story', key: 'story/bone-totem', scale: 0.72 },
    { sheet: 'story', key: 'story/vault', scale: 0.78 },
    { sheet: 'story', key: 'story/tithe-vault', scale: 0.74 },
    { sheet: 'wave2', key: 'graves/cross', scale: 1.0 },
    { sheet: 'wave2', key: 'graves/slab', scale: 1.3 },
  ],
  ruinstone: [
    { sheet: 'wave3', key: 'ruins/altar-slab', scale: 0.34 },
    { sheet: 'wave3', key: 'ruins/crumbled-wall', scale: 0.36 },
    { sheet: 'wave3', key: 'ruins/stone-arch', scale: 0.38 },
    { sheet: 'story', key: 'story/vault', scale: 0.8 },
    { sheet: 'story', key: 'story/weir', scale: 0.78 },
    { sheet: 'story', key: 'story/boundary-obelisk', scale: 0.85 },
    { sheet: 'story', key: 'story/tithe-vault', scale: 0.76 },
  ],
  highland: [
    { sheet: 'story', key: 'story/cairn', scale: 0.8 },
    { sheet: 'story', key: 'story/beacon', scale: 0.82 },
    { sheet: 'story', key: 'story/ledger', scale: 0.72 },
    { sheet: 'story', key: 'story/strongbox', scale: 0.7 },
    { sheet: 'story', key: 'story/well', scale: 0.78 },
    { sheet: 'nature', key: 'nature/bush', scale: 1.1 },
    { sheet: 'nature', key: 'nature/oak', scale: 0.68 },
  ],
  sand: [
    { sheet: 'wave3', key: 'desert/cactus', scale: 0.34 },
    { sheet: 'wave3', key: 'desert/dead', scale: 0.34 },
    { sheet: 'story', key: 'story/boundary-obelisk', scale: 0.8 },
    { sheet: 'story', key: 'story/strongbox', scale: 0.68 },
    { sheet: 'nature', key: 'nature/bush', scale: 0.95 },
  ],
  snow: [
    { sheet: 'nature', key: 'nature/pine', scale: 0.7 },
    { sheet: 'nature', key: 'nature/dead-tree', scale: 0.72 },
    { sheet: 'story', key: 'story/cairn', scale: 0.76 },
    { sheet: 'story', key: 'story/lantern', scale: 0.76 },
  ],
};
const MODERN_SHEETS: Record<ModernSheet, PackedAtlas | null> = {
  wave3: wave3Sheet as unknown as PackedAtlas,
  story: storySheet as unknown as PackedAtlas,
  nature: natureSheet as unknown as PackedAtlas,
  wave2: propsWave2Sheet as unknown as PackedAtlas,
};
function modernImage(sheet: ModernSheet): HTMLImageElement | null {
  return sheet === 'wave3' ? wave3Img : sheet === 'story' ? storyImg : sheet === 'nature' ? natureImg : propsWave2Img;
}

interface Wave2FrameEntry {
  frame: { x: number; y: number; w: number; h: number };
  anchor?: { x: number; y: number };
}

/** Low ground props (baked into chunks, no collision) that belong to each zone ground. */
const ZONE_DECOR: Record<string, string[]> = {
  crypt: ['bones/tombstone', 'bones/tombstone', 'bones/tombstone', 'bones/pile', 'bones/ribcage', 'bones/skullspike', 'bones/sarcophagus', 'bones/candles', 'ruins/rubble'],
  ruinstone: ['ruins/rubble', 'ruins/rubble', 'ruins/column-broken', 'ruins/wall', 'ruins/statue', 'rocks/slab'],
  highland: ['rocks/cluster', 'rocks/boulder-m', 'highland/log', 'highland/gorse', 'highland/standing-stone'],
  sand: ['desert/stump', 'rocks/cluster', 'desert/thorn', 'bones/ribcage'],
  snow: ['rocks/cluster', 'rocks/boulder-m', 'highland/log'],
};

const WAVE2_ZONE_DECOR: Record<string, string[]> = {
  crypt: ['graves/tombstone', 'graves/cross', 'graves/slab', 'flora/mushrooms', 'props/fence-iron'],
  ruinstone: ['props/well', 'props/fence-iron', 'flora/mushrooms', 'props/giant-bones', 'flora/reeds'],
  highland: ['flora/driftwood', 'props/fence-wood', 'props/signpost', 'props/wagon'],
  sand: ['props/giant-bones', 'flora/driftwood', 'props/signpost'],
  snow: ['props/fence-wood', 'flora/driftwood', 'props/signpost'],
};
let zoneSeed = 0;
let themeBiome = '';
let themeRegions: readonly Region[] = [];

function loadSkin(name: string): Promise<HTMLImageElement | null> {
  const cached = skins.get(name);
  if (cached) return Promise.resolve(cached);
  return new Promise<HTMLImageElement | null>((resolve) => {
    const image = new Image();
    image.onload = () => {
      skins.set(name, image);
      resolve(image);
    };
    image.onerror = () => resolve(null); // fall back to the default atlas tiles
    image.src = `${import.meta.env.BASE_URL}terrain/skin-${name}.png`;
  });
}

/** Load the biome skin and its zone skins. Call before the renderer bakes chunks. */
export async function setTerrainTheme(biome: string, seed: number, regions: readonly Region[] = []): Promise<void> {
  zoneSeed = seed >>> 0;
  themeBiome = biome;
  themeRegions = regions;
  const main = BIOME_SKINS[biome];
  mainSkin = main ? await loadSkin(main) : null;
  skinCoversGrass = biome === 'volcanic';
  const loaded = await Promise.all((BIOME_ZONES[biome] ?? []).map(loadSkin));
  const names = BIOME_ZONES[biome] ?? [];
  zoneSkins = [];
  zoneNames = [];
  loaded.forEach((img, i) => {
    if (img) {
      zoneSkins.push(img);
      zoneNames.push(names[i]!);
    }
  });
  const loadPacked = (url: string): Promise<HTMLImageElement | null> =>
    new Promise<HTMLImageElement | null>((resolve) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => resolve(null);
      image.src = url;
    });
  const [objRes, wave2Res, wave3Res, storyRes, natureRes] = await Promise.all([
    loadPacked(`${import.meta.env.BASE_URL}objects/${objSheet.image}`),
    loadPacked(`${import.meta.env.BASE_URL}props-wave2/${propsWave2Sheet.meta.image}`),
    loadPacked(`${import.meta.env.BASE_URL}objects/${wave3Sheet.meta.image}`),
    loadPacked(`${import.meta.env.BASE_URL}props-story/${storySheet.meta.image}`),
    loadPacked(`${import.meta.env.BASE_URL}objects/${natureSheet.meta.image}`),
  ]);
  objImage = objRes;
  propsWave2Img = wave2Res;
  wave3Img = wave3Res;
  storyImg = storyRes;
  natureImg = natureRes;
}

function cellHash01(x: number, y: number, k: number): number {
  let h = Math.imul(x + 374761393, 668265263) ^ Math.imul(y + 144665, 2246822519) ^ Math.imul(k + 1, 3266489917);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function valueNoise(x: number, y: number, cell: number, k: number): number {
  const gx = x / cell;
  const gy = y / cell;
  const x0 = Math.floor(gx);
  const y0 = Math.floor(gy);
  const fx = gx - x0;
  const fy = gy - y0;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const a = cellHash01(x0, y0, k);
  const b = cellHash01(x0 + 1, y0, k);
  const c = cellHash01(x0, y0 + 1, k);
  const d = cellHash01(x0 + 1, y0 + 1, k);
  return (a * (1 - sx) + b * sx) * (1 - sy) + (c * (1 - sx) + d * sx) * sy;
}

/** Per-vertex zone weights (0..1), (w+1)*(h+1) per zone. Derived from the seed only, never stored in map data. */
const zoneFields = new WeakMap<GameMap, Float32Array[]>();
function zoneField(map: GameMap): Float32Array[] {
  let fields = zoneFields.get(map);
  if (fields) return fields;
  fields = [];
  const vw = map.w + 1;
  const size = Math.min(map.w, map.h);
  for (let z = 0; z < zoneSkins.length; z++) {
    const f = new Float32Array(vw * (map.h + 1));
    // Centre away from the start corner and the outer border; larger maps get bigger patches.
    let cx = 0;
    let cy = 0;
    for (let t = 0; t < 12; t++) {
      cx = size * (0.25 + 0.55 * cellHash01(zoneSeed, z, 10 + t * 2));
      cy = size * (0.25 + 0.55 * cellHash01(zoneSeed, z, 11 + t * 2));
      if (Math.hypot(cx - 8, cy - 8) > 16) break;
    }
    const r = size * (0.12 + 0.08 * cellHash01(zoneSeed, z, 3));
    const zName = zoneNames[z];
    const matchingRegions = zName ? themeRegions.filter((reg) => reg.zone === zName) : [];
    for (let vy = 0; vy <= map.h; vy++) {
      for (let vx = 0; vx <= map.w; vx++) {
        const wob = valueNoise(vx, vy, 5, zoneSeed + z * 7) - 0.5; // ragged outline
        const d = Math.hypot(vx - cx, vy - cy) + wob * r * 0.9;
        const t = Math.max(0, Math.min(1, (r - d) / 4)); // ~4-tile soft transition
        let val = t * t * (3 - 2 * t);
        for (const reg of matchingRegions) {
          const dx = Math.max(reg.x1 - vx, 0, vx - reg.x2);
          const dy = Math.max(reg.y1 - vy, 0, vy - reg.y2);
          const dist = Math.hypot(dx, dy);
          if (dist < 3.5) {
            const rt = Math.max(0, Math.min(1, (3.5 - dist) / 3.5));
            const regVal = rt * rt * (3 - 2 * rt);
            if (regVal > val) val = regVal;
          }
        }
        f[vy * vw + vx] = val;
      }
    }
    fields.push(f);
  }
  zoneFields.set(map, fields);
  return fields;
}

function paintZones(g: CanvasRenderingContext2D, map: GameMap, x: number, y: number, px: number, py: number): number {
  if (!zoneSkins.length) return 0;
  const fields = zoneField(map);
  const vw = map.w + 1;
  let strongest = 0;
  for (let z = 0; z < fields.length; z++) {
    const f = fields[z]!;
    const a = f[y * vw + x]!;
    const b = f[y * vw + x + 1]!;
    const c = f[(y + 1) * vw + x]!;
    const d = f[(y + 1) * vw + x + 1]!;
    if (a + b + c + d < 0.004) continue;
    const img = zoneSkins[z]!;
    const sx = terrainVariant(x, y, 9 + z) * 32;
    const mean = (a + b + c + d) / 4;
    strongest = Math.max(strongest, mean);
    if (a > 0.995 && b > 0.995 && c > 0.995 && d > 0.995) {
      g.drawImage(img, sx, 0, 32, 32, px, py, TILE, TILE);
      continue;
    }
    const N = 4;
    const cell = TILE / N;
    for (let j = 0; j < N; j++) {
      const v = (j + 0.5) / N;
      for (let i = 0; i < N; i++) {
        const u = (i + 0.5) / N;
        const l = (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
        if (l < 0.01) continue;
        g.globalAlpha = l;
        g.drawImage(img, sx + i * 8, j * 8, 8, 8, px + i * cell, py + j * cell, cell, cell);
      }
    }
    g.globalAlpha = 1;
  }
  return strongest;
}

function draw(g: CanvasRenderingContext2D, art: CanvasImageSource, name: string, x: number, y: number): void {
  const f = TERRAIN_SHEET.frames[name];
  g.drawImage(art, f.x, f.y, f.w, f.h, x, y, f.w, f.h);
}

export interface SceneryPlacement {
  frame: string;
  /** Frame lives in the object atlas instead of the terrain atlas. */
  obj?: boolean;
  /** Frame lives in the Wave 2 props atlas (`public/props-wave2/`). */
  wave2?: boolean;
  /** Frame lives in one of the painted Wave 3 atlases (wave3-objects, props-story, nature-props). */
  sheet?: ModernSheet;
  /** Draw scale of a terrain-atlas frame (default 1); x/y/w/h already include it. */
  s?: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Place a frame from a modern pack with its anchor on the object's tile (base-centre 0.5/0.9). */
function modernPlacement(map: GameMap, o: MapObject, ref: ModernRef): SceneryPlacement | null {
  const atlas = MODERN_SHEETS[ref.sheet];
  const f = atlas?.frames[ref.key];
  if (!f) return null;
  const w = Math.round(f.frame.w * ref.scale);
  const h = Math.round(f.frame.h * ref.scale);
  const ax = f.anchor?.x ?? 0.5;
  const ay = f.anchor?.y ?? 0.9;
  void map;
  return {
    frame: ref.key,
    sheet: ref.sheet,
    x: Math.round((o.x + 0.5) * TILE - w * ax),
    y: Math.round((o.y + 1) * TILE - h * ay),
    w,
    h,
  };
}

/** World pixel bounds, including canopy/roof/shadow overhang on every side. */
export function sceneryPlacement(map: GameMap, o: MapObject): SceneryPlacement | null {
  if (o.frame) {
    const modern = MODERN_OBJECT_FRAMES[o.frame];
    if (modern) {
      const placed = modernPlacement(map, o, modern);
      if (placed) return placed;
    }
  }
  if (o.frame && o.frame in objSheet.frames) {
    const f = objSheet.frames[o.frame as keyof typeof objSheet.frames];
    return {
      frame: o.frame,
      obj: true,
      x: o.x * TILE - f.anchor[0],
      y: o.y * TILE - f.anchor[1],
      w: f.w,
      h: f.h,
    };
  }
  let name: string;
  if (o.kind === ObjectKind.Tree) {
    // Painted nature atlas (T-008): oak/pine/dead-tree replace the old terrain-atlas tree pixels.
    const marsh = map.terrain[o.y * map.w + o.x] === Terrain.Marsh;
    const biomeTrees: Record<string, readonly string[]> = {
      desert: ['nature/dead-tree', 'nature/dead-tree'],
      oasis: ['nature/dead-tree'],
      crypt: ['nature/dead-tree'],
      volcanic: ['nature/dead-tree'],
    };
    const pool = biomeTrees[themeBiome] ?? (marsh ? ['nature/dead-tree', 'nature/pine'] : ['nature/oak', 'nature/pine', 'nature/oak']);
    const key = pool[terrainVariant(o.x, o.y, o.kind, pool.length)]!;
    if (natureImg) {
      const placed = modernPlacement(map, o, { sheet: 'nature', key, scale: key === 'nature/dead-tree' ? 0.72 : 0.76 });
      if (placed) return placed;
    }
    name = `tree/${marsh ? 2 : terrainVariant(o.x, o.y, o.kind, 2)}`;
  } else if (o.kind === ObjectKind.House) {
    name = `house/${terrainVariant(o.x, o.y, o.kind, 2)}`;
  } else return null;
  const f = TERRAIN_SHEET.frames[name];
  // Heroes 3 proportions: buildings and trees tower over the people walking past them (visual only).
  const s = o.kind === ObjectKind.House ? HOUSE_SCALE : TREE_SCALE;
  return { frame: name, s, x: o.x * TILE - f.anchor![0] * s, y: o.y * TILE - f.anchor![1] * s, w: f.w * s, h: f.h * s };
}

const HOUSE_SCALE = 1.6;
const TREE_SCALE = 1.3;

/** Prepare once per map, without sorting/mutating the gameplay object array. */
export function prepareScenery(map: GameMap): SceneryPlacement[] {
  const list = [...map.objects]
    .map((o) => sceneryPlacement(map, o))
    .filter((p): p is SceneryPlacement => p !== null);
  return [...list, ...zoneDecor(map)].sort((a, b) => (a.y + a.h) - (b.y + b.h) || a.x - b.x);
}

/** Seed-derived props inside the feature zones (gravestones, bones, rubble...). Visual only. */
function zoneDecor(map: GameMap): SceneryPlacement[] {
  if ((!objImage && !propsWave2Img && !wave3Img && !storyImg && !natureImg) || !zoneSkins.length) return [];
  const fields = zoneField(map);
  const vw = map.w + 1;
  const taken = new Set<number>();
  for (const o of map.objects) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) taken.add((o.y + dy) * map.w + o.x + dx);
  const wave2Frames = propsWave2Sheet.frames as Record<string, Wave2FrameEntry>;
  const nearWater = (x: number, y: number): boolean =>
    map.terrain[(y - 1) * map.w + x] === Terrain.Water ||
    map.terrain[(y + 1) * map.w + x] === Terrain.Water ||
    map.terrain[y * map.w + (x - 1)] === Terrain.Water ||
    map.terrain[y * map.w + (x + 1)] === Terrain.Water;
  const out: SceneryPlacement[] = [];
  for (let y = 2; y < map.h - 2; y++) {
    for (let x = 2; x < map.w - 2; x++) {
      const kind = map.terrain[y * map.w + x];
      if (kind === Terrain.Water || kind === Terrain.Rock || taken.has(y * map.w + x)) continue;
      if (Math.hypot(x - 8, y - 8) < 7) continue;
      // Painted undergrowth across open grass: bushes and occasional boulders/campfire rings.
      if (kind === Terrain.Grass && cellHash01(x, y, 84 + zoneSeed) < 0.0045) {
        const pick = cellHash01(x, y, 86 + zoneSeed);
        const ref: ModernRef =
          pick < 0.72
            ? { sheet: 'nature', key: 'nature/bush', scale: 0.95 + cellHash01(x, y, 88) * 0.3 }
            : pick < 0.9
              ? { sheet: 'wave3', key: 'rocks/mossy-crag', scale: 0.26 }
              : { sheet: 'nature', key: 'nature/campfire', scale: 1.2 };
        if (modernImage(ref.sheet)) {
          const placed = modernPlacement(map, { kind: ObjectKind.Tree, x, y }, ref);
          if (placed) {
            taken.add(y * map.w + x);
            out.push(placed);
            continue;
          }
        }
      }
      for (let z = 0; z < fields.length; z++) {
        const wgt = fields[z]![y * vw + x]!;
        if (wgt < 0.15) continue;
        const chance = wgt > 0.55 ? 0.09 : 0.02;
        if (cellHash01(x, y, 40 + z + zoneSeed) > chance) continue;
        // New painted story/ruin/nature props take the feature patch first.
        const modernSet = MODERN_ZONE_DECOR[zoneNames[z]!];
        if (modernSet?.length && cellHash01(x, y, 72 + z + zoneSeed * 0.0001) < chance) {
          const ref = modernSet[Math.floor(cellHash01(x, y, 74 + z) * modernSet.length)]!;
          if (modernImage(ref.sheet)) {
            const placed = modernPlacement(map, { kind: ObjectKind.Tree, x, y }, ref);
            if (placed) {
              taken.add(y * map.w + x);
              out.push(placed);
              break;
            }
          }
        }
        const w2Set = WAVE2_ZONE_DECOR[zoneNames[z]!];
        if (propsWave2Img && w2Set && cellHash01(x, y, 52 + z) < 0.38) {
          const coastPick = nearWater(x, y) && cellHash01(x, y, 53 + z) < 0.35
            ? (cellHash01(x, y, 54 + z) < 0.22 ? 'coast/shipwreck' : 'flora/reeds')
            : null;
          const w2Name = coastPick ?? w2Set[Math.floor(cellHash01(x, y, 61 + z) * w2Set.length)]!;
          const w2Frame = wave2Frames[w2Name];
          if (w2Frame) {
            const ax = Math.round(w2Frame.frame.w * (w2Frame.anchor?.x ?? 0.5));
            const ay = Math.round(w2Frame.frame.h * (w2Frame.anchor?.y ?? 0.9));
            taken.add(y * map.w + x);
            out.push({ frame: w2Name, wave2: true, x: x * TILE + TILE / 2 - ax, y: y * TILE + TILE - ay, w: w2Frame.frame.w, h: w2Frame.frame.h });
            break;
          }
        }
        if (!objImage) continue;
        const set = ZONE_DECOR[zoneNames[z]!];
        if (!set) continue;
        const name = set[Math.floor(cellHash01(x, y, 60 + z) * set.length)]!;
        const f = objSheet.frames[name as keyof typeof objSheet.frames] as TerrainFrame | undefined;
        if (!f) continue;
        taken.add(y * map.w + x);
        out.push({ frame: name, obj: true, x: x * TILE + TILE / 2 - f.anchor![0], y: y * TILE + TILE - f.anchor![1], w: f.w, h: f.h });
        break;
      }
    }
  }
  return out.sort((a, b) => a.y + a.h - (b.y + b.h));
}

function cellHash(x: number, y: number, k: number): number {
  let h = Math.imul(x + 374761393, 668265263) ^ Math.imul(y + 144665, 2246822519) ^ Math.imul(k + 1, 3266489917);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}

/** Sparse ground clutter (cobblestones, shaded pebbles, multi-blade grass tufts, marsh reeds), deterministic per tile and baked into the chunk. */
function paintDecals(g: CanvasRenderingContext2D, kind: number, x: number, y: number, px: number, py: number): void {
  if (kind === Terrain.Water) return;
  const roll = cellHash(x, y, 0) % 100;
  if (roll >= 34) return;
  const n = 1 + (cellHash(x, y, 1) % 3);
  for (let k = 0; k < n; k++) {
    const h = cellHash(x, y, 2 + k);
    const dx = px + 4 + (h % 22);
    const dy = py + 5 + ((h >>> 8) % 20);
    if (kind === Terrain.Grass) {
      const flower = (h >>> 16) % 8 === 0;
      if (flower) {
        // Shaded wildflower with stem, leaf, petal cluster and bright center pip
        g.fillStyle = 'rgba(22,74,28,.72)';
        g.fillRect(dx, dy + 1, 1, 3);
        g.fillRect(dx - 1, dy + 2, 2, 1);
        const petals = ['rgba(232,214,244,.88)', 'rgba(244,210,88,.88)', 'rgba(228,116,116,.88)'][(h >>> 20) % 3]!;
        g.fillStyle = petals;
        g.fillRect(dx - 1, dy, 3, 1);
        g.fillRect(dx, dy - 1, 1, 3);
        g.fillStyle = 'rgba(255,245,170,.95)';
        g.fillRect(dx, dy, 1, 1);
      } else {
        // Layered 3-tone grass tuft with root shadow, emerald blades and sunlit tips
        g.fillStyle = 'rgba(14,42,18,.55)';
        g.fillRect(dx - 2, dy + 2, 5, 1);
        g.fillStyle = 'rgba(26,98,36,.78)';
        g.fillRect(dx, dy - 1, 1, 3);
        g.fillRect(dx - 2, dy, 1, 2);
        g.fillRect(dx + 2, dy, 1, 2);
        g.fillStyle = 'rgba(88,162,58,.72)';
        g.fillRect(dx, dy - 2, 1, 1);
        g.fillRect(dx - 2, dy - 1, 1, 1);
        g.fillRect(dx + 2, dy - 1, 1, 1);
      }
    } else if (kind === Terrain.Dirt || kind === Terrain.Rock) {
      const isSlab = (h >>> 16) % 3 !== 0;
      if (isSlab) {
        // Bevelled road flagstone / paving slab with mortar joint, stone body and NW highlight
        const sw = 4 + ((h >>> 19) % 3);
        const sh = 2 + ((h >>> 22) % 2);
        g.fillStyle = 'rgba(28,22,16,.42)';
        g.fillRect(dx - 1, dy, sw + 1, sh + 1);
        g.fillStyle = kind === Terrain.Dirt ? 'rgba(142,126,104,.46)' : 'rgba(116,118,114,.48)';
        g.fillRect(dx, dy, sw, sh);
        g.fillStyle = 'rgba(212,198,174,.52)';
        g.fillRect(dx, dy, sw - 1, 1);
        g.fillRect(dx, dy, 1, sh - 1);
      } else {
        // Shaded 3D pebble with drop shadow, midtone and specular glint
        g.fillStyle = 'rgba(24,18,12,.45)';
        g.fillRect(dx, dy + 1, 3, 2);
        g.fillStyle = 'rgba(136,124,108,.65)';
        g.fillRect(dx, dy, 3, 2);
        g.fillStyle = 'rgba(220,210,192,.75)';
        g.fillRect(dx, dy, 1, 1);
      }
    } else if (kind === Terrain.Marsh) {
      // Swamp reeds and cattails with dark water ripple at base
      g.fillStyle = 'rgba(20,36,30,.48)';
      g.fillRect(dx - 2, dy + 3, 6, 1);
      g.fillStyle = 'rgba(38,68,24,.82)';
      g.fillRect(dx, dy - 3, 1, 6);
      g.fillRect(dx + 2, dy - 1, 1, 4);
      g.fillRect(dx - 2, dy, 1, 3);
      g.fillStyle = 'rgba(84,118,46,.72)';
      g.fillRect(dx, dy - 3, 1, 2);
      g.fillRect(dx + 2, dy - 1, 1, 1);
      // Cattail brown seed cylinder on main stalk
      if ((h >>> 17) & 1) {
        g.fillStyle = 'rgba(72,42,20,.92)';
        g.fillRect(dx, dy - 2, 1, 2);
      }
    }
  }
}

/** Frame-name tails (after the biome prefix) that read as a building: longer, flatter cast shadow + foundation AO. */
const BUILDING_FRAME_TAILS = new Set([
  'wall', 'arch', 'column', 'column-broken', 'statue', 'tent', 'palisade', 'well',
  'dungeon-door', 'cave-mouth', 'healing', 'mana', 'war', 'shipwreck', 'siege-catapult',
  'stone-arch', 'broken-pillar', 'crumbled-wall', 'altar-slab', 'canvas-tent', 'supply-crates',
  'weapon-rack', 'campfire-ring', 'tombstone', 'cross', 'slab', 'fence-wood', 'fence-iron',
]);
/** Tall props that ground themselves with a contact shadow (trees, boulders, standing stones). */
const TALL_FRAME_TAILS = new Set([
  'oak', 'pine-a', 'pine-b', 'palm-a', 'palm-b', 'dead', 'dead-a', 'dead-b', 'gorse', 'stump',
  'cactus', 'spire', 'obsidian', 'standing-stone', 'boulder-l', 'boulder-m', 'crystal',
  'granite-boulder', 'mossy-crag', 'sandstone-spire', 'slate-outcrop', 'obsidian-vent', 'vent', 'logs',
]);

/** Shadow family by frame name; `null` for low ground clutter (bones, rubble, reeds) that needs none. */
function sceneryShadowKind(frame: string): 'building' | 'tree' | null {
  if (frame.startsWith('house/') || frame.startsWith('roof/')) return 'building';
  if (frame.startsWith('story/')) return 'building';
  if (frame.startsWith('nature/')) {
    const tail = frame.slice('nature/'.length);
    if (tail === 'bush' || tail === 'campfire') return null;
    return tail === 'rock' || tail === 'ruins' ? 'building' : 'tree';
  }
  const slash = frame.indexOf('/');
  const tail = slash >= 0 ? frame.slice(slash + 1) : frame;
  if (BUILDING_FRAME_TAILS.has(tail)) return 'building';
  if (frame.startsWith('tree/') || TALL_FRAME_TAILS.has(tail)) return 'tree';
  return null;
}

interface SceneryFootprint {
  /** Base centre in placement pixels (world space before chunk offsetting). */
  cx: number;
  /** Ground line (sprite bottom; the atlas bakes its contact shadow there). */
  baseY: number;
  /** Footprint width, not sprite width: canopy/roof overhang must not widen the AO. */
  w: number;
}

function sceneryFootprint(p: SceneryPlacement, kind: 'building' | 'tree'): SceneryFootprint {
  const frac = kind === 'building' ? 0.7 : 0.34;
  return { cx: p.x + p.w / 2, baseY: p.y + p.h, w: Math.max(6, p.w * frac) };
}

/** More than half of the base samples sit on water: the shadow would float on the surface. */
function baseOverWater(map: GameMap, fp: SceneryFootprint): boolean {
  const ty = Math.floor((fp.baseY - 2) / TILE);
  if (ty < 0 || ty >= map.h) return false;
  let wet = 0;
  let samples = 0;
  for (let i = -2; i <= 2; i++) {
    const tx = Math.floor((fp.cx + (i / 2) * fp.w * 0.6) / TILE);
    if (tx < 0 || tx >= map.w) continue;
    samples++;
    if (map.terrain[ty * map.w + tx] === Terrain.Water) wet++;
  }
  return samples > 0 && wet * 2 > samples;
}

/**
 * Directional cast shadow: fixed NW sun, so every tall prop throws a soft ellipse to the SE.
 * One radial gradient in a locally squashed space keeps the edge blurry without per-pixel work.
 * `source-over` black only darkens: no hue shift on grass/dirt and no tint on marsh.
 */
function drawCastShadow(g: CanvasRenderingContext2D, p: SceneryPlacement, kind: 'building' | 'tree'): void {
  const fp = sceneryFootprint(p, kind);
  const dx = p.w * 0.26;
  const dy = p.h * 0.07;
  const cx = fp.cx + dx;
  const cy = fp.baseY + dy - fp.w * 0.12;
  const rx = kind === 'building' ? p.w * 0.62 : p.w * 0.46;
  const ry = kind === 'building' ? p.w * 0.26 : p.w * 0.3;
  const alpha = kind === 'building' ? 0.15 : 0.13;
  g.save();
  g.globalCompositeOperation = 'source-over';
  g.translate(cx, cy);
  g.scale(1, ry / rx);
  const grad = g.createRadialGradient(0, 0, 0, 0, 0, rx);
  grad.addColorStop(0, `rgba(8,10,14,${alpha})`);
  grad.addColorStop(0.55, `rgba(8,10,14,${(alpha * 0.55).toFixed(2)})`);
  grad.addColorStop(1, 'rgba(8,10,14,0)');
  g.beginPath();
  g.arc(0, 0, rx, 0, Math.PI * 2);
  g.fillStyle = grad;
  g.fill();
  g.restore();
}

/** Foundation AO: soft dark halo hugging the base of buildings (never tinted, never on water). */
function drawFoundationAO(g: CanvasRenderingContext2D, p: SceneryPlacement): void {
  const fp = sceneryFootprint(p, 'building');
  const rx = fp.w * 0.62;
  const ry = fp.w * 0.24;
  const cy = fp.baseY - ry * 0.5;
  g.save();
  g.globalCompositeOperation = 'source-over';
  g.translate(fp.cx, cy);
  g.scale(1, ry / rx);
  const grad = g.createRadialGradient(0, 0, 0, 0, 0, rx);
  grad.addColorStop(0, 'rgba(6,8,10,0.18)');
  grad.addColorStop(0.6, 'rgba(6,8,10,0.08)');
  grad.addColorStop(1, 'rgba(6,8,10,0)');
  g.beginPath();
  g.arc(0, 0, rx, 0, Math.PI * 2);
  g.fillStyle = grad;
  g.fill();
  g.restore();
}

/** Corner light = mean of the 4 tiles around the vertex, bilinear over 8px cells: soft relief, no tile steps. */
function cornerLight(map: GameMap, vx: number, vy: number): number {
  let sum = 0;
  for (let k = 0; k < 4; k++) {
    const x = Math.max(0, Math.min(map.w - 1, vx - 1 + (k & 1)));
    const y = Math.max(0, Math.min(map.h - 1, vy - 1 + (k >> 1)));
    sum += map.light[y * map.w + x];
  }
  return sum / 4;
}

function paintSmoothLight(g: CanvasRenderingContext2D, map: GameMap, x: number, y: number, px: number, py: number): void {
  const a = cornerLight(map, x, y);
  const b = cornerLight(map, x + 1, y);
  const c = cornerLight(map, x, y + 1);
  const d = cornerLight(map, x + 1, y + 1);
  if (a >= 254.5 && b >= 254.5 && c >= 254.5 && d >= 254.5) return;
  const N = 4;
  const cell = TILE / N;
  for (let j = 0; j < N; j++) {
    const v = (j + 0.5) / N;
    for (let i = 0; i < N; i++) {
      const u = (i + 0.5) / N;
      const l = (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
      const alpha = 1 - l / 255;
      const soften = alpha * 0.22;
      if (soften < 0.004) continue;
      g.fillStyle = `rgba(0,0,0,${soften.toFixed(3)})`;
      g.fillRect(px + i * cell, py + j * cell, cell, cell);
    }
  }
}

export interface TerrainPaintOptions {
  /**
   * Bake scenery contact shadows and building foundation AO (default true).
   * Chunk-cache keys are `cx,cy` only, so callers must not vary this per chunk
   * (TerrainChunkCache always bakes with the default).
   */
  shadows?: boolean;
  /** V-04: Procedural winter intensity (0..1). */
  winter?: number;
}

/** Called only while baking a chunk. Canvas clips shared overhangs at chunk boundaries. */
export function paintTerrainChunk(
  g: CanvasRenderingContext2D,
  map: GameMap,
  cx: number,
  cy: number,
  art: CanvasImageSource,
  scenery: readonly SceneryPlacement[],
  chunk = 16,
  options: TerrainPaintOptions = {},
): void {
  g.save();
  g.imageSmoothingEnabled = false;
  const startX = cx * chunk;
  const startY = cy * chunk;
  for (let ty = 0; ty < chunk; ty++) {
    for (let tx = 0; tx < chunk; tx++) {
      const x = startX + tx;
      const y = startY + ty;
      if (x >= map.w || y >= map.h) continue;
      const i = y * map.w + x;
      const kind = map.terrain[i];
      const px = tx * TILE;
      const py = ty * TILE;
      const skinGround = mainSkin && (kind === Terrain.Dirt || (kind === Terrain.Grass && skinCoversGrass));
      if (mainSkin && skinGround) g.drawImage(mainSkin, terrainVariant(x, y, kind) * 32, 0, 32, 32, px, py, TILE, TILE);
      else draw(g, art, `${NAMES[kind]}/${terrainVariant(x, y, kind, variantsFor(kind))}`, px, py);
      for (let side = 0; side < 4; side++) {
        const next = terrainEdge(map, x, y, side);
        if (next < 0) continue;
        const variant = terrainVariant(x + DX[side], y + DY[side], next, variantsFor(next));
        draw(g, art, `edge/${NAMES[next]}/${side}/${variant}`, px, py);
      }
      // Dark-fantasy color balance: muted olive-earth grass, dark mud trails, abyssal water, murky bog
      switch (kind) {
        case Terrain.Grass:
          if (skinCoversGrass && mainSkin) break; // ash ground: no wash
          g.fillStyle = 'rgba(18, 24, 14, 0.08)';
          g.fillRect(px, py, TILE, TILE);
          break;
        case Terrain.Dirt:
          g.fillStyle = mainSkin ? 'rgba(0, 0, 0, 0.05)' : 'rgba(22, 16, 12, 0.08)';
          g.fillRect(px, py, TILE, TILE);
          break;
        case Terrain.Water:
          g.fillStyle = 'rgba(8, 24, 48, 0.28)';
          g.fillRect(px, py, TILE, TILE);
          break;
        case Terrain.Marsh:
          g.fillStyle = 'rgba(18, 26, 14, 0.12)';
          g.fillRect(px, py, TILE, TILE);
          break;
      }
      const zoneMix = kind === Terrain.Water || kind === Terrain.Rock ? 0 : paintZones(g, map, x, y, px, py);
      if (zoneMix < 0.5 && !(skinCoversGrass && kind === Terrain.Grass)) paintDecals(g, kind, x, y, px, py);
      // Preserve map slope lighting and height brightening; all applied at bake time.
      paintSmoothLight(g, map, x, y, px, py);
      if (map.height[i]) {
        g.globalCompositeOperation = 'lighter';
        g.fillStyle = `rgba(255,255,255,${map.height[i] * 4 / 255})`;
        g.fillRect(px, py, TILE, TILE);
        g.globalCompositeOperation = 'source-over';
      }
      const winter = options.winter ?? 0;
      if (winter > 0 && kind !== Terrain.Water) {
        const w = Math.max(0, Math.min(1, winter));
        const h = (x * 73856093 ^ y * 19349663) >>> 0;
        // Dirt trails stay darker as recessed grooves; grass/marsh/rock get per-tile snow drift variation
        if (kind === Terrain.Dirt) {
          const alpha = w * (0.16 + (h % 13) * 0.008);
          g.fillStyle = `rgba(150, 165, 185, ${alpha.toFixed(3)})`;
          g.fillRect(px, py, TILE, TILE);
        } else {
          const alpha = w * (0.42 + (h % 29) * 0.012);
          g.fillStyle = `rgba(215, 228, 242, ${alpha.toFixed(3)})`;
          g.fillRect(px, py, TILE, TILE);
          if ((h & 3) === 0) {
            g.fillStyle = `rgba(240, 248, 255, ${(w * 0.25).toFixed(3)})`;
            g.fillRect(px + ((h >> 2) % 12), py + ((h >> 6) % 14), 14, 7);
          }
        }
      }
      if (y + 1 < map.h && map.height[(y + 1) * map.w + x] < map.height[i] && kind !== Terrain.Water) {
        g.fillStyle = 'rgba(0,0,0,.35)';
        g.fillRect(px, py + TILE - 5, TILE, 5);
      }
    }
  }
  const originX = startX * TILE;
  const originY = startY * TILE;
  const size = chunk * TILE;
  const wave2Frames = propsWave2Sheet.frames as Record<string, Wave2FrameEntry>;
  // Shadows/AO go after the whole ground pass (which paints lighting on top of its own tiles)
  // and before the sprites, so ground shading cannot dim them and every prop covers its shadow.
  if (options.shadows !== false) {
    for (const p of scenery) {
      const kind = sceneryShadowKind(p.frame);
      if (!kind) continue;
      const x = p.x - originX;
      const y = p.y - originY;
      if (x + p.w <= 0 || y + p.h <= 0 || x >= size || y >= size) continue;
      const wet = baseOverWater(map, sceneryFootprint(p, kind));
      const shifted: SceneryPlacement = { ...p, x, y };
      if (!wet) drawCastShadow(g, shifted, kind);
      if (kind === 'building' && !wet) drawFoundationAO(g, shifted);
    }
  }
  for (const p of scenery) {
    const x = p.x - originX;
    const y = p.y - originY;
    if (x + p.w <= 0 || y + p.h <= 0 || x >= size || y >= size) continue;
    if (p.sheet) {
      const img = modernImage(p.sheet);
      const f = MODERN_SHEETS[p.sheet]?.frames[p.frame];
      if (img && f) g.drawImage(img, f.frame.x, f.frame.y, f.frame.w, f.frame.h, x, y, p.w, p.h);
    } else if (p.wave2) {
      const f = wave2Frames[p.frame]?.frame;
      if (propsWave2Img && f) g.drawImage(propsWave2Img, f.x, f.y, f.w, f.h, x, y, f.w, f.h);
    } else if (p.obj) {
      const f = objSheet.frames[p.frame as keyof typeof objSheet.frames];
      if (objImage) g.drawImage(objImage, f.x, f.y, f.w, f.h, x, y, p.w, p.h);
    } else if (p.s && p.s !== 1) {
      const f = TERRAIN_SHEET.frames[p.frame];
      g.drawImage(art, f.x, f.y, f.w, f.h, x, y, p.w, p.h);
    } else draw(g, art, p.frame, x, y);
  }
  g.restore();
}
