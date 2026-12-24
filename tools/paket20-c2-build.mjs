#!/usr/bin/env node
// Paket 20 Claim 2 build: key the 14 layer sheets (tasks 020-023: armor, sword, shield for
// hero + heroine, walk/run/attack) with the paket19 keying pipeline (exact #FF00FF -> alpha,
// fringe/deep un-premultiply, no repaint / no rescale), compress ONLY the final alpha result
// to WebP (lossy colour, lossless alpha, < 3 MiB per sheet) into public/art/paket20/, measure
// the native ground line per cell, and write public/art/paket20/layers-anim.json.
//
// The layer sheets have their rows in the REVERSED direction order of the paket 20 body
// (S, SSE, SE, ... SSW = DIR16 sector order) and their native baseline is row 300 while the
// body is row 306. Neither the art nor the row order is changed on disk: the manifest records
// the layer direction labels + baselineShiftY (6) and the engine maps sectors to rows by NAME.
//
// Usage: node tools/paket20-c2-build.mjs [--stats <out.json>] [--only <out-name>]
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { keyPixels, readSheet } from './paket19-keying.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = 'D:/downloads/_paket20-orig';
const OUT = join(ROOT, 'public/art/paket20');
const CELL = 320;
const ROWS = 16;
const BODY_BASELINE = 306;
const MAX_BIN = 3 * 1024 * 1024;

/** Direction order of the body sheets (paket 20 body; counter-clockwise from S). */
export const BODY_DIRECTION_ORDER = ['S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW', 'N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE'];
/** Direction order of the layer sheets 020-023 (clockwise from S = DIR16 sector order). */
export const LAYER_DIRECTION_ORDER = ['S', 'SSE', 'SE', 'ESE', 'E', 'ENE', 'NE', 'NNE', 'N', 'NNW', 'NW', 'WNW', 'W', 'WSW', 'SW', 'SSW'];

export const LAYERS = [
  { actor: 'female', slot: 'armor', clip: 'walk', src: 'paket20-020-female-armor-walk.webp', out: 'heroine-armor-walk.webp', task: '020', frames: 8 },
  { actor: 'female', slot: 'armor', clip: 'run', src: 'paket20-020-female-armor-run.webp', out: 'heroine-armor-run.webp', task: '020', frames: 8 },
  { actor: 'male', slot: 'armor', clip: 'walk', src: 'paket20-021-male-armor-walk.webp', out: 'hero-armor-walk.webp', task: '021', frames: 8 },
  { actor: 'male', slot: 'armor', clip: 'run', src: 'paket20-021-male-armor-run.webp', out: 'hero-armor-run.webp', task: '021', frames: 8 },
  { actor: 'female', slot: 'sword', clip: 'walk', src: 'paket20-022-female-sword-walk.webp', out: 'heroine-sword-walk.webp', task: '022', frames: 8 },
  { actor: 'female', slot: 'sword', clip: 'run', src: 'paket20-022-female-sword-run.webp', out: 'heroine-sword-run.webp', task: '022', frames: 8 },
  { actor: 'female', slot: 'sword', clip: 'attack', src: 'paket20-022-female-sword-attack.webp', out: 'heroine-sword-attack.webp', task: '022', frames: 4 },
  { actor: 'male', slot: 'sword', clip: 'walk', src: 'paket20-022-male-sword-walk.webp', out: 'hero-sword-walk.webp', task: '022', frames: 8 },
  { actor: 'male', slot: 'sword', clip: 'run', src: 'paket20-022-male-sword-run.webp', out: 'hero-sword-run.webp', task: '022', frames: 8 },
  { actor: 'male', slot: 'sword', clip: 'attack', src: 'paket20-022-male-sword-attack.webp', out: 'hero-sword-attack.webp', task: '022', frames: 4 },
  { actor: 'female', slot: 'shield', clip: 'walk', src: 'paket20-023-female-shield-walk.webp', out: 'heroine-shield-walk.webp', task: '023', frames: 8 },
  { actor: 'female', slot: 'shield', clip: 'run', src: 'paket20-023-female-shield-run.webp', out: 'heroine-shield-run.webp', task: '023', frames: 8 },
  { actor: 'male', slot: 'shield', clip: 'walk', src: 'paket20-023-male-shield-walk.webp', out: 'hero-shield-walk.webp', task: '023', frames: 8 },
  { actor: 'male', slot: 'shield', clip: 'run', src: 'paket20-023-male-shield-run.webp', out: 'hero-shield-run.webp', task: '023', frames: 8 },
];

function measureBottoms(rgba, width, cols, rows = ROWS) {
  const bottoms = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      let b = -1;
      for (let y = CELL - 1; y >= 0 && b < 0; y--) {
        for (let x = 0; x < CELL; x++) {
          const o = ((r * CELL + y) * width + c * CELL + x) * 4;
          if (rgba[o + 3] >= 128) {
            b = y;
            break;
          }
        }
      }
      bottoms.push(b);
    }
  }
  const valid = bottoms.filter((b) => b >= 0);
  const counts = new Map();
  for (const b of valid) counts.set(b, (counts.get(b) ?? 0) + 1);
  let mode = -1;
  let best = -1;
  for (const [b, n] of counts) if (n > best) { best = n; mode = b; }
  return { bottoms, min: Math.min(...valid), max: Math.max(...valid), mode };
}

function scanFinal(rgba) {
  let pink = 0;
  let strongPink = 0;
  let maxPink = 0;
  let zero = 0;
  for (let i = 0; i < rgba.length; i += 4) {
    if (rgba[i + 3] === 0) {
      zero++;
      continue;
    }
    const m = (Math.min(rgba[i], rgba[i + 2]) - rgba[i + 1]) / 255;
    if (m > 0.35) pink++;
    if (m > 0.55) strongPink++;
    if (m > maxPink) maxPink = m;
  }
  return { pink, strongPink, maxPink: Math.round(maxPink * 1000) / 1000, transparentPct: Math.round((zero / (rgba.length / 4)) * 10000) / 100 };
}

function alphaEqual(a, b) {
  if (a.length !== b.length) return false;
  for (let i = 3; i < a.length; i += 4) if (a[i] !== b[i]) return false;
  return true;
}

async function buildSheet(spec) {
  const srcPath = join(SRC, spec.src);
  const { data, width, height, channels } = await readSheet(srcPath);
  if (width !== spec.frames * CELL || height !== ROWS * CELL) {
    throw new Error(`${spec.src}: size ${width}x${height} != ${spec.frames * CELL}x${ROWS * CELL}`);
  }
  const { data: rgba, stats: keyStats } = keyPixels(data, width, height, channels, { threshold: 0.015, deep: 0.1, depth: 3 });
  const native = measureBottoms(rgba, width, spec.frames);
  // Layers are object layers, not feet-on-ground sheets: the sheet's native ground line is
  // row 300 (task 024: armor bottom y=300 in every cell; sword/shield are placed relative to
  // that same body baseline). We record the measured armor baseline + the manifest constant.
  const nativeBaseline = spec.slot === 'armor' ? native.mode : 300;
  const shift = BODY_BASELINE - nativeBaseline;
  const qualities = [92, 88, 84, 80, 76, 72, 68, 64, 60, 56];
  let chosen = null;
  for (const q of qualities) {
    const buf = await sharp(rgba, { raw: { width, height, channels: 4 } })
      .webp({ quality: q, alphaQuality: 100, effort: 6, preset: 'picture' })
      .toBuffer();
    if (buf.length < MAX_BIN || q === qualities[qualities.length - 1]) {
      chosen = { q, buf };
      break;
    }
  }
  const outPath = join(OUT, spec.out);
  writeFileSync(outPath, chosen.buf);
  const dec = await sharp(outPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  if (dec.info.width !== width || dec.info.height !== height) throw new Error(`${spec.out}: decoded size mismatch`);
  const alphaLossless = alphaEqual(rgba, dec.data);
  const final = scanFinal(dec.data);
  const decodedBottoms = measureBottoms(dec.data, width, spec.frames);
  const meta = await sharp(outPath).metadata();
  console.log(
    `${spec.out}: ${width}x${height} q${chosen.q} ${(chosen.buf.length / 1048576).toFixed(2)} MiB alphaLossless=${alphaLossless} ` +
      `bottom=${decodedBottoms.min}-${decodedBottoms.max} (base ${nativeBaseline}, shift +${shift}) pink=${final.pink}/${final.strongPink} maxPink=${final.maxPink}`,
  );
  return {
    spec,
    file: `art/paket20/${spec.out}`,
    bytes: chosen.buf.length,
    quality: chosen.q,
    width,
    height,
    hasAlpha: Boolean(meta.hasAlpha),
    nativeBaseline,
    nativeMin: decodedBottoms.min,
    nativeMax: decodedBottoms.max,
    shift,
    alphaLossless,
    keyStats,
    final,
  };
}

function manifestFrom(results) {
  const actors = {
    male: { actorId: 'hero', label: 'Hero (male)', layers: {} },
    female: { actorId: 'heroine', label: 'Heroine (female)', layers: {} },
  };
  for (const r of results) {
    const s = r.spec;
    actors[s.actor].layers[s.slot] ??= {};
    actors[s.actor].layers[s.slot][s.clip] = {
      file: r.file,
      task: s.task,
      cols: s.frames,
      rows: ROWS,
      frames: s.frames,
      nativeBaseline: r.nativeBaseline,
      baselineShiftY: r.shift,
      directionOrder: LAYER_DIRECTION_ORDER,
    };
  }
  return {
    version: 1,
    paket: 20,
    claim: 2,
    tasks: { layer: ['020', '021', '022', '023'], contact: ['024'] },
    actors,
    directions: 16,
    layerDirectionOrder: LAYER_DIRECTION_ORDER,
    bodyDirectionOrder: BODY_DIRECTION_ORDER,
    directionMapping: 'by name: layer row = layerDirectionOrder.indexOf(body direction label for the DIR16 sector); do not use the row index of the body sheet',
    grid: 'frames across columns, direction down rows; layer row 0 = S, 1 = SSE ... 15 = SSW (body row 0 = S, 1 = SSW ... 15 = SSE)',
    cell: [CELL, CELL],
    nativeBaseline: 300,
    baseline: BODY_BASELINE,
    baselineShiftY: BODY_BASELINE - 300,
    baselineNote:
      'Layer sheets 020-023 have ground line row 300; the paket 20 body ground line is row 306. Every layer is drawn with the same cell placement as the body clip plus baselineShiftY = 6 source px (0.96 display px at scale 0.16); the art is not repainted or shifted on disk.',
    source: 'Ivan paket20 tasks 020-023 (D:/downloads/_paket20-orig); keyed + compressed by tools/paket20-c2-build.mjs',
  };
}

async function main() {
  const args = process.argv.slice(2);
  let statsPath = null;
  let only = null;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--stats') statsPath = args[++i];
    else if (args[i] === '--only') only = args[++i];
  }
  mkdirSync(OUT, { recursive: true });
  const list = only ? LAYERS.filter((s) => s.out === only) : LAYERS;
  const results = [];
  for (const spec of list) results.push(await buildSheet(spec));
  if (!only) {
    const manifest = manifestFrom(results);
    writeFileSync(join(OUT, 'layers-anim.json'), `${JSON.stringify(manifest, null, 2)}\n`);
    console.log(`manifest: public/art/paket20/layers-anim.json (${results.length} sheets, ${(results.reduce((a, r) => a + r.bytes, 0) / 1048576).toFixed(2)} MiB total)`);
  }
  if (statsPath) writeFileSync(statsPath, JSON.stringify(results, null, 2));
}

const isMain = process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('tools/paket20-c2-build.mjs');
if (isMain) await main();
