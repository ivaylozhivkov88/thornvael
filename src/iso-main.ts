import { Terrain, TILE, type GameMap } from './map';
import { FP, type Sim } from './sim/sim';
import { partyMercIds } from './party';
import { activeMercBonds, mercRosterIndex, mercRosterName } from './sim/mercenary-bonds';

// Local copy of the approved Phase 0/1 projection + scale standard math (pure constants). Kept
// inside this module on purpose: a shared chunk with the separate iso.html entries would be named
// assets/iso-* which the service worker ignores, and the main game must stay fully offline-capable.
const ISO_TILE_W = 640;
const ISO_TILE_H = 320;
const ISO_HALF_W = ISO_TILE_W / 2;
const ISO_HALF_H = ISO_TILE_H / 2;
const HERO_CELL = 320;
const HERO_BASELINE = 306;
const HERO_SCALE = 0.432;
const HERO_FIGURE_PX = 276 * HERO_SCALE; // 119.23 px
const SCALE_STANDARD = {
  hero: 1,
  door: 1,
  house: 2,
  tower: 3,
  treeMin: 3,
  treeMax: 4,
  fence: 0.6,
  barrel: 0.35,
  rockMax: 0.5,
} as const;
const scalePx = (heroHeights: number): number => heroHeights * HERO_FIGURE_PX;
const HERO_LIGHT_RADIUS_PX = 2.5 * HERO_FIGURE_PX;
interface ScreenPos {
  x: number;
  y: number;
}
function gridToIso(gx: number, gy: number): ScreenPos {
  return { x: (gx - gy) * ISO_HALF_W, y: (gx + gy) * ISO_HALF_H };
}
function isoToGrid(x: number, y: number): { gx: number; gy: number } {
  return {
    gx: (x / ISO_HALF_W + y / ISO_HALF_H) / 2,
    gy: (-x / ISO_HALF_W + y / ISO_HALF_H) / 2,
  };
}
function sectorForScreenVector(vx: number, vy: number): number {
  if (vx === 0 && vy === 0) return 0;
  const angle = Math.atan2(vy, vx);
  return ((Math.round((angle - Math.PI / 2) / (Math.PI / 8)) % 16) + 16) % 16;
}
function isoDepth(gx: number, gy: number): number {
  return gx + gy;
}
const ARCHER_CLIPS = {
  idle: { file: 'art/hero-classes/archer-f-idle.webp', cols: 1, rows: 16, frames: 1 },
  walk: { file: 'art/hero-classes/archer-f-walk.webp', cols: 8, rows: 16, frames: 8 },
} as const;


const CELL = 7;
const TILE_VARIANTS = 10;
const H = HERO_FIGURE_PX;

export interface IsoZoneRect {
  id: string;
  name?: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface IsoDocLike {
  w: number;
  h: number;
  zones?: readonly IsoZoneRect[];
  objects?: ReadonlyArray<{ kind: number; x: number; y: number; frame?: string }>;
  waypoints?: ReadonlyArray<{ id?: string; name?: string; x: number; y: number }>;
}

export interface IsoFrame {
  sim: Sim;
  map: GameMap;
  doc: IsoDocLike;
  prevX: Int32Array;
  prevY: Int32Array;
  alpha: number;
  camX: number;
  camY: number;
  zoom: number;
  viewW: number;
  viewH: number;
  zoneId?: string;
  goal?: { x: number; y: number } | null;
}

export interface IsoViewAdapter {
  toTile(sx: number, sy: number): [number, number];
  pointScreen(fx: number, fy: number): [number, number];
  pointScreenInto(fx: number, fy: number, out: [number, number]): [number, number];
  tileScreen(tx: number, ty: number): [number, number];
  viewTiles(): { x0: number; y0: number; x1: number; y1: number };
  unitScreen(i: number): [number, number] | null;
}

interface Img {
  el: HTMLImageElement;
  ready: boolean;
  w: number;
  h: number;
}

interface PropDef {
  mapIndex: number;
  wx: number;
  wy: number;
  depth: number;
  sprite: string;
  heightPx: number;
  shadowRx: number;
  shadowRy: number;
  light?: { xOffPx: number; yOffPx: number; radiusPx: number; intensity: number; phase: number };
  light2?: { xOffPx: number; yOffPx: number; radiusPx: number; intensity: number; phase: number };
}

interface LightDef {
  wx: number;
  wy: number;
  xOffPx: number;
  yOffPx: number;
  radiusPx: number;
  intensity: number;
  pulse: number;
  speed: number;
  phase: number;
}

interface DrawItem {
  depth: number;
  order: number;
  type: 'prop' | 'hero' | 'enemy' | 'npc' | 'loot' | 'chest';
  sx: number;
  sy: number;
  wx?: number;
  wy?: number;
  prop?: PropDef;
  idx?: number;
  unit?: number;
  moving?: boolean;
  vx?: number;
  vy?: number;
  npcSprite?: string;
  label?: string;
  teacher?: boolean;
  guide?: boolean;
  hp?: number;
  hpMax?: number;
  heightPx?: number;
  sneak?: boolean;
}

const BASE = import.meta.env.BASE_URL;

const TERRAIN_FILES: Record<string, string> = {
  grassDark: 'art/sprites/ground-tiles/grass-dark.webp',
  grassFlowers: 'art/sprites/ground-tiles/grass-flowers.webp',
  grassStones: 'art/sprites/ground-tiles/grass-stones.webp',
  dirtRoad: 'art/sprites/ground-tiles/dirt-road.webp',
  dirtMuddy: 'art/sprites/ground-tiles/dirt-muddy.webp',
  gravel: 'art/sprites/ground-tiles/gravel-path.webp',
  cobbleWorn: 'art/sprites/ground-tiles/cobblestone-worn.webp',
  cobbleMoss: 'art/sprites/ground-tiles/cobblestone-moss.webp',
  cobbleClean: 'art/sprites/ground-tiles/cobblestone-clean.webp',
  ash: 'art/sprites/ground-tiles/ash-ground.webp',
  stoneSlabs: 'art/sprites/ground-tiles/stone-slabs.webp',
  // Muse sheets 01.01.2027 (seamless textures decoded from docs/art-sheets-2027-01-01)
  ashSeamless: 'art/sprites/ground-tiles/ash-seamless.webp',
  swampTerrain: 'art/sprites/ground-tiles/swamp-terrain.webp',
  rockyTerrain: 'art/sprites/ground-tiles/rocky-terrain.webp',
  riverSand: 'art/sprites/ground-tiles/river-sand.webp',
  strawFloor: 'art/sprites/ground-tiles/straw-floor.webp',
  woodenPlanks: 'art/sprites/ground-tiles/wooden-planks.webp',
};

const PROP_FILES: Record<string, string> = {
  oak: 'art/sprites/nature-props/oak-tree-trimmed.png',
  pine: 'art/sprites/nature-props/pine-tree-trimmed.png',
  deadTree: 'art/sprites/nature-props/dead-tree-trimmed.png',
  birch: 'art/sprites/nature-props/birch-tree-trimmed.png',
  bramble: 'art/sprites/nature-props/bramble-trimmed.png',
  fern: 'art/sprites/nature-props/fern-trimmed.png',
  mossyRock: 'art/sprites/nature-props/mossy-rock-trimmed.png',
  fallenLog: 'art/sprites/nature-props/fallen-log-trimmed.png',
  inn: 'art/sprites/town-buildings/inn-trimmed.png',
  generalStore: 'art/sprites/town-buildings/general-store-trimmed.png',
  chapel: 'art/sprites/town-buildings/chapel-trimmed.png',
  stable: 'art/sprites/town-buildings/stable-trimmed.png',
  guardTower: 'art/sprites/town-buildings/guard-tower-trimmed.png',
  cottage: 'art/sprites/town-buildings/cottage-trimmed.png',
  timberHouse: 'art/sprites/town-buildings/timber-house-trimmed.png',
  forge: 'art/sprites/town-buildings/forge-trimmed.png',
  bakery: 'art/sprites/town-buildings/bakery-trimmed.png',
  ruinedHouse: 'art/sprites/town-buildings/ruined-house-trimmed.png',
  watchtower: 'art/sprites/town-buildings/watchtower-trimmed.png',
  gatehouse: 'art/sprites/town-buildings/gatehouse-trimmed.png',
  warehouse: 'art/sprites/town-buildings/warehouse-trimmed.png',
  barrels: 'art/sprites/market-props/barrels-trimmed.webp',
  crates: 'art/sprites/market-props/apple-crates-trimmed.webp',
  fence: 'art/sprites/market-props/fence-trimmed.webp',
  well: 'art/sprites/market-props/well-trimmed.webp',
  stall: 'art/sprites/market-props/market-stall-trimmed.webp',
  lantern: 'art/sprites/market-props/lantern-post-trimmed.webp',
  signpost: 'art/sprites/market-props/signpost-trimmed.webp',
  hayCart: 'art/sprites/market-props/hay-cart-trimmed.webp',
  weaponRack: 'art/sprites/market-props/weapon-rack-trimmed.webp',
  noticeBoard: 'art/sprites/market-props/notice-board-trimmed.webp',
  cauldron: 'art/sprites/market-props/cauldron-trimmed.webp',
  grainSacks: 'art/sprites/market-props/grain-sacks-trimmed.webp',
  bench: 'art/sprites/market-props/bench-trimmed.webp',
  fountain: 'art/sprites/market-props/fountain-trimmed.webp',
  chest: 'art/iso-p0/chest-trimmed.webp',
  // Muse iso sheets 01.01.2027 (trimmed from docs/art-sheets-2027-01-01, magenta keyed out)
  campTentLarge: 'art/sprites/iso-0101/campTentLarge.webp',
  campTentSmall: 'art/sprites/iso-0101/campTentSmall.webp',
  campPalisade: 'art/sprites/iso-0101/campPalisade.webp',
  campFire: 'art/sprites/iso-0101/campFire.webp',
  campBanner: 'art/sprites/iso-0101/campBanner.webp',
  campBarricade: 'art/sprites/iso-0101/campBarricade.webp',
  campWeaponRack: 'art/sprites/iso-0101/campWeaponRack.webp',
  campBarrels: 'art/sprites/iso-0101/campBarrels.webp',
  campCrates: 'art/sprites/iso-0101/campCrates.webp',
  burntHouse: 'art/sprites/iso-0101/burntHouse.webp',
  burntTreeLarge: 'art/sprites/iso-0101/burntTreeLarge.webp',
  burntTreeSmall: 'art/sprites/iso-0101/burntTreeSmall.webp',
  burntBeams: 'art/sprites/iso-0101/burntBeams.webp',
  burntAshLarge: 'art/sprites/iso-0101/burntAshLarge.webp',
  burntAshSmall: 'art/sprites/iso-0101/burntAshSmall.webp',
  burntFence: 'art/sprites/iso-0101/burntFence.webp',
  burntCart: 'art/sprites/iso-0101/burntCart.webp',
  burntBarrels: 'art/sprites/iso-0101/burntBarrels.webp',
  templeSarcophagus: 'art/sprites/iso-0101/templeSarcophagus.webp',
  templeStatue: 'art/sprites/iso-0101/templeStatue.webp',
  templeColumn: 'art/sprites/iso-0101/templeColumn.webp',
  templeBrokenColumn: 'art/sprites/iso-0101/templeBrokenColumn.webp',
  templeArch: 'art/sprites/iso-0101/templeArch.webp',
  templeRubble: 'art/sprites/iso-0101/templeRubble.webp',
  templeBrazier: 'art/sprites/iso-0101/templeBrazier.webp',
  templeTorch: 'art/sprites/iso-0101/templeTorch.webp',
  templeSlab: 'art/sprites/iso-0101/templeSlab.webp',
  templeBasin: 'art/sprites/iso-0101/templeBasin.webp',
  swampReeds: 'art/sprites/iso-0101/swampReeds.webp',
  swampWillow: 'art/sprites/iso-0101/swampWillow.webp',
  swampDock: 'art/sprites/iso-0101/swampDock.webp',
  swampLantern: 'art/sprites/iso-0101/swampLantern.webp',
  swampLilies: 'art/sprites/iso-0101/swampLilies.webp',
  swampLog: 'art/sprites/iso-0101/swampLog.webp',
  rockyArch: 'art/sprites/iso-0101/rockyArch.webp',
  rockyPeak: 'art/sprites/iso-0101/rockyPeak.webp',
  rockyRidge: 'art/sprites/iso-0101/rockyRidge.webp',
  rockyBoulderLarge: 'art/sprites/iso-0101/rockyBoulderLarge.webp',
  rockyBoulder: 'art/sprites/iso-0101/rockyBoulder.webp',
  rockyPine: 'art/sprites/iso-0101/rockyPine.webp',
  rockyTwistedPine: 'art/sprites/iso-0101/rockyTwistedPine.webp',
  rockyOutcrop: 'art/sprites/iso-0101/rockyOutcrop.webp',
};

const TOWNSFOLK = [
  'baker',
  'beggar',
  'blacksmith',
  'fisher',
  'grandmother',
  'guard',
  'herbalist',
  'hunter',
  'innkeeper',
  'merchant',
  'miner',
  'noble',
  'priest',
  'scribe',
  'stable-boy',
  'tailor',
] as const;

const ENEMY_NAMES = [
  'briar-hound',
  'cinderling',
  'claw-viper',
  'fallen-shaman',
  'gloom-stag',
  'gnoll',
  'hollow-knight',
  'imp',
  'mire-wisp',
  'pale-burrower',
  'quill-fiend',
  'rootbound',
  'skeleton',
  'spore-matron',
  'thorn-boar',
  'zombie',
] as const;

const FAMILY_ALIAS: Record<string, string> = {
  'bramblefist-oakhulk': 'rootbound',
  'grok-tar': 'gnoll',
  'pyre-chanter-malgath': 'fallen-shaman',
  'krag-ironhide': 'thorn-boar',
  morvessa: 'fallen-shaman',
  'mordred-the-ashen': 'hollow-knight',
  velen: 'hollow-knight',
  'frostquill-skara': 'gloom-stag',
  'volt-stalker-krazak': 'imp',
  flintback: 'thorn-boar',
  'bog-leech': 'claw-viper',
  'ruin-mite': 'imp',
  'ash-weaver': 'cinderling',
  'cinder-shaman': 'cinderling',
  'cultist-warden': 'hollow-knight',
  glasswing: 'imp',
};

const BOSS_FAMILIES = new Set([
  'bramblefist-oakhulk',
  'grok-tar',
  'pyre-chanter-malgath',
  'krag-ironhide',
  'morvessa',
  'mordred-the-ashen',
  'velen',
  'frostquill-skara',
  'volt-stalker-krazak',
]);

const TOWN_ROLES: ReadonlyArray<{ sprite: string; heightH: number }> = [
  { sprite: 'inn', heightH: 2.4 },
  { sprite: 'generalStore', heightH: 2.0 },
  { sprite: 'chapel', heightH: 2.6 },
  { sprite: 'guardTower', heightH: 3.0 },
  { sprite: 'timberHouse', heightH: 2.0 },
  { sprite: 'stable', heightH: 1.8 },
  { sprite: 'forge', heightH: 2.2 },
  { sprite: 'bakery', heightH: 2.0 },
  { sprite: 'cottage', heightH: 2.0 },
];

const BUILDING_HEIGHT: Record<string, number> = {
  inn: 2.4,
  generalStore: 2.0,
  chapel: 2.6,
  stable: 1.8,
  guardTower: 3.0,
  watchtower: 3.0,
  cottage: 2.0,
  timberHouse: 2.0,
  forge: 2.2,
  bakery: 2.0,
  ruinedHouse: 1.8,
  gatehouse: 2.4,
  warehouse: 2.0,
  burntHouse: 2.0,
  campTentLarge: 2.2,
};

const SPRITE_HEIGHT_H: Record<string, number> = {
  barrels: SCALE_STANDARD.barrel,
  crates: 0.45,
  fence: SCALE_STANDARD.fence,
  well: 0.95,
  stall: 1.15,
  lantern: 1.15,
  signpost: 1.0,
  hayCart: 0.9,
  weaponRack: 1.1,
  noticeBoard: 1.1,
  cauldron: 0.5,
  grainSacks: 0.45,
  bench: 0.4,
  fountain: 1.0,
  chest: 0.35,
  bramble: 1.1,
  fern: 0.5,
  mossyRock: 0.45,
  fallenLog: 0.45,
  // Muse sheets 01.01.2027
  campTentLarge: 2.2,
  campTentSmall: 1.5,
  campPalisade: 1.15,
  campFire: 0.75,
  campBanner: 1.7,
  campBarricade: 0.8,
  campWeaponRack: 1.15,
  campBarrels: 0.35,
  campCrates: 0.45,
  burntHouse: 2.0,
  burntTreeLarge: 3.4,
  burntTreeSmall: 2.4,
  burntBeams: 0.5,
  burntAshLarge: 0.35,
  burntAshSmall: 0.22,
  burntFence: 0.6,
  burntCart: 1.0,
  burntBarrels: 0.4,
  templeSarcophagus: 0.85,
  templeStatue: 1.8,
  templeColumn: 2.2,
  templeBrokenColumn: 1.0,
  templeArch: 2.0,
  templeRubble: 1.1,
  templeBrazier: 1.35,
  templeTorch: 1.0,
  templeSlab: 0.35,
  templeBasin: 0.55,
  swampReeds: 1.05,
  swampWillow: 3.5,
  swampDock: 0.5,
  swampLantern: 1.35,
  swampLilies: 0.2,
  swampLog: 0.5,
  rockyArch: 2.0,
  rockyPeak: 2.4,
  rockyRidge: 1.3,
  rockyBoulderLarge: 0.5,
  rockyBoulder: 0.4,
  rockyPine: 3.6,
  rockyTwistedPine: 2.2,
  rockyOutcrop: 0.5,
};

const ART_0101 = new Set([
  'campTentLarge',
  'campTentSmall',
  'campPalisade',
  'campFire',
  'campBanner',
  'campBarricade',
  'campWeaponRack',
  'campBarrels',
  'campCrates',
  'burntHouse',
  'burntTreeLarge',
  'burntTreeSmall',
  'burntBeams',
  'burntAshLarge',
  'burntAshSmall',
  'burntFence',
  'burntCart',
  'burntBarrels',
  'templeSarcophagus',
  'templeStatue',
  'templeColumn',
  'templeBrokenColumn',
  'templeArch',
  'templeRubble',
  'templeBrazier',
  'templeTorch',
  'templeSlab',
  'templeBasin',
  'swampReeds',
  'swampWillow',
  'swampDock',
  'swampLantern',
  'swampLilies',
  'swampLog',
  'rockyArch',
  'rockyPeak',
  'rockyRidge',
  'rockyBoulderLarge',
  'rockyBoulder',
  'rockyPine',
  'rockyTwistedPine',
  'rockyOutcrop',
]);
const NO_WINDOW_LIGHT = new Set(['burntHouse', 'campTentLarge', 'ruinedHouse']);
const TWN_SMOKE = new Set(['inn', 'bakery', 'forge', 'cottage', 'timberHouse', 'generalStore']);
const ART_0101_TEXTURES = ['ashSeamless', 'swampTerrain', 'rockyTerrain', 'riverSand'];

function hash2(gx: number, gy: number): number {
  let h = Math.imul(gx + 374761393, 668265263) ^ Math.imul(gy + 1274126177, 2246822519);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function strHash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0) / 4294967296;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

export class IsoMainRenderer {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private active = false;
  private doc: IsoDocLike | null = null;
  private zones: readonly IsoZoneRect[] = [];
  private props: PropDef[] = [];
  private townSet = new Set<number>();
  private farmFields: Array<{ x0: number; y0: number; x1: number; y1: number }> = [];
  private grassCells: Array<{ cx: number; cy: number; key: string; marsh: boolean }> = [];
  private waterCells: Array<{ x: number; y: number }> = [];
  private pathWaypoints = 0;
  private pathSignposts = 0;
  // Q34: short combat speech bubbles above party units (hero + mercenaries), throttled and readable on phones
  private bubbleState = {
    active: [] as Array<{ unit: number; text: string; until: number; kind: string }>,
    prevHp: new Map<number, number>(),
    nextAt: new Map<number, number>(),
    lastGlobal: -99,
    shown: 0,
    lastText: '',
    inCombat: false,
    armedVictory: false,
  };

  private readonly imgs = new Map<string, Img>();
  private readonly variants = new Map<string, HTMLCanvasElement[]>();
  private readonly edgeMasks: HTMLCanvasElement[] = [];
  private readonly tintMasks: Record<string, HTMLCanvasElement[]> = {};
  private static readonly EDGE_MASK_COUNT = 8;
  private static readonly EDGE_STRETCH = 1.16;
  private readonly propCanvas = new Map<string, HTMLCanvasElement>();
  private readonly heroFrameCache = new Map<string, HTMLCanvasElement>();
  private readonly heroTintCache = new Map<string, HTMLCanvasElement>();
  private readonly enemyImgs = new Map<string, Img>();
  private readonly npcCache = new Map<string, HTMLCanvasElement>();
  private shadowCanvas!: HTMLCanvasElement;
  private vignetteCanvas: HTMLCanvasElement | null = null;
  private nightCanvas: HTMLCanvasElement | null = null;
  private viewW = 1280;
  private viewH = 720;
  private dpr = 1;

  // last frame camera/state for view adapter queries
  private lastSim: Sim | null = null;
  private camIsoX = 0;
  private camIsoY = 0;
  private isoZoom = 1;
  private lastViewW = 1280;
  private lastViewH = 720;
  private lastCamTileX = 0;
  private lastCamTileY = 0;
  private heroRow = 0;
  private lastDrawn = { tiles: 0, props: 0, enemies: 0, npcs: 0, lights: 0, smoke: 0, townDressing: 0, art0101Props: 0, art0101Sprites: [] as string[], mist: false, ashWind: false, night: false, nightLights: 0, grassTufts: 0, grassBent: 0, hubNpcs: 0, teacherNpcs: 0, npcDirections: 0, mercs: 0, rainy: false, rainDrops: 0, windGusts: 0, rainRipples: 0, waterCells: 0, waterRipples: 0, zoneId: '' as string | undefined };
  private lastTileCount = 0;

  readonly adapter: IsoViewAdapter;

  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.id = 'iso-world';
    this.canvas.setAttribute('aria-hidden', 'true');
    this.canvas.style.cssText =
      'position:fixed;inset:0;width:100%;height:100%;z-index:1;pointer-events:none;display:none;background:#0c100b;';
    document.body.appendChild(this.canvas);
    const ctx = this.canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('iso-main: 2d context unavailable');
    this.ctx = ctx;
    this.buildShadow();
    this.buildEdgeMasks();
    this.loadFixedArt();
    window.addEventListener('resize', () => this.resize());
    (globalThis as unknown as { __isoMain?: unknown }).__isoMain = { state: () => this.state() };
    this.adapter = {
      toTile: (sx, sy) => this.toTile(sx, sy),
      pointScreen: (fx, fy) => this.pointScreen(fx, fy),
      pointScreenInto: (fx, fy, out) => this.pointScreenInto(fx, fy, out),
      tileScreen: (tx, ty) => this.tileScreen(tx, ty),
      viewTiles: () => this.viewTiles(),
      unitScreen: (i) => this.unitScreen(i),
    };
  }

  get isActive(): boolean {
    return this.active;
  }

  /** Show the iso layer and bind it to the loaded Act 1 world document. */
  activate(doc: IsoDocLike | null): void {
    if (doc && doc !== this.doc) this.setDoc(doc);
    if (!this.active) {
      this.active = true;
      this.canvas.style.display = 'block';
      this.resize();
    }
  }

  deactivate(): void {
    if (!this.active) return;
    this.active = false;
    this.canvas.style.display = 'none';
  }

  setDoc(doc: IsoDocLike): void {
    this.doc = doc;
    this.zones = doc.zones ?? [];
    this.buildProps(doc);
    this.addWaypointSignposts(doc);
  }

  private resize(): void {
    const w = Math.max(320, window.innerWidth);
    const h = Math.max(240, window.innerHeight);
    this.viewW = w;
    this.viewH = h;
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(w * this.dpr);
    this.canvas.height = Math.round(h * this.dpr);
    this.buildVignette();
  }

  // ---------------------------------------------------------------- art loading

  private img(path: string): Img {
    const url = `${BASE}${path}`;
    let rec = this.imgs.get(url);
    if (!rec) {
      const el = new Image();
      rec = { el, ready: false, w: 0, h: 0 };
      el.onload = () => {
        rec!.ready = true;
        rec!.w = el.naturalWidth;
        rec!.h = el.naturalHeight;
      };
      el.src = url;
      this.imgs.set(url, rec);
    }
    return rec;
  }

  private loadFixedArt(): void {
    for (const p of Object.values(TERRAIN_FILES)) this.img(p);
    for (const p of Object.values(PROP_FILES)) this.img(p);
  }

  private enemyImg(name: string): Img | null {
    const file = ENEMY_NAMES.includes(name as (typeof ENEMY_NAMES)[number]) ? name : '';
    if (!file) return this.enemyImgs.get(name) ?? null;
    const cached = this.enemyImgs.get(name);
    if (cached) return cached;
    const el = new Image();
    const rec: Img = { el, ready: false, w: 0, h: 0 };
    el.onload = () => {
      rec.ready = true;
      rec.w = el.naturalWidth;
      rec.h = el.naturalHeight;
    };
    // WebP derived from the decoded PNGs (deploy pipeline strips *.b64; WebP cuts ~2 MB from the boot download)
    el.src = `${BASE}art/sprites/enemies-act1/webp/${file}-trimmed.webp`;
    this.enemyImgs.set(name, rec);
    return rec;
  }

  private makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
    const cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.round(w));
    cv.height = Math.max(1, Math.round(h));
    return [cv, cv.getContext('2d')!];
  }

  private scaleToCanvas(img: HTMLImageElement, dw: number, dh: number): HTMLCanvasElement {
    const [cv, c] = this.makeCanvas(dw, dh);
    c.imageSmoothingQuality = 'high';
    c.drawImage(img, 0, 0, cv.width, cv.height);
    return cv;
  }

  private buildShadow(): void {
    const [cv, c] = this.makeCanvas(128, 64);
    const g = c.createRadialGradient(64, 32, 0, 64, 32, 62);
    g.addColorStop(0, 'rgba(0,0,0,1)');
    g.addColorStop(0.6, 'rgba(0,0,0,0.72)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.save();
    c.translate(64, 32);
    c.scale(1, 0.5);
    c.translate(-64, -32);
    c.fillStyle = g;
    c.beginPath();
    c.arc(64, 32, 62, 0, Math.PI * 2);
    c.fill();
    c.restore();
    this.shadowCanvas = cv;
  }

  // EDGE-1: soft, irregular alpha masks for terrain cells (no straight tile borders).
  // Each mask is a 2:1 diamond whose opaque core reaches past the cell edge (stretched by
  // EDGE_STRETCH) with a noisy threshold, so adjacent cells interlock and different surfaces
  // bleed into each other with organic dark-fantasy ARPG transitions.
  private buildEdgeMasks(): void {
    const W = ISO_TILE_W;
    const Ht = ISO_TILE_H;
    const noise = (x: number, y: number, k: number): number => {
      const a = Math.sin(x * 0.029 + k * 1.9 + Math.sin(y * 0.021 + k) * 1.7);
      const b = Math.sin(y * 0.043 - k * 0.7 + Math.sin(x * 0.019 - k) * 1.3);
      const c = Math.sin((x + y) * 0.017 + k * 2.1);
      const d = Math.sin(x * 0.083 - y * 0.061 + k * 3.3);
      return clamp(0.5 + 0.5 * (a * 0.4 + b * 0.3 + c * 0.18 + d * 0.12), 0, 1);
    };
    for (let k = 0; k < IsoMainRenderer.EDGE_MASK_COUNT; k++) {
      const [cv, c] = this.makeCanvas(W, Ht);
      const img = c.createImageData(W, Ht);
      const px = img.data;
      for (let y = 0; y < Ht; y++) {
        for (let x = 0; x < W; x++) {
          const u = (x + 0.5 - ISO_HALF_W) / ISO_HALF_W;
          const v = (y + 0.5 - ISO_HALF_H) / ISO_HALF_H;
          const dist = Math.abs(u) + Math.abs(v);
          const e0 = 0.842 + 0.058 * noise(x, y, k);
          let alpha = 0;
          if (dist <= e0) alpha = 1;
          else if (dist < 1) {
            const t = clamp((1 - dist) / (1 - e0), 0, 1);
            alpha = t * t * (3 - 2 * t);
          }
          const i = (y * W + x) * 4;
          px[i] = 255;
          px[i + 1] = 255;
          px[i + 2] = 255;
          px[i + 3] = Math.round(alpha * 255);
        }
      }
      c.putImageData(img, 0, 0);
      this.edgeMasks.push(cv);
    }
    const tints: Record<string, string> = { water: '18,44,66', rock: '40,38,36', marsh: '24,42,32' };
    for (const [name, rgb] of Object.entries(tints)) {
      const arr: HTMLCanvasElement[] = [];
      for (const mask of this.edgeMasks) {
        const [cv, c] = this.makeCanvas(W, Ht);
        c.drawImage(mask, 0, 0);
        c.globalCompositeOperation = 'source-in';
        c.fillStyle = `rgb(${rgb})`;
        c.fillRect(0, 0, W, Ht);
        arr.push(cv);
      }
      this.tintMasks[name] = arr;
    }
  }

  private maskIndex(variant: number, key: string): number {
    return (variant * 3 + key.length * 5 + 1) % IsoMainRenderer.EDGE_MASK_COUNT;
  }

  private buildVignette(): void {
    const [cv, c] = this.makeCanvas(this.viewW, this.viewH);
    const cx = this.viewW / 2;
    const cy = this.viewH / 2 + 8;
    const rmax = Math.hypot(Math.max(cx, this.viewW - cx), Math.max(cy, this.viewH - cy));
    const edge = Math.min(1, (HERO_LIGHT_RADIUS_PX * clamp(this.isoZoom, 0.7, 1.6)) / rmax);
    const g = c.createRadialGradient(cx, cy, 0, cx, cy, rmax);
    g.addColorStop(0, 'rgb(255,250,240)');
    g.addColorStop(edge * 0.55, 'rgb(255,247,234)');
    g.addColorStop(edge, 'rgb(214,208,202)');
    g.addColorStop(Math.min(1, edge + 0.16), 'rgb(150,150,158)');
    g.addColorStop(Math.min(1, edge + 0.36), 'rgb(88,92,108)');
    g.addColorStop(1, 'rgb(46,50,66)');
    c.fillStyle = g;
    c.fillRect(0, 0, this.viewW, this.viewH);
    this.vignetteCanvas = cv;
  }

  private terrainVariants(key: string): HTMLCanvasElement[] | null {
    const cached = this.variants.get(key);
    if (cached) return cached;
    const rec = this.img(TERRAIN_FILES[key] ?? TERRAIN_FILES.grassDark!);
    if (!rec.ready || rec.w < 16 || rec.h < 16) return null;
    const out: HTMLCanvasElement[] = [];
    const srcW = Math.min(400, rec.w, rec.h);
    for (let i = 0; i < TILE_VARIANTS; i++) {
      const sx = Math.floor(hash2(i * 13 + 1, i * 7 + 2) * Math.max(1, rec.w - srcW));
      const sy = Math.floor(hash2(i * 5 + 3, i * 11 + 4) * Math.max(1, rec.h - srcW));
      const [cv, c] = this.makeCanvas(ISO_TILE_W, ISO_TILE_H);
      c.imageSmoothingQuality = 'high';
      if (i % 2 === 1) {
        c.translate(cv.width, 0);
        c.scale(-1, 1);
      }
      c.drawImage(rec.el, sx, sy, srcW, srcW, 0, 0, cv.width, cv.height);
      // EDGE-1: cut the tile with the soft irregular edge mask instead of a hard diamond clip
      const mask = this.edgeMasks[this.maskIndex(i, key)];
      if (mask) {
        c.globalCompositeOperation = 'destination-in';
        c.drawImage(mask, 0, 0, cv.width, cv.height);
        c.globalCompositeOperation = 'source-over';
      }
      out.push(cv);
    }
    this.variants.set(key, out);
    return out;
  }

  private propSprite(sprite: string, heightPx: number): HTMLCanvasElement | null {
    const rec = this.img(PROP_FILES[sprite] ?? PROP_FILES.oak!);
    if (!rec.ready || rec.h <= 0) return null;
    const key = `${sprite}:${Math.round(heightPx)}`;
    let cv = this.propCanvas.get(key);
    if (!cv) {
      const scale = heightPx / rec.h;
      cv = this.scaleToCanvas(rec.el, Math.max(1, rec.w * scale), heightPx);
      this.propCanvas.set(key, cv);
    }
    return cv;
  }

  private heroClip(moving: boolean): { file: string; cols: number; rows: number; frames: number } {
    return moving ? ARCHER_CLIPS.walk : ARCHER_CLIPS.idle;
  }

  private heroFrameCanvas(moving: boolean, frame: number, row: number): HTMLCanvasElement | null {
    const clip = this.heroClip(moving);
    const key = `${moving ? 'w' : 'i'}:${row}:${frame}`;
    let cv = this.heroFrameCache.get(key);
    if (cv) return cv;
    const rec = this.img(clip.file);
    if (!rec.ready) return null;
    const cell = HERO_CELL * HERO_SCALE;
    const [out, c] = this.makeCanvas(cell, cell);
    c.imageSmoothingQuality = 'high';
    c.drawImage(rec.el, frame * HERO_CELL, row * HERO_CELL, HERO_CELL, HERO_CELL, 0, 0, out.width, out.height);
    this.heroFrameCache.set(key, out);
    cv = out;
    return cv;
  }

  private heroTintCanvas(moving: boolean, frame: number, row: number): HTMLCanvasElement | null {
    const key = `${moving ? 'w' : 'i'}:${row}:${frame}`;
    const cached = this.heroTintCache.get(key);
    if (cached) return cached;
    const src = this.heroFrameCanvas(moving, frame, row);
    if (!src) return null;
    const [tc, tctx] = this.makeCanvas(src.width, src.height);
    tctx.drawImage(src, 0, 0);
    tctx.globalCompositeOperation = 'source-in';
    tctx.fillStyle = 'rgb(255,206,132)';
    tctx.fillRect(0, 0, tc.width, tc.height);
    this.heroTintCache.set(key, tc);
    return tc;
  }

  private npcSprite(sprite: string): HTMLCanvasElement | null {
    const cached = this.npcCache.get(sprite);
    if (cached) return cached;
    const rec = this.img(`art/sprites/townsfolk-npcs/${sprite}-trimmed.webp`);
    if (!rec.ready) return null;
    const h = Math.round(H * 0.95);
    const scale = h / rec.h;
    const cv = this.scaleToCanvas(rec.el, Math.max(1, rec.w * scale), h);
    this.npcCache.set(sprite, cv);
    return cv;
  }

  // ---------------------------------------------------------------- doc props

  private zoneAt(wx: number, wy: number): string | undefined {
    for (const z of this.zones) {
      if (wx >= z.x && wx < z.x + z.w && wy >= z.y && wy < z.y + z.h) return z.id;
    }
    return undefined;
  }

  private buildProps(doc: IsoDocLike): void {
    this.props = [];
    this.townSet.clear();
    const objs = doc.objects ?? [];
    const town = this.zones.find((z) => z.id === 'town');
    const townHouses: number[] = [];
    for (let i = 0; i < objs.length; i++) {
      const o = objs[i]!;
      if (o.kind === 1 && town && o.x >= town.x && o.x < town.x + town.w && o.y >= town.y && o.y < town.y + town.h) {
        townHouses.push(i);
      }
    }
    townHouses.sort((a, b) => objs[a]!.y - objs[b]!.y || objs[a]!.x - objs[b]!.x);
    const townRole = new Map<number, { sprite: string; heightH: number }>();
    townHouses.forEach((idx, n) => townRole.set(idx, TOWN_ROLES[Math.min(n, TOWN_ROLES.length - 1)]!));

    for (let i = 0; i < objs.length; i++) {
      const o = objs[i]!;
      const zoneId = this.zoneAt(o.x, o.y);
      const hash = hash2(o.x + 11, o.y + 23);
      let sprite: string | null = null;
      let heightH = 2;
      let light: PropDef['light'];
      let light2: PropDef['light2'];
      let isTree = false;

      if (o.kind === 1) {
        if (zoneId === 'town' && townRole.has(i)) {
          const role = townRole.get(i)!;
          sprite = role.sprite;
          heightH = role.heightH;
        } else {
          sprite = this.buildingForZone(zoneId, hash);
          heightH = BUILDING_HEIGHT[sprite] ?? 2;
        }
        const hp = scalePx(heightH);
        const fl = hp / 238;
        if (!NO_WINDOW_LIGHT.has(sprite)) {
          light = { xOffPx: -36 * fl, yOffPx: -125 * fl, radiusPx: 150 * Math.max(0.8, fl), intensity: 0.3, phase: hash * 3 };
          light2 = { xOffPx: 78 * fl, yOffPx: -62 * fl, radiusPx: 132 * Math.max(0.8, fl), intensity: 0.26, phase: hash * 3 + 1.3 };
        }
      } else if (o.kind === 2) {
        sprite = 'barrels';
        heightH = SPRITE_HEIGHT_H.barrels ?? 0.35;
      } else if (o.kind === 3) {
        sprite = 'crates';
        heightH = SPRITE_HEIGHT_H.crates ?? 0.45;
      } else if (o.kind === 4) {
        sprite = 'cauldron';
        heightH = SPRITE_HEIGHT_H.cauldron ?? 0.5;
      } else if (o.kind === 0 && o.frame) {
        const mapped = this.frameProp(o.frame, zoneId, hash);
        sprite = mapped.sprite;
        heightH = mapped.heightH;
        isTree = mapped.isTree;
        if (mapped.light) light = mapped.light;
      } else if (o.kind === 0) {
        const pick = this.treeForZone(zoneId, hash);
        sprite = pick.sprite;
        heightH = pick.heightH;
        isTree = pick.isTree ?? true;
        if (pick.light) light = pick.light;
      }
      if (!sprite) continue;
      const heightPx = scalePx(heightH);
      const depth = (o.x + o.y) / CELL;
      const tall = isTree;
      const buildingSprite = sprite in BUILDING_HEIGHT;
      const rx = tall ? heightPx * 0.34 : buildingSprite ? heightPx * 0.62 : heightPx * 0.5;
      const ry = tall ? heightPx * 0.12 : rx * 0.39;
      this.props.push({
        mapIndex: i,
        wx: o.x + 0.5,
        wy: o.y + 0.5,
        depth: depth + 0.5 / CELL + 0.5 / CELL,
        sprite,
        heightPx,
        shadowRx: rx,
        shadowRy: ry,
        light,
        light2,
      });
    }
    // ZONE-0: civilian town dressing in Thornwick (visual only, uses ready market props; no map/sim changes)
    const tz = this.zones.find((z) => z.id === 'town');
    if (tz) {
      const lamp = (phase: number): PropDef['light'] => ({ xOffPx: 0, yOffPx: -62, radiusPx: 165, intensity: 0.32, phase });
      const dressing: Array<[string, number, number, number, PropDef['light']?]> = [
        ['stall', 18.5, 11.3, 1.15],
        ['stall', 24.5, 11.3, 1.15],
        ['stall', 31.5, 11.3, 1.15],
        ['stall', 36.5, 11.3, 1.15],
        ['well', 26.0, 19.4, 0.95],
        ['noticeBoard', 21.8, 20.2, 1.1],
        ['bench', 24.2, 20.7, 0.4],
        ['bench', 27.9, 20.6, 0.4],
        ['hayCart', 12.6, 23.8, 0.9],
        ['grainSacks', 16.6, 11.2, 0.45],
        ['grainSacks', 34.8, 23.7, 0.45],
        ['barrels', 12.5, 11.3, 0.35],
        ['barrels', 19.4, 10.3, 0.35],
        ['barrels', 38.6, 10.4, 0.35],
        ['crates', 23.4, 12.4, 0.45],
        ['crates', 33.5, 12.3, 0.45],
        ['lantern', 20.4, 18.3, 1.15, lamp(0.4)],
        ['lantern', 31.2, 18.2, 1.15, lamp(1.7)],
        ['lantern', 27.6, 14.6, 1.15, lamp(2.6)],
        ['lantern', 26.1, 22.9, 1.15, lamp(3.9)],
        ['lantern', 11.5, 17.6, 1.15, lamp(5.1)],
        ['lantern', 40.5, 17.6, 1.15, lamp(6.2)],
      ];
      for (const [sprite, wx, wy, heightH, light] of dressing) {
        const heightPx = scalePx(heightH);
        const rx = heightPx * (sprite === 'well' || sprite === 'stall' ? 0.5 : 0.42);
        this.props.push({
          mapIndex: -1,
          wx,
          wy,
          depth: (wx + wy) / CELL,
          sprite,
          heightPx,
          shadowRx: rx,
          shadowRy: rx * 0.39,
          light,
        });
      }
    }
    // ZONE-1: Thornwick Outskirts farms (visual only, ready farm props; farm fields are painted by cellTerrain)
    const out = this.zones.find((z) => z.id === 'm01-outskirts');
    if (out) {
      const bld: Array<{ x: number; y: number }> = [];
      for (let i = 0; i < objs.length; i++) {
        const o = objs[i]!;
        if (o.kind === 1 && o.x >= out.x && o.x < out.x + out.w && o.y >= out.y && o.y < out.y + out.h) bld.push({ x: o.x + 0.5, y: o.y + 0.5 });
      }
      this.farmFields = [];
      for (const b of bld) {
        this.farmFields.push({ x0: b.x - 11, y0: b.y - 6, x1: b.x - 3, y1: b.y + 6 });
        this.farmFields.push({ x0: b.x + 4, y0: b.y - 5, x1: b.x + 11, y1: b.y + 5 });
      }
      const farmProps: Array<[string, number, number, number]> = [
        ['well', 126.2, 71.0, 0.95], ['hayCart', 132.6, 70.5, 0.9], ['grainSacks', 131.4, 69.0, 0.45], ['barrels', 126.6, 67.4, 0.35],
        ['fence', 122.6, 66.4, 0.6], ['fence', 123.8, 66.4, 0.6], ['fence', 125.0, 66.4, 0.6], ['fence', 126.2, 66.4, 0.6], ['fence', 127.4, 66.4, 0.6],
        ['fence', 133.6, 72.4, 0.6], ['fence', 134.8, 72.4, 0.6], ['fence', 136.0, 72.4, 0.6],
        ['well', 126.3, 100.9, 0.95], ['hayCart', 132.7, 100.4, 0.9], ['grainSacks', 131.5, 98.9, 0.45], ['crates', 126.5, 97.4, 0.45],
        ['fence', 122.6, 96.4, 0.6], ['fence', 123.8, 96.4, 0.6], ['fence', 125.0, 96.4, 0.6], ['fence', 126.2, 96.4, 0.6],
        ['fence', 133.6, 102.5, 0.6], ['fence', 134.8, 102.5, 0.6], ['fence', 136.0, 102.5, 0.6],
        ['well', 73.4, 24.2, 0.95], ['hayCart', 72.4, 20.6, 0.9], ['grainSacks', 70.4, 20.2, 0.45], ['barrels', 71.0, 23.4, 0.35],
        ['fence', 70.2, 19.0, 0.6], ['fence', 71.4, 19.0, 0.6], ['fence', 72.6, 19.0, 0.6],
      ];
      for (const [sprite, wx, wy, heightH] of farmProps) {
        const heightPx = scalePx(heightH);
        const rx = heightPx * (sprite === 'well' ? 0.5 : 0.42);
        this.props.push({ mapIndex: -1, wx, wy, depth: (wx + wy) / CELL, sprite, heightPx, shadowRx: rx, shadowRy: rx * 0.39 });
      }
    }
    // ZONE-3: River Crossing ferry cottages - docks, moored boards, lanterns, reeds (visual only)
    const ford = this.zones.find((z) => z.id === 'm01-ford');
    if (ford) {
      const fb: Array<{ x: number; y: number }> = [];
      for (let i = 0; i < objs.length; i++) {
        const o = objs[i]!;
        if (o.kind === 1 && o.x >= ford.x && o.x < ford.x + ford.w && o.y >= ford.y && o.y < ford.y + ford.h) fb.push({ x: o.x + 0.5, y: o.y + 0.5 });
      }
      let fIdx = 0;
      for (const b of fb) {
        const lamp: PropDef['light'] = { xOffPx: 0, yOffPx: -46, radiusPx: 165, intensity: 0.34, phase: fIdx * 1.7 };
        const extra: Array<[string, number, number, number, PropDef['light']?]> = [
          ['swampDock', b.x + 3.2, b.y + 1.8, 0.5],
          ['swampDock', b.x - 3.4, b.y + 2.4, 0.5],
          ['swampLantern', b.x - 2.4, b.y + 2.2, 1.35, lamp],
          ['swampReeds', b.x - 3.6, b.y - 1.4, 1.05],
          ['swampReeds', b.x + 3.8, b.y + 0.6, 1.05],
          ['barrels', b.x + 1.8, b.y + 2.4, 0.35],
          ['crates', b.x - 1.6, b.y + 2.6, 0.45],
        ];
        for (const [sprite, wx, wy, heightH, light] of extra) {
          const heightPx = scalePx(heightH);
          const rx = heightPx * 0.46;
          this.props.push({ mapIndex: -1, wx, wy, depth: (wx + wy) / CELL, sprite, heightPx, shadowRx: rx, shadowRy: rx * 0.39, light });
        }
        fIdx++;
      }
    }
    // ZONE-4: The Burned Granary - charred beams, ash piles, broken fences, burnt carts around the farmsteads (visual only)
    const gr = this.zones.find((z) => z.id === 'm01-granary');
    if (gr) {
      const gb: Array<{ x: number; y: number }> = [];
      for (let i = 0; i < objs.length; i++) {
        const o = objs[i]!;
        if (o.kind === 1 && o.x >= gr.x && o.x < gr.x + gr.w && o.y >= gr.y && o.y < gr.y + gr.h) gb.push({ x: o.x + 0.5, y: o.y + 0.5 });
      }
      for (const b of gb) {
        const extra: Array<[string, number, number, number]> = [
          ['burntBeams', b.x + 2.6, b.y + 2.1, 0.5],
          ['burntAshLarge', b.x - 2.9, b.y + 2.5, 0.35],
          ['burntAshSmall', b.x + 1.5, b.y - 2.3, 0.22],
          ['burntFence', b.x - 3.7, b.y + 0.5, 0.6],
          ['burntFence', b.x - 2.5, b.y + 0.5, 0.6],
          ['burntCart', b.x + 3.7, b.y - 0.7, 1.0],
          ['burntBarrels', b.x - 1.3, b.y + 2.9, 0.4],
          ['burntTreeSmall', b.x - 4.4, b.y - 2.6, 2.4],
        ];
        for (const [sprite, wx, wy, heightH] of extra) {
          const heightPx = scalePx(heightH);
          const tree = sprite.startsWith('burntTree');
          const rx = heightPx * (tree ? 0.34 : 0.46);
          this.props.push({ mapIndex: -1, wx, wy, depth: (wx + wy) / CELL, sprite, heightPx, shadowRx: rx, shadowRy: rx * 0.39 });
        }
      }
    }
    // ZONE-5: Bluff Ridge - rock shelves, boulders, twisted pines and a stone arch around the ridge watchposts
    const bluff = this.zones.find((z) => z.id === 'm01-bluff');
    if (bluff) {
      const bb: Array<{ x: number; y: number }> = [];
      for (let i = 0; i < objs.length; i++) {
        const o = objs[i]!;
        if (o.kind === 1 && o.x >= bluff.x && o.x < bluff.x + bluff.w && o.y >= bluff.y && o.y < bluff.y + bluff.h) bb.push({ x: o.x + 0.5, y: o.y + 0.5 });
      }
      for (const b of bb) {
        const extra: Array<[string, number, number, number]> = [
          ['rockyArch', b.x - 5.2, b.y + 1.6, 2.0],
          ['rockyPeak', b.x + 5.4, b.y - 1.8, 2.6],
          ['rockyRidge', b.x + 4.2, b.y + 2.4, 1.3],
          ['rockyBoulderLarge', b.x - 2.8, b.y + 3.2, 0.5],
          ['rockyBoulder', b.x + 2.4, b.y + 3.4, 0.4],
          ['rockyOutcrop', b.x - 4.6, b.y + 3.6, 0.5],
          ['rockyPine', b.x - 3.2, b.y - 2.8, 3.6],
          ['rockyTwistedPine', b.x + 2.8, b.y - 2.4, 2.3],
          ['rockyPine', b.x + 6.2, b.y + 1.2, 3.4],
        ];
        for (const [sprite, wx, wy, heightH] of extra) {
          const heightPx = scalePx(heightH);
          const tree = sprite === 'rockyPine' || sprite === 'rockyTwistedPine';
          const rx = heightPx * (tree ? 0.34 : 0.46);
          this.props.push({ mapIndex: -1, wx, wy, depth: (wx + wy) / CELL, sprite, heightPx, shadowRx: rx, shadowRy: rx * 0.39 });
        }
      }
    }
    // ZONE-6: Warlord Grok'tar's War-Camp - palisade wings, banner, fire and weapon rack at every warband tent
    const wc = this.zones.find((z) => z.id === 'm01-warcamp');
    if (wc) {
      const wb: Array<{ x: number; y: number }> = [];
      for (let i = 0; i < objs.length; i++) {
        const o = objs[i]!;
        if (o.kind === 1 && o.x >= wc.x && o.x < wc.x + wc.w && o.y >= wc.y && o.y < wc.y + wc.h) wb.push({ x: o.x + 0.5, y: o.y + 0.5 });
      }
      let wi = 0;
      for (const b of wb) {
        const side = wi % 2 === 0 ? -1 : 1;
        const fireLamp: PropDef['light'] = { xOffPx: 0, yOffPx: -44, radiusPx: 190, intensity: 0.4, phase: wi * 1.9 };
        const extra: Array<[string, number, number, number, PropDef['light']?]> = [
          ['campPalisade', b.x + side * 3.6, b.y - 2.6, 1.15],
          ['campPalisade', b.x + side * 4.8, b.y - 2.6, 1.15],
          ['campFire', b.x - side * 2.4, b.y + 2.8, 0.75, fireLamp],
          ['campBanner', b.x + side * 1.8, b.y + 3.2, 1.7],
          ['campWeaponRack', b.x - side * 4.0, b.y + 1.6, 1.15],
          ['campCrates', b.x + side * 3.2, b.y + 1.0, 0.45],
        ];
        for (const [sprite, wx, wy, heightH, light] of extra) {
          const heightPx = scalePx(heightH);
          const rx = heightPx * (sprite === 'campBanner' ? 0.34 : 0.46);
          this.props.push({ mapIndex: -1, wx, wy, depth: (wx + wy) / CELL, sprite, heightPx, shadowRx: rx, shadowRy: rx * 0.39, light });
        }
        wi++;
      }
    }
    // ZONE-7: Whispers in the Fen - lantern posts, duckboards, willows and lilies around the fen hut
    const fen = this.zones.find((z) => z.id === 'm02');
    if (fen) {
      const fb2: Array<{ x: number; y: number }> = [];
      for (let i = 0; i < objs.length; i++) {
        const o = objs[i]!;
        if (o.kind === 1 && o.x >= fen.x && o.x < fen.x + fen.w && o.y >= fen.y && o.y < fen.y + fen.h) fb2.push({ x: o.x + 0.5, y: o.y + 0.5 });
      }
      let fi = 0;
      for (const b of fb2) {
        const extra: Array<[string, number, number, number, boolean?]> = [
          ['swampLantern', b.x - 3.0, b.y + 2.2, 1.35, true],
          ['swampLantern', b.x + 3.2, b.y + 2.6, 1.35, true],
          ['swampLantern', b.x + 5.6, b.y - 0.4, 1.35, true],
          ['swampLantern', b.x - 5.8, b.y - 1.0, 1.35, true],
          ['swampDock', b.x - 2.4, b.y + 3.6, 0.5],
          ['swampDock', b.x + 1.6, b.y + 4.0, 0.5],
          ['swampWillow', b.x - 4.8, b.y - 2.8, 3.7],
          ['swampWillow', b.x + 4.8, b.y - 2.4, 3.5],
          ['swampReeds', b.x - 4.2, b.y + 3.0, 1.05],
          ['swampReeds', b.x + 4.4, b.y + 3.2, 1.05],
          ['swampLilies', b.x - 1.2, b.y + 4.2, 0.2],
          ['swampLilies', b.x + 3.4, b.y + 4.0, 0.2],
          ['swampLog', b.x - 2.6, b.y - 2.6, 0.5],
        ];
        for (const [sprite, wx, wy, heightH, lit] of extra) {
          const heightPx = scalePx(heightH);
          const tree = sprite === 'swampWillow';
          const rx = heightPx * (tree ? 0.34 : 0.46);
          const light: PropDef['light'] | undefined = lit ? { xOffPx: 0, yOffPx: -44, radiusPx: 165, intensity: 0.36, phase: fi * 1.3 + wx * 0.1 } : undefined;
          this.props.push({ mapIndex: -1, wx, wy, depth: (wx + wy) / CELL, sprite, heightPx, shadowRx: rx, shadowRy: rx * 0.39, light });
        }
        fi++;
      }
    }
    // ZONE-8: Nightfall at Ravenwatch - the watchtower (3H) with warm window lights, dead trees and dark pines around it
    const rw = this.zones.find((z) => z.id === 'm03');
    if (rw) {
      const tx = rw.x + rw.w / 2;
      const ty = rw.y + rw.h / 2;
      const towerLight1: PropDef['light'] = { xOffPx: -44, yOffPx: -250, radiusPx: 180, intensity: 0.32, phase: 0.4 };
      const towerLight2: PropDef['light'] = { xOffPx: 68, yOffPx: -160, radiusPx: 155, intensity: 0.28, phase: 1.9 };
      const baseLamp: PropDef['light'] = { xOffPx: 0, yOffPx: -64, radiusPx: 165, intensity: 0.34, phase: 3.2 };
      const rwProps: Array<[string, number, number, number, PropDef['light']?]> = [
        ['watchtower', tx, ty - 1.5, 3.0, towerLight1],
        ['ruinedHouse', tx + 5.2, ty + 2.4, 1.8],
        ['lantern', tx - 2.8, ty + 2.2, 1.15, baseLamp],
        ['deadTree', tx - 6.0, ty - 1.2, 3.8],
        ['deadTree', tx + 6.6, ty - 2.2, 3.4],
        ['deadTree', tx - 3.4, ty + 5.6, 3.6],
        ['deadTree', tx + 3.8, ty + 5.2, 3.2],
        ['rockyTwistedPine', tx - 7.2, ty + 3.4, 2.4],
        ['rockyTwistedPine', tx + 7.4, ty + 3.6, 2.2],
        ['rockyPine', tx - 8.4, ty - 3.8, 3.6],
        ['rockyPine', tx + 8.8, ty - 4.2, 3.4],
        ['rockyBoulderLarge', tx + 2.6, ty + 3.6, 0.5],
        ['rockyBoulder', tx - 4.6, ty + 3.8, 0.4],
        ['rockyRidge', tx - 8.2, ty + 0.6, 1.3],
      ];
      for (const [sprite, wx, wy, heightH, light] of rwProps) {
        const heightPx = scalePx(heightH);
        const tall = sprite === 'deadTree' || sprite === 'rockyPine' || sprite === 'rockyTwistedPine';
        const bld = sprite === 'watchtower' || sprite === 'ruinedHouse';
        const rx = heightPx * (tall ? 0.34 : bld ? 0.62 : 0.46);
        const light2 = sprite === 'watchtower' ? towerLight2 : undefined;
        this.props.push({ mapIndex: -1, wx, wy, depth: (wx + wy) / CELL, sprite, heightPx, shadowRx: rx, shadowRy: rx * 0.39, light, light2 });
      }
    }
    // ZONE-9: The Sunken Sanctum - half-drowned temple: columns standing in water, arch, statue, sarcophagus, braziers and altar basin
    const sanct = this.zones.find((z) => z.id === 'm04');
    if (sanct) {
      const sx = sanct.x + sanct.w / 2;
      const sy = sanct.y + sanct.h / 2;
      const braz1: PropDef['light'] = { xOffPx: 0, yOffPx: -58, radiusPx: 190, intensity: 0.4, phase: 0.7 };
      const braz2: PropDef['light'] = { xOffPx: 0, yOffPx: -58, radiusPx: 190, intensity: 0.4, phase: 2.4 };
      const torch: PropDef['light'] = { xOffPx: 0, yOffPx: -50, radiusPx: 150, intensity: 0.34, phase: 3.9 };
      const m04Props: Array<[string, number, number, number, PropDef['light']?]> = [
        ['templeArch', sx, sy - 5.5, 2.0],
        ['templeStatue', sx - 6.0, sy - 2.4, 1.9],
        ['templeStatue', sx + 6.2, sy - 2.4, 1.9],
        ['templeColumn', sx - 9.2, sy - 0.2, 2.2],
        ['templeColumn', sx + 9.4, sy - 0.2, 2.2],
        ['templeColumn', sx - 3.4, sy + 2.2, 2.1],
        ['templeColumn', sx + 3.6, sy + 2.2, 2.1],
        ['templeBrokenColumn', sx + 12.0, sy + 2.8, 1.0],
        ['templeSarcophagus', sx - 0.2, sy + 4.8, 0.85],
        ['templeBasin', sx, sy + 1.2, 0.55],
        ['templeBrazier', sx - 5.8, sy + 4.2, 1.35, braz1],
        ['templeBrazier', sx + 5.8, sy + 4.2, 1.35, braz2],
        ['templeTorch', sx - 11.4, sy + 4.6, 1.0, torch],
        ['templeSlab', sx - 8.6, sy + 5.8, 0.35],
        ['templeSlab', sx + 8.6, sy + 5.8, 0.35],
        ['templeRubble', sx - 12.4, sy - 4.4, 1.1],
        ['templeRubble', sx + 12.6, sy - 4.4, 1.1],
      ];
      for (const [sprite, wx, wy, heightH, light] of m04Props) {
        const heightPx = scalePx(heightH);
        const rx = heightPx * (sprite === 'templeColumn' || sprite === 'templeBrokenColumn' || sprite === 'templeStatue' || sprite === 'templeArch' ? 0.46 : 0.55);
        this.props.push({ mapIndex: -1, wx, wy, depth: (wx + wy) / CELL, sprite, heightPx, shadowRx: rx, shadowRy: rx * 0.39, light });
      }
    }
    // ZONE-10: Lantern Passage - a chain of lantern posts winding through a tight rock passage, framed by peaks and ridges
    const pass = this.zones.find((z) => z.id === 'm05');
    if (pass) {
      const cx = pass.x + pass.w / 2;
      const cy = pass.y + pass.h / 2;
      for (let i = 0; i < 9; i++) {
        const t = i / 8;
        const wx = cx - 24 + t * 48;
        const wy = cy + Math.sin(t * Math.PI * 2.2) * 5.2;
        const lamp: PropDef['light'] = { xOffPx: 0, yOffPx: -46, radiusPx: 170, intensity: 0.36, phase: i * 1.1 };
        const hp = scalePx(1.35);
        const rx = hp * 0.42;
        this.props.push({ mapIndex: -1, wx, wy, depth: (wx + wy) / CELL, sprite: 'swampLantern', heightPx: hp, shadowRx: rx, shadowRy: rx * 0.39, light: lamp });
        if (i % 2 === 0) {
          const side = i % 4 === 0 ? -1 : 1;
          const rkWx = wx + 1.6;
          const rkWy = wy + side * 4.2;
          const rockSprite = i % 4 === 0 ? 'rockyPeak' : 'rockyRidge';
          const rockH = rockSprite === 'rockyPeak' ? 2.5 : 1.35;
          const rhp = scalePx(rockH);
          const rrx = rhp * 0.46;
          this.props.push({ mapIndex: -1, wx: rkWx, wy: rkWy, depth: (rkWx + rkWy) / CELL, sprite: rockSprite, heightPx: rhp, shadowRx: rrx, shadowRy: rrx * 0.39 });
        }
      }
    }
    // ZONE-11: Greywood Supply - woodcutter camp: log stacks, fire, tents, crates, barrels and tall pines around the three cabins
    const grey = this.zones.find((z) => z.id === 'm06');
    if (grey) {
      const gb: Array<{ x: number; y: number }> = [];
      for (let i = 0; i < objs.length; i++) {
        const o = objs[i]!;
        if (o.kind === 1 && o.x >= grey.x && o.x < grey.x + grey.w && o.y >= grey.y && o.y < grey.y + grey.h) gb.push({ x: o.x + 0.5, y: o.y + 0.5 });
      }
      let gi = 0;
      for (const b of gb) {
        const side = gi % 2 === 0 ? -1 : 1;
        const fireLamp: PropDef['light'] = { xOffPx: 0, yOffPx: -44, radiusPx: 185, intensity: 0.38, phase: gi * 2.2 };
        const extra: Array<[string, number, number, number, PropDef['light']?]> = [
          ['swampLog', b.x + side * 3.4, b.y + 2.2, 0.5],
          ['swampLog', b.x + side * 4.6, b.y + 2.6, 0.5],
          ['swampLog', b.x + side * 3.8, b.y - 2.4, 0.5],
          ['campFire', b.x - side * 2.6, b.y + 3.0, 0.75, fireLamp],
          ['campTentSmall', b.x - side * 4.8, b.y - 1.6, 1.5],
          ['campCrates', b.x + side * 1.8, b.y + 3.4, 0.45],
          ['barrels', b.x - side * 1.4, b.y - 2.8, 0.35],
          ['rockyPine', b.x + side * 6.2, b.y - 3.0, 3.6],
          ['rockyPine', b.x - side * 6.6, b.y + 2.8, 3.4],
        ];
        for (const [sprite, wx, wy, heightH, light] of extra) {
          const heightPx = scalePx(heightH);
          const tall = sprite === 'rockyPine';
          const rx = heightPx * (tall ? 0.34 : 0.46);
          this.props.push({ mapIndex: -1, wx, wy, depth: (wx + wy) / CELL, sprite, heightPx, shadowRx: rx, shadowRy: rx * 0.39, light });
        }
        gi++;
      }
    }
    // ZONE-12: Split Vanguard - forward camp: pavilions, tents, palisade, barricades, banners and fires
    const van = this.zones.find((z) => z.id === 'm07');
    if (van) {
      const vx = van.x + van.w / 2;
      const vy = van.y + van.h / 2;
      const f1: PropDef['light'] = { xOffPx: 0, yOffPx: -44, radiusPx: 190, intensity: 0.4, phase: 0.8 };
      const f2: PropDef['light'] = { xOffPx: 0, yOffPx: -44, radiusPx: 190, intensity: 0.4, phase: 2.7 };
      const vProps: Array<[string, number, number, number, PropDef['light']?]> = [
        ['campTentLarge', vx - 4.2, vy - 3.2, 2.2],
        ['campTentLarge', vx + 4.6, vy - 2.6, 2.2],
        ['campTentSmall', vx - 9.6, vy + 1.6, 1.5],
        ['campTentSmall', vx + 9.8, vy + 2.0, 1.5],
        ['campTentSmall', vx + 0.4, vy + 5.6, 1.5],
        ['campPalisade', vx - 8.2, vy - 6.0, 1.15],
        ['campPalisade', vx - 6.8, vy - 6.0, 1.15],
        ['campPalisade', vx + 7.0, vy - 5.8, 1.15],
        ['campPalisade', vx + 8.4, vy - 5.8, 1.15],
        ['campBarricade', vx - 2.0, vy + 1.6, 0.8],
        ['campBarricade', vx + 3.2, vy + 1.2, 0.8],
        ['campBarricade', vx + 11.4, vy - 0.6, 0.8],
        ['campBanner', vx - 5.4, vy + 2.4, 1.7],
        ['campBanner', vx + 5.8, vy + 2.8, 1.7],
        ['campFire', vx + 0.2, vy - 0.6, 0.75, f1],
        ['campFire', vx - 8.6, vy + 4.4, 0.75, f2],
        ['campWeaponRack', vx + 7.4, vy + 3.8, 1.15],
        ['campBarrels', vx - 1.6, vy - 4.4, 0.35],
        ['campCrates', vx + 2.0, vy - 4.6, 0.45],
        ['campCrates', vx + 9.0, vy + 0.8, 0.45],
      ];
      for (const [sprite, wx, wy, heightH, light] of vProps) {
        const heightPx = scalePx(heightH);
        const tall = sprite === 'campBanner';
        const big = sprite === 'campTentLarge';
        const rx = heightPx * (tall ? 0.34 : big ? 0.58 : 0.46);
        this.props.push({ mapIndex: -1, wx, wy, depth: (wx + wy) / CELL, sprite, heightPx, shadowRx: rx, shadowRy: rx * 0.39, light });
      }
    }
    // ZONE-13: Alder Bridge - bridgehead hamlet: signposts, lanterns, boards, reeds, willows, barrels and crates by the two bridge houses
    const alder = this.zones.find((z) => z.id === 'm08');
    if (alder) {
      const ab: Array<{ x: number; y: number }> = [];
      for (let i = 0; i < objs.length; i++) {
        const o = objs[i]!;
        if (o.kind === 1 && o.x >= alder.x && o.x < alder.x + alder.w && o.y >= alder.y && o.y < alder.y + alder.h) ab.push({ x: o.x + 0.5, y: o.y + 0.5 });
      }
      let ai = 0;
      for (const b of ab) {
        const side = ai % 2 === 0 ? -1 : 1;
        const lamp: PropDef['light'] = { xOffPx: 0, yOffPx: -46, radiusPx: 165, intensity: 0.35, phase: ai * 1.6 };
        const extra: Array<[string, number, number, number, PropDef['light']?]> = [
          ['signpost', b.x + side * 3.8, b.y + 2.2, 1.0],
          ['lantern', b.x - side * 3.2, b.y + 2.4, 1.15, lamp],
          ['swampDock', b.x + side * 4.8, b.y + 0.6, 0.5],
          ['swampDock', b.x + side * 6.0, b.y + 0.2, 0.5],
          ['swampReeds', b.x - side * 5.2, b.y - 1.8, 1.05],
          ['swampReeds', b.x + side * 7.0, b.y - 2.2, 1.05],
          ['swampWillow', b.x - side * 6.4, b.y + 3.2, 3.5],
          ['barrels', b.x - side * 1.8, b.y + 2.6, 0.35],
          ['crates', b.x + side * 1.8, b.y + 2.8, 0.45],
        ];
        for (const [sprite, wx, wy, heightH, light] of extra) {
          const heightPx = scalePx(heightH);
          const tall = sprite === 'swampWillow';
          const rx = heightPx * (tall ? 0.34 : 0.46);
          this.props.push({ mapIndex: -1, wx, wy, depth: (wx + wy) / CELL, sprite, heightPx, shadowRx: rx, shadowRy: rx * 0.39, light });
        }
        ai++;
      }
    }
    // ZONE-14: Ironhide Hunt - hunting grounds: lodge, hunter tent, fire, weapon rack, blinds, tall grass and traps
    const hunt = this.zones.find((z) => z.id === 'm09');
    if (hunt) {
      const hx = hunt.x + hunt.w / 2;
      const hy = hunt.y + hunt.h / 2;
      const fireLamp: PropDef['light'] = { xOffPx: 0, yOffPx: -44, radiusPx: 185, intensity: 0.38, phase: 1.2 };
      const lamp2: PropDef['light'] = { xOffPx: 0, yOffPx: -64, radiusPx: 160, intensity: 0.32, phase: 3.4 };
      const hProps: Array<[string, number, number, number, PropDef['light']?]> = [
        ['timberHouse', hx - 4.8, hy - 2.8, 2.0],
        ['campTentSmall', hx + 4.2, hy - 2.4, 1.5],
        ['campFire', hx, hy + 1.2, 0.75, fireLamp],
        ['lantern', hx + 2.2, hy - 1.4, 1.15, lamp2],
        ['campWeaponRack', hx - 2.8, hy + 2.2, 1.15],
        ['burntFence', hx + 6.4, hy + 1.8, 0.6],
        ['burntFence', hx + 7.6, hy + 1.8, 0.6],
        ['burntFence', hx - 8.2, hy + 1.4, 0.6],
        ['swampReeds', hx + 8.6, hy - 0.8, 1.05],
        ['swampReeds', hx - 7.4, hy - 1.4, 1.05],
        ['swampReeds', hx + 1.6, hy + 4.4, 1.05],
        ['swampReeds', hx + 5.4, hy + 4.8, 1.05],
        ['swampLog', hx - 5.6, hy + 3.4, 0.5],
        ['campBarricade', hx + 9.4, hy + 2.6, 0.8],
        ['barrels', hx - 2.2, hy - 0.6, 0.35],
        ['crates', hx + 1.6, hy + 3.2, 0.45],
        ['rockyBoulderLarge', hx - 9.6, hy + 3.4, 0.5],
        ['rockyTwistedPine', hx + 10.2, hy - 2.6, 2.2],
        ['deadTree', hx - 11.2, hy - 1.2, 3.4],
      ];
      for (const [sprite, wx, wy, heightH, light] of hProps) {
        const heightPx = scalePx(heightH);
        const tall = sprite === 'deadTree' || sprite === 'rockyTwistedPine';
        const bld = sprite === 'timberHouse';
        const rx = heightPx * (tall ? 0.34 : bld ? 0.62 : 0.46);
        this.props.push({ mapIndex: -1, wx, wy, depth: (wx + wy) / CELL, sprite, heightPx, shadowRx: rx, shadowRy: rx * 0.39, light });
      }
    }
    // ZONE-15: Undervault Links - ruined vault entrance: great arch, torch pair, column rows, statues, sarcophagus, slabs and rubble
    const vault = this.zones.find((z) => z.id === 'm10');
    if (vault) {
      const ux = vault.x + vault.w / 2;
      const uy = vault.y + vault.h / 2;
      const t1: PropDef['light'] = { xOffPx: 0, yOffPx: -50, radiusPx: 155, intensity: 0.35, phase: 0.5 };
      const t2: PropDef['light'] = { xOffPx: 0, yOffPx: -50, radiusPx: 155, intensity: 0.35, phase: 2.2 };
      const b1: PropDef['light'] = { xOffPx: 0, yOffPx: -58, radiusPx: 185, intensity: 0.4, phase: 3.7 };
      const uProps: Array<[string, number, number, number, PropDef['light']?]> = [
        ['templeArch', ux, uy - 5.2, 2.2],
        ['templeTorch', ux - 2.8, uy - 4.2, 1.0, t1],
        ['templeTorch', ux + 2.8, uy - 4.2, 1.0, t2],
        ['templeColumn', ux - 5.4, uy - 1.4, 2.2],
        ['templeColumn', ux + 5.4, uy - 1.4, 2.2],
        ['templeColumn', ux - 8.0, uy + 2.6, 2.1],
        ['templeColumn', ux + 8.0, uy + 2.6, 2.1],
        ['templeBrokenColumn', ux - 3.2, uy + 3.2, 1.0],
        ['templeStatue', ux + 3.4, uy + 2.8, 1.45],
        ['templeSarcophagus', ux, uy + 5.2, 0.85],
        ['templeBrazier', ux - 6.0, uy + 5.6, 1.35, b1],
        ['templeSlab', ux - 1.6, uy + 2.4, 0.35],
        ['templeSlab', ux + 1.8, uy + 1.8, 0.35],
        ['templeRubble', ux - 10.2, uy - 2.6, 1.1],
        ['templeRubble', ux + 10.4, uy - 2.2, 1.1],
      ];
      for (const [sprite, wx, wy, heightH, light] of uProps) {
        const heightPx = scalePx(heightH);
        const narrow = sprite === 'templeColumn' || sprite === 'templeBrokenColumn' || sprite === 'templeStatue' || sprite === 'templeArch';
        const rx = heightPx * (narrow ? 0.46 : 0.55);
        this.props.push({ mapIndex: -1, wx, wy, depth: (wx + wy) / CELL, sprite, heightPx, shadowRx: rx, shadowRy: rx * 0.39, light });
      }
    }
    // ZONE-16: Ashbrook Retreat - ash ruins around the three houses and the ring arena of Morvessa (standing stones + braziers)
    const ash = this.zones.find((z) => z.id === 'm11');
    if (ash) {
      const ab: Array<{ x: number; y: number }> = [];
      for (let i = 0; i < objs.length; i++) {
        const o = objs[i]!;
        if (o.kind === 1 && o.x >= ash.x && o.x < ash.x + ash.w && o.y >= ash.y && o.y < ash.y + ash.h) ab.push({ x: o.x + 0.5, y: o.y + 0.5 });
      }
      let hi = 0;
      for (const b of ab) {
        const side = hi % 2 === 0 ? -1 : 1;
        const extra: Array<[string, number, number, number]> = [
          ['burntBeams', b.x + side * 2.8, b.y + 2.4, 0.5],
          ['burntFence', b.x - side * 3.6, b.y + 1.0, 0.6],
          ['burntFence', b.x - side * 4.8, b.y + 1.0, 0.6],
          ['burntAshLarge', b.x + side * 1.2, b.y + 3.0, 0.35],
          ['burntTreeLarge', b.x - side * 5.6, b.y - 2.2, 3.6],
          ['burntTreeSmall', b.x + side * 5.4, b.y - 2.6, 2.4],
          ['templeRubble', b.x + side * 4.2, b.y + 2.8, 1.1],
        ];
        for (const [sprite, wx, wy, heightH] of extra) {
          const heightPx = scalePx(heightH);
          const tall = sprite === 'burntTreeLarge' || sprite === 'burntTreeSmall';
          const rx = heightPx * (tall ? 0.34 : 0.46);
          this.props.push({ mapIndex: -1, wx, wy, depth: (wx + wy) / CELL, sprite, heightPx, shadowRx: rx, shadowRy: rx * 0.39 });
        }
        hi++;
      }
      // Morvessa's arena: ring of standing stones and braziers
      const ax = ash.x + ash.w / 2;
      const ay = ash.y + ash.h / 2 - 2;
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + 0.35;
        const wx = ax + Math.cos(ang) * 8.4;
        const wy = ay + Math.sin(ang) * 6.2;
        const sprite = i % 2 === 0 ? 'templeColumn' : 'rockyPeak';
        const heightH = sprite === 'templeColumn' ? 2.3 : 1.8;
        const heightPx = scalePx(heightH);
        const rx = heightPx * 0.46;
        this.props.push({ mapIndex: -1, wx, wy, depth: (wx + wy) / CELL, sprite, heightPx, shadowRx: rx, shadowRy: rx * 0.39 });
      }
      for (let i = 0; i < 4; i++) {
        const ang = (i / 4) * Math.PI * 2 + 0.9;
        const wx = ax + Math.cos(ang) * 4.2;
        const wy = ay + Math.sin(ang) * 3.1;
        const hp = scalePx(1.35);
        this.props.push({
          mapIndex: -1,
          wx,
          wy,
          depth: (wx + wy) / CELL,
          sprite: 'templeBrazier',
          heightPx: hp,
          shadowRx: hp * 0.46,
          shadowRy: hp * 0.46 * 0.39,
          light: { xOffPx: 0, yOffPx: -58, radiusPx: 190, intensity: 0.4, phase: i * 1.5 },
        });
      }
    }
  }

  private addWaypointSignposts(doc: IsoDocLike): void {
    // TRAIL-1: a signpost at every waypoint/travel crossroads of the act world (visual only; no map/sim changes)
    this.pathWaypoints = 0;
    this.pathSignposts = 0;
    for (const wp of doc.waypoints ?? []) {
      this.pathWaypoints++;
      if (this.pathSignposts >= 24) continue;
      const wx = wp.x + 1.5;
      const wy = wp.y + 0.5;
      const heightPx = scalePx(1.05);
      const rx = heightPx * 0.3;
      this.props.push({
        mapIndex: -2,
        wx,
        wy,
        depth: (wx + wy) / CELL,
        sprite: 'signpost',
        heightPx,
        shadowRx: rx,
        shadowRy: rx * 0.39,
      });
      this.pathSignposts++;
    }
  }

  private buildingForZone(zoneId: string | undefined, hash: number): string {
    const z = zoneId ?? '';
    if (z === 'm01-warcamp' || z === 'm07') return 'campTentLarge';
    if (z === 'm01-willows' || z === 'm02') return hash < 0.55 ? 'cottage' : hash < 0.82 ? 'timberHouse' : 'ruinedHouse';
    if (z === 'm01-granary' || z === 'm11') return hash < 0.6 ? 'burntHouse' : hash < 0.85 ? 'ruinedHouse' : 'cottage';
    if (z === 'm01-bluff' || z === 'm05') return hash < 0.55 ? 'watchtower' : 'cottage';
    if (z === 'm01-ford' || z === 'm08') return hash < 0.5 ? 'timberHouse' : 'cottage';
    if (z === 'm04' || z === 'm10') return 'ruinedHouse';
    if (z === 'm01-outskirts') return hash < 0.4 ? 'timberHouse' : hash < 0.75 ? 'cottage' : 'stable';
    if (z === 'm03') return hash < 0.5 ? 'watchtower' : hash < 0.8 ? 'cottage' : 'ruinedHouse';
    if (z === 'm06' || z === 'm09') return hash < 0.45 ? 'warehouse' : hash < 0.8 ? 'timberHouse' : 'cottage';
    return hash < 0.4 ? 'cottage' : hash < 0.7 ? 'timberHouse' : hash < 0.88 ? 'bakery' : 'ruinedHouse';
  }

  private treeForZone(
    zoneId: string | undefined,
    hash: number,
  ): { sprite: string; heightH: number; isTree?: boolean; light?: PropDef['light'] } {
    const z = zoneId ?? '';
    const h2 = hash2(Math.floor(hash * 1000) + 7, 13);
    const treeH = Math.min(SCALE_STANDARD.treeMax, Math.max(SCALE_STANDARD.treeMin, SCALE_STANDARD.treeMin + h2 * 0.8));
    const fireLight = (phase: number, y: number, r: number, i: number): PropDef['light'] => ({ xOffPx: 0, yOffPx: y, radiusPx: r, intensity: i, phase });
    if (z === 'm01-willows' || z === 'm02') {
      const fenBias = z === 'm02';
      if (hash < (fenBias ? 0.28 : 0.36)) return { sprite: 'swampWillow', heightH: 3.3 + h2 * 0.7, isTree: true };
      if (hash < (fenBias ? 0.4 : 0.48)) return { sprite: 'swampReeds', heightH: 1.05, isTree: false };
      if (hash < (fenBias ? 0.5 : 0.55)) return { sprite: 'swampDock', heightH: 0.5, isTree: false };
      if (hash < (fenBias ? 0.55 : 0.61)) return { sprite: 'swampLilies', heightH: 0.2, isTree: false };
      if (hash < (fenBias ? 0.61 : 0.7)) return { sprite: 'swampLog', heightH: 0.5, isTree: false };
      if (hash < (fenBias ? 0.8 : 0.79)) return { sprite: 'swampLantern', heightH: 1.35, isTree: false, light: fireLight(hash * 5, -44, 160, 0.34) };
      if (hash < 0.89) return { sprite: 'deadTree', heightH: treeH, isTree: true };
      if (hash < 0.95) return { sprite: 'birch', heightH: treeH, isTree: true };
      return { sprite: 'bramble', heightH: 1.0 + h2 * 0.3, isTree: true };
    }
    if (z === 'm01-ford' || z === 'm08') {
      if (hash < 0.2) return { sprite: 'swampReeds', heightH: 1.05, isTree: false };
      if (hash < 0.25) return { sprite: 'swampDock', heightH: 0.5, isTree: false };
      if (hash < 0.3) return { sprite: 'swampLog', heightH: 0.5, isTree: false };
      if (hash < 0.5) return { sprite: 'swampWillow', heightH: 3.3 + h2 * 0.7, isTree: true };
      if (hash < 0.76) return { sprite: 'oak', heightH: treeH, isTree: true };
      if (hash < 0.92) return { sprite: 'birch', heightH: treeH, isTree: true };
      return { sprite: 'bramble', heightH: 1.0 + h2 * 0.3, isTree: true };
    }
    if (z === 'm01-granary' || z === 'm11') {
      if (hash < 0.36) return { sprite: 'burntTreeLarge', heightH: 3.2 + h2 * 0.8, isTree: true };
      if (hash < 0.58) return { sprite: 'burntTreeSmall', heightH: 2.2 + h2 * 0.5, isTree: true };
      if (hash < 0.66) return { sprite: 'burntBeams', heightH: 0.5, isTree: false };
      if (hash < 0.74) return { sprite: 'burntAshLarge', heightH: 0.35, isTree: false };
      if (hash < 0.8) return { sprite: 'burntAshSmall', heightH: 0.22, isTree: false };
      if (hash < 0.86) return { sprite: 'burntFence', heightH: 0.6, isTree: false };
      if (hash < 0.91) return { sprite: 'burntCart', heightH: 1.0, isTree: false };
      if (hash < 0.95) return { sprite: 'burntBarrels', heightH: 0.4, isTree: false };
      return { sprite: 'bramble', heightH: 1.0 + h2 * 0.3, isTree: true };
    }
    if (z === 'm01-bluff' || z === 'm05') {
      if (hash < 0.3) return { sprite: 'rockyPine', heightH: 3.4 + h2 * 0.6, isTree: true };
      if (hash < 0.46) return { sprite: 'rockyTwistedPine', heightH: 2.0 + h2 * 0.6, isTree: true };
      if (hash < 0.52) return { sprite: 'rockyArch', heightH: 2.0, isTree: false };
      if (hash < 0.64) return { sprite: 'rockyPeak', heightH: 2.2 + h2 * 0.6, isTree: false };
      if (hash < 0.78) return { sprite: 'rockyRidge', heightH: 1.3, isTree: false };
      if (hash < 0.86) return { sprite: 'rockyBoulderLarge', heightH: SCALE_STANDARD.rockMax, isTree: false };
      if (hash < 0.93) return { sprite: 'rockyBoulder', heightH: 0.4, isTree: false };
      if (z === 'm05' && hash < 0.97) return { sprite: 'swampLantern', heightH: 1.35, isTree: false, light: fireLight(hash * 5, -44, 165, 0.36) };
      return { sprite: 'rockyOutcrop', heightH: 0.5, isTree: false };
    }
    if (z === 'm01-warcamp' || z === 'm07') {
      if (hash < 0.26) return { sprite: 'campPalisade', heightH: 1.15, isTree: false };
      if (hash < 0.4) return { sprite: 'campBarricade', heightH: 0.8, isTree: false };
      if (hash < 0.5) return { sprite: 'campTentSmall', heightH: 1.5, isTree: false };
      if (hash < 0.57) return { sprite: 'campTentLarge', heightH: 2.2, isTree: false };
      if (hash < 0.66) return { sprite: 'campBanner', heightH: 1.7, isTree: true };
      if (hash < 0.72) return { sprite: 'campFire', heightH: 0.75, isTree: false, light: fireLight(hash * 6, -40, 180, 0.38) };
      if (hash < 0.77) return { sprite: 'campWeaponRack', heightH: 1.15, isTree: false };
      if (hash < 0.87) return { sprite: 'campBarrels', heightH: 0.35, isTree: false };
      if (hash < 0.96) return { sprite: 'campCrates', heightH: 0.45, isTree: false };
      return { sprite: 'oak', heightH: treeH, isTree: true };
    }
    if (z === 'm04' || z === 'm10') {
      if (hash < 0.12) return { sprite: 'templeSarcophagus', heightH: 0.85, isTree: false };
      if (hash < 0.26) return { sprite: 'templeStatue', heightH: 1.8 + h2 * 0.3, isTree: false };
      if (hash < 0.44) return { sprite: 'templeColumn', heightH: 2.0 + h2 * 0.4, isTree: false };
      if (hash < 0.54) return { sprite: 'templeBrokenColumn', heightH: 1.0, isTree: false };
      if (hash < 0.6) return { sprite: 'templeArch', heightH: 2.0, isTree: false };
      if (hash < 0.74) return { sprite: 'templeRubble', heightH: 1.1, isTree: false };
      if (hash < 0.82) return { sprite: 'templeBrazier', heightH: 1.35, isTree: false, light: fireLight(hash * 6, -58, 190, 0.4) };
      if (hash < 0.88) return { sprite: 'templeTorch', heightH: 1.0, isTree: false, light: fireLight(hash * 6, -50, 150, 0.34) };
      if (hash < 0.94) return { sprite: 'templeBasin', heightH: 0.55, isTree: false };
      return { sprite: 'templeSlab', heightH: 0.35, isTree: false };
    }
    if (z === 'm03') {
      if (hash < 0.36) return { sprite: 'rockyPine', heightH: 3.4 + h2 * 0.6, isTree: true };
      if (hash < 0.6) return { sprite: 'deadTree', heightH: treeH, isTree: true };
      if (hash < 0.76) return { sprite: 'oak', heightH: treeH, isTree: true };
      if (hash < 0.88) return { sprite: 'rockyBoulderLarge', heightH: SCALE_STANDARD.rockMax, isTree: false };
      return { sprite: 'bramble', heightH: 1.0 + h2 * 0.3, isTree: true };
    }
    if (z === 'm06' || z === 'm09') {
      if (hash < 0.24) return { sprite: 'rockyPine', heightH: 3.4 + h2 * 0.6, isTree: true };
      if (hash < 0.38) return { sprite: 'rockyTwistedPine', heightH: 2.0 + h2 * 0.6, isTree: true };
      if (hash < 0.52) return { sprite: 'oak', heightH: treeH, isTree: true };
      if (hash < 0.62) return { sprite: 'birch', heightH: treeH, isTree: true };
      if (hash < 0.7) return { sprite: 'swampLog', heightH: 0.5, isTree: false };
      if (hash < 0.78) return { sprite: 'campBarricade', heightH: 0.8, isTree: false };
      if (hash < 0.86) return { sprite: 'campCrates', heightH: 0.45, isTree: false };
      if (hash < 0.94) return { sprite: 'rockyRidge', heightH: 1.3, isTree: false };
      return { sprite: 'rockyBoulder', heightH: 0.4, isTree: false };
    }
    if (z === 'm01-outskirts') {
      if (hash < 0.03) return { sprite: 'fence', heightH: 0.6, isTree: false };
      if (hash < 0.05) return { sprite: 'hayCart', heightH: 0.9, isTree: false };
      if (hash < 0.075) return { sprite: 'grainSacks', heightH: 0.45, isTree: false };
      if (hash < 0.105) return { sprite: 'swampReeds', heightH: 1.05, isTree: false };
      if (hash < 0.4) return { sprite: 'oak', heightH: treeH, isTree: true };
      if (hash < 0.62) return { sprite: 'pine', heightH: treeH, isTree: true };
      if (hash < 0.78) return { sprite: 'birch', heightH: treeH, isTree: true };
      if (hash < 0.88) return { sprite: 'deadTree', heightH: treeH, isTree: true };
      return { sprite: 'bramble', heightH: 1.0 + h2 * 0.3, isTree: true };
    }
    if (hash < 0.42) return { sprite: 'oak', heightH: treeH, isTree: true };
    if (hash < 0.74) return { sprite: 'pine', heightH: treeH, isTree: true };
    if (hash < 0.88) return { sprite: 'deadTree', heightH: treeH, isTree: true };
    if (hash < 0.94) return { sprite: 'birch', heightH: treeH, isTree: true };
    return { sprite: 'bramble', heightH: 1.0 + h2 * 0.3, isTree: true };
  }

  private frameProp(frame: string, zoneId: string | undefined, hash: number): { sprite: string; heightH: number; isTree: boolean; light?: PropDef['light'] } {
    // Town keeps its civilian market dressing for the camp/* frames (war-camp sheets stay in the war zones)
    if (zoneId === 'town' && frame.startsWith('camp/')) {
      if (frame === 'camp/palisade') return { sprite: 'fence', heightH: SCALE_STANDARD.fence, isTree: false };
      if (frame === 'camp/banner') return { sprite: 'signpost', heightH: 1.0, isTree: false };
      if (frame === 'camp/fire') {
        return { sprite: 'lantern', heightH: 0.8, isTree: false, light: { xOffPx: 0, yOffPx: -40, radiusPx: 150, intensity: 0.34, phase: hash * 4 } };
      }
      if (frame === 'camp/crates') return { sprite: 'crates', heightH: 0.45, isTree: false };
      if (frame === 'camp/tent') return { sprite: 'stall', heightH: 1.15, isTree: false };
      if (frame === 'camp/rack') return { sprite: 'weaponRack', heightH: 1.1, isTree: false };
    }
    if (frame === 'camp/palisade') return { sprite: 'campPalisade', heightH: 1.15, isTree: false };
    if (frame === 'camp/banner') return { sprite: 'campBanner', heightH: 1.7, isTree: true };
    if (frame === 'camp/fire') {
      return {
        sprite: 'campFire',
        heightH: 0.75,
        isTree: false,
        light: { xOffPx: 0, yOffPx: -44, radiusPx: 190, intensity: 0.4, phase: hash * 4 },
      };
    }
    if (frame === 'camp/crates') return { sprite: 'campCrates', heightH: 0.45, isTree: false };
    if (frame === 'camp/tent') return hash < 0.5 ? { sprite: 'campTentLarge', heightH: 2.2, isTree: false } : { sprite: 'campTentSmall', heightH: 1.5, isTree: false };
    if (frame === 'camp/rack') return { sprite: 'campWeaponRack', heightH: 1.15, isTree: false };
    if (frame === 'bones/sarcophagus') return { sprite: 'templeSarcophagus', heightH: 0.85, isTree: false };
    if (frame === 'bones/candles') {
      return { sprite: 'templeBrazier', heightH: 1.35, isTree: false, light: { xOffPx: 0, yOffPx: -60, radiusPx: 200, intensity: 0.42, phase: hash * 5 } };
    }
    if (frame === 'bones/skullspike') {
      if (zoneId === 'm04' || zoneId === 'm10') return { sprite: 'templeBrokenColumn', heightH: 1.0, isTree: false };
      return { sprite: 'campBanner', heightH: 1.7, isTree: true };
    }
    if (frame === 'bones/tombstone') return { sprite: 'rockyBoulder', heightH: 0.4, isTree: false };
    if (frame === 'ruins/wall') return { sprite: 'templeRubble', heightH: 1.15, isTree: false };
    if (frame === 'ruins/arch') return { sprite: 'templeArch', heightH: 2.0, isTree: false };
    if (frame === 'ruins/column-broken') return { sprite: 'templeBrokenColumn', heightH: 1.0, isTree: false };
    if (frame === 'rocks/spire') return { sprite: 'rockyPeak', heightH: 2.4, isTree: false };
    if (frame === 'rocks/crystal') return { sprite: 'rockyPeak', heightH: 1.8, isTree: false };
    if (frame === 'rocks/boulder-m') return { sprite: 'rockyBoulderLarge', heightH: SCALE_STANDARD.rockMax, isTree: false };
    if (frame === 'rocks/slab') return { sprite: 'templeSlab', heightH: 0.35, isTree: false };
    if (frame.startsWith('rocks/')) return { sprite: 'rockyBoulder', heightH: SCALE_STANDARD.rockMax, isTree: false };
    if (frame === 'highland/log') return { sprite: 'swampLog', heightH: 0.5, isTree: false };
    if (frame === 'highland/standing-stone') return { sprite: 'templeColumn', heightH: 2.2, isTree: false };
    if (frame === 'highland/oak') return { sprite: 'oak', heightH: 3.4, isTree: true };
    if (frame === 'highland/pine-a' || frame === 'highland/pine-b') return { sprite: 'rockyPine', heightH: 3.6, isTree: true };
    if (frame === 'highland/gorse') return { sprite: 'swampReeds', heightH: 1.05, isTree: false };
    const pick = this.treeForZone(zoneId, hash);
    return { sprite: pick.sprite, heightH: pick.heightH, isTree: pick.isTree ?? true, light: pick.light };
  }

  /** Read-only state for tests/screenshots (no mutation helpers). */
  state(): Record<string, unknown> {
    const sim = this.lastSim;
    const hero = sim?.hero ?? null;
    const heroS = hero ? this.toScreen(sim!.x[hero.id]! / FP, sim!.y[hero.id]! / FP) : null;
    return {
      active: this.active,
      mode: 'iso-main',
      zoneId: this.lastDrawn.zoneId,
      camTile: [Math.round(this.lastCamTileX * 100) / 100, Math.round(this.lastCamTileY * 100) / 100],
      isoZoom: this.isoZoom,
      projection: { tileW: ISO_TILE_W, tileH: ISO_TILE_H, cellTiles: CELL, ratio: '2:1' },
      scale: {
        heroPx: Math.round(H * 10) / 10,
        doorPx: Math.round(H * 10) / 10,
        house2HPx: Math.round(scalePx(SCALE_STANDARD.house)),
        tower3HPx: Math.round(scalePx(SCALE_STANDARD.tower)),
        treeMinPx: Math.round(scalePx(SCALE_STANDARD.treeMin)),
        treeMaxPx: Math.round(scalePx(SCALE_STANDARD.treeMax)),
        fencePx: Math.round(scalePx(SCALE_STANDARD.fence)),
        barrelPx: Math.round(scalePx(SCALE_STANDARD.barrel)),
        standard: SCALE_STANDARD,
      },
      hero: hero ? { tile: [Math.round((sim!.x[hero.id]! / FP) * 100) / 100, Math.round((sim!.y[hero.id]! / FP) * 100) / 100], screen: heroS ? [Math.round(heroS.x), Math.round(heroS.y)] : null, art: 'archer-f', cls: hero.cls, female: hero.female } : null,
      ySort: true,
      shadows: true,
      softEdges: this.edgeMasks.length > 0,
      town: { dressing: this.lastDrawn.townDressing, smoke: this.lastDrawn.smoke, hubNpcs: this.lastDrawn.hubNpcs, teachers: this.lastDrawn.teacherNpcs },
      outskirts: { fields: this.farmFields.length },
      mist: this.lastDrawn.mist,
      ashWind: this.lastDrawn.ashWind,
      night: { active: this.lastDrawn.night, lights: this.lastDrawn.nightLights },
      grass: { tufts: this.lastDrawn.grassTufts, bent: this.lastDrawn.grassBent },
      npcDirections: this.lastDrawn.npcDirections,
      weather: { active: this.lastDrawn.rainy, drops: this.lastDrawn.rainDrops, wind: this.lastDrawn.windGusts, ripples: this.lastDrawn.rainRipples },
      water: { cells: this.lastDrawn.waterCells, ripples: this.lastDrawn.waterRipples },
      paths: { waypoints: this.pathWaypoints, signposts: this.pathSignposts },
      bubbles: { active: this.bubbleState.active.length, shown: this.bubbleState.shown, last: this.bubbleState.lastText },
      lighting: { vignette: Boolean(this.vignetteCanvas), heroLightRadiusPx: Math.round(HERO_LIGHT_RADIUS_PX), warmLights: this.lastDrawn.lights, heroRim: true },
      drawn: { tiles: this.lastDrawn.tiles, props: this.lastDrawn.props, enemies: this.lastDrawn.enemies, npcs: this.lastDrawn.npcs, mercs: this.lastDrawn.mercs },
      mercs: { hired: sim ? partyMercIds(sim).length : 0, activeBonds: sim ? activeMercBonds(sim) : [] },
      art0101: {
        sprites: ART_0101.size,
        textures: ART_0101_TEXTURES.length,
        props: this.lastDrawn.art0101Props,
        used: this.lastDrawn.art0101Sprites,
      },
      art: (() => {
        let ready = 0;
        for (const rec of this.imgs.values()) if (rec.ready) ready++;
        return { ready, total: this.imgs.size };
      })(),
    };
  }

  // ---------------------------------------------------------------- projection

  private updateCamera(frame: IsoFrame): void {
    const zoom = clamp(frame.zoom, 0.7, 2.4);
    this.isoZoom = zoom;
    this.lastViewW = frame.viewW;
    this.lastViewH = frame.viewH;
    const cx = (frame.camX + frame.viewW / 2) / (frame.zoom * TILE);
    const cy = (frame.camY + frame.viewH / 2) / (frame.zoom * TILE);
    this.lastCamTileX = cx;
    this.lastCamTileY = cy;
    const camIso = gridToIso(cx / CELL, cy / CELL);
    this.camIsoX = camIso.x;
    this.camIsoY = camIso.y;
  }

  private toScreen(wx: number, wy: number): { x: number; y: number } {
    const iso = gridToIso(wx / CELL, wy / CELL);
    return {
      x: (iso.x - this.camIsoX) * this.isoZoom + this.lastViewW / 2,
      y: (iso.y - this.camIsoY) * this.isoZoom + this.lastViewH / 2,
    };
  }

  private toTile(sx: number, sy: number): [number, number] {
    const ix = (sx - this.lastViewW / 2) / this.isoZoom + this.camIsoX;
    const iy = (sy - this.lastViewH / 2) / this.isoZoom + this.camIsoY;
    const g = isoToGrid(ix, iy);
    return [g.gx * CELL, g.gy * CELL];
  }

  private tileScreen(tx: number, ty: number): [number, number] {
    const s = this.toScreen(tx, ty);
    return [s.x, s.y];
  }

  private pointScreenInto(fx: number, fy: number, out: [number, number]): [number, number] {
    const s = this.toScreen(fx / FP, fy / FP);
    out[0] = s.x;
    out[1] = s.y;
    return out;
  }

  private pointScreen(fx: number, fy: number): [number, number] {
    return this.pointScreenInto(fx, fy, [0, 0]);
  }

  private unitScreen(i: number): [number, number] | null {
    const sim = this.lastSim;
    if (!sim || i < 0 || i >= sim.count) return null;
    const s = this.toScreen(sim.x[i]! / FP, sim.y[i]! / FP);
    const pad = 80;
    if (s.x < -pad || s.y < -pad || s.x > this.lastViewW + pad || s.y > this.lastViewH + pad) return null;
    return [s.x, s.y];
  }

  private viewTiles(): { x0: number; y0: number; x1: number; y1: number } {
    const corners: Array<[number, number]> = [
      [0, 0],
      [this.lastViewW, 0],
      [this.lastViewW, this.lastViewH],
      [0, this.lastViewH],
    ];
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    for (const [sx, sy] of corners) {
      const [tx, ty] = this.toTile(sx, sy);
      x0 = Math.min(x0, tx);
      y0 = Math.min(y0, ty);
      x1 = Math.max(x1, tx);
      y1 = Math.max(y1, ty);
    }
    return { x0, y0, x1, y1 };
  }

  // ---------------------------------------------------------------- frame draw

  draw(frame: IsoFrame): void {
    if (!this.active || !this.doc) return;
    const { sim, map } = frame;
    const ctx = this.ctx;
    this.lastSim = sim;
    this.updateCamera(frame);
    if (!this.vignetteCanvas || this.vignetteCanvas.width !== Math.round(this.viewW * this.dpr)) this.buildVignette();
    const W = this.viewW;
    const Hh = this.viewH;
    const z = this.isoZoom;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.fillStyle = '#0c100b';
    ctx.fillRect(0, 0, W, Hh);
    this.drawTerrain(map, ctx);

    const tSec = performance.now() / 1000;
    this.updateBubbles(sim, tSec);
    const squadG: Array<[number, number]> = [];
    for (let i = 0; i < sim.count; i++) {
      if (i !== 0 && (sim.team[i] ?? 1) !== 0) continue;
      if (sim.cb.hp[i]! <= 0 || sim.hidden[i] === 1) continue;
      squadG.push([sim.x[i]! / FP, sim.y[i]! / FP]);
    }
    const grassStats = this.drawGrass(tSec, squadG);
    const lights: LightDef[] = [];
    const items: DrawItem[] = [];
    let npcDirections = 0;
    let hubNpcCount = 0;
    let teacherNpcCount = 0;
    let mercDrawn = 0;
    let order = 0;
    const marginX = 460;
    const marginTop = 560;
    const marginBot = 380;

    // --- props in view
    const mapObjs = map.objects;
    for (const p of this.props) {
      const s = this.toScreen(p.wx, p.wy);
      if (s.x < -marginX || s.x > W + marginX || s.y < -marginTop || s.y > Hh + marginBot) continue;
      const mo = mapObjs[p.mapIndex];
      if (mo?.destroyed) continue;
      items.push({ depth: p.depth, order: order++, type: 'prop', sx: s.x, sy: s.y, prop: p });
      const fl = z;
      if (p.light) {
        const l = p.light;
        lights.push({ wx: p.wx, wy: p.wy, xOffPx: l.xOffPx * fl, yOffPx: l.yOffPx * fl, radiusPx: l.radiusPx * fl, intensity: l.intensity, pulse: 0.08, speed: 1.8, phase: l.phase });
      }
      if (p.light2) {
        const l = p.light2;
        lights.push({ wx: p.wx, wy: p.wy, xOffPx: l.xOffPx * fl, yOffPx: l.yOffPx * fl, radiusPx: l.radiusPx * fl, intensity: l.intensity, pulse: 0.07, speed: 2.2, phase: l.phase });
      }
    }

    // --- units: hero, enemies, town NPCs
    const k = FP;
    const ix = frame.prevX;
    const iy = frame.prevY;
    const posX = (i: number): number => {
      const cur = sim.x[i]!;
      const prev = ix[i] ?? cur;
      const d = Math.abs(cur - prev);
      const v = d > 12 * k ? cur : prev + (cur - prev) * frame.alpha;
      return v;
    };
    const posY = (i: number): number => {
      const cur = sim.y[i]!;
      const prev = iy[i] ?? cur;
      const d = Math.abs(cur - prev);
      const v = d > 12 * k ? cur : prev + (cur - prev) * frame.alpha;
      return v;
    };

    for (let i = 1; i < sim.count; i++) {
      if (sim.team[i] === 0) continue;
      if (sim.cb.hp[i]! <= 0) continue;
      if (sim.hidden[i] === 1) continue;
      const px = posX(i) / k;
      const py = posY(i) / k;
      const s = this.toScreen(px, py);
      if (s.x < -marginX || s.x > W + marginX || s.y < -marginTop || s.y > Hh + marginBot) continue;
      const fam = sim.cb.family[i] || '';
      const art = this.enemyArtFor(fam);
      const img = this.enemyImg(art);
      const boss = BOSS_FAMILIES.has(fam);
      const elite = (sim.cb.bossMods?.[i]?.length ?? 0) > 0 || (sim.cb.tier?.[i] ?? 1) >= 3;
      const heightPx = H * (boss ? 1.75 : elite ? 1.28 : 1.04);
      items.push({
        depth: isoDepth(px / CELL, py / CELL),
        order: order++,
        type: 'enemy',
        sx: s.x,
        sy: s.y,
        unit: i,
        heightPx,
        hp: sim.cb.hp[i]!,
        hpMax: sim.cb.hpMax[i]!,
        sneak: !img?.ready,
      });
    }

    const heroWx = sim.hero ? posX(sim.hero.id) / k : NaN;
    const heroWy = sim.hero ? posY(sim.hero.id) / k : NaN;
    // town NPCs
    for (const town of sim.towns) {
      for (const npc of town.def.npcs ?? []) {
        const s = this.toScreen(npc.x + 0.5, npc.y + 0.5);
        if (s.x < -240 || s.x > W + 240 || s.y < -380 || s.y > Hh + 280) continue;
        const sprite = this.npcSpriteFor(npc.id ?? '', npc.name ?? '');
        items.push({
          depth: isoDepth((npc.x + 0.5) / CELL, (npc.y + 0.5) / CELL),
          order: order++,
          type: 'npc',
          sx: s.x,
          sy: s.y,
          npcSprite: sprite,
          label: npc.name,
          wx: npc.x + 0.5,
          wy: npc.y + 0.5,
        });
      }
      // TEACHERS: hub NPCs stand in the settlements too (skill teachers at the sanctum, smith, keepers, guards)
      for (const hub of town.hubNpcs ?? []) {
        const hs = this.toScreen(hub.x + 0.5, hub.y + 0.5);
        if (hs.x < -240 || hs.x > W + 240 || hs.y < -380 || hs.y > Hh + 280) continue;
        const isTeacher = hub.role === 'teacher';
        hubNpcCount++;
        if (isTeacher) teacherNpcCount++;
        items.push({
          depth: isoDepth((hub.x + 0.5) / CELL, (hub.y + 0.5) / CELL),
          order: order++,
          type: 'npc',
          sx: hs.x,
          sy: hs.y,
          npcSprite: this.hubNpcSprite(hub.role, hub.name),
          label: hub.name,
          wx: hub.x + 0.5,
          wy: hub.y + 0.5,
          teacher: isTeacher,
          guide: isTeacher || hub.role === 'guard' || hub.role === 'priest',
        });
      }
    }

    // loot bags + gold piles
    const cb = sim.cb;
    for (let b = 0; b < cb.bI.length; b++) {
      if (!cb.bI[b]) continue;
      const wx = cb.bX[b]! / k;
      const wy = cb.bY[b]! / k;
      const s = this.toScreen(wx, wy);
      if (s.x < -120 || s.x > W + 120 || s.y < -160 || s.y > Hh + 120) continue;
      items.push({ depth: isoDepth(wx / CELL, wy / CELL), order: order++, type: 'chest', sx: s.x, sy: s.y });
    }
    for (let g = 0; g < cb.sG.length; g++) {
      if (!cb.sG[g]) continue;
      const wx = cb.sX[g]! / k;
      const wy = cb.sY[g]! / k;
      const s = this.toScreen(wx, wy);
      if (s.x < -80 || s.x > W + 80 || s.y < -120 || s.y > Hh + 80) continue;
      items.push({ depth: isoDepth(wx / CELL, wy / CELL), order: order++, type: 'loot', sx: s.x, sy: s.y });
    }

    // hero
    const hero = sim.hero;
    if (hero) {
      const hid = hero.id;
      const px = posX(hid) / k;
      const py = posY(hid) / k;
      const ddx = (posX(hid) - (ix[hid] ?? sim.x[hid]!)) / k;
      const ddy = (posY(hid) - (iy[hid] ?? sim.y[hid]!)) / k;
      const moving = sim.moving?.[hid] === 1 || Math.hypot(ddx, ddy) > 0.004;
      const s = this.toScreen(px, py);
      items.push({
        depth: isoDepth(px / CELL, py / CELL),
        order: order++,
        type: 'hero',
        sx: s.x,
        sy: s.y,
        moving,
        vx: ddx,
        vy: ddy,
      });
    }

    // Q33: party mercenaries (hero + up to 2, friends may serve together) are visible in the iso world
    if (hero) {
      const hid = hero.id;
      for (const mid of partyMercIds(sim)) {
        if (mid === hid || sim.cb.hp[mid]! <= 0) continue;
        const px = posX(mid) / k;
        const py = posY(mid) / k;
        const s = this.toScreen(px, py);
        if (s.x < -240 || s.x > W + 240 || s.y < -380 || s.y > Hh + 280) continue;
        const idx = mercRosterIndex(sim, mid);
        const sprite = idx === 0 ? 'guard' : idx === 1 ? 'blacksmith' : idx === 2 ? 'hunter' : idx === 3 ? 'scribe' : 'guard';
        mercDrawn++;
        items.push({
          depth: isoDepth(px / CELL, py / CELL),
          order: order++,
          type: 'npc',
          sx: s.x,
          sy: s.y,
          npcSprite: sprite,
          label: idx >= 0 ? mercRosterName(idx) : '',
          wx: px,
          wy: py,
        });
      }
    }

    // --- ground shadows first
    for (const it of items) {
      if (it.type === 'prop' && it.prop) {
        const p = it.prop;
        this.drawShadow(it.sx, it.sy - 4 * z, p.shadowRx * z, p.shadowRy * z, 0.42);
      } else if (it.type === 'enemy' || it.type === 'npc' || it.type === 'hero') {
        const hh = it.type === 'hero' ? H : (it.heightPx ?? H);
        this.drawShadow(it.sx, it.sy + 1, hh * 0.24 * z, hh * 0.11 * z, 0.46);
      } else if (it.type === 'chest' || it.type === 'loot') {
        this.drawShadow(it.sx, it.sy, 12 * z, 6 * z, 0.4);
      }
    }

    items.sort((a, b) => a.depth - b.depth || a.order - b.order);
    const smokes: Array<{ x: number; yTop: number; seed: number }> = [];

    for (const it of items) {
      if (it.type === 'prop' && it.prop) {
        const p = it.prop;
        const cv = this.propSprite(p.sprite, p.heightPx);
        if (cv) {
          const w = cv.width * z;
          const h = cv.height * z;
          ctx.drawImage(cv, it.sx - w / 2, it.sy - h, w, h);
          if (TWN_SMOKE.has(p.sprite)) smokes.push({ x: it.sx, yTop: it.sy - h + 6 * z, seed: p.wx * 0.37 + p.wy * 0.53 });
        }
      } else if (it.type === 'hero') {
        const moving = Boolean(it.moving);
        const vx = it.vx ?? 0;
        const vy = it.vy ?? 0;
        const svx = vx - vy;
        const svy = (vx + vy) * 0.5;
        if (moving) this.heroRow = sectorForScreenVector(svx, svy);
        const row = this.heroRow;
        const phase = ((sim.tick + frame.alpha) / 2) % 8;
        const frameIdx = moving ? Math.floor(phase) % 8 : 0;
        const cv = this.heroFrameCanvas(moving, frameIdx, row);
        if (cv) {
          const cell = HERO_CELL * HERO_SCALE * z;
          const hx = it.sx - cell / 2;
          const hy = it.sy - HERO_BASELINE * HERO_SCALE * z;
          const tint = this.heroTintCanvas(moving, frameIdx, row);
          if (tint) {
            ctx.save();
            ctx.globalAlpha = 0.62;
            ctx.drawImage(tint, hx - 1.5 * z, hy - 3.5 * z, cell, cell);
            ctx.drawImage(tint, hx + 1.5 * z, hy - 2.5 * z, cell, cell);
            ctx.restore();
          }
          ctx.drawImage(cv, hx, hy, cell, cell);
        }
      } else if (it.type === 'enemy') {
        const fam = sim.cb.family[it.unit!] || '';
        const art = this.enemyArtFor(fam);
        const img = this.enemyImg(art);
        const hh = (it.heightPx ?? H) * z;
        if (img?.ready) {
          const w = hh * (img.w / img.h);
          // face the hero by flipping when the hero is to the left
          const flip = it.sx > W / 2 + 40 && sim.hero && sim.x[sim.hero.id]! < sim.x[it.unit!]!;
          if (flip) {
            ctx.save();
            ctx.translate(it.sx, 0);
            ctx.scale(-1, 1);
            ctx.drawImage(img.el, -w / 2, it.sy - hh, w, hh);
            ctx.restore();
          } else {
            ctx.drawImage(img.el, it.sx - w / 2, it.sy - hh, w, hh);
          }
        } else {
          // placeholder silhouette while the Muse sprite decodes
          ctx.fillStyle = 'rgba(54,34,30,0.85)';
          ctx.beginPath();
          ctx.ellipse(it.sx, it.sy - hh * 0.45, hh * 0.16, hh * 0.4, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        const hp = it.hp ?? 0;
        const hpMax = it.hpMax ?? 1;
        const boss = BOSS_FAMILIES.has(fam);
        if (hp < hpMax || boss) {
          const bw = boss ? 86 * z : 46 * z;
          const by = it.sy - hh - 12 * z;
          ctx.fillStyle = 'rgba(12,8,6,0.8)';
          ctx.fillRect(it.sx - bw / 2, by, bw, 5);
          ctx.fillStyle = boss ? '#c2452d' : '#a83a2a';
          ctx.fillRect(it.sx - bw / 2 + 1, by + 1, (bw - 2) * clamp(hp / hpMax, 0, 1), 3);
        }
      } else if (it.type === 'npc') {
        const cv = this.npcSprite(it.npcSprite ?? 'guard');
        const hh = H * 0.95 * z;
        if (cv) {
          const w = cv.width * (hh / cv.height);
          ctx.drawImage(cv, it.sx - w / 2, it.sy - hh, w, hh);
        }
        const near = Number.isFinite(heroWx) && Math.hypot(heroWx - (it.wx ?? 0), heroWy - (it.wy ?? 0)) < 7;
        if (it.label && near) {
          ctx.font = `${Math.round(11 * Math.min(1.3, z))}px Georgia, serif`;
          ctx.textAlign = 'center';
          ctx.fillStyle = 'rgba(10,8,6,0.75)';
          ctx.fillText(it.label, it.sx + 1, it.sy - hh - 7);
          ctx.fillStyle = it.teacher ? '#f2d27a' : '#ecdcb8';
          ctx.fillText(it.label, it.sx, it.sy - hh - 8);
        }
        // TEACHERS: only guide NPCs (teachers / watch / priest) point toward the selected quest's goal
        if (near && it.guide && frame.goal) {
          const gs = this.toScreen(frame.goal.x, frame.goal.y);
          const dx = gs.x - it.sx;
          const dy = gs.y - it.sy;
          if (Math.hypot(dx, dy) > 30 * z) {
            const ang = Math.atan2(dy, dx);
            const ax = it.sx + Math.cos(ang) * 26 * z;
            const ay = it.sy - hh - 22 * z + Math.sin(ang) * 10 * z;
            ctx.save();
            ctx.translate(ax, ay);
            ctx.rotate(ang);
            ctx.fillStyle = 'rgba(16,10,6,0.72)';
            ctx.beginPath();
            ctx.arc(0, 0, 9 * z, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = it.teacher ? '#ffd978' : '#c9b98e';
            ctx.beginPath();
            ctx.moveTo(6 * z, 0);
            ctx.lineTo(-4 * z, -4.5 * z);
            ctx.lineTo(-1.5 * z, 0);
            ctx.lineTo(-4 * z, 4.5 * z);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
            npcDirections++;
          }
        }
      } else if (it.type === 'chest') {
        const cv = this.propSprite('chest', scalePx(0.35));
        if (cv) {
          const w = cv.width * z;
          const h = cv.height * z;
          ctx.drawImage(cv, it.sx - w / 2, it.sy - h, w, h);
        }
      } else if (it.type === 'loot') {
        ctx.fillStyle = '#e8b13a';
        ctx.beginPath();
        ctx.ellipse(it.sx, it.sy, 7 * z, 4 * z, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff2b0';
        ctx.beginPath();
        ctx.ellipse(it.sx - 2 * z, it.sy - 1 * z, 2.5 * z, 1.4 * z, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Q34: combat speech bubbles over party units
    this.drawBubbles(ctx, sim, W, z, tSec);

    // ZONE-0: soft chimney smoke above Thornwick houses
    for (const sm of smokes) this.drawSmoke(sm.x, sm.yTop, z, sm.seed, tSec);

    // quest goal marker: pulsing golden ring + faint spirit beam
    if (frame.goal) {
      const gs = this.toScreen(frame.goal.x, frame.goal.y);
      if (gs.x > -80 && gs.x < W + 80 && gs.y > -160 && gs.y < Hh + 80) {
        const pulse = 0.5 + 0.5 * Math.sin(tSec * 3.4);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = `rgba(255,214,110,${0.55 + 0.35 * pulse})`;
        ctx.lineWidth = 2.5 * z;
        ctx.beginPath();
        ctx.ellipse(gs.x, gs.y, (26 + 4 * pulse) * z, (13 + 2 * pulse) * z, 0, 0, Math.PI * 2);
        ctx.stroke();
        const beam = ctx.createLinearGradient(gs.x, gs.y - 120 * z, gs.x, gs.y);
        beam.addColorStop(0, 'rgba(255,214,110,0)');
        beam.addColorStop(1, `rgba(255,214,110,${0.18 + 0.1 * pulse})`);
        ctx.fillStyle = beam;
        ctx.fillRect(gs.x - 7 * z, gs.y - 120 * z, 14 * z, 120 * z);
        ctx.restore();
      }
    }

    const drawnProps = items.filter((it) => it.type === 'prop');
    const camZone = this.zoneAt(this.lastCamTileX, this.lastCamTileY);
    const misty = camZone === 'm01-willows' || camZone === 'm02' || camZone === 'm01-bluff' || camZone === 'm05' || camZone === 'm01-ford';
    const ashy = camZone === 'm01-granary' || camZone === 'm11';
    const night = camZone === 'm03' || camZone === 'm05';
    const rainy = camZone === 'm01-ford';
    const used0101 = new Set<string>();
    for (const it of drawnProps) if (it.prop && ART_0101.has(it.prop.sprite)) used0101.add(it.prop.sprite);
    const weather = rainy ? this.drawWeather(tSec, W, Hh, z) : { drops: 0, gusts: 0, ripples: 0 };
    this.lastDrawn = {
      tiles: this.lastTileCount,
      props: drawnProps.length,
      enemies: items.filter((it) => it.type === 'enemy').length,
      npcs: items.filter((it) => it.type === 'npc').length,
      lights: lights.length,
      art0101Props: drawnProps.filter((it) => it.prop && ART_0101.has(it.prop.sprite)).length,
      smoke: smokes.length,
      grassTufts: grassStats.tufts,
      grassBent: grassStats.bent,
      townDressing: drawnProps.filter((it) => it.prop && it.prop.mapIndex < 0).length,
      mist: misty,
      ashWind: ashy,
      night,
      hubNpcs: hubNpcCount,
      teacherNpcs: teacherNpcCount,
      npcDirections,
      mercs: mercDrawn,
      rainy,
      rainDrops: weather.drops,
      windGusts: weather.gusts,
      rainRipples: weather.ripples,
      waterCells: this.waterCells.length,
      waterRipples: 0,
      nightLights: lights.length,
      art0101Sprites: [...used0101].sort(),
      zoneId: frame.zoneId,
    };
    // E5 lighting: multiply vignette (hero light circle 2.5H), then additive warm pools.
    if (this.vignetteCanvas) {
      ctx.globalCompositeOperation = 'multiply';
      ctx.drawImage(this.vignetteCanvas, 0, 0, W, Hh);
      ctx.globalCompositeOperation = 'source-over';
    }
    // NIGHT-FIRE: in night zones the scene is cold/desaturated and only fire/lantern pools stay warm
    if (night) {
      const hs = this.heroScreenPos(sim);
      this.applyNightLayer(ctx, hs, lights, W, Hh, z);
    }
    this.drawWarmLights(ctx, lights, tSec, W, Hh);
    ctx.globalCompositeOperation = 'source-over';
    if (misty) this.drawMist(tSec, W, Hh, z);
    if (ashy) this.drawAshWind(tSec, W, Hh, z);
    this.lastDrawn.waterRipples = this.drawWaterLife(tSec, W, Hh, z).ripples;
  }

  // Q34: detect key combat moments for party units and queue short throttled speech bubbles
  private updateBubbles(sim: Sim, tSec: number): void {
    const bs = this.bubbleState;
    bs.active = bs.active.filter((b) => b.until > tSec);
    const hero = sim.hero;
    if (!hero) return;
    const hp = sim.cb.hp;
    const hpMax = sim.cb.hpMax;
    const k = FP;
    const party: number[] = [hero.id];
    for (const id of partyMercIds(sim)) if (id !== hero.id && hp[id]! > 0) party.push(id);
    const near: number[] = party.map(() => 999);
    for (let i = 0; i < sim.count; i++) {
      if ((sim.team[i] ?? 1) === 0) continue;
      if (hp[i]! <= 0 || sim.hidden[i] === 1) continue;
      const ex = sim.x[i]! / k;
      const ey = sim.y[i]! / k;
      for (let u = 0; u < party.length; u++) {
        const id = party[u]!;
        if (hp[id]! <= 0) continue;
        const d = Math.hypot(sim.x[id]! / k - ex, sim.y[id]! / k - ey);
        if (d < near[u]!) near[u] = d;
      }
    }
    const inCombat = near.some((d) => d < 6);
    let deadAlly = false;
    let heavyUnit = -1;
    let heavyRatio = 0;
    for (const id of party) {
      const cur = hp[id]!;
      const prev = bs.prevHp.get(id);
      if (prev !== undefined && prev > 0 && cur <= 0) deadAlly = true;
      if (prev !== undefined && prev > cur && cur > 0) {
        const ratio = (prev - cur) / Math.max(1, hpMax[id] ?? 1);
        if (ratio > heavyRatio) {
          heavyRatio = ratio;
          heavyUnit = id;
        }
      }
    }
    const combatStart = inCombat && !bs.inCombat;
    if (inCombat) bs.armedVictory = true;
    const victory = !inCombat && bs.armedVictory;
    bs.inCombat = inCombat;

    const speak = (unit: number, kind: string): void => {
      if (tSec - bs.lastGlobal < 4.5) return;
      if ((bs.nextAt.get(unit) ?? -99) > tSec) return;
      if (bs.active.length >= 2) return;
      const pools: Record<string, string[]> = {
        combat: ['Steel to the front!', 'Hold the line!', "They're on us!", 'Crossbows up!', 'For Thornwick!'],
        heavy: ["Gah! Armor's dented!", 'That one bit deep!', "I'm still standing!", 'Not today, brute!'],
        ally: ['They got one of ours!', 'Rest now, friend.', "We'll avenge that!"],
        victory: ["That's the last of them!", 'The field is ours.', 'Well fought!', 'Breathe. We won.'],
      };
      const pool = pools[kind] ?? pools.combat!;
      const line = pool[(bs.shown + unit * 3 + kind.length) % pool.length]!;
      bs.active.push({ unit, text: line, until: tSec + 3.2, kind });
      bs.lastGlobal = tSec;
      bs.nextAt.set(unit, tSec + 10);
      bs.shown++;
      bs.lastText = line;
    };
    const mercFirst = party.length > 1 ? party[1]! : party[0]!;
    if (deadAlly) speak(mercFirst, 'ally');
    else if (heavyUnit >= 0 && heavyRatio >= 0.18) speak(heavyUnit, 'heavy');
    else if (combatStart) {
      const idx = near.findIndex((d) => d < 6);
      const speaker = party[idx] ?? party[0]!;
      speak(party.length > 1 && speaker === party[0] ? mercFirst : speaker, 'combat');
    } else if (victory) {
      bs.armedVictory = false;
      speak(party.length > 1 ? mercFirst : party[0]!, 'victory');
    }
    for (const id of party) bs.prevHp.set(id, hp[id]!);
  }

  private drawBubbles(ctx: CanvasRenderingContext2D, sim: Sim, W: number, z: number, tSec: number): void {
    const bs = this.bubbleState;
    if (bs.active.length === 0) return;
    const fs = Math.max(11, Math.round(12 * Math.min(1.15, z)));
    ctx.save();
    ctx.font = `${fs}px "Segoe UI", Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const b of bs.active) {
      if (b.unit >= sim.count) continue;
      if (sim.cb.hp[b.unit]! <= 0) continue;
      const s = this.toScreen(sim.x[b.unit]! / FP, sim.y[b.unit]! / FP);
      const maxW = Math.min(210, Math.round(W * 0.46));
      const words = b.text.split(' ');
      const lines: string[] = [];
      let cur = '';
      for (const w of words) {
        const t = cur ? `${cur} ${w}` : w;
        if (cur && ctx.measureText(t).width > maxW) {
          lines.push(cur);
          cur = w;
        } else cur = t;
      }
      if (cur) lines.push(cur);
      const lh = Math.round(fs * 1.28);
      const tw = Math.max(...lines.map((l) => ctx.measureText(l).width));
      const bw = tw + 18;
      const bh = lines.length * lh + 12;
      const bx = Math.max(6, Math.min(W - bw - 6, s.x - bw / 2));
      const hh = H * 1.05 * z;
      const by = Math.max(24, s.y - hh - bh - 16 * z);
      const alpha = Math.max(0, Math.min(1, (b.until - tSec) / 0.4));
      ctx.globalAlpha = alpha;
      // rounded bubble with a small tail pointing at the unit
      const r = 7;
      ctx.beginPath();
      ctx.moveTo(bx + r, by);
      ctx.lineTo(bx + bw - r, by);
      ctx.quadraticCurveTo(bx + bw, by, bx + bw, by + r);
      ctx.lineTo(bx + bw, by + bh - r);
      ctx.quadraticCurveTo(bx + bw, by + bh, bx + bw - r, by + bh);
      ctx.lineTo(s.x + 7, by + bh);
      ctx.lineTo(s.x, by + bh + 7);
      ctx.lineTo(s.x - 7, by + bh);
      ctx.lineTo(bx + r, by + bh);
      ctx.quadraticCurveTo(bx, by + bh, bx, by + bh - r);
      ctx.lineTo(bx, by + r);
      ctx.quadraticCurveTo(bx, by, bx + r, by);
      ctx.closePath();
      ctx.fillStyle = 'rgba(18,12,8,0.84)';
      ctx.fill();
      ctx.strokeStyle = b.kind === 'victory' ? 'rgba(242,210,122,0.75)' : 'rgba(236,220,184,0.5)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = b.kind === 'victory' ? '#ffe2a0' : '#f4ead2';
      for (let i = 0; i < lines.length; i++) {
        ctx.fillText(lines[i]!, bx + bw / 2, by + 8 + lh / 2 + i * lh);
      }
    }
    ctx.restore();
  }

  // WATER LIFE: gentle ambient ripple rings on visible river/swamp water cells in every zone with water
  private drawWaterLife(t: number, W: number, H: number, z: number): { ripples: number } {
    const ctx = this.ctx;
    const wc = this.waterCells;
    if (wc.length === 0) return { ripples: 0 };
    let ripples = 0;
    ctx.save();
    ctx.lineWidth = 1.1 * z;
    for (let i = 0; i < wc.length && ripples < 18; i++) {
      const w = wc[i]!;
      const h = hash2(i * 19 + 3, 83);
      if (h > 0.88) continue;
      const cx = w.x + (h - 0.45) * 70 * z;
      const cy = w.y + (hash2(i * 11 + 5, 47) - 0.5) * 32 * z;
      if (cx < -30 || cx > W + 30 || cy < -20 || cy > H + 20) continue;
      const ph = (t * (0.42 + h * 0.25) + hash2(i * 7 + 1, 59)) % 1;
      const rx = (7 + ph * 17) * z;
      ctx.strokeStyle = `rgba(176,214,228,${((1 - ph) * 0.3).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, rx * 0.46, 0, 0, Math.PI * 2);
      ctx.stroke();
      ripples++;
    }
    ctx.restore();
    return { ripples };
  }

  // WEATHER: rain + wind gusts (and river fog via drawMist) in one zone (m01-ford), visual only
  private drawWeather(t: number, W: number, H: number, z: number): { drops: number; gusts: number; ripples: number } {
    const ctx = this.ctx;
    ctx.save();
    ctx.lineCap = 'round';
    let gusts = 0;
    for (let i = 0; i < 5; i++) {
      const ph = (t * (0.16 + i * 0.03) + i * 0.37) % 1;
      const gx = -120 + ph * (W + 240);
      const gy = 70 + i * 120 + Math.sin(t * 0.8 + i * 1.7) * 18;
      const len = 120 + (i % 3) * 45;
      ctx.strokeStyle = `rgba(206,222,236,${(0.1 + 0.06 * Math.sin(t * 1.3 + i)).toFixed(3)})`;
      ctx.lineWidth = 1.6 * z;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.quadraticCurveTo(gx + len * 0.5, gy - 18, gx + len, gy - 4);
      ctx.stroke();
      gusts++;
    }
    let drops = 0;
    const N = 140;
    const speed = 620;
    const slant = 0.28;
    ctx.strokeStyle = 'rgba(190,214,235,0.34)';
    ctx.lineWidth = 1.25 * z;
    ctx.beginPath();
    for (let i = 0; i < N; i++) {
      const h1 = hash2(i * 31 + 7, 113);
      const h2 = hash2(i * 17 + 3, 71);
      const life = (t * (0.85 + h1 * 0.4) + h2) % 1;
      const x = ((h1 * (W + 260) + life * W * slant * 2.1) % (W + 260)) - 130;
      const y = ((h2 * (H + 120) + life * speed) % (H + 140)) - 70;
      const len = 16 + h1 * 14;
      ctx.moveTo(x, y);
      ctx.lineTo(x - len * slant, y + len);
      drops++;
    }
    ctx.stroke();
    // rain ripples: expanding rings on river water cells and on puddles across the wet ground
    let ripples = 0;
    const drawRipple = (x: number, y: number, seed: number): void => {
      const ph = (t * (1.1 + seed * 0.4) + seed) % 1;
      const rx = (5 + ph * 15) * z;
      const ry = rx * 0.46;
      ctx.strokeStyle = `rgba(205,224,240,${((1 - ph) * 0.42).toFixed(3)})`;
      ctx.lineWidth = 1.2 * z;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    };
    const wc = this.waterCells;
    for (let i = 0; i < wc.length && i < 40; i++) {
      const w = wc[i]!;
      const h = hash2(i * 13 + 5, 29);
      if (h > 0.55) continue;
      drawRipple(w.x + (h - 0.4) * 80 * z, w.y + (hash2(i, 41) - 0.5) * 36 * z, hash2(i * 7 + 1, 53));
      ripples++;
    }
    for (let i = 0; i < 18; i++) {
      const h = hash2(i * 23 + 11, 97);
      const h2 = hash2(i * 19 + 7, 61);
      drawRipple(h * W, h2 * H, hash2(i * 5 + 3, 17));
      ripples++;
    }
    ctx.restore();
    return { drops, gusts, ripples };
  }

  private heroScreenPos(sim: Sim): { x: number; y: number } | null {
    const hero = sim.hero;
    if (!hero) return null;
    const s = this.toScreen(sim.x[hero.id]! / FP, sim.y[hero.id]! / FP);
    return s;
  }

  private applyNightLayer(
    ctx: CanvasRenderingContext2D,
    heroPos: { x: number; y: number } | null,
    lights: LightDef[],
    W: number,
    H: number,
    z: number,
  ): void {
    // cold desaturated base outside the warm pools
    ctx.save();
    ctx.globalCompositeOperation = 'saturation';
    ctx.globalAlpha = 0.62;
    ctx.fillStyle = 'rgb(128,128,128)';
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
    if (!this.nightCanvas || this.nightCanvas.width !== Math.round(W * this.dpr) || this.nightCanvas.height !== Math.round(H * this.dpr)) {
      this.nightCanvas = document.createElement('canvas');
      this.nightCanvas.width = Math.round(W * this.dpr);
      this.nightCanvas.height = Math.round(H * this.dpr);
    }
    const nc = this.nightCanvas.getContext('2d')!;
    nc.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    nc.globalCompositeOperation = 'source-over';
    nc.clearRect(0, 0, W, H);
    nc.fillStyle = 'rgba(8,14,30,0.58)';
    nc.fillRect(0, 0, W, H);
    // punch warm holes around every light pool and around the hero lantern aura
    nc.globalCompositeOperation = 'destination-out';
    for (const L of lights) {
      const s = this.toScreen(L.wx, L.wy);
      const lx = s.x + L.xOffPx;
      const ly = s.y + L.yOffPx;
      const rad = Math.max(70 * z, L.radiusPx * z * 1.15);
      const g = nc.createRadialGradient(lx, ly, 0, lx, ly, rad);
      g.addColorStop(0, 'rgba(0,0,0,0.92)');
      g.addColorStop(0.55, 'rgba(0,0,0,0.55)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      nc.fillStyle = g;
      nc.beginPath();
      nc.arc(lx, ly, rad, 0, Math.PI * 2);
      nc.fill();
    }
    if (heroPos) {
      const rad = HERO_LIGHT_RADIUS_PX * z * 0.82;
      const g = nc.createRadialGradient(heroPos.x, heroPos.y - H * 0.3 * z, 0, heroPos.x, heroPos.y - H * 0.3 * z, rad);
      g.addColorStop(0, 'rgba(0,0,0,0.75)');
      g.addColorStop(0.6, 'rgba(0,0,0,0.35)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      nc.fillStyle = g;
      nc.beginPath();
      nc.arc(heroPos.x, heroPos.y - H * 0.3 * z, rad, 0, Math.PI * 2);
      nc.fill();
    }
    ctx.drawImage(this.nightCanvas, 0, 0, W, H);
  }

  private drawWarmLights(ctx: CanvasRenderingContext2D, lights: LightDef[], tSec: number, W: number, Hh: number): void {
    ctx.globalCompositeOperation = 'lighter';
    for (const L of lights) {
      const s = this.toScreen(L.wx, L.wy);
      const lx = s.x + L.xOffPx;
      const ly = s.y + L.yOffPx;
      const pulse = 1 + L.pulse * Math.sin(tSec * L.speed + L.phase);
      const rad = L.radiusPx * (0.97 + 0.03 * Math.sin(tSec * L.speed * 0.7 + L.phase));
      if (lx < -rad || lx > W + rad || ly < -rad || ly > Hh + rad) continue;
      const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, rad);
      g.addColorStop(0, `rgba(255,206,138,${(L.intensity * pulse).toFixed(3)})`);
      g.addColorStop(0.35, `rgba(255,176,96,${(L.intensity * pulse * 0.5).toFixed(3)})`);
      g.addColorStop(1, 'rgba(255,150,70,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(lx, ly, rad, 0, Math.PI * 2);
      ctx.fill();
      const core = ctx.createRadialGradient(lx, ly - 8, 0, lx, ly - 8, 22 * pulse);
      core.addColorStop(0, 'rgba(255,226,170,0.8)');
      core.addColorStop(1, 'rgba(255,180,90,0)');
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(lx, ly - 8, 22 * pulse, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawAshWind(t: number, W: number, H: number, z: number): void {
    const ctx = this.ctx;
    ctx.save();
    for (let i = 0; i < 26; i++) {
      const sp = 12 + (i % 5) * 5;
      const px = ((i * 173.7 - t * sp) % (W + 80) + W + 80) % (W + 80) - 40;
      const py = ((i * 97.3 + t * (3 + (i % 3) * 2) + Math.sin(t * 0.8 + i) * 16) % (H + 60)) - 30;
      const r = (1.4 + (i % 4) * 0.6) * z * 1.6;
      const a = 0.18 + 0.16 * (0.5 + 0.5 * Math.sin(t * 1.3 + i * 2.1));
      ctx.fillStyle = `rgba(205,200,190,${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(px, py, r, r * 0.55, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawMist(t: number, W: number, H: number, z: number): void {
    const ctx = this.ctx;
    const highland = this.zoneAt(this.lastCamTileX, this.lastCamTileY) === 'm01-bluff' || this.zoneAt(this.lastCamTileX, this.lastCamTileY) === 'm05';
    const rgb = highland ? '196,212,228' : '198,214,200';
    const count = highland ? 20 : 16;
    const baseA = highland ? 0.05 : 0.06;
    ctx.save();
    for (let i = 0; i < count; i++) {
      const sp = (highland ? 4 : 6) + (i % 4) * 2.4;
      const bx = ((i * 197.3 + t * sp) % (W + 520)) - 260;
      // two parallax bands: far slower band rides higher, near band drifts lower and faster
      const layer = i % 2;
      const by = ((i * 131.7 + Math.sin(t * 0.2 + i) * 40 + H * (layer ? 0.42 : 0.16)) % (H + 200)) - 100;
      const rad = ((layer ? 170 : 130) + (i % 5) * 46) * z;
      const a = baseA + 0.035 * (0.5 + 0.5 * Math.sin(t * 0.35 + i * 1.7));
      const g = ctx.createRadialGradient(bx, by, 0, bx, by, rad);
      g.addColorStop(0, `rgba(${rgb},${a.toFixed(3)})`);
      g.addColorStop(1, `rgba(${rgb},0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(bx, by, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private enemyArtFor(family: string): string {
    if (FAMILY_ALIAS[family]) return FAMILY_ALIAS[family]!;
    if (ENEMY_NAMES.includes(family as (typeof ENEMY_NAMES)[number])) return family;
    const idx = Math.floor(strHash(family) * ENEMY_NAMES.length) % ENEMY_NAMES.length;
    return ENEMY_NAMES[idx]!;
  }

  private hubNpcSprite(role: string, name: string): string {
    switch (role) {
      case 'smith':
        return 'blacksmith';
      case 'innkeeper':
        return 'innkeeper';
      case 'priest':
        return 'priest';
      case 'mage':
        return 'scribe';
      case 'guard':
        return 'guard';
      case 'teacher':
        return /arms|weapon|war|master/i.test(name) ? 'blacksmith' : 'scribe';
      default:
        return this.npcSpriteFor('', name);
    }
  }

  private npcSpriteFor(id: string, name: string): string {
    const s = `${id} ${name}`.toLowerCase();
    const rules: Array<[RegExp, string]> = [
      [/innkeeper|tavern|hostler/, 'innkeeper'],
      [/merchant|peddler|trader|cooper|shop/, 'merchant'],
      [/blacksmith|smith|armor|forge/, 'blacksmith'],
      [/guard|watch|sergeant|captain|knight/, 'guard'],
      [/priest|cleric|chaplain|warden|monk/, 'priest'],
      [/herbalist|alchemist|healer/, 'herbalist'],
      [/baker|miller|brewer/, 'baker'],
      [/fisher|ferry|boat/, 'fisher'],
      [/hunter|tanner|trapper/, 'hunter'],
      [/stable|ostler/, 'stable-boy'],
      [/scribe|reeve|clerk/, 'scribe'],
      [/tailor|weaver/, 'tailor'],
      [/noble|mayor|lord|lady/, 'noble'],
      [/miner/, 'miner'],
      [/beggar/, 'beggar'],
      [/grandmother|elder|crone/, 'grandmother'],
    ];
    for (const [re, sprite] of rules) if (re.test(s)) return sprite;
    const idx = Math.floor(strHash(id || name || 'npc') * TOWNSFOLK.length) % TOWNSFOLK.length;
    return TOWNSFOLK[idx]!;
  }

  // POLISH-GRASS: procedural grass tufts and marsh reeds that bend away from nearby squad members
  private drawGrass(tSec: number, squad: Array<[number, number]>): { tufts: number; bent: number } {
    const ctx = this.ctx;
    const z = this.isoZoom;
    let drawn = 0;
    let bentCount = 0;
    const MAX_TUFTS = 220;
    for (const cell of this.grassCells) {
      if (drawn >= MAX_TUFTS) break;
      const perCell = cell.marsh ? 8 : 6;
      for (let k = 0; k < perCell && drawn < MAX_TUFTS; k++) {
        const h = hash2(cell.cx * 97 + k * 13 + 5, cell.cy * 89 + k * 7 + 11);
        if (h > 0.72) continue; // sparse coverage keeps rows readable and FPS safe
        const h2 = hash2(cell.cx * 53 + k * 29 + 3, cell.cy * 61 + k * 17 + 19);
        const wx = cell.cx * CELL + h * CELL;
        const wy = cell.cy * CELL + h2 * CELL;
        const sc = this.toScreen(wx, wy);
        if (sc.x < -40 || sc.x > this.lastViewW + 40 || sc.y < -60 || sc.y > this.lastViewH + 40) continue;
        // bend away from nearest squad member (world distance < 2.4 tiles)
        let bx = 0;
        let by = 0;
        let best = 2.4;
        let bend = 0;
        for (const [ux, uy] of squad) {
          const d = Math.hypot(wx - ux, wy - uy);
          if (d < best) {
            best = d;
            bend = 1 - d / 2.4;
            const inv = d > 0.001 ? 1 / d : 0;
            bx = (wx - ux) * inv;
            by = (wy - uy) * inv;
          }
        }
        if (bend > 0) bentCount++;
        // world direction -> iso screen direction
        const sdx = (bx - by) * (ISO_HALF_W / CELL);
        const reed = cell.marsh;
        const blades = reed ? 4 : 3;
        const baseH = (reed ? 26 + h2 * 16 : 9 + h2 * 8) * z;
        const sway = Math.sin(tSec * 1.6 + h * 9 + cell.cx * 0.7) * (reed ? 3.2 : 1.7) * z;
        const lean = bend * (reed ? 22 : 11) * z;
        for (let b = 0; b < blades; b++) {
          const off = (b - (blades - 1) / 2) * (reed ? 2.6 : 2.0) * z;
          const tipX = sc.x + off + sway + sdx * lean + (h - 0.5) * 6 * z;
          const tipY = sc.y - baseH * (0.8 + 0.35 * h2 * (b % 2 === 0 ? 1 : 0.8)) + Math.abs(sdx) * lean * 0.25;
          ctx.beginPath();
          ctx.moveTo(sc.x + off, sc.y);
          ctx.quadraticCurveTo(sc.x + off + (tipX - sc.x - off) * 0.35, sc.y - baseH * 0.55, tipX, tipY);
          if (reed) {
            ctx.strokeStyle = b % 2 === 0 ? 'rgba(92,108,58,0.92)' : 'rgba(124,128,70,0.88)';
            ctx.lineWidth = 1.9 * z;
          } else {
            ctx.strokeStyle = b % 2 === 0 ? 'rgba(68,96,46,0.85)' : 'rgba(96,120,58,0.8)';
            ctx.lineWidth = 1.3 * z;
          }
          ctx.lineCap = 'round';
          ctx.stroke();
          if (reed && b === 0) {
            ctx.fillStyle = 'rgba(86,58,36,0.9)';
            ctx.beginPath();
            ctx.ellipse(tipX, tipY + 1.5 * z, 1.8 * z, 4.2 * z, sdx * 0.4, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        drawn++;
      }
    }
    return { tufts: drawn, bent: bentCount };
  }

  private drawSmoke(x: number, yTop: number, z: number, seed: number, t: number): void {
    const ctx = this.ctx;
    ctx.save();
    for (let i = 0; i < 5; i++) {
      const ph = (t * 0.15 + i * 0.2 + seed * 0.37) % 1;
      const px = x + (Math.sin(seed * 7 + i * 2.1 + ph * 3) * 14 + ph * 34) * z;
      const py = yTop - ph * 76 * z;
      const rad = (8 + ph * 26) * z;
      const a = (1 - ph) * 0.2 * Math.min(1, ph * 5);
      const g = ctx.createRadialGradient(px, py, 0, px, py, rad);
      g.addColorStop(0, `rgba(190,184,172,${a.toFixed(3)})`);
      g.addColorStop(1, 'rgba(150,146,138,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawShadow(sx: number, sy: number, rx: number, ry: number, alpha: number): void {
    const { ctx } = this;
    ctx.globalAlpha = alpha;
    ctx.drawImage(this.shadowCanvas, sx - rx, sy - ry, rx * 2, ry * 2);
    ctx.globalAlpha = 1;
  }

  private nearWater(map: GameMap, cx: number, cy: number): number {
    let count = 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = (cx + dx) * CELL;
      const ny = (cy + dy) * CELL;
      if (nx < 0 || ny < 0 || nx + CELL > map.w || ny + CELL > map.h) continue;
      let w = 0;
      let n = 0;
      for (let ly = ny; ly < ny + CELL; ly++) {
        for (let lx = nx; lx < nx + CELL; lx++) {
          n++;
          if (map.terrain[ly * map.w + lx] === Terrain.Water) w++;
        }
      }
      if (w / Math.max(1, n) > 0.35) count++;
    }
    return count;
  }

  private cellTerrain(map: GameMap, cx: number, cy: number, zoneId: string | undefined, hash: number): { key: string; water: boolean; rock: boolean; marsh: boolean } {
    const x0 = cx * CELL;
    const y0 = cy * CELL;
    let water = 0;
    let rock = 0;
    let marsh = 0;
    let dirt = 0;
    let total = 0;
    for (let ly = y0; ly < y0 + CELL; ly++) {
      if (ly < 0 || ly >= map.h) continue;
      for (let lx = x0; lx < x0 + CELL; lx++) {
        if (lx < 0 || lx >= map.w) continue;
        const t = map.terrain[ly * map.w + lx]!;
        total++;
        if (t === Terrain.Water) water++;
        else if (t === Terrain.Rock) rock++;
        else if (t === Terrain.Marsh) marsh++;
        else if (t === Terrain.Dirt) dirt++;
      }
    }
    const n = Math.max(1, total);
    const wf = water / n;
    const rf = rock / n;
    const mf = marsh / n;
    const df = dirt / n;
    const vi = Math.floor(hash * TILE_VARIANTS) % TILE_VARIANTS;
    const pick = (keys: string[]): string => keys[vi % keys.length]!;
    if (wf >= 0.45) return { key: 'dirtMuddy', water: true, rock: false, marsh: false };
    if (rf >= 0.5) return { key: pick(['rockyTerrain', 'rockyTerrain', 'gravel', 'dirtMuddy']), water: false, rock: true, marsh: false };
    const z = zoneId ?? '';
    if (z === 'town' && df < 0.72) {
      return { key: pick(['cobbleWorn', 'cobbleMoss', 'cobbleClean']), water: false, rock: false, marsh: false };
    }
    if (z === 'm01-ford' || z === 'm08') {
      if (wf >= 0.45) return { key: 'dirtMuddy', water: true, rock: false, marsh: false };
      const nw = this.nearWater(map, cx, cy);
      if (df >= 0.35 && nw >= 2) return { key: 'woodenPlanks', water: false, rock: false, marsh: false };
      if (nw >= 1) return { key: pick(['riverSand', 'riverSand', 'dirtMuddy', 'gravel']), water: false, rock: false, marsh: false };
      if (df >= 0.45) return { key: pick(['riverSand', 'riverSand', 'dirtMuddy', 'gravel']), water: false, rock: false, marsh: false };
      if (mf >= 0.3) return { key: pick(['swampTerrain', 'dirtMuddy', 'riverSand']), water: false, rock: false, marsh: false };
      return { key: pick(['grassDark', 'grassDark', 'grassFlowers', 'riverSand']), water: false, rock: false, marsh: false };
    }
    if (mf >= 0.3) return { key: pick(['swampTerrain', 'swampTerrain', 'dirtMuddy', 'grassDark']), water: false, rock: false, marsh: true };
    if (z === 'm04' || z === 'm10') return { key: df >= 0.45 ? 'stoneSlabs' : pick(['stoneSlabs', 'grassDark', 'grassStones']), water: false, rock: false, marsh: false };
    if (z === 'm01-granary' || z === 'm11') return { key: df >= 0.45 ? pick(['ashSeamless', 'dirtMuddy', 'ashSeamless']) : pick(['ashSeamless', 'ashSeamless', 'grassDark', 'grassStones']), water: false, rock: false, marsh: false };
    if (z === 'm01-outskirts') {
      if (df >= 0.45) return { key: pick(['dirtRoad', 'dirtMuddy', 'gravel']), water: false, rock: false, marsh: false };
      const cwx = (cx + 0.5) * CELL;
      const cwy = (cy + 0.5) * CELL;
      for (const f of this.farmFields) {
        if (cwx >= f.x0 && cwx <= f.x1 && cwy >= f.y0 && cwy <= f.y1) {
          return { key: hash < 0.48 ? 'strawFloor' : hash < 0.8 ? 'dirtMuddy' : 'gravel', water: false, rock: false, marsh: false };
        }
      }
      if (df >= 0.2 && hash < 0.35) return { key: pick(['dirtMuddy', 'dirtMuddy', 'gravel', 'dirtRoad']), water: false, rock: false, marsh: false };
      return { key: pick(['grassDark', 'grassDark', 'grassFlowers', 'grassStones', 'dirtMuddy']), water: false, rock: false, marsh: false };
    }
    if (df >= 0.45) {
      if (z === 'm01-ford' || z === 'm08') return { key: pick(['riverSand', 'riverSand', 'dirtMuddy', 'gravel']), water: false, rock: false, marsh: false };
      if (z === 'm01-willows' || z === 'm02') return { key: pick(['dirtMuddy', 'swampTerrain']), water: false, rock: false, marsh: false };
      return { key: pick(['dirtRoad', 'dirtMuddy', 'gravel']), water: false, rock: false, marsh: false };
    }
    if (z === 'm01-bluff' || z === 'm05') return { key: pick(['rockyTerrain', 'grassStones', 'rockyTerrain', 'grassDark']), water: false, rock: false, marsh: false };
    if (z === 'm03') return { key: pick(['grassDark', 'grassDark', 'rockyTerrain', 'grassStones']), water: false, rock: false, marsh: false };
    if (z === 'm01-willows' || z === 'm02') return { key: pick(['grassDark', 'swampTerrain', 'grassDark', 'grassFlowers']), water: false, rock: false, marsh: false };
    return { key: pick(['grassDark', 'grassDark', 'grassFlowers', 'grassStones']), water: false, rock: false, marsh: false };
  }

  private drawTerrain(map: GameMap, ctx: CanvasRenderingContext2D): void {
    const z = this.isoZoom;
    const W = this.lastViewW;
    const Hh = this.lastViewH;
    const corners: Array<[number, number]> = [
      [0, 0],
      [W, 0],
      [W, Hh],
      [0, Hh],
    ];
    let gx0 = Infinity;
    let gx1 = -Infinity;
    let gy0 = Infinity;
    let gy1 = -Infinity;
    for (const [sx, sy] of corners) {
      const [tx, ty] = this.toTile(sx, sy);
      const gx = tx / CELL;
      const gy = ty / CELL;
      gx0 = Math.min(gx0, gx);
      gx1 = Math.max(gx1, gx);
      gy0 = Math.min(gy0, gy);
      gy1 = Math.max(gy1, gy);
    }
    const cx0 = Math.max(0, Math.floor(gx0) - 1);
    const cx1 = Math.min(Math.ceil(map.w / CELL), Math.ceil(gx1) + 1);
    const cy0 = Math.max(0, Math.floor(gy0) - 1);
    const cy1 = Math.min(Math.ceil(map.h / CELL), Math.ceil(gy1) + 1);
    const tSec = performance.now() / 1000;
    this.lastTileCount = Math.max(0, cx1 - cx0) * Math.max(0, cy1 - cy0);
    // EDGE-1: collect visible cells, then draw base surfaces first and paths/cobbles/water after,
    // each with a soft irregular alpha mask so transitions are organic (no hard tile borders).
    type CellDraw = { sc: ScreenPos; key: string; water: boolean; rock: boolean; marsh: boolean; vi: number; prio: number; cx: number; cy: number };
    const cells: CellDraw[] = [];
    const grassCells: Array<{ cx: number; cy: number; key: string; marsh: boolean }> = [];
    for (let cy = cy0; cy < cy1; cy++) {
      for (let cx = cx0; cx < cx1; cx++) {
        const centerWx = (cx + 0.5) * CELL;
        const centerWy = (cy + 0.5) * CELL;
        const sc = this.toScreen(centerWx, centerWy);
        const pad = ISO_HALF_W * z * IsoMainRenderer.EDGE_STRETCH + 4;
        if (sc.x < -pad || sc.x > W + pad || sc.y < -pad * 0.55 || sc.y > Hh + pad * 0.55) continue;
        const zoneId = this.zoneAt(centerWx, centerWy);
        const h = hash2(cx + 29, cy + 47);
        const t = this.cellTerrain(map, cx, cy, zoneId, h);
        const vi = Math.floor(h * TILE_VARIANTS) % TILE_VARIANTS;
        let prio = 0;
        if (t.water) prio = 4;
        else if (t.key.startsWith('cobble')) prio = 3;
        else if (t.key === 'dirtRoad' || t.key === 'dirtMuddy' || t.key === 'gravel' || t.key === 'riverSand') prio = 2;
        else if (t.key === 'rockyTerrain' || t.key === 'ashSeamless' || t.key === 'ash' || t.key === 'swampTerrain' || t.key === 'stoneSlabs') prio = 1;
        if (!t.water) {
          if (t.key === 'grassDark' || t.key === 'grassFlowers' || t.key === 'grassStones' || t.key === 'swampTerrain') {
            grassCells.push({ cx, cy, key: t.key, marsh: t.marsh || t.key === 'swampTerrain' });
          }
        }
        cells.push({ sc, key: t.key, water: t.water, rock: t.rock, marsh: t.marsh, vi, prio, cx, cy });
      }
    }
    this.grassCells = grassCells;
    this.waterCells = cells.filter((c) => c.water || c.marsh || c.key === 'swampTerrain').map((c) => ({ x: c.sc.x, y: c.sc.y }));
    cells.sort((a, b) => a.prio - b.prio || a.cy - b.cy || a.cx - b.cx);
    const S = IsoMainRenderer.EDGE_STRETCH;
    const dw = ISO_TILE_W * z * S;
    const dh = ISO_TILE_H * z * S;
    for (const cell of cells) {
      const { sc, key, vi, cx, cy } = cell;
      const vars = this.terrainVariants(key);
      const maskIdx = this.maskIndex(vi, key);
      if (vars) {
        const v = vars[vi % vars.length]!;
        ctx.drawImage(v, sc.x - dw / 2, sc.y - dh / 2, dw, dh);
      } else {
        const fill =
          key === 'dirtMuddy' || key === 'ash' || key === 'ashSeamless'
            ? '#3a3228'
            : key === 'swampTerrain'
              ? '#2a3024'
              : key === 'riverSand'
                ? '#5a5040'
                : '#2c3a22';
        const mask = this.edgeMasks[maskIdx];
        if (mask) {
          const [cv, c] = this.makeCanvas(ISO_TILE_W, ISO_TILE_H);
          c.drawImage(mask, 0, 0);
          c.globalCompositeOperation = 'source-in';
          c.fillStyle = fill;
          c.fillRect(0, 0, ISO_TILE_W, ISO_TILE_H);
          ctx.drawImage(cv, sc.x - dw / 2, sc.y - dh / 2, dw, dh);
        }
      }
      if (cell.water) {
        const tint = this.tintMasks.water?.[maskIdx];
        if (tint) {
          ctx.globalAlpha = 0.8;
          ctx.drawImage(tint, sc.x - dw / 2, sc.y - dh / 2, dw, dh);
          ctx.globalAlpha = 1;
        }
        // live shimmer streaks (soft, short lines kept inside the cell)
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = `rgba(150,200,225,${(0.07 + 0.05 * Math.sin(tSec * 1.7 + cx * 0.7 + cy * 1.3)).toFixed(3)})`;
        ctx.lineWidth = 2 * z;
        for (let sIdx = 0; sIdx < 2; sIdx++) {
          const off = ((tSec * 14 + sIdx * 60 + cx * 31 + cy * 47) % 110) - 55;
          ctx.beginPath();
          ctx.moveTo(sc.x - 66 * z + off * z, sc.y + (sIdx === 0 ? -14 : 16) * z);
          ctx.lineTo(sc.x - 14 * z + off * z, sc.y + (sIdx === 0 ? -14 : 16) * z);
          ctx.stroke();
        }
        ctx.globalCompositeOperation = 'source-over';
      } else if (cell.rock) {
        const tint = this.tintMasks.rock?.[maskIdx];
        if (tint) {
          ctx.globalAlpha = 0.5;
          ctx.drawImage(tint, sc.x - dw / 2, sc.y - dh / 2, dw, dh);
          ctx.globalAlpha = 1;
        }
      } else if (cell.marsh) {
        const tint = this.tintMasks.marsh?.[maskIdx];
        if (tint) {
          ctx.globalAlpha = 0.4;
          ctx.drawImage(tint, sc.x - dw / 2, sc.y - dh / 2, dw, dh);
          ctx.globalAlpha = 1;
        }
      }
    }
  }
}
