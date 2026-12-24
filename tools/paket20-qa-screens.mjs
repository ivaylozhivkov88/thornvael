#!/usr/bin/env node
// Paket 20 Claim 0 QA screenshots:
//  1) keying test of paket20-001-female-walk.webp via tools/paket19-keying.mjs (composite + 3 closeups)
//  2) E/S contact strips decoded from Ivan's original GIFs for the 8 audited characters
// Usage: node tools/paket20-qa-screens.mjs [originalsDir] [outDir]
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';
import { keyPixels, readSheet } from './paket19-keying.mjs';

const ORIGINALS = process.argv[2] || 'D:\\downloads\\_paket20-orig';
const OUT = process.argv[3] || 'docs/screenshots';
const KEY_SHEET = 'paket20-001-female-walk.webp';
const CELL = 320;

const CHARS = [
  { key: 'hero-female', title: 'Героиня — walk (задача 001)', base: 'paket20-001-female-walk' },
  { key: 'hero-male', title: 'Герой — walk (задача 002)', base: 'paket20-002-male-walk' },
  { key: 'morvessa', title: 'Morvessa — walk (задача 004)', base: 'paket20-004-morvessa-walk' },
  { key: 'velen', title: 'Velen — walk (задача 005)', base: 'paket20-005-velen-walk' },
  { key: 'voss', title: 'Matriarch Voss — walk (задача 006)', base: 'paket20-006-voss-walk' },
  { key: 'gorrathul', title: 'Gorrathul — walk (задача 007)', base: 'paket20-007-gorrathul-walk' },
  { key: 'vesperion', title: 'Vesperion — walk (задача 008)', base: 'paket20-008-vesperion-walk' },
  { key: 'ashkarath', title: 'Ashkarath — walk (задача 009)', base: 'paket20-009-ashkarath-walk' },
];

const g = (v) => Math.max(0, Math.min(255, Math.round(v)));

function fill(buf, W, H, r, gg, b) {
  for (let i = 0; i < W * H; i++) {
    buf[i * 4] = r;
    buf[i * 4 + 1] = gg;
    buf[i * 4 + 2] = b;
    buf[i * 4 + 3] = 255;
  }
}

function checker(buf, W, H, x0, y0, w, h, a = 34, b = 44, tile = 16) {
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const px = x0 + x;
      const py = y0 + y;
      if (px < 0 || py < 0 || px >= W || py >= H) continue;
      const v = (Math.floor(x / tile) + Math.floor(y / tile)) % 2 === 0 ? a : b;
      const o = (py * W + px) * 4;
      buf[o] = v;
      buf[o + 1] = v + 2;
      buf[o + 2] = v + 6;
      buf[o + 3] = 255;
    }
  }
}

function overlayRgba(buf, W, H, src, sw, sh, dx, dy, scale = 1) {
  for (let y = 0; y < sh; y++) {
    for (let x = 0; x < sw; x++) {
      const px = dx + x * scale;
      const py = dy + y * scale;
      if (px < 0 || py < 0 || px >= W || py >= H) continue;
      const so = (y * sw + x) * 4;
      const a = src[so + 3] / 255;
      if (a === 0) continue;
      for (let yy = 0; yy < scale; yy++) {
        for (let xx = 0; xx < scale; xx++) {
          const qx = px + xx;
          const qy = py + yy;
          if (qx < 0 || qy < 0 || qx >= W || qy >= H) continue;
          const o = (qy * W + qx) * 4;
          buf[o] = g(src[so] * a + buf[o] * (1 - a));
          buf[o + 1] = g(src[so + 1] * a + buf[o + 1] * (1 - a));
          buf[o + 2] = g(src[so + 2] * a + buf[o + 2] * (1 - a));
          buf[o + 3] = 255;
        }
      }
    }
  }
}

function cropRgba(rgba, sheetW, sx, sy, w, h) {
  const out = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const so = ((sy + y) * sheetW + (sx + x)) * 4;
      const o = (y * w + x) * 4;
      out[o] = rgba[so];
      out[o + 1] = rgba[so + 1];
      out[o + 2] = rgba[so + 2];
      out[o + 3] = rgba[so + 3];
    }
  }
  return out;
}

function svgText(W, H, parts) {
  const body = parts
    .map(
      ([x, y, text, size, fill, weight]) =>
        `<text x="${x}" y="${y}" fill="${fill || '#e8ecf2'}" font-family="Segoe UI, Arial, sans-serif" font-size="${size}" font-weight="${weight || 600}">${text}</text>`,
    )
    .join('');
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${body}</svg>`);
}

async function saveWithLabels(rgbBuf, W, H, labels, file) {
  const img = sharp(rgbBuf, { raw: { width: W, height: H, channels: 4 } });
  if (labels.length) await img.composite([{ input: svgText(W, H, labels), top: 0, left: 0 }]);
  await img.png({ compressionLevel: 9 }).toFile(file);
}

// ---------- 1) Keying test on female walk ----------
const { data, width, height, channels } = await readSheet(`${ORIGINALS}/${KEY_SHEET}`);
const keyed = keyPixels(data, width, height, channels, {});
const rgba = keyed.data;
const E_ROW = 12;
const S_ROW = 0;
const FRAMES = [0, 2, 4, 6];

mkdirSync(OUT, { recursive: true });

// 1a) composite: S row on dark, E row on checkerboard
{
  const W = 4 * CELL;
  const H = 2 * (28 + CELL) + 12;
  const buf = Buffer.alloc(W * H * 4);
  fill(buf, W, H, 18, 20, 26);
  const putRow = (row, y0, onChecker) => {
    if (onChecker) checker(buf, W, H, 0, y0, W, CELL);
    for (let c = 0; c < 4; c++) {
      const frame = FRAMES[c];
      const crop = cropRgba(rgba, width, frame * CELL, row * CELL, CELL, CELL);
      overlayRgba(buf, W, H, crop, CELL, CELL, c * CELL, y0, 1);
    }
  };
  const yTop = 28;
  const yBot = 28 + CELL + 28;
  putRow(S_ROW, yTop, false);
  putRow(E_ROW, yBot, true);
  const captions = [
    [8, 19, `Paket 20 Claim 0 keying QA — ${KEY_SHEET} (paket19-keying.mjs)`, 14, '#e8ecf2', 700],
    [8, yTop + CELL + 19, 'S row — frames 1,3,5,7 on dark #12141a', 13, '#a9c7e8', 600],
    [330, yTop + CELL + 19, 'E row below — frames 1,3,5,7 on checkerboard', 13, '#a9c7e8', 400],
  ];
  await saveWithLabels(buf, W, H, captions, `${OUT}/paket20-c0-keying-composite.png`);
}

// 1b) 5x nearest closeups from E row frame 1 (cell 320): head/shoulder, arms, legs/feet
function closeup(name, sx, sy, cw, ch, scale, useChecker, caption) {
  const crop = cropRgba(rgba, width, sx, sy, cw, ch);
  const W = cw * scale;
  const H = ch * scale + 24;
  const buf = Buffer.alloc(W * H * 4);
  fill(buf, W, H, 16, 18, 24);
  if (useChecker) checker(buf, W, H, 0, 24, W, H - 24, 30, 42, 16);
  else checker(buf, W, H, 0, 24, W, H - 24, 19, 23, 1000);
  overlayRgba(buf, W, H, crop, cw, ch, 0, 24, scale);
  const labels = [[8, 17, caption, 13, '#e8ecf2', 700]];
  return saveWithLabels(buf, W, H, labels, `${OUT}/${name}`);
}

const eBaseX = 0;
const eBaseY = E_ROW * CELL;
await closeup(
  'paket20-c0-keying-closeup-head.png',
  eBaseX + 70,
  eBaseY + 10,
  180,
  130,
  5,
  false,
  'E frame 1 — head/shoulder, 5x nearest, dark bg (cell 320, crop 70,10 180x130)',
);
await closeup(
  'paket20-c0-keying-closeup-arms.png',
  eBaseX + 28,
  eBaseY + 105,
  225,
  130,
  4,
  false,
  'E frame 1 — arms/braid/torso, 4x nearest, dark bg (crop 28,105 225x130)',
);
await closeup(
  'paket20-c0-keying-closeup-legs.png',
  eBaseX + 25,
  eBaseY + 208,
  270,
  112,
  4,
  true,
  'E frame 1 — legs/feet, 4x nearest, checkerboard (crop 25,208 270x112)',
);

// ---------- 2) GIF contact strips ----------
function gifFrameRgba(rgb, width, height, channels) {
  const out = Buffer.alloc(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    const o = i * channels;
    const r = rgb[o];
    const gg = rgb[o + 1];
    const b = rgb[o + 2];
    const m = Math.max(0, Math.min(1, (Math.min(r, b) - gg) / 255));
    const q = i * 4;
    if (m >= 0.9) {
      out[q] = out[q + 1] = out[q + 2] = out[q + 3] = 0;
      continue;
    }
    if (m <= 0.02) {
      out[q] = r;
      out[q + 1] = gg;
      out[q + 2] = b;
      out[q + 3] = 255;
      continue;
    }
    const a = 1 - m;
    const inv = 1 / a;
    out[q] = g((r - m * 255) * inv);
    out[q + 1] = g(gg * inv);
    out[q + 2] = g((b - m * 255) * inv);
    out[q + 3] = Math.round(a * 255);
  }
  return out;
}

async function decodeGif(path) {
  const meta = await sharp(path, { animated: true }).metadata();
  const pages = meta.pages || 1;
  const frames = [];
  for (let f = 0; f < pages; f++) {
    const { data, info } = await sharp(path, { page: f }).raw().toBuffer({ resolveWithObject: true });
    frames.push({ data, channels: info.channels });
  }
  return { frames, width: meta.width, pageH: meta.pageHeight || meta.height, pages, delays: meta.delay || [], loop: meta.loop };
}

async function tileFromFrame(rgbaFrame, cell, tile, bgA, bgB) {
  // Composite over a neutral dark checker at cell resolution, then resize to tile.
  const buf = Buffer.alloc(cell * cell * 4);
  for (let y = 0; y < cell; y++) {
    for (let x = 0; x < cell; x++) {
      const v = (Math.floor(x / 24) + Math.floor(y / 24)) % 2 === 0 ? bgA : bgB;
      const o = (y * cell + x) * 4;
      const s = rgbaFrame ? (y * cell + x) * 4 : -1;
      if (s >= 0 && rgbaFrame[s + 3] > 0) {
        const a = rgbaFrame[s + 3] / 255;
        buf[o] = g(rgbaFrame[s] * a + v * (1 - a));
        buf[o + 1] = g(rgbaFrame[s + 1] * a + v * (1 - a));
        buf[o + 2] = g(rgbaFrame[s + 2] * a + v * (1 - a));
      } else {
        buf[o] = v;
        buf[o + 1] = v + 1;
        buf[o + 2] = v + 4;
      }
      buf[o + 3] = 255;
    }
  }
  return sharp(buf, { raw: { width: cell, height: cell, channels: 4 } }).resize(tile, tile, {
    fit: 'fill',
    kernel: 'lanczos3',
  }).raw().toBuffer();
}

const TILE = 192;
const LABEL_W = 70;
const PAD = 12;
const TOP = 46;
const GAP = 26;
const gifReport = [];

for (const ch of CHARS) {
  const gifs = {};
  for (const dir of ['E', 'S']) {
    const path = `${ORIGINALS}/${ch.base}-${dir}.gif`;
    const gif = await decodeGif(path);
    gifs[dir] = gif;
    gifReport.push({
      file: `${ch.base}-${dir}.gif`,
      width: gif.width,
      pageHeight: gif.pageH,
      pages: gif.pages,
      delaysMs: [...new Set(gif.delays)],
      loop: gif.loop,
    });
  }
  const cell = gifs.E.width;
  const W = LABEL_W + 8 * TILE + PAD;
  const H = TOP + 2 * (TILE + GAP) + PAD;
  const buf = Buffer.alloc(W * H * 4);
  fill(buf, W, H, 14, 16, 22);
  const rowY = [TOP, TOP + TILE + GAP];
  const labels = [[12, 26, ch.title, 17, '#e8ecf2', 700]];
  for (let ri = 0; ri < 2; ri++) {
    const dir = ['E', 'S'][ri];
    const gif = gifs[dir];
    const y0 = rowY[ri];
    labels.push([10, y0 + Math.round(TILE / 2) + 5, dir, 18, '#9fc3ea', 700]);
    for (let f = 0; f < 8; f++) {
      const frame = gif.frames[f];
      const rgbaFrame = gifFrameRgba(frame.data, gif.width, gif.pageH, frame.channels);
      const tileRgb = await tileFromFrame(rgbaFrame, cell, TILE, 26, 34);
      const x0 = LABEL_W + f * TILE;
      for (let y = 0; y < TILE; y++) {
        for (let x = 0; x < TILE; x++) {
          const so = (y * TILE + x) * 4;
          const o = ((y0 + y) * W + (x0 + x)) * 4;
          buf[o] = tileRgb[so];
          buf[o + 1] = tileRgb[so + 1];
          buf[o + 2] = tileRgb[so + 2];
          buf[o + 3] = 255;
        }
      }
      // tile border
      for (let y = 0; y < TILE; y++) {
        for (const x of [x0, x0 + TILE - 1]) {
          const o = ((y0 + y) * W + x) * 4;
          buf[o] = 58;
          buf[o + 1] = 64;
          buf[o + 2] = 76;
        }
      }
      for (let x = 0; x < TILE; x++) {
        for (const y of [y0, y0 + TILE - 1]) {
          const o = (y * W + (x0 + x)) * 4;
          buf[o] = 58;
          buf[o + 1] = 64;
          buf[o + 2] = 76;
        }
      }
      labels.push([x0 + 7, y0 + 19, `${dir}${f + 1}`, 14, '#f4d27a', 700]);
      labels.push([x0 + 7, y0 + TILE - 8, `${gif.delays[f] ?? 100} ms`, 11, '#c2cad6', 400]);
    }
  }
  await saveWithLabels(buf, W, H, labels, `${OUT}/paket20-c0-walk-${ch.key}.png`);
}

console.log(
  JSON.stringify(
    {
      keying: {
        sheet: KEY_SHEET,
        ...keyed.stats,
        outputs: [
          'paket20-c0-keying-composite.png',
          'paket20-c0-keying-closeup-head.png',
          'paket20-c0-keying-closeup-arms.png',
          'paket20-c0-keying-closeup-legs.png',
        ],
      },
      gifs: gifReport,
      contactStrips: CHARS.map((c) => `paket20-c0-walk-${c.key}.png`),
    },
    null,
    2,
  ),
);
