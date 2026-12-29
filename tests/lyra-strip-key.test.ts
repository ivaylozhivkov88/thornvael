import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import sharp from 'sharp';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const ROOT = resolve(import.meta.dirname, '..');
const TOOL = resolve(ROOT, 'tools/lyra-strip-key.mjs');
const CELL = 320;
const TARGET_BASELINE = 306;

function paintRect(
  buf: Buffer,
  width: number,
  x0: number,
  y0: number,
  w: number,
  h: number,
  r: number,
  g: number,
  b: number,
): void {
  for (let y = y0; y < y0 + h; y++) {
    for (let x = x0; x < x0 + w; x++) {
      const o = (y * width + x) * 3;
      buf[o] = r;
      buf[o + 1] = g;
      buf[o + 2] = b;
    }
  }
}

function measureCell(rgba: Buffer, sheetW: number, row: number, col: number): {
  minY: number;
  maxY: number;
  h: number;
  pink: number;
} {
  let minY = CELL;
  let maxY = -1;
  let pink = 0;
  for (let y = 0; y < CELL; y++) {
    for (let x = 0; x < CELL; x++) {
      const o = ((row * CELL + y) * sheetW + col * CELL + x) * 4;
      if (rgba[o + 3] >= 128) {
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        const m = (Math.min(rgba[o], rgba[o + 2]) - rgba[o + 1]) / 255;
        if (m > 0.35) pink++;
      }
    }
  }
  return { minY, maxY, h: maxY >= minY ? maxY - minY : 0, pink };
}

describe('tools/lyra-strip-key.mjs (Tier B 2x4 & single-cell helpers)', () => {
  let dir = '';
  let refPath = '';

  beforeAll(async () => {
    sharp.cache(false);
    dir = mkdtempSync(join(tmpdir(), 'lyra-strip-key-'));
    // Solid #FF00FF reference with a dark-green/brown silhouette (h=260, bottom at y=306).
    const refBuf = Buffer.alloc(CELL * CELL * 3);
    for (let i = 0; i < CELL * CELL; i++) {
      refBuf[i * 3] = 255;
      refBuf[i * 3 + 1] = 0;
      refBuf[i * 3 + 2] = 255;
    }
    paintRect(refBuf, CELL, 115, 47, 90, 260, 56, 86, 52);
    paintRect(refBuf, CELL, 130, 55, 60, 50, 95, 108, 120);
    refPath = join(dir, 'ref.png');
    await sharp(refBuf, { raw: { width: CELL, height: CELL, channels: 3 } }).png().toFile(refPath);
  });

  afterAll(() => {
    if (!dir) return;
    try {
      rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    } catch {
      // Windows libvips may briefly retain a read handle on the temp file until process exit.
    }
  });

  it('assemble-row-2x4 keys a JPEG 2x4 grid, normalizes row scales independently, and locks all 8 cells to baseline 306', async () => {
    const W = 1600;
    const H = 900;
    const rgb = Buffer.alloc(W * H * 3);
    for (let i = 0; i < W * H; i++) {
      rgb[i * 3] = 255;
      rgb[i * 3 + 1] = 0;
      rgb[i * 3 + 2] = 255;
    }
    // Top row: taller figures (~320px); bottom row: shorter figures (~260px) to prove independent row scaling.
    for (let c = 0; c < 4; c++) {
      const cx = 140 + c * 390;
      paintRect(rgb, W, cx, 50 + (c % 2) * 8, 110, 320, 48 + c * 10, 82, 50);
      paintRect(rgb, W, cx + 15, 60 + (c % 2) * 8, 80, 55, 92, 104, 118);
      paintRect(rgb, W, cx + 5, 470 + (c % 2) * 6, 95, 260, 58, 74 + c * 10, 48);
      paintRect(rgb, W, cx + 18, 478 + (c % 2) * 6, 60, 46, 94, 106, 122);
    }
    const gridPath = join(dir, 'grid2x4.jpg');
    await sharp(rgb, { raw: { width: W, height: H, channels: 3 } }).jpeg({ quality: 90 }).toFile(gridPath);

    const outRow = join(dir, 'row_2560x320.png');
    const outPreview = join(dir, 'row_preview.png');
    execFileSync('node', [TOOL, 'assemble-row-2x4', '--grid', gridPath, '--ref', refPath, '--outRow', outRow, '--outPreview', outPreview], {
      cwd: ROOT,
      stdio: 'pipe',
    });

    const rowRaw = await sharp(outRow).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    expect(rowRaw.info.width).toBe(8 * CELL);
    expect(rowRaw.info.height).toBe(CELL);

    const heights: number[] = [];
    for (let c = 0; c < 8; c++) {
      const m = measureCell(rowRaw.data, 8 * CELL, 0, c);
      expect(m.maxY, `col ${c} baseline`).toBe(TARGET_BASELINE);
      expect(m.pink, `col ${c} pink`).toBe(0);
      expect(m.h, `col ${c} non-empty height`).toBeGreaterThan(240);
      heights.push(m.h);
    }
    // Top row (0..3) and bottom row (4..7) should both normalize close to refH (260px), zero jump!
    expect(Math.max(...heights) - Math.min(...heights)).toBeLessThanOrEqual(8);

    const prevMeta = await sharp(outPreview).metadata();
    expect(prevMeta.width).toBe(8 * CELL);
    expect(prevMeta.height).toBe(CELL);
  });

  it('normalize-cell and splice --cols 1 update a single row of a 320x5120 idle WebP sheet cleanly', async () => {
    const singleBuf = Buffer.alloc(640 * 640 * 3);
    for (let i = 0; i < 640 * 640; i++) {
      singleBuf[i * 3] = 255;
      singleBuf[i * 3 + 1] = 0;
      singleBuf[i * 3 + 2] = 255;
    }
    paintRect(singleBuf, 640, 220, 100, 180, 440, 72, 92, 60);
    const inPath = join(dir, 'single.jpg');
    await sharp(singleBuf, { raw: { width: 640, height: 640, channels: 3 } }).jpeg({ quality: 92 }).toFile(inPath);

    const outCell = join(dir, 'cell.png');
    const outRef = join(dir, 'cell_ref.png');
    execFileSync('node', [TOOL, 'normalize-cell', '--in', inPath, '--ref', refPath, '--outCell', outCell, '--outRef', outRef], {
      cwd: ROOT,
      stdio: 'pipe',
    });

    const cellRaw = await sharp(outCell).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    expect(cellRaw.info.width).toBe(CELL);
    expect(cellRaw.info.height).toBe(CELL);
    const cm = measureCell(cellRaw.data, CELL, 0, 0);
    expect(cm.maxY).toBe(TARGET_BASELINE);
    expect(cm.pink).toBe(0);

    // Build a 320x5120 1-col idle WebP sheet where every row has baseline 306.
    const sheetBuf = Buffer.alloc(CELL * 16 * CELL * 4);
    for (let r = 0; r < 16; r++) {
      cellRaw.data.copy(sheetBuf, r * CELL * CELL * 4);
    }
    const sheetPath = join(dir, 'idle.webp');
    await sharp(sheetBuf, { raw: { width: CELL, height: 16 * CELL, channels: 4 } })
      .webp({ quality: 90, alphaQuality: 100 })
      .toFile(sheetPath);

    execFileSync('node', [TOOL, 'splice', '--sheet', sheetPath, '--row', '11', '--cols', '1', '--rowPng', outCell], {
      cwd: ROOT,
      stdio: 'pipe',
    });

    const check = await sharp(sheetPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    expect(check.info.width).toBe(CELL);
    expect(check.info.height).toBe(16 * CELL);
    for (let r = 0; r < 16; r++) {
      const m = measureCell(check.data, CELL, r, 0);
      expect(m.maxY, `row ${r} baseline`).toBe(TARGET_BASELINE);
      expect(m.pink, `row ${r} pink`).toBe(0);
    }
  });
});
