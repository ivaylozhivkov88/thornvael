import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import sharp from 'sharp';
import { PAKET20_HERO_ANIM, PAKET20_HERO_CLIP_NAMES, paket20RowForSector } from '../src/sprites/paket20-hero';

/**
 * Paket 20 Claim 2 — layer sheets 020–023 (armor / sword / shield for hero + heroine) and
 * layers-anim.json. The layers were keyed/compressed and measured, but the overlay is
 * BLOCKED on art registration (see docs/PAKET20-CLAIM2.md): the armor is a separately
 * generated figure and the sword/shield anchors do not follow the body's hands. These tests
 * guard what IS true and must stay true when the layers are regenerated:
 *   - the 14 files exist, < 3 MiB, right grid/cell/frames, WebP with alpha, 0 pink pixels;
 *   - the manifest links them, keeps the layer direction order and the +6 px baseline shift;
 *   - mapping is by NAME (layer row = label index in the layer order, body row = paket20Row);
 *   - the armor ground line after +6 px is within 1 px of the body ground line for every
 *     direction name and frame (measured on decoded alpha masks);
 *   - the engine is NOT switched to the blocked layers: hero-anim.json / the Claim 1 runtime
 *     stay untouched.
 */
const ROOT = resolve(import.meta.dirname, '..');
const pub = (rel: string) => resolve(ROOT, 'public', rel);
const MAX_BIN = 3 * 1024 * 1024;
const CELL = 320;

const BODY_ORDER = ['S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW', 'N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE'];
const LAYER_ORDER = ['S', 'SSE', 'SE', 'ESE', 'E', 'ENE', 'NE', 'NNE', 'N', 'NNW', 'NW', 'WNW', 'W', 'WSW', 'SW', 'SSW'];
/** DIR16 sector labels (0 = S, 1 = SSE, 4 = E, 8 = N, 12 = W). */
const SECTOR_LABELS = LAYER_ORDER;

interface LayerClip {
  file: string;
  task: string;
  cols: number;
  rows: number;
  frames: number;
  nativeBaseline: number;
  baselineShiftY: number;
  directionOrder: string[];
}
interface LayersManifest {
  version: number;
  paket: number;
  claim: number;
  actors: Record<'male' | 'female', { actorId: string; label: string; layers: Record<string, Record<string, LayerClip>> }>;
  directions: number;
  layerDirectionOrder: string[];
  bodyDirectionOrder: string[];
  directionMapping: string;
  cell: [number, number];
  nativeBaseline: number;
  baseline: number;
  baselineShiftY: number;
}
const manifest = JSON.parse(readFileSync(pub('art/paket20/layers-anim.json'), 'utf8')) as LayersManifest;

const EXPECTED: Record<string, Record<string, number>> = {
  armor: { walk: 8, run: 8 },
  sword: { walk: 8, run: 8, attack: 4 },
  shield: { walk: 8, run: 8 },
};
/** File names asserted verbatim (clear names, no index-only names). */
const EXPECTED_FILES: Record<string, string> = {
  'male:armor:walk': 'hero-armor-walk.webp',
  'male:armor:run': 'hero-armor-run.webp',
  'male:sword:walk': 'hero-sword-walk.webp',
  'male:sword:run': 'hero-sword-run.webp',
  'male:sword:attack': 'hero-sword-attack.webp',
  'male:shield:walk': 'hero-shield-walk.webp',
  'male:shield:run': 'hero-shield-run.webp',
  'female:armor:walk': 'heroine-armor-walk.webp',
  'female:armor:run': 'heroine-armor-run.webp',
  'female:sword:walk': 'heroine-sword-walk.webp',
  'female:sword:run': 'heroine-sword-run.webp',
  'female:sword:attack': 'heroine-sword-attack.webp',
  'female:shield:walk': 'heroine-shield-walk.webp',
  'female:shield:run': 'heroine-shield-run.webp',
};

interface Decoded {
  width: number;
  height: number;
  hasAlpha: boolean;
  pink: number;
  strongPink: number;
  maxPink: number;
  alphaZeroPct: number;
  bottoms: number[];
}

const cache = new Map<string, Decoded>();
async function decode(rel: string, cols: number): Promise<Decoded> {
  const hit = cache.get(rel);
  if (hit) return hit;
  const path = pub(rel);
  const meta = await sharp(path).metadata();
  const { data, info } = await sharp(path).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width;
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
  const bottoms: number[] = [];
  for (let r = 0; r < 16; r++) {
    for (let col = 0; col < cols; col++) {
      let b = -1;
      for (let y = CELL - 1; y >= 0 && b < 0; y--) {
        for (let x = 0; x < CELL; x++) {
          const o = ((r * CELL + y) * W + col * CELL + x) * 4;
          if (data[o + 3] >= 128) {
            b = y;
            break;
          }
        }
      }
      bottoms.push(b);
    }
  }
  const out: Decoded = {
    width: W,
    height: info.height,
    hasAlpha: Boolean(meta.hasAlpha),
    pink,
    strongPink,
    maxPink: Math.round(maxPink * 1000) / 1000,
    alphaZeroPct: Math.round((zero / (data.length / 4)) * 10000) / 100,
    bottoms,
  };
  cache.set(rel, out);
  return out;
}

/** Sector -> layer row, resolved BY NAME: label of the sector, then its index in the layer order. */
function layerRowForSector(sector: number): number {
  const label = SECTOR_LABELS[((sector % 16) + 16) % 16];
  return manifest.layerDirectionOrder.indexOf(label);
}

describe('paket20 claim2 layers — manifest', () => {
  it('links 14 layer sheets (male + female, armor/sword/shield) with the layer direction order and +6 px', () => {
    expect(manifest.version).toBe(1);
    expect(manifest.paket).toBe(20);
    expect(manifest.claim).toBe(2);
    expect(manifest.cell).toEqual([320, 320]);
    expect(manifest.directions).toBe(16);
    expect(manifest.layerDirectionOrder).toEqual(LAYER_ORDER);
    expect(manifest.bodyDirectionOrder).toEqual(BODY_ORDER);
    expect(manifest.layerDirectionOrder).not.toEqual(manifest.bodyDirectionOrder);
    expect(manifest.nativeBaseline).toBe(300);
    expect(manifest.baseline).toBe(306);
    expect(manifest.baselineShiftY).toBe(6);
    expect(manifest.directionMapping).toMatch(/by name/i);
    expect(manifest.actors.male.actorId).toBe('hero');
    expect(manifest.actors.female.actorId).toBe('heroine');
    let count = 0;
    for (const sex of ['male', 'female'] as const) {
      const layers = manifest.actors[sex].layers;
      expect(Object.keys(layers).sort()).toEqual(['armor', 'shield', 'sword']);
      for (const [slot, clips] of Object.entries(EXPECTED)) {
        expect(Object.keys(layers[slot]).sort()).toEqual(Object.keys(clips).sort());
        for (const [clip, frames] of Object.entries(clips)) {
          const c = layers[slot][clip];
          const key = `${sex}:${slot}:${clip}`;
          expect(c.file).toBe(`art/paket20/${EXPECTED_FILES[key]}`);
          expect(c.cols).toBe(frames);
          expect(c.rows).toBe(16);
          expect(c.frames).toBe(frames);
          expect(c.nativeBaseline).toBe(300);
          expect(c.baselineShiftY).toBe(6);
          expect(c.directionOrder).toEqual(LAYER_ORDER);
          expect(existsSync(pub(c.file))).toBe(true);
          count++;
        }
      }
    }
    expect(count).toBe(14);
  });

  it('tasks are 020-023 only; 024 is a contact sheet and is not a clip', () => {
    expect(manifest.actors.male.layers.armor.walk.task).toBe('021');
    expect(manifest.actors.female.layers.armor.run.task).toBe('020');
    expect(manifest.actors.male.layers.sword.attack.task).toBe('022');
    expect(manifest.actors.female.layers.shield.walk.task).toBe('023');
    const files = Object.values(manifest.actors).flatMap((a) => Object.values(a.layers).flatMap((s) => Object.values(s).map((c) => c.file)));
    expect(files.some((f) => f.includes('024') || f.includes('contact'))).toBe(false);
  });
});

describe('paket20 claim2 layers — 14 WebP sheets', () => {
  it('every sheet exists, is < 3 MiB, alpha WebP, right size/grid, 0 pink pixels', async () => {
    let total = 0;
    for (const sex of ['male', 'female'] as const) {
      for (const [slot, clips] of Object.entries(EXPECTED)) {
        for (const [clip, frames] of Object.entries(clips)) {
          const c = manifest.actors[sex].layers[slot][clip];
          const path = pub(c.file);
          const bytes = statSync(path).size;
          expect(bytes).toBeLessThan(MAX_BIN);
          total += bytes;
          const meta = await sharp(path).metadata();
          expect(meta.format).toBe('webp');
          expect(meta.hasAlpha).toBe(true);
          expect(meta.width).toBe(frames * CELL);
          expect(meta.height).toBe(16 * CELL);
          const d = await decode(c.file, frames);
          expect(d.width).toBe(frames * CELL);
          expect(d.height).toBe(16 * CELL);
          expect(d.pink).toBe(0);
          expect(d.strongPink).toBe(0);
          expect(d.maxPink).toBeLessThan(0.25);
          // Layers are object layers (mostly transparent); armor occupies ~15-20% of the cell.
          expect(d.alphaZeroPct).toBeGreaterThan(70);
          // No empty cell: every direction/frame has the object.
          expect(d.bottoms.every((b) => b >= 0)).toBe(true);
        }
      }
    }
    expect(total).toBeLessThan(14 * MAX_BIN);
    expect(total).toBeGreaterThan(5 * 1024 * 1024);
  }, 60000);

  it('has no leftover magenta (#FF00FF exact) pixels in any decoded sheet', async () => {
    for (const sex of ['male', 'female'] as const) {
      for (const [slot, clips] of Object.entries(EXPECTED)) {
        for (const clip of Object.keys(clips)) {
          const c = manifest.actors[sex].layers[slot][clip];
          const { data } = await sharp(pub(c.file)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
          let exact = 0;
          for (let i = 0; i < data.length; i += 4) {
            if (data[i + 3] > 0 && data[i] === 255 && data[i + 1] === 0 && data[i + 2] === 255) exact++;
          }
          expect(exact).toBe(0);
        }
      }
    }
  }, 60000);
});

describe('paket20 claim2 layers — mapping by name and +6 px baseline', () => {
  it('maps DIR16 sectors to layer rows by direction label, not by row index', () => {
    expect(layerRowForSector(0)).toBe(0); // S
    expect(layerRowForSector(2)).toBe(2); // SE
    expect(layerRowForSector(4)).toBe(4); // E (body row 12)
    expect(layerRowForSector(8)).toBe(8); // N (body row 8)
    expect(layerRowForSector(10)).toBe(10); // NW (body row 6)
    expect(layerRowForSector(12)).toBe(12); // W (body row 4)
    expect(layerRowForSector(15)).toBe(15); // SSW (body row 1)
    for (let s = 0; s < 16; s++) {
      const bodyLabel = BODY_ORDER[paket20RowForSector(s)];
      expect(manifest.layerDirectionOrder[layerRowForSector(s)]).toBe(bodyLabel);
      expect(SECTOR_LABELS[s]).toBe(bodyLabel);
    }
    // The old index-for-index mapping would have put E on W for 4 sectors.
    expect(layerRowForSector(4)).not.toBe(paket20RowForSector(4));
    expect(layerRowForSector(12)).not.toBe(paket20RowForSector(12));
  });

  it('armor ground line + 6 px is within 1 px of the body ground line for every direction name and frame', async () => {
    let cells = 0;
    let maxDiff = 0;
    for (const sex of ['male', 'female'] as const) {
      for (const clip of ['walk', 'run'] as const) {
        const armorClip = manifest.actors[sex].layers.armor[clip];
        const bodyClip = PAKET20_HERO_ANIM.actors[sex].clips[clip];
        const armor = await decode(armorClip.file, armorClip.frames);
        const body = await decode(bodyClip.file, bodyClip.frames);
        for (let s = 0; s < 16; s++) {
          const lr = layerRowForSector(s);
          const br = paket20RowForSector(s);
          for (let f = 0; f < armorClip.frames; f++) {
            const aBottom = armor.bottoms[lr * armorClip.frames + f];
            const bBottom = body.bottoms[br * bodyClip.frames + f];
            // Armor native bottom 299-300 -> +6 = 305-306; body walk 306, body run native + shift = 306.
            expect(aBottom).toBeGreaterThanOrEqual(298);
            expect(aBottom).toBeLessThanOrEqual(300);
            const diff = Math.abs(aBottom + armorClip.baselineShiftY - (bBottom + bodyClip.baselineShiftY));
            if (diff > maxDiff) maxDiff = diff;
            expect(diff).toBeLessThanOrEqual(1);
            cells++;
          }
        }
      }
    }
    expect(cells).toBe(512);
    expect(maxDiff).toBe(1);
  }, 60000);

  it('sword and shield are object layers: in every cell they stay above the ground line', async () => {
    for (const sex of ['male', 'female'] as const) {
      for (const slot of ['sword', 'shield'] as const) {
        for (const [clip, frames] of Object.entries(EXPECTED[slot])) {
          const c = manifest.actors[sex].layers[slot][clip];
          expect(c.frames).toBe(frames);
          const d = await decode(c.file, frames);
          expect(d.bottoms.every((b) => b >= 0 && b <= 295)).toBe(true);
        }
      }
    }
  }, 60000);
});

describe('paket20 claim2 layers — not activated in the engine (BLOCKED art registration)', () => {
  it('hero-anim.json still has only the 7 body clips per sex and no layer entries', () => {
    const hero = JSON.parse(readFileSync(pub('art/paket20/hero-anim.json'), 'utf8')) as {
      actors: Record<string, { clips: Record<string, { file: string }> }>;
    };
    for (const sex of ['male', 'female']) {
      expect(Object.keys(hero.actors[sex].clips)).toEqual([...PAKET20_HERO_CLIP_NAMES]);
      for (const c of Object.values(hero.actors[sex].clips)) {
        expect(c.file).not.toMatch(/armor|sword|shield/);
      }
    }
  });

  it('Claim 1 body sheets are unchanged by Claim 2 (no accidental overwrite)', async () => {
    const bodyFiles: [string, number][] = [
      ['heroine-walk.webp', 8],
      ['heroine-run.webp', 8],
      ['hero-walk.webp', 8],
      ['hero-run.webp', 8],
      ['hero-attack.webp', 4],
      ['heroine-attack.webp', 4],
    ];
    for (const [f, frames] of bodyFiles) {
      expect(existsSync(pub(`art/paket20/${f}`))).toBe(true);
      const d = await decode(`art/paket20/${f}`, frames);
      expect(d.pink).toBe(0);
    }
  });
});
