import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { Minimap } from '../src/minimap';
import { ObjectKind, PropKind, Terrain, type GameMap, type MapObject } from '../src/map';
import { FP } from '../src/sim/sim';

const root = resolve(__dirname, '..');
const gothicHudCss = readFileSync(resolve(root, 'src/gothic-hud.css'), 'utf8');

function cssRule(css: string, selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = new RegExp(`${escaped}\\s*\\{([^}]*)\\}`).exec(css);
  return match?.[1] ?? '';
}

interface Op {
  kind: 'fill' | 'stroke' | 'fillRect' | 'strokeRect';
  style: string;
  lw?: number;
}

interface ArcRecord {
  x: number;
  y: number;
  r: number;
  strokeStyle: string;
  fillStyle: string;
}

function makeRecorder() {
  const ops: Op[] = [];
  const arcs: ArcRecord[] = [];
  const fillTexts: Array<{ text: string; x: number; y: number }> = [];
  const clips: Array<Array<[number, number]>> = [];
  const pathPts: Array<[number, number]> = [];
  const ctx: Record<string, unknown> = {
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    globalAlpha: 1,
    imageSmoothingEnabled: true,
    lineCap: 'round',
    lineJoin: 'round',
    font: '',
    textBaseline: 'alphabetic',
    textAlign: 'left',
    setTransform: () => {},
    clearRect: () => {},
    save: () => {},
    restore: () => {},
    translate: () => {},
    beginPath: () => {
      pathPts.length = 0;
    },
    closePath: () => {},
    moveTo: (x: number, y: number) => {
      pathPts.push([x, y]);
    },
    lineTo: (x: number, y: number) => {
      pathPts.push([x, y]);
    },
    arc: (x: number, y: number, r: number) => {
      arcs.push({ x, y, r, strokeStyle: String(ctx.strokeStyle), fillStyle: String(ctx.fillStyle) });
    },
    clip: () => {
      clips.push(pathPts.map((p) => [p[0], p[1]] as [number, number]));
    },
    fill: () => {
      ops.push({ kind: 'fill', style: String(ctx.fillStyle) });
    },
    stroke: () => {
      ops.push({ kind: 'stroke', style: String(ctx.strokeStyle), lw: Number(ctx.lineWidth) });
    },
    fillRect: (x: number, y: number, w: number, h: number) => {
      ops.push({ kind: 'fillRect', style: String(ctx.fillStyle) });
      pathPts.push([x, y], [x + w, y + h]);
    },
    strokeRect: () => {
      ops.push({ kind: 'strokeRect', style: String(ctx.strokeStyle) });
    },
    fillText: (text: string, x: number, y: number) => {
      fillTexts.push({ text, x, y });
    },
    measureText: (text: string) => ({ width: text.length * 6 }),
  };
  const makeCanvas = (w: number, h: number, open = true): HTMLCanvasElement =>
    ({
      width: 0,
      height: 0,
      clientWidth: w,
      clientHeight: h,
      classList: { contains: () => open },
      getContext: () => ctx,
      getBoundingClientRect: () => ({ left: 0, top: 0, width: w, height: h }),
    }) as unknown as HTMLCanvasElement;
  return { ctx, ops, arcs, fillTexts, clips, makeCanvas };
}

function makeMap(w = 24, h = 24): GameMap {
  return {
    w,
    h,
    terrain: new Uint8Array(w * h).fill(Terrain.Grass),
    height: new Uint8Array(w * h),
    blocked: new Uint8Array(w * h),
    objects: [],
    light: new Uint8Array(w * h).fill(255),
  };
}

function makeSim(map: GameMap, patch: Partial<Record<string, unknown>> = {}): Record<string, unknown> {
  const n = Math.max(1, (patch.count as number) ?? 1);
  const cx = Math.floor(map.w / 2);
  const cy = Math.floor(map.h / 2);
  return {
    explored: new Uint8Array(map.w * map.h).fill(1),
    visible: new Uint8Array(map.w * map.h).fill(1),
    shrines: [],
    count: n,
    team: new Uint8Array(n),
    x: new Int32Array(n).fill(cx * FP),
    y: new Int32Array(n).fill(cy * FP),
    hidden: new Uint8Array(n),
    cb: { hp: new Int32Array(n).fill(100) },
    hero: { id: 0 },
    ...patch,
  };
}

const viewAroundHero = (hx: number, hy: number, half = 10) => ({ x0: hx - half, y0: hy - half, x1: hx + half, y1: hy + half });

const prevDoc = globalThis.document;
afterEach(() => {
  globalThis.document = prevDoc;
});

describe('Phase 2 minimap polish', () => {
  it('keeps the transparent D2 automap contract and adds a smooth open animation + active toggle state', () => {
    const base = cssRule(gothicHudCss, '#minimap');
    expect(base).toContain('pointer-events: none;');
    expect(base).toContain('z-index: 14;');
    expect(base).toContain('inset: 0;');
    expect(base).toMatch(/background:\s*radial-gradient/);
    expect(base).toMatch(/transition:\s*opacity\s+0\.22s/);
    const large = cssRule(gothicHudCss, '#minimap.large');
    expect(large).toContain('opacity: 1;');
    expect(large).toMatch(/animation:\s*minimap-fade-in\s+0\.22s/);
    expect(gothicHudCss).toContain('@keyframes minimap-fade-in');
    expect(gothicHudCss).toMatch(/\.btn-minimap-toggle\[aria-pressed="true"\]\s*\{/);
    expect(gothicHudCss).toMatch(/\.btn-minimap-toggle::before\s*\{[^}]*min-width:\s*44px;\s*min-height:\s*44px;/);
  });

  it('renders clean terrain layers: dark floor veil, roads, water, walls, roofs — and no per-tree dots or green outlines', () => {
    const map = makeMap(24, 24);
    const setT = (x: number, y: number, t: number) => {
      map.terrain[y * map.w + x] = t;
    };
    // Dirt road
    for (let x = 8; x <= 12; x++) setT(x, 12, Terrain.Dirt);
    // Water pool 2x2
    for (const [x, y] of [[4, 4], [5, 4], [4, 5], [5, 5]]) {
      setT(x, y, Terrain.Water);
      map.blocked[y * map.w + x] = 1;
    }
    // Rock 2x2
    for (const [x, y] of [[16, 4], [17, 4], [16, 5], [17, 5]]) {
      setT(x, y, Terrain.Rock);
      map.blocked[y * map.w + x] = 1;
    }
    // Isolated trees + house + prop
    const objects: MapObject[] = [
      { kind: ObjectKind.Tree, x: 3, y: 16 },
      { kind: ObjectKind.Tree, x: 5, y: 16 },
      { kind: ObjectKind.Tree, x: 7, y: 16 },
      { kind: ObjectKind.House, x: 16, y: 16 },
      { kind: PropKind.Barrel, x: 10, y: 18 },
    ];
    map.objects = objects;
    for (const o of objects) {
      const size = o.kind === ObjectKind.House ? 2 : 1;
      for (let dy = 0; dy < size; dy++) for (let dx = 0; dx < size; dx++) map.blocked[(o.y + dy) * map.w + o.x + dx] = 1;
    }
    const rec = makeRecorder();
    const minimap = new Minimap(rec.makeCanvas(640, 360), map);
    minimap.draw(makeSim(map) as never, viewAroundHero(12, 12), new Set());

    const rectStyles = rec.ops.filter((o) => o.kind === 'fillRect').map((o) => o.style);
    const strokeStyles = rec.ops.filter((o) => o.kind === 'stroke').map((o) => o.style);
    // Every explored floor tile gets exactly one veil fill; roads/water/rock/trees layer on top.
    expect(rectStyles.filter((s) => s === 'rgba(6, 10, 18, 0.16)')).toHaveLength(24 * 24);
    expect(rectStyles.filter((s) => s.startsWith('rgba(212, 180, 128,')).length).toBe(5);
    expect(rectStyles.filter((s) => s.startsWith('rgba(56, 128, 224,')).length).toBe(4);
    expect(rectStyles.filter((s) => s.startsWith('rgba(32, 72, 46,')).length).toBe(3);
    expect(rectStyles.filter((s) => s.startsWith('rgba(140, 160, 188,')).length).toBe(4);
    expect(rectStyles.filter((s) => s.startsWith('rgba(240, 196, 108,')).length).toBe(1);
    // Crisp coastlines and wall contours, but no per-tree outline strokes (the old dotted grid).
    expect(strokeStyles.some((s) => s.startsWith('rgba(160, 214, 255,'))).toBe(true);
    expect(strokeStyles.some((s) => s.startsWith('rgba(226, 238, 255,'))).toBe(true);
    expect(strokeStyles.some((s) => s.startsWith('rgba(255, 228, 170,'))).toBe(true);
    expect(strokeStyles.some((s) => s.startsWith('rgba(130, 208, 148,'))).toBe(false);
    // No opaque fills anywhere in the sketch.
    for (const op of rec.ops) {
      expect(op.style).not.toMatch(/^#000(000)?$/i);
      const rgba = /^rgba\([^)]*,\s*([0-9.]+)\)$/.exec(op.style);
      if (rgba) expect(Number(rgba[1])).toBeLessThan(1);
    }
  });

  it('shows fog of war: memory is dimmer than current vision; unseen, hidden and dead enemies are not drawn', () => {
    const map = makeMap(16, 16);
    const rec = makeRecorder();
    const minimap = new Minimap(rec.makeCanvas(640, 360), map);
    const explored = new Uint8Array(16 * 16).fill(1);
    const visible = new Uint8Array(16 * 16);
    visible[8 * 16 + 8] = 1;
    visible[8 * 16 + 10] = 1;
    visible[9 * 16 + 10] = 1;
    const sim = makeSim(map, {
      explored,
      visible,
      count: 7,
      team: new Uint8Array([0, 0, 0, 1, 1, 1, 1]),
      x: new Int32Array([8 * FP, 4 * FP + 128, 5 * FP + 128, 10 * FP + 128, 10 * FP + 128, 3 * FP + 128, 2 * FP + 128]),
      y: new Int32Array([8 * FP, 4 * FP + 128, 5 * FP + 128, 8 * FP + 128, 9 * FP + 128, 3 * FP + 128, 2 * FP + 128]),
      hidden: new Uint8Array([0, 0, 0, 0, 1, 0, 0]),
      cb: { hp: new Int32Array([100, 100, 100, 100, 100, 0, 100]) },
    });
    minimap.draw(sim as never, viewAroundHero(8, 8), new Set([2]));

    const rectStyles = rec.ops.filter((o) => o.kind === 'fillRect').map((o) => o.style);
    const visibleCount = visible.reduce((a, b) => a + b, 0);
    expect(rectStyles.filter((s) => s === 'rgba(6, 10, 18, 0.16)')).toHaveLength(visibleCount);
    expect(rectStyles.filter((s) => s === 'rgba(6, 10, 18, 0.32)')).toHaveLength(16 * 16 - visibleCount);
    // Draw order: hero-only party drawn blue/green, the single visible living enemy drawn red.
    const fillStyles = rec.ops.filter((o) => o.kind === 'fill').map((o) => o.style);
    expect(fillStyles.filter((s) => s === '#ff5a4a')).toHaveLength(1);
    expect(fillStyles.filter((s) => s === '#6fb6ff')).toHaveLength(1);
    expect(fillStyles.filter((s) => s === '#a8ff8a')).toHaveLength(1);
    // Explored-but-unseen enemy generates a subtle camp pulse instead of a solid foe disc.
    expect(rec.arcs.some((a) => a.strokeStyle.startsWith('rgba(255, 92, 76,'))).toBe(true);
  });

  it('clips the sketch around live HUD rectangles (bar, tracker, HUD, toast, buttons)', () => {
    const rects = [
      { left: 0, top: 0, right: 1280, bottom: 50, width: 1280, height: 50 }, // .bar
      { left: 8, top: 50, right: 600, bottom: 86, width: 592, height: 36 }, // tracker overlaps bar
      { left: 0, top: 600, right: 1280, bottom: 720, width: 1280, height: 120 }, // #gothic-hud
      { left: 390, top: 520, right: 890, bottom: 590, width: 500, height: 70 }, // #toast
    ];
    const nodes = rects.map((r) => ({ getBoundingClientRect: () => r }));
    globalThis.document = { querySelectorAll: () => nodes } as unknown as Document;

    const map = makeMap(16, 16);
    const rec = makeRecorder();
    const minimap = new Minimap(rec.makeCanvas(1280, 720), map);
    minimap.draw(makeSim(map) as never, viewAroundHero(8, 8), new Set());

    expect(rec.clips).toHaveLength(1);
    const pts = rec.clips[0];
    expect(pts.length).toBeGreaterThanOrEqual(8);
    // The clip path is a set of disjoint axis-aligned rectangles covering only HUD-free space.
    for (let i = 0; i < pts.length; i += 4) {
      const xs = [pts[i][0], pts[i + 1][0], pts[i + 2][0], pts[i + 3][0]];
      const ys = [pts[i][1], pts[i + 1][1], pts[i + 2][1], pts[i + 3][1]];
      const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
      const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
      for (const r of rects) {
        const inside = cx > r.left - 4 && cx < r.right + 4 && cy > r.top - 4 && cy < r.bottom + 4;
        expect(inside, `clip cell (${cx},${cy}) overlaps HUD rect`).toBe(false);
      }
    }
  });

  it('anchors the hero marker on the hero screen position and keeps the clamped quest goal as the final ring', () => {
    const map = makeMap(32, 32);
    const rec = makeRecorder();
    const minimap = new Minimap(rec.makeCanvas(1280, 720), map);
    const sim = makeSim(map);
    minimap.draw(sim as never, viewAroundHero(16, 16), new Set());
    const heroRing = rec.arcs.find((a) => a.strokeStyle.startsWith('rgba(255, 224, 130,'));
    expect(heroRing).toBeDefined();
    expect(heroRing!.x).toBeCloseTo(640, 1);
    expect(heroRing!.y).toBeCloseTo(360, 1);
    const goldBefore = rec.ops.filter((o) => o.kind === 'fill' && o.style === '#ffe066').length;
    expect(goldBefore).toBeGreaterThan(0);

    // Off-screen goal to the right: clamped to the right edge, with a direction chevron.
    minimap.setQuestGoal(16 + 500, 16);
    rec.arcs.length = 0;
    rec.ops.length = 0;
    minimap.draw(sim as never, viewAroundHero(16, 16), new Set());
    const lastArc = rec.arcs.at(-1)!;
    expect(lastArc.x).toBeCloseTo(1280 - 28, 1);
    expect(lastArc.y).toBeCloseTo(360, 1);
    // Goal diamond + extra off-screen chevron add two gold fills on top of the hero/legend ones.
    const goldAfter = rec.ops.filter((o) => o.kind === 'fill' && o.style === '#ffe066').length;
    expect(goldAfter - goldBefore).toBe(2);
  });

  it('draws a compact bottom-left legend above the HUD on desktop and hides it on phone widths', () => {
    const hudRects = [
      { left: 0, top: 0, right: 1280, bottom: 50, width: 1280, height: 50 },
      { left: 0, top: 600, right: 1280, bottom: 720, width: 1280, height: 120 },
    ];
    const nodes = hudRects.map((r) => ({ getBoundingClientRect: () => r }));
    globalThis.document = { querySelectorAll: () => nodes } as unknown as Document;

    const map = makeMap(16, 16);
    const desktop = makeRecorder();
    const mini = new Minimap(desktop.makeCanvas(1280, 720), map);
    mini.draw(makeSim(map) as never, viewAroundHero(8, 8), new Set());
    expect(desktop.fillTexts.map((f) => f.text)).toEqual(['You', 'Allies', 'Foes', 'Shrine', 'Objective']);
    for (const f of desktop.fillTexts) {
      expect(f.x).toBeGreaterThanOrEqual(16);
      expect(f.x).toBeLessThan(400);
      expect(f.y).toBeGreaterThan(500);
      expect(f.y).toBeLessThan(600);
    }

    const phone = makeRecorder();
    const miniPhone = new Minimap(phone.makeCanvas(390, 844), map);
    miniPhone.draw(makeSim(map) as never, { x0: 0, y0: 0, x1: 24, y1: 52 }, new Set());
    expect(phone.fillTexts).toHaveLength(0);
  });
});
