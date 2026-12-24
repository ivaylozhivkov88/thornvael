#!/usr/bin/env node
// Paket 20 Claim 0: walk/run audit from the exact #FF00FF originals (no game code, no repaint).
// Measures real leg/foot pose change (by silhouette), baseline, overflow/margin, scale, 8->1 closure.
// Usage:
//   node tools/paket20-audit-walk.mjs [originalsDir] [--json out.json] [--only hero-female-walk]
// Default originalsDir: D:\downloads\_paket20-orig
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import sharp from 'sharp';

export const DIRS = [
  'S',
  'SSW',
  'SW',
  'WSW',
  'W',
  'WNW',
  'NW',
  'NNW',
  'N',
  'NNE',
  'NE',
  'ENE',
  'E',
  'ESE',
  'SE',
  'SSE',
];

// All walk sheets for the 8 audited characters + the two hero run sheets from task 003.
export const SHEETS = [
  { key: 'hero-female-walk', label: 'Героиня walk', task: 1, file: 'paket20-001-female-walk.webp', cell: 320 },
  { key: 'hero-male-walk', label: 'Герой walk', task: 2, file: 'paket20-002-male-walk.webp', cell: 320 },
  { key: 'hero-female-run', label: 'Героиня run', task: 3, file: 'paket20-003-female-run.webp', cell: 320, run: true },
  { key: 'hero-male-run', label: 'Герой run', task: 3, file: 'paket20-003-male-run.webp', cell: 320, run: true },
  { key: 'morvessa-walk', label: 'Morvessa walk', task: 4, file: 'paket20-004-morvessa-walk.webp', cell: 384 },
  { key: 'velen-walk', label: 'Velen walk', task: 5, file: 'paket20-005-velen-walk.webp', cell: 384 },
  { key: 'voss-walk', label: 'Matriarch Voss walk', task: 6, file: 'paket20-006-voss-walk.webp', cell: 400 },
  { key: 'gorrathul-walk', label: 'Gorrathul walk', task: 7, file: 'paket20-007-gorrathul-walk.webp', cell: 400 },
  { key: 'vesperion-walk', label: 'Vesperion walk', task: 8, file: 'paket20-008-vesperion-walk.webp', cell: 384 },
  { key: 'ashkarath-walk', label: 'Ashkarath walk', task: 9, file: 'paket20-009-ashkarath-walk.webp', cell: 400 },
];

const COLS = 8;
const ROWS = 16;
const THUMB = 48;
// Expected human walk support phases: wide/support in frames 1,4,5,8; narrow/passing in 2,3,6,7.
const EXPECTED_WIDE = [1, 0, 0, 1, 1, 0, 0, 1];
const CLOSURE_JUMP_RATIO = 1.5;
const NEAR_DUP_PCT = 0.5;

const round = (v, d = 2) => {
  if (v === null || v === undefined || Number.isNaN(v)) return null;
  const k = 10 ** d;
  return Math.round(v * k) / k;
};

const mean = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null);

const median = (arr) => {
  if (!arr.length) return null;
  const s = [...arr].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

const range = (arr) => {
  const vals = arr.filter((v) => v !== null && v !== undefined);
  if (!vals.length) return null;
  return Math.max(...vals) - Math.min(...vals);
};

// Occupied mask: everything that is not the exact #FF00FF original background.
async function loadMask(originalsDir, file) {
  const { data, info } = await sharp(`${originalsDir}/${file}`).raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  const mask = new Uint8Array(width * height);
  for (let i = 0; i < width * height; i++) {
    const o = i * channels;
    if (!(data[o] === 255 && data[o + 1] === 0 && data[o + 2] === 255)) mask[i] = 1;
  }
  return { mask, width, height };
}

// Runs of 1s in a row, merging gaps <= gap (so toes/ankle gaps do not split one foot).
function runs(arr, gap) {
  const out = [];
  let start = -1;
  let last = -1;
  for (let i = 0; i < arr.length; i++) {
    if (arr[i]) {
      if (start < 0) start = i;
      last = i;
    } else if (start >= 0 && i - last > gap) {
      out.push([start, last]);
      start = -1;
    }
  }
  if (start >= 0) out.push([start, last]);
  return out;
}

function cellMetrics(mask, width, row, col, cell) {
  const x0 = col * cell;
  const y0 = row * cell;
  let minX = cell;
  let maxX = -1;
  let minY = cell;
  let maxY = -1;
  let area = 0;
  let sumX = 0;
  let sumY = 0;
  let edgeTouch = false;
  for (let y = 0; y < cell; y++) {
    const base = (y0 + y) * width + x0;
    for (let x = 0; x < cell; x++) {
      if (!mask[base + x]) continue;
      area++;
      sumX += x;
      sumY += y;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      if (x === 0 || y === 0 || x === cell - 1 || y === cell - 1) edgeTouch = true;
    }
  }
  if (area === 0) {
    return { empty: true, edgeTouch: false, thumb: new Uint8Array(THUMB * THUMB) };
  }
  const height = maxY - minY + 1;
  const figWidth = maxX - minX + 1;
  const bboxCx = (minX + maxX) / 2;
  const margin = Math.min(minX, minY, cell - 1 - maxX, cell - 1 - maxY);

  // Ground contact: union of the bottom 4 rows, grouped into blobs.
  const contact = new Uint8Array(cell);
  let footSum = 0;
  let footN = 0;
  for (let y = Math.max(0, maxY - 3); y <= maxY; y++) {
    const base = (y0 + y) * width + x0;
    for (let x = minX; x <= maxX; x++) {
      if (mask[base + x]) {
        contact[x] = 1;
        footSum += x;
        footN++;
      }
    }
  }
  const blobs = runs(contact, Math.round(cell * 0.06)).map(([a, b]) => ({
    cx: (a + b) / 2,
    width: b - a + 1,
  }));
  const contactSpan = blobs.length > 1 ? blobs[blobs.length - 1].cx - blobs[0].cx : 0;
  const footX = footN ? footSum / footN : bboxCx;

  // Lower 45% of the figure: leg-zone centroid and left/right lowest pixels.
  const legTop = minY + Math.round(0.55 * height);
  let legSumX = 0;
  let legN = 0;
  let bottomL = -1;
  let bottomR = -1;
  let strideMinX = cell;
  let strideMaxX = -1;
  const strideTop = Math.max(minY, maxY - Math.round(0.2 * height) + 1);
  for (let y = legTop; y <= maxY; y++) {
    const base = (y0 + y) * width + x0;
    for (let x = minX; x <= maxX; x++) {
      if (!mask[base + x]) continue;
      legSumX += x;
      legN++;
      if (x < bboxCx) bottomL = Math.max(bottomL, y);
      else bottomR = Math.max(bottomR, y);
      if (y >= strideTop) {
        if (x < strideMinX) strideMinX = x;
        if (x > strideMaxX) strideMaxX = x;
      }
    }
  }
  const legCx = legN ? legSumX / legN : bboxCx;
  const strideWidth = strideMaxX >= strideMinX ? strideMaxX - strideMinX + 1 : 0;

  // 48x48 occupancy samples for pose-difference metrics.
  const thumb = new Uint8Array(THUMB * THUMB);
  for (let ty = 0; ty < THUMB; ty++) {
    const sy = Math.min(cell - 1, Math.floor(((ty + 0.5) * cell) / THUMB));
    const base = (y0 + sy) * width + x0;
    for (let tx = 0; tx < THUMB; tx++) {
      const sx = Math.min(cell - 1, Math.floor(((tx + 0.5) * cell) / THUMB));
      thumb[ty * THUMB + tx] = mask[base + sx];
    }
  }

  return {
    empty: false,
    top: minY,
    bottom: maxY,
    height,
    width: figWidth,
    cx: sumX / area,
    cy: sumY / area,
    edgeTouch,
    margin,
    blobs: blobs.length,
    contactCenters: blobs.map((b) => round(b.cx, 1)),
    contactSpan: round(contactSpan, 1),
    footShift: round(footX - bboxCx, 2),
    legShift: round(legCx - bboxCx, 2),
    lift: bottomL >= 0 && bottomR >= 0 ? bottomR - bottomL : null,
    strideWidth,
    thumb,
  };
}

function thumbDiff(a, b) {
  let n = 0;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) n++;
  return (n / a.length) * 100;
}

const sumMatches = (wide, expected) => wide.reduce((n, v, i) => n + (v === expected[i] ? 1 : 0), 0);

function spanPattern(span) {
  const max = Math.max(...span);
  if (max <= 0) return { wide: span.map(() => 0), matches: EXPECTED_WIDE.filter((v) => v === 0).length };
  const wide = span.map((v) => (v >= max * 0.45 ? 1 : 0));
  return { wide, matches: sumMatches(wide, EXPECTED_WIDE) };
}

function footSignPattern(footShift) {
  const med = median(footShift);
  const wide = footShift.map((v) => (v > med ? 1 : 0));
  return { wide, matches: sumMatches(wide, EXPECTED_WIDE) };
}

function summarizeDirection(frames, dir, row) {
  const adj = [];
  for (let i = 0; i < COLS - 1; i++) adj.push(thumbDiff(frames[i].thumb, frames[i + 1].thumb));
  const closure = thumbDiff(frames[COLS - 1].thumb, frames[0].thumb);
  const adjMin = Math.min(...adj);
  const adjMax = Math.max(...adj);
  const adjMean = mean(adj);
  const ratio = adjMean > 0 ? closure / adjMean : null;
  const span = frames.map((f) => f.contactSpan);
  const footShift = frames.map((f) => f.footShift);
  const legShift = frames.map((f) => f.legShift);
  const lift = frames.map((f) => f.lift);
  const topY = frames.map((f) => f.top);
  const height = frames.map((f) => f.height);
  const sp = spanPattern(span);
  const fp = footSignPattern(footShift);
  return {
    dir,
    row,
    adjMinPct: round(adjMin, 3),
    adjMeanPct: round(adjMean, 3),
    adjMaxPct: round(adjMax, 3),
    closurePct: round(closure, 3),
    closureRatio: round(ratio, 3),
    closureJump: ratio !== null && ratio > CLOSURE_JUMP_RATIO,
    nearDupAdjacent: adj.filter((d) => d < NEAR_DUP_PCT).length,
    spanMaxPx: round(Math.max(...span), 1),
    spanRangePx: round(range(span), 1),
    footShiftRangePx: round(range(footShift), 2),
    legShiftRangePx: round(range(legShift), 2),
    liftRangePx: range(lift),
    topYRangePx: range(topY),
    heightRangePx: range(height),
    spanPatternMatches: sp.matches,
    spanWide: sp.wide,
    footSignMatches: fp.matches,
    strideWidthRangePx: range(frames.map((f) => f.strideWidth)),
    sequences: {
      topY,
      height,
      contactBlobs: frames.map((f) => f.blobs),
      contactCenters: frames.map((f) => f.contactCenters),
      contactSpan: span,
      footShift,
      legShift,
      lift,
    },
  };
}

export async function auditSheet(originalsDir, sheet) {
  const { mask, width, height } = await loadMask(originalsDir, sheet.file);
  const { cell } = sheet;
  if (width !== COLS * cell || height !== ROWS * cell) {
    throw new Error(`${sheet.file}: expected ${COLS * cell}x${ROWS * cell}, got ${width}x${height}`);
  }
  const cells = [];
  for (let row = 0; row < ROWS; row++) {
    const rowCells = [];
    for (let col = 0; col < COLS; col++) rowCells.push(cellMetrics(mask, width, row, col, cell));
    cells.push(rowCells);
  }

  const all = cells.flat();
  const emptyCells = all.filter((c) => c.empty).length;
  const bottoms = all.filter((c) => !c.empty).map((c) => c.bottom);
  const baselineMin = Math.min(...bottoms);
  const baselineMax = Math.max(...bottoms);
  const rowMaxSpreads = cells.map((rc) => {
    const bs = rc.filter((c) => !c.empty).map((c) => c.bottom);
    return Math.max(...bs) - Math.min(...bs);
  });
  const margins = all.filter((c) => !c.empty).map((c) => c.margin);
  const edgeTouchCells = [];
  const marginLt8Cells = [];
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const c = cells[row][col];
      const id = `${DIRS[row]}#${col + 1}`;
      if (c.edgeTouch) edgeTouchCells.push(id);
      if (c.margin < 8) marginLt8Cells.push({ cell: id, margin: c.margin });
    }
  }

  const rowMedians = cells.map((rc) => median(rc.filter((c) => !c.empty).map((c) => c.height)));
  const overallMedianHeight = median(rowMedians);
  const scaleVarPct = overallMedianHeight
    ? ((Math.max(...rowMedians) - Math.min(...rowMedians)) / overallMedianHeight) * 100
    : null;

  const directions = cells.map((rc, row) => summarizeDirection(rc, DIRS[row], row));
  const closureJumps = directions.filter((d) => d.closureJump);
  const nearDupTotal = directions.reduce((n, d) => n + d.nearDupAdjacent, 0);
  const allAdjMin = Math.min(...directions.map((d) => d.adjMinPct));
  const allAdjMean = mean(directions.map((d) => d.adjMeanPct));
  const allAdjMax = Math.max(...directions.map((d) => d.adjMaxPct));
  const closureMean = mean(directions.map((d) => d.closurePct));
  const closureMin = Math.min(...directions.map((d) => d.closurePct));
  const closureMax = Math.max(...directions.map((d) => d.closurePct));

  const e = directions[12];
  const s = directions[0];
  const spanMatchDirs = directions.filter((d) => d.spanPatternMatches >= 6).length;
  const footSignDirs = directions.filter((d) => d.footSignMatches >= 6).length;
  const bestE = Math.max(e.spanPatternMatches, e.footSignMatches);
  const bestS = Math.max(s.spanPatternMatches, s.footSignMatches);

  return {
    key: sheet.key,
    label: sheet.label,
    task: sheet.task,
    file: sheet.file,
    kind: sheet.run ? 'run' : 'walk',
    width,
    height,
    cell,
    cols: COLS,
    rows: ROWS,
    cells: COLS * ROWS,
    emptyCells,
    baseline: {
      min: baselineMin,
      max: baselineMax,
      median: median(bottoms),
      spread: baselineMax - baselineMin,
      maxRowSpread: Math.max(...rowMaxSpreads),
    },
    overflow: {
      edgeTouchCells: edgeTouchCells.length,
      edgeTouchList: edgeTouchCells,
      marginLt8Cells: marginLt8Cells.length,
      marginLt8List: marginLt8Cells,
      minMarginPx: Math.min(...margins),
      minMarginCell: (() => {
        let best = null;
        for (let row = 0; row < ROWS; row++) {
          for (let col = 0; col < COLS; col++) {
            const c = cells[row][col];
            if (c.empty) continue;
            if (best === null || c.margin < best.margin) {
              best = { cell: `${DIRS[row]}#${col + 1}`, margin: c.margin };
            }
          }
        }
        return best;
      })(),
    },
    scale: {
      rowMediansPx: rowMedians.map((v) => round(v, 1)),
      minMedianPx: round(Math.min(...rowMedians), 1),
      maxMedianPx: round(Math.max(...rowMedians), 1),
      overallMedianPx: round(overallMedianHeight, 1),
      variationPct: round(scaleVarPct, 2),
    },
    closure: {
      jumpRows: closureJumps.length,
      jumpDirs: closureJumps.map((d) => ({
        dir: d.dir,
        ratio: d.closureRatio,
        closurePct: d.closurePct,
        adjMeanPct: d.adjMeanPct,
      })),
      maxRatio: Math.max(...directions.map((d) => d.closureRatio ?? 0)),
      adjMinPct: allAdjMin,
      adjMeanPct: round(allAdjMean, 3),
      adjMaxPct: allAdjMax,
      closureMinPct: closureMin,
      closureMeanPct: round(closureMean, 3),
      closureMaxPct: closureMax,
      nearDupAdjacentTotal: nearDupTotal,
    },
    movement: {
      profileE: {
        heuristicPatternMatches: bestE,
        of: 8,
        spanPatternMatches: e.spanPatternMatches,
        footSignMatches: e.footSignMatches,
        spanRangePx: e.spanRangePx,
        footShiftRangePx: e.footShiftRangePx,
        legShiftRangePx: e.legShiftRangePx,
        liftRangePx: e.liftRangePx,
        topYRangePx: e.topYRangePx,
        strideWidthRangePx: e.strideWidthRangePx,
        adjMinPct: e.adjMinPct,
        adjMeanPct: e.adjMeanPct,
        adjMaxPct: e.adjMaxPct,
        closurePct: e.closurePct,
        closureRatio: e.closureRatio,
        sequences: e.sequences,
      },
      frontS: {
        heuristicPatternMatches: bestS,
        of: 8,
        spanPatternMatches: s.spanPatternMatches,
        footSignMatches: s.footSignMatches,
        spanRangePx: s.spanRangePx,
        footShiftRangePx: s.footShiftRangePx,
        legShiftRangePx: s.legShiftRangePx,
        liftRangePx: s.liftRangePx,
        topYRangePx: s.topYRangePx,
        strideWidthRangePx: s.strideWidthRangePx,
        adjMinPct: s.adjMinPct,
        adjMeanPct: s.adjMeanPct,
        adjMaxPct: s.adjMaxPct,
        closurePct: s.closurePct,
        closureRatio: s.closureRatio,
        sequences: s.sequences,
      },
      allDirections: {
        spanPatternDirs6of8: spanMatchDirs,
        footSignDirs6of8: footSignDirs,
        footShiftRangeMedianPx: round(median(directions.map((d) => d.footShiftRangePx)), 2),
        footShiftRangeMeanPx: round(mean(directions.map((d) => d.footShiftRangePx)), 2),
        spanRangeMedianPx: round(median(directions.map((d) => d.spanRangePx)), 1),
        spanRangeMeanPx: round(mean(directions.map((d) => d.spanRangePx)), 1),
        legShiftRangeMedianPx: round(median(directions.map((d) => d.legShiftRangePx)), 2),
        liftRangeMedianPx: median(directions.map((d) => d.liftRangePx)),
        topYRangeMedianPx: median(directions.map((d) => d.topYRangePx)),
      },
    },
    directions,
  };
}

const isMain = process.argv[1]?.replace(/\\/g, '/').endsWith('tools/paket20-audit-walk.mjs');
if (isMain) {
  const args = process.argv.slice(2);
  let originalsDir = 'D:\\downloads\\_paket20-orig';
  let jsonPath = null;
  let only = null;
  const pos = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--json') jsonPath = args[++i];
    else if (args[i] === '--only') only = args[++i];
    else pos.push(args[i]);
  }
  if (pos[0]) originalsDir = pos[0];
  const selected = only ? SHEETS.filter((s) => s.key === only) : SHEETS;
  const results = [];
  for (const sheet of selected) {
    const t0 = Date.now();
    const res = await auditSheet(originalsDir, sheet);
    results.push(res);
    console.error(
      `${sheet.key}: baseline ${res.baseline.min}-${res.baseline.max} spread ${res.baseline.spread}, ` +
        `overflow ${res.overflow.edgeTouchCells}/${res.overflow.marginLt8Cells}, scale ${res.scale.variationPct}%, ` +
        `closure jumps ${res.closure.jumpRows}, E pattern ${res.movement.profileE.heuristicPatternMatches}/8 ` +
        `(${Date.now() - t0} ms)`,
    );
  }
  const out = { originalsDir, generatedAt: new Date().toISOString(), heuristic: {
    closureJumpRatio: CLOSURE_JUMP_RATIO,
    nearDuplicatePct: NEAR_DUP_PCT,
    expectedWideFrames: EXPECTED_WIDE,
    note:
      'Leg alternation is inferred from silhouette only: 48x48 occupancy diffs, bottom-4-row ground-contact blobs, ' +
      'lower-zone centroid and left/right lowest pixels. It cannot identify the same leg across frames; E/S and ' +
      'contact strips must be judged together with these numbers.',
  }, sheets: results };
  const text = JSON.stringify(out, null, 2);
  if (jsonPath) {
    mkdirSync(dirname(jsonPath), { recursive: true });
    writeFileSync(jsonPath, text);
    console.log(`wrote ${jsonPath} (${results.length} sheets)`);
  } else {
    console.log(text);
  }
}
