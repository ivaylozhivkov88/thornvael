#!/usr/bin/env node
// Paket 19 Claim 1 QA: before/after contact sheets for the four Voss sheets with the shared
// baseline drawn. Output: docs/screenshots/paket19-c1-baseline-before-after-<clip>.png
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import { keyPixels, readSheet } from './paket19-keying.mjs';
import {
  VOSS_BASELINE,
  VOSS_CELL,
  VOSS_SHEETS,
  measureKeyed,
  normalizeKeyed,
} from './paket19-voss-normalize.mjs';

const ORIG = 'D:/downloads/_paket19-orig';
const OUT = 'docs/screenshots';
const DIR_ROWS = [
  ['S', 0],
  ['W', 4],
  ['N', 8],
  ['E', 12],
];
const S = 0.3; // 400px cell -> 120px tile
const TILE = Math.round(VOSS_CELL * S);
const PAD = 10;
const LABEL_W = 54;
const HEADER = 30;

function panel(rgba, width, cols, clip) {
  const W = LABEL_W + cols * TILE + PAD;
  const H = HEADER + DIR_ROWS.length * (TILE + PAD) + PAD;
  const buf = Buffer.alloc(W * H * 4);
  for (let i = 0; i < W * H; i++) {
    buf[i * 4] = 26;
    buf[i * 4 + 1] = 29;
    buf[i * 4 + 2] = 36;
    buf[i * 4 + 3] = 255;
  }
  const set = (x, y, r, g, b) => {
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const o = (y * W + x) * 4;
    buf[o] = r;
    buf[o + 1] = g;
    buf[o + 2] = b;
    buf[o + 3] = 255;
  };
  for (let di = 0; di < DIR_ROWS.length; di++) {
    const [, row] = DIR_ROWS[di];
    const ty = HEADER + di * (TILE + PAD);
    // tile box + checker background
    for (let y = 0; y < TILE; y++) {
      for (let x = 0; x < cols * TILE; x++) {
        const c = ((x / TILE) | 0) + ((y / TILE) | 0);
        const v = c % 2 === 0 ? 38 : 44;
        set(LABEL_W + x, ty + y, v, v + 2, v + 6);
      }
    }
    for (let c = 0; c < cols; c++) {
      const ox = LABEL_W + c * TILE;
      for (let y = 0; y < TILE; y++) {
        const sy = Math.min(VOSS_CELL - 1, Math.floor(y / S));
        for (let x = 0; x < TILE; x++) {
          const sx = Math.min(VOSS_CELL - 1, Math.floor(x / S));
          const o = ((row * VOSS_CELL + sy) * width + c * VOSS_CELL + sx) * 4;
          const a = rgba[o + 3] / 255;
          if (a === 0) continue;
          set(ox + x, ty + y, Math.round(rgba[o] * a + buf[(ty + y) * W * 4 + (ox + x) * 4] * (1 - a)),
            Math.round(rgba[o + 1] * a + buf[((ty + y) * W + ox + x) * 4 + 1] * (1 - a)),
            Math.round(rgba[o + 2] * a + buf[((ty + y) * W + ox + x) * 4 + 2] * (1 - a)));
        }
      }
      // frame separator
      for (let y = 0; y < TILE; y++) set(ox, ty + y, 60, 64, 72);
    }
    // baseline: bottom edge of row VOSS_BASELINE (0-based) = (VOSS_BASELINE+1)*S
    const by = ty + Math.round((VOSS_BASELINE + 1) * S);
    for (let x = LABEL_W; x < LABEL_W + cols * TILE; x++) set(x, by, 255, 64, 64);
    for (let x = LABEL_W; x < LABEL_W + cols * TILE; x += 4) set(x, by + 1, 255, 64, 64);
    // direction tick label area
    for (let y = TILE + 4; y < TILE + 8; y++) for (let x = 4; x < LABEL_W - 4; x++) set(x, ty + y, 120, 140, 160);
  }
  return { buf, W, H };
}

function overlaySvg(W, H, title, labels) {
  const parts = [`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">`];
  parts.push(`<text x="8" y="20" fill="#e8ecf2" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="700">${title}</text>`);
  for (const [x, y, t, col] of labels) {
    parts.push(`<text x="${x}" y="${y}" fill="${col ?? '#c8d0dc'}" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="700">${t}</text>`);
  }
  parts.push('</svg>');
  return Buffer.from(parts.join(''));
}

mkdirSync(OUT, { recursive: true });
for (const sheet of VOSS_SHEETS) {
  const { data, width, height, channels } = await readSheet(`${ORIG}/${sheet.file}`);
  const { data: rgba } = keyPixels(data, width, height, channels, {});
  const cells = measureKeyed(rgba, width, sheet.cols);
  const { out } = normalizeKeyed(rgba, width, height, sheet.cols, cells);
  const before = panel(rgba, width, sheet.cols, sheet.clip);
  const after = panel(out, width, sheet.cols, sheet.clip);
  const W = Math.max(before.W, after.W, 430);
  const GAP = 26;
  const H = 26 + before.H + 14 + after.H + 8;
  const canvas = Buffer.alloc(W * H * 4);
  for (let i = 0; i < W * H; i++) {
    canvas[i * 4] = 16;
    canvas[i * 4 + 1] = 18;
    canvas[i * 4 + 2] = 24;
    canvas[i * 4 + 3] = 255;
  }
  const blit = (p, oy) => {
    for (let y = 0; y < p.H; y++) p.buf.copy(canvas, ((oy + y) * W + 0) * 4, y * p.W * 4, (y + 1) * p.W * 4);
  };
  blit(before, 26);
  blit(after, 26 + before.H + 14);
  // direction labels left of each row
  const labels = [];
  for (let di = 0; di < DIR_ROWS.length; di++) {
    const yb = 26 + HEADER + di * (TILE + PAD) + Math.round(TILE / 2) + 4;
    labels.push([8, yb, DIR_ROWS[di][0], '#9fb4cc']);
    labels.push([8, 26 + before.H + 14 + HEADER + di * (TILE + PAD) + Math.round(TILE / 2) + 4, DIR_ROWS[di][0], '#9fb4cc']);
  }
  labels.push([LABEL_W + 4, 26 + 18, 'BEFORE (original keyed) — red = target baseline y=397', '#ff8080']);
  labels.push([LABEL_W + 4, 26 + before.H + 14 + 18, 'AFTER (translated cells) — red = y=397', '#80ff9a']);
  const svg = overlaySvg(W, H, `Voss ${sheet.clip} (${sheet.cols} frames x 16 dirs shown: S, W, N, E)`, labels);
  const file = `${OUT}/paket19-c1-baseline-before-after-${sheet.clip}.png`;
  await sharp(canvas, { raw: { width: W, height: H, channels: 4 } })
    .composite([{ input: svg, top: 0, left: 0 }])
    .png({ compressionLevel: 9 })
    .toFile(file);
  console.log('wrote', file, `${W}x${H}`);
}
