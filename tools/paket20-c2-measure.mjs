#!/usr/bin/env node
// Paket 20 Claim 2 — measured alignment of the 14 layer sheets (020-023) against the paket 20
// body sheets (Claim 1), per direction name and frame, on the decoded alpha masks:
//   - baseline mismatch of the armor bottom (+6 shift) vs the body bottom per cell;
//   - horizontal offset of the body feet/armor silhouette centers;
//   - armor-vs-body silhouette overlap (IoU) per cell;
//   - sword grip / shield boss anchor (layer bbox / alpha-weighted pivot) vs body silhouette:
//     how far the right-hand / left-hand anchor of the body (best estimate) is from the layer
//     anchor.
// Also writes composite QA contact sheets (body + armor + shield + sword, by name, +6 px).
//
// Usage: node tools/paket20-c2-measure.mjs [--json <out.json>] [--qa <dir>]
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ART = join(ROOT, 'public/art/paket20');
const CELL = 320;
const BODY_ORDER = ['S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW', 'N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE'];
const LAYER_ORDER = ['S', 'SSE', 'SE', 'ESE', 'E', 'ENE', 'NE', 'NNE', 'N', 'NNW', 'NW', 'WNW', 'W', 'WSW', 'SW', 'SSW'];
const LAYER_SHIFT_Y = 6;

const arg = (name, fallback) => {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
};

async function load(name) {
  const { data, info } = await sharp(join(ART, name)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, w: info.width, h: info.height };
}

function cellPx(sheet, col, row) {
  return (x, y) => {
    const o = ((row * CELL + y) * sheet.w + col * CELL + x) * 4;
    return o;
  };
}

function maskStats(sheet, col, row, shiftY = 0) {
  let count = 0;
  let sx = 0;
  let sy = 0;
  let minX = 1e9;
  let maxX = -1;
  let minY = 1e9;
  let maxY = -1;
  let bottom = -1;
  const px = cellPx(sheet, col, row);
  for (let y = 0; y < CELL; y++) {
    for (let x = 0; x < CELL; x++) {
      const o = px(x, y);
      if (sheet.data[o + 3] >= 128) {
        const yy = y - shiftY;
        count++;
        sx += x;
        sy += yy;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (yy < minY) minY = yy;
        if (yy > maxY) maxY = yy;
        if (yy > bottom) bottom = yy;
      }
    }
  }
  return { count, cx: count ? sx / count : NaN, cy: count ? sy / count : NaN, minX, maxX, minY, maxY, bottom, w: maxX - minX + 1, h: maxY - minY + 1 };
}

function overlap(a, ac, ar, asy, b, bc, br, bsy) {
  let inter = 0;
  let uni = 0;
  const pa = cellPx(a, ac, ar);
  const pb = cellPx(b, bc, br);
  for (let y = 0; y < CELL; y++) {
    for (let x = 0; x < CELL; x++) {
      const ya = y + asy;
      const yb = y + bsy;
      const A = ya >= 0 && ya < CELL && a.data[pa(x, ya) + 3] >= 128;
      const B = yb >= 0 && yb < CELL && b.data[pb(x, yb) + 3] >= 128;
      if (A || B) uni++;
      if (A && B) inter++;
    }
  }
  return uni ? inter / uni : NaN;
}

const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
const r1 = (v) => Math.round(v * 10) / 10;

/** Distance (px) from every pixel of a body cell to the nearest body silhouette pixel (city-block BFS). */
function bodyDistField(sheet, col, row) {
  const px = cellPx(sheet, col, row);
  const dist = new Int16Array(CELL * CELL).fill(9999);
  const queue = new Int32Array(CELL * CELL);
  let head = 0;
  let tail = 0;
  for (let y = 0; y < CELL; y++) {
    for (let x = 0; x < CELL; x++) {
      if (sheet.data[px(x, y) + 3] >= 128) {
        dist[y * CELL + x] = 0;
        queue[tail++] = y * CELL + x;
      }
    }
  }
  while (head < tail) {
    const cur = queue[head++];
    const cx = cur % CELL;
    const cy = (cur - cx) / CELL;
    const d = dist[cur] + 1;
    if (cx > 0 && dist[cur - 1] > d) { dist[cur - 1] = d; queue[tail++] = cur - 1; }
    if (cx < CELL - 1 && dist[cur + 1] > d) { dist[cur + 1] = d; queue[tail++] = cur + 1; }
    if (cy > 0 && dist[cur - CELL] > d) { dist[cur - CELL] = d; queue[tail++] = cur - CELL; }
    if (cy < CELL - 1 && dist[cur + CELL] > d) { dist[cur + CELL] = d; queue[tail++] = cur + CELL; }
  }
  return dist;
}

/** Layer footprint vs body silhouette: overlap share of the layer, min gap to the body. */
function layerVsBody(layerSheet, col, row, shiftY, distField) {
  const px = cellPx(layerSheet, col, row);
  let area = 0;
  let onBody = 0;
  let minGap = 9999;
  for (let y = 0; y < CELL; y++) {
    const yy = y - shiftY;
    if (yy < 0 || yy >= CELL) continue;
    for (let x = 0; x < CELL; x++) {
      if (layerSheet.data[px(x, y) + 3] < 128) continue;
      area++;
      const d = distField[yy * CELL + x];
      if (d === 0) onBody++;
      if (d < minGap) minGap = d;
    }
  }
  return { area, onBody, share: area ? onBody / area : NaN, minGap };
}

async function main() {
  const jsonPath = arg('json', null);
  const qaDir = arg('qa', null);
  const body = {};
  for (const sex of ['male', 'female']) {
    const tag = sex === 'male' ? 'hero' : 'heroine';
    body[sex] = {};
    for (const clip of ['walk', 'run', 'attack', 'idle']) body[sex][clip] = await load(`${tag}-${clip}.webp`);
  }
  const layers = {};
  for (const sex of ['male', 'female']) {
    const tag = sex === 'male' ? 'hero' : 'heroine';
    layers[sex] = {};
    for (const [slot, clips] of [['armor', ['walk', 'run']], ['sword', ['walk', 'run', 'attack']], ['shield', ['walk', 'run']]]) {
      layers[sex][slot] = {};
      for (const clip of clips) layers[sex][slot][clip] = await load(`${tag}-${slot}-${clip}.webp`);
    }
  }
  const out = { shiftY: LAYER_SHIFT_Y, bodyOrder: BODY_ORDER, layerOrder: LAYER_ORDER, perSheet: {}, summary: {} };

  const report = (key, perDir) => {
    // perDir: array of {label, frame, baseDiff, dxCenter, iou, swordDx, swordDy, shieldDx, shieldDy}
    const gather = (k) => perDir.map((p) => p[k]).filter((v) => Number.isFinite(v));
    const abs = (a) => Math.abs(a);
    const s = {
      cells: perDir.length,
      baseDiffAbsMax: Math.max(...gather('baseDiff').map(abs)),
      baseDiffAbsMean: r1(mean(gather('baseDiff').map(abs))),
      baseDiffByDir: {},
      armorCenterDxAbsMean: null,
      armorIouMin: null,
      armorIouMean: null,
    };
    for (const label of LAYER_ORDER) {
      const rows = perDir.filter((p) => p.label === label && p.armorBottom !== null);
      if (!rows.length) continue;
      s.baseDiffByDir[label] = {
        min: Math.min(...rows.map((p) => p.baseDiff)),
        max: Math.max(...rows.map((p) => p.baseDiff)),
      };
    }
    if (gather('armorDx').length) {
      s.armorCenterDxAbsMean = r1(mean(gather('armorDx').map(abs)));
      s.armorCenterDxAbsMax = r1(Math.max(...gather('armorDx').map(abs)));
      s.armorIouMin = Math.round(Math.min(...gather('armorIou')) * 1000) / 1000;
      s.armorIouMean = Math.round(mean(gather('armorIou')) * 1000) / 1000;
    }
    if (gather('swordGripDx').length) {
      s.swordGripDxAbsMean = r1(mean(gather('swordGripDx').map(abs)));
      s.swordGripDxAbsMax = r1(Math.max(...gather('swordGripDx').map(abs)));
      s.swordGripDyAbsMean = r1(mean(gather('swordGripDy').map(abs)));
      s.swordGripDyAbsMax = r1(Math.max(...gather('swordGripDy').map(abs)));
      s.swordOnBodyShareMean = Math.round(mean(gather('swordOnBodyShare')) * 1000) / 1000;
      s.swordZeroOverlapCells = gather('swordGap').filter((g) => g > 0).length;
      s.swordGapMax = Math.max(...gather('swordGap'));
      s.swordGapMean = r1(mean(gather('swordGap')));
    }
    if (gather('shieldDx').length) {
      s.shieldDxAbsMean = r1(mean(gather('shieldDx').map(abs)));
      s.shieldDxAbsMax = r1(Math.max(...gather('shieldDx').map(abs)));
      s.shieldDyAbsMean = r1(mean(gather('shieldDy').map(abs)));
      s.shieldDyAbsMax = r1(Math.max(...gather('shieldDy').map(abs)));
      s.shieldOnBodyShareMean = Math.round(mean(gather('shieldOnBodyShare')) * 1000) / 1000;
      s.shieldZeroOverlapCells = gather('shieldGap').filter((g) => g > 0).length;
      s.shieldGapMax = Math.max(...gather('shieldGap'));
      s.shieldGapMean = r1(mean(gather('shieldGap')));
    }
    out.summary[key] = s;
    out.perSheet[key] = perDir;
  };

  // Expected hand anchors used by the layer generator (task 022 / 023, paket 19 body baseline
  // 300): female right hand x = center +/- 50, walk y=150, run y=136, attack (not specified:
  // same attack pivot rows in the sheet, roughly y=150..); male x = 56, walk 154, run 140.
  // Shield: female center x = center -/+ 50, walk y=140; male 56, y=144 (run ~14 px higher).
  const handAnchor = (sex, clip) => {
    const side = sex === 'female' ? 50 : 56;
    return { side, walkY: sex === 'female' ? 150 : 154, runY: sex === 'female' ? 136 : 140, shieldWalkY: sex === 'female' ? 140 : 144, shieldRunY: sex === 'female' ? 126 : 130, clip };
  };

  for (const sex of ['male', 'female']) {
    for (const clip of ['walk', 'attack']) {
      const per = [];
      const frames = clip === 'attack' ? 4 : 8;
      for (const label of LAYER_ORDER) {
        const lr = LAYER_ORDER.indexOf(label);
        const br = BODY_ORDER.indexOf(label);
        const bsheet = body[sex][clip];
        for (let f = 0; f < frames; f++) {
          const bm = maskStats(bsheet, f, br, 0);
          const armorSheet = layers[sex].armor[clip];
          const am = armorSheet ? maskStats(armorSheet, f, lr, -LAYER_SHIFT_Y) : null;
          const row = { label, frame: f, bodyBottom: bm.bottom, armorBottom: am ? am.bottom : null, baseDiff: am ? am.bottom - bm.bottom : 0 };
          if (clip !== 'attack' && layers[sex].shield[clip]) {
            row.armorDx = (am.cx - bm.cx);
            row.armorIou = overlap(armorSheet, f, lr, -LAYER_SHIFT_Y, bsheet, f, br, 0);
            const sw = maskStats(layers[sex].sword[clip], f, lr, -LAYER_SHIFT_Y);
            const sh = maskStats(layers[sex].shield[clip], f, lr, -LAYER_SHIFT_Y);
            const a = handAnchor(sex, clip);
            // Layer generator anchors: body center x = 160; right hand = 160 + side, left = 160 - side.
            // Sword grip is its pivot at 82% from tip: impossible to recover exactly from bbox, so
            // use a proxy: nearest-distance from the body silhouette edge to the layer bbox is NOT
            // needed; instead compare layer bbox center with the expected hand anchor and compare
            // the body silhouette's right/left extreme at hand height (y=150..154 + shifted +6
            // in layer coordinates -> compare in body coords).
            // Body arm region: rows y in [walkY-30, walkY+35] (at native body baseline 306 the hand
            // is ~6 px lower: y+6). Right hand = body silhouette max x in that band (S-facing) or
            // the bbox extreme; left hand = min x. This is a silhouette estimate of where the
            // hands are, reported with direction-awareness (for E/W profiles the near arm).
            const bodyHandBand = (kind) => {
              const px = cellPx(bsheet, f, br);
              const y0 = (a.walkY + 6) - 30;
              const y1 = (a.walkY + 6) + 35;
              let minX = 1e9;
              let maxX = -1;
              let count = 0;
              for (let y = Math.max(0, y0); y < Math.min(CELL, y1); y++) {
                for (let x = 0; x < CELL; x++) {
                  if (bsheet.data[px(x, y) + 3] >= 128) {
                    count++;
                    if (x < minX) minX = x;
                    if (x > maxX) maxX = x;
                  }
                }
              }
              void kind;
              return { minX, maxX, count };
            };
            const band = bodyHandBand('both');
            row.swordBoxCx = sw.cx;
            row.shieldBoxCx = sh.cx;
            row.layerSwordCy = sw.cy;
            row.layerShieldCy = sh.cy;
            row.bodyBandMinX = band.minX;
            row.bodyBandMaxX = band.maxX;
            // expected hand x in body coords: right = 160 + side, left = 160 - side
            row.swordGripDx = sw.cx - (160 + a.side);
            row.shieldDx = sh.cx - (160 - a.side);
            row.swordGripDy = sw.cy - a.walkY;
            row.shieldDy = sh.cy - a.shieldWalkY;
            const dist = bodyDistField(bsheet, f, br);
            const swv = layerVsBody(layers[sex].sword[clip], f, lr, -LAYER_SHIFT_Y, dist);
            const shv = layerVsBody(layers[sex].shield[clip], f, lr, -LAYER_SHIFT_Y, dist);
            row.swordOnBodyShare = swv.share;
            row.swordGap = swv.minGap;
            row.shieldOnBodyShare = shv.share;
            row.shieldGap = shv.minGap;
          }
          per.push(row);
        }
      }
      report(`${sex}-${clip}`, per);
    }
  }

  // Composite QA sheets: for each sex, 4 directions x 3 frames for walk and run + attack.
  if (qaDir) {
    mkdirSync(qaDir, { recursive: true });
    const dirs = ['S', 'E', 'N', 'W', 'SE', 'SW'];
    for (const sex of ['male', 'female']) {
      const tag = sex === 'male' ? 'hero' : 'heroine';
      for (const clip of ['walk', 'run', 'attack']) {
        const cols = clip === 'attack' ? [0, 1, 2, 3] : [0, 2, 4, 6];
        const W = cols.length * CELL;
        const H = dirs.length * CELL;
        const buf = Buffer.alloc(W * H * 4);
        // dark grey background
        for (let i = 0; i < buf.length; i += 4) {
          buf[i] = 46; buf[i + 1] = 52; buf[i + 2] = 58; buf[i + 3] = 255;
        }
        const cellBuf = (sheet, col, row, shiftY) => {
          const out = Buffer.alloc(CELL * CELL * 4);
          const px = cellPx(sheet, col, row);
          for (let y = 0; y < CELL; y++) {
            for (let x = 0; x < CELL; x++) {
              const o = px(x, y);
              const a = sheet.data[o + 3];
              if (!a) continue;
              const ty = y + shiftY;
              if (ty < 0 || ty >= CELL) continue;
              const to = (ty * CELL + x) * 4;
              out[to] = sheet.data[o]; out[to + 1] = sheet.data[o + 1]; out[to + 2] = sheet.data[o + 2]; out[to + 3] = 255;
            }
          }
          return out;
        };
        const over = (dst, src) => {
          for (let i = 0; i < dst.length; i += 4) {
            if (!src[i + 3]) continue;
            dst[i] = src[i]; dst[i + 1] = src[i + 1]; dst[i + 2] = src[i + 2];
          }
        };
        for (let di = 0; di < dirs.length; di++) {
          const label = dirs[di];
          const lr = LAYER_ORDER.indexOf(label);
          const br = BODY_ORDER.indexOf(label);
          for (let ci = 0; ci < cols.length; ci++) {
            const f = cols[ci];
            const cell = cellBuf(body[sex][clip], f, br, 0);
            if (layers[sex].shield[clip]) over(cell, cellBuf(layers[sex].shield[clip], f, lr, LAYER_SHIFT_Y));
            if (layers[sex].armor[clip]) over(cell, cellBuf(layers[sex].armor[clip], f, lr, LAYER_SHIFT_Y));
            over(cell, cellBuf(layers[sex].sword[clip], f, lr, LAYER_SHIFT_Y));
            for (let y = 0; y < CELL; y++) {
              for (let x = 0; x < CELL; x++) {
                const so = (y * CELL + x) * 4;
                const to = ((di * CELL + y) * W + ci * CELL + x) * 4;
                buf[to] = cell[so]; buf[to + 1] = cell[so + 1]; buf[to + 2] = cell[so + 2];
              }
            }
          }
        }
        const name = join(qaDir, `paket20-c2-${tag}-${clip}-composite.png`);
        await sharp(buf, { raw: { width: W, height: H, channels: 4 } }).png({ compressionLevel: 9 }).toFile(name);
      }
    }
  }

  if (jsonPath) writeFileSync(jsonPath, JSON.stringify(out, null, 1));
  const lines = [];
  for (const [k, s] of Object.entries(out.summary)) {
    lines.push(`${k}: cells=${s.cells} baseDiffAbsMax=${s.baseDiffAbsMax} baseDiffAbsMean=${s.baseDiffAbsMean} ` +
      (s.armorCenterDxAbsMean !== null ? `armorDxMean=${s.armorCenterDxAbsMean} armorDxMax=${s.armorCenterDxAbsMax} armorIou min/mean=${s.armorIouMin}/${s.armorIouMean} ` : '') +
      (s.swordGripDxAbsMean !== undefined ? `swordDx mean/max=${s.swordGripDxAbsMean}/${s.swordGripDxAbsMax} dy mean/max=${s.swordGripDyAbsMean}/${s.swordGripDyAbsMax} swordOnBody=${s.swordOnBodyShareMean} zeroOverlap=${s.swordZeroOverlapCells} gapMean/Max=${s.swordGapMean}/${s.swordGapMax} ` : '') +
      (s.shieldDxAbsMean !== undefined ? `shieldDx mean/max=${s.shieldDxAbsMean}/${s.shieldDxAbsMax} dy mean/max=${s.shieldDyAbsMean}/${s.shieldDyAbsMax} shieldOnBody=${s.shieldOnBodyShareMean} zeroOverlap=${s.shieldZeroOverlapCells} gapMean/Max=${s.shieldGapMean}/${s.shieldGapMax}` : ''));
  }
  console.log(lines.join('\n'));
}

await main();
