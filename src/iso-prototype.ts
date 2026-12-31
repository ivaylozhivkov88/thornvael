/**
 * Phase 0 isometric prototype scene (separate page `iso.html`, never loaded by the main game).
 *
 * One Act 1 zone (Thornwick Outskirts): 2:1 diamond grass tiles with small mud patches, Lyra
 * (archer-f walk/idle 16-dir sheets), two briar hounds, props (oak/pine/dead tree, mossy rock,
 * rock pile, fence) with soft shadows, painter's y-sort, iso-axis movement and a top-down
 * comparison view of the same zone. Existing art only; no gameplay, balance or map data touched.
 */
import heroClassManifest from '../public/art/hero-classes/manifest.json' with { type: 'json' };
import {
  DIR16_ORDER,
  HERO_BASELINE,
  HERO_CELL,
  HERO_FIGURE_PX,
  HERO_SCALE,
  ISO_HALF_H,
  ISO_HALF_W,
  ISO_TILE_EDGE,
  ISO_TILE_H,
  ISO_TILE_W,
  TILE_EDGE_IN_HERO_HEIGHTS,
  TOP_TILE,
  gridToIso,
  gridToTop,
  isoDepth,
  isoToGrid,
  screenVelToGrid,
  sectorForScreenVector,
  topToGrid,
} from './iso-projection';

type Mode = 'iso' | 'top';

const BASE = import.meta.env.BASE_URL;
const GRID = 14;
const SPEED = 220; // screen px per second (~one 215 px tile edge per second on the iso floor)
const HOUND_SCALE = 0.62;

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
  grassDark: `${BASE}art/sprites/ground-tiles/grass-dark.webp`,
  grassFlowers: `${BASE}art/sprites/ground-tiles/grass-flowers.webp`,
  grassStones: `${BASE}art/sprites/ground-tiles/grass-stones.webp`,
  dirtMuddy: `${BASE}art/sprites/ground-tiles/dirt-muddy.webp`,
} as const;
type AssetKey = keyof typeof ASSET_PATHS;

type PropKind = 'oak' | 'pine' | 'deadTree' | 'mossyRock' | 'rocksPile' | 'fence';
interface PropDef {
  kind: PropKind;
  gx: number;
  gy: number;
  scale: number;
  rot: number;
  shadowRx: number;
  shadowRy: number;
  collide: number;
}

// Fence segments share gx=9.4 and step 0.5 in gy: on the iso floor that is one straight line up-right,
// each segment (134 px wide) meeting the next one at the same screen spacing.
const FENCE_GX = 9.4;
const FENCE_GYS = [9.9, 9.4, 8.9, 8.4, 7.9, 7.4];
const PROPS: PropDef[] = [
  { kind: 'oak', gx: 8.1, gy: 9.3, scale: 0.31, rot: 0, shadowRx: 70, shadowRy: 26, collide: 0.26 },
  { kind: 'oak', gx: 4.0, gy: 4.4, scale: 0.29, rot: 0, shadowRx: 64, shadowRy: 24, collide: 0.26 },
  { kind: 'pine', gx: 10.8, gy: 5.2, scale: 0.305, rot: 0, shadowRx: 50, shadowRy: 19, collide: 0.2 },
  { kind: 'pine', gx: 5.2, gy: 11.3, scale: 0.32, rot: 0, shadowRx: 52, shadowRy: 20, collide: 0.2 },
  { kind: 'deadTree', gx: 11.8, gy: 10.6, scale: 0.3, rot: 0, shadowRx: 46, shadowRy: 17, collide: 0.22 },
  { kind: 'mossyRock', gx: 6.6, gy: 5.9, scale: 0.255, rot: 0, shadowRx: 56, shadowRy: 21, collide: 0.42 },
  { kind: 'mossyRock', gx: 3.3, gy: 9.9, scale: 0.23, rot: 0, shadowRx: 48, shadowRy: 18, collide: 0.38 },
  { kind: 'rocksPile', gx: 10.2, gy: 11.8, scale: 0.28, rot: 0, shadowRx: 58, shadowRy: 21, collide: 0.46 },
  ...FENCE_GYS.map((gy): PropDef => ({
    kind: 'fence', gx: FENCE_GX, gy, scale: 0.34, rot: -0.17, shadowRx: 66, shadowRy: 14, collide: 0.3,
  })),
];

// Small mud patches (radius in grid units): an ellipse of radius r on the floor is 2:1 on screen.
const MUD_SPOTS = [
  { gx: 8.4, gy: 8.45, r: 0.3 },
  { gx: 7.55, gy: 8.95, r: 0.24 },
  { gx: 6.35, gy: 9.6, r: 0.28 },
  { gx: 9.45, gy: 6.65, r: 0.26 },
  { gx: 5.1, gy: 7.35, r: 0.23 },
  { gx: 10.65, gy: 9.45, r: 0.27 },
  { gx: 7.0, gy: 11.4, r: 0.25 },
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
      actors: Record<string, { clips: Record<string, { file: string; cols: number; rows: number; frames: number; nativeBaseline: number }> }>;
    }
  ).actors['archer-f']!;
  const lyraWalk = lyra.clips['walk']!;
  const lyraIdle = lyra.clips['idle']!;

  // Pre-scaled blit caches: big source sheets (hero 2560x5120, props, 512 ground tiles) are resampled
  // once into small canvases so software renderers keep a smooth frame rate.
  const makeCanvas = (w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] => {
    const cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.round(w));
    cv.height = Math.max(1, Math.round(h));
    return [cv, cv.getContext('2d')!];
  };
  const scaleToCanvas = (img: HTMLImageElement, sx: number, sy: number, sw: number, sh: number, dw: number, dh: number, flipX = false): HTMLCanvasElement => {
    const [cv, c] = makeCanvas(dw, dh);
    if (flipX) {
      c.translate(cv.width, 0);
      c.scale(-1, 1);
    }
    c.imageSmoothingQuality = 'high';
    c.drawImage(img, sx, sy, sw, sh, 0, 0, cv.width, cv.height);
    return cv;
  };
  const TILE_VARIANTS = 6;
  const isoGrassVariants: Record<string, HTMLCanvasElement[]> = {};
  const topGrassVariants: Record<string, HTMLCanvasElement[]> = {};
  for (const key of ['grassDark', 'grassFlowers', 'grassStones'] as const) {
    const img = images[key];
    isoGrassVariants[key] = [];
    topGrassVariants[key] = [];
    for (let i = 0; i < TILE_VARIANTS; i++) {
      const srcW = 400;
      const sx = Math.floor(hash2(i * 13 + 1, i * 7 + 2) * (img.w - srcW));
      const sy = Math.floor(hash2(i * 5 + 3, i * 11 + 4) * (img.h - srcW));
      isoGrassVariants[key]!.push(scaleToCanvas(img.el, sx, sy, srcW, srcW, ISO_TILE_W, ISO_TILE_H, i % 2 === 1));
      topGrassVariants[key]!.push(scaleToCanvas(img.el, sx, sy, srcW, srcW, TOP_TILE, TOP_TILE, i % 2 === 1));
    }
  }
  const dirtIsoVariants: HTMLCanvasElement[] = [];
  const dirtTopVariants: HTMLCanvasElement[] = [];
  for (let i = 0; i < 4; i++) {
    const img = images.dirtMuddy;
    const srcW = 400;
    const sx = Math.floor(hash2(i * 3 + 2, i * 9 + 1) * (img.w - srcW));
    const sy = Math.floor(hash2(i * 7 + 5, i * 4 + 3) * (img.h - srcW));
    dirtIsoVariants.push(scaleToCanvas(img.el, sx, sy, srcW, srcW, ISO_TILE_W, ISO_TILE_H));
    dirtTopVariants.push(scaleToCanvas(img.el, sx, sy, srcW, srcW, TOP_TILE, TOP_TILE));
  }
  const propCache = new Map<string, HTMLCanvasElement>();
  for (const p of PROPS) {
    const key = `${p.kind}:${p.scale}`;
    if (!propCache.has(key)) propCache.set(key, scaleToCanvas(images[p.kind].el, 0, 0, images[p.kind].w, images[p.kind].h, images[p.kind].w * p.scale, images[p.kind].h * p.scale));
  }
  const heroFrameCache = new Map<string, HTMLCanvasElement>();
  const heroFrameCanvas = (moving: boolean, frame: number, row: number): HTMLCanvasElement => {
    const key = `${moving ? 'w' : 'i'}:${row}:${frame}`;
    let cv = heroFrameCache.get(key);
    if (!cv) {
      const sheet = moving ? images.lyraWalk.el : images.lyraIdle.el;
      cv = scaleToCanvas(sheet, frame * HERO_CELL, row * HERO_CELL, HERO_CELL, HERO_CELL, HERO_CELL * HERO_SCALE, HERO_CELL * HERO_SCALE);
      heroFrameCache.set(key, cv);
    }
    return cv;
  };
  const houndFrameCache = new Map<string, { canvas: HTMLCanvasElement; ax: number; ay: number }>();
  const houndFrameCanvas = (anim: 'walk' | 'stand', row: number, frame: number) => {
    const key = `${anim}:${row}:${frame}`;
    let entry = houndFrameCache.get(key);
    if (!entry) {
      const f = houndSheet.frames[`briar-hound/${anim}/${String(row).padStart(2, '0')}/${String(frame).padStart(2, '0')}`];
      if (!f) return null;
      entry = {
        canvas: scaleToCanvas(images.hound.el, f.frame.x, f.frame.y, f.frame.w, f.frame.h, f.frame.w * HOUND_SCALE, f.frame.h * HOUND_SCALE),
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
  const hero: Actor = { gx: 7.4, gy: 7.6, sector: 0, moving: false, walkPhase: 0 };
  const hounds: Hound[] = [
    { gx: 8.0, gy: 6.6, sector: 12, moving: false, walkPhase: 0, a: [8.0, 6.6], b: [8.9, 7.5], t: 0, dir: 1, rest: 0 },
    { gx: 6.2, gy: 6.6, sector: 4, moving: false, walkPhase: 0, a: [6.2, 6.6], b: [5.4, 7.4], t: 0, dir: 1, rest: 0 },
  ];

  let viewW = 1280;
  let viewH = 720;
  let dpr = 1;
  let camX = 0;
  let camY = 0;
  let clickTarget: { gx: number; gy: number } | null = null;
  const keysDown = new Set<string>();

  const project = (gx: number, gy: number, m: Mode) => (m === 'iso' ? gridToIso(gx, gy) : gridToTop(gx, gy));
  const unproject = (x: number, y: number, m: Mode) => (m === 'iso' ? isoToGrid(x, y) : topToGrid(x, y));
  const focusPoint = (m: Mode) => {
    const w = project(hero.gx, hero.gy, m);
    return { x: w.x, y: w.y - (m === 'iso' ? 18 : 10) };
  };

  const resize = (): void => {
    const rect = canvas.getBoundingClientRect();
    viewW = Math.max(320, rect.width);
    viewH = Math.max(240, rect.height);
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);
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
    if (toggleBtn) toggleBtn.textContent = mode === 'iso' ? 'View: Isometric (2:1 diamonds)' : 'View: Top-down (comparison)';
    document.body.dataset['isoView'] = mode;
  };

  const applyHeroStep = (dgx: number, dgy: number): boolean => {
    const walkable = (nx: number, ny: number): boolean => {
      if (nx < 0.45 || ny < 0.45 || nx > GRID - 0.45 || ny > GRID - 0.45) return false;
      for (const o of OBSTACLES) if (Math.hypot(nx - o.gx, ny - o.gy) < o.r + 0.22) return false;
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
    m === 'iso' ? Math.hypot((dgx - dgy) * ISO_HALF_W, (dgx + dgy) * ISO_HALF_H) : Math.hypot(dgx * TOP_TILE, dgy * TOP_TILE);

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
        hero.walkPhase += screenDist(dgx, dgy, mode) / 13;
        hero.sector = sectorForScreenVector(vx, vy);
      } else {
        hero.moving = false;
      }
    }

    // --- Hounds patrol along iso axes (a <-> b) using the same direction mapping.
    for (const h of hounds) {
      if (h.rest > 0) {
        h.rest -= dt;
        const hold: Actor = h;
        hold.moving = false;
        continue;
      }
      const a = project(h.a[0], h.a[1], mode);
      const b = project(h.b[0], h.b[1], mode);
      const lenGrid = Math.hypot(h.b[0] - h.a[0], h.b[1] - h.a[1]);
      const span = 1.6; // seconds for a full a->b pass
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
        h.walkPhase += distPx / 8;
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

  const grassKeyFor = (gx: number, gy: number): 'grassDark' | 'grassFlowers' | 'grassStones' => {
    const pick = hash2(gx, gy);
    return pick < 0.58 ? 'grassDark' : pick < 0.85 ? 'grassFlowers' : 'grassStones';
  };
  const tileVariantFor = (gx: number, gy: number): number => Math.floor(hash2(gx + 29, gy + 47) * TILE_VARIANTS) % TILE_VARIANTS;

  const drawIsoGround = (): void => {
    for (let gy = 0; gy < GRID; gy++) {
      for (let gx = 0; gx < GRID; gx++) {
        const w = gridToIso(gx, gy);
        const sx = w.x - camX + viewW / 2;
        const sy = w.y - camY + viewH / 2;
        if (sx < -ISO_HALF_W - 4 || sx > viewW + ISO_HALF_W + 4 || sy < -ISO_HALF_H - 4 || sy > viewH + ISO_HALF_H + 4) continue;
        const variant = isoGrassVariants[grassKeyFor(gx, gy)]![tileVariantFor(gx, gy)]!;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(sx, sy - ISO_HALF_H - 1);
        ctx.lineTo(sx + ISO_HALF_W + 1, sy);
        ctx.lineTo(sx, sy + ISO_HALF_H + 1);
        ctx.lineTo(sx - ISO_HALF_W - 1, sy);
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(variant, sx - ISO_HALF_W - 1, sy - ISO_HALF_H - 1);
        const shade = hash2(gx + 91, gy + 13) * 0.07;
        if (shade > 0.004) {
          ctx.fillStyle = `rgba(0,0,0,${shade.toFixed(3)})`;
          ctx.fillRect(sx - ISO_HALF_W - 1, sy - ISO_HALF_H - 1, ISO_TILE_W + 2, ISO_TILE_H + 2);
        }
        ctx.restore();
      }
    }
    // Small mud patches (2:1 ellipses on the floor, only when near the view).
    for (const spot of MUD_SPOTS) {
      const w = gridToIso(spot.gx, spot.gy);
      const sx = w.x - camX + viewW / 2;
      const sy = w.y - camY + viewH / 2;
      const rx = spot.r * Math.SQRT2 * ISO_HALF_W;
      const ry = spot.r * Math.SQRT2 * ISO_HALF_H;
      if (sx < -rx * 2 || sx > viewW + rx * 2 || sy < -ry * 2 || sy > viewH + ry * 2) continue;
      const dirty = dirtIsoVariants[Math.floor(hash2(spot.gx * 10, spot.gy * 10) * dirtIsoVariants.length) % dirtIsoVariants.length]!;
      for (const off of [{ dx: 0, dy: 0, s: 1 }, { dx: rx * 0.45, dy: -ry * 0.15, s: 0.62 }] as const) {
        const px = sx + off.dx;
        const py = sy + off.dy;
        const erx = rx * off.s;
        const ery = ry * off.s;
        ctx.save();
        ctx.globalAlpha = 0.88;
        ctx.beginPath();
        ctx.ellipse(px, py, erx, ery, 0, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(dirty, 0, 0, ISO_TILE_W, ISO_TILE_H, px - erx, py - ery, erx * 2, ery * 2);
        ctx.restore();
      }
    }
  };

  const drawTopGround = (): void => {
    for (let gy = 0; gy < GRID; gy++) {
      for (let gx = 0; gx < GRID; gx++) {
        const sx = gx * TOP_TILE - camX + viewW / 2;
        const sy = gy * TOP_TILE - camY + viewH / 2;
        if (sx < -TOP_TILE || sx > viewW + TOP_TILE || sy < -TOP_TILE || sy > viewH + TOP_TILE) continue;
        const variant = topGrassVariants[grassKeyFor(gx, gy)]![tileVariantFor(gx, gy)]!;
        ctx.drawImage(variant, sx - 1, sy - 1);
        const shade = hash2(gx + 91, gy + 13) * 0.07;
        if (shade > 0.004) {
          ctx.fillStyle = `rgba(0,0,0,${shade.toFixed(3)})`;
          ctx.fillRect(sx - 1, sy - 1, TOP_TILE + 2, TOP_TILE + 2);
        }
      }
    }
    for (const spot of MUD_SPOTS) {
      const sx = spot.gx * TOP_TILE - camX + viewW / 2;
      const sy = spot.gy * TOP_TILE - camY + viewH / 2;
      const rx = spot.r * TOP_TILE;
      const ry = spot.r * TOP_TILE * 0.85;
      const dirty = dirtTopVariants[Math.floor(hash2(spot.gx * 10, spot.gy * 10) * dirtTopVariants.length) % dirtTopVariants.length]!;
      ctx.save();
      ctx.globalAlpha = 0.88;
      ctx.beginPath();
      ctx.ellipse(sx, sy, rx, ry, 0, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(dirty, 0, 0, TOP_TILE, TOP_TILE, sx - rx, sy - ry, rx * 2, ry * 2);
      ctx.restore();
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
        if (p.kind === 'fence') drawShadow(it.sx + 8, it.sy - 4, p.shadowRx, p.shadowRy, 0.36);
        else drawShadow(it.sx, it.sy - 4, p.shadowRx, p.shadowRy, 0.42);
      } else if (it.type === 'hero') {
        drawShadow(it.sx, it.sy + 1, 22, 10, 0.46);
      } else {
        drawShadow(it.sx, it.sy + 1, 24, 11, 0.42);
      }
    }

    items.sort((a, b) => a.depth - b.depth || a.order - b.order);

    for (const it of items) {
      if (it.type === 'prop' && it.prop) {
        const p = it.prop;
        const cv = propCache.get(`${p.kind}:${p.scale}`)!;
        ctx.save();
        ctx.translate(it.sx, it.sy);
        if (mode === 'iso' && p.rot !== 0) ctx.rotate(p.rot);
        ctx.drawImage(cv, -cv.width / 2, -cv.height);
        ctx.restore();
      } else if (it.type === 'hero') {
        const frameIdx = hero.moving ? Math.floor(hero.walkPhase) % lyraWalk.frames : 0;
        const row = ((hero.sector % 16) + 16) % 16;
        const cv = heroFrameCanvas(hero.moving, frameIdx, row);
        ctx.drawImage(cv, it.sx - (HERO_CELL / 2) * HERO_SCALE, it.sy - HERO_BASELINE * HERO_SCALE, cv.width, cv.height);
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
  };

  const updateHud = (): void => {
    if (!infoEl) return;
    const sector = ((hero.sector % 16) + 16) % 16;
    const name = DIR16_ORDER[sector] ?? 'S';
    const viewName = mode === 'iso' ? 'Isometric (2:1)' : 'Top-down';
    const text = `${viewName} · tile ${ISO_TILE_W}x${ISO_TILE_H} px, edge ${ISO_TILE_EDGE.toFixed(0)} px = ${TILE_EDGE_IN_HERO_HEIGHTS.toFixed(2)}x hero height (${HERO_FIGURE_PX.toFixed(0)} px) · hero grid (${hero.gx.toFixed(2)}, ${hero.gy.toFixed(2)}) · facing ${sector}/16 ${name}`;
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
      },
      depth: {
        hero: isoDepth(hero.gx, hero.gy),
        oak: isoDepth(8.1, 9.3),
        fenceSegments: FENCE_GYS.map((gy) => isoDepth(FENCE_GX, gy)),
      },
      props: PROPS.length,
      mudSpots: MUD_SPOTS.length,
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
