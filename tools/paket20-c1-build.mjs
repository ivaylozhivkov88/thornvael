#!/usr/bin/env node
// Paket 20 Claim 1 build: key the 14 hero / heroine sheets (tasks 1-3, 43, 44) with the
// paket19 keying pipeline (exact #FF00FF -> alpha, fringe/deep un-premultiply, no repaint),
// measure the native ground line per cell, compress ONLY the final alpha result to WebP
// (lossy colour, lossless alpha, < 3 MiB per sheet) into public/art/paket20/, and write
// public/art/paket20/hero-anim.json (clip manifest + per-clip native baseline / shift).
//
// The art is NOT repainted, rescaled or shifted: the run sheets keep their native bottom
// row (heroine 298, hero 300) and the manifest records the programmatic shift to the shared
// ground line row 306 (walk / idle / 043) that the engine applies while drawing.
//
// Usage: node tools/paket20-c1-build.mjs [--stats <out.json>] [--only <out-name>]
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
const TARGET_BASELINE = 306;
const MAX_BIN = 3 * 1024 * 1024;

/** Direction order of the paket 20 body sheets (counter-clockwise from S). */
export const PAKET20_DIRECTION_ORDER = ['S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW', 'N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE'];

export const SHEETS = [
  { actor: 'female', clip: 'idle', src: 'paket20-044-hero-female-idle.webp', out: 'heroine-idle.webp', frames: 4, ticksPerFrame: 4, loop: true },
  { actor: 'female', clip: 'walk', src: 'paket20-001-female-walk.webp', out: 'heroine-walk.webp', frames: 8, ticksPerFrame: 2, loop: true },
  { actor: 'female', clip: 'run', src: 'paket20-003-female-run.webp', out: 'heroine-run.webp', frames: 8, ticksPerFrame: 1, loop: true },
  { actor: 'female', clip: 'attack', src: 'paket20-043-female-attack.webp', out: 'heroine-attack.webp', frames: 4, ticksPerFrame: 2, loop: false },
  { actor: 'female', clip: 'cast', src: 'paket20-043-female-cast.webp', out: 'heroine-cast.webp', frames: 4, ticksPerFrame: 2, loop: false },
  { actor: 'female', clip: 'hurt', src: 'paket20-043-female-hurt.webp', out: 'heroine-hurt.webp', frames: 2, ticksPerFrame: 2, loop: false },
  { actor: 'female', clip: 'die', src: 'paket20-043-female-die.webp', out: 'heroine-die.webp', frames: 4, ticksPerFrame: 3, loop: false },
  { actor: 'male', clip: 'idle', src: 'paket20-044-hero-male-idle.webp', out: 'hero-idle.webp', frames: 4, ticksPerFrame: 4, loop: true },
  { actor: 'male', clip: 'walk', src: 'paket20-002-male-walk.webp', out: 'hero-walk.webp', frames: 8, ticksPerFrame: 2, loop: true },
  { actor: 'male', clip: 'run', src: 'paket20-003-male-run.webp', out: 'hero-run.webp', frames: 8, ticksPerFrame: 1, loop: true },
  { actor: 'male', clip: 'attack', src: 'paket20-043-male-attack.webp', out: 'hero-attack.webp', frames: 4, ticksPerFrame: 2, loop: false },
  { actor: 'male', clip: 'cast', src: 'paket20-043-male-cast.webp', out: 'hero-cast.webp', frames: 4, ticksPerFrame: 2, loop: false },
  { actor: 'male', clip: 'hurt', src: 'paket20-043-male-hurt.webp', out: 'hero-hurt.webp', frames: 2, ticksPerFrame: 2, loop: false },
  { actor: 'male', clip: 'die', src: 'paket20-043-male-die.webp', out: 'hero-die.webp', frames: 4, ticksPerFrame: 3, loop: false },
];

/** Native ground row (last row with alpha >= 128) per cell + overall min/max/mode. */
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

/** Residual pink + alpha stats on the final decoded sheet. */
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
  const nativeBaseline = native.mode;
  const shift = TARGET_BASELINE - nativeBaseline;
  // Compress only the final alpha result: lossy colour, lossless alpha. Highest quality that
  // still stays under the 3 MiB per-sheet limit.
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
  // Verify after decoding the written file.
  const dec = await sharp(outPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  if (dec.info.width !== width || dec.info.height !== height) throw new Error(`${spec.out}: decoded size mismatch`);
  const alphaLossless = alphaEqual(rgba, dec.data);
  const final = scanFinal(dec.data);
  const decodedBottoms = measureBottoms(dec.data, width, spec.frames);
  const meta = await sharp(outPath).metadata();
  console.log(
    `${spec.out}: ${width}x${height} q${chosen.q} ${(chosen.buf.length / 1048576).toFixed(2)} MiB alphaLossless=${alphaLossless} ` +
      `native=${decodedBottoms.min}-${decodedBottoms.max} (shift ${shift}) pink=${final.pink}/${final.strongPink} maxPink=${final.maxPink}`,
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
  const actors = { male: { actorId: 'hero', label: 'Hero (male)', clips: {} }, female: { actorId: 'heroine', label: 'Heroine (female)', clips: {} } };
  for (const r of results) {
    const s = r.spec;
    actors[s.actor].clips[s.clip] = {
      file: r.file,
      cols: s.frames,
      rows: ROWS,
      frames: s.frames,
      ticksPerFrame: s.ticksPerFrame,
      loop: s.loop,
      nativeBaseline: r.nativeBaseline,
      baselineShiftY: r.shift,
    };
  }
  const clipOrder = ['idle', 'walk', 'run', 'attack', 'cast', 'hurt', 'die'];
  for (const a of Object.values(actors)) {
    a.clips = Object.fromEntries(clipOrder.map((c) => [c, a.clips[c]]));
  }
  return {
    version: 1,
    paket: 20,
    tasks: { female: ['001', '003', '043', '044'], male: ['002', '003', '043', '044'] },
    actors,
    directions: 16,
    directionOrder: PAKET20_DIRECTION_ORDER,
    grid: 'frames across columns, direction down rows (row 0 = S, row 15 = SSE)',
    cell: [CELL, CELL],
    pivot: [160, TARGET_BASELINE],
    baseline: TARGET_BASELINE,
    scale: 0.16,
    baselineNote:
      'Shared ground line is row 306 (walk/idle/043). Run sheets keep their native bottom (heroine 298, hero 300); baselineShiftY = 306 - nativeBaseline is applied while drawing (source px; 8/6 px -> 1.28/0.96 display px at scale 0.16), the art is not repainted.',
    source: 'Ivan paket20 tasks 001-003, 043, 044 (D:/downloads/_paket20-orig); keyed + compressed by tools/paket20-c1-build.mjs',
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
  const list = only ? SHEETS.filter((s) => s.out === only) : SHEETS;
  const results = [];
  for (const spec of list) results.push(await buildSheet(spec));
  if (!only) {
    const manifest = manifestFrom(results);
    writeFileSync(join(OUT, 'hero-anim.json'), `${JSON.stringify(manifest, null, 2)}\n`);
    console.log(`manifest: public/art/paket20/hero-anim.json (${results.length} sheets, ${(results.reduce((a, r) => a + r.bytes, 0) / 1048576).toFixed(2)} MiB total)`);
  }
  if (statsPath) writeFileSync(statsPath, JSON.stringify(results, null, 2));
}

const isMain = process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('tools/paket20-c1-build.mjs');
if (isMain) await main();
