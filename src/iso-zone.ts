/**
 * Phase 1 isometric camera - first real Act 1 zone (ISO-5), separate page `iso-zone.html`.
 *
 * Renders the REAL `act1-world` map data for the first wilderness zone (m01-outskirts, Thornwick
 * Outskirts): 2:1 diamond tiles from the zone's terrain grid, the zone's real objects mapped onto
 * existing Muse iso props (trees 3-4H, houses 2H, barrels 0.35H), y-sort by gx+gy, soft shadows,
 * the ISO-1 lighting E5 (vignette + hero light circle 2.5H + warm rim + warm house window lights)
 * and the approved scale standard. Movement/collision use the zone's terrain + object footprint.
 * The sim, quests, balance and map data are not touched; the main game page is unchanged.
 */
import heroClassManifest from '../public/art/hero-classes/manifest.json' with { type: 'json' };
import {
  DIR16_ORDER,
  gridToIso,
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
} from './iso-projection';
import {
  buildIsoZone,
  HERO_RADIUS,
  ISO_CELL_TILES,
  ISO_TERRAIN,
  type IsoZone,
  isoZoneWalkable,
  type RawWorld,
  type ZoneProp,
} from './iso-zone-data';
import act1World from './worlds/act1-world.map.json' with { type: 'json' };

const BASE = import.meta.env.BASE_URL;
const SPEED = 300; // screen px per second
const H = HERO_FIGURE_PX;
const ZONE_ID = 'm01-outskirts';

const ASSET_PATHS = {
  lyraWalk: `${BASE}art/hero-classes/archer-f-walk.webp`,
  lyraIdle: `${BASE}art/hero-classes/archer-f-idle.webp`,
  oak: `${BASE}art/sprites/nature-props/oak-tree-trimmed.png`,
  pine: `${BASE}art/sprites/nature-props/pine-tree-trimmed.png`,
  deadTree: `${BASE}art/sprites/nature-props/dead-tree-trimmed.png`,
  house: `${BASE}art/sprites/town-buildings/cottage-trimmed.png`,
  barrels: `${BASE}art/sprites/market-props/barrels-trimmed.webp`,
  grassDark: `${BASE}art/sprites/ground-tiles/grass-dark.webp`,
  dirtRoad: `${BASE}art/sprites/ground-tiles/dirt-road.webp`,
  dirtMuddy: `${BASE}art/sprites/ground-tiles/dirt-muddy.webp`,
} as const;
type AssetKey = keyof typeof ASSET_PATHS;

interface Img {
  el: HTMLImageElement;
  w: number;
  h: number;
}
interface Actor {
  gx: number;
  gy: number;
  sector: number;
  moving: boolean;
  walkPhase: number;
}
interface DrawItem {
  depth: number;
  order: number;
  type: 'prop' | 'hero';
  sx: number;
  sy: number;
  prop?: ZoneProp;
}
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
  /** screen-space position computed per frame */
  sx: number;
  sy: number;
}

function hash2(gx: number, gy: number): number {
  let h = Math.imul(gx + 374761393, 668265263) ^ Math.imul(gy + 1274126177, 2246822519);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}
function loadImage(path: string): Promise<Img> {
  return new Promise((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve({ el, w: el.naturalWidth, h: el.naturalHeight });
    el.onerror = () => reject(new Error(`Failed to load ${path}`));
    el.src = path;
  });
}
const terrainName = (t: number): string =>
  t === ISO_TERRAIN.grass
    ? 'grass'
    : t === ISO_TERRAIN.dirt
      ? 'dirt'
      : t === ISO_TERRAIN.water
        ? 'water'
        : t === ISO_TERRAIN.rock
          ? 'rock'
          : 'marsh';

async function start(): Promise<void> {
  const canvas = document.getElementById('iso-zone-canvas') as HTMLCanvasElement | null;
  const ctx = canvas?.getContext('2d') ?? null;
  if (!canvas || !ctx) return;
  const infoEl = document.getElementById('iso-zone-info');
  const statusEl = document.getElementById('iso-zone-status');

  // Optional ?at=ix,iy (local iso-grid diamond coords) moves the starting viewpoint for screenshots/tests; no data changes.
  const atParam = new URLSearchParams(location.search).get('at');
  let spawnOverride: { wx: number; wy: number } | undefined;
  if (atParam) {
    const [ax, ay] = atParam.split(',').map((v) => Number.parseFloat(v));
    if (Number.isFinite(ax) && Number.isFinite(ay)) {
      const rawZone = (act1World as unknown as RawWorld).zones.find((z) => z.id === ZONE_ID);
      if (rawZone && ax !== undefined && ay !== undefined)
        spawnOverride = { wx: rawZone.x + ax * ISO_CELL_TILES, wy: rawZone.y + ay * ISO_CELL_TILES };
    }
  }
  const zone: IsoZone = buildIsoZone(act1World as unknown as RawWorld, ZONE_ID, spawnOverride);

  const keys = Object.keys(ASSET_PATHS) as AssetKey[];
  const loaded = await Promise.all(keys.map((k) => loadImage(ASSET_PATHS[k])));
  const images = Object.fromEntries(keys.map((k, i) => [k, loaded[i]!])) as Record<AssetKey, Img>;
  const heroManifest = heroClassManifest as unknown as {
    actors: Record<string, { clips: Record<string, { cols: number; rows: number; frames: number }> }>;
  };
  const lyra = heroManifest.actors['archer-f']!;
  const lyraWalk = lyra.clips.walk!;
  const lyraIdle = lyra.clips.idle!;

  const makeCanvas = (w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] => {
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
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

  // --- Terrain tile caches: 10 variants per terrain type, pre-scaled to the 640x320 iso diamond.
  const TILE_VARIANTS = 10;
  const buildVariants = (img: Img): HTMLCanvasElement[] => {
    const out: HTMLCanvasElement[] = [];
    const srcW = 400;
    for (let i = 0; i < TILE_VARIANTS; i++) {
      const sx = Math.floor(hash2(i * 13 + 1, i * 7 + 2) * (img.w - srcW));
      const sy = Math.floor(hash2(i * 5 + 3, i * 11 + 4) * (img.h - srcW));
      out.push(scaleToCanvas(img.el, sx, sy, srcW, srcW, ISO_TILE_W, ISO_TILE_H, i % 2 === 1));
    }
    return out;
  };
  const grassVariants = buildVariants(images.grassDark);
  const dirtVariants = buildVariants(images.dirtRoad);
  const mudVariants = buildVariants(images.dirtMuddy);

  // --- Props: pre-scale each (kind, height) once; shadows use one soft radial ellipse canvas.
  const propCache = new Map<string, HTMLCanvasElement>();
  const propCanvas = (p: ZoneProp): HTMLCanvasElement => {
    const key = `${p.kind}:${Math.round(p.heightPx * 10)}`;
    let cv = propCache.get(key);
    if (!cv) {
      const img = images[p.kind];
      const scale = p.heightPx / img.h;
      cv = scaleToCanvas(img.el, 0, 0, img.w, img.h, img.w * scale, img.h * scale);
      propCache.set(key, cv);
    }
    return cv;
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

  // --- Hero frame + warm rim tint caches (same as the ISO-1 prototype).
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

  // --- Warm point lights: windows of the real houses that stand inside the zone.
  const LIGHTS: LightDef[] = [];
  for (const p of zone.props) {
    if (p.kind !== 'house') continue;
    const phase = hash2(p.wx, p.wy) * 3;
    LIGHTS.push(
      {
        gx: p.gx,
        gy: p.gy,
        xOffPx: -36,
        yOffPx: -125,
        radiusPx: 150,
        intensity: 0.3,
        pulse: 0.08,
        speed: 1.8,
        phase,
        sx: 0,
        sy: 0,
      },
      {
        gx: p.gx,
        gy: p.gy,
        xOffPx: 78,
        yOffPx: -62,
        radiusPx: 132,
        intensity: 0.26,
        pulse: 0.07,
        speed: 2.2,
        phase: phase + 1.3,
        sx: 0,
        sy: 0,
      },
    );
  }

  const hero: Actor = { gx: zone.spawn.gx, gy: zone.spawn.gy, sector: 8, moving: false, walkPhase: 0 };
  let viewW = 1280;
  let viewH = 720;
  let dpr = 1;
  let vignetteCanvas: HTMLCanvasElement | null = null;
  let camX = 0;
  let camY = 0;
  let clickTarget: { gx: number; gy: number } | null = null;
  let visibleProps = 0;
  const keysDown = new Set<string>();

  const focusPoint = () => {
    const w = gridToIso(hero.gx, hero.gy);
    return { x: w.x, y: w.y - 10 };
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
    buildVignette();
  };
  resize();
  window.addEventListener('resize', resize);
  {
    const f = focusPoint();
    camX = f.x;
    camY = f.y;
  }

  const applyHeroStep = (dgx: number, dgy: number): boolean => {
    const walk = (nx: number, ny: number): boolean => isoZoneWalkable(zone, nx, ny);
    if (walk(hero.gx + dgx, hero.gy + dgy)) {
      hero.gx += dgx;
      hero.gy += dgy;
      return true;
    }
    if (walk(hero.gx + dgx, hero.gy)) {
      hero.gx += dgx;
      return true;
    }
    if (walk(hero.gx, hero.gy + dgy)) {
      hero.gy += dgy;
      return true;
    }
    return false;
  };

  const update = (dt: number): void => {
    const up = keysDown.has('KeyW') || keysDown.has('ArrowUp');
    const down = keysDown.has('KeyS') || keysDown.has('ArrowDown');
    const left = keysDown.has('KeyA') || keysDown.has('ArrowLeft');
    const right = keysDown.has('KeyD') || keysDown.has('ArrowRight');
    let ivx = (right ? 1 : 0) - (left ? 1 : 0);
    let ivy = (down ? 1 : 0) - (up ? 1 : 0);
    const hadKeys = ivx !== 0 || ivy !== 0;
    if (hadKeys) clickTarget = null;
    if (!hadKeys && clickTarget) {
      const wHero = gridToIso(hero.gx, hero.gy);
      const wTgt = gridToIso(clickTarget.gx, clickTarget.gy);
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
      const gd = screenVelToGrid(vx, vy);
      const dgx = gd.dx * dt;
      const dgy = gd.dy * dt;
      const moved = applyHeroStep(dgx, dgy);
      if (moved) {
        hero.walkPhase += Math.hypot((dgx - dgy) * ISO_HALF_W, (dgx + dgy) * ISO_HALF_H) / 18;
        hero.sector = sectorForScreenVector(vx, vy);
      } else {
        hero.moving = false;
        clickTarget = null;
      }
    }
    const focus = focusPoint();
    const k = Math.min(1, dt * 9);
    camX += (focus.x - camX) * k;
    camY += (focus.y - camY) * k;
  };

  const drawShadow = (sx: number, sy: number, rx: number, ry: number, alpha: number): void => {
    ctx.globalAlpha = alpha;
    ctx.drawImage(shadowCanvas, sx - rx, sy - ry, rx * 2, ry * 2);
    ctx.globalAlpha = 1;
  };

  /** Visible local grid range (tile coordinates) for the current camera view. */
  const visibleGrid = (): { gx0: number; gx1: number; gy0: number; gy1: number } => {
    const wx0 = camX - viewW / 2 - ISO_HALF_W;
    const wx1 = camX + viewW / 2 + ISO_HALF_W;
    const wy0 = camY - viewH / 2 - ISO_HALF_H;
    const wy1 = camY + viewH / 2 + ISO_HALF_H;
    let gx0 = Infinity;
    let gx1 = -Infinity;
    let gy0 = Infinity;
    let gy1 = -Infinity;
    for (const [x, y] of [
      [wx0, wy0],
      [wx1, wy0],
      [wx1, wy1],
      [wx0, wy1],
    ] as const) {
      const g = isoToGrid(x, y);
      gx0 = Math.min(gx0, g.gx);
      gx1 = Math.max(gx1, g.gx);
      gy0 = Math.min(gy0, g.gy);
      gy1 = Math.max(gy1, g.gy);
    }
    return {
      gx0: Math.max(0, Math.floor(gx0)),
      gx1: Math.min(zone.w - 1, Math.ceil(gx1)),
      gy0: Math.max(0, Math.floor(gy0)),
      gy1: Math.min(zone.h - 1, Math.ceil(gy1)),
    };
  };

  const drawTerrain = (): void => {
    const r = visibleGrid();
    for (let gy = r.gy0; gy <= r.gy1; gy++) {
      for (let gx = r.gx0; gx <= r.gx1; gx++) {
        const t = zone.terrain[gy * zone.w + gx] ?? 0;
        const w = gridToIso(gx, gy);
        const sx = w.x - camX + viewW / 2;
        const sy = w.y - camY + viewH / 2;
        if (sx < -ISO_HALF_W - 4 || sx > viewW + ISO_HALF_W + 4 || sy < -ISO_HALF_H - 4 || sy > viewH + ISO_HALF_H + 4)
          continue;
        const h = hash2(gx + 29, gy + 47);
        const variant =
          t === ISO_TERRAIN.dirt
            ? dirtVariants[Math.floor(h * TILE_VARIANTS) % TILE_VARIANTS]!
            : t === ISO_TERRAIN.water
              ? mudVariants[Math.floor(h * TILE_VARIANTS) % TILE_VARIANTS]!
              : t === ISO_TERRAIN.rock || t === ISO_TERRAIN.marsh
                ? mudVariants[Math.floor(hash2(gx + 3, gy + 5) * TILE_VARIANTS) % TILE_VARIANTS]!
                : grassVariants[Math.floor(h * TILE_VARIANTS) % TILE_VARIANTS]!;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(sx, sy - ISO_HALF_H - 1);
        ctx.lineTo(sx + ISO_HALF_W + 1, sy);
        ctx.lineTo(sx, sy + ISO_HALF_H + 1);
        ctx.lineTo(sx - ISO_HALF_W - 1, sy);
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(variant, sx - ISO_HALF_W - 1, sy - ISO_HALF_H - 1);
        if (t === ISO_TERRAIN.water) {
          // Water tiles: dark translucent tint over the muddy ground texture (ISO-6 will add shores/waves).
          ctx.fillStyle = 'rgba(18, 44, 66, 0.72)';
          ctx.fillRect(sx - ISO_HALF_W - 1, sy - ISO_HALF_H - 1, ISO_TILE_W + 2, ISO_TILE_H + 2);
        } else if (t === ISO_TERRAIN.rock) {
          ctx.fillStyle = 'rgba(40, 38, 36, 0.45)';
          ctx.fillRect(sx - ISO_HALF_W - 1, sy - ISO_HALF_H - 1, ISO_TILE_W + 2, ISO_TILE_H + 2);
        }
        ctx.restore();
      }
    }
  };

  const render = (): void => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#0c100b';
    ctx.fillRect(0, 0, viewW, viewH);
    drawTerrain();

    // Painter's order: depth = gx + gy (larger draws later).
    const items: DrawItem[] = [];
    let order = 0;
    let vis = 0;
    const marginX = 420;
    for (const p of zone.props) {
      const w = gridToIso(p.gx, p.gy);
      const sx = w.x - camX + viewW / 2;
      const sy = w.y - camY + viewH / 2;
      if (sx < -marginX || sx > viewW + marginX || sy < -520 || sy > viewH + 360) continue;
      vis++;
      items.push({ depth: isoDepth(p.gx, p.gy), order: order++, type: 'prop', sx, sy, prop: p });
    }
    visibleProps = vis;
    {
      const w = gridToIso(hero.gx, hero.gy);
      items.push({
        depth: isoDepth(hero.gx, hero.gy),
        order: order++,
        type: 'hero',
        sx: w.x - camX + viewW / 2,
        sy: w.y - camY + viewH / 2,
      });
    }
    // Ground shadows first.
    for (const it of items) {
      if (it.type === 'prop' && it.prop) {
        const p = it.prop;
        const tall = p.kind === 'oak' || p.kind === 'pine' || p.kind === 'deadTree';
        const rx = tall ? p.heightPx * 0.34 : p.kind === 'house' ? p.heightPx * 0.62 : p.heightPx * 0.55;
        const ry = tall ? p.heightPx * 0.12 : p.kind === 'house' ? p.heightPx * 0.24 : p.heightPx * 0.2;
        drawShadow(it.sx, it.sy - 4, rx, ry, 0.42);
      } else {
        drawShadow(it.sx, it.sy + 1, H * 0.24, H * 0.11, 0.46);
      }
    }
    items.sort((a, b) => a.depth - b.depth || a.order - b.order);
    for (const it of items) {
      if (it.type === 'prop' && it.prop) {
        const cv = propCanvas(it.prop);
        ctx.drawImage(cv, it.sx - cv.width / 2, it.sy - cv.height);
      } else {
        const frameIdx = hero.moving ? Math.floor(hero.walkPhase) % lyraWalk.frames : 0 % lyraIdle.frames;
        const row = ((hero.sector % 16) + 16) % 16;
        const cv = heroFrameCanvas(hero.moving, frameIdx, row);
        const hx = it.sx - (HERO_CELL / 2) * HERO_SCALE;
        const hy = it.sy - HERO_BASELINE * HERO_SCALE;
        const tint = heroTintCanvas(hero.moving, frameIdx, row);
        ctx.save();
        ctx.globalAlpha = 0.62;
        ctx.drawImage(tint, hx - 1.5, hy - 3.5, tint.width, tint.height);
        ctx.drawImage(tint, hx + 1.5, hy - 2.5, tint.width, tint.height);
        ctx.restore();
        ctx.drawImage(cv, hx, hy, cv.width, cv.height);
      }
    }

    // Lighting E5: multiply vignette with hero light circle, then warm pulsing pools (house windows).
    if (vignetteCanvas) {
      ctx.globalCompositeOperation = 'multiply';
      ctx.drawImage(vignetteCanvas, 0, 0, viewW, viewH);
      ctx.globalCompositeOperation = 'source-over';
    }
    const tSec = performance.now() / 1000;
    ctx.globalCompositeOperation = 'lighter';
    for (const L of LIGHTS) {
      const w = gridToIso(L.gx, L.gy);
      const lx = w.x - camX + viewW / 2 + L.xOffPx;
      const ly = w.y - camY + viewH / 2 + L.yOffPx;
      L.sx = lx;
      L.sy = ly;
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
      const core = ctx.createRadialGradient(lx, ly - 8, 0, lx, ly - 8, 22 * pulse);
      core.addColorStop(0, 'rgba(255,226,170,0.8)');
      core.addColorStop(1, 'rgba(255,180,90,0)');
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(lx, ly - 8, 22 * pulse, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
  };

  const updateHud = (): void => {
    if (!infoEl) return;
    const sector = ((hero.sector % 16) + 16) % 16;
    const name = DIR16_ORDER[sector] ?? 'S';
    const tx = Math.floor(hero.gx);
    const ty = Math.floor(hero.gy);
    const t = zone.terrain[ty * zone.w + tx] ?? 0;
    const text = `Real Act 1 zone: ${zone.name} (${zone.id}) · real map ${zone.logicalW}x${zone.logicalH} logical tiles = ${zone.w}x${zone.h} iso diamonds (1 diamond = ${zone.cellTiles}x${zone.cellTiles} logical tiles) from act1-world map data · tile ${ISO_TILE_W}x${ISO_TILE_H} px (2:1), edge ${ISO_TILE_EDGE.toFixed(0)} px = ${TILE_EDGE_IN_HERO_HEIGHTS.toFixed(2)}x hero · hero ${H.toFixed(0)} px · tree 3-4H (${scalePx(SCALE_STANDARD.treeMin).toFixed(0)}-${scalePx(SCALE_STANDARD.treeMax).toFixed(0)} px) · house ${SCALE_STANDARD.house}H (${scalePx(SCALE_STANDARD.house).toFixed(0)} px) · barrel ${scalePx(SCALE_STANDARD.barrel).toFixed(0)} px · light ${HERO_LIGHT_RADIUS_H}H (${HERO_LIGHT_RADIUS_PX.toFixed(0)} px) + ${LIGHTS.length} warm lights · local grid (${hero.gx.toFixed(2)}, ${hero.gy.toFixed(2)}) = world (${(zone.x + hero.gx).toFixed(2)}, ${(zone.y + hero.gy).toFixed(2)}) · terrain ${terrainName(t)} · facing ${sector}/16 ${name}`;
    if (infoEl.textContent !== text) infoEl.textContent = text;
  };

  const isTypingTarget = (t: EventTarget | null): boolean =>
    t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement || t instanceof HTMLSelectElement;
  window.addEventListener('keydown', (e) => {
    if (isTypingTarget(e.target)) return;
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
    const g = isoToGrid(wx, wy);
    clickTarget = { gx: clamp(g.gx, 0.45, zone.w - 0.45), gy: clamp(g.gy, 0.45, zone.h - 0.45) };
  });

  // Debug/read-only hook for the Playwright smoke test (no state mutation helpers).
  const state = () => {
    const sector = ((hero.sector % 16) + 16) % 16;
    const w = gridToIso(hero.gx, hero.gy);
    const byKind: Record<string, number> = {};
    for (const p of zone.props) byKind[p.kind] = (byKind[p.kind] ?? 0) + 1;
    return {
      zoneId: zone.id,
      name: zone.name,
      w: zone.w,
      h: zone.h,
      logicalW: zone.logicalW,
      logicalH: zone.logicalH,
      cellTiles: zone.cellTiles,
      world: { x: zone.x, y: zone.y },
      terrain: zone.counts,
      props: { total: zone.props.length, visible: visibleProps, byKind },
      spawn: zone.spawn,
      spawnWorld: zone.spawnWorld,
      viewOverride: atParam ?? null,
      hero: {
        gx: hero.gx,
        gy: hero.gy,
        worldGx: zone.x + hero.gx * zone.cellTiles,
        worldGy: zone.y + hero.gy * zone.cellTiles,
        sector,
        sectorName: DIR16_ORDER[sector],
        moving: hero.moving,
      },
      heroScreen: [w.x - camX + viewW / 2, w.y - camY + viewH / 2],
      lighting: {
        heroLightRadiusH: HERO_LIGHT_RADIUS_H,
        heroLightRadiusPx: HERO_LIGHT_RADIUS_PX,
        lights: LIGHTS.length,
        lightsPulse: LIGHTS.every((l) => l.pulse > 0),
        heroRim: true,
        vignette: Boolean(vignetteCanvas),
      },
      scale: {
        tileW: ISO_TILE_W,
        tileH: ISO_TILE_H,
        edgePx: ISO_TILE_EDGE,
        heroFigurePx: HERO_FIGURE_PX,
        edgeInHeroHeights: TILE_EDGE_IN_HERO_HEIGHTS,
        standard: SCALE_STANDARD,
        housePx: scalePx(SCALE_STANDARD.house),
        treeMinPx: scalePx(SCALE_STANDARD.treeMin),
        treeMaxPx: scalePx(SCALE_STANDARD.treeMax),
      },
      heroRadius: HERO_RADIUS,
    };
  };
  (window as unknown as { __isoZone?: unknown }).__isoZone = { state };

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
  const statusEl = document.getElementById('iso-zone-status');
  if (statusEl) statusEl.textContent = `Failed to start: ${err instanceof Error ? err.message : String(err)}`;
  console.error(err);
});
