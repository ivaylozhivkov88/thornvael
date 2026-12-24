#!/usr/bin/env node
// Paket 19 Claim 1 — Matriarch Voss programmatic baseline normalisation.
//
// Pipeline (no repaint, no rescale — integer translation of whole cells only):
//   1. Key the lossless original (exact #FF00FF) with tools/paket19-keying.mjs.
//   2. Per cell (frame x direction), find the main figure as the largest 8-connected
//      component of alpha >= 16 (ignores stray overflow fragments bleeding in from
//      the neighbouring cell — reported separately, never removed).
//   3. Baseline = last row with alpha >= 128 of the main figure. Shift the whole cell
//      vertically by dy = BASELINE - bottom, clamped so no pixel (alpha > 0) leaves the
//      400x400 cell at the top. Horizontal shift = 0 (see docs/PAKET19-CLAIM1.md).
//   4. Encode the final alpha sheet as WebP (lossy colour + lossless alpha) under 3 MiB.
//
// Usage: node tools/paket19-voss-normalize.mjs [--orig <dir>] [--out <dir>] [--quality 90]
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import sharp from 'sharp';
import { keyPixels, readSheet } from './paket19-keying.mjs';

export const VOSS_DIRS = ['S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW', 'N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE'];
export const VOSS_CELL = 400;
export const VOSS_BASELINE = 397; // 0-based row of the shared ground line (2px bottom margin in the 400px cell)
// quality/preset per sheet: walk is the biggest (8 frames); q74 'picture' + lossless alpha keeps it < 3 MiB.
export const VOSS_SHEETS = [
  { clip: 'walk', file: 'paket19-013-walk.webp', out: 'voss-walk.webp', cols: 8, quality: 74, preset: 'picture' },
  { clip: 'attack', file: 'paket19-014-attack.webp', out: 'voss-attack.webp', cols: 4, quality: 90, preset: 'default' },
  { clip: 'death', file: 'paket19-014-death.webp', out: 'voss-death.webp', cols: 4, quality: 90, preset: 'default' },
  { clip: 'hurt', file: 'paket19-014-hurt.webp', out: 'voss-hurt.webp', cols: 2, quality: 90, preset: 'default' },
];

const T_ALPHA = 16; // component membership
const T_BOTTOM = 128; // ground contact threshold

/** Measure one keyed sheet: per-cell main-figure bbox, bottom, centroid, overflow fragments. */
export function measureKeyed(rgba, width, cols, rows = 16, cell = VOSS_CELL) {
  const cells = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const ox = c * cell;
      const oy = r * cell;
      const alphaAt = (x, y) => rgba[((oy + y) * width + ox + x) * 4 + 3];
      const seen = new Uint8Array(cell * cell);
      const comps = [];
      for (let y = 0; y < cell; y++) {
        for (let x = 0; x < cell; x++) {
          const idx = y * cell + x;
          if (seen[idx] || alphaAt(x, y) < T_ALPHA) continue;
          const stack = [idx];
          seen[idx] = 1;
          let n = 0, minX = cell, maxX = -1, minY = cell, maxY = -1;
          let sx = 0, sy = 0, sw = 0;
          let bBottom = -1;
          while (stack.length) {
            const q = stack.pop();
            const qx = q % cell;
            const qy = (q / cell) | 0;
            const a = alphaAt(qx, qy);
            n++;
            if (qx < minX) minX = qx;
            if (qx > maxX) maxX = qx;
            if (qy < minY) minY = qy;
            if (qy > maxY) maxY = qy;
            if (a >= T_BOTTOM && qy > bBottom) bBottom = qy;
            sx += qx * a;
            sy += qy * a;
            sw += a;
            for (let dy = -1; dy <= 1; dy++) {
              const ny = qy + dy;
              if (ny < 0 || ny >= cell) continue;
              for (let dx = -1; dx <= 1; dx++) {
                if (dx === 0 && dy === 0) continue;
                const nx = qx + dx;
                if (nx < 0 || nx >= cell) continue;
                const j = ny * cell + nx;
                if (!seen[j] && alphaAt(nx, ny) >= T_ALPHA) {
                  seen[j] = 1;
                  stack.push(j);
                }
              }
            }
          }
          comps.push({ n, minX, maxX, minY, maxY, bottom: bBottom, cx: sx / sw });
        }
      }
      comps.sort((a, b) => b.n - a.n);
      const main = comps[0] ?? null;
      const others = comps.slice(1);
      // Full-cell alpha extents (for clip safety).
      let anyMinY = cell;
      for (let y = 0; y < cell && anyMinY === cell; y++) {
        for (let x = 0; x < cell; x++) {
          if (alphaAt(x, y) > 0) {
            anyMinY = y;
            break;
          }
        }
      }
      const overflowLeft = others.filter((o) => o.minX === 0).reduce((s, o) => s + o.n, 0);
      const overflowRight = others.filter((o) => o.maxX === cell - 1).reduce((s, o) => s + o.n, 0);
      cells.push({
        row: r,
        col: c,
        dir: VOSS_DIRS[r],
        main,
        fragments: others.length,
        overflowLeft,
        overflowRight,
        anyMinY,
      });
    }
  }
  return cells;
}

/** Translate each cell vertically so its main-figure bottom lands on BASELINE (clamped to avoid top clipping). */
export function normalizeKeyed(rgba, width, height, cols, cells, baseline = VOSS_BASELINE, cell = VOSS_CELL) {
  const out = Buffer.alloc(rgba.length);
  const shifts = [];
  for (const cellInfo of cells) {
    const { row, col, main } = cellInfo;
    let dy = 0;
    if (main && main.bottom >= 0) {
      dy = baseline - main.bottom;
      if (cellInfo.anyMinY + dy < 0) dy = -cellInfo.anyMinY;
    }
    shifts.push(dy);
    const ox = col * cell;
    const oy = row * cell;
    for (let y = 0; y < cell; y++) {
      const ny = y + dy;
      if (ny < 0 || ny >= cell) continue;
      const src = ((oy + y) * width + ox) * 4;
      const dst = ((oy + ny) * width + ox) * 4;
      rgba.copy(out, dst, src, src + cell * 4);
    }
  }
  return { out, shifts };
}

function median(v) {
  if (!v.length) return 0;
  const s = [...v].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
}
function round(n, d = 2) {
  const k = 10 ** d;
  return Math.round(n * k) / k;
}

/** Summarise measurements for report/tests. */
export function summarise(cells, rows = 16, cols = 4) {
  const mains = cells.filter((c) => c.main).map((c) => c.main);
  const bottoms = mains.map((m) => m.bottom);
  const heights = mains.map((m) => m.maxY - m.minY + 1);
  const widths = mains.map((m) => m.maxX - m.minX + 1);
  const cxs = mains.map((m) => m.cx);
  const perDir = {};
  for (let r = 0; r < rows; r++) {
    const ms = cells.filter((c) => c.row === r && c.main).map((c) => c.main);
    perDir[VOSS_DIRS[r]] = {
      bottomMedian: median(ms.map((m) => m.bottom)),
      bottomMin: Math.min(...ms.map((m) => m.bottom)),
      bottomMax: Math.max(...ms.map((m) => m.bottom)),
      heightMedian: median(ms.map((m) => m.maxY - m.minY + 1)),
      widthMedian: median(ms.map((m) => m.maxX - m.minX + 1)),
      cxMedian: round(median(ms.map((m) => m.cx)), 1),
    };
  }
  const fragments = cells.filter((c) => c.fragments > 0);
  return {
    cells: cells.length,
    emptyCells: cells.filter((c) => !c.main).length,
    bottomMedian: median(bottoms),
    bottomMin: Math.min(...bottoms),
    bottomMax: Math.max(...bottoms),
    bottomRange: Math.max(...bottoms) - Math.min(...bottoms),
    heightMin: Math.min(...heights),
    heightMax: Math.max(...heights),
    heightMedian: median(heights),
    widthMin: Math.min(...widths),
    widthMax: Math.max(...widths),
    widthMedian: median(widths),
    cxMin: round(Math.min(...cxs), 1),
    cxMax: round(Math.max(...cxs), 1),
    cxMedian: round(median(cxs), 1),
    perDir,
    cellsWithFragments: fragments.length,
    overflowLeftPx: cells.reduce((s, c) => s + c.overflowLeft, 0),
    overflowRightPx: cells.reduce((s, c) => s + c.overflowRight, 0),
  };
}

/** Residual pink count on final alpha output (m > 0.35, non-transparent). */
export function countResidualPink(rgba) {
  let pink = 0, strong = 0, maxScore = 0;
  for (let i = 0; i < rgba.length; i += 4) {
    if (rgba[i + 3] === 0) continue;
    const m = (Math.min(rgba[i], rgba[i + 2]) - rgba[i + 1]) / 255;
    if (m > 0.35) pink++;
    if (m > 0.55) strong++;
    if (m > maxScore) maxScore = m;
  }
  return { pink, strong, maxScore: round(maxScore, 3) };
}

async function main() {
  const args = process.argv.slice(2);
  const opt = { orig: 'D:/downloads/_paket19-orig', out: 'public/art/paket19', quality: undefined, preset: undefined, alphaQuality: 100, effort: 6, stats: null, only: null };
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--orig') opt.orig = args[++i];
    else if (args[i] === '--out') opt.out = args[++i];
    else if (args[i] === '--quality') opt.quality = Number(args[++i]);
    else if (args[i] === '--preset') opt.preset = args[++i];
    else if (args[i] === '--alpha-quality') opt.alphaQuality = Number(args[++i]);
    else if (args[i] === '--effort') opt.effort = Number(args[++i]);
    else if (args[i] === '--stats') opt.stats = args[++i];
    else if (args[i] === '--only') opt.only = args[++i];
  }
  mkdirSync(opt.out, { recursive: true });
  const report = {};
  for (const sheet of VOSS_SHEETS) {
    if (opt.only && opt.only !== sheet.clip) continue;
    const src = resolve(opt.orig, sheet.file);
    const { data, width, height, channels } = await readSheet(src);
    const { data: rgba, stats: keyStats } = keyPixels(data, width, height, channels, {});
    const beforeCells = measureKeyed(rgba, width, sheet.cols);
    const before = summarise(beforeCells, 16, sheet.cols);
    const { out, shifts } = normalizeKeyed(rgba, width, height, sheet.cols, beforeCells);
    const afterCells = measureKeyed(out, width, sheet.cols);
    const after = summarise(afterCells, 16, sheet.cols);
    after.shiftMin = Math.min(...shifts);
    after.shiftMax = Math.max(...shifts);
    after.shiftMedian = median(shifts);
    after.clampedCells = shifts.filter((dy, i) => beforeCells[i].main && dy !== VOSS_BASELINE - beforeCells[i].main.bottom).length;
    const pink = countResidualPink(out);
    // Fully transparent pixels carry no visible colour: zero their RGB so the lossy encoder
    // does not spend bytes on hidden data. Alpha and all visible pixels are untouched.
    for (let i = 0; i < out.length; i += 4) {
      if (out[i + 3] === 0) {
        out[i] = 0;
        out[i + 1] = 0;
        out[i + 2] = 0;
      }
    }
    const quality = opt.quality ?? sheet.quality;
    const preset = opt.preset ?? sheet.preset;
    const outPath = resolve(opt.out, sheet.out);
    const info = await sharp(out, { raw: { width, height, channels: 4 } })
      .webp({ quality, alphaQuality: opt.alphaQuality, effort: opt.effort, preset, smartSubsample: true })
      .toFile(outPath);
    report[sheet.clip] = {
      out: sheet.out,
      width,
      height,
      cols: sheet.cols,
      rows: 16,
      cell: VOSS_CELL,
      baseline: VOSS_BASELINE,
      keyStats: {
        residualPinkPixels: keyStats.residualPinkPixels,
        residualStrongPinkPixels: keyStats.residualStrongPinkPixels,
        maxResidualPinkScore: keyStats.maxResidualPinkScore,
        deepKeyedPixels: keyStats.deepKeyedPixels,
        deepKeptLargePixels: keyStats.deepKeptLargePixels,
      },
      pink,
      before,
      after,
      fileBytes: info.size,
      quality,
      preset,
      alphaQuality: opt.alphaQuality,
      shifts,
    };
    console.log(
      `${sheet.clip}: ${width}x${height} q${quality} ${preset} aq${opt.alphaQuality} -> ${sheet.out} ${(info.size / 1048576).toFixed(2)} MiB | ` +
        `bottom ${before.bottomMin}-${before.bottomMax} (med ${before.bottomMedian}, range ${before.bottomRange}) -> ${after.bottomMin}-${after.bottomMax} (med ${after.bottomMedian}, range ${after.bottomRange}) | ` +
        `shifts ${after.shiftMin}..${after.shiftMax} clamped ${after.clampedCells} | pink ${pink.pink}`,
    );
  }
  if (opt.stats) writeFileSync(opt.stats, JSON.stringify(report, null, 1));
  // Also emit a compact JSON line for tooling.
  console.log('REPORT_JSON ' + JSON.stringify(report));
}

const isMain = process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('tools/paket19-voss-normalize.mjs');
if (isMain) {
  await main();
}
