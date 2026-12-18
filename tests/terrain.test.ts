import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ObjectKind, TILE, Terrain, type GameMap } from '../src/map';
import { paintTerrainChunk, prepareScenery, sceneryPlacement, terrainEdge, terrainVariant, TERRAIN_SHEET } from '../src/terrain';

function map(w = 18, h = 18): GameMap {
  return { w, h, terrain: new Uint8Array(w * h), height: new Uint8Array(w * h),
    light: new Uint8Array(w * h).fill(255), blocked: new Uint8Array(w * h), objects: [] };
}

type Draw = { sx: number; sy: number; w: number; h: number; x: number; y: number };
type Stop = [number, string];
type Gradient = { kind: string; args: number[]; stops: Stop[] };
type Op = { kind: 'fill' | 'draw' | 'rect'; w?: number; h?: number };
function canvas() {
  const draws: Draw[] = [];
  const fills: { style: string; op: string; x: number; y: number; w: number; h: number }[] = [];
  const gradients: Gradient[] = [];
  const ops: Op[] = [];
  const makeGradient = (kind: string, args: number[]): Gradient => {
    const grad: Gradient = { kind, args, stops: [] };
    (grad as Gradient & { addColorStop: (offset: number, color: string) => void }).addColorStop = (offset, color) => {
      grad.stops.push([offset, color]);
    };
    gradients.push(grad);
    return grad;
  };
  const g = {
    imageSmoothingEnabled: true, globalCompositeOperation: 'source-over', fillStyle: '',
    save: vi.fn(), restore: vi.fn(), translate: vi.fn(), scale: vi.fn(), beginPath: vi.fn(), arc: vi.fn(),
    drawImage(_image: unknown, sx: number, sy: number, w: number, h: number, x: number, y: number, dw: number, dh: number) {
      draws.push({ sx, sy, w: dw, h: dh, x, y });
      ops.push({ kind: 'draw', w: dw, h: dh });
    },
    fillRect(x: number, y: number, w: number, h: number) {
      fills.push({ style: String(this.fillStyle), op: this.globalCompositeOperation, x, y, w, h });
      ops.push({ kind: 'rect', w, h });
    },
    createRadialGradient(...args: number[]) {
      return makeGradient('radial', args);
    },
    createLinearGradient(...args: number[]) {
      return makeGradient('linear', args);
    },
    fill() {
      ops.push({ kind: 'fill' });
    },
  };
  return { g: g as unknown as CanvasRenderingContext2D, draws, fills, gradients, ops };
}
const image = {} as CanvasImageSource;

describe('procedural terrain contract', () => {
  it('ships a small content-addressed atlas with intact metadata, pixels and own provenance', () => {
    const sheet = JSON.parse(readFileSync('public/terrain/terrain.json', 'utf8'));
    const png = readFileSync(`public/terrain/${sheet.image}`);
    const digest = createHash('sha256').update(png).digest('hex');
    expect(sheet.pngSha256).toBe(digest);
    expect(sheet.image).toBe(`terrain-${digest.slice(0, 12)}.png`);
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual(sheet.size);
    expect(png.length).toBeLessThan(150 * 1024);
    expect(Object.keys(sheet.frames)).toHaveLength(186);
    const provenance = JSON.parse(readFileSync('assets.json', 'utf8')).assets;
    for (const path of [`public/terrain/${sheet.image}`, 'public/terrain/terrain.json']) {
      const entries = provenance.filter((a: { path: string }) => a.path === path);
      expect(entries).toHaveLength(1);
      expect(entries[0]).toMatchObject({ license: 'own', source: 'tools/make-terrain.py' });
    }
    const config = readFileSync('vite.config.ts', 'utf8');
    expect(config).toContain("'terrain/*.{png,json}'");
    // Reserved art doesn't silently add a new map id or collision rule.
    expect(Object.values(Terrain)).toEqual([0, 1, 2, 3, 4]);
    expect(Object.values(ObjectKind)).toEqual([0, 1]);
    expect(sheet.unused).toEqual(['snow', 'ruin']);
  });

  it('carries painted water, rock, snow and sprite art over byte-for-byte', async () => {
    const sharp = (await import('sharp')).default;
    const sheet = JSON.parse(readFileSync('public/terrain/terrain.json', 'utf8'));
    const atlas = await sharp(`public/terrain/${sheet.image}`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const legacy = await sharp('art-src/terrain-legacy.png').ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const kinds = ['grass', 'dirt', 'water', 'rock', 'marsh', 'snow'];
    // The reference sheet uses the old grid: 24 base tiles, 96 feathers, sprites at 256.
    const legacyBox = (name: string): [number, number, number, number] => {
      const parts = name.split('/');
      if (name.startsWith('edge/')) {
        const slot = 24 + kinds.indexOf(parts[1]!) * 16 + Number(parts[2]) * 4 + Number(parts[3]);
        return [(slot % 16) * 32, Math.floor(slot / 16) * 32, 32, 32];
      }
      if (name.startsWith('tree/')) return [Number(parts[1]) * 64, 256, 64, 96];
      if (name.startsWith('house/')) return [192 + Number(parts[1]) * 96, 256, 96, 96];
      if (name.startsWith('ruin/')) return [384, 256, 64, 32];
      const slot = kinds.indexOf(parts[0]!) * 4 + Number(parts[1]);
      return [(slot % 16) * 32, Math.floor(slot / 16) * 32, 32, 32];
    };
    const pixels = (raw: { data: Buffer; info: { width: number; channels: number } }, box: number[]): number[] => {
      const [bx, by, bw, bh] = box as [number, number, number, number];
      const out: number[] = [];
      for (let y = 0; y < bh; y++) {
        const start = ((by + y) * raw.info.width + bx) * raw.info.channels;
        out.push(...raw.data.subarray(start, start + bw * raw.info.channels));
      }
      return out;
    };
    // Every frame that is not one of the three authored ground kinds must match exactly.
    const authored = ['grass', 'dirt', 'marsh'];
    for (const [name, frame] of Object.entries(sheet.frames as Record<string, { x: number; y: number; w: number; h: number }>)) {
      if (authored.includes(name.split('/')[0]!)) continue;
      if (name.split('/')[0] === 'edge' && authored.includes(name.split('/')[1]!)) continue;
      expect(pixels(atlas, [frame.x, frame.y, frame.w, frame.h]), name).toEqual(pixels(legacy, legacyBox(name)));
    }
  });

  it('chooses stable varied frames independently of traversal order', () => {
    const coords = Array.from({ length: 100 }, (_, i) => [i % 18, Math.floor(i / 18)]);
    for (const kind of Object.values(Terrain)) {
      const a = coords.map(([x, y]) => terrainVariant(x, y, kind));
      const b = [...coords].reverse().map(([x, y]) => terrainVariant(x, y, kind)).reverse();
      expect(a).toEqual(b);
      expect([...new Set(a)].sort()).toEqual([0, 1, 2, 3]);
    }
    // Hand-authored kinds ship eight variants; the atlas must cover all of them.
    for (const kind of [Terrain.Grass, Terrain.Dirt, Terrain.Marsh]) {
      const used = new Set(coords.map(([x, y]) => terrainVariant(x, y, kind, 8)));
      expect([...used].sort((p, q) => p - q)).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
    }
    expect(TERRAIN_SHEET.frames['grass/7']).toBeTruthy();
    expect(TERRAIN_SHEET.frames['water/7']).toBeUndefined();
  });

  it('uses world neighbours for transitions at chunk and map boundaries', () => {
    const m = map();
    m.terrain[15 * m.w + 16] = Terrain.Water;
    expect(terrainEdge(m, 15, 15, 1)).toBe(Terrain.Water);
    expect(terrainEdge(m, 16, 15, 3)).toBe(-1);
    expect(terrainEdge(m, 0, 0, 0)).toBe(-1);
    expect(terrainEdge(m, 0, 0, 3)).toBe(-1);
    const c = canvas();
    paintTerrainChunk(c.g, m, 0, 0, image, []);
    const v = terrainVariant(16, 15, Terrain.Water);
    const f = TERRAIN_SHEET.frames[`edge/water/1/${v}`];
    expect(c.draws).toContainEqual({ sx: f.x, sy: f.y, w: 32, h: 32, x: 480, y: 480 });
  });

  it('retains height light/cliff cues and leaves partial chunks transparent outside the map', () => {
    const m = map(17, 18);
    m.light[16 * m.w + 16] = 128;
    m.height[16 * m.w + 16] = 2;
    const before = structuredClone(m);
    const c = canvas();
    paintTerrainChunk(c.g, m, 1, 1, image, []);
    expect(c.draws).toHaveLength(2);
    expect(c.draws.map((d) => [d.x, d.y])).toEqual([[0, 0], [0, 32]]);
    expect(c.fills).toContainEqual({ style: 'rgba(0,0,0,.35)', op: 'source-over', x: 0, y: 27, w: 32, h: 5 });
    expect(c.fills.some((f) => f.op === 'lighter')).toBe(true);
    // Smooth relief: bilinear 8px light cells (soft falloff, not one flat tile fill).
    const soft = c.fills.filter((f) => f.w === 8 && f.h === 8 && /^rgba\(0,0,0,0\.\d+\)$/.test(f.style));
    expect(soft.length).toBeGreaterThan(0);
    expect(new Set(soft.map((f) => f.style)).size).toBeGreaterThan(1);
    expect(c.g.imageSmoothingEnabled).toBe(false);
    expect(c.g.restore).toHaveBeenCalledOnce();
    expect(m).toEqual(before);
  });

  it('keeps tree and roof overhangs on all four chunks meeting at a corner', () => {
    const m = map(34, 34);
    for (const kind of [ObjectKind.Tree, ObjectKind.House]) {
      m.objects = [{ kind, x: 16, y: 16 }];
      const scenery = prepareScenery(m);
      const p = scenery[0];
      const f = TERRAIN_SHEET.frames[p.frame];
      for (const cy of [0, 1]) for (const cx of [0, 1]) {
        const c = canvas();
        paintTerrainChunk(c.g, m, cx, cy, image, scenery);
        const object = c.draws.filter((d) => d.sx === f.x && d.sy === f.y && d.w === p.w && d.h === p.h);
        expect(object).toHaveLength(1);
        expect([object[0].x + cx * 512, object[0].y + cy * 512]).toEqual([p.x, p.y]);
      }
      const far = canvas();
      paintTerrainChunk(far.g, m, 2, 2, image, scenery);
      expect(far.draws.some((d) => d.w > TILE)).toBe(false);
    }
  });

  it('bakes cast shadows and foundation AO between the ground pass and the sprites', () => {
    const m = map();
    m.objects = [{ kind: ObjectKind.House, x: 4, y: 4 }, { kind: ObjectKind.Tree, x: 10, y: 10 }];
    const scenery = prepareScenery(m);
    const c = canvas();
    paintTerrainChunk(c.g, m, 0, 0, image, scenery);
    const house = scenery.find((p) => p.frame.startsWith('house/'))!;
    const sprite = c.ops.findIndex((o) => o.kind === 'draw' && o.w === house.w && o.h === house.h);
    const fills = c.ops.flatMap((o, i) => (o.kind === 'fill' ? [i] : []));
    expect(fills.length).toBeGreaterThan(0);
    expect(Math.max(...fills)).toBeLessThan(sprite);
    expect(c.ops.slice(0, sprite).some((o) => o.kind === 'rect')).toBe(true);
    // Q171 building-only shadows: House gets cast shadow + foundation AO; the tree keeps only
    // its painted atlas contact shadow (no detached procedural ellipse).
    expect(c.gradients).toHaveLength(2);
    expect(c.gradients.every((g) => g.kind === 'radial')).toBe(true);
    expect(c.gradients.map((g) => g.stops[g.stops.length - 1]![1])).toEqual([
      'rgba(8,10,14,0)', 'rgba(6,8,10,0)',
    ]);
    // Soft, never black: every gradient's peak alpha stays <= 0.12.
    for (const g of c.gradients) {
      const peak = Number(/rgba\([^)]*,\s*([\d.]+)\)/.exec(g.stops[0]![1])?.[1]);
      expect(peak).toBeGreaterThan(0);
      expect(peak).toBeLessThanOrEqual(0.12);
    }
    // The house cast-shadow radius stays grounded (soft footprint, not a huge blob).
    const shadow = c.gradients[0]!;
    expect(shadow.args[5]).toBeGreaterThan(0);
    expect(shadow.args[5]).toBeLessThan(house.w * 0.7);
  });

  it('skips cast shadows on water', () => {
    const m = map();
    // Q171: use an actual building frame (trees no longer paint procedural cast shadows).
    m.objects = [{ kind: ObjectKind.House, x: 5, y: 5 }];
    const scenery = prepareScenery(m);
    expect(scenery[0]!.frame.startsWith('house/')).toBe(true);
    const land = canvas();
    paintTerrainChunk(land.g, m, 0, 0, image, scenery);
    expect(land.gradients.length).toBeGreaterThan(0);
    // House at y=5 has its base on row 8 (sprite bottom 5*TILE + 96*1.6 - 32*1.6 = 262.4px).
    for (let x = 2; x <= 12; x++) m.terrain[8 * m.w + x] = Terrain.Water;
    const water = canvas();
    paintTerrainChunk(water.g, m, 0, 0, image, scenery);
    expect(water.gradients).toHaveLength(0);
    expect(water.ops.some((o) => o.kind === 'fill')).toBe(false);
    expect(water.draws.some((d) => d.w === scenery[0]!.w && d.h === scenery[0]!.h)).toBe(true);
  });

  it('is deterministic for the same map and bakes nothing extra when shadows are off', () => {
    const m = map();
    m.objects = [{ kind: ObjectKind.House, x: 3, y: 5 }, { kind: ObjectKind.Tree, x: 6, y: 7 }];
    const scenery = prepareScenery(m);
    const a = canvas();
    const b = canvas();
    paintTerrainChunk(a.g, m, 0, 0, image, scenery);
    paintTerrainChunk(b.g, m, 0, 0, image, scenery);
    expect(a.gradients.map((g) => [g.kind, g.args, g.stops])).toEqual(b.gradients.map((g) => [g.kind, g.args, g.stops]));
    expect(a.ops).toEqual(b.ops);
    const plain = canvas();
    paintTerrainChunk(plain.g, m, 0, 0, image, scenery, 16, { shadows: false });
    expect(plain.gradients).toHaveLength(0);
    expect(plain.ops.some((o) => o.kind === 'fill')).toBe(false);
    expect(plain.draws).toEqual(a.draws);
  });

  it('sorts scenery in world order without changing gameplay order or inventing object kinds', () => {
    const m = map();
    m.objects = [{ kind: ObjectKind.House, x: 3, y: 5 }, { kind: ObjectKind.Tree, x: 2, y: 2 }];
    m.terrain[2 * m.w + 2] = Terrain.Marsh;
    const before = structuredClone(m);
    const scenery = prepareScenery(m);
    expect(scenery.map((p) => p.frame.split('/')[0])).toEqual(['tree', 'house']);
    expect(scenery[0].frame).toBe('tree/2');
    expect(sceneryPlacement(m, { kind: 99, x: 0, y: 0 })).toBeNull();
    expect(m).toEqual(before);
  });
});

describe('terrain image loading', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('awaits one shared image, rejects network/dimension errors and permits retry', async () => {
    vi.resetModules();
    const images: FakeImage[] = [];
    class FakeImage {
      src = '';
      naturalWidth = 512;
      naturalHeight = 512;
      onload?: () => void;
      onerror?: () => void;
      constructor() { images.push(this); }
    }
    vi.stubGlobal('Image', FakeImage);
    const { loadTerrainArt } = await import('../src/terrain');
    const failed = loadTerrainArt();
    expect(loadTerrainArt()).toBe(failed);
    const failure = expect(failed).rejects.toThrow('Could not load terrain atlas');
    images[0].onerror!();
    await failure;
    const wrong = loadTerrainArt();
    const mismatch = expect(wrong).rejects.toThrow('dimensions');
    images[1].naturalWidth = 32;
    images[1].onload!();
    await mismatch;
    const good = loadTerrainArt();
    expect(images[2].src).toBe(`${import.meta.env.BASE_URL}terrain/${TERRAIN_SHEET.image}`);
    let resolved = false;
    void good.then(() => { resolved = true; });
    await Promise.resolve();
    expect(resolved).toBe(false);
    images[2].onload!();
    expect(await good).toBe(images[2]);
    expect(loadTerrainArt()).toBe(good);
    expect(images).toHaveLength(3);
  });
});
