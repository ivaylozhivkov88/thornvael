import { ObjectKind, Terrain, type GameMap } from './map';
import { FP, type Sim } from './sim/sim';
import { MinimapPingQueue, drawMinimapPings, type MinimapPingKind } from './ui-extra/minimap-pings';

const SCALE = 3; // fallback backing pixels per tile before the first browser draw

/**
 * Diablo II-style semi-transparent automap overlay.
 *
 * The canvas is a full-viewport, pointer-transparent layer drawn above the HUD: it has no
 * opaque panel background and sketches the explored world around the hero in light, translucent
 * strokes over the live game. Zooming with `[+/-]` / [M] switches between the overview radius and
 * a closer radius centred on the hero.
 */
export class Minimap {
  private readonly ctx: CanvasRenderingContext2D;
  private readonly scale: number;
  private readonly objectAt: Int8Array;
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
    }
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

  /** Redraw. `view` is the camera rectangle in tiles (kept for API compatibility). */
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
    const zoomed = Boolean(this.canvas.classList?.contains('large'));
    const zoom = typeof window !== 'undefined' ? Math.max(0.75, Math.min(window.innerWidth / 1280, 1.35)) : 1;
    const minDim = Math.min(W, H);
    const baseS = Math.max(6, Math.min(22, (minDim * 0.82 * zoom) / 34));
    const s = zoomed ? baseS * 1.5 : baseS;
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

    const isBlocked = (x: number, y: number): boolean =>
      x >= 0 && y >= 0 && x < map.w && y < map.h && map.blocked[y * map.w + x] === 1;
    const terrainAt = (x: number, y: number, fallback: number): number =>
      x >= 0 && y >= 0 && x < map.w && y < map.h ? map.terrain[y * map.w + x] : fallback;

    // 1. Soft translucent terrain washes (paths, water, marsh) — never an opaque background.
    for (let ty = ty0; ty <= ty1; ty++) {
      for (let tx = tx0; tx <= tx1; tx++) {
        const idx = ty * map.w + tx;
        if (!sim.explored[idx]) continue;
        const vis = sim.visible[idx] ? 1 : 0.55;
        const t = map.terrain[idx];
        const x = ox + tx * s;
        const y = oy + ty * s;
        if (t === Terrain.Water) {
          g.fillStyle = `rgba(58, 132, 224, ${0.16 * vis})`;
          g.fillRect(x - 0.25, y - 0.25, s + 0.5, s + 0.5);
        } else if (t === Terrain.Dirt) {
          g.fillStyle = `rgba(216, 186, 128, ${0.11 * vis})`;
          g.fillRect(x - 0.25, y - 0.25, s + 0.5, s + 0.5);
        } else if (t === Terrain.Marsh) {
          g.fillStyle = `rgba(108, 142, 92, ${0.10 * vis})`;
          g.fillRect(x - 0.25, y - 0.25, s + 0.5, s + 0.5);
        } else if (t === Terrain.Rock) {
          g.fillStyle = `rgba(176, 188, 202, ${0.12 * vis})`;
          g.fillRect(x - 0.25, y - 0.25, s + 0.5, s + 0.5);
        } else if (map.blocked[idx] === 1 && objectAt[idx] < 0) {
          g.fillStyle = `rgba(190, 200, 214, ${0.10 * vis})`;
          g.fillRect(x - 0.25, y - 0.25, s + 0.5, s + 0.5);
        }
      }
    }

    // 2. Light translucent vector outlines: water edges and walls/obstacles.
    g.lineWidth = Math.max(1.1, Math.min(1.7, s * 0.075));
    for (let ty = ty0; ty <= ty1; ty++) {
      for (let tx = tx0; tx <= tx1; tx++) {
        const idx = ty * map.w + tx;
        if (!sim.explored[idx]) continue;
        const vis = sim.visible[idx] ? 1 : 0.55;
        const t = map.terrain[idx];
        const x = ox + tx * s;
        const y = oy + ty * s;
        const r = x + s;
        const b = y + s;
        if (t === Terrain.Water) {
          g.strokeStyle = `rgba(160, 214, 255, ${0.68 * vis})`;
          g.beginPath();
          if (terrainAt(tx, ty - 1, t) !== Terrain.Water) { g.moveTo(x, y); g.lineTo(r, y); }
          if (terrainAt(tx, ty + 1, t) !== Terrain.Water) { g.moveTo(x, b); g.lineTo(r, b); }
          if (terrainAt(tx - 1, ty, t) !== Terrain.Water) { g.moveTo(x, y); g.lineTo(x, b); }
          if (terrainAt(tx + 1, ty, t) !== Terrain.Water) { g.moveTo(r, y); g.lineTo(r, b); }
          g.stroke();
        } else if (map.blocked[idx] === 1 && objectAt[idx] < 0) {
          g.strokeStyle = `rgba(230, 238, 248, ${0.62 * vis})`;
          g.beginPath();
          if (!isBlocked(tx, ty - 1)) { g.moveTo(x, y); g.lineTo(r, y); }
          if (!isBlocked(tx, ty + 1)) { g.moveTo(x, b); g.lineTo(r, b); }
          if (!isBlocked(tx - 1, ty)) { g.moveTo(x, y); g.lineTo(x, b); }
          if (!isBlocked(tx + 1, ty)) { g.moveTo(r, y); g.lineTo(r, b); }
          g.stroke();
        }
      }
    }

    // 3. Buildings, trees and props as pale recognisable symbols.
    for (const o of map.objects) {
      if (o.destroyed) continue;
      const size = o.kind === ObjectKind.House ? 2 : 1;
      if (o.x + size <= tx0 || o.x > tx1 || o.y + size <= ty0 || o.y > ty1) continue;
      let seen = false;
      let visible = false;
      for (let dy = 0; dy < size && !seen; dy++) {
        for (let dx = 0; dx < size; dx++) {
          const oxx = o.x + dx;
          const oyy = o.y + dy;
          if (oxx < 0 || oyy < 0 || oxx >= map.w || oyy >= map.h) continue;
          const idx = oyy * map.w + oxx;
          if (sim.explored[idx]) seen = true;
          if (sim.visible[idx]) { visible = true; seen = true; }
        }
      }
      if (!seen) continue;
      const vis = visible ? 1 : 0.55;
      const x = ox + o.x * s;
      const y = oy + o.y * s;
      if (o.kind === ObjectKind.House) {
        const w = size * s;
        g.fillStyle = `rgba(255, 220, 150, ${0.12 * vis})`;
        g.fillRect(x, y, w, w);
        g.strokeStyle = `rgba(255, 232, 178, ${0.78 * vis})`;
        g.lineWidth = Math.max(1.3, s * 0.075);
        g.strokeRect(x + 0.5, y + 0.5, w - 1, w - 1);
        g.strokeStyle = `rgba(255, 232, 178, ${0.34 * vis})`;
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(x + 2, y + s);
        g.lineTo(x + w - 2, y + s);
        g.stroke();
      } else if (o.kind === ObjectKind.Tree) {
        g.fillStyle = `rgba(168, 224, 162, ${0.58 * vis})`;
        g.beginPath();
        g.arc(x + s / 2, y + s / 2, Math.max(1.2, s * 0.17), 0, Math.PI * 2);
        g.fill();
      } else {
        g.fillStyle = `rgba(240, 196, 108, ${0.62 * vis})`;
        const d = Math.max(2, s * 0.28);
        g.fillRect(x + s / 2 - d / 2, y + s / 2 - d / 2, d, d);
      }
    }

    // 4. Shrines (gold rings).
    if (Array.isArray(sim.shrines)) {
      for (const sh of sim.shrines) {
        const idx = sh.y * map.w + sh.x;
        if (!sim.explored[idx]) continue;
        const vis = sim.visible[idx] ? 1 : 0.6;
        const px = ox + (sh.x + 0.5) * s;
        const py = oy + (sh.y + 0.5) * s;
        g.strokeStyle = `rgba(255, 222, 110, ${0.9 * vis})`;
        g.lineWidth = Math.max(1.3, s * 0.075);
        g.beginPath();
        g.arc(px, py, Math.max(3, s * 0.24), 0, Math.PI * 2);
        g.stroke();
        g.fillStyle = `rgba(255, 236, 160, ${0.85 * vis})`;
        g.beginPath();
        g.arc(px, py, Math.max(1.2, s * 0.09), 0, Math.PI * 2);
        g.fill();
      }
    }

    // 5. Subtle pulsing radar for raider camps outside current vision.
    const enemyCamps: { x: number; y: number }[] = [];
    for (let i = 0; i < sim.count; i++) {
      if (sim.team[i] !== 1 || sim.cb.hp[i] <= 0 || sim.hidden?.[i]) continue;
      const tx = sim.x[i] / FP;
      const ty = sim.y[i] / FP;
      const itx = Math.floor(tx);
      const ity = Math.floor(ty);
      if (itx < 0 || itx >= map.w || ity < 0 || ity >= map.h) continue;
      if (sim.visible[ity * map.w + itx]) continue;
      let found = false;
      for (const camp of enemyCamps) {
        if (Math.hypot(camp.x - tx, camp.y - ty) < 6) {
          found = true;
          break;
        }
      }
      if (!found) enemyCamps.push({ x: tx, y: ty });
    }
    if (enemyCamps.length > 0 && typeof performance !== 'undefined') {
      const now = performance.now();
      const pulsePhase = (now % 1600) / 1600;
      const pulseRadius = 3 + pulsePhase * 9;
      const pulseAlpha = Math.max(0, 1 - pulsePhase) * 0.55;
      g.save?.();
      for (const camp of enemyCamps) {
        const px = ox + camp.x * s;
        const py = oy + camp.y * s;
        if (px < -16 || px > W + 16 || py < -16 || py > H + 16) continue;
        g.strokeStyle = `rgba(255, 80, 66, ${pulseAlpha})`;
        g.lineWidth = 1.2;
        g.beginPath();
        g.arc(px, py, pulseRadius, 0, Math.PI * 2);
        g.stroke();
        g.fillStyle = `rgba(240, 70, 58, ${0.45 + 0.35 * (1 - pulsePhase)})`;
        g.fillRect(Math.round(px - 1.5), Math.round(py - 1.5), 3, 3);
      }
      const heroOk = sim.cb.hp[heroId] > 0;
      if (heroOk) {
        let nearestDist = Infinity;
        let nearestCamp = enemyCamps[0];
        for (const camp of enemyCamps) {
          const d = Math.hypot(camp.x - hx, camp.y - hy);
          if (d < nearestDist) {
            nearestDist = d;
            nearestCamp = camp;
          }
        }
        if (nearestCamp && nearestDist > 8) {
          const angle = Math.atan2(nearestCamp.y - hy, nearestCamp.x - hx);
          const cx = W / 2;
          const cy = H / 2;
          const indicatorDist = Math.min(26, Math.max(14, nearestDist * s * 0.35));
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
      g.restore?.();
    }

    // 6. Units: party/allies in blue (selected green), enemies in red, hero in bright gold.
    const rAlly = Math.max(2.5, Math.min(5, s * 0.17));
    const rFoe = Math.max(2.3, Math.min(4.6, s * 0.15));
    let heroPx = W / 2;
    let heroPy = H / 2;
    for (let i = 0; i < sim.count; i++) {
      if (sim.hidden?.[i]) continue;
      if (sim.cb.hp[i] <= 0) continue;
      const mine = sim.team[i] === 0;
      if (i === heroId && mine) continue;
      const tx = Math.floor(sim.x[i] / FP);
      const ty = Math.floor(sim.y[i] / FP);
      const inb = tx >= 0 && ty >= 0 && tx < map.w && ty < map.h;
      if (!mine && (!inb || !sim.visible[ty * map.w + tx])) continue;
      if (mine && !sim.explored[Math.max(0, Math.min(map.h - 1, ty)) * map.w + Math.max(0, Math.min(map.w - 1, tx))]) continue;
      const px = ox + (sim.x[i] / FP) * s;
      const py = oy + (sim.y[i] / FP) * s;
      if (px < -20 || px > W + 20 || py < -20 || py > H + 20) continue;
      if (mine) {
        g.fillStyle = selected.has(i) ? '#b8ff9a' : '#7ab8ff';
        g.strokeStyle = 'rgba(8, 16, 28, 0.85)';
        g.lineWidth = 1;
        g.beginPath();
        g.arc(px, py, rAlly, 0, Math.PI * 2);
        g.fill();
        g.stroke();
      } else {
        g.fillStyle = '#ff6a5a';
        g.strokeStyle = 'rgba(40, 6, 6, 0.9)';
        g.lineWidth = 1;
        g.beginPath();
        g.arc(px, py, rFoe, 0, Math.PI * 2);
        g.fill();
        g.stroke();
      }
    }
    if (sim.hero && sim.count > heroId && sim.cb.hp[heroId] > 0) {
      heroPx = ox + (sim.x[heroId] / FP) * s;
      heroPy = oy + (sim.y[heroId] / FP) * s;
      const now = typeof performance !== 'undefined' ? performance.now() : 0;
      const r = Math.max(4.5, Math.min(9, s * 0.28));
      const pulse = 0.5 + 0.5 * Math.sin(now / 420);
      g.fillStyle = `rgba(255, 214, 100, ${0.14 + 0.08 * pulse})`;
      g.beginPath();
      g.arc(heroPx, heroPy, r * 2.3, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = `rgba(255, 224, 130, ${0.35 + 0.25 * pulse})`;
      g.lineWidth = 1;
      g.beginPath();
      g.arc(heroPx, heroPy, r * 1.6, 0, Math.PI * 2);
      g.stroke();
      g.fillStyle = '#ffe066';
      g.strokeStyle = '#fff7cf';
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(heroPx, heroPy - r);
      g.lineTo(heroPx + r * 0.82, heroPy);
      g.lineTo(heroPx, heroPy + r);
      g.lineTo(heroPx - r * 0.82, heroPy);
      g.closePath();
      g.fill();
      g.stroke();
      g.fillStyle = '#6b4200';
      g.beginPath();
      g.arc(heroPx, heroPy, Math.max(1, r * 0.22), 0, Math.PI * 2);
      g.fill();
    }

    // 7. Pings (tile-space transformed into the hero-centred overlay).
    if (this.pingQueue.size() > 0) {
      g.save?.();
      g.translate?.(ox, oy);
      drawMinimapPings(g, this.pingQueue, s);
      g.restore?.();
    }

    // 8. Quest objective: pulsing gold diamond, clamped to the viewport edge when far away.
    const goal = this.questGoal;
    if (goal) {
      const now = typeof performance !== 'undefined' ? performance.now() : 0;
      const pulsePhase = (now % 1200) / 1200;
      const pulseAlpha = Math.max(0, 1 - pulsePhase);
      let gx = ox + goal.x * s;
      let gy = oy + goal.y * s;
      const inset = 28;
      const off = gx < inset || gx > W - inset || gy < inset || gy > H - inset;
      if (off) {
        const dx = gx - W / 2;
        const dy = gy - H / 2;
        const k = Math.min(
          (W / 2 - inset) / Math.max(Math.abs(dx), 1e-3),
          (H / 2 - inset) / Math.max(Math.abs(dy), 1e-3),
        );
        gx = W / 2 + dx * k;
        gy = H / 2 + dy * k;
      }
      g.save?.();
      g.strokeStyle = `rgba(255, 215, 0, ${pulseAlpha * 0.9})`;
      g.lineWidth = 1.8;
      g.beginPath();
      g.arc(gx, gy, 3 + pulsePhase * 9, 0, Math.PI * 2);
      g.stroke();
      g.strokeStyle = `rgba(255, 245, 160, ${pulseAlpha * 0.7})`;
      g.lineWidth = 1;
      g.beginPath();
      g.arc(gx, gy, 2 + pulsePhase * 4, 0, Math.PI * 2);
      g.stroke();
      const d = 5;
      g.beginPath();
      g.moveTo(gx, gy - d);
      g.lineTo(gx + d, gy);
      g.lineTo(gx, gy + d);
      g.lineTo(gx - d, gy);
      g.closePath();
      g.fillStyle = '#ffe066';
      g.fill();
      g.strokeStyle = '#5a3800';
      g.lineWidth = 1.2;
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
