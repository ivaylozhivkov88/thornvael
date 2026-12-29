#!/usr/bin/env node
// Lyra 4+4 split walk-strip keyer, torso-pivoted cell assembler & row splicer.
// Wraps tools/paket19-keying.mjs with a JPEG near-magenta pre-pass and residual-pink guard
// so generated 16:9 4-frame strips on #FF00FF produce clean 320x320 RGBA cells at baseline 306.
//
// Usage:
//   node tools/lyra-strip-key.mjs assemble-row \
//     --stripA <stripA.jpg|png> --stripB <stripB.jpg|png> --ref <col0.png> \
//     --outRow <row_2560x320.png> --outPreview <preview_dark.png>
//
//   node tools/lyra-strip-key.mjs assemble-row-2x4 \
//     --grid <2x4.jpg|png> --ref <col0.png> \
//     --outRow <row_2560x320.png> --outPreview <preview_dark.png>
//
//   node tools/lyra-strip-key.mjs splice \
//     --sheet <public/art/paket20/heroine-walk.webp> --row <0..15> --rowPng <row_2560x320.png> [--cols 8]
//
//   node tools/lyra-strip-key.mjs normalize-cell \
//     --in <single.jpg|png> --ref <col0.png> --outCell <320x320_rgba.png> --outRef <320x320_magenta.png>
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import sharp from 'sharp';
import { keyPixels } from './paket19-keying.mjs';

const CELL = 320;
const COLS = 8;
const ROWS = 16;
const TARGET_BASELINE = 306;
const MAX_BIN = 3 * 1024 * 1024;

function parseArgs(argv) {
  const cmd = argv[0];
  const opts = {};
  for (let i = 1; i < argv.length; i++) {
    const k = argv[i];
    if (k.startsWith('--')) {
      opts[k.slice(2)] = argv[i + 1];
      i++;
    }
  }
  return { cmd, opts };
}

function isNearMagentaBorder(r, g, b) {
  return r >= 210 && b >= 210 && g <= 55 && Math.min(r, b) - g >= 155;
}

function isNearMagentaGap(r, g, b) {
  return r >= 220 && b >= 220 && g <= 45 && Math.min(r, b) - g >= 170;
}

/** Snap JPEG near-magenta background (border flood-fill + enclosed gaps) to exact #FF00FF. */
function snapNearMagentaToExact(rgb, width, height) {
  const n = width * height;
  const out = Buffer.from(rgb);
  const visited = new Uint8Array(n);
  const queue = new Int32Array(n);
  let head = 0;
  let tail = 0;

  const tryPush = (idx) => {
    if (visited[idx]) return;
    const o = idx * 3;
    if (isNearMagentaBorder(out[o], out[o + 1], out[o + 2])) {
      visited[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < width; x++) {
    tryPush(x);
    tryPush((height - 1) * width + x);
  }
  for (let y = 1; y < height - 1; y++) {
    tryPush(y * width);
    tryPush(y * width + (width - 1));
  }

  let borderSnapped = 0;
  while (head < tail) {
    const idx = queue[head++];
    const o = idx * 3;
    out[o] = 255;
    out[o + 1] = 0;
    out[o + 2] = 255;
    borderSnapped++;
    const x = idx % width;
    const y = (idx / width) | 0;
    if (x > 0) tryPush(idx - 1);
    if (x + 1 < width) tryPush(idx + 1);
    if (y > 0) tryPush(idx - width);
    if (y + 1 < height) tryPush(idx + width);
  }

  let gapSnapped = 0;
  for (let i = 0; i < n; i++) {
    if (visited[i]) continue;
    const o = i * 3;
    if (isNearMagentaGap(out[o], out[o + 1], out[o + 2])) {
      out[o] = 255;
      out[o + 1] = 0;
      out[o + 2] = 255;
      gapSnapped++;
    }
  }
  return { data: out, borderSnapped, gapSnapped };
}

/** Eliminate any remaining magenta fringe on semi-transparent / boundary pixels. */
function guardResidualPink(rgba, width, height) {
  const n = width * height;
  const nearEdge = new Uint8Array(n);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      if (rgba[i * 4 + 3] >= 200) continue;
      for (let dy = -2; dy <= 2; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= height) continue;
        for (let dx = -2; dx <= 2; dx++) {
          const nx = x + dx;
          if (nx < 0 || nx >= width) continue;
          nearEdge[ny * width + nx] = 1;
        }
      }
    }
  }

  let decontaminated = 0;
  let cleared = 0;
  for (let i = 0; i < n; i++) {
    const o = i * 4;
    const a = rgba[o + 3];
    if (a === 0) continue;
    const r = rgba[o];
    const g = rgba[o + 1];
    const b = rgba[o + 2];
    const m = (Math.min(r, b) - g) / 255;
    if (m <= 0.16) continue;
    if (nearEdge[i] && m >= 0.45 && a < 220) {
      rgba[o] = 0;
      rgba[o + 1] = 0;
      rgba[o + 2] = 0;
      rgba[o + 3] = 0;
      cleared++;
    } else if (nearEdge[i] || m > 0.22) {
      // Gently neutralize magenta spill on edge pixels while keeping natural skin luminance.
      const cap = g + 36;
      if (r > cap && b > cap) {
        const spill = Math.min(r, b) - g;
        rgba[o] = Math.max(0, Math.min(255, Math.round(r - spill * 0.55)));
        rgba[o + 2] = Math.max(0, Math.min(255, Math.round(b - spill * 0.85)));
        rgba[o + 1] = Math.max(0, Math.min(255, Math.round(g + spill * 0.15)));
        if (m > 0.35 && a < 180) {
          rgba[o + 3] = Math.round(a * (1 - Math.min(1, (m - 0.15) * 1.4)));
        }
        decontaminated++;
      }
    }
  }
  return { decontaminated, cleared };
}

function scanPinkAndAlpha(rgba) {
  let pink = 0;
  let strongPink = 0;
  let maxPink = 0;
  let zero = 0;
  const n = rgba.length / 4;
  for (let i = 0; i < n; i++) {
    const o = i * 4;
    if (rgba[o + 3] === 0) {
      zero++;
      continue;
    }
    const m = (Math.min(rgba[o], rgba[o + 2]) - rgba[o + 1]) / 255;
    if (m > 0.35) pink++;
    if (m > 0.55) strongPink++;
    if (m > maxPink) maxPink = m;
  }
  return {
    pink,
    strongPink,
    maxPink: Math.round(maxPink * 1000) / 1000,
    transparentPct: Math.round((zero / n) * 10000) / 100,
  };
}

function findSpans(rgba, width, height, expected = 4) {
  const colCounts = new Int32Array(width);
  for (let x = 0; x < width; x++) {
    let c = 0;
    for (let y = 0; y < height; y++) {
      if (rgba[(y * width + x) * 4 + 3] >= 128) c++;
    }
    colCounts[x] = c;
  }
  const raw = [];
  let inSpan = false;
  let start = 0;
  for (let x = 0; x < width; x++) {
    if (colCounts[x] >= 3 && !inSpan) {
      inSpan = true;
      start = x;
    } else if (colCounts[x] < 3 && inSpan) {
      inSpan = false;
      if (x - start >= 20) raw.push([start, x - 1]);
    }
  }
  if (inSpan && width - start >= 20) raw.push([start, width - 1]);

  // Merge tiny horizontal gaps (e.g., separated fingers or braid tip) if more than expected.
  while (raw.length > expected) {
    let bestIdx = 0;
    let bestGap = Infinity;
    for (let i = 0; i < raw.length - 1; i++) {
      const gap = raw[i + 1][0] - raw[i][1];
      if (gap < bestGap) {
        bestGap = gap;
        bestIdx = i;
      }
    }
    raw.splice(bestIdx, 2, [raw[bestIdx][0], raw[bestIdx + 1][1]]);
  }
  if (raw.length !== expected) {
    throw new Error(`Expected ${expected} horizontal character spans, found ${raw.length}: ${JSON.stringify(raw)}`);
  }
  return raw;
}

function findRowBands(rgba, width, height, expectedRows = 2) {
  const rowCounts = new Int32Array(height);
  for (let y = 0; y < height; y++) {
    let c = 0;
    for (let x = 0; x < width; x++) {
      if (rgba[(y * width + x) * 4 + 3] >= 128) c++;
    }
    rowCounts[y] = c;
  }
  const raw = [];
  let inBand = false;
  let start = 0;
  for (let y = 0; y < height; y++) {
    if (rowCounts[y] >= 3 && !inBand) {
      inBand = true;
      start = y;
    } else if (rowCounts[y] < 3 && inBand) {
      inBand = false;
      if (y - start >= 20) raw.push([start, y - 1]);
    }
  }
  if (inBand && height - start >= 20) raw.push([start, height - 1]);

  while (raw.length > expectedRows) {
    let bestIdx = 0;
    let bestGap = Infinity;
    for (let i = 0; i < raw.length - 1; i++) {
      const gap = raw[i + 1][0] - raw[i][1];
      if (gap < bestGap) {
        bestGap = gap;
        bestIdx = i;
      }
    }
    raw.splice(bestIdx, 2, [raw[bestIdx][0], raw[bestIdx + 1][1]]);
  }
  if (raw.length !== expectedRows) {
    throw new Error(`Expected ${expectedRows} horizontal row bands, found ${raw.length}: ${JSON.stringify(raw)}`);
  }
  return raw;
}

function measureFigureBox(rgba, width, height) {
  let minX = width;
  let maxX = -1;
  let minY = height;
  let maxY = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (rgba[(y * width + x) * 4 + 3] >= 128) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) throw new Error('Empty figure crop');
  return { minX, maxX, minY, maxY, w: maxX - minX, h: maxY - minY };
}

function measureTorsoX(rgba, width, height, box) {
  const y0 = Math.floor(box.minY + box.h * 0.12);
  const y1 = Math.ceil(box.minY + box.h * 0.48);
  let sumX = 0;
  let count = 0;
  for (let y = y0; y <= y1; y++) {
    for (let x = 0; x < width; x++) {
      if (rgba[(y * width + x) * 4 + 3] >= 128) {
        sumX += x;
        count++;
      }
    }
  }
  return count > 0 ? sumX / count : (box.minX + box.maxX) / 2;
}

async function decodeAndKeyStrip(stripPath, label) {
  const { data: rgb, info } = await sharp(stripPath)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const snapped = snapNearMagentaToExact(rgb, width, height);
  const { data: rgba } = keyPixels(snapped.data, width, height, 3, { threshold: 0.015, deep: 0.1, depth: 4 });
  const guard = guardResidualPink(rgba, width, height);
  const spans = findSpans(rgba, width, height, 4);
  const figures = [];
  for (let i = 0; i < spans.length; i++) {
    const [sx, ex] = spans[i];
    const padX = 6;
    const x0 = Math.max(0, sx - padX);
    const x1 = Math.min(width - 1, ex + padX);
    const cropW = x1 - x0 + 1;
    const cropBuf = Buffer.alloc(cropW * height * 4);
    for (let y = 0; y < height; y++) {
      rgba.copy(cropBuf, y * cropW * 4, (y * width + x0) * 4, (y * width + x0 + cropW) * 4);
    }
    const box = measureFigureBox(cropBuf, cropW, height);
    const tightW = box.w + 1;
    const tightH = box.h + 1;
    const tightBuf = Buffer.alloc(tightW * tightH * 4);
    for (let y = 0; y < tightH; y++) {
      cropBuf.copy(tightBuf, y * tightW * 4, ((box.minY + y) * cropW + box.minX) * 4, ((box.minY + y) * cropW + box.minX + tightW) * 4);
    }
    figures.push({ buf: tightBuf, w: tightW, h: tightH });
  }
  console.log(`[${label}] ${width}x${height} snapped(border=${snapped.borderSnapped},gap=${snapped.gapSnapped}) guard(decontam=${guard.decontaminated},cleared=${guard.cleared}) spans=${JSON.stringify(spans)}`);
  return figures;
}

async function decodeAndKeyGrid2x4(gridPath, label) {
  const { data: rgb, info } = await sharp(gridPath)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const snapped = snapNearMagentaToExact(rgb, width, height);
  const { data: rgba } = keyPixels(snapped.data, width, height, 3, { threshold: 0.015, deep: 0.1, depth: 4 });
  const guard = guardResidualPink(rgba, width, height);
  const bands = findRowBands(rgba, width, height, 2);
  const rows = [];
  for (let r = 0; r < bands.length; r++) {
    const [sy, ey] = bands[r];
    const padY = 4;
    const y0 = Math.max(0, sy - padY);
    const y1 = Math.min(height - 1, ey + padY);
    const bandH = y1 - y0 + 1;
    const bandBuf = Buffer.alloc(width * bandH * 4);
    rgba.copy(bandBuf, 0, y0 * width * 4, (y0 + bandH) * width * 4);
    const spans = findSpans(bandBuf, width, bandH, 4);
    const figures = [];
    for (let i = 0; i < spans.length; i++) {
      const [sx, ex] = spans[i];
      const padX = 6;
      const x0 = Math.max(0, sx - padX);
      const x1 = Math.min(width - 1, ex + padX);
      const cropW = x1 - x0 + 1;
      const cropBuf = Buffer.alloc(cropW * bandH * 4);
      for (let y = 0; y < bandH; y++) {
        bandBuf.copy(cropBuf, y * cropW * 4, (y * width + x0) * 4, (y * width + x0 + cropW) * 4);
      }
      const box = measureFigureBox(cropBuf, cropW, bandH);
      const tightW = box.w + 1;
      const tightH = box.h + 1;
      const tightBuf = Buffer.alloc(tightW * tightH * 4);
      for (let y = 0; y < tightH; y++) {
        cropBuf.copy(tightBuf, y * tightW * 4, ((box.minY + y) * cropW + box.minX) * 4, ((box.minY + y) * cropW + box.minX + tightW) * 4);
      }
      figures.push({ buf: tightBuf, w: tightW, h: tightH });
    }
    rows.push({ figs: figures, band: [sy, ey], spans });
  }
  console.log(
    `[${label}] ${width}x${height} snapped(border=${snapped.borderSnapped},gap=${snapped.gapSnapped}) guard(decontam=${guard.decontaminated},cleared=${guard.cleared}) bands=${JSON.stringify(bands)} spansTop=${JSON.stringify(rows[0].spans)} spansBot=${JSON.stringify(rows[1].spans)}`,
  );
  return { top: rows[0].figs, bot: rows[1].figs };
}

function median(values) {
  const s = [...values].sort((a, b) => a - b);
  const mid = s.length >> 1;
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

async function cmdAssembleRow(opts) {
  const { stripA, stripB, ref, outRow, outPreview } = opts;
  if (!stripA || !stripB || !ref || !outRow || !outPreview) {
    throw new Error('assemble-row requires --stripA --stripB --ref --outRow --outPreview');
  }
  const refRaw = await sharp(ref).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const rw0 = refRaw.info.width;
  const rh0 = refRaw.info.height;
  let refData = refRaw.data;
  // If --ref is an RGB image with opaque magenta background, treat near-magenta as transparent.
  let hasTrans = false;
  for (let i = 3; i < refData.length; i += 4) {
    if (refData[i] < 128) {
      hasTrans = true;
      break;
    }
  }
  if (!hasTrans) {
    refData = Buffer.from(refRaw.data);
    for (let i = 0; i < refData.length; i += 4) {
      if (isNearMagentaBorder(refData[i], refData[i + 1], refData[i + 2])) refData[i + 3] = 0;
    }
  }
  const refBox = measureFigureBox(refData, rw0, rh0);
  const refH = refBox.h + 1;

  const figsA = await decodeAndKeyStrip(stripA, 'stripA');
  const figsB = await decodeAndKeyStrip(stripB, 'stripB');
  const all = [...figsA, ...figsB];
  const scaleFor = (figs) => {
    const medH = median(figs.map((f) => f.h));
    const maxH = Math.max(...figs.map((f) => f.h));
    const maxW = Math.max(...figs.map((f) => f.w));
    return Math.min(refH / medH, TARGET_BASELINE / maxH, (CELL - 4) / maxW);
  };
  const scaleA = scaleFor(figsA);
  const scaleB = scaleFor(figsB);
  console.log(`Scaling: refH=${refH}, scaleA=${scaleA.toFixed(4)}, scaleB=${scaleB.toFixed(4)}`);

  const rowW = COLS * CELL;
  const rowBuf = Buffer.alloc(rowW * CELL * 4);
  const cells = [];

  for (let i = 0; i < COLS; i++) {
    const f = all[i];
    const scale = i < figsA.length ? scaleA : scaleB;
    const rw = Math.max(1, Math.round(f.w * scale));
    const rh = Math.max(1, Math.round(f.h * scale));
    const resized = await sharp(f.buf, { raw: { width: f.w, height: f.h, channels: 4 } })
      .resize(rw, rh, { kernel: 'lanczos3' })
      .raw()
      .toBuffer();
    const box = measureFigureBox(resized, rw, rh);
    const torsoX = measureTorsoX(resized, rw, rh, box);
    let placeX = Math.round(CELL / 2 - torsoX);
    if (placeX + box.minX < 1) placeX = 1 - box.minX;
    if (placeX + box.maxX > CELL - 2) placeX = CELL - 2 - box.maxX;
    const placeY = TARGET_BASELINE - box.maxY;

    const cellBuf = Buffer.alloc(CELL * CELL * 4);
    for (let y = 0; y < rh; y++) {
      const dy = placeY + y;
      if (dy < 0 || dy >= CELL) continue;
      for (let x = 0; x < rw; x++) {
        const dx = placeX + x;
        if (dx < 0 || dx >= CELL) continue;
        const so = (y * rw + x) * 4;
        const doff = (dy * CELL + dx) * 4;
        cellBuf[doff] = resized[so];
        cellBuf[doff + 1] = resized[so + 1];
        cellBuf[doff + 2] = resized[so + 2];
        cellBuf[doff + 3] = resized[so + 3];
      }
    }
    const cBox = measureFigureBox(cellBuf, CELL, CELL);
    // Guarantee clean opaque baseline row === 306 and zero residual pink
    guardResidualPink(cellBuf, CELL, CELL);
    cells.push(cellBuf);

    for (let y = 0; y < CELL; y++) {
      cellBuf.copy(rowBuf, (y * rowW + i * CELL) * 4, y * CELL * 4, (y + 1) * CELL * 4);
    }
    console.log(`  F${i}: w=${cBox.w} h=${cBox.h} by=${cBox.maxY} torsoX=${torsoX.toFixed(1)} place=(${placeX},${placeY})`);
  }

  const diffs = [];
  for (let i = 0; i < COLS; i++) {
    const a = cells[i];
    const b = cells[(i + 1) % COLS];
    let sum = 0;
    for (let p = 0; p < a.length; p++) sum += Math.abs(a[p] - b[p]);
    diffs.push((sum / a.length).toFixed(1));
  }
  const scan = scanPinkAndAlpha(rowBuf);
  console.log(`Row stats: diffs(F0>1..F7>0)=[${diffs.join(', ')}] pink=${scan.pink} strongPink=${scan.strongPink} maxPink=${scan.maxPink} transparent=${scan.transparentPct}%`);

  await sharp(rowBuf, { raw: { width: rowW, height: CELL, channels: 4 } }).png().toFile(outRow);
  await sharp({
    create: { width: rowW, height: CELL, channels: 4, background: { r: 40, g: 40, b: 40, alpha: 1 } },
  })
    .composite([{ input: await sharp(outRow).toBuffer(), left: 0, top: 0 }])
    .png()
    .toFile(outPreview);
  console.log(`Saved ${outRow} and ${outPreview}`);
}

async function cmdAssembleRow2x4(opts) {
  const { grid, ref, outRow, outPreview } = opts;
  if (!grid || !ref || !outRow || !outPreview) {
    throw new Error('assemble-row-2x4 requires --grid --ref --outRow --outPreview');
  }
  const refRaw = await sharp(ref).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const rw0 = refRaw.info.width;
  const rh0 = refRaw.info.height;
  let refData = refRaw.data;
  let hasTrans = false;
  for (let i = 3; i < refData.length; i += 4) {
    if (refData[i] < 128) {
      hasTrans = true;
      break;
    }
  }
  if (!hasTrans) {
    refData = Buffer.from(refRaw.data);
    for (let i = 0; i < refData.length; i += 4) {
      if (isNearMagentaBorder(refData[i], refData[i + 1], refData[i + 2])) refData[i + 3] = 0;
    }
  }
  const refBox = measureFigureBox(refData, rw0, rh0);
  const refH = refBox.h + 1;

  const { top, bot } = await decodeAndKeyGrid2x4(grid, 'grid2x4');
  const all = [...top, ...bot];
  const scaleFor = (figs) => {
    const medH = median(figs.map((f) => f.h));
    const maxH = Math.max(...figs.map((f) => f.h));
    const maxW = Math.max(...figs.map((f) => f.w));
    return Math.min(refH / medH, TARGET_BASELINE / maxH, (CELL - 4) / maxW);
  };
  const scaleTop = scaleFor(top);
  const scaleBot = scaleFor(bot);
  console.log(`Scaling: refH=${refH}, scaleTop=${scaleTop.toFixed(4)}, scaleBot=${scaleBot.toFixed(4)}`);

  const rowW = COLS * CELL;
  const rowBuf = Buffer.alloc(rowW * CELL * 4);
  const cells = [];

  for (let i = 0; i < COLS; i++) {
    const f = all[i];
    const scale = i < top.length ? scaleTop : scaleBot;
    const rw = Math.max(1, Math.round(f.w * scale));
    const rh = Math.max(1, Math.round(f.h * scale));
    const resized = await sharp(f.buf, { raw: { width: f.w, height: f.h, channels: 4 } })
      .resize(rw, rh, { kernel: 'lanczos3' })
      .raw()
      .toBuffer();
    const box = measureFigureBox(resized, rw, rh);
    const torsoX = measureTorsoX(resized, rw, rh, box);
    let placeX = Math.round(CELL / 2 - torsoX);
    if (placeX + box.minX < 1) placeX = 1 - box.minX;
    if (placeX + box.maxX > CELL - 2) placeX = CELL - 2 - box.maxX;
    const placeY = TARGET_BASELINE - box.maxY;

    const cellBuf = Buffer.alloc(CELL * CELL * 4);
    for (let y = 0; y < rh; y++) {
      const dy = placeY + y;
      if (dy < 0 || dy >= CELL) continue;
      for (let x = 0; x < rw; x++) {
        const dx = placeX + x;
        if (dx < 0 || dx >= CELL) continue;
        const so = (y * rw + x) * 4;
        const doff = (dy * CELL + dx) * 4;
        cellBuf[doff] = resized[so];
        cellBuf[doff + 1] = resized[so + 1];
        cellBuf[doff + 2] = resized[so + 2];
        cellBuf[doff + 3] = resized[so + 3];
      }
    }
    const cBox = measureFigureBox(cellBuf, CELL, CELL);
    guardResidualPink(cellBuf, CELL, CELL);
    cells.push(cellBuf);

    for (let y = 0; y < CELL; y++) {
      cellBuf.copy(rowBuf, (y * rowW + i * CELL) * 4, y * CELL * 4, (y + 1) * CELL * 4);
    }
    console.log(`  F${i}: w=${cBox.w} h=${cBox.h} by=${cBox.maxY} torsoX=${torsoX.toFixed(1)} place=(${placeX},${placeY})`);
  }

  const diffs = [];
  for (let i = 0; i < COLS; i++) {
    const a = cells[i];
    const b = cells[(i + 1) % COLS];
    let sum = 0;
    for (let p = 0; p < a.length; p++) sum += Math.abs(a[p] - b[p]);
    diffs.push((sum / a.length).toFixed(1));
  }
  const scan = scanPinkAndAlpha(rowBuf);
  console.log(`Row stats: diffs(F0>1..F7>0)=[${diffs.join(', ')}] pink=${scan.pink} strongPink=${scan.strongPink} maxPink=${scan.maxPink} transparent=${scan.transparentPct}%`);

  mkdirSync(dirname(outRow), { recursive: true });
  mkdirSync(dirname(outPreview), { recursive: true });
  await sharp(rowBuf, { raw: { width: rowW, height: CELL, channels: 4 } }).png().toFile(outRow);
  await sharp({
    create: { width: rowW, height: CELL, channels: 4, background: { r: 40, g: 40, b: 40, alpha: 1 } },
  })
    .composite([{ input: await sharp(outRow).toBuffer(), left: 0, top: 0 }])
    .png()
    .toFile(outPreview);
  console.log(`Saved ${outRow} and ${outPreview}`);
  if (scan.pink > 0 || scan.maxPink >= 0.25) {
    process.exitCode = 1;
  }
}

async function cmdSplice(opts) {
  const { sheet, row, rowPng } = opts;
  const rowIdx = Number(row);
  const cols = opts.cols ? Number(opts.cols) : COLS;
  if (!sheet || !Number.isInteger(rowIdx) || rowIdx < 0 || rowIdx >= ROWS || !Number.isInteger(cols) || cols < 1 || !rowPng) {
    throw new Error('splice requires --sheet --row <0..15> --rowPng <Wx320.png> [--cols 8]');
  }
  const baseRaw = await sharp(readFileSync(sheet)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const rowRaw = await sharp(readFileSync(rowPng)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = cols * CELL;
  const H = ROWS * CELL;
  if (baseRaw.info.width !== W || baseRaw.info.height !== H) {
    throw new Error(`Sheet size ${baseRaw.info.width}x${baseRaw.info.height} != ${W}x${H}`);
  }
  if (rowRaw.info.width !== W || rowRaw.info.height !== CELL) {
    throw new Error(`Row PNG size ${rowRaw.info.width}x${rowRaw.info.height} != ${W}x${CELL}`);
  }
  const out = Buffer.from(baseRaw.data);
  rowRaw.data.copy(out, rowIdx * CELL * W * 4);

  const qualities = [92, 88, 84, 80, 76, 72, 68];
  let chosen = null;
  for (const q of qualities) {
    const buf = await sharp(out, { raw: { width: W, height: H, channels: 4 } })
      .webp({ quality: q, alphaQuality: 100, effort: 6, preset: 'picture' })
      .toBuffer();
    if (buf.length < MAX_BIN || q === qualities[qualities.length - 1]) {
      chosen = { q, buf };
      break;
    }
  }
  writeFileSync(sheet, chosen.buf);
  const check = await sharp(chosen.buf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const scan = scanPinkAndAlpha(check.data);
  let badBottoms = 0;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < cols; c++) {
      let b = -1;
      for (let y = CELL - 1; y >= 0 && b < 0; y--) {
        for (let x = 0; x < CELL; x++) {
          if (check.data[((r * CELL + y) * W + c * CELL + x) * 4 + 3] >= 128) {
            b = y;
            break;
          }
        }
      }
      if (b !== TARGET_BASELINE) {
        console.error(`BAD BOTTOM row=${r} col=${c}: ${b}`);
        badBottoms++;
      }
    }
  }
  console.log(`Spliced row ${rowIdx} into ${sheet}: q=${chosen.q} size=${chosen.buf.length} pink=${scan.pink} strongPink=${scan.strongPink} maxPink=${scan.maxPink} badBottoms=${badBottoms}`);
  if (chosen.buf.length >= MAX_BIN || scan.pink > 0 || scan.maxPink >= 0.25 || badBottoms > 0) {
    process.exitCode = 1;
  }
}

async function cmdNormalizeCell(opts) {
  const { in: inPath, ref, outCell, outRef } = opts;
  if (!inPath || !ref || !outCell || !outRef) {
    throw new Error('normalize-cell requires --in --ref --outCell --outRef');
  }
  const refRaw = await sharp(ref).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const refData = Buffer.from(refRaw.data);
  let hasTrans = false;
  for (let i = 3; i < refData.length; i += 4) {
    if (refData[i] < 128) {
      hasTrans = true;
      break;
    }
  }
  if (!hasTrans) {
    for (let i = 0; i < refData.length; i += 4) {
      if (isNearMagentaBorder(refData[i], refData[i + 1], refData[i + 2])) refData[i + 3] = 0;
    }
  }
  const refBox = measureFigureBox(refData, refRaw.info.width, refRaw.info.height);
  const refH = refBox.h + 1;

  const { data: rgb, info } = await sharp(inPath).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const snapped = snapNearMagentaToExact(rgb, info.width, info.height);
  const { data: rgba } = keyPixels(snapped.data, info.width, info.height, 3, { threshold: 0.015, deep: 0.1, depth: 4 });
  const guard = guardResidualPink(rgba, info.width, info.height);
  const box0 = measureFigureBox(rgba, info.width, info.height);
  const tightW = box0.w + 1;
  const tightH = box0.h + 1;
  const tightBuf = Buffer.alloc(tightW * tightH * 4);
  for (let y = 0; y < tightH; y++) {
    rgba.copy(tightBuf, y * tightW * 4, ((box0.minY + y) * info.width + box0.minX) * 4, ((box0.minY + y) * info.width + box0.minX + tightW) * 4);
  }
  const scale = Math.min(refH / tightH, TARGET_BASELINE / tightH, (CELL - 4) / tightW);
  const rw = Math.max(1, Math.round(tightW * scale));
  const rh = Math.max(1, Math.round(tightH * scale));
  const resized = await sharp(tightBuf, { raw: { width: tightW, height: tightH, channels: 4 } })
    .resize(rw, rh, { kernel: 'lanczos3' })
    .raw()
    .toBuffer();
  const box = measureFigureBox(resized, rw, rh);
  const torsoX = measureTorsoX(resized, rw, rh, box);
  let placeX = Math.round(CELL / 2 - torsoX);
  if (placeX + box.minX < 1) placeX = 1 - box.minX;
  if (placeX + box.maxX > CELL - 2) placeX = CELL - 2 - box.maxX;
  const placeY = TARGET_BASELINE - box.maxY;

  const cellBuf = Buffer.alloc(CELL * CELL * 4);
  for (let y = 0; y < rh; y++) {
    const dy = placeY + y;
    if (dy < 0 || dy >= CELL) continue;
    for (let x = 0; x < rw; x++) {
      const dx = placeX + x;
      if (dx < 0 || dx >= CELL) continue;
      const so = (y * rw + x) * 4;
      const doff = (dy * CELL + dx) * 4;
      cellBuf[doff] = resized[so];
      cellBuf[doff + 1] = resized[so + 1];
      cellBuf[doff + 2] = resized[so + 2];
      cellBuf[doff + 3] = resized[so + 3];
    }
  }
  guardResidualPink(cellBuf, CELL, CELL);
  const cBox = measureFigureBox(cellBuf, CELL, CELL);
  const scan = scanPinkAndAlpha(cellBuf);

  mkdirSync(dirname(outCell), { recursive: true });
  mkdirSync(dirname(outRef), { recursive: true });
  await sharp(cellBuf, { raw: { width: CELL, height: CELL, channels: 4 } }).png().toFile(outCell);

  const refOut = Buffer.alloc(CELL * CELL * 3);
  for (let p = 0; p < CELL * CELL; p++) {
    const a = cellBuf[p * 4 + 3] / 255;
    refOut[p * 3] = Math.round(cellBuf[p * 4] * a + 255 * (1 - a));
    refOut[p * 3 + 1] = Math.round(cellBuf[p * 4 + 1] * a);
    refOut[p * 3 + 2] = Math.round(cellBuf[p * 4 + 2] * a + 255 * (1 - a));
  }
  await sharp(refOut, { raw: { width: CELL, height: CELL, channels: 3 } }).png().toFile(outRef);
  console.log(`Normalized cell: refH=${refH} w=${cBox.w} h=${cBox.h} by=${cBox.maxY} torsoX=${torsoX.toFixed(1)} snapped(border=${snapped.borderSnapped},gap=${snapped.gapSnapped}) guard(decontam=${guard.decontaminated},cleared=${guard.cleared}) pink=${scan.pink} maxPink=${scan.maxPink}`);
  if (scan.pink > 0 || scan.maxPink >= 0.25 || cBox.maxY !== TARGET_BASELINE) {
    process.exitCode = 1;
  }
}

async function cmdBuildTurnaround(opts) {
  const { s0, s1, s2, s3, outSheet, outPreview, refDir } = opts;
  const strips = [s0, s1, s2, s3];
  if (strips.some((s) => !s) || !outSheet || !outPreview || !refDir) {
    throw new Error('build-turnaround requires --s0 --s1 --s2 --s3 --outSheet --outPreview --refDir');
  }
  const DIRS = ['S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW', 'N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE'];
  const TARGET_H = Number(opts.targetH ?? 286);
  const all = [];
  for (let i = 0; i < 4; i++) {
    const figs = await decodeAndKeyStrip(strips[i], `turn-s${i}`);
    all.push(...figs);
  }
  const medH = median(all.map((f) => f.h));
  const maxH = Math.max(...all.map((f) => f.h));
  const maxW = Math.max(...all.map((f) => f.w));
  const scale = Math.min(TARGET_H / medH, TARGET_BASELINE / maxH, (CELL - 4) / maxW);
  console.log(`Turnaround scaling: targetH=${TARGET_H}, medH=${medH.toFixed(1)}, maxH=${maxH}, maxW=${maxW}, scale=${scale.toFixed(4)}`);

  mkdirSync(dirname(outSheet), { recursive: true });
  mkdirSync(dirname(outPreview), { recursive: true });
  mkdirSync(refDir, { recursive: true });

  const sheetBuf = Buffer.alloc(CELL * ROWS * CELL * 4);
  const previewBuf = Buffer.alloc(4 * CELL * 4 * CELL * 4);
  for (let i = 0; i < previewBuf.length; i += 4) {
    previewBuf[i] = 40;
    previewBuf[i + 1] = 40;
    previewBuf[i + 2] = 40;
    previewBuf[i + 3] = 255;
  }

  for (let r = 0; r < ROWS; r++) {
    const f = all[r];
    const rw = Math.max(1, Math.round(f.w * scale));
    const rh = Math.max(1, Math.round(f.h * scale));
    const resized = await sharp(f.buf, { raw: { width: f.w, height: f.h, channels: 4 } })
      .resize(rw, rh, { kernel: 'lanczos3' })
      .raw()
      .toBuffer();
    const box = measureFigureBox(resized, rw, rh);
    const torsoX = measureTorsoX(resized, rw, rh, box);
    let placeX = Math.round(CELL / 2 - torsoX);
    if (placeX + box.minX < 1) placeX = 1 - box.minX;
    if (placeX + box.maxX > CELL - 2) placeX = CELL - 2 - box.maxX;
    const placeY = TARGET_BASELINE - box.maxY;

    const cellBuf = Buffer.alloc(CELL * CELL * 4);
    for (let y = 0; y < rh; y++) {
      const dy = placeY + y;
      if (dy < 0 || dy >= CELL) continue;
      for (let x = 0; x < rw; x++) {
        const dx = placeX + x;
        if (dx < 0 || dx >= CELL) continue;
        const so = (y * rw + x) * 4;
        const doff = (dy * CELL + dx) * 4;
        cellBuf[doff] = resized[so];
        cellBuf[doff + 1] = resized[so + 1];
        cellBuf[doff + 2] = resized[so + 2];
        cellBuf[doff + 3] = resized[so + 3];
      }
    }
    guardResidualPink(cellBuf, CELL, CELL);
    const cBox = measureFigureBox(cellBuf, CELL, CELL);
    cellBuf.copy(sheetBuf, r * CELL * CELL * 4);

    // Save per-direction solid #FF00FF reference PNG for walk/attack/idle prompts.
    const refBuf = Buffer.alloc(CELL * CELL * 3);
    for (let p = 0; p < CELL * CELL; p++) {
      const a = cellBuf[p * 4 + 3] / 255;
      refBuf[p * 3] = Math.round(cellBuf[p * 4] * a + 255 * (1 - a));
      refBuf[p * 3 + 1] = Math.round(cellBuf[p * 4 + 1] * a);
      refBuf[p * 3 + 2] = Math.round(cellBuf[p * 4 + 2] * a + 255 * (1 - a));
    }
    const prefix = opts.prefix ?? 'archer_f';
    const refPath = join(refDir, `${prefix}_ref_row${String(r).padStart(2, '0')}_${DIRS[r]}.png`);
    await sharp(refBuf, { raw: { width: CELL, height: CELL, channels: 3 } }).png().toFile(refPath);

    // Composite into 4x4 dark-bg preview
    const pr = Math.floor(r / 4);
    const pc = r % 4;
    for (let y = 0; y < CELL; y++) {
      for (let x = 0; x < CELL; x++) {
        const so = (y * CELL + x) * 4;
        const a = cellBuf[so + 3] / 255;
        const doff = ((pr * CELL + y) * (4 * CELL) + pc * CELL + x) * 4;
        previewBuf[doff] = Math.round(cellBuf[so] * a + 40 * (1 - a));
        previewBuf[doff + 1] = Math.round(cellBuf[so + 1] * a + 40 * (1 - a));
        previewBuf[doff + 2] = Math.round(cellBuf[so + 2] * a + 40 * (1 - a));
        previewBuf[doff + 3] = 255;
      }
    }
    console.log(`  row ${String(r).padStart(2, '0')} (${DIRS[r].padEnd(3)}): w=${cBox.w} h=${cBox.h} by=${cBox.maxY} torsoX=${torsoX.toFixed(1)}`);
  }

  const qualities = [92, 88, 84, 80, 76, 72, 68];
  let chosen = null;
  for (const q of qualities) {
    const buf = await sharp(sheetBuf, { raw: { width: CELL, height: ROWS * CELL, channels: 4 } })
      .webp({ quality: q, alphaQuality: 100, effort: 6, preset: 'picture' })
      .toBuffer();
    if (buf.length < MAX_BIN || q === qualities[qualities.length - 1]) {
      chosen = { q, buf };
      break;
    }
  }
  writeFileSync(outSheet, chosen.buf);
  const check = await sharp(chosen.buf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const scan = scanPinkAndAlpha(check.data);
  let badBottoms = 0;
  for (let r = 0; r < ROWS; r++) {
    let b = -1;
    for (let y = CELL - 1; y >= 0 && b < 0; y--) {
      for (let x = 0; x < CELL; x++) {
        if (check.data[((r * CELL + y) * CELL + x) * 4 + 3] >= 128) {
          b = y;
          break;
        }
      }
    }
    if (b !== TARGET_BASELINE) {
      console.error(`BAD BOTTOM row=${r}: ${b}`);
      badBottoms++;
    }
  }
  await sharp(previewBuf, { raw: { width: 4 * CELL, height: 4 * CELL, channels: 4 } }).png().toFile(outPreview);
  console.log(`Saved ${outSheet} (q=${chosen.q}, size=${chosen.buf.length}, pink=${scan.pink}, maxPink=${scan.maxPink}, badBottoms=${badBottoms}) and ${outPreview}`);
  if (chosen.buf.length >= MAX_BIN || scan.pink > 0 || scan.maxPink >= 0.25 || badBottoms > 0) {
    process.exitCode = 1;
  }
}

const { cmd, opts } = parseArgs(process.argv.slice(2));
if (cmd === 'assemble-row') await cmdAssembleRow(opts);
else if (cmd === 'assemble-row-2x4') await cmdAssembleRow2x4(opts);
else if (cmd === 'splice') await cmdSplice(opts);
else if (cmd === 'normalize-cell') await cmdNormalizeCell(opts);
else if (cmd === 'build-turnaround') await cmdBuildTurnaround(opts);
else {
  console.error('Usage: node tools/lyra-strip-key.mjs <assemble-row|assemble-row-2x4|splice|normalize-cell|build-turnaround> ...');
  process.exit(1);
}
