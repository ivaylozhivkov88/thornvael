import { ObjectKind, Terrain, type GameMap, type MapObject } from './map';
import { FP, type Sim } from './sim/sim';
import { MinimapPingQueue, drawMinimapPings, type MinimapPingKind } from './ui-extra/minimap-pings';

const SCALE = 3; // fallback backing pixels per tile before the first browser draw
const TWO_PI = Math.PI * 2;

/**
 * HUD chrome the automap must never paint over. The canvas sits above the HUD in z-order
 * (z-index 14), so the sketch is clipped around these live DOM rectangles on every draw.
 */
const HUD_CUTOUT_SELECTOR = [
  '.bar',
  '#objectives',
  '.gothic-hud-tracker',
  '#squad-bar',
  '.squad-bar',
  '#gothic-hud',
  '#btn-alt',
  '#btn-minimap-toggle',
  '#toast',
  '.virtual-stick-container',
].join(',');

interface CutRect {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/**
 * D2-style semi-transparent automap overlay.
 *
 * The canvas is a full-viewport, pointer-transparent layer drawn above the HUD: it has no
 * opaque panel background and sketches the explored world around the hero in clean, readable
 * strokes over the live game. Toggled open with [M] / [+/-].
 *
 * Visual hierarchy (what the player should read at a glance):
 *  - explored floor: translucent dark veil (deeper in memory, lighter inside current vision)
 *  - roads (dirt): warm tan washes that trace the walkable routes
 *  - water: blue fill with crisp pale-blue coastline
 *  - walls/rock: slate fill with bright contour edges
 *  - woods: merged dark-green foliage blocks (no per-tree dots)
 *  - buildings: small amber roof glyphs
 *  - markers: hero gold diamond, allies blue discs, foes red discs, shrines gold rings,
 *    quest goal pulsing gold diamond clamped to the screen edge
 */
export class Minimap {
  private readonly ctx: CanvasRenderingContext2D;
  private readonly scale: number;
  private readonly objectAt: Int8Array;
  private readonly buildings: readonly MapObject[];
  private readonly props: readonly MapObject[];
  private questGoal: { x: number; y: number } | null = null;
  readonly pingQueue = new MinimapPingQueue({ maxPings: 12, defaultDurationMs: 3200, maxPulseRadius: 14 });

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly map: GameMap,
  ) {
    const maxDim = Math.max(map.w, map.h);
    this.scale = maxDim > 128 ? Math.max(0.25, 256 / maxDim) : SCALE;
    canvas.width = Math.round(map.w * this.scale);
    canvas.height = Math.round(map.h * this.scale);
    this.ctx = canvas.getContext('2d')!;
    // Static object lookup for the automap sketch (trees, houses, props).
    this.objectAt = new Int8Array(map.w * map.h).fill(-1);
    const buildings: MapObject[] = [];
    const props: MapObject[] = [];
    for (const o of map.objects) {
      const size = o.kind === ObjectKind.House ? 2 : 1;
      for (let dy = 0; dy < size; dy++) {
        for (let dx = 0; dx < size; dx++) {
          const x = o.x + dx;
          const y = o.y + dy;
          if (x < 0 || y < 0 || x >= map.w || y >= map.h) continue;
          const idx = y * map.w + x;
          if (this.objectAt[idx] < 0) this.objectAt[idx] = o.kind;
        }
      }
      if (o.kind === ObjectKind.House) buildings.push(o);
      else if (o.kind !== ObjectKind.Tree) props.push(o);
    }
    this.buildings = buildings;
    this.props = props;
  }

  /** Match the backing store to the CSS viewport so strokes stay crisp (and memory bounded). */
  private fitCanvas(): { w: number; h: number; dpr: number } {
    const c = this.canvas as HTMLCanvasElement & { clientWidth?: number; clientHeight?: number };
    const cw = c.clientWidth ?? 0;
    const ch = c.clientHeight ?? 0;
    if (cw > 0 && ch > 0) {
      const raw = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
      const dpr = Math.max(1, Math.min(raw, 1.5));
      const bw = Math.max(1, Math.round(cw * dpr));
      const bh = Math.max(1, Math.round(ch * dpr));
      if (this.canvas.width !== bw || this.canvas.height !== bh) {
        this.canvas.width = bw;
        this.canvas.height = bh;
      }
      return { w: cw, h: ch, dpr };
    }
    return { w: this.canvas.width || 1, h: this.canvas.height || 1, dpr: 1 };
  }

  /** Live HUD rectangles (in CSS pixels) that the automap sketch must leave clear. */
  private hudCutRects(W: number, H: number): CutRect[] {
    if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return [];
    let nodes: ArrayLike<Element>;
    try {
      nodes = document.querySelectorAll(HUD_CUTOUT_SELECTOR);
    } catch {
      return [];
    }
    const out: CutRect[] = [];
    const styleFn = typeof window !== 'undefined' && typeof window.getComputedStyle === 'function' ? window.getComputedStyle : null;
    for (let i = 0; i < nodes.length; i++) {
      const el = nodes[i] as HTMLElement;
      const rect = el.getBoundingClientRect?.();
      if (!rect || rect.width <= 0 || rect.height <= 0) continue;
      const cs = styleFn ? styleFn.call(window, el) : null;
      if (cs && (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0')) continue;
      const pad = 4;
      const x0 = Math.max(0, rect.left - pad);
      const y0 = Math.max(0, rect.top - pad);
      const x1 = Math.min(W, rect.right + pad);
      const y1 = Math.min(H, rect.bottom + pad);
      if (x1 > x0 && y1 > y0) out.push({ x0, y0, x1, y1 });
    }
    return out;
  }

  /**
   * Clip to the viewport minus the HUD rectangles. The rectangles may overlap (bar + tracker,
   * HUD + buttons), so the free area is decomposed into disjoint grid cells before clipping.
   */
  private clipOutsideCutouts(g: CanvasRenderingContext2D, W: number, H: number, cuts: readonly CutRect[]): void {
    if (cuts.length === 0 || typeof g.clip !== 'function') return;
    const xsSet = new Set<number>([0, W]);
    const ysSet = new Set<number>([0, H]);
    for (const c of cuts) {
      xsSet.add(Math.max(0, Math.min(W, c.x0)));
      xsSet.add(Math.max(0, Math.min(W, c.x1)));
      ysSet.add(Math.max(0, Math.min(H, c.y0)));
      ysSet.add(Math.max(0, Math.min(H, c.y1)));
    }
    const xs = [...xsSet].sort((a, b) => a - b);
    const ys = [...ysSet].sort((a, b) => a - b);
    if (xs.length < 2 || ys.length < 2) return;
    g.beginPath();
    const addRect = (x0: number, y0: number, x1: number, y1: number): void => {
      if (x1 - x0 <= 0.001 || y1 - y0 <= 0.001) return;
      g.moveTo(x0, y0);
      g.lineTo(x1, y0);
      g.lineTo(x1, y1);
      g.lineTo(x0, y1);
      g.closePath();
    };
    for (let j = 0; j < ys.length - 1; j++) {
      const cy = (ys[j] + ys[j + 1]) / 2;
      const row: boolean[] = [];
      for (let i = 0; i < xs.length - 1; i++) {
        const cx = (xs[i] + xs[i + 1]) / 2;
        let covered = false;
        for (const c of cuts) {
          if (cx >= c.x0 && cx <= c.x1 && cy >= c.y0 && cy <= c.y1) {
            covered = true;
            break;
          }
        }
        row.push(covered);
      }
      let i = 0;
      while (i < row.length) {
        while (i < row.length && row[i]) i++;
        const start = i;
        while (i < row.length && !row[i]) i++;
        if (i > start) addRect(xs[start], ys[j], xs[i], ys[j + 1]);
      }
    }
    g.clip();
  }

  /** Rounded-rect path built from line/arc calls (works with every canvas mock in tests). */
  private traceRoundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
    const rr = Math.max(0, Math.min(r, w / 2, h / 2));
    g.beginPath();
    g.moveTo(x + rr, y);
    g.lineTo(x + w - rr, y);
    g.arc(x + w - rr, y + rr, rr, -Math.PI / 2, 0);
    g.lineTo(x + w, y + h - rr);
    g.arc(x + w - rr, y + h - rr, rr, 0, Math.PI / 2);
    g.lineTo(x + rr, y + h);
    g.arc(x + rr, y + h - rr, rr, Math.PI / 2, Math.PI);
    g.lineTo(x, y + rr);
    g.arc(x + rr, y + rr, rr, Math.PI, Math.PI * 1.5);
    g.closePath();
  }

  /** Compact legend chip shown on wide viewports (hidden on phones where the map is tiny). */
  private drawLegend(g: CanvasRenderingContext2D, W: number, bottomSafe: number): void {
    if (W < 720) return;
    if (typeof g.fillText !== 'function' || typeof g.measureText !== 'function') return;
    const items: Array<{ label: string; kind: 'hero' | 'ally' | 'foe' | 'shrine' | 'goal' }> = [
      { label: 'You', kind: 'hero' },
      { label: 'Allies', kind: 'ally' },
      { label: 'Foes', kind: 'foe' },
      { label: 'Shrine', kind: 'shrine' },
      { label: 'Objective', kind: 'goal' },
    ];
    g.save?.();
    g.font = '600 11px "Segoe UI", system-ui, sans-serif';
    g.textBaseline = 'middle';
    g.textAlign = 'left';
    const iconW = 14;
    const gapItems = 14;
    const padX = 12;
    const panelH = 26;
    const widths = items.map((it) => {
      const m = g.measureText(it.label) as TextMetrics | undefined;
      const tw = m && typeof m.width === 'number' ? m.width : it.label.length * 6.2;
      return iconW + 5 + tw;
    });
    const total = widths.reduce((a, b) => a + b, 0) + gapItems * (items.length - 1) + padX * 2;
    // Bottom-left, just above the HUD: clear of the centred/right-hand toasts and chat bubbles.
    const x = 16;
    const y = Math.round(bottomSafe - panelH - 10);
    if (y < 96 || x + total > W - 16) {
      g.restore?.();
      return;
    }
    this.traceRoundRect(g, x, y, total, panelH, 8);
    g.fillStyle = 'rgba(9, 13, 21, 0.72)';
    g.fill();
    g.strokeStyle = 'rgba(190, 160, 100, 0.5)';
    g.lineWidth = 1;
    g.stroke();
    let cx = x + padX;
    const cy = y + panelH / 2;
    for (let k = 0; k < items.length; k++) {
      const it = items[k];
      const ix = cx + 6;
      if (it.kind === 'ally' || it.kind === 'foe') {
        g.fillStyle = it.kind === 'ally' ? '#6fb6ff' : '#ff5a4a';
        g.strokeStyle = 'rgba(8, 16, 28, 0.85)';
        g.lineWidth = 1.2;
        g.beginPath();
        g.arc(ix, cy, 3.6, 0, TWO_PI);
        g.fill();
        g.stroke();
      } else if (it.kind === 'shrine') {
        g.strokeStyle = 'rgba(255, 215, 90, 0.95)';
        g.lineWidth = 1.6;
        g.beginPath();
        g.arc(ix, cy, 3.8, 0, TWO_PI);
        g.stroke();
        g.fillStyle = 'rgba(255, 236, 160, 0.95)';
        g.beginPath();
        g.arc(ix, cy, 1.3, 0, TWO_PI);
        g.fill();
      } else {
        const r = it.kind === 'hero' ? 4.6 : 4.2;
        g.beginPath();
        g.moveTo(ix, cy - r);
        g.lineTo(ix + r, cy);
        g.lineTo(ix, cy + r);
        g.lineTo(ix - r, cy);
        g.closePath();
        g.fillStyle = '#ffe066';
        g.strokeStyle = it.kind === 'hero' ? 'rgba(255, 247, 207, 0.95)' : 'rgba(90, 56, 0, 0.95)';
        g.lineWidth = 1.2;
        g.fill();
        g.stroke();
      }
      g.fillStyle = 'rgba(238, 228, 206, 0.94)';
      g.fillText(it.label, cx + iconW + 2, cy + 0.5);
      cx += widths[k] + gapItems;
    }
    g.restore?.();
  }

  /** Redraw. `view` is the camera rectangle in tiles. */
  draw(sim: Sim, view: { x0: number; y0: number; x1: number; y1: number }, selected: ReadonlySet<number>): void {
    const { map, objectAt } = this;
    const { w: W, h: H, dpr } = this.fitCanvas();
    const g = this.ctx;
    g.setTransform?.(dpr, 0, 0, dpr, 0, 0);
    g.clearRect?.(0, 0, W, H);
    g.imageSmoothingEnabled = true;
    g.lineCap = 'round';
    g.lineJoin = 'round';

    const heroId = sim.hero ? sim.hero.id : 0;
    let hx = map.w / 2;
    let hy = map.h / 2;
    if (sim.hero && sim.count > heroId) {
      hx = sim.x[heroId] / FP;
      hy = sim.y[heroId] / FP;
    }
    const minDim = Math.min(W, H);
    const s = Math.max(9, Math.min(26, minDim / 34));
    // Anchor the automap on the hero's real on-screen position (the camera can clamp at map
    // edges), so the hero marker sits on the hero sprite and the sketch stays around them.
    let heroScreenX = W / 2;
    let heroScreenY = H / 2;
    const viewW = view.x1 - view.x0;
    const viewH = view.y1 - view.y0;
    if (viewW > 0.001 && viewH > 0.001) {
      heroScreenX = ((hx - view.x0) / viewW) * W;
      heroScreenY = ((hy - view.y0) / viewH) * H;
    }
    const ox = heroScreenX - hx * s;
    const oy = heroScreenY - hy * s;

    const tx0 = Math.max(0, Math.floor(-ox / s) - 1);
    const ty0 = Math.max(0, Math.floor(-oy / s) - 1);
    const tx1 = Math.min(map.w - 1, Math.ceil((W - ox) / s) + 1);
    const ty1 = Math.min(map.h - 1, Math.ceil((H - oy) / s) + 1);

    const now = typeof performance !== 'undefined' ? performance.now() : 0;
    const cuts = this.hudCutRects(W, H);
    let bottomSafe = H;
    for (const c of cuts) if (c.y1 >= H - 2) bottomSafe = Math.min(bottomSafe, c.y0);

    // Tile feature classes used for contour edges:
    // 0 floor/outside, 1 water, 2 woods, 3 house, 4 prop, 5 wall/rock.
    const classAt = (x: number, y: number): number => {
      if (x < 0 || y < 0 || x >= map.w || y >= map.h) return 0;
      const i = y * map.w + x;
      if (!sim.explored[i]) return 0;
      const t = map.terrain[i];
      if (t === Terrain.Water) return 1;
      const k = objectAt[i];
      if (k === ObjectKind.Tree) return 2;
      if (k === ObjectKind.House) return 3;
      if (k >= 0) return 4;
      if (t === Terrain.Rock || map.blocked[i] === 1) return 5;
      return 0;
    };

    g.save?.();
    this.clipOutsideCutouts(g, W, H, cuts);

    // 1. Explored floor veil + terrain washes. Memory is deeper/dimmer than current vision.
    for (let ty = ty0; ty <= ty1; ty++) {
      for (let tx = tx0; tx <= tx1; tx++) {
        const idx = ty * map.w + tx;
        if (!sim.explored[idx]) continue;
        const visible = sim.visible[idx] === 1;
        const vis = visible ? 1 : 0.55;
        const x = ox + tx * s;
        const y = oy + ty * s;
        g.fillStyle = visible ? 'rgba(6, 10, 18, 0.16)' : 'rgba(6, 10, 18, 0.32)';
        g.fillRect(x - 0.3, y - 0.3, s + 0.6, s + 0.6);
        const t = map.terrain[idx];
        const kind = objectAt[idx];
        if (t === Terrain.Water) {
          g.fillStyle = `rgba(56, 128, 224, ${0.42 * vis})`;
          g.fillRect(x - 0.25, y - 0.25, s + 0.5, s + 0.5);
        } else if (t === Terrain.Dirt) {
          g.fillStyle = `rgba(212, 180, 128, ${0.22 * vis})`;
          g.fillRect(x - 0.25, y - 0.25, s + 0.5, s + 0.5);
        } else if (t === Terrain.Marsh) {
          g.fillStyle = `rgba(104, 152, 112, ${0.24 * vis})`;
          g.fillRect(x - 0.25, y - 0.25, s + 0.5, s + 0.5);
        } else if (t === Terrain.Rock) {
          g.fillStyle = `rgba(140, 160, 188, ${0.24 * vis})`;
          g.fillRect(x - 0.25, y - 0.25, s + 0.5, s + 0.5);
        } else if (kind === ObjectKind.Tree) {
          // Woods are a soft dark-green wash (no per-tree dots); contiguous groves merge naturally.
          g.fillStyle = `rgba(32, 72, 46, ${0.3 * vis})`;
          g.fillRect(x - 0.25, y - 0.25, s + 0.5, s + 0.5);
        } else if (kind >= 0) {
          // Houses (drawn as roof glyphs below) and props (drawn as small squares below).
        } else if (map.blocked[idx] === 1) {
          g.fillStyle = `rgba(140, 160, 188, ${0.24 * vis})`;
          g.fillRect(x - 0.25, y - 0.25, s + 0.5, s + 0.5);
        }
      }
    }

    // 2. Contour outlines: coastlines and wall edges (never interior double lines; no tree dots).
    const waterW = Math.max(1.2, Math.min(2, s * 0.085));
    const wallW = Math.max(1.4, Math.min(2, s * 0.095));
    for (let ty = ty0; ty <= ty1; ty++) {
      for (let tx = tx0; tx <= tx1; tx++) {
        const idx = ty * map.w + tx;
        if (!sim.explored[idx]) continue;
        const c = classAt(tx, ty);
        if (c !== 1 && c !== 5) continue;
        const vis = sim.visible[idx] ? 1 : 0.55;
        const x = ox + tx * s;
        const y = oy + ty * s;
        const r = x + s;
        const b = y + s;
        const up = classAt(tx, ty - 1) !== c;
        const down = classAt(tx, ty + 1) !== c;
        const left = classAt(tx - 1, ty) !== c;
        const right = classAt(tx + 1, ty) !== c;
        if (!up && !down && !left && !right) continue;
        g.beginPath();
        if (up) {
          g.moveTo(x, y);
          g.lineTo(r, y);
        }
        if (down) {
          g.moveTo(x, b);
          g.lineTo(r, b);
        }
        if (left) {
          g.moveTo(x, y);
          g.lineTo(x, b);
        }
        if (right) {
          g.moveTo(r, y);
          g.lineTo(r, b);
        }
        if (c === 1) {
          g.strokeStyle = `rgba(160, 214, 255, ${0.92 * vis})`;
          g.lineWidth = waterW;
        } else {
          g.strokeStyle = `rgba(226, 238, 255, ${0.8 * vis})`;
          g.lineWidth = wallW;
        }
        g.stroke();
      }
    }

    // 3. Buildings as amber roof glyphs.
    for (const o of this.buildings) {
      if (o.destroyed) continue;
      const size = 2;
      if (o.x + size <= tx0 || o.x > tx1 || o.y + size <= ty0 || o.y > ty1) continue;
      let seen = false;
      let visible = false;
      for (let dy = 0; dy < size && !visible; dy++) {
        for (let dx = 0; dx < size; dx++) {
          const xx = o.x + dx;
          const yy = o.y + dy;
          if (xx < 0 || yy < 0 || xx >= map.w || yy >= map.h) continue;
          const i = yy * map.w + xx;
          if (sim.explored[i]) seen = true;
          if (sim.visible[i]) {
            visible = true;
            seen = true;
          }
        }
      }
      if (!seen) continue;
      const vis = visible ? 1 : 0.55;
      const x = ox + o.x * s;
      const y = oy + o.y * s;
      const w = size * s;
      const pad = Math.min(2.4, s * 0.14);
      const x0 = x + pad;
      const y0 = y + pad;
      const x1 = x + w - pad;
      const y1 = y + w - pad;
      const midY = y0 + (y1 - y0) * 0.42;
      const cx = (x0 + x1) / 2;
      g.beginPath();
      g.moveTo(x0, y1);
      g.lineTo(x1, y1);
      g.lineTo(x1, midY);
      g.lineTo(cx, y0);
      g.lineTo(x0, midY);
      g.closePath();
      g.fillStyle = `rgba(255, 203, 120, ${0.2 * vis})`;
      g.fill();
      g.strokeStyle = `rgba(255, 228, 170, ${0.9 * vis})`;
      g.lineWidth = Math.max(1.4, Math.min(2, s * 0.085));
      g.stroke();
      g.beginPath();
      g.moveTo(x0 + (x1 - x0) * 0.2, midY);
      g.lineTo(x1 - (x1 - x0) * 0.2, midY);
      g.strokeStyle = `rgba(255, 228, 170, ${0.4 * vis})`;
      g.lineWidth = 1;
      g.stroke();
    }

    // 4. Destructible props as small amber squares (rare, so the map stays free of dot noise).
    for (const o of this.props) {
      if (o.destroyed) continue;
      if (o.x < tx0 || o.x > tx1 || o.y < ty0 || o.y > ty1) continue;
      if (o.x < 0 || o.y < 0 || o.x >= map.w || o.y >= map.h) continue;
      const idx = o.y * map.w + o.x;
      if (!sim.explored[idx]) continue;
      const vis = sim.visible[idx] ? 1 : 0.55;
      const cx = ox + (o.x + 0.5) * s;
      const cy = oy + (o.y + 0.5) * s;
      const d = Math.max(2.5, s * 0.3);
      g.fillStyle = `rgba(240, 196, 108, ${0.5 * vis})`;
      g.fillRect(cx - d / 2, cy - d / 2, d, d);
    }

    // 5. Shrines (gold rings with a bright core).
    if (Array.isArray(sim.shrines)) {
      for (const sh of sim.shrines) {
        if (sh.x < 0 || sh.y < 0 || sh.x >= map.w || sh.y >= map.h) continue;
        const idx = sh.y * map.w + sh.x;
        if (!sim.explored[idx]) continue;
        const vis = sim.visible[idx] ? 1 : 0.6;
        const px = ox + (sh.x + 0.5) * s;
        const py = oy + (sh.y + 0.5) * s;
        if (px < -16 || px > W + 16 || py < -16 || py > H + 16) continue;
        const rr = Math.max(3.4, s * 0.3);
        g.strokeStyle = `rgba(255, 215, 90, ${0.9 * vis})`;
        g.lineWidth = 1.8;
        g.beginPath();
        g.arc(px, py, rr, 0, TWO_PI);
        g.stroke();
        g.fillStyle = `rgba(255, 236, 160, ${0.92 * vis})`;
        g.beginPath();
        g.arc(px, py, Math.max(1.3, rr * 0.32), 0, TWO_PI);
        g.fill();
      }
    }

    // Collect units once: party/allies (in explored), visible enemies, and off-screen enemies.
    const allies: { px: number; py: number; selected: boolean }[] = [];
    const foes: { px: number; py: number }[] = [];
    const campCandidates: { x: number; y: number }[] = [];
    for (let i = 0; i < sim.count; i++) {
      if (sim.hidden?.[i]) continue;
      if (sim.cb.hp[i] <= 0) continue;
      const mine = sim.team[i] === 0;
      if (i === heroId && mine) continue;
      const tx = sim.x[i] / FP;
      const ty = sim.y[i] / FP;
      const itx = Math.floor(tx);
      const ity = Math.floor(ty);
      const inb = itx >= 0 && ity >= 0 && itx < map.w && ity < map.h;
      if (mine) {
        if (!inb) continue;
        if (!sim.explored[ity * map.w + itx]) continue;
        const px = ox + tx * s;
        const py = oy + ty * s;
        if (px < -20 || px > W + 20 || py < -20 || py > H + 20) continue;
        allies.push({ px, py, selected: selected.has(i) });
      } else {
        if (inb && sim.visible[ity * map.w + itx]) {
          const px = ox + tx * s;
          const py = oy + ty * s;
          if (px < -20 || px > W + 20 || py < -20 || py > H + 20) continue;
          foes.push({ px, py });
        } else if (inb) {
          campCandidates.push({ x: tx, y: ty });
        }
      }
    }

    // 6. Subtle pulsing radar for raider camps outside current vision + a direction arrow by the hero.
    if (campCandidates.length > 0) {
      const camps: { x: number; y: number }[] = [];
      for (const c of campCandidates) {
        let found = false;
        for (const camp of camps) {
          if (Math.hypot(camp.x - c.x, camp.y - c.y) < 6) {
            found = true;
            break;
          }
        }
        if (!found) camps.push(c);
      }
      const pulsePhase = (now % 1700) / 1700;
      const pulseRadius = 5 + pulsePhase * 11;
      const pulseAlpha = Math.max(0, 1 - pulsePhase) * 0.5;
      for (const camp of camps) {
        const px = ox + camp.x * s;
        const py = oy + camp.y * s;
        if (px < -16 || px > W + 16 || py < -16 || py > H + 16) continue;
        g.strokeStyle = `rgba(255, 92, 76, ${pulseAlpha})`;
        g.lineWidth = 1.4;
        g.beginPath();
        g.arc(px, py, pulseRadius, 0, TWO_PI);
        g.stroke();
        const d = 3.2;
        g.fillStyle = `rgba(255, 92, 76, ${0.55 + 0.3 * (1 - pulsePhase)})`;
        g.beginPath();
        g.moveTo(px, py - d);
        g.lineTo(px + d, py);
        g.lineTo(px, py + d);
        g.lineTo(px - d, py);
        g.closePath();
        g.fill();
      }
      const heroAlive = sim.hero && sim.count > heroId && sim.cb.hp[heroId] > 0;
      if (heroAlive && camps.length > 0) {
        let nearestDist = Infinity;
        let nearestCamp = camps[0];
        for (const camp of camps) {
          const d = Math.hypot(camp.x - hx, camp.y - hy);
          if (d < nearestDist) {
            nearestDist = d;
            nearestCamp = camp;
          }
        }
        if (nearestCamp && nearestDist > 8) {
          const angle = Math.atan2(nearestCamp.y - hy, nearestCamp.x - hx);
          const cx = heroScreenX;
          const cy = heroScreenY;
          const indicatorDist = Math.min(34, Math.max(22, nearestDist * s * 0.25));
          const tipX = cx + Math.cos(angle) * indicatorDist;
          const tipY = cy + Math.sin(angle) * indicatorDist;
          const pulse = 0.5 + 0.5 * Math.sin(now / 350);
          const arrowSize = 4.5;
          g.strokeStyle = `rgba(255, 180, 50, ${0.45 + 0.35 * pulse})`;
          g.fillStyle = `rgba(255, 80, 60, ${0.62 + 0.32 * pulse})`;
          g.lineWidth = 1.2;
          g.beginPath();
          g.moveTo(tipX, tipY);
          g.lineTo(tipX + Math.cos(angle + 2.5) * arrowSize, tipY + Math.sin(angle + 2.5) * arrowSize);
          g.lineTo(cx + Math.cos(angle) * (indicatorDist * 0.4), cy + Math.sin(angle) * (indicatorDist * 0.4));
          g.lineTo(tipX + Math.cos(angle - 2.5) * arrowSize, tipY + Math.sin(angle - 2.5) * arrowSize);
          g.closePath();
          g.fill();
          g.stroke();
        }
      }
    }
    g.restore?.();

    // 7. Legend chip (wide viewports only, above the bottom HUD, never clipped by toasts).
    this.drawLegend(g, W, bottomSafe);

    // 8. Units: party/allies in blue (selected green), enemies in red — crisp rimmed discs.
    const rAlly = Math.max(3.2, Math.min(6, s * 0.24));
    const rFoe = Math.max(3.2, Math.min(6.2, s * 0.26));
    for (const a of allies) {
      g.fillStyle = a.selected ? '#a8ff8a' : '#6fb6ff';
      g.strokeStyle = 'rgba(8, 16, 28, 0.85)';
      g.lineWidth = 1.5;
      g.beginPath();
      g.arc(a.px, a.py, rAlly, 0, TWO_PI);
      g.fill();
      g.stroke();
      g.fillStyle = 'rgba(255, 255, 255, 0.6)';
      g.beginPath();
      g.arc(a.px - rAlly * 0.28, a.py - rAlly * 0.28, Math.max(0.9, rAlly * 0.3), 0, TWO_PI);
      g.fill();
    }
    for (const f of foes) {
      g.fillStyle = '#ff5a4a';
      g.strokeStyle = 'rgba(28, 6, 6, 0.9)';
      g.lineWidth = 1.6;
      g.beginPath();
      g.arc(f.px, f.py, rFoe, 0, TWO_PI);
      g.fill();
      g.stroke();
      g.fillStyle = 'rgba(255, 214, 196, 0.8)';
      g.beginPath();
      g.arc(f.px, f.py, Math.max(0.9, rFoe * 0.28), 0, TWO_PI);
      g.fill();
    }

    // 9. Hero: bright gold pulsing diamond.
    if (sim.hero && sim.count > heroId && sim.cb.hp[heroId] > 0) {
      const heroPx = heroScreenX;
      const heroPy = heroScreenY;
      const r = Math.max(5.5, Math.min(10, s * 0.42));
      const pulse = 0.5 + 0.5 * Math.sin(now / 420);
      g.fillStyle = `rgba(255, 224, 120, ${0.1 + 0.06 * pulse})`;
      g.beginPath();
      g.arc(heroPx, heroPy, r * 2.4, 0, TWO_PI);
      g.fill();
      g.strokeStyle = `rgba(255, 224, 130, ${0.42 + 0.28 * pulse})`;
      g.lineWidth = 1.2;
      g.beginPath();
      g.arc(heroPx, heroPy, r * 1.6, 0, TWO_PI);
      g.stroke();
      g.fillStyle = '#ffe066';
      g.strokeStyle = 'rgba(255, 247, 207, 0.95)';
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(heroPx, heroPy - r);
      g.lineTo(heroPx + r * 0.82, heroPy);
      g.lineTo(heroPx, heroPy + r);
      g.lineTo(heroPx - r * 0.82, heroPy);
      g.closePath();
      g.fill();
      g.stroke();
      g.fillStyle = 'rgba(70, 42, 0, 0.9)';
      g.beginPath();
      g.arc(heroPx, heroPy, Math.max(1, r * 0.2), 0, TWO_PI);
      g.fill();
    }

    // 10. Pings (tile-space transformed into the hero-centred overlay).
    if (this.pingQueue.size() > 0) {
      g.save?.();
      g.translate?.(ox, oy);
      drawMinimapPings(g, this.pingQueue, s);
      g.restore?.();
    }

    // 11. Quest objective: pulsing gold diamond, clamped to the viewport edge when far away.
    const goal = this.questGoal;
    if (goal) {
      const pulsePhase = (now % 1200) / 1200;
      const pulseAlpha = Math.max(0, 1 - pulsePhase);
      let gx = ox + goal.x * s;
      let gy = oy + goal.y * s;
      const inset = 28;
      const dx = gx - W / 2;
      const dy = gy - H / 2;
      const off = gx < inset || gx > W - inset || gy < inset || gy > H - inset;
      if (off) {
        const k = Math.min(
          (W / 2 - inset) / Math.max(Math.abs(dx), 1e-3),
          (H / 2 - inset) / Math.max(Math.abs(dy), 1e-3),
        );
        gx = W / 2 + dx * k;
        gy = H / 2 + dy * k;
      }
      g.save?.();
      const d = 6;
      g.beginPath();
      g.moveTo(gx, gy - d);
      g.lineTo(gx + d, gy);
      g.lineTo(gx, gy + d);
      g.lineTo(gx - d, gy);
      g.closePath();
      g.fillStyle = '#ffe066';
      g.fill();
      g.strokeStyle = 'rgba(90, 56, 0, 0.95)';
      g.lineWidth = 1.2;
      g.stroke();
      if (off) {
        // Direction chevron pointing towards the off-screen objective.
        const ang = Math.atan2(dy, dx);
        const baseR = 11;
        const tipR = 19;
        const half = 0.42;
        g.beginPath();
        g.moveTo(gx + Math.cos(ang) * tipR, gy + Math.sin(ang) * tipR);
        g.lineTo(gx + Math.cos(ang + half) * baseR, gy + Math.sin(ang + half) * baseR);
        g.lineTo(gx + Math.cos(ang - half) * baseR, gy + Math.sin(ang - half) * baseR);
        g.closePath();
        g.fillStyle = '#ffe066';
        g.fill();
        g.strokeStyle = 'rgba(90, 56, 0, 0.95)';
        g.lineWidth = 1.1;
        g.stroke();
      }
      g.strokeStyle = `rgba(255, 215, 0, ${pulseAlpha * 0.9})`;
      g.lineWidth = 1.8;
      g.beginPath();
      g.arc(gx, gy, 4 + pulsePhase * 10, 0, TWO_PI);
      g.stroke();
      g.strokeStyle = `rgba(255, 245, 160, ${pulseAlpha * 0.75})`;
      g.lineWidth = 1;
      g.beginPath();
      g.arc(gx, gy, 2 + pulsePhase * 4, 0, TWO_PI);
      g.stroke();
      g.restore?.();
    }
  }

  setQuestGoal(x: number | null, y: number | null): void {
    if (x !== null && y !== null) {
      this.questGoal = { x, y };
    } else {
      this.questGoal = null;
    }
  }

  getQuestGoal(): { x: number; y: number } | null {
    return this.questGoal;
  }

  /** Push an animated tactical radar ping onto the minimap. */
  addPing(tileX: number, tileY: number, kind: MinimapPingKind = 'alert', label?: string, nowMs?: number): void {
    this.pingQueue.push(tileX, tileY, kind, nowMs, label);
  }

  clearPings(): void {
    this.pingQueue.clear();
  }

  /** Map tile coordinates for a pointer position given in client pixels. */
  tileAt(clientX: number, clientY: number): [number, number] {
    const r = this.canvas.getBoundingClientRect();
    return [
      Math.max(0, Math.min(this.map.w - 1, ((clientX - r.left) / r.width) * this.map.w)),
      Math.max(0, Math.min(this.map.h - 1, ((clientY - r.top) / r.height) * this.map.h)),
    ];
  }
}
