import { afterEach, describe, expect, it } from 'vitest';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import sharp from 'sharp';
import { Texture, TextureSource } from 'pixi.js';
import {
  PAKET12_BOSS_ORDER,
  paket12ActorByUnit,
} from '../src/data/paket12-actors';
import {
  Paket12AnimSprite,
  getLoadedPaket12Atlas,
  loadPaket12Atlas,
  releasePaket12Atlas,
  setPaket12SheetDecoder,
} from '../src/sprites/paket12-anim';
import {
  PAKET20_BOSS_ANIM,
  PAKET20_BOSS_UNITS,
  bossFrameIndex,
  bossRowForSector,
  bossSheetSize,
  paket20BossActorByUnit,
  type Paket20BossClipManifest,
} from '../src/sprites/paket20-boss';
import { PAKET19_VOSS_ANIM, PAKET19_VOSS_UNIT } from '../src/sprites/paket19-voss';

const ROOT = resolve(import.meta.dirname, '..');
const pub = (rel: string) => resolve(ROOT, 'public', rel);
const MAX_BIN = 3 * 1024 * 1024;

const EXPECTED: Record<string, { unit: string; clips: Record<string, { frames: number; ticks: number; loop: boolean; task: string }> }> = {
  morvessa: { unit: 'paket12-001', clips: { walk: { frames: 8, ticks: 2, loop: true, task: '004' } } },
  gorrathul: {
    unit: 'paket12-002',
    clips: {
      walk: { frames: 8, ticks: 2, loop: true, task: '007' },
      attack: { frames: 4, ticks: 2, loop: false, task: '037' },
      death: { frames: 4, ticks: 3, loop: false, task: '037' },
      hit: { frames: 2, ticks: 2, loop: false, task: '037' },
    },
  },
  vesperion: { unit: 'paket12-003', clips: { walk: { frames: 8, ticks: 2, loop: true, task: '008' } } },
  ashkarath: { unit: 'paket12-004', clips: { walk: { frames: 8, ticks: 2, loop: true, task: '009' } } },
  velen: { unit: 'paket12-005', clips: { walk: { frames: 8, ticks: 2, loop: true, task: '005' } } },
  'matriarch-voss': {
    unit: 'paket12-010',
    clips: {
      walk: { frames: 8, ticks: 2, loop: true, task: '006' },
      attack: { frames: 4, ticks: 2, loop: false, task: '037' },
      death: { frames: 4, ticks: 3, loop: false, task: '037' },
      hit: { frames: 2, ticks: 2, loop: false, task: '037' },
    },
  },
};

interface Decoded {
  width: number;
  height: number;
  data: Buffer;
  hasAlpha: boolean;
  pink: number;
  strongPink: number;
  maxPink: number;
  alphaZeroPct: number;
}

const cache = new Map<string, Decoded>();

async function decode(file: string): Promise<Decoded> {
  const cached = cache.get(file);
  if (cached) return cached;
  const path = pub(file);
  const meta = await sharp(path).metadata();
  const { data, info } = await sharp(path).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let pink = 0;
  let strongPink = 0;
  let maxPink = 0;
  let zero = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] === 0) {
      zero++;
      continue;
    }
    const m = (Math.min(data[i], data[i + 2]) - data[i + 1]) / 255;
    if (m > 0.35) pink++;
    if (m > 0.55) strongPink++;
    if (m > maxPink) maxPink = m;
  }
  const out: Decoded = {
    width: info.width,
    height: info.height,
    data,
    hasAlpha: Boolean(meta.hasAlpha),
    pink,
    strongPink,
    maxPink,
    alphaZeroPct: zero / (info.width * info.height),
  };
  cache.set(file, out);
  return out;
}

interface CellStats {
  bottom: number;
  minMargin: number;
  height: number;
  components: Array<{ n: number; minX: number; maxX: number; minY: number; maxY: number }>;
}

function cellStats(d: Decoded, cell: number, _cols: number, row: number, col: number, withComponents = false): CellStats {
  const W = d.width;
  let minMargin = cell;
  let minY = cell;
  let maxY = -1;
  let bottom = -1;
  for (let y = 0; y < cell; y++) {
    for (let x = 0; x < cell; x++) {
      const o = ((row * cell + y) * W + col * cell + x) * 4;
      if (d.data[o + 3] === 0) continue;
      const m = Math.min(x, cell - 1 - x, y, cell - 1 - y);
      if (m < minMargin) minMargin = m;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      // Foot row = last visible (non-transparent) pixel, the same metric as the Claim 0 audit.
      if (d.data[o + 3] > 0) bottom = y;
    }
  }
  const components: CellStats['components'] = [];
  if (withComponents) {
    const seen = new Uint8Array(cell * cell);
    const at = (x: number, y: number) => d.data[((row * cell + y) * W + col * cell + x) * 4 + 3];
    for (let y = 0; y < cell; y++) {
      for (let x = 0; x < cell; x++) {
        const idx = y * cell + x;
        if (seen[idx] || at(x, y) < 16) continue;
        const stack = [idx];
        seen[idx] = 1;
        let n = 0;
        let cMinX = cell;
        let cMaxX = -1;
        let cMinY = cell;
        let cMaxY = -1;
        while (stack.length) {
          const q = stack.pop()!;
          const qx = q % cell;
          const qy = (q / cell) | 0;
          n++;
          if (qx < cMinX) cMinX = qx;
          if (qx > cMaxX) cMaxX = qx;
          if (qy < cMinY) cMinY = qy;
          if (qy > cMaxY) cMaxY = qy;
          for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              if (!dx && !dy) continue;
              const nx = qx + dx;
              const ny = qy + dy;
              if (nx < 0 || ny < 0 || nx >= cell || ny >= cell) continue;
              const j = ny * cell + nx;
              if (seen[j] || at(nx, ny) < 16) continue;
              seen[j] = 1;
              stack.push(j);
            }
          }
        }
        components.push({ n, minX: cMinX, maxX: cMaxX, minY: cMinY, maxY: cMaxY });
      }
    }
    components.sort((a, b) => b.n - a.n);
  }
  return { bottom, minMargin, height: maxY >= 0 ? maxY - minY + 1 : 0, components };
}

function allClipEntries(): Array<{ actorId: string; clip: string; clipMeta: Paket20BossClipManifest }> {
  const out: Array<{ actorId: string; clip: string; clipMeta: Paket20BossClipManifest }> = [];
  for (const [actorId, actor] of Object.entries(PAKET20_BOSS_ANIM.actors)) {
    for (const clip of Object.keys(actor.clips)) {
      out.push({ actorId, clip, clipMeta: actor.clips[clip as keyof typeof actor.clips]! });
    }
  }
  return out;
}

describe('paket20 Claim 3 — six boss sheets manifest and files', () => {
  it('links the six bosses to their paket12 units and clip grids', () => {
    expect(PAKET20_BOSS_ANIM.paket).toBe(20);
    expect(PAKET20_BOSS_ANIM.directions).toBe(16);
    expect(PAKET20_BOSS_ANIM.directionOrder).toEqual([
      'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW', 'N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE',
    ]);
    expect(Object.keys(PAKET20_BOSS_ANIM.actors).sort()).toEqual(Object.keys(EXPECTED).sort());
    for (const [actorId, exp] of Object.entries(EXPECTED)) {
      const actor = PAKET20_BOSS_ANIM.actors[actorId]!;
      expect(actor.unit, actorId).toBe(exp.unit);
      expect(paket12ActorByUnit(actor.unit)!.id, actor.unit).toBe(actorId);
      expect(paket12ActorByUnit(actor.unit)!.kind).toBe('boss');
      expect(PAKET12_BOSS_ORDER.indexOf(actorId as (typeof PAKET12_BOSS_ORDER)[number])).toBeGreaterThanOrEqual(0);
      expect(PAKET20_BOSS_UNITS[actor.unit], actor.unit).toBe(actorId);
      expect(paket20BossActorByUnit(actor.unit)!.actorId).toBe(actorId);
      expect(Object.keys(actor.clips).sort()).toEqual(Object.keys(exp.clips).sort());
      for (const [clip, cexp] of Object.entries(exp.clips)) {
        const c = actor.clips[clip as keyof typeof actor.clips]!;
        expect(c, `${actorId}/${clip}`).toBeTruthy();
        const fileClip = clip === 'hit' ? 'hurt' : clip;
        expect(c.file, `${actorId}/${clip}`).toBe(`art/paket20/boss-${actorId === 'matriarch-voss' ? 'voss' : actorId}-${fileClip}.webp`);
        expect(c.frames, `${actorId}/${clip}`).toBe(cexp.frames);
        expect(c.cols, `${actorId}/${clip}`).toBe(cexp.frames);
        expect(c.rows).toBe(16);
        expect(c.ticksPerFrame, `${actorId}/${clip}`).toBe(cexp.ticks);
        expect(c.loop, `${actorId}/${clip}`).toBe(cexp.loop);
        expect(c.task, `${actorId}/${clip}`).toBe(cexp.task);
        expect(c.pivot, `${actorId}/${clip}`).toEqual([actor.cell[0] / 2, c.nativeBaseline + 1]);
      }
    }
    // 6 walk sheets + 3 Voss corrections + 3 Gorrathul corrections = 12 sheets.
    expect(allClipEntries().length).toBe(12);
  });

  it('ships 12 alpha WebP sheets under 3 MiB with the expected grid', async () => {
    let total = 0;
    for (const { actorId, clip, clipMeta } of allClipEntries()) {
      const actor = PAKET20_BOSS_ANIM.actors[actorId]!;
      const path = pub(clipMeta.file);
      expect(existsSync(path), path).toBe(true);
      const bytes = statSync(path).size;
      expect(bytes, `${actorId}/${clip} size`).toBeLessThan(MAX_BIN);
      total += bytes;
      const [w, h] = bossSheetSize(actor, clipMeta);
      expect([w, h]).toEqual([clipMeta.cols * actor.cell[0], 16 * actor.cell[1]]);
      const d = await decode(clipMeta.file);
      expect(d.width, clipMeta.file).toBe(w);
      expect(d.height, clipMeta.file).toBe(h);
      expect(d.hasAlpha, `${clipMeta.file} alpha flag`).toBe(true);
      expect(d.alphaZeroPct, `${clipMeta.file} transparent share`).toBeGreaterThan(0.5);
    }
    expect(total).toBeLessThan(12 * MAX_BIN);
  }, 30000);
  it('has 0 pink pixels, 0 overflow cells, no empty cells and a shared baseline within 2 px per boss', async () => {
    for (const { actorId, clip, clipMeta } of allClipEntries()) {
      const actor = PAKET20_BOSS_ANIM.actors[actorId]!;
      const cell = actor.cell[0];
      const d = await decode(clipMeta.file);
      expect(d.pink, `${actorId}/${clip} pink`).toBe(0);
      expect(d.strongPink, `${actorId}/${clip} strong pink`).toBe(0);
      expect(d.maxPink, `${actorId}/${clip} max magenta`).toBeLessThan(0.25);
      const bottoms: number[] = [];
      for (let r = 0; r < 16; r++) {
        for (let c = 0; c < clipMeta.cols; c++) {
          const s = cellStats(d, cell, clipMeta.cols, r, c);
          expect(s.bottom, `${actorId}/${clip} cell ${r},${c} empty`).toBeGreaterThanOrEqual(0);
          expect(s.minMargin, `${actorId}/${clip} cell ${r},${c} margin`).toBeGreaterThanOrEqual(8);
          bottoms.push(s.bottom);
        }
      }
      expect(Math.max(...bottoms) - Math.min(...bottoms), `${actorId}/${clip} native bottom range`).toBeLessThanOrEqual(2);
      // Effective baseline after the manifest shift = actor.baseline (<= 2 px spread inside a clip).
      const eff = bottoms.map((b) => b + clipMeta.baselineShiftY);
      expect(Math.min(...eff), `${actorId}/${clip} effective baseline`).toBeGreaterThanOrEqual(actor.baseline - 2);
      expect(Math.max(...eff), `${actorId}/${clip} effective baseline`).toBeLessThanOrEqual(actor.baseline + 2);
      expect(Math.max(...eff) - Math.min(...eff)).toBeLessThanOrEqual(2);
    }
    // Same target baseline across all clips of one boss; Voss/Gorrathul walk is shifted onto the 037 ground row.
    for (const [actorId, actor] of Object.entries(PAKET20_BOSS_ANIM.actors)) {
      for (const clip of Object.keys(actor.clips)) {
        const c = actor.clips[clip as keyof typeof actor.clips]!;
        expect(c.nativeBaseline + c.baselineShiftY, `${actorId}/${clip}`).toBe(actor.baseline);
      }
    }
    expect(PAKET20_BOSS_ANIM.actors['matriarch-voss']!.baseline).toBe(391);
    expect(PAKET20_BOSS_ANIM.actors['matriarch-voss']!.clips.walk!.baselineShiftY).toBe(19);
    expect(PAKET20_BOSS_ANIM.actors['gorrathul']!.baseline).toBe(391);
    expect(PAKET20_BOSS_ANIM.actors['gorrathul']!.clips.walk!.baselineShiftY).toBe(3);
  }, 30000);
  it('keeps the direction scale within 3% on every sheet', async () => {
    for (const { actorId, clip, clipMeta } of allClipEntries()) {
      const actor = PAKET20_BOSS_ANIM.actors[actorId]!;
      const cell = actor.cell[0];
      const d = await decode(clipMeta.file);
      const median = (xs: number[]) => xs.sort((a, b) => a - b)[Math.floor(xs.length / 2)]!;
      if (clip === 'walk') {
        // Median figure height per direction row.
        const rowMedians: number[] = [];
        for (let r = 0; r < 16; r++) {
          const hs: number[] = [];
          for (let c = 0; c < clipMeta.cols; c++) hs.push(cellStats(d, cell, clipMeta.cols, r, c).height);
          rowMedians.push(median(hs));
        }
        const avg = rowMedians.reduce((a, b) => a + b, 0) / 16;
        const variation = ((Math.max(...rowMedians) - Math.min(...rowMedians)) / avg) * 100;
        expect(variation, `${actorId}/${clip} row scale variation`).toBeLessThanOrEqual(3);
      } else {
        // Median height per frame column across the 16 directions.
        const colVars: number[] = [];
        for (let c = 0; c < clipMeta.cols; c++) {
          const hs: number[] = [];
          for (let r = 0; r < 16; r++) hs.push(cellStats(d, cell, clipMeta.cols, r, c).height);
          const avg = hs.reduce((a, b) => a + b, 0) / 16;
          colVars.push(((Math.max(...hs) - Math.min(...hs)) / avg) * 100);
        }
        expect(Math.max(...colVars), `${actorId}/${clip} col scale variation`).toBeLessThanOrEqual(3);
      }
    }
  }, 30000);
  it('Vesperion S2/S3 duplicate sliver is removed: no figure pixels left of x=136, one component per cell', async () => {
    const actor = PAKET20_BOSS_ANIM.actors.vesperion!;
    const cell = actor.cell[0];
    const d = await decode(actor.clips.walk!.file);
    for (const col of [1, 2]) {
      const s = cellStats(d, cell, 8, 0, col, true);
      expect(s.components.length, `S${col + 1} components`).toBe(1);
      expect(s.components[0]!.minX, `S${col + 1} main bbox minX`).toBe(136);
      expect(s.components[0]!.n, `S${col + 1} main component`).toBeGreaterThan(25000);
      // Explicitly: no non-transparent pixels in the cleaned strip.
      for (let y = 0; y < cell; y++) {
        for (let x = 0; x <= 135; x++) {
          expect(d.data[((0 * cell + y) * d.width + col * cell + x) * 4 + 3], `S${col + 1} x=${x} y=${y}`).toBe(0);
        }
      }
    }
    // Untouched S frames still have their single full-figure component (sanity: the mask only hit S2/S3).
    for (const col of [0, 3, 4, 5, 6, 7]) {
      const s = cellStats(d, cell, 8, 0, col, true);
      expect(s.components.length, `S${col + 1} components`).toBe(1);
    }
  }, 30000);
  it('maps DIR16 sectors onto paket-20 rows and selects frames per clip from the manifest rule', () => {
    expect([0, 4, 8, 12, 15].map(bossRowForSector)).toEqual([0, 12, 8, 4, 1]);
    const walk = { clip: 'walk' as const, frames: 8, ticksPerFrame: 2, loop: true };
    expect(bossFrameIndex(walk, false, 0, 99, 'stand')).toBe(0);
    expect(bossFrameIndex(walk, true, 0, 0, 'walk')).toBe(0);
    expect(bossFrameIndex(walk, true, 0, 2, 'walk')).toBe(1);
    expect(bossFrameIndex(walk, true, 0, 14, 'walk')).toBe(7);
    expect(bossFrameIndex(walk, true, 0, 16, 'walk')).toBe(0);
    const attack = { clip: 'attack' as const, frames: 4, ticksPerFrame: 2, loop: false };
    expect(bossFrameIndex(attack, false, 0, 50, 'attack')).toBe(0);
    expect(bossFrameIndex(attack, false, 2, 50, 'attack')).toBe(1);
    expect(bossFrameIndex(attack, false, 6, 50, 'attack')).toBe(3);
    expect(bossFrameIndex(attack, false, 20, 50, 'attack')).toBe(3);
    const hit = { clip: 'hit' as const, frames: 2, ticksPerFrame: 2, loop: false };
    expect(bossFrameIndex(hit, false, 0, 0, 'hurt')).toBe(0);
    expect(bossFrameIndex(hit, false, 2, 0, 'hurt')).toBe(1);
    expect(bossFrameIndex(hit, false, 9, 0, 'hurt')).toBe(1);
    const death = { clip: 'death' as const, frames: 4, ticksPerFrame: 3, loop: false };
    expect(bossFrameIndex(death, false, 0, 0, 'die')).toBe(0);
    expect(bossFrameIndex(death, false, 3, 0, 'die')).toBe(1);
    expect(bossFrameIndex(death, false, 6, 0, 'die')).toBe(2);
    expect(bossFrameIndex(death, false, 30, 0, 'die')).toBe(3);
  });
});

describe('paket20 Claim 3 — loader, fallback chain and sprite wiring', () => {
  afterEach(() => {
    setPaket12SheetDecoder(null);
    for (const unit of ['paket12-001', 'paket12-002', 'paket12-003', 'paket12-004', 'paket12-005', 'paket12-010', 'paket12-017']) {
      releasePaket12Atlas(unit);
    }
  });

  it('loads the paket20 walk sheets for all six bosses and merges legacy action clips for walk-only bosses', async () => {
    const requested: string[] = [];
    setPaket12SheetDecoder(async (url, meta) => {
      requested.push(url);
      return new Texture(new TextureSource({ width: meta.sheet[0], height: meta.sheet[1] }));
    });
    for (const [actorId, exp] of Object.entries(EXPECTED)) {
      requested.length = 0;
      const atlas = await loadPaket12Atlas(exp.unit);
      expect(atlas, exp.unit).not.toBeNull();
      const actor = PAKET20_BOSS_ANIM.actors[actorId]!;
      expect(atlas!.cell).toEqual(actor.cell);
      expect(atlas!.frameCount('walk'), `${actorId} walk frames`).toBe(8);
      const f = atlas!.frame('walk', 4, 3)!;
      expect(f.meta.file, `${actorId} walk file`).toBe(actor.clips.walk!.file);
      expect(f.meta.pivot, `${actorId} walk pivot`).toEqual(actor.clips.walk!.pivot);
      expect(f.texture.frame.x).toBe(3 * actor.cell[0]);
      expect(f.texture.frame.y).toBe(12 * actor.cell[1]);
      expect(atlas!.animRule('walk')).toEqual({ clip: 'walk', frames: 8, ticksPerFrame: 2, loop: true });
      if (actor.clips.attack) {
        // Full paket20 set: Voss / Gorrathul play new attack/death/hurt, no legacy clips merged.
        expect(requested.map((u) => u.split('/').pop())).toEqual([
          `boss-${actorId === 'matriarch-voss' ? 'voss' : actorId}-walk.webp`,
          `boss-${actorId === 'matriarch-voss' ? 'voss' : actorId}-attack.webp`,
          `boss-${actorId === 'matriarch-voss' ? 'voss' : actorId}-hurt.webp`,
          `boss-${actorId === 'matriarch-voss' ? 'voss' : actorId}-death.webp`,
        ]);
        expect(atlas!.frameCount('attack')).toBe(4);
        expect(atlas!.frameCount('hit')).toBe(2);
        expect(atlas!.frameCount('death')).toBe(4);
        expect(atlas!.hasClip('special')).toBe(false);
        expect(atlas!.frame('attack', 0, 1)!.meta.pivot[1]).toBe(actor.clips.attack!.nativeBaseline + 1);
        expect(atlas!.frame('hit', 0, 1)!.meta.file).toBe(actor.clips.hit!.file);
        expect(atlas!.frame('death', 0, 3)!.meta.file).toBe(actor.clips.death!.file);
        expect(atlas!.animRule('death')).toEqual({ clip: 'death', frames: 4, ticksPerFrame: 3, loop: false });
      } else {
        // Walk-only: new 8-frame walk + old single-frame attack/hit/death/special from anim.json.
        expect(requested[0]).toContain(actor.clips.walk!.file);
        expect(atlas!.frameCount('attack')).toBe(1);
        expect(atlas!.frame('attack', 0)!.meta.file).toBe(`art/paket12/${exp.unit}-attack.webp`);
        expect(atlas!.frame('death', 0)!.meta.file).toBe(`art/paket12/${exp.unit}-death.webp`);
        expect(atlas!.hasClip('special')).toBe(true);
        expect(atlas!.animRule('attack')).toBeUndefined();
      }
      expect(getLoadedPaket12Atlas(exp.unit)).toBe(atlas);
    }
  });

  it('falls back paket20 -> paket19 (Voss only) -> old anim.json clips', async () => {
    const requested: string[] = [];
    setPaket12SheetDecoder(async (url, meta) => {
      requested.push(url);
      if (url.includes('art/paket20/')) throw new Error('404 paket20');
      return new Texture(new TextureSource({ width: meta.sheet[0], height: meta.sheet[1] }));
    });
    const voss = await loadPaket12Atlas('paket12-010');
    expect(voss!.frame('walk', 4, 3)!.meta.file).toBe('art/paket19/voss-walk.webp');
    expect(voss!.hasClip('special')).toBe(false);

    // A walk-only boss with no paket20 falls straight back to the old single-frame walk.
    const morvessa = await loadPaket12Atlas('paket12-001');
    expect(morvessa!.frameCount('walk')).toBe(1);
    expect(morvessa!.frame('walk', 0)!.meta.file).toBe('art/paket12/paket12-001-walk.webp');
    expect(morvessa!.frame('attack', 0)!.meta.file).toBe('art/paket12/paket12-001-attack.webp');
  });

  it('new Voss sheets are the ones wired; paket19 Voss files and manifest stay intact as fallback', () => {
    expect(PAKET20_BOSS_ANIM.actors['matriarch-voss']!.clips.walk!.file).toBe('art/paket20/boss-voss-walk.webp');
    expect(PAKET20_BOSS_ANIM.actors['matriarch-voss']!.unit).toBe(PAKET19_VOSS_UNIT);
    // Paket19 manifest untouched and still points at the old files, which remain on disk.
    expect(PAKET19_VOSS_ANIM.unit).toBe('paket12-010');
    expect(PAKET19_VOSS_ANIM.clips.walk.file).toBe('art/paket19/voss-walk.webp');
    for (const clip of PAKET19_VOSS_CLIP_KEYS(PAKET19_VOSS_ANIM)) {
      expect(existsSync(pub(clip.file)), clip.file).toBe(true);
    }
    // Manifest file on disk is valid JSON and lists all 12 sheets.
    const onDisk = JSON.parse(readFileSync(pub('art/paket20/boss-anim.json'), 'utf8')) as typeof PAKET20_BOSS_ANIM;
    expect(Object.keys(onDisk.actors).length).toBe(6);
  });

  it('drives multi-frame paket20 clips through Paket12AnimSprite with per-clip baseline anchors', async () => {
    setPaket12SheetDecoder(async (_url, meta) => new Texture(new TextureSource({ width: meta.sheet[0], height: meta.sheet[1] })));
    const voss = (await loadPaket12Atlas('paket12-010'))!;
    const sprite = new Paket12AnimSprite(voss, 132);
    const pose = (clip: string, age: number) => ({ clip, frame: 0, age, finished: false, unresolved: false });
    sprite.update(1, true, 4, pose('walk', 0) as never, {});
    expect(sprite.inspect()).toMatchObject({ frameCount: 8, resolvedClip: 'walk', sector: 0 });
    // Per-clip scale: 132 / 400 for every paket20 Voss sheet.
    expect(sprite.inspect().baseScale).toBeCloseTo(132 / 400, 6);
    // Walk anchor = native foot row 372 + 1 = 373/400; attack anchor = 391 + 1 = 392/400.
    expect(sprite.sprite.anchor.y).toBeCloseTo(373 / 400, 6);
    sprite.update(3, true, 4, pose('walk', 2) as never, {});
    expect(sprite.inspect().animFrame).toBeGreaterThanOrEqual(1);
    sprite.update(10, false, 4, pose('attack', 3) as never, {});
    expect(sprite.inspect()).toMatchObject({ resolvedClip: 'attack', frameCount: 4, animFrame: 1 });
    expect(sprite.sprite.anchor.y).toBeCloseTo(392 / 400, 6);
    sprite.update(11, false, 0, pose('hurt', 0) as never, {});
    expect(sprite.inspect()).toMatchObject({ resolvedClip: 'hit', frameCount: 2, sector: 4, animFrame: 0 });
    sprite.update(14, false, 4, pose('die', 9) as never, {});
    expect(sprite.inspect()).toMatchObject({ resolvedClip: 'death', frameCount: 4, animFrame: 3 });

    // Gorrathul walk anchor = 388 + 1 = 389/400, attack = 392/400.
    const gorrathul = (await loadPaket12Atlas('paket12-002'))!;
    const gs = new Paket12AnimSprite(gorrathul, 132);
    gs.update(1, true, 4, pose('walk', 0) as never, {});
    expect(gs.sprite.anchor.y).toBeCloseTo(389 / 400, 6);
    gs.update(4, false, 4, pose('attack', 2) as never, {});
    expect(gs.sprite.anchor.y).toBeCloseTo(392 / 400, 6);

    // Walk-only boss (Velen, cell 384 walk + legacy 512 action clips): per-clip scale keeps the
    // same display cell for both sheet sizes.
    const velen = (await loadPaket12Atlas('paket12-005'))!;
    const vs = new Paket12AnimSprite(velen, 132);
    vs.update(1, true, 4, pose('walk', 0) as never, {});
    expect(vs.inspect().baseScale).toBeCloseTo(132 / 384, 6);
    vs.update(4, false, 4, pose('attack', 1) as never, {});
    expect(vs.inspect().resolvedClip).toBe('attack');
    expect(vs.inspect().frameCount).toBe(1);
    expect(vs.inspect().baseScale).toBeCloseTo(132 / 512, 6);
  });
});

/** Clip keys of the paket19 Voss manifest, in loader order (walk, attack, hurt->hit, death). */
function PAKET19_VOSS_CLIP_KEYS(manifest: typeof PAKET19_VOSS_ANIM): Paket20BossClipManifest[] {
  return ['walk', 'attack', 'hit', 'death'].map((k) => manifest.clips[k as keyof typeof manifest.clips] as unknown as Paket20BossClipManifest);
}
