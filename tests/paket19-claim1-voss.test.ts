import { afterEach, describe, expect, it } from 'vitest';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import sharp from 'sharp';
import { Texture, TextureSource } from 'pixi.js';
import {
  PAKET12_CLIP_NAMES,
  Paket12AnimSprite,
  Paket12Atlas,
  getLoadedPaket12Atlas,
  loadPaket12Atlas,
  releasePaket12Atlas,
  setPaket12SheetDecoder,
  type Paket12ClipFrames,
  type Paket12ClipMeta,
} from '../src/sprites/paket12-anim';
import {
  PAKET19_VOSS_ANIM,
  PAKET19_VOSS_CLIP_NAMES,
  PAKET19_VOSS_UNIT,
  vossFrameIndex,
  vossRowForSector,
  vossSheetSize,
} from '../src/sprites/paket19-voss';
import { PAKET12_BOSS_ORDER, paket12ActorForSimUnit, paket12ActorByUnit } from '../src/data/paket12-actors';

const ROOT = resolve(import.meta.dirname, '..');
const pub = (rel: string) => resolve(ROOT, 'public', rel);
const MAX_BIN = 3 * 1024 * 1024;
const FILES = ['voss-walk.webp', 'voss-attack.webp', 'voss-death.webp', 'voss-hurt.webp'];

interface Decoded {
  width: number;
  height: number;
  data: Buffer;
  hasAlpha: boolean;
  bottomMin: number;
  bottomMax: number;
  mainBottoms: number[];
  pink: number;
  strongPink: number;
  maxPink: number;
  alphaZeroPct: number;
}

const decodedCache = new Map<string, Decoded>();

async function decodeSheet(file: string, cols: number): Promise<Decoded> {
  const cached = decodedCache.get(file);
  if (cached) return cached;
  const path = pub(`art/paket19/${file}`);
  const meta = await sharp(path).metadata();
  const { data, info } = await sharp(path).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width;
  const H = info.height;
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
  // Naive last-row bottom (alpha >= 128) per cell + main-component bottom (alpha >= 16).
  let bottomMin = 400;
  let bottomMax = -1;
  const mainBottoms: number[] = [];
  for (let r = 0; r < 16; r++) {
    for (let c = 0; c < cols; c++) {
      let b = -1;
      for (let y = 399; y >= 0 && b < 0; y--) {
        for (let x = 0; x < 400; x++) {
          const o = ((r * 400 + y) * W + c * 400 + x) * 4;
          if (data[o + 3] >= 128) {
            b = y;
            break;
          }
        }
      }
      if (b >= 0) {
        bottomMin = Math.min(bottomMin, b);
        bottomMax = Math.max(bottomMax, b);
      }
      // main figure = largest 8-connected component of alpha >= 16 in the cell
      const seen = new Uint8Array(400 * 400);
      let best = { n: 0, bottom: b };
      for (let y = 0; y < 400; y++) {
        for (let x = 0; x < 400; x++) {
          const idx = y * 400 + x;
          if (seen[idx]) continue;
          const o = ((r * 400 + y) * W + c * 400 + x) * 4;
          if (data[o + 3] < 16) continue;
          const stack = [idx];
          seen[idx] = 1;
          let n = 0;
          let mb = -1;
          while (stack.length) {
            const q = stack.pop()!;
            const qx = q % 400;
            const qy = (q / 400) | 0;
            const qo = ((r * 400 + qy) * W + c * 400 + qx) * 4;
            const a = data[qo + 3];
            n++;
            if (a >= 128 && qy > mb) mb = qy;
            for (let dy = -1; dy <= 1; dy++) {
              const ny = qy + dy;
              if (ny < 0 || ny >= 400) continue;
              for (let dx = -1; dx <= 1; dx++) {
                if (dx === 0 && dy === 0) continue;
                const nx = qx + dx;
                if (nx < 0 || nx >= 400) continue;
                const j = ny * 400 + nx;
                if (seen[j]) continue;
                const jo = ((r * 400 + ny) * W + c * 400 + nx) * 4;
                if (data[jo + 3] < 16) continue;
                seen[j] = 1;
                stack.push(j);
              }
            }
          }
          if (n > best.n) best = { n, bottom: mb };
        }
      }
      mainBottoms.push(best.bottom);
    }
  }
  const out: Decoded = {
    width: info.width,
    height: info.height,
    data,
    hasAlpha: Boolean(meta.hasAlpha),
    bottomMin,
    bottomMax,
    mainBottoms,
    pink,
    strongPink,
    maxPink,
    alphaZeroPct: zero / (W * H),
  };
  decodedCache.set(file, out);
  return out;
}

describe('paket19 Claim 1 — Matriarch Voss manifest and files', () => {
  it('links the Voss multi-frame manifest to paket12-010 / matriarch-voss', () => {
    expect(PAKET19_VOSS_ANIM.paket).toBe(19);
    expect(PAKET19_VOSS_UNIT).toBe('paket12-010');
    expect(paket12ActorByUnit(PAKET19_VOSS_UNIT)!.id).toBe('matriarch-voss');
    expect(paket12ActorByUnit(PAKET19_VOSS_UNIT)!.kind).toBe('boss');
    expect(PAKET12_BOSS_ORDER.indexOf('matriarch-voss')).toBe(9);
    expect(paket12ActorForSimUnit('maggot-swarm', ['boss'])!.unit).toBe(PAKET19_VOSS_UNIT);
    expect(PAKET19_VOSS_ANIM.actorId).toBe('matriarch-voss');
    expect(PAKET19_VOSS_ANIM.cell).toEqual([400, 400]);
    expect(PAKET19_VOSS_ANIM.directions).toBe(16);
    expect(PAKET19_VOSS_ANIM.directionOrder).toEqual([
      'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW', 'N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE',
    ]);
    expect(PAKET19_VOSS_CLIP_NAMES).toEqual(['walk', 'attack', 'hit', 'death']);
    expect(PAKET19_VOSS_ANIM.clips.walk).toMatchObject({ file: 'art/paket19/voss-walk.webp', cols: 8, frames: 8 });
    expect(PAKET19_VOSS_ANIM.clips.attack).toMatchObject({ file: 'art/paket19/voss-attack.webp', cols: 4, frames: 4 });
    expect(PAKET19_VOSS_ANIM.clips.hit).toMatchObject({ file: 'art/paket19/voss-hurt.webp', cols: 2, frames: 2 });
    expect(PAKET19_VOSS_ANIM.clips.death).toMatchObject({ file: 'art/paket19/voss-death.webp', cols: 4, frames: 4 });
    // Pivot sits on the normalised ground line (bottom row 397 -> pivot y 398).
    expect(PAKET19_VOSS_ANIM.pivot[0]).toBe(200);
    expect(PAKET19_VOSS_ANIM.pivot[1]).toBe(398);
    expect(PAKET19_VOSS_ANIM.baseline).toBe(398);
  });

  it('ships four alpha WebP sheets under 3 MiB with the expected grid', async () => {
    for (const clip of PAKET19_VOSS_CLIP_NAMES) {
      const c = PAKET19_VOSS_ANIM.clips[clip];
      const rel = c.file.replace(/^art\//, '');
      const path = pub(c.file);
      expect(FILES.some((f) => c.file.endsWith(f)), c.file).toBe(true);
      expect(existsSync(path), path).toBe(true);
      expect(statSync(path).size, `${c.file} size`).toBeLessThan(MAX_BIN);
      const [w, h] = vossSheetSize(c);
      expect([w, h]).toEqual([c.cols * 400, 16 * 400]);
      const d = await decodeSheet(rel.split('/').pop()!, c.cols);
      expect(d.width, c.file).toBe(w);
      expect(d.height, c.file).toBe(h);
      expect(d.hasAlpha, `${c.file} alpha flag`).toBe(true);
      expect(d.alphaZeroPct, `${c.file} transparent share`).toBeGreaterThan(0.5);
    }
  });

  it('keeps every foot bottom within 2 px of the shared baseline after decoding', async () => {
    let gMin = 400;
    let gMax = -1;
    for (const clip of PAKET19_VOSS_CLIP_NAMES) {
      const c = PAKET19_VOSS_ANIM.clips[clip];
      const d = await decodeSheet(c.file.split('/').pop()!, c.cols);
      // Every decoded cell (even with stray neighbour overflow fragments) stays inside 397..399.
      expect(d.bottomMax - d.bottomMin, `${clip} bottom range`).toBeLessThanOrEqual(2);
      expect(d.bottomMin, `${clip} baseline`).toBeGreaterThanOrEqual(397);
      gMin = Math.min(gMin, d.bottomMin);
      gMax = Math.max(gMax, d.bottomMax);
      // Main figure bottom: exactly row 397 except the one clamped attack cell (SSW frame 2) at 399.
      const off = d.mainBottoms.filter((b) => b !== 397);
      if (clip === 'attack') {
        expect(off).toEqual([399]);
      } else {
        expect(off, `${clip} main bottoms`).toEqual([]);
      }
    }
    expect(gMax - gMin, 'range across all four sheets').toBeLessThanOrEqual(2);
  });

  it('has no residual pink/magenta pixels in the decoded sheets', async () => {
    for (const clip of PAKET19_VOSS_CLIP_NAMES) {
      const c = PAKET19_VOSS_ANIM.clips[clip];
      const d = await decodeSheet(c.file.split('/').pop()!, c.cols);
      expect(d.pink, `${clip} pink (m>0.35)`).toBe(0);
      expect(d.strongPink, `${clip} strong pink (m>0.55)`).toBe(0);
      expect(d.maxPink, `${clip} max magenta score`).toBeLessThan(0.25);
    }
  });

  it('maps paket12/DIR16 sectors onto paket-19 rows and selects frames per clip', () => {
    expect([0, 4, 8, 12, 15].map(vossRowForSector)).toEqual([0, 12, 8, 4, 1]);
    expect(vossFrameIndex('walk', false, 0, 99, 'stand')).toBe(0);
    expect(vossFrameIndex('walk', true, 0, 0, 'walk')).toBe(0);
    expect(vossFrameIndex('walk', true, 0, 2, 'walk')).toBe(1);
    expect(vossFrameIndex('walk', true, 0, 14, 'walk')).toBe(7);
    expect(vossFrameIndex('walk', true, 0, 16, 'walk')).toBe(0);
    expect(vossFrameIndex('attack', false, 0, 50, 'attack')).toBe(0);
    expect(vossFrameIndex('attack', false, 2, 50, 'attack')).toBe(1);
    expect(vossFrameIndex('attack', false, 6, 50, 'attack')).toBe(3);
    expect(vossFrameIndex('attack', false, 20, 50, 'attack')).toBe(3);
    expect(vossFrameIndex('attack', false, -3, 50, 'attack')).toBe(0);
    expect(vossFrameIndex('hit', false, 0, 0, 'hurt')).toBe(0);
    expect(vossFrameIndex('hit', false, 2, 0, 'hurt')).toBe(1);
    expect(vossFrameIndex('hit', false, 9, 0, 'hurt')).toBe(1);
    expect(vossFrameIndex('death', false, 0, 0, 'die')).toBe(0);
    expect(vossFrameIndex('death', false, 3, 0, 'die')).toBe(1);
    expect(vossFrameIndex('death', false, 6, 0, 'die')).toBe(2);
    expect(vossFrameIndex('death', false, 30, 0, 'die')).toBe(3);
  });

  it('drives multi-frame walk/attack/hurt/death cells through the paket12 sprite', () => {
    const source = new TextureSource({ width: 3200, height: 6400 });
    const mkClip = (cols: number): Paket12ClipFrames => {
      const meta: Paket12ClipMeta = {
        file: 'x', sheet: [cols * 400, 6400], cell: [400, 400], pivot: [200, 398], baseline: 398, cols, rows: 16,
      };
      return {
        meta,
        base: new Texture({ source }),
        frames: Array.from({ length: 16 * cols }, () => new Texture({ source })),
        frameCount: cols,
      };
    };
    const clips = new Map(
      PAKET19_VOSS_CLIP_NAMES.map((c) => [c, mkClip(PAKET19_VOSS_ANIM.clips[c].cols)] as const),
    ) as Map<(typeof PAKET12_CLIP_NAMES)[number], Paket12ClipFrames>;
    const atlas = new Paket12Atlas('paket12-010', clips);
    expect(atlas.frameCount('walk')).toBe(8);
    expect(atlas.frameCount('attack')).toBe(4);
    expect(atlas.frameCount('hit')).toBe(2);
    expect(atlas.frameCount('death')).toBe(4);
    expect(atlas.frameCount('idle')).toBe(1);
    expect(atlas.frame('walk', 4, 3)).not.toBeNull();
    const sprite = new Paket12AnimSprite(atlas, 132);
    const pose = (clip: string, age: number) => ({ clip, frame: 0, age, finished: false, unresolved: false });
    sprite.update(1, false, 4, pose('stand', 0) as never, {});
    expect(sprite.inspect()).toMatchObject({ frameCount: 8, animFrame: 0, resolvedClip: 'walk' });
    sprite.update(1, true, 4, pose('walk', 0) as never, {});
    sprite.update(3, true, 4, pose('walk', 2) as never, {});
    expect(sprite.inspect().frameCount).toBe(8);
    expect(sprite.inspect().animFrame).toBeGreaterThanOrEqual(1);
    sprite.update(10, false, 4, pose('attack', 3) as never, {});
    expect(sprite.inspect()).toMatchObject({ resolvedClip: 'attack', frameCount: 4, animFrame: 1 });
    // Sim dir 4 = south -> sector 0 -> paket19 row 0; sector stays paket12 sector index.
    expect(sprite.inspect().sector).toBe(0);
    sprite.update(11, false, 0, pose('hurt', 0) as never, {});
    expect(sprite.inspect()).toMatchObject({ resolvedClip: 'hit', frameCount: 2, sector: 4, animFrame: 0 });
    sprite.update(14, false, 4, pose('die', 9) as never, {});
    expect(sprite.inspect()).toMatchObject({ resolvedClip: 'death', frameCount: 4, animFrame: 3 });
  });
});

describe('loader integration: paket20 bosses -> paket19 Voss fallback -> paket13/paket12 fallback', () => {
  afterEach(() => {
    setPaket12SheetDecoder(null);
    releasePaket12Atlas('paket12-010');
    releasePaket12Atlas('paket12-001');
    releasePaket12Atlas('paket12-017');
  });

  it('loads Voss from the paket20 boss sheets first and maps DIR16 sectors to paket-20 rows', async () => {
    const requested: string[] = [];
    setPaket12SheetDecoder(async (url, meta) => {
      requested.push(url);
      const tex = new Texture(new TextureSource({ width: meta.sheet[0], height: meta.sheet[1] }));
      return tex;
    });
    const atlas = await loadPaket12Atlas('paket12-010');
    expect(atlas).not.toBeNull();
    expect(requested.map((u) => u.split('/').pop())).toEqual([
      'boss-voss-walk.webp', 'boss-voss-attack.webp', 'boss-voss-hurt.webp', 'boss-voss-death.webp',
    ]);
    expect(atlas!.frameCount('walk')).toBe(8);
    expect(atlas!.frameCount('attack')).toBe(4);
    expect(atlas!.frameCount('hit')).toBe(2);
    expect(atlas!.frameCount('death')).toBe(4);
    expect(atlas!.hasClip('idle')).toBe(false);
    expect(atlas!.hasClip('special')).toBe(false);
    // E sector (DIR16 index 4) -> paket-20 row 12; frame 3 column 3.
    const f = atlas!.frame('walk', 4, 3)!;
    expect(f.meta.file).toBe('art/paket20/boss-voss-walk.webp');
    // Native foot row 372 -> anchored at 373 (baseline shift 19 is relative to the 037 ground row 391).
    expect(f.meta.pivot).toEqual([200, 373]);
    expect(f.texture.frame.x).toBe(3 * 400);
    expect(f.texture.frame.y).toBe(12 * 400);
    expect(atlas!.frame('attack', 0, 1)!.meta.pivot).toEqual([200, 392]);
    expect(getLoadedPaket12Atlas('paket12-010')).toBe(atlas);
  });

  it('falls back to the paket19 Voss sheets when a paket20 sheet is missing', async () => {
    const requested: string[] = [];
    setPaket12SheetDecoder(async (url, meta) => {
      requested.push(url);
      if (url.includes('art/paket20/')) throw new Error('404 missing paket20 sheet');
      return new Texture(new TextureSource({ width: meta.sheet[0], height: meta.sheet[1] }));
    });
    const atlas = await loadPaket12Atlas('paket12-010');
    expect(atlas).not.toBeNull();
    expect(requested[0]).toContain('art/paket20/boss-voss-walk.webp');
    const voss19 = requested.filter((u) => u.includes('art/paket19/')).map((u) => u.split('/').pop());
    expect(voss19).toEqual(['voss-walk.webp', 'voss-attack.webp', 'voss-hurt.webp', 'voss-death.webp']);
    expect(atlas!.frameCount('walk')).toBe(8);
    expect(atlas!.frame('walk', 4, 3)!.meta.file).toBe('art/paket19/voss-walk.webp');
    expect(atlas!.frame('walk', 4, 3)!.meta.pivot).toEqual([200, 398]);
  });

  it('falls back to the old paket13/paket12 clips when both paket20 and paket19 sheets are missing', async () => {
    const requested: string[] = [];
    setPaket12SheetDecoder(async (url, meta) => {
      requested.push(url);
      if (url.includes('art/paket20/') || url.includes('art/paket19/')) throw new Error('404 missing boss sheet');
      return new Texture(new TextureSource({ width: meta.sheet[0], height: meta.sheet[1] }));
    });
    const atlas = await loadPaket12Atlas('paket12-010');
    expect(atlas).not.toBeNull();
    // Paket20 failed, then paket19 failed -> immediately falls back to the anim.json clips.
    expect(requested[0]).toContain('art/paket20/boss-voss-walk.webp');
    expect(requested.some((u) => u.includes('art/paket19/voss-walk.webp'))).toBe(true);
    expect(requested.some((u) => u.includes('art/paket13/paket13-007-walk.webp'))).toBe(true);
    expect(requested.some((u) => u.includes('art/paket13/paket13-007-attack.webp'))).toBe(true);
    expect(requested.some((u) => u.includes('art/paket13/paket13-008-death.webp'))).toBe(true);
    expect(atlas!.frameCount('walk')).toBe(1);
    expect(atlas!.frame('walk', 0)!.meta.file).toBe('art/paket13/paket13-007-walk.webp');
    expect(atlas!.frame('attack', 0)!.meta.file).toBe('art/paket13/paket13-007-attack.webp');
    expect(atlas!.frame('death', 0)!.meta.file).toBe('art/paket13/paket13-008-death.webp');
  });

  it('keeps non-boss units on the plain anim.json sheets', async () => {
    const requested: string[] = [];
    setPaket12SheetDecoder(async (url, meta) => {
      requested.push(url);
      return new Texture(new TextureSource({ width: meta.sheet[0], height: meta.sheet[1] }));
    });
    const atlas = await loadPaket12Atlas('paket12-017');
    expect(atlas).not.toBeNull();
    expect(requested.some((u) => u.includes('art/paket19/'))).toBe(false);
    expect(requested.some((u) => u.includes('art/paket20/'))).toBe(false);
    expect(atlas!.frameCount('walk')).toBe(1);
  });

  it('does not touch the paket12 anim.json Voss entries (old clips stay as documented)', () => {
    const anim = JSON.parse(readFileSync(pub('art/paket12/anim.json'), 'utf8')) as {
      units: Record<string, { clips: Record<string, { file: string }> }>;
    };
    expect(anim.units['paket12-010']!.clips.walk!.file).toBe('art/paket13/paket13-007-walk.webp');
  });
});
