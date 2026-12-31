/**
 * Phase 0 isometric prototype scene (separate page `iso.html`, never loaded by the main game).
 *
 * One Act 1 zone (Thornwick Outskirts): 2:1 diamond grass tiles with soft irregular mud patches,
 * Lyra (archer-f walk/idle 16-dir sheets), two briar hounds, props (oak/pine/dead tree, mossy rock,
 * rock pile, fence) with soft shadows, painter's y-sort, iso-axis movement and a top-down
 * comparison view of the same zone. Existing art only; no gameplay, balance or map data touched.
 *
 * Scale (Ivan's standard, 31.12.2026; see SCALE_STANDARD in iso-projection.ts): 1 hero height
 * H = 119 px; tree 3-4 H; fence 0.6 H (waist/chest); rock <= 0.5 H; diamond tile edge = 3 H.
 */
import heroClassManifest from '../public/art/hero-classes/manifest.json' with { type: 'json' };
import {
  DIR16_ORDER,
  gridToIso,
  gridToTop,
  HERO_BASELINE,
  HERO_CELL,
  HERO_FIGURE_PX,
  HERO_LIGHT_RADIUS_H,
  HERO_LIGHT_RADIUS_PX,
  HERO_SCALE,
  ISO_HALF_H,
  ISO_HALF_W,
  ISO_TILE_EDGE,
  ISO_TILE_H,
  ISO_TILE_W,
  isoDepth,
  isoToGrid,
  SCALE_STANDARD,
  scalePx,
  screenVelToGrid,
  sectorForScreenVector,
  TILE_EDGE_IN_HERO_HEIGHTS,
  TOP_TILE,
  topToGrid,
} from './iso-projection';

type Mode = 'iso' | 'top';

const BASE = import.meta.env.BASE_URL;
const GRID = 14;
const SPEED = 300; // screen px per second (~one 358 px tile edge per 1.2 s on the iso floor)
const HOUND_SCALE = 0.8; // briar hound ~0.5 hero height
const HERO_RADIUS = 0.15;

const ASSET_PATHS = {
  lyraWalk: `${BASE}art/hero-classes/archer-f-walk.webp`,
  lyraIdle: `${BASE}art/hero-classes/archer-f-idle.webp`,
  hound: `${BASE}sprites/briar-hound.png`,
  oak: `${BASE}art/sprites/nature-props/oak-tree-trimmed.png`,
  pine: `${BASE}art/sprites/nature-props/pine-tree-trimmed.png`,
  deadTree: `${BASE}art/sprites/nature-props/dead-tree-trimmed.png`,
  mossyRock: `${BASE}art/sprites/nature-props/mossy-rock-trimmed.png`,
  rocksPile: `${BASE}art/sprites/nature-props/rocks-pile-trimmed.png`,
  fence: `${BASE}art/sprites/market-props/fence-trimmed.webp`,
  well: `${BASE}art/sprites/market-props/well-trimmed.webp`,
  hayCart: `${BASE}art/sprites/market-props/hay-cart-trimmed.webp`,
  barrels: `${BASE}art/sprites/market-props/barrels-trimmed.webp`,
  crates: `${BASE}art/sprites/market-props/apple-crates-trimmed.webp`,
  sacks: `${BASE}art/sprites/market-props/grain-sacks-trimmed.webp`,
  noticeBoard: `${BASE}art/sprites/market-props/notice-board-trimmed.webp`,
  signpost: `${BASE}art/sprites/market-props/signpost-trimmed.webp`,
  lanternPost: `${BASE}art/sprites/market-props/lantern-post-trimmed.webp`,
  cauldron: `${BASE}art/sprites/market-props/cauldron-trimmed.webp`,
  stall: `${BASE}art/sprites/market-props/market-stall-trimmed.webp`,
  weaponRack: `${BASE}art/sprites/market-props/weapon-rack-trimmed.webp`,
  fallenLog: `${BASE}art/sprites/nature-props/fallen-log-trimmed.png`,
  bridge: `${BASE}art/sprites/nature-props/bridge-trimmed.png`,
  reeds: `${BASE}art/sprites/nature-props/reeds-trimmed.png`,
  stump: `${BASE}art/sprites/nature-props/tree-stump-trimmed.png`,
  berryBush: `${BASE}art/sprites/nature-props/berry-bush-trimmed.png`,
  chest: `${BASE}art/iso-p0/chest-trimmed.webp`,
  house: `${BASE}art/sprites/town-buildings/cottage-trimmed.png`,
  forgeHall: `${BASE}art/sprites/town-buildings/forge-trimmed.png`,
  inn: `${BASE}art/sprites/town-buildings/inn-trimmed.png`,
  store: `${BASE}art/sprites/town-buildings/general-store-trimmed.png`,
  chapel: `${BASE}art/sprites/town-buildings/chapel-trimmed.png`,
  stable: `${BASE}art/sprites/town-buildings/stable-trimmed.png`,
  tower: `${BASE}art/sprites/town-buildings/guard-tower-trimmed.png`,
  grassDark: `${BASE}art/sprites/ground-tiles/grass-dark.webp`,
  grassFlowers: `${BASE}art/sprites/ground-tiles/grass-flowers.webp`,
  grassStones: `${BASE}art/sprites/ground-tiles/grass-stones.webp`,
  dirtMuddy: `${BASE}art/sprites/ground-tiles/dirt-muddy.webp`,
  gravelPath: `${BASE}art/sprites/ground-tiles/gravel-path.webp`,
  dirtRoad: `${BASE}art/sprites/ground-tiles/dirt-road.webp`,
} as const;
type AssetKey = keyof typeof ASSET_PATHS;

type PropKind =
  | 'oak'
  | 'pine'
  | 'deadTree'
  | 'mossyRock'
  | 'rocksPile'
  | 'fence'
  | 'well'
  | 'hayCart'
  | 'barrels'
  | 'crates'
  | 'sacks'
  | 'noticeBoard'
  | 'signpost'
  | 'lanternPost'
  | 'cauldron'
  | 'stall'
  | 'weaponRack'
  | 'fallenLog'
  | 'bridge'
  | 'reeds'
  | 'stump'
  | 'berryBush'
  | 'chest'
  | 'house'
  | 'forgeHall'
  | 'inn'
  | 'store'
  | 'chapel'
  | 'stable'
  | 'tower';
interface PropDef {
  kind: PropKind;
  gx: number;
  gy: number;
  /** Displayed sprite height in pixels, derived from the hero-height standard. */
  heightPx: number;
  rot: number;
  shadowRx: number;
  shadowRy: number;
  collide: number;
}

// Village / farmstead group (ISO-2): fence line along -gy, market corner by the fence, well between
// the future house and forge, cart and yard props behind the fence, plus the old oak / dead tree left.
const FENCE_GX = 8.0;
const FENCE_GYS = [7.6, 7.37, 7.14, 6.91, 6.68, 6.45];
// ISO-6 water: a stream running north-south along the east edge, widening into a pond around gy 10.7,
// crossed by the footbridge on the eastern path branch. Soft analytic shoreline (feathered in the layer).
const STREAM_GY0 = 3.4;
const STREAM_GY1 = 13.9;
const BRIDGE_GY = 7.8;
const streamCenter = (gy: number): number => 11.25 + 0.28 * Math.sin(gy * 0.85 + 0.4);
const streamHalf = (gy: number): number => {
  const base = 0.44 + 0.1 * Math.sin(gy * 0.65 + 1.2);
  const pond = 0.85 * Math.exp(-(((gy - 10.7) / 0.95) ** 2));
  const narrowAtBridge = 1 - 0.35 * Math.exp(-(((gy - BRIDGE_GY) / 0.7) ** 2));
  const taper = Math.min(1, Math.max(0, (gy - STREAM_GY0) / 0.5)) * Math.min(1, Math.max(0, (STREAM_GY1 - gy) / 0.5));
  return (base + pond) * narrowAtBridge * taper;
};
const waterAt = (gx: number, gy: number): boolean =>
  gy > STREAM_GY0 && gy < STREAM_GY1 && Math.abs(gx - streamCenter(gy)) < streamHalf(gy);
const BRIDGE_GX = streamCenter(BRIDGE_GY);
const onBridge = (gx: number, gy: number): boolean => Math.abs(gy - BRIDGE_GY) < 0.2 && Math.abs(gx - BRIDGE_GX) < 0.72;
const REED_GYS = [4.3, 4.8, 5.5, 6.1, 6.7, 8.7, 9.2, 10.0, 10.8, 11.5, 12.2, 12.9, 13.5];

// Crossroad signposts (3 forks of the path network).
const SIGN_POSTS = [
  { gx: 7.3, gy: 8.14 },
  { gx: 5.68, gy: 6.72 },
  { gx: 8.98, gy: 8.6 },
];

const H = HERO_FIGURE_PX;
const PROP_LIST: Array<Omit<PropDef, 'shadowRx' | 'shadowRy'>> = [
  { kind: 'oak', gx: 7.325, gy: 8.5125, heightPx: scalePx(3.5), rot: 0, collide: 0.16 },
  { kind: 'deadTree', gx: 6.575, gy: 8.2, heightPx: scalePx(SCALE_STANDARD.treeMin), rot: 0, collide: 0.14 },
  { kind: 'pine', gx: 8.18, gy: 6.84, heightPx: scalePx(3.3), rot: 0, collide: 0.12 },
  { kind: 'mossyRock', gx: 8.6, gy: 7.15, heightPx: scalePx(SCALE_STANDARD.rockMax), rot: 0, collide: 0.16 },
  { kind: 'rocksPile', gx: 6.95, gy: 9.15, heightPx: scalePx(0.42), rot: 0, collide: 0.14 },
  { kind: 'well', gx: 6.7, gy: 6.7, heightPx: scalePx(1.15), rot: 0, collide: 0.22 },
  { kind: 'barrels', gx: 8.34, gy: 7.95, heightPx: scalePx(SCALE_STANDARD.fence * 0.6), rot: 0, collide: 0.12 },
  { kind: 'crates', gx: 7.95, gy: 7.74, heightPx: scalePx(0.4), rot: 0, collide: 0.14 },
  { kind: 'sacks', gx: 8.3875, gy: 7.325, heightPx: scalePx(0.38), rot: 0, collide: 0.12 },
  { kind: 'stall', gx: 8.31, gy: 7.53, heightPx: scalePx(1.15), rot: 0, collide: 0.2 },
  { kind: 'hayCart', gx: 7.78, gy: 6.75, heightPx: scalePx(0.8), rot: 0, collide: 0.22 },
  { kind: 'weaponRack', gx: 7.48, gy: 6.95, heightPx: scalePx(0.9), rot: 0, collide: 0.1 },
  { kind: 'noticeBoard', gx: 6.2, gy: 6.88, heightPx: scalePx(1.25), rot: 0, collide: 0.1 },
  ...SIGN_POSTS.map(
    (sp, i): Omit<PropDef, 'shadowRx' | 'shadowRy'> => ({
      kind: 'signpost',
      gx: sp.gx,
      gy: sp.gy,
      heightPx: scalePx(1.0 + (i % 2) * 0.12),
      rot: 0,
      collide: 0.06,
    }),
  ),
  { kind: 'lanternPost', gx: 7.4, gy: 8.65, heightPx: scalePx(1.5), rot: 0, collide: 0.06 },
  { kind: 'cauldron', gx: 7.85, gy: 7.15, heightPx: scalePx(0.75), rot: 0, collide: 0.14 },
  { kind: 'fallenLog', gx: 6.95, gy: 8.6, heightPx: scalePx(0.35), rot: 0, collide: 0.16 },
  { kind: 'bridge', gx: BRIDGE_GX, gy: BRIDGE_GY, heightPx: scalePx(1.25), rot: 0, collide: 0 },
  ...REED_GYS.map(
    (gy, i): Omit<PropDef, 'shadowRx' | 'shadowRy'> => ({
      kind: 'reeds',
      gx: streamCenter(gy) + (i % 2 === 0 ? -1 : 1) * (streamHalf(gy) + 0.05),
      gy,
      heightPx: scalePx(0.5 + hash2(i + 3, i + 7) * 0.12),
      rot: 0,
      collide: 0,
    }),
  ),
  { kind: 'stump', gx: 7.2, gy: 8.85, heightPx: scalePx(0.35), rot: 0, collide: 0.14 },
  { kind: 'berryBush', gx: 8.28, gy: 7.06, heightPx: scalePx(0.45), rot: 0, collide: 0.14 },
  { kind: 'chest', gx: 8.62, gy: 7.47, heightPx: scalePx(0.32), rot: 0, collide: 0.1 },
  // ISO-4 buildings from Muse's town-buildings sheet (door faces the east branch of the path).
  { kind: 'house', gx: 9.35, gy: 7.65, heightPx: scalePx(SCALE_STANDARD.house), rot: 0, collide: 0.64 },
  { kind: 'forgeHall', gx: 10.15, gy: 6.95, heightPx: scalePx(2.3), rot: 0, collide: 0.56 },
  // ISO-9: full village cluster from Muse's town-buildings sheet (inn, general store, chapel, stable, guard tower 3H)
  // grouped around the green north-west of the market, with two more lantern posts for warm night light.
  { kind: 'inn', gx: 4.7, gy: 7.9, heightPx: scalePx(2.4), rot: 0, collide: 0.5 },
  { kind: 'store', gx: 3.9, gy: 7.0, heightPx: scalePx(2.0), rot: 0, collide: 0.42 },
  { kind: 'chapel', gx: 6.35, gy: 5.7, heightPx: scalePx(2.6), rot: 0, collide: 0.4 },
  { kind: 'stable', gx: 3.6, gy: 9.1, heightPx: scalePx(1.8), rot: 0, collide: 0.45 },
  { kind: 'tower', gx: 2.4, gy: 7.9, heightPx: scalePx(SCALE_STANDARD.tower), rot: 0, collide: 0.3 },
  { kind: 'lanternPost', gx: 4.25, gy: 7.55, heightPx: scalePx(1.5), rot: 0, collide: 0.06 },
  { kind: 'lanternPost', gx: 2.95, gy: 7.55, heightPx: scalePx(1.5), rot: 0, collide: 0.06 },
  ...FENCE_GYS.map(
    (gy): Omit<PropDef, 'shadowRx' | 'shadowRy'> => ({
      kind: 'fence',
      gx: FENCE_GX,
      gy,
      heightPx: scalePx(SCALE_STANDARD.fence),
      rot: -0.17,
      collide: 0.18,
    }),
  ),
];
const PROPS: PropDef[] = PROP_LIST.map((p) => {
  const tall = p.kind === 'oak' || p.kind === 'pine' || p.kind === 'deadTree';
  return {
    ...p,
    shadowRx: tall ? p.heightPx * 0.34 : p.heightPx * 0.55,
    shadowRy: tall ? p.heightPx * 0.12 : p.heightPx * 0.2,
  };
});

// Small mud patches (radius in grid units, drawn as soft irregular blobs, never hard ovals).
const MUD_SPOTS = [
  { gx: 7.25, gy: 7.15, r: 0.19 },
  { gx: 6.95, gy: 7.55, r: 0.15 },
  { gx: 7.6, gy: 7.32, r: 0.15 },
  { gx: 6.62, gy: 7.32, r: 0.14 },
  { gx: 7.86, gy: 7.78, r: 0.14 },
  { gx: 7.38, gy: 8.02, r: 0.16 },
  { gx: 6.75, gy: 6.35, r: 0.14 },
  { gx: 8.45, gy: 7.05, r: 0.13 },
  { gx: 7.0, gy: 8.55, r: 0.15 },
];

/** Warm point lights (fence brazier / yard lantern spots) with a slight pulse. */
interface LightDef {
  gx: number;
  gy: number;
  xOffPx: number;
  yOffPx: number;
  radiusPx: number;
  intensity: number;
  pulse: number;
  speed: number;
  phase: number;
}
const LIGHTS: LightDef[] = [
  // lantern-post flame
  { gx: 7.4, gy: 8.65, xOffPx: 0, yOffPx: -112, radiusPx: 215, intensity: 0.36, pulse: 0.13, speed: 2.2, phase: 0 },
  // cauldron camp fire
  { gx: 7.85, gy: 7.15, xOffPx: 0, yOffPx: -30, radiusPx: 195, intensity: 0.34, pulse: 0.16, speed: 2.7, phase: 1.7 },
  // ISO-4: warm cottage windows (upper loft window + front window) and the forge hearth fire.
  {
    gx: 9.35,
    gy: 7.65,
    xOffPx: -36,
    yOffPx: -125,
    radiusPx: 128,
    intensity: 0.24,
    pulse: 0.07,
    speed: 1.8,
    phase: 0.6,
  },
  { gx: 9.35, gy: 7.65, xOffPx: 86, yOffPx: -62, radiusPx: 118, intensity: 0.21, pulse: 0.06, speed: 2.1, phase: 2.4 },
  { gx: 10.15, gy: 6.95, xOffPx: 26, yOffPx: -92, radiusPx: 190, intensity: 0.32, pulse: 0.17, speed: 3.1, phase: 0.9 },
  // ISO-9 village: inn window, inn-side lantern, chapel window, tower brazier, west lantern.
  { gx: 4.7, gy: 7.9, xOffPx: -26, yOffPx: -100, radiusPx: 160, intensity: 0.3, pulse: 0.07, speed: 1.9, phase: 0.3 },
  { gx: 4.25, gy: 7.55, xOffPx: 0, yOffPx: -112, radiusPx: 210, intensity: 0.34, pulse: 0.13, speed: 2.3, phase: 1.1 },
  { gx: 6.35, gy: 5.7, xOffPx: 8, yOffPx: -110, radiusPx: 150, intensity: 0.26, pulse: 0.06, speed: 2.0, phase: 2.0 },
  { gx: 2.4, gy: 7.9, xOffPx: 0, yOffPx: -285, radiusPx: 175, intensity: 0.3, pulse: 0.16, speed: 2.8, phase: 0.8 },
  { gx: 2.95, gy: 7.55, xOffPx: 0, yOffPx: -112, radiusPx: 200, intensity: 0.32, pulse: 0.12, speed: 2.5, phase: 2.6 },
];

interface Obstacle {
  gx: number;
  gy: number;
  r: number;
}
const OBSTACLES: Obstacle[] = PROPS.map((p) => ({ gx: p.gx, gy: p.gy, r: p.collide }));

interface Img {
  el: HTMLImageElement;
  w: number;
  h: number;
}

// Path layer (ISO-3): separate gravel/dirt ribbon layer in grid coords (not baked into the grass tiles),
// drawn over the grass tiles with soft feathered edges, under decals/mud/props. One main road forks into
// a western branch to the green/orchard and an eastern branch toward the future house & forge.
const PATH_WIDTH_GRID = 0.42;
const PATH_ROUTES: Array<Array<[number, number]>> = [
  // main road from the southern edge up to the fork south of the village green
  [
    [4.4, 13.75],
    [4.95, 12.6],
    [5.65, 11.45],
    [6.4, 10.4],
    [7.1, 9.5],
    [7.55, 8.75],
    [7.55, 7.95],
  ],
  // western branch: village green / well / orchard
  [
    [7.55, 7.95],
    [6.9, 7.45],
    [6.35, 7.35],
    [5.85, 6.9],
    [5.75, 6.2],
    [5.4, 5.5],
    [4.7, 4.8],
  ],
  // eastern branch: toward the house, the bridge and the forge side
  [
    [7.55, 7.95],
    [8.45, 8.4],
    [9.15, 8.3],
    [9.9, 8.15],
    [10.5, 7.65],
    [BRIDGE_GX, BRIDGE_GY],
    [12.4, 7.9],
  ],
  // ISO-8 sub-branch: west fork -> Old Oak Shrine (quest point)
  [
    [5.85, 6.9],
    [5.0, 6.3],
    [4.1, 5.9],
    [3.2, 5.5],
  ],
  // ISO-8 sub-branch: east fork -> Reedwater Camp (quest point, west shore of the pond)
  [
    [9.15, 8.3],
    [9.35, 9.3],
    [9.55, 10.3],
    [9.65, 11.3],
  ],
];
// Quest points that the path network leads to (pulsing ground ring + spirit-light beam).
const QUEST_POINTS: Array<{ gx: number; gy: number; name: string }> = [
  { gx: 3.2, gy: 5.5, name: 'Old Oak Shrine' },
  { gx: 9.65, gy: 11.3, name: 'Reedwater Camp' },
  { gx: 12.4, gy: 7.9, name: 'Bridge East / Forge Road' },
];
const PATH_WIDTH_ISO_PX = PATH_WIDTH_GRID * ISO_TILE_EDGE;
const PATH_WIDTH_TOP_PX = PATH_WIDTH_GRID * TOP_TILE;

function loadImage(path: string): Promise<Img> {
  return new Promise((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve({ el, w: el.naturalWidth, h: el.naturalHeight });
    el.onerror = () => reject(new Error(`Failed to load ${path}`));
    el.src = path;
  });
}

interface HoundFrame {
  frame: { x: number; y: number; w: number; h: number };
  anchor?: { x: number; y: number };
}
interface HoundSheet {
  frames: Record<string, HoundFrame>;
}

interface Actor {
  gx: number;
  gy: number;
  sector: number;
  moving: boolean;
  walkPhase: number;
}
interface Hound extends Actor {
  a: [number, number];
  b: [number, number];
  t: number;
  dir: 1 | -1;
  rest: number;
}

interface DrawItem {
  depth: number;
  order: number;
  type: 'prop' | 'hero' | 'hound';
  sx: number;
  sy: number;
  prop?: PropDef;
  hound?: Hound;
}

function hash2(gx: number, gy: number): number {
  let h = Math.imul(gx + 374761393, 668265263) ^ Math.imul(gy + 1274126177, 2246822519);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

async function start(): Promise<void> {
  const canvas = document.getElementById('iso-canvas') as HTMLCanvasElement | null;
  const ctx = canvas?.getContext('2d') ?? null;
  if (!canvas || !ctx) return;
  const infoEl = document.getElementById('iso-info');
  const toggleBtn = document.getElementById('iso-toggle') as HTMLButtonElement | null;
  const statusEl = document.getElementById('iso-status');

  // Load art (existing approved files only) + the briar-hound frame atlas.
  const keys = Object.keys(ASSET_PATHS) as AssetKey[];
  const loaded = await Promise.all(keys.map((k) => loadImage(ASSET_PATHS[k])));
  const images = Object.fromEntries(keys.map((k, i) => [k, loaded[i]!])) as Record<AssetKey, Img>;
  const houndSheet = (await (await fetch(`${BASE}sprites/briar-hound.json`)).json()) as HoundSheet;

  const lyra = (
    heroClassManifest as {
      actors: Record<
        string,
        { clips: Record<string, { file: string; cols: number; rows: number; frames: number; nativeBaseline: number }> }
      >;
    }
  ).actors['archer-f']!;
  const lyraWalk = lyra.clips.walk!;
  const lyraIdle = lyra.clips.idle!;

  // Pre-scaled blit caches: big source sheets (hero sheets, props, ground tiles) are resampled once
  // into small canvases so software renderers keep a smooth frame rate.
  const makeCanvas = (w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] => {
    const cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.round(w));
    cv.height = Math.max(1, Math.round(h));
    return [cv, cv.getContext('2d')!];
  };
  const scaleToCanvas = (
    img: HTMLImageElement,
    sx: number,
    sy: number,
    sw: number,
    sh: number,
    dw: number,
    dh: number,
    flipX = false,
  ): HTMLCanvasElement => {
    const [cv, c] = makeCanvas(dw, dh);
    if (flipX) {
      c.translate(cv.width, 0);
      c.scale(-1, 1);
    }
    c.imageSmoothingQuality = 'high';
    c.drawImage(img, sx, sy, sw, sh, 0, 0, cv.width, cv.height);
    return cv;
  };

  // Soft irregular blob: texture fill cut by overlapping radial-gradient masks (no hard oval edge).
  const makeBlobCanvas = (
    img: HTMLImageElement,
    w: number,
    h: number,
    seed: number,
    blobs: number,
    crop = 400,
  ): HTMLCanvasElement => {
    const [cv, c] = makeCanvas(w, h);
    const sx = Math.floor(hash2(seed + 3, seed + 11) * (img.naturalWidth - crop));
    const sy = Math.floor(hash2(seed + 7, seed + 19) * (img.naturalHeight - crop));
    c.drawImage(img, sx, sy, crop, crop, 0, 0, w, h);
    c.globalCompositeOperation = 'destination-in';
    for (let i = 0; i < blobs; i++) {
      const rad = Math.max(w, h) * (0.24 + hash2(seed + i * 7 + 1, seed + i * 13 + 2) * 0.18);
      const rx = rad * (0.85 + hash2(seed + i * 11 + 3, seed + i * 5 + 1) * 0.5);
      const ry = rad * (0.85 + hash2(seed + i * 17 + 4, seed + i * 23 + 6) * 0.5);
      const cx = w * (0.26 + hash2(seed + i * 3 + 5, seed + i * 17 + 9) * 0.48);
      const cy = h * (0.26 + hash2(seed + i * 19 + 2, seed + i * 23 + 7) * 0.48);
      const g = c.createRadialGradient(cx, cy, 0, cx, cy, rad);
      g.addColorStop(0, 'rgba(0,0,0,1)');
      g.addColorStop(0.45, 'rgba(0,0,0,0.86)');
      g.addColorStop(0.8, 'rgba(0,0,0,0.28)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      c.save();
      c.translate(cx, cy);
      c.scale(rx / rad, ry / rad);
      c.translate(-cx, -cy);
      c.fillStyle = g;
      c.beginPath();
      c.arc(cx, cy, rad, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }
    c.globalCompositeOperation = 'source-over';
    return cv;
  };

  // Uniform grass tone: every tile comes from the same grass-dark texture (crops/flips vary the detail,
  // never the tile brightness); flowers and small stones are soft decals placed over it.
  const TILE_VARIANTS = 10;
  const isoGrassVariants: HTMLCanvasElement[] = [];
  const topGrassVariants: HTMLCanvasElement[] = [];
  for (let i = 0; i < TILE_VARIANTS; i++) {
    const img = images.grassDark;
    const srcW = 400;
    const sx = Math.floor(hash2(i * 13 + 1, i * 7 + 2) * (img.w - srcW));
    const sy = Math.floor(hash2(i * 5 + 3, i * 11 + 4) * (img.h - srcW));
    isoGrassVariants.push(scaleToCanvas(img.el, sx, sy, srcW, srcW, ISO_TILE_W, ISO_TILE_H, i % 2 === 1));
    topGrassVariants.push(scaleToCanvas(img.el, sx, sy, srcW, srcW, TOP_TILE, TOP_TILE, i % 2 === 1));
  }
  const mudBlobs: HTMLCanvasElement[] = [];
  for (let i = 0; i < 5; i++) mudBlobs.push(makeBlobCanvas(images.dirtMuddy.el, 192, 108, 100 + i * 31, 6));
  const flowerDecals: HTMLCanvasElement[] = [];
  for (let i = 0; i < 4; i++) flowerDecals.push(makeBlobCanvas(images.grassFlowers.el, 128, 68, 700 + i * 37, 3));
  const stoneDecals: HTMLCanvasElement[] = [];
  for (let i = 0; i < 3; i++) stoneDecals.push(makeBlobCanvas(images.grassStones.el, 112, 60, 900 + i * 41, 3));

  // ISO-3 path layer: pre-rendered in world pixels for both views (iso + top-down). Each layer is a textured
  // ribbon (dirt edge + gravel core) masked with a blurred stroke so edges feather into the grass.
  interface PathLayer {
    canvas: HTMLCanvasElement;
    x0: number;
    y0: number;
    pixels: number;
  }
  const strokeRoutes = (
    c: CanvasRenderingContext2D,
    pt: (gx: number, gy: number) => { x: number; y: number },
    ox: number,
    oy: number,
  ): void => {
    for (const route of PATH_ROUTES) {
      const pts = route.map(([gx, gy]) => {
        const w = pt(gx, gy);
        return { x: w.x - ox, y: w.y - oy };
      });
      if (pts.length < 2) continue;
      const first = pts[0]!;
      const last = pts[pts.length - 1]!;
      c.beginPath();
      c.moveTo(first.x, first.y);
      for (let i = 1; i < pts.length - 1; i++) {
        const a = pts[i]!;
        const b = pts[i + 1]!;
        c.quadraticCurveTo(a.x, a.y, (a.x + b.x) / 2, (a.y + b.y) / 2);
      }
      c.lineTo(last.x, last.y);
      c.stroke();
    }
  };
  const buildPathLayer = (m: Mode): PathLayer | null => {
    const iso = m === 'iso';
    const pt = iso ? gridToIso : gridToTop;
    const widthPx = iso ? PATH_WIDTH_ISO_PX : PATH_WIDTH_TOP_PX;
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const route of PATH_ROUTES) {
      for (const [gx, gy] of route) {
        const w = pt(gx, gy);
        minX = Math.min(minX, w.x);
        minY = Math.min(minY, w.y);
        maxX = Math.max(maxX, w.x);
        maxY = Math.max(maxY, w.y);
      }
    }
    const pad = widthPx + 36;
    const x0 = Math.floor(minX - pad);
    const y0 = Math.floor(minY - pad);
    const w = Math.ceil(maxX - minX + pad * 2);
    const h = Math.ceil(maxY - minY + pad * 2);
    const [cv, c] = makeCanvas(w, h);
    const [mask, mc] = makeCanvas(w, h);

    const textureFill = (
      img: Img,
      lineWidth: number,
      blur: number,
      alpha: number,
      scaleX: number,
      scaleY: number,
    ): void => {
      mc.setTransform(1, 0, 0, 1, 0, 0);
      mc.clearRect(0, 0, w, h);
      mc.save();
      mc.lineCap = 'round';
      mc.lineJoin = 'round';
      mc.lineWidth = lineWidth;
      mc.strokeStyle = '#ffffff';
      mc.globalAlpha = alpha;
      const canFilter = 'filter' in mc;
      if (canFilter) mc.filter = `blur(${blur}px)`;
      strokeRoutes(mc, pt, x0, y0);
      mc.restore();
      // Payload canvas: tile texture with a repeat pattern, then keep only the masked area.
      const [tex, tc] = makeCanvas(w, h);
      const pat = tc.createPattern(img.el, 'repeat');
      if (pat) {
        try {
          pat.setTransform(new DOMMatrix().scale(scaleX, scaleY));
        } catch {
          // Older engines: unscaled repeat still works.
        }
        tc.fillStyle = pat;
        tc.fillRect(0, 0, w, h);
      }
      tc.globalCompositeOperation = 'destination-in';
      tc.drawImage(mask, 0, 0);
      c.save();
      c.globalAlpha = alpha;
      c.drawImage(tex, 0, 0);
      c.restore();
    };

    if (iso) {
      // dirt shoulder, then a narrower gravel core on top
      textureFill(images.dirtRoad, widthPx * 1.06, 10, 0.62, 0.8, 0.48);
      textureFill(images.gravelPath, widthPx * 0.68, 7, 0.94, 0.9, 0.55);
    } else {
      textureFill(images.dirtRoad, widthPx * 1.06, 9, 0.62, 0.45, 0.45);
      textureFill(images.gravelPath, widthPx * 0.68, 6, 0.94, 0.5, 0.5);
    }
    // Count visible path pixels once for the debug/read-only state (verifies the layer is non-empty).
    let pixels = 0;
    try {
      const d = c.getImageData(0, 0, w, h).data;
      for (let i = 3; i < d.length; i += 4 * 37) if (d[i]! > 24) pixels++;
    } catch {
      pixels = 0;
    }
    return { canvas: cv, x0, y0, pixels };
  };
  const isoPathLayer = buildPathLayer('iso');
  const topPathLayer = buildPathLayer('top');

  // ISO-6 water layer: dark stream + pond in iso world pixels, soft feathered shore mask, shimmer drawn live.
  interface WaterLayer {
    canvas: HTMLCanvasElement;
    path: Path2D;
    x0: number;
    y0: number;
    w: number;
    h: number;
  }
  const buildWaterLayer = (): WaterLayer => {
    const left: Array<{ x: number; y: number }> = [];
    const right: Array<{ x: number; y: number }> = [];
    for (let gy = STREAM_GY0; gy <= STREAM_GY1 + 1e-6; gy += 0.06) {
      const c = streamCenter(gy);
      const hw = Math.max(0.001, streamHalf(gy));
      left.push(gridToIso(c - hw, gy));
      right.push(gridToIso(c + hw, gy));
    }
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const pt of [...left, ...right]) {
      minX = Math.min(minX, pt.x);
      minY = Math.min(minY, pt.y);
      maxX = Math.max(maxX, pt.x);
      maxY = Math.max(maxY, pt.y);
    }
    const pad = 48;
    const x0 = Math.floor(minX - pad);
    const y0 = Math.floor(minY - pad);
    const w = Math.ceil(maxX - minX + pad * 2);
    const h = Math.ceil(maxY - minY + pad * 2);
    const path = new Path2D();
    left.forEach((pt, i) => {
      const x = pt.x - x0;
      const y = pt.y - y0;
      if (i === 0) path.moveTo(x, y);
      else path.lineTo(x, y);
    });
    for (let i = right.length - 1; i >= 0; i--) {
      const pt = right[i]!;
      path.lineTo(pt.x - x0, pt.y - y0);
    }
    path.closePath();
    // Feathered alpha mask of the shore (blurred fill).
    const [maskCanvas, mc] = makeCanvas(w, h);
    mc.save();
    mc.filter = 'blur(10px)';
    mc.fillStyle = '#ffffff';
    mc.fill(path);
    mc.restore();
    // Dark water body with a shallow lighter rim.
    const [cv, c] = makeCanvas(w, h);
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#1b3a45');
    g.addColorStop(0.5, '#12303c');
    g.addColorStop(1, '#0b202a');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.save();
    c.filter = 'blur(7px)';
    c.strokeStyle = 'rgba(150,190,175,0.42)';
    c.lineWidth = 16;
    c.stroke(path);
    c.filter = 'blur(18px)';
    c.strokeStyle = 'rgba(12,34,44,0.7)';
    c.lineWidth = 26;
    c.stroke(path);
    c.restore();
    c.globalCompositeOperation = 'destination-in';
    c.drawImage(maskCanvas, 0, 0);
    return { canvas: cv, path, x0, y0, w, h };
  };
  const waterLayer = buildWaterLayer();
  interface DecalDef {
    gx: number;
    gy: number;
    kind: 'flower' | 'stone';
    variant: number;
  }
  const DECALS: DecalDef[] = [];
  for (let i = 0; i < 34; i++) {
    DECALS.push({
      gx: 0.5 + hash2(i * 7 + 1, i * 3 + 5) * (GRID - 1),
      gy: 0.5 + hash2(i * 11 + 2, i * 5 + 9) * (GRID - 1),
      kind: hash2(i * 13 + 4, i * 17 + 3) < 0.62 ? 'flower' : 'stone',
      variant: i,
    });
  }

  const propCache = new Map<string, HTMLCanvasElement>();
  for (const p of PROPS) {
    const key = `${p.kind}:${p.heightPx}`;
    if (propCache.has(key)) continue;
    const img = images[p.kind];
    const scale = p.heightPx / img.h;
    propCache.set(key, scaleToCanvas(img.el, 0, 0, img.w, img.h, img.w * scale, img.h * scale));
  }
  const heroFrameCache = new Map<string, HTMLCanvasElement>();
  const heroFrameCanvas = (moving: boolean, frame: number, row: number): HTMLCanvasElement => {
    const key = `${moving ? 'w' : 'i'}:${row}:${frame}`;
    let cv = heroFrameCache.get(key);
    if (!cv) {
      const sheet = moving ? images.lyraWalk.el : images.lyraIdle.el;
      cv = scaleToCanvas(
        sheet,
        frame * HERO_CELL,
        row * HERO_CELL,
        HERO_CELL,
        HERO_CELL,
        HERO_CELL * HERO_SCALE,
        HERO_CELL * HERO_SCALE,
      );
      heroFrameCache.set(key, cv);
    }
    return cv;
  };
  const heroTintCache = new Map<string, HTMLCanvasElement>();
  const heroTintCanvas = (moving: boolean, frame: number, row: number): HTMLCanvasElement => {
    const key = `${moving ? 'w' : 'i'}:${row}:${frame}`;
    let cv = heroTintCache.get(key);
    if (!cv) {
      const src = heroFrameCanvas(moving, frame, row);
      const [tc, tctx] = makeCanvas(src.width, src.height);
      tctx.drawImage(src, 0, 0);
      tctx.globalCompositeOperation = 'source-in';
      tctx.fillStyle = 'rgb(255,206,132)';
      tctx.fillRect(0, 0, tc.width, tc.height);
      heroTintCache.set(key, tc);
      cv = tc;
    }
    return cv;
  };
  const houndFrameCache = new Map<string, { canvas: HTMLCanvasElement; ax: number; ay: number }>();
  const houndFrameCanvas = (anim: 'walk' | 'stand', row: number, frame: number) => {
    const key = `${anim}:${row}:${frame}`;
    let entry = houndFrameCache.get(key);
    if (!entry) {
      const f =
        houndSheet.frames[`briar-hound/${anim}/${String(row).padStart(2, '0')}/${String(frame).padStart(2, '0')}`];
      if (!f) return null;
      entry = {
        canvas: scaleToCanvas(
          images.hound.el,
          f.frame.x,
          f.frame.y,
          f.frame.w,
          f.frame.h,
          f.frame.w * HOUND_SCALE,
          f.frame.h * HOUND_SCALE,
        ),
        ax: f.anchor?.x ?? 0.5,
        ay: f.anchor?.y ?? 0.85,
      };
      houndFrameCache.set(key, entry);
    }
    return entry;
  };
  const [shadowCanvas, shadowCtx] = makeCanvas(128, 64);
  {
    const g = shadowCtx.createRadialGradient(64, 32, 0, 64, 32, 62);
    g.addColorStop(0, 'rgba(0,0,0,1)');
    g.addColorStop(0.6, 'rgba(0,0,0,0.72)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    shadowCtx.save();
    shadowCtx.translate(64, 32);
    shadowCtx.scale(1, 0.5);
    shadowCtx.translate(-64, -32);
    shadowCtx.fillStyle = g;
    shadowCtx.beginPath();
    shadowCtx.arc(64, 32, 62, 0, Math.PI * 2);
    shadowCtx.fill();
    shadowCtx.restore();
  }

  let mode: Mode = 'iso';
  const hero: Actor = { gx: 7.2, gy: 7.2, sector: 0, moving: false, walkPhase: 0 };
  const hounds: Hound[] = [
    { gx: 7.5, gy: 8.3, sector: 12, moving: false, walkPhase: 0, a: [7.5, 8.3], b: [8.2, 7.6], t: 0, dir: 1, rest: 0 },
    { gx: 6.2, gy: 7.6, sector: 4, moving: false, walkPhase: 0, a: [6.2, 7.6], b: [6.9, 6.9], t: 0, dir: 1, rest: 0 },
  ];

  let viewW = 1280;
  let viewH = 720;
  let dpr = 1;
  let vignetteCanvas: HTMLCanvasElement | null = null;
  const ridgeLayers: Array<{ cv: HTMLCanvasElement; px: number; py: number; yOff: number }> = [];
  let camX = 0;
  let camY = 0;
  let clickTarget: { gx: number; gy: number } | null = null;
  const keysDown = new Set<string>();

  const project = (gx: number, gy: number, m: Mode) => (m === 'iso' ? gridToIso(gx, gy) : gridToTop(gx, gy));
  const unproject = (x: number, y: number, m: Mode) => (m === 'iso' ? isoToGrid(x, y) : topToGrid(x, y));
  const focusPoint = (m: Mode) => {
    const w = project(hero.gx, hero.gy, m);
    return { x: w.x, y: w.y - (m === 'iso' ? 10 : 6) };
  };

  // Vignette (E5): multiply map — bright soft circle (radius 2.5 hero heights) around the hero, dark edges.
  // ISO-7 mountains/hills: layered distant ridges with mist and parallax (painted gradients + smooth noise
  // ridgelines + facet shading, never flat triangles). Rebuilt on resize; drawn behind the map ground.
  const smoothNoise = (x: number, seed: number): number => {
    const i = Math.floor(x);
    const f = x - i;
    const u = f * f * (3 - 2 * f);
    const a = hash2(i + seed * 131, seed * 17 + 3);
    const b = hash2(i + 1 + seed * 131, seed * 17 + 3);
    return a * (1 - u) + b * u;
  };
  const buildBackdrop = (): void => {
    ridgeLayers.length = 0;
    const tw = viewW + 800;
    const th = viewH;
    const defs = [
      {
        seed: 11,
        base: 0.105,
        amp: 96,
        f1: 210,
        f2: 92,
        f3: 39,
        top: '#a9bcca',
        body: '#6f8394',
        px: 0.014,
        py: 0.006,
        mist: 0.3,
        shade: 0.14,
      },
      {
        seed: 23,
        base: 0.135,
        amp: 80,
        f1: 180,
        f2: 78,
        f3: 33,
        top: '#8ea2b1',
        body: '#5a6e7e',
        px: 0.026,
        py: 0.01,
        mist: 0.28,
        shade: 0.16,
      },
      {
        seed: 37,
        base: 0.165,
        amp: 66,
        f1: 150,
        f2: 64,
        f3: 29,
        top: '#72868f',
        body: '#42555e',
        px: 0.044,
        py: 0.016,
        mist: 0.24,
        shade: 0.18,
      },
      {
        seed: 51,
        base: 0.2,
        amp: 50,
        f1: 120,
        f2: 52,
        f3: 25,
        top: '#55695f',
        body: '#2b3d37',
        px: 0.07,
        py: 0.024,
        mist: 0.2,
        shade: 0.2,
      },
    ];
    for (const d of defs) {
      const [cv, c] = makeCanvas(tw, th);
      const hy = th * d.base;
      const ridgeY = (x: number): number => {
        const n =
          0.55 * smoothNoise(x / d.f1 + 13, d.seed) +
          0.3 * smoothNoise(x / d.f2 + 7, d.seed + 5) +
          0.15 * smoothNoise(x / d.f3 + 3, d.seed + 9);
        return hy - d.amp * (0.35 + 0.65 * n);
      };
      // Body: ridge line down to the bottom of the layer, vertical atmospheric gradient.
      c.beginPath();
      c.moveTo(0, th);
      for (let x = 0; x <= tw; x += 4) c.lineTo(x, ridgeY(x));
      c.lineTo(tw, th);
      c.closePath();
      const g = c.createLinearGradient(0, hy - d.amp, 0, hy + 120);
      g.addColorStop(0, d.top);
      g.addColorStop(0.35, d.body);
      g.addColorStop(1, d.body);
      c.fillStyle = g;
      c.fill();
      // Curved facet shading bands inside the ridge (rock faces / gullies), clipped to the silhouette.
      c.save();
      c.clip();
      for (let k = 0; k < 26; k++) {
        const sx0 = hash2(k * 7 + d.seed, k * 13 + 5) * tw;
        const w0 = 16 + hash2(k * 3 + d.seed, k * 11 + 1) * 46;
        const dip = 26 + hash2(k * 5 + d.seed, k * 17 + 9) * 70;
        c.beginPath();
        c.moveTo(sx0, ridgeY(sx0) + 2);
        c.quadraticCurveTo(sx0 + w0 * 0.45, ridgeY(sx0) + dip * 0.35, sx0 + w0, ridgeY(sx0) + dip);
        c.lineTo(sx0 + w0 * 1.25, ridgeY(sx0) + dip);
        c.quadraticCurveTo(sx0 + w0 * 0.55, ridgeY(sx0) + dip * 0.3, sx0 + 6, ridgeY(sx0));
        c.closePath();
        c.fillStyle =
          hash2(k + d.seed, k * 3 + 2) > 0.5 ? `rgba(210,225,235,${d.shade * 0.55})` : `rgba(8,14,18,${d.shade})`;
        c.fill();
      }
      // Rim light along the ridge top.
      c.beginPath();
      for (let x = 0; x <= tw; x += 4) {
        const y = ridgeY(x);
        if (x === 0) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
      c.strokeStyle = 'rgba(214,228,236,0.34)';
      c.lineWidth = 2;
      c.stroke();
      c.restore();
      // Valley mist pooled under the ridge line.
      const mist = c.createLinearGradient(0, hy - d.amp * 0.4, 0, hy + d.amp * 1.25);
      mist.addColorStop(0, 'rgba(186,204,210,0)');
      mist.addColorStop(0.45, `rgba(186,204,210,${d.mist})`);
      mist.addColorStop(1, 'rgba(160,182,190,0)');
      c.fillStyle = mist;
      c.fillRect(0, hy - d.amp, tw, d.amp * 2.6);
      // Fade the lower body of the layer to transparent so the ridges melt into valley haze / the map.
      const fade = c.createLinearGradient(0, th * 0.1, 0, th * 0.34);
      fade.addColorStop(0, 'rgba(0,0,0,0)');
      fade.addColorStop(1, 'rgba(0,0,0,1)');
      c.globalCompositeOperation = 'destination-out';
      c.fillStyle = fade;
      c.fillRect(0, th * 0.1, tw, th * 0.9);
      c.globalCompositeOperation = 'source-over';
      ridgeLayers.push({ cv, px: d.px, py: d.py, yOff: 0 });
    }
  };

  const buildVignette = (): void => {
    const [cv, c] = makeCanvas(viewW, viewH);
    const cx = viewW / 2;
    const cy = viewH / 2 + 8;
    const rmax = Math.hypot(Math.max(cx, viewW - cx), Math.max(cy, viewH - cy));
    const edge = Math.min(1, HERO_LIGHT_RADIUS_PX / rmax);
    const g = c.createRadialGradient(cx, cy, 0, cx, cy, rmax);
    g.addColorStop(0, 'rgb(255,250,240)');
    g.addColorStop(edge * 0.55, 'rgb(255,247,234)');
    g.addColorStop(edge, 'rgb(214,208,202)');
    g.addColorStop(Math.min(1, edge + 0.16), 'rgb(150,150,158)');
    g.addColorStop(Math.min(1, edge + 0.36), 'rgb(88,92,108)');
    g.addColorStop(1, 'rgb(46,50,66)');
    c.fillStyle = g;
    c.fillRect(0, 0, viewW, viewH);
    vignetteCanvas = cv;
  };

  const resize = (): void => {
    const rect = canvas.getBoundingClientRect();
    viewW = Math.max(320, rect.width);
    viewH = Math.max(240, rect.height);
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);
    buildBackdrop();
    buildVignette();
  };
  resize();
  window.addEventListener('resize', resize);
  const focus0 = focusPoint(mode);
  camX = focus0.x;
  camY = focus0.y;

  const setMode = (m: Mode): void => {
    mode = m;
    clickTarget = null;
    const f = focusPoint(mode);
    camX = f.x;
    camY = f.y;
    if (toggleBtn)
      toggleBtn.textContent = mode === 'iso' ? 'View: Isometric (2:1 diamonds)' : 'View: Top-down (comparison)';
    document.body.dataset.isoView = mode;
  };

  const applyHeroStep = (dgx: number, dgy: number): boolean => {
    const walkable = (nx: number, ny: number): boolean => {
      if (nx < 0.45 || ny < 0.45 || nx > GRID - 0.45 || ny > GRID - 0.45) return false;
      if (waterAt(nx, ny) && !onBridge(nx, ny)) return false;
      for (const o of OBSTACLES) if (Math.hypot(nx - o.gx, ny - o.gy) < o.r + HERO_RADIUS) return false;
      return true;
    };
    if (walkable(hero.gx + dgx, hero.gy + dgy)) {
      hero.gx += dgx;
      hero.gy += dgy;
      return true;
    }
    if (walkable(hero.gx + dgx, hero.gy)) {
      hero.gx += dgx;
      return true;
    }
    if (walkable(hero.gx, hero.gy + dgy)) {
      hero.gy += dgy;
      return true;
    }
    return false;
  };

  const screenDist = (dgx: number, dgy: number, m: Mode): number =>
    m === 'iso'
      ? Math.hypot((dgx - dgy) * ISO_HALF_W, (dgx + dgy) * ISO_HALF_H)
      : Math.hypot(dgx * TOP_TILE, dgy * TOP_TILE);

  const update = (dt: number): void => {
    // --- Lyra: real keys (WASD/arrows) and click-to-walk, both mapped through the active projection.
    const up = keysDown.has('KeyW') || keysDown.has('ArrowUp');
    const down = keysDown.has('KeyS') || keysDown.has('ArrowDown');
    const left = keysDown.has('KeyA') || keysDown.has('ArrowLeft');
    const right = keysDown.has('KeyD') || keysDown.has('ArrowRight');
    let ivx = (right ? 1 : 0) - (left ? 1 : 0);
    let ivy = (down ? 1 : 0) - (up ? 1 : 0);
    const hadKeys = ivx !== 0 || ivy !== 0;
    if (hadKeys) clickTarget = null;
    if (!hadKeys && clickTarget) {
      const wHero = project(hero.gx, hero.gy, mode);
      const wTgt = project(clickTarget.gx, clickTarget.gy, mode);
      const dx = wTgt.x - wHero.x;
      const dy = wTgt.y - wHero.y;
      const d = Math.hypot(dx, dy);
      if (d < 5) clickTarget = null;
      else {
        ivx = dx / d;
        ivy = dy / d;
      }
    }
    const len = Math.hypot(ivx, ivy);
    hero.moving = len > 0;
    if (len > 0) {
      const vx = (ivx / len) * SPEED;
      const vy = (ivy / len) * SPEED;
      const gd = mode === 'iso' ? screenVelToGrid(vx, vy) : { dx: vx / TOP_TILE, dy: vy / TOP_TILE };
      const dgx = gd.dx * dt;
      const dgy = gd.dy * dt;
      const moved = applyHeroStep(dgx, dgy);
      if (moved) {
        hero.walkPhase += screenDist(dgx, dgy, mode) / 18;
        hero.sector = sectorForScreenVector(vx, vy);
      } else {
        hero.moving = false;
      }
    }

    // --- Hounds patrol along iso axes (a <-> b) using the same direction mapping.
    for (const h of hounds) {
      if (h.rest > 0) {
        h.rest -= dt;
        h.moving = false;
        continue;
      }
      const a = project(h.a[0], h.a[1], mode);
      const b = project(h.b[0], h.b[1], mode);
      const lenGrid = Math.hypot(h.b[0] - h.a[0], h.b[1] - h.a[1]);
      const span = 1.8; // seconds for a full a->b pass
      h.t += (dt / span) * h.dir * (1 / Math.max(0.001, lenGrid));
      if (h.t >= 1) {
        h.t = 1;
        h.dir = -1;
        h.rest = 1.1;
      } else if (h.t <= 0) {
        h.t = 0;
        h.dir = 1;
        h.rest = 1.1;
      }
      const ngx = h.a[0] + (h.b[0] - h.a[0]) * h.t;
      const ngy = h.a[1] + (h.b[1] - h.a[1]) * h.t;
      const distPx = screenDist(ngx - h.gx, ngy - h.gy, mode);
      h.gx = ngx;
      h.gy = ngy;
      h.moving = h.rest <= 0;
      if (h.moving) {
        h.walkPhase += distPx / 10;
        h.sector = sectorForScreenVector((b.x - a.x) * h.dir, (b.y - a.y) * h.dir);
      }
    }

    const focus = focusPoint(mode);
    const k = Math.min(1, dt * 9);
    camX += (focus.x - camX) * k;
    camY += (focus.y - camY) * k;
  };

  const drawShadow = (sx: number, sy: number, rx: number, ry: number, alpha: number): void => {
    ctx.globalAlpha = alpha;
    ctx.drawImage(shadowCanvas, sx - rx, sy - ry, rx * 2, ry * 2);
    ctx.globalAlpha = 1;
  };

  const drawDecals = (): void => {
    const iso = mode === 'iso';
    for (let i = 0; i < DECALS.length; i++) {
      const d = DECALS[i]!;
      const w = project(d.gx, d.gy, mode);
      const sx = w.x - camX + viewW / 2;
      const sy = w.y - camY + viewH / 2;
      if (sx < -160 || sx > viewW + 160 || sy < -100 || sy > viewH + 100) continue;
      const list = d.kind === 'flower' ? flowerDecals : stoneDecals;
      const cv = list[Math.floor(hash2(d.variant + 11, d.variant + 29) * list.length) % list.length]!;
      const dw = iso ? 128 : 120;
      const dh = iso ? 66 : 70;
      ctx.globalAlpha = 0.82;
      ctx.drawImage(cv, sx - dw / 2, sy - dh / 2, dw, dh);
      ctx.globalAlpha = 1;
    }
  };

  const drawIsoGround = (): void => {
    for (let gy = 0; gy < GRID; gy++) {
      for (let gx = 0; gx < GRID; gx++) {
        const w = gridToIso(gx, gy);
        const sx = w.x - camX + viewW / 2;
        const sy = w.y - camY + viewH / 2;
        if (sx < -ISO_HALF_W - 4 || sx > viewW + ISO_HALF_W + 4 || sy < -ISO_HALF_H - 4 || sy > viewH + ISO_HALF_H + 4)
          continue;
        const variant = isoGrassVariants[Math.floor(hash2(gx + 29, gy + 47) * TILE_VARIANTS) % TILE_VARIANTS]!;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(sx, sy - ISO_HALF_H - 1);
        ctx.lineTo(sx + ISO_HALF_W + 1, sy);
        ctx.lineTo(sx, sy + ISO_HALF_H + 1);
        ctx.lineTo(sx - ISO_HALF_W - 1, sy);
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(variant, sx - ISO_HALF_W - 1, sy - ISO_HALF_H - 1);
        ctx.restore();
      }
    }
    if (isoPathLayer) {
      ctx.drawImage(isoPathLayer.canvas, isoPathLayer.x0 - camX + viewW / 2, isoPathLayer.y0 - camY + viewH / 2);
    }
    drawDecals();
    // Small mud patches: soft irregular textured blobs (no hard oval edge).
    for (const spot of MUD_SPOTS) {
      const w = gridToIso(spot.gx, spot.gy);
      const sx = w.x - camX + viewW / 2;
      const sy = w.y - camY + viewH / 2;
      const rx = spot.r * Math.SQRT2 * ISO_HALF_W;
      const bw = rx * 2.6;
      const bh = rx * 2.6 * (108 / 192);
      if (sx < -bw || sx > viewW + bw || sy < -bh || sy > viewH + bh) continue;
      const cv = mudBlobs[Math.floor(hash2(spot.gx * 10, spot.gy * 10) * mudBlobs.length) % mudBlobs.length]!;
      ctx.globalAlpha = 0.9;
      ctx.drawImage(cv, sx - bw / 2, sy - bh / 2, bw, bh);
      ctx.globalAlpha = 1;
    }
    // ISO-6: water over the ground (soft shore mask), dark teal body + live shimmer clipped to the shore.
    {
      const lx = waterLayer.x0 - camX + viewW / 2;
      const ly = waterLayer.y0 - camY + viewH / 2;
      ctx.drawImage(waterLayer.canvas, lx, ly);
      const t = performance.now() / 1000;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.clip(waterLayer.path);
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 8; i++) {
        const sp = 24 + (i % 3) * 10;
        const xx = ((t * sp + i * 197) % (waterLayer.w + 180)) - 90;
        const yy = waterLayer.h * (0.1 + 0.8 * ((i * 0.37 + 0.11) % 1));
        const len = 44 + (i % 4) * 20;
        const grd = ctx.createLinearGradient(xx - len, yy, xx + len, yy);
        grd.addColorStop(0, 'rgba(170,215,220,0)');
        grd.addColorStop(0.5, `rgba(190,230,235,${(0.09 + 0.05 * Math.sin(t * 1.7 + i)).toFixed(3)})`);
        grd.addColorStop(1, 'rgba(170,215,220,0)');
        ctx.strokeStyle = grd;
        ctx.lineWidth = 2 + (i % 2);
        ctx.beginPath();
        ctx.moveTo(xx - len, yy);
        ctx.quadraticCurveTo(xx, yy - 6 - (i % 3) * 3, xx + len, yy);
        ctx.stroke();
      }
      ctx.fillStyle = `rgba(150,200,210,${(0.05 + 0.03 * Math.sin(t * 1.1)).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(
        waterLayer.w * 0.52,
        waterLayer.h * 0.68,
        waterLayer.w * 0.28,
        waterLayer.h * 0.07,
        -0.35,
        0,
        Math.PI * 2,
      );
      ctx.fill();
      ctx.restore();
    }
  };

  const drawTopGround = (): void => {
    for (let gy = 0; gy < GRID; gy++) {
      for (let gx = 0; gx < GRID; gx++) {
        const sx = gx * TOP_TILE - camX + viewW / 2;
        const sy = gy * TOP_TILE - camY + viewH / 2;
        if (sx < -TOP_TILE || sx > viewW + TOP_TILE || sy < -TOP_TILE || sy > viewH + TOP_TILE) continue;
        const variant = topGrassVariants[Math.floor(hash2(gx + 29, gy + 47) * TILE_VARIANTS) % TILE_VARIANTS]!;
        ctx.drawImage(variant, sx - 1, sy - 1);
      }
    }
    if (topPathLayer) {
      ctx.drawImage(topPathLayer.canvas, topPathLayer.x0 - camX + viewW / 2, topPathLayer.y0 - camY + viewH / 2);
    }
    drawDecals();
    for (const spot of MUD_SPOTS) {
      const sx = spot.gx * TOP_TILE - camX + viewW / 2;
      const sy = spot.gy * TOP_TILE - camY + viewH / 2;
      const r = spot.r * TOP_TILE * 1.6;
      const bw = r * 2.6;
      const bh = bw * (108 / 192);
      if (sx < -bw || sx > viewW + bw || sy < -bh || sy > viewH + bh) continue;
      const cv = mudBlobs[Math.floor(hash2(spot.gx * 10, spot.gy * 10) * mudBlobs.length) % mudBlobs.length]!;
      ctx.globalAlpha = 0.9;
      ctx.drawImage(cv, sx - bw / 2, sy - bh / 2, bw, bh);
      ctx.globalAlpha = 1;
    }
  };

  const render = (): void => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#0c100b';
    ctx.fillRect(0, 0, viewW, viewH);
    if (mode === 'iso') drawIsoGround();
    else drawTopGround();

    // Painter's order: depth = gx + gy on the iso floor (top-down: gy = screen row); larger draws later.
    const items: DrawItem[] = [];
    let order = 0;
    for (const p of PROPS) {
      const w = project(p.gx, p.gy, mode);
      items.push({
        depth: mode === 'iso' ? isoDepth(p.gx, p.gy) : p.gy,
        order: order++,
        type: 'prop',
        sx: w.x - camX + viewW / 2,
        sy: w.y - camY + viewH / 2,
        prop: p,
      });
    }
    {
      const w = project(hero.gx, hero.gy, mode);
      items.push({
        depth: mode === 'iso' ? isoDepth(hero.gx, hero.gy) : hero.gy,
        order: order++,
        type: 'hero',
        sx: w.x - camX + viewW / 2,
        sy: w.y - camY + viewH / 2,
      });
    }
    for (const h of hounds) {
      const w = project(h.gx, h.gy, mode);
      items.push({
        depth: mode === 'iso' ? isoDepth(h.gx, h.gy) : h.gy,
        order: order++,
        type: 'hound',
        sx: w.x - camX + viewW / 2,
        sy: w.y - camY + viewH / 2,
        hound: h,
      });
    }

    // Ground shadows first (flat floor): soft ellipses under props and every character.
    for (const it of items) {
      if (it.type === 'prop' && it.prop) {
        const p = it.prop;
        if (p.kind === 'fence') drawShadow(it.sx + 4, it.sy - 3, p.shadowRx, p.shadowRy, 0.34);
        else drawShadow(it.sx, it.sy - 4, p.shadowRx, p.shadowRy, 0.42);
      } else if (it.type === 'hero') {
        drawShadow(it.sx, it.sy + 1, H * 0.24, H * 0.11, 0.46);
      } else {
        drawShadow(it.sx, it.sy + 1, H * 0.27, H * 0.12, 0.42);
      }
    }

    items.sort((a, b) => a.depth - b.depth || a.order - b.order);

    for (const it of items) {
      if (it.type === 'prop' && it.prop) {
        const p = it.prop;
        const cv = propCache.get(`${p.kind}:${p.heightPx}`)!;
        ctx.save();
        ctx.translate(it.sx, it.sy);
        if (mode === 'iso' && p.rot !== 0) ctx.rotate(p.rot);
        ctx.drawImage(cv, -cv.width / 2, -cv.height);
        ctx.restore();
      } else if (it.type === 'hero') {
        const frameIdx = hero.moving ? Math.floor(hero.walkPhase) % lyraWalk.frames : 0 % lyraIdle.frames;
        const row = ((hero.sector % 16) + 16) % 16;
        const cv = heroFrameCanvas(hero.moving, frameIdx, row);
        const hx = it.sx - (HERO_CELL / 2) * HERO_SCALE;
        const hy = it.sy - HERO_BASELINE * HERO_SCALE;
        // Rim light (E5): warm silhouette behind the sprite, without touching the model.
        const tint = heroTintCanvas(hero.moving, frameIdx, row);
        ctx.save();
        ctx.globalAlpha = 0.62;
        ctx.drawImage(tint, hx - 1.5, hy - 3.5, tint.width, tint.height);
        ctx.drawImage(tint, hx + 1.5, hy - 2.5, tint.width, tint.height);
        ctx.restore();
        ctx.drawImage(cv, hx, hy, cv.width, cv.height);
      } else if (it.hound) {
        const h = it.hound;
        const row = ((h.sector % 16) + 16) % 16;
        const anim = h.moving ? 'walk' : 'stand';
        const frames = h.moving ? 8 : 4;
        const fi = h.moving ? Math.floor(h.walkPhase) % frames : Math.floor(h.walkPhase * 0.5) % frames;
        const entry = houndFrameCanvas(anim, row, fi);
        if (entry) {
          const cv = entry.canvas;
          ctx.drawImage(cv, it.sx - entry.ax * cv.width, it.sy - entry.ay * cv.height);
        }
      }
    }

    // Lighting E5: vignette (multiply) with a soft bright circle around the hero, then warm pulsing pools.
    if (vignetteCanvas) {
      ctx.globalCompositeOperation = 'multiply';
      ctx.drawImage(vignetteCanvas, 0, 0, viewW, viewH);
      ctx.globalCompositeOperation = 'source-over';
    }
    const tSec = performance.now() / 1000;
    ctx.globalCompositeOperation = 'lighter';
    for (const L of LIGHTS) {
      const w = project(L.gx, L.gy, mode);
      const lx = w.x - camX + viewW / 2 + L.xOffPx;
      const ly = w.y - camY + viewH / 2 + L.yOffPx;
      const pulse = 1 + L.pulse * Math.sin(tSec * L.speed + L.phase);
      const rad = L.radiusPx * (0.97 + 0.03 * Math.sin(tSec * L.speed * 0.7 + L.phase));
      if (lx < -rad || lx > viewW + rad || ly < -rad || ly > viewH + rad) continue;
      const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, rad);
      g.addColorStop(0, `rgba(255,206,138,${(L.intensity * pulse).toFixed(3)})`);
      g.addColorStop(0.35, `rgba(255,176,96,${(L.intensity * pulse * 0.5).toFixed(3)})`);
      g.addColorStop(1, 'rgba(255,150,70,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(lx, ly, rad, 0, Math.PI * 2);
      ctx.fill();
      const core = ctx.createRadialGradient(lx, ly - 16, 0, lx, ly - 16, 26 * pulse);
      core.addColorStop(0, 'rgba(255,226,170,0.85)');
      core.addColorStop(1, 'rgba(255,180,90,0)');
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(lx, ly - 16, 26 * pulse, 0, Math.PI * 2);
      ctx.fill();
    }
    // ISO-8: quest points at the end of the path branches - pulsing golden ground ring + soft spirit beam.
    for (let i = 0; i < QUEST_POINTS.length; i++) {
      const qp = QUEST_POINTS[i]!;
      const w = project(qp.gx, qp.gy, mode);
      const qx = w.x - camX + viewW / 2;
      const qy = w.y - camY + viewH / 2;
      if (qx < -80 || qx > viewW + 80 || qy < -120 || qy > viewH + 80) continue;
      const pulse = 0.72 + 0.28 * Math.sin(tSec * 2.3 + i * 1.9);
      const ring = ctx.createRadialGradient(qx, qy, 0, qx, qy, 52);
      ring.addColorStop(0, `rgba(255,214,130,${(0.2 * pulse).toFixed(3)})`);
      ring.addColorStop(0.7, `rgba(255,196,96,${(0.12 * pulse).toFixed(3)})`);
      ring.addColorStop(1, 'rgba(255,180,70,0)');
      ctx.save();
      ctx.translate(qx, qy);
      ctx.scale(1, mode === 'iso' ? 0.5 : 0.62);
      ctx.fillStyle = ring;
      ctx.beginPath();
      ctx.arc(0, 0, 52, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(255,224,150,${(0.75 * pulse).toFixed(3)})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 34 + 4 * Math.sin(tSec * 2.3 + i * 1.9), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      const beam = ctx.createLinearGradient(0, qy - 96, 0, qy);
      beam.addColorStop(0, 'rgba(255,214,140,0)');
      beam.addColorStop(0.55, `rgba(255,206,120,${(0.22 * pulse).toFixed(3)})`);
      beam.addColorStop(1, `rgba(255,190,96,${(0.42 * pulse).toFixed(3)})`);
      ctx.fillStyle = beam;
      ctx.fillRect(qx - 5, qy - 96, 10, 96);
    }
    ctx.globalCompositeOperation = 'source-over';
    // ISO-7: layered distant ridges (atmospheric gradients, smooth-noise skyline, curved facet shading,
    // pooled valley mist) with parallax and slow drifting mist bands, drawn as the far backdrop band.
    if (mode === 'iso') {
      const tPar = performance.now() / 1000;
      for (let i = 0; i < ridgeLayers.length; i++) {
        const L = ridgeLayers[i]!;
        const ox = -400 - camX * L.px + Math.sin(tPar * 0.05 + i) * 3;
        const oy = -camY * L.py;
        ctx.drawImage(L.cv, ox, oy);
      }
      for (let i = 0; i < 3; i++) {
        const my = viewH * (0.07 + i * 0.045);
        const drift = Math.sin(tPar * 0.07 + i * 1.7) * 46;
        const mg = ctx.createLinearGradient(0, my - 22, 0, my + 46);
        mg.addColorStop(0, 'rgba(190,206,212,0)');
        mg.addColorStop(0.5, `rgba(190,206,212,${(0.12 + 0.04 * Math.sin(tPar * 0.4 + i)).toFixed(3)})`);
        mg.addColorStop(1, 'rgba(190,206,212,0)');
        ctx.fillStyle = mg;
        ctx.fillRect(drift - 80, my - 22, viewW + 160, 68);
      }
    }
  };

  const updateHud = (): void => {
    if (!infoEl) return;
    const sector = ((hero.sector % 16) + 16) % 16;
    const name = DIR16_ORDER[sector] ?? 'S';
    const viewName = mode === 'iso' ? 'Isometric (2:1)' : 'Top-down';
    const text = `${viewName} · hero ${H.toFixed(0)} px · tile ${ISO_TILE_W}x${ISO_TILE_H} px, edge ${ISO_TILE_EDGE.toFixed(0)} px = ${TILE_EDGE_IN_HERO_HEIGHTS.toFixed(2)}x hero · tree ${(scalePx(3.5)).toFixed(0)} px (3.5x) · fence ${scalePx(SCALE_STANDARD.fence).toFixed(0)} px (0.6x) · rock ${scalePx(SCALE_STANDARD.rockMax).toFixed(0)} px (0.5x) · light ${HERO_LIGHT_RADIUS_H}H (${HERO_LIGHT_RADIUS_PX.toFixed(0)} px) + ${LIGHTS.length} warm lights · path ${PATH_ROUTES.length} routes, 3 forks, ${SIGN_POSTS.length} signs, ${QUEST_POINTS.length} quest points (${PATH_WIDTH_GRID} grid, ~${(PATH_WIDTH_ISO_PX / H).toFixed(1)}H) · village: inn 2.4H, store 2H, chapel 2.6H, stable 1.8H, tower 3H, house 2H, forge 2.3H + ${PROPS.filter((p) => p.kind === 'lanternPost').length} lanterns · water stream+pond (soft shore, shimmer) + bridge + ${REED_GYS.length} reeds · ${ridgeLayers.length} parallax ridges + mist · hero grid (${hero.gx.toFixed(2)}, ${hero.gy.toFixed(2)}) · facing ${sector}/16 ${name}`;
    if (infoEl.textContent !== text) infoEl.textContent = text;
  };

  // --- Input (real keys / pointer only).
  const isTypingTarget = (t: EventTarget | null): boolean =>
    t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement || t instanceof HTMLSelectElement;
  window.addEventListener('keydown', (e) => {
    if (isTypingTarget(e.target)) return;
    if (e.code === 'KeyI' && !e.repeat) {
      setMode(mode === 'iso' ? 'top' : 'iso');
      return;
    }
    if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
      keysDown.add(e.code);
      e.preventDefault();
    }
  });
  window.addEventListener('keyup', (e) => {
    keysDown.delete(e.code);
  });
  window.addEventListener('blur', () => keysDown.clear());

  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const wx = x - viewW / 2 + camX;
    const wy = y - viewH / 2 + camY;
    const g = unproject(wx, wy, mode);
    clickTarget = { gx: clamp(g.gx, 0.45, GRID - 0.45), gy: clamp(g.gy, 0.45, GRID - 0.45) };
  });

  toggleBtn?.addEventListener('click', () => setMode(mode === 'iso' ? 'top' : 'iso'));
  setMode('iso');

  // Debug/read-only hook for the Playwright smoke script (no state mutation helpers).
  const state = () => {
    const sector = ((hero.sector % 16) + 16) % 16;
    const hw = project(hero.gx, hero.gy, mode);
    return {
      mode,
      hero: { gx: hero.gx, gy: hero.gy, sector, sectorName: DIR16_ORDER[sector], moving: hero.moving },
      heroScreen: [hw.x - camX + viewW / 2, hw.y - camY + viewH / 2],
      hounds: hounds.map((h) => ({ gx: h.gx, gy: h.gy, sector: h.sector })),
      scale: {
        tileW: ISO_TILE_W,
        tileH: ISO_TILE_H,
        edgePx: ISO_TILE_EDGE,
        heroFigurePx: HERO_FIGURE_PX,
        edgeInHeroHeights: TILE_EDGE_IN_HERO_HEIGHTS,
        heroScale: HERO_SCALE,
        treePx: scalePx(3.5),
        fencePx: scalePx(SCALE_STANDARD.fence),
        rockPx: scalePx(SCALE_STANDARD.rockMax),
        standard: SCALE_STANDARD,
      },
      depth: {
        hero: isoDepth(hero.gx, hero.gy),
        oak: isoDepth(7.325, 8.5125),
        fenceSegments: FENCE_GYS.map((gy) => isoDepth(FENCE_GX, gy)),
      },
      props: PROPS.length,
      mudSpots: MUD_SPOTS.length,
      buildings: {
        house: {
          kind: 'house',
          gx: 9.35,
          gy: 7.65,
          heightH: SCALE_STANDARD.house,
          heightPx: scalePx(SCALE_STANDARD.house),
          widthPx: Math.round((scalePx(SCALE_STANDARD.house) * 410) / 320),
          doorH: scalePx(SCALE_STANDARD.door),
          windowsLit: 2,
        },
        forge: {
          kind: 'forgeHall',
          gx: 10.15,
          gy: 6.95,
          heightH: 2.3,
          heightPx: scalePx(2.3),
          widthPx: Math.round((scalePx(2.3) * 414) / 435),
          hearthLit: true,
        },
        depthHouse: isoDepth(9.35, 7.65),
        depthForge: isoDepth(10.15, 6.95),
        village: {
          inn: { gx: 4.7, gy: 7.9, heightH: 2.4, heightPx: scalePx(2.4), depth: isoDepth(4.7, 7.9) },
          store: { gx: 3.9, gy: 7.0, heightH: 2.0, heightPx: scalePx(2.0), depth: isoDepth(3.9, 7.0) },
          chapel: { gx: 6.35, gy: 5.7, heightH: 2.6, heightPx: scalePx(2.6), depth: isoDepth(6.35, 5.7) },
          stable: { gx: 3.6, gy: 9.1, heightH: 1.8, heightPx: scalePx(1.8), depth: isoDepth(3.6, 9.1) },
          tower: {
            gx: 2.4,
            gy: 7.9,
            heightH: SCALE_STANDARD.tower,
            heightPx: scalePx(SCALE_STANDARD.tower),
            depth: isoDepth(2.4, 7.9),
          },
          lanternPosts: PROPS.filter((p) => p.kind === 'lanternPost').length,
          buildings: PROPS.filter((p) =>
            ['house', 'forgeHall', 'inn', 'store', 'chapel', 'stable', 'tower'].includes(p.kind),
          ).length,
          warmLights: LIGHTS.length,
          ySorted: true,
        },
      },
      backdrop: {
        ridges: ridgeLayers.length,
        parallax: ridgeLayers.map((l) => l.px),
        mistBands: 3,
        smoothNoise: true,
      },
      water: {
        stream: true,
        pond: true,
        softShoreBlurPx: 10,
        shimmer: true,
        flowSpeedPxPerSec: 34,
        reeds: REED_GYS.length,
        bridge: { gx: BRIDGE_GX, gy: BRIDGE_GY },
        layer: Boolean(waterLayer.canvas),
      },
      path: {
        routes: PATH_ROUTES.length,
        points: PATH_ROUTES.reduce((n, r) => n + r.length, 0),
        widthGrid: PATH_WIDTH_GRID,
        widthPx: PATH_WIDTH_ISO_PX,
        widthH: PATH_WIDTH_ISO_PX / H,
        layerIso: Boolean(isoPathLayer),
        layerTop: Boolean(topPathLayer),
        pixelsIso: isoPathLayer?.pixels ?? 0,
        pixelsTop: topPathLayer?.pixels ?? 0,
        texture: 'gravel-path + dirt-road',
        forks: 3,
        signs: SIGN_POSTS.length,
        signPosts: SIGN_POSTS.map((s) => ({ gx: s.gx, gy: s.gy })),
        questPoints: QUEST_POINTS.map((q) => ({ gx: q.gx, gy: q.gy, name: q.name })),
        questMarkers: true,
      },
      lighting: {
        heroLightRadiusH: HERO_LIGHT_RADIUS_H,
        heroLightRadiusPx: HERO_LIGHT_RADIUS_PX,
        lights: LIGHTS.length,
        lightsPulse: LIGHTS.every((l) => l.pulse > 0),
        heroRim: true,
        vignette: Boolean(vignetteCanvas),
      },
    };
  };
  (window as unknown as { __iso?: unknown }).__iso = { state };

  let last = performance.now();
  let hudAt = 0;
  const loop = (now: number): void => {
    const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
    last = now;
    update(dt);
    render();
    if (now - hudAt > 100) {
      hudAt = now;
      updateHud();
    }
    requestAnimationFrame(loop);
  };
  if (statusEl) statusEl.remove();
  updateHud();
  requestAnimationFrame(loop);
}

void start().catch((err: unknown) => {
  const statusEl = document.getElementById('iso-status');
  if (statusEl) statusEl.textContent = `Failed to start: ${err instanceof Error ? err.message : String(err)}`;
  console.error(err);
});
