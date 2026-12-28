/**
 * Look addendum 5-6 packs (`public/art/sprites/`): painted townsfolk NPCs, market
 * props and ground tiles. Loaded once (manifest + trimmed PNGs) into PIXI textures
 * with their original 512-cell bbox so every placement uses one shared pivot/scale.
 */
import { Texture } from 'pixi.js';

export interface TownArtFrame {
  texture: Texture;
  /** Original cell bbox [x0, y0, x1, y1] on the 512x512 cell. */
  bbox: readonly [number, number, number, number];
  width: number;
  height: number;
}

export interface TownArtPack {
  npcs: Record<string, TownArtFrame>;
  props: Record<string, TownArtFrame>;
  tiles: Record<string, Texture>;
}

const CELL = 512;
const BASE = 'art/sprites/';

async function loadTexture(url: string): Promise<Texture> {
  const im = new Image();
  im.src = url;
  await im.decode();
  const tex = Texture.from(im);
  tex.source.scaleMode = 'linear';
  return tex;
}

async function fetchJson(url: string): Promise<Record<string, unknown>> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`town art manifest ${url}: HTTP ${res.status}`);
  return res.json() as Promise<Record<string, unknown>>;
}

export async function loadTownArtPack(): Promise<TownArtPack> {
  const base = import.meta.env.BASE_URL;
  const pack: TownArtPack = { npcs: {}, props: {}, tiles: {} };
  const [npcManifest, propManifest, tileManifest] = await Promise.all([
    fetchJson(`${base}${BASE}townsfolk-npcs/manifest.json`),
    fetchJson(`${base}${BASE}market-props/manifest.json`),
    fetchJson(`${base}${BASE}ground-tiles/manifest.json`),
  ]);
  const npcBlock = npcManifest['townsfolk-npcs'] as { npcs?: Array<{ name: string; bbox: number[] }> } | undefined;
  const propBlock = propManifest['market-props'] as { props?: Array<{ name: string; bbox: number[] }> } | undefined;
  const tileBlock = tileManifest['ground-tiles'] as { tiles?: Array<{ name: string; file: string }> } | undefined;
  const jobs: Promise<void>[] = [];
  for (const npc of npcBlock?.npcs ?? []) {
    jobs.push((async () => {
      const texture = await loadTexture(`${base}${BASE}townsfolk-npcs/${npc.name}-trimmed.webp`);
      const [x0, y0, x1, y1] = npc.bbox;
      pack.npcs[npc.name] = { texture, bbox: [x0!, y0!, x1!, y1!], width: x1! - x0!, height: y1! - y0! };
    })());
  }
  for (const prop of propBlock?.props ?? []) {
    jobs.push((async () => {
      const texture = await loadTexture(`${base}${BASE}market-props/${prop.name}-trimmed.webp`);
      const [x0, y0, x1, y1] = prop.bbox;
      pack.props[prop.name] = { texture, bbox: [x0!, y0!, x1!, y1!], width: x1! - x0!, height: y1! - y0! };
    })());
  }
  for (const tile of tileBlock?.tiles ?? []) {
    jobs.push((async () => {
      // Full 512x512 ground textures (opaque), tiled as small world squares.
      const texture = await loadTexture(`${base}${BASE}ground-tiles/${tile.file}`);
      pack.tiles[tile.name] = texture;
    })());
  }
  await Promise.all(jobs);
  return pack;
}

/** Pivot inside a trimmed frame: cell centre x=256, bottom (feet/base) y=y1. */
export function cellPlacement(frame: TownArtFrame): { anchorX: number; anchorY: number } {
  return { anchorX: (CELL / 2 - frame.bbox[0]) / frame.width, anchorY: 1 };
}

export const TOWNSFOLK_FALLBACK = ['fisher', 'tailor', 'miner', 'baker', 'hunter', 'grandmother', 'noble', 'beggar', 'stable-boy', 'herbalist'] as const;

/**
 * Map a town NPC (role + display name/text) to one of the 16 painted townsfolk
 * sprites. Known trades match their own sprite; generic villagers rotate through
 * the remaining townsfolk so neighbouring people never look like copies.
 */
export function pickTownsfolk(role: string, label: string, index: number): string {
  const s = `${role} ${label}`.toLowerCase();
  if (/smith|forge|anvil|bellows/.test(s)) return 'blacksmith';
  if (/inn|tavern|keeper/.test(s)) return 'innkeeper';
  if (/merchant|peddler|trader|cooper|store/.test(s)) return 'merchant';
  if (/guard|watch|pike|lookout|sergeant|captain|warden|garrick/.test(s)) return 'guard';
  if (/priest|temple|grave|pilgrim|brother|aldous|orlen/.test(s)) return 'priest';
  if (/herbal|alchem|cauldron|marta|tilda/.test(s)) return 'herbalist';
  if (/stable|hound/.test(s)) return 'stable-boy';
  if (/fish|ferry|dock|garren|fenwick/.test(s)) return 'fisher';
  if (/tailor|tanner|weaver|seam/.test(s)) return 'tailor';
  if (/miner|peat|sawyer|quarry|durn|mara/.test(s)) return 'miner';
  if (/baker|miller|granary|carter/.test(s)) return 'baker';
  if (/scribe|scholar|academy|clerk|runner|survey|oswin|hal|talia/.test(s)) return 'scribe';
  if (/hunter|tracker|ranger/.test(s)) return 'hunter';
  if (/grandmother|crone|elder/.test(s)) return 'grandmother';
  if (/noble|lord|lady|reeve|mayor|master|marlow|hobb/.test(s)) return 'noble';
  if (/beggar|tinker|beg|pip/.test(s)) return 'beggar';
  return TOWNSFOLK_FALLBACK[((index % TOWNSFOLK_FALLBACK.length) + TOWNSFOLK_FALLBACK.length) % TOWNSFOLK_FALLBACK.length]!;
}

export interface MarketPropSpot {
  key: string;
  /** Offset from the town's market anchor in tiles. */
  dx: number;
  dy: number;
  /** Display scale relative to the 512 cell (hero body scale is 0.124, townsfolk 0.115). */
  scale: number;
}

/** The 16 market props arranged as a lively square around the town's market anchor. */
export const MARKET_PROP_LAYOUT: readonly MarketPropSpot[] = [
  { key: 'market-stall', dx: -5.2, dy: -2.6, scale: 0.24 },
  { key: 'market-stall', dx: 4.8, dy: -2.8, scale: 0.24 },
  { key: 'well', dx: -1.8, dy: -4.6, scale: 0.18 },
  { key: 'forge', dx: -6.8, dy: 1.4, scale: 0.2 },
  { key: 'anvil', dx: -5.2, dy: 1.8, scale: 0.16 },
  { key: 'barrels', dx: -3.8, dy: 0.6, scale: 0.16 },
  { key: 'apple-crates', dx: 3.2, dy: 0.6, scale: 0.16 },
  { key: 'grain-sacks', dx: 4.4, dy: 1.2, scale: 0.16 },
  { key: 'hay-cart', dx: 6.6, dy: 2.0, scale: 0.2 },
  { key: 'notice-board', dx: 1.4, dy: -3.4, scale: 0.17 },
  { key: 'lantern-post', dx: 2.4, dy: 3.2, scale: 0.2 },
  { key: 'fountain', dx: -2.6, dy: 5.2, scale: 0.22 },
  { key: 'bench', dx: 3.8, dy: 2.4, scale: 0.16 },
  { key: 'fence', dx: -7.4, dy: -0.8, scale: 0.16 },
  { key: 'signpost', dx: 0.8, dy: -1.6, scale: 0.16 },
  { key: 'cauldron', dx: -3.8, dy: 2.2, scale: 0.16 },
  { key: 'weapon-rack', dx: 6.0, dy: -0.6, scale: 0.16 },
];

/** Cobblestone variants used across the market plaza. */
export const PLAZA_TILES = ['cobblestone-worn', 'cobblestone-clean', 'cobblestone-moss', 'cobblestone-broken'] as const;

/** Deterministic plaza tile pick for a tile coordinate. */
export function plazaTileFor(tx: number, ty: number): string {
  const h = (Math.imul(tx, 374761393) + Math.imul(ty, 668265263) + 0x9e3779b9) >>> 0;
  const v = (h ^ (h >>> 13)) >>> 0;
  // Mostly worn/clean with occasional moss and broken stones.
  const r = v % 12;
  if (r < 5) return 'cobblestone-worn';
  if (r < 9) return 'cobblestone-clean';
  if (r < 11) return 'cobblestone-moss';
  return 'cobblestone-broken';
}

/** Market square anchor (tile coords) for a town: centroid of its NPCs, else its buildings. */
export function townMarketAnchor(
  npcs: ReadonlyArray<{ x: number; y: number }>,
  centre: ReadonlyArray<readonly [number, number] | null | undefined>,
): { x: number; y: number } {
  if (npcs.length > 0) {
    let sx = 0;
    let sy = 0;
    for (const n of npcs) { sx += n.x; sy += n.y; }
    return { x: sx / npcs.length, y: sy / npcs.length };
  }
  const pts = centre.filter((c): c is readonly [number, number] => !!c);
  if (pts.length === 0) return { x: 0, y: 0 };
  let sx = 0;
  let sy = 0;
  for (const p of pts) { sx += p[0]; sy += p[1]; }
  return { x: sx / pts.length, y: sy / pts.length };
}
