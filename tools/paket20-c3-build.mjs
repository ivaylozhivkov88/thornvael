#!/usr/bin/env node
// Paket 20 Claim 3 build: key the six boss walk sheets (tasks 004-009) and the
// Matriarch Voss / Gorrathul attack/death/hurt correction sheets (task 037) with the
// paket19 keying pipeline (exact #FF00FF -> alpha, fringe/deep un-premultiply, no repaint),
// apply the two approved programmatic fixes (Vesperion S2/S3 duplicate sliver mask, baseline
// shift recorded in the manifest only), compress ONLY the final alpha result to WebP
// (lossy colour, lossless alpha, < 3 MiB per sheet) into public/art/paket20/, and write
// public/art/paket20/boss-anim.json.
//
// - Vesperion S2/S3: the duplicate half-figure sliver in S row (row 0) columns 2 and 3
//   (0-based) is removed by zeroing alpha for x <= 135 in those two cells (the main
//   figure's sabre tip starts at x >= 136 in both cells; verified by the build stats).
// - Baseline: art is never shifted; each clip keeps its native bottom row. The manifest
//   records nativeBaseline + baselineShiftY = target (391 for Voss/Gorrathul so walk matches
//   the 037 corrections; the native mode for the single-clip bosses) and the runtime
//   anchors each clip at its native foot row.
//
// Usage: node tools/paket20-c3-build.mjs [--stats <out.json>] [--only <out-name>]
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { keyPixels, readSheet } from './paket19-keying.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = 'D:/downloads/_paket20-orig';
const OUT = join(ROOT, 'public/art/paket20');
const ROWS = 16;
const MAX_BIN = 3 * 1024 * 1024;

/** Direction order of the paket 20 boss sheets (same as paket19: row 0 = S ... row 15 = SSE). */
export const PAKET20_BOSS_DIRECTION_ORDER = [
  'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW', 'N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE',
];

/** Vesperion S2/S3 duplicate sliver: clean cut column (x >= 136 is the main figure + sabre tip). */
export const VESPERION_CLEAN = { row: 0, cols: [1, 2], maxX: 135 };

export const BOSSES = [
  {
    actorId: 'morvessa', unit: 'paket12-001', label: 'Morvessa, the Silk Widow', cell: 384,
    clips: [{ clip: 'walk', src: 'paket20-004-morvessa-walk.webp', out: 'boss-morvessa-walk.webp', frames: 8, ticksPerFrame: 2, loop: true, task: '004' }],
  },
  {
    actorId: 'velen', unit: 'paket12-005', label: 'Velen', cell: 384,
    clips: [{ clip: 'walk', src: 'paket20-005-velen-walk.webp', out: 'boss-velen-walk.webp', frames: 8, ticksPerFrame: 2, loop: true, task: '005' }],
  },
  {
    actorId: 'matriarch-voss', unit: 'paket12-010', label: 'Matriarch Voss', cell: 400, targetBaselineFrom: 'attack',
    clips: [
      { clip: 'walk', src: 'paket20-006-voss-walk.webp', out: 'boss-voss-walk.webp', frames: 8, ticksPerFrame: 2, loop: true, task: '006' },
      { clip: 'attack', src: 'paket20-037-matriarch-voss-attack.webp', out: 'boss-voss-attack.webp', frames: 4, ticksPerFrame: 2, loop: false, task: '037' },
      { clip: 'death', src: 'paket20-037-matriarch-voss-death.webp', out: 'boss-voss-death.webp', frames: 4, ticksPerFrame: 3, loop: false, task: '037' },
      { clip: 'hit', src: 'paket20-037-matriarch-voss-hurt.webp', out: 'boss-voss-hurt.webp', frames: 2, ticksPerFrame: 2, loop: false, task: '037' },
    ],
  },
  {
    actorId: 'gorrathul', unit: 'paket12-002', label: 'Gorrathul, the Sand Glutton', cell: 400, targetBaselineFrom: 'attack',
    clips: [
      { clip: 'walk', src: 'paket20-007-gorrathul-walk.webp', out: 'boss-gorrathul-walk.webp', frames: 8, ticksPerFrame: 2, loop: true, task: '007' },
      { clip: 'attack', src: 'paket20-037-gorrathul-attack.webp', out: 'boss-gorrathul-attack.webp', frames: 4, ticksPerFrame: 2, loop: false, task: '037' },
      { clip: 'death', src: 'paket20-037-gorrathul-death.webp', out: 'boss-gorrathul-death.webp', frames: 4, ticksPerFrame: 3, loop: false, task: '037' },
      { clip: 'hit', src: 'paket20-037-gorrathul-hurt.webp', out: 'boss-gorrathul-hurt.webp', frames: 2, ticksPerFrame: 2, loop: false, task: '037' },
    ],
  },
  {
    actorId: 'vesperion', unit: 'paket12-003', label: 'Vesperion, the Hollow Choir', cell: 384,
    clips: [{ clip: 'walk', src: 'paket20-008-vesperion-walk.webp', out: 'boss-vesperion-walk.webp', frames: 8, ticksPerFrame: 2, loop: true, task: '008', vesperionClean: true }],
  },
  {
    actorId: 'ashkarath', unit: 'paket12-004', label: 'Ashkarath, the Cinder King', cell: 400,
    clips: [{ clip: 'walk', src: 'paket20-009-ashkarath-walk.webp', out: 'boss-ashkarath-walk.webp', frames: 8, ticksPerFrame: 2, loop: true, task: '009' }],
  },
];

/** 8-connected components of alpha >= minAlpha inside one cell; sorted by pixel count desc. */
function cellComponents(rgba, width, cell, row, col, minAlpha = 16) {
  const at = (x, y) => rgba[((row * cell + y) * width + col * cell + x) * 4 + 3];
  const seen = new Uint8Array(cell * cell);
  const comps = [];
  for (let y = 0; y < cell; y++) {
    for (let x = 0; x < cell; x++) {
      const idx = y * cell + x;
      if (seen[idx] || at(x, y) < minAlpha) continue;
      const stack = [idx];
      seen[idx] = 1;
      let n = 0;
      let minX = cell;
      let maxX = -1;
      let minY = cell;
      let maxY = -1;
      while (stack.length) {
        const q = stack.pop();
        const qx = q % cell;
        const qy = (q / cell) | 0;
        n++;
        if (qx < minX) minX = qx;
        if (qx > maxX) maxX = qx;
        if (qy < minY) minY = qy;
        if (qy > maxY) maxY = qy;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (!dx && !dy) continue;
            const nx = qx + dx;
            const ny = qy + dy;
            if (nx < 0 || ny < 0 || nx >= cell || ny >= cell) continue;
            const j = ny * cell + nx;
            if (seen[j] || at(nx, ny) < minAlpha) continue;
            seen[j] = 1;
            stack.push(j);
          }
        }
      }
      comps.push({ n, minX, maxX, minY, maxY });
    }
  }
  comps.sort((a, b) => b.n - a.n);
  return comps;
}

/** Remove the Vesperion S2/S3 duplicate sliver: alpha=0 for x <= maxX in S row cols 1 and 2. */
function cleanVesperion(rgba, width, cell) {
  const removed = [];
  for (const col of VESPERION_CLEAN.cols) {
    const row = VESPERION_CLEAN.row;
    const before = cellComponents(rgba, width, cell, row, col).slice(0, 3);
    let removedPx = 0;
    let minY = cell;
    let maxY = -1;
    for (let y = 0; y < cell; y++) {
      for (let x = 0; x <= VESPERION_CLEAN.maxX; x++) {
        const o = ((row * cell + y) * width + col * cell + x) * 4;
        if (rgba[o + 3] > 0) {
          removedPx++;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
        rgba[o] = rgba[o + 1] = rgba[o + 2] = rgba[o + 3] = 0;
      }
    }
    const after = cellComponents(rgba, width, cell, row, col).slice(0, 3);
    removed.push({
      cell: `S${col + 1}`,
      cut: `x<=${VESPERION_CLEAN.maxX}`,
      removedPx,
      removedBox: removedPx ? { minX: 0, maxX: VESPERION_CLEAN.maxX, minY, maxY } : null,
      before,
      after,
    });
  }
  return removed;
}

/** Last visible row (alpha > 0) per cell + min/max/mode — same metric as the Claim 0 audit. */
function measureBottoms(rgba, width, cell, cols) {
  const bottoms = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < cols; c++) {
      let b = -1;
      for (let y = cell - 1; y >= 0 && b < 0; y--) {
        for (let x = 0; x < cell; x++) {
          if (rgba[((r * cell + y) * width + c * cell + x) * 4 + 3] > 0) {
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
  return { bottoms, min: Math.min(...valid), max: Math.max(...valid), mode, empty: bottoms.filter((b) => b < 0).length };
}

/** Margin (min distance from any alpha>0 pixel to the cell border), overflow cells, per-row scale. */
function measureGeometry(rgba, width, cell, cols) {
  let minMargin = cell;
  let overflow = 0;
  let edgeTouch = 0;
  const rowMedians = [];
  const colRanges = Array.from({ length: cols }, () => ({ min: cell, max: 0 }));
  for (let r = 0; r < ROWS; r++) {
    const heights = [];
    for (let c = 0; c < cols; c++) {
      let m = cell;
      let touch = false;
      let minY = cell;
      let maxY = -1;
      for (let y = 0; y < cell; y++) {
        for (let x = 0; x < cell; x++) {
          const o = ((r * cell + y) * width + c * cell + x) * 4;
          if (rgba[o + 3] === 0) continue;
          const d = Math.min(x, cell - 1 - x, y, cell - 1 - y);
          if (d < m) m = d;
          if (d === 0) touch = true;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
      if (m < minMargin) minMargin = m;
      if (m < 8) overflow++;
      if (touch) edgeTouch++;
      if (maxY >= 0) {
        heights.push(maxY - minY + 1);
        const cr = colRanges[c];
        if (maxY - minY + 1 < cr.min) cr.min = maxY - minY + 1;
        if (maxY - minY + 1 > cr.max) cr.max = maxY - minY + 1;
      }
    }
    heights.sort((a, b) => a - b);
    rowMedians.push(heights[Math.floor(heights.length / 2)] ?? 0);
  }
  const rMin = Math.min(...rowMedians);
  const rMax = Math.max(...rowMedians);
  const avg = rowMedians.reduce((a, b) => a + b, 0) / ROWS;
  const rVar = ((rMax - rMin) / avg) * 100;
  const colVar = colRanges.map(({ min, max }) => ((max - min) / ((max + min) / 2)) * 100);
  return {
    minMargin,
    overflow,
    edgeTouch,
    rowMedianHeights: [rMin, rMax],
    rowVariationPct: Math.round(rVar * 100) / 100,
    colVariationPctMax: Math.round(Math.max(...colVar) * 100) / 100,
    colVariationPct: colVar.map((v) => Math.round(v * 100) / 100),
    colHeightRange: colRanges,
  };
}

function scanFinal(rgba) {
  let pink = 0;
  let strongPink = 0;
  let maxPink = 0;
  let zero = 0;
  let semi = 0;
  for (let i = 0; i < rgba.length; i += 4) {
    if (rgba[i + 3] === 0) { zero++; continue; }
    if (rgba[i + 3] < 255) semi++;
    const m = (Math.min(rgba[i], rgba[i + 2]) - rgba[i + 1]) / 255;
    if (m > 0.35) pink++;
    if (m > 0.55) strongPink++;
    if (m > maxPink) maxPink = m;
  }
  return {
    pink, strongPink, maxPink: Math.round(maxPink * 1000) / 1000,
    transparentPct: Math.round((zero / (rgba.length / 4)) * 10000) / 100,
    semiPct: Math.round((semi / (rgba.length / 4)) * 10000) / 100,
  };
}

function alphaEqual(a, b) {
  if (a.length !== b.length) return false;
  for (let i = 3; i < a.length; i += 4) if (a[i] !== b[i]) return false;
  return true;
}

async function buildClip(actor, spec) {
  const cell = actor.cell;
  const srcPath = join(SRC, spec.src);
  const { data, width, height, channels } = await readSheet(srcPath);
  if (width !== spec.frames * cell || height !== ROWS * cell) {
    throw new Error(`${spec.src}: size ${width}x${height} != ${spec.frames * cell}x${ROWS * cell}`);
  }
  const { data: rgba, stats: keyStats } = keyPixels(data, width, height, channels, { threshold: 0.015, deep: 0.1, depth: 3 });
  const cleanup = spec.vesperionClean ? cleanVesperion(rgba, width, cell) : null;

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
  const decodedBottoms = measureBottoms(dec.data, width, cell, spec.frames);
  const decodedGeometry = measureGeometry(dec.data, width, cell, spec.frames);
  const meta = await sharp(outPath).metadata();
  console.log(
    `${spec.out}: ${width}x${height} q${chosen.q} ${(chosen.buf.length / 1048576).toFixed(2)} MiB alphaLossless=${alphaLossless} ` +
      `native=${decodedBottoms.min}-${decodedBottoms.max} (mode ${decodedBottoms.mode}) margin=${decodedGeometry.minMargin} overflow=${decodedGeometry.overflow} ` +
      `rowVar=${decodedGeometry.rowVariationPct}% colVarMax=${decodedGeometry.colVariationPctMax}% pink=${final.pink}/${final.strongPink} maxPink=${final.maxPink}`,
  );
  return {
    actorId: actor.actorId,
    clip: spec.clip,
    src: spec.src,
    out: spec.out,
    file: `art/paket20/${spec.out}`,
    task: spec.task,
    cell,
    frames: spec.frames,
    ticksPerFrame: spec.ticksPerFrame,
    loop: spec.loop,
    width,
    height,
    bytes: chosen.buf.length,
    quality: chosen.q,
    hasAlpha: Boolean(meta.hasAlpha),
    alphaLossless,
    keyStats,
    final,
    nativeBaseline: decodedBottoms.mode,
    nativeMin: decodedBottoms.min,
    nativeMax: decodedBottoms.max,
    emptyCells: decodedBottoms.empty,
    geometry: decodedGeometry,
    cleanup,
  };
}

function manifestFrom(results) {
  const actors = {};
  for (const actor of BOSSES) {
    const rs = results.filter((r) => r.actorId === actor.actorId);
    if (rs.length === 0) continue;
    const target = actor.targetBaselineFrom
      ? rs.find((r) => r.clip === actor.targetBaselineFrom).nativeBaseline
      : rs[0].nativeBaseline;
    const cell = actor.cell;
    const clips = {};
    for (const spec of actor.clips) {
      const r = rs.find((x) => x.clip === spec.clip);
      if (!r) continue;
      clips[spec.clip] = {
        file: r.file,
        cols: spec.frames,
        rows: ROWS,
        frames: spec.frames,
        ticksPerFrame: spec.ticksPerFrame,
        loop: spec.loop,
        task: spec.task,
        nativeBaseline: r.nativeBaseline,
        baselineShiftY: target - r.nativeBaseline,
        pivot: [cell / 2, r.nativeBaseline + 1],
      };
    }
    actors[actor.actorId] = {
      unit: actor.unit,
      actorId: actor.actorId,
      label: actor.label,
      cell: [cell, cell],
      baseline: target,
      pivot: [cell / 2, target + 1],
      clips,
    };
  }
  return {
    version: 1,
    paket: 20,
    tasks: ['004', '005', '006', '007', '008', '009', '037'],
    actors,
    directions: 16,
    directionOrder: PAKET20_BOSS_DIRECTION_ORDER,
    grid: 'frames across columns, direction down rows (row 0 = S, row 15 = SSE)',
    baselineNote:
      'Art is never shifted. Each clip keeps its native foot row (nativeBaseline); the runtime anchors each clip at nativeBaseline + 1, so its feet sit on the shared ground point. baselineShiftY = baseline - nativeBaseline is the programmatic shift relative to the actor target ground row (Voss/Gorrathul target 391 = 037 corrections; walk is drawn 19 / 3 source px lower relative to that shared frame).',
    source:
      'Ivan paket20 tasks 004-009 (walk) + 037 (Voss/Gorrathul attack/death/hurt); keyed, Vesperion S2/S3 sliver removed and compressed by tools/paket20-c3-build.mjs',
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
  const results = [];
  for (const actor of BOSSES) {
    for (const spec of actor.clips) {
      if (only && spec.out !== only) continue;
      results.push(await buildClip(actor, spec));
    }
  }
  if (!only) {
    const manifest = manifestFrom(results);
    writeFileSync(join(OUT, 'boss-anim.json'), `${JSON.stringify(manifest, null, 2)}\n`);
    console.log(
      `manifest: public/art/paket20/boss-anim.json (${results.length} sheets, ${(results.reduce((a, r) => a + r.bytes, 0) / 1048576).toFixed(2)} MiB total)`,
    );
  }
  if (statsPath) writeFileSync(statsPath, JSON.stringify(results, null, 2));
}

const isMain = process.argv[1]?.replace(/\\/g, '/').endsWith('tools/paket20-c3-build.mjs');
if (isMain) await main();
