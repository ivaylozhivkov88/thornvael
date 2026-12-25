#!/usr/bin/env node
// Paket 20 remaining Claim 5 (tasks 032-035 props/items) + Claim 6 (task 044 merc idle) build.
// - Keys 4 mercenary idle sheets (bram-tolliver, sella-marrow, odo-fenwick, marta-quill) from
//   paket20-044-*-idle.webp via tools/paket19-keying.mjs (#FF00FF -> alpha, lossless alpha,
//   < 3 MiB), writes public/art/paket20/merc-*-idle.webp, and merges clips.idle into
//   public/art/paket20/merc-anim.json.
// - Keys 4 Claim 5 sheets (032 redmarsh-props, 033 ironheart-road-props, 034 ironheart-props,
//   035 act2-items) via tools/paket19-keying.mjs, writes alpha-lossless WebP (< 3 MiB) into
//   public/art/paket20/.
// - Extracts cell 11 (row 2, col 1: dark scale armor with leather trim) from 035 as a 128x128
//   RGBA PNG icon for Redmarsh Scale Hauberk (uniq2-caravan-scale) -> public/itemicons/redmarsh-scale-hauberk.png.
// - paket20-036-act2-terrain.webp is intentionally NOT built/distorted onto src/terrain.ts
//   (45-degree diamond tiles vs 32x32 orthogonal grid).
//
// Usage: node tools/paket20-c5c6-build.mjs
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { keyPixels, readSheet } from './paket19-keying.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = 'D:/downloads/_paket20-orig';
const OUT = join(ROOT, 'public/art/paket20');
const MAX_BIN = 3 * 1024 * 1024;

const MERC_IDLE_SPECS = [
  { actorId: 'bram-tolliver', src: 'paket20-044-bram-tolliver-idle.webp', out: 'merc-bram-tolliver-idle.webp' },
  { actorId: 'sella-marrow', src: 'paket20-044-sella-marrow-idle.webp', out: 'merc-sella-marrow-idle.webp' },
  { actorId: 'odo-fenwick', src: 'paket20-044-odo-fenwick-idle.webp', out: 'merc-odo-fenwick-idle.webp' },
  { actorId: 'marta-quill', src: 'paket20-044-marta-quill-idle.webp', out: 'merc-marta-quill-idle.webp' },
];

const PROP_ITEM_SPECS = [
  { id: '032', src: 'paket20-032-redmarsh-props.webp', out: 'redmarsh-props.webp' },
  { id: '033', src: 'paket20-033-ironheart-road-props.webp', out: 'ironheart-road-props.webp' },
  { id: '034', src: 'paket20-034-ironheart-props.webp', out: 'ironheart-props.webp' },
  { id: '035', src: 'paket20-035-act2-items.webp', out: 'act2-items.webp' },
];

function alphaEqual(a, b) {
  if (a.length !== b.length) return false;
  for (let i = 3; i < a.length; i += 4) if (a[i] !== b[i]) return false;
  return true;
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
  return {
    pink,
    strongPink,
    maxPink: Math.round(maxPink * 1000) / 1000,
    transparentPct: Math.round((zero / (rgba.length / 4)) * 10000) / 100,
  };
}

function measureGrid(rgba, width, cell, cols, rows) {
  const bottoms = [];
  let minMargin = cell;
  let overflow = 0;
  let empty = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      let b = -1;
      let m = cell;
      for (let y = 0; y < cell; y++) {
        for (let x = 0; x < cell; x++) {
          const o = ((r * cell + y) * width + c * cell + x) * 4;
          if (rgba[o + 3] === 0) continue;
          const d = Math.min(x, cell - 1 - x, y, cell - 1 - y);
          if (d < m) m = d;
          b = y;
        }
      }
      if (b < 0) empty++;
      else {
        bottoms.push(b);
        if (m < minMargin) minMargin = m;
        if (m < 8) overflow++;
      }
    }
  }
  const counts = new Map();
  for (const b of bottoms) counts.set(b, (counts.get(b) ?? 0) + 1);
  let mode = -1;
  let best = -1;
  for (const [b, n] of counts) if (n > best) { best = n; mode = b; }
  return {
    min: Math.min(...bottoms),
    max: Math.max(...bottoms),
    mode,
    minMargin,
    overflow,
    empty,
  };
}

async function encodeAndVerify(rgba, width, height, outPath, cell, cols, rows) {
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
  writeFileSync(outPath, chosen.buf);
  const dec = await sharp(outPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  if (dec.info.width !== width || dec.info.height !== height) {
    throw new Error(`${outPath}: decoded size mismatch`);
  }
  const alphaLossless = alphaEqual(rgba, dec.data);
  if (!alphaLossless) throw new Error(`${outPath}: alpha was not lossless`);
  const final = scanFinal(dec.data);
  const grid = measureGrid(dec.data, width, cell, cols, rows);
  if (final.pink > 0 || final.strongPink > 0) {
    throw new Error(`${outPath}: residual pink ${final.pink}/${final.strongPink}`);
  }
  if (grid.empty > 0 || grid.overflow > 0) {
    throw new Error(`${outPath}: empty=${grid.empty} overflow=${grid.overflow}`);
  }
  return { bytes: chosen.buf.length, quality: chosen.q, alphaLossless, final, grid };
}

async function buildMercIdles() {
  const manifestPath = join(OUT, 'merc-anim.json');
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  const tasks = new Set(manifest.tasks ?? []);
  tasks.add('044');

  for (const spec of MERC_IDLE_SPECS) {
    const srcPath = join(SRC, spec.src);
    const { data, width, height, channels } = await readSheet(srcPath);
    if (width !== 1024 || height !== 4096) {
      throw new Error(`${spec.src}: unexpected dimensions ${width}x${height}`);
    }
    const { data: rgba } = keyPixels(data, width, height, channels, { threshold: 0.015, deep: 0.1, depth: 3 });
    const outPath = join(OUT, spec.out);
    const res = await encodeAndVerify(rgba, width, height, outPath, 256, 4, 16);
    const actor = manifest.mercs[spec.actorId];
    const targetBaseline = actor.baseline;
    const nativeBaseline = res.grid.mode;
    actor.clips.idle = {
      file: `art/paket20/${spec.out}`,
      cols: 4,
      rows: 16,
      frames: 4,
      ticksPerFrame: 4,
      loop: true,
      task: '044',
      directionOrder: 'ccw',
      nativeBaseline,
      nativeMin: res.grid.min,
      nativeMax: res.grid.max,
      baselineShiftY: targetBaseline - nativeBaseline,
      pivot: [128, nativeBaseline + 1],
    };
    console.log(
      `${spec.out}: ${width}x${height} q${res.quality} ${(res.bytes / 1048576).toFixed(2)} MiB ` +
        `alphaLossless=${res.alphaLossless} native=${res.grid.min}-${res.grid.max} (mode ${nativeBaseline}) ` +
        `margin=${res.grid.minMargin} pink=${res.final.pink}/${res.final.strongPink} maxPink=${res.final.maxPink}`,
    );
  }

  manifest.tasks = [...tasks].sort();
  manifest.grid = 'frames across columns, direction down rows; both idle and walk rows are ccw (row 0 = S, row 15 = SSE)';
  manifest.baselineNote =
    'Art is never shifted. Idle (044) and walk (018-019) keep their native foot row (nativeBaseline 239); the runtime anchors each clip at nativeBaseline + 1. Other clips (attack/hit/death/special) stay on the paket12 anim.json sheets for the same unit.';
  manifest.source =
    'Ivan paket20 tasks 018-019 (walk) + 044 (idle) for Bram Tolliver, Sella Marrow, Odo Fenwick, Marta Quill; keyed and compressed by tools/paket20-c4-build.mjs + tools/paket20-c5c6-build.mjs';
  writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
}

async function buildPropsAndItems() {
  let itemsRgba = null;
  for (const spec of PROP_ITEM_SPECS) {
    const srcPath = join(SRC, spec.src);
    const { data, width, height, channels } = await readSheet(srcPath);
    if (width !== 2048 || height !== 2048) {
      throw new Error(`${spec.src}: unexpected dimensions ${width}x${height}`);
    }
    const { data: rgba } = keyPixels(data, width, height, channels, { threshold: 0.015, deep: 0.1, depth: 3 });
    if (spec.id === '035') itemsRgba = rgba;
    const outPath = join(OUT, spec.out);
    const res = await encodeAndVerify(rgba, width, height, outPath, 512, 4, 4);
    console.log(
      `${spec.out}: ${width}x${height} q${res.quality} ${(res.bytes / 1048576).toFixed(2)} MiB ` +
        `alphaLossless=${res.alphaLossless} margin=${res.grid.minMargin} pink=${res.final.pink}/${res.final.strongPink} maxPink=${res.final.maxPink}`,
    );
  }

  // Extract cell 11 (row=2, col=1 in 0-indexed 4x4 grid of 512x512 cells): dark overlapping scale armor
  // with brown leather trim -> Redmarsh Scale Hauberk (uniq2-caravan-scale).
  const cell = 512;
  const col = 1;
  const row = 2;
  const crop = Buffer.alloc(cell * cell * 4);
  for (let y = 0; y < cell; y++) {
    const srcOff = ((row * cell + y) * 2048 + col * cell) * 4;
    itemsRgba.copy(crop, y * cell * 4, srcOff, srcOff + cell * 4);
  }
  const trimmed = await sharp(crop, { raw: { width: cell, height: cell, channels: 4 } })
    .trim({ threshold: 10 })
    .toBuffer({ resolveWithObject: true });
  const inner = 112; // 128 - 2*8 px transparent margin
  const resized = await sharp(trimmed.data, { raw: { width: trimmed.info.width, height: trimmed.info.height, channels: 4 } })
    .resize(inner, inner, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .extend({ top: 8, bottom: 8, left: 8, right: 8, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png({ compressionLevel: 9, adaptiveFiltering: true })
    .toBuffer();
  const iconPath = join(ROOT, 'public/itemicons/redmarsh-scale-hauberk.png');
  writeFileSync(iconPath, resized);
  const iconCheck = await sharp(iconPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const iconPink = scanFinal(iconCheck.data);
  console.log(
    `redmarsh-scale-hauberk.png: ${iconCheck.info.width}x${iconCheck.info.height} ${resized.length} B ` +
      `pink=${iconPink.pink}/${iconPink.strongPink} maxPink=${iconPink.maxPink}`,
  );
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  await buildMercIdles();
  await buildPropsAndItems();
}

const isMain = process.argv[1]?.replace(/\\/g, '/').endsWith('tools/paket20-c5c6-build.mjs');
if (isMain) await main();
