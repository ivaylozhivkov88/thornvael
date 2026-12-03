#!/usr/bin/env node
/**
 * Key the generated item-art green screen and resize icons to a 256px ceiling.
 * Source files are read-only; outputs go to public/itemicons for the game/wiki.
 * Usage: node tools/process-item-icons.mjs <source-dir> [output-dir]
 */
import { existsSync, mkdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import iconIndex from '../src/data/generated-item-icons.json' with { type: 'json' };

const sourceDir = process.argv[2];
const outputDir = process.argv[3] ?? 'public/itemicons';
if (!sourceDir) {
  console.error('Usage: node tools/process-item-icons.mjs <source-dir> [output-dir]');
  process.exit(2);
}
mkdirSync(outputDir, { recursive: true });

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const sources = [...new Set(Object.values(iconIndex.byName))];
let originalBytes = 0;
let processedBytes = 0;

for (const filename of sources) {
  const sourceName = filename.replace(/^tvitem-/, 'tvitem_');
  const sourcePath = join(sourceDir, sourceName);
  const outputPath = join(outputDir, filename);
  if (!existsSync(sourcePath)) throw new Error(`Missing generated source: ${sourcePath}`);

  const input = await sharp(sourcePath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = input.info;
  const pixels = input.data;
  const total = width * height;
  const bg = [pixels[0], pixels[1], pixels[2]];
  const bgGreen = bg[1] - Math.max(bg[0], bg[2]);
  if (bgGreen < 80) throw new Error(`${sourceName}: expected green screen in top-left pixel, got rgb(${bg.join(',')})`);

  const isGreen = (p) => {
    const r = pixels[p * channels];
    const g = pixels[p * channels + 1];
    const b = pixels[p * channels + 2];
    return g > 20 && g > r * 1.05 + 2 && g > b * 1.05 + 2;
  };

  // Flood-fill only green-dominant pixels connected to the canvas edge. This
  // keeps green details inside an illustration while removing the backdrop.
  const seen = new Uint8Array(total);
  const queue = new Uint32Array(total);
  let head = 0;
  let tail = 0;
  const addSeed = (p) => {
    if (!seen[p] && isGreen(p)) {
      seen[p] = 1;
      queue[tail++] = p;
    }
  };
  for (let x = 0; x < width; x++) {
    addSeed(x);
    addSeed((height - 1) * width + x);
  }
  for (let y = 0; y < height; y++) {
    addSeed(y * width);
    addSeed(y * width + width - 1);
  }
  while (head < tail) {
    const p = queue[head++];
    const x = p % width;
    if (x > 0) addSeed(p - 1);
    if (x + 1 < width) addSeed(p + 1);
    if (p >= width) addSeed(p - width);
    if (p + width < total) addSeed(p + width);
  }

  if (tail < total / 5) throw new Error(`${sourceName}: keyed only ${tail}/${total} pixels; unexpected background`);

  for (let p = 0; p < total; p++) {
    const o = p * channels;
    const dr = pixels[o] - bg[0];
    const dg = pixels[o + 1] - bg[1];
    const db = pixels[o + 2] - bg[2];
    // Key all green-dominant pixels too: the green screen can show through
    // enclosed holes that are not connected to the outside edge.
    if (!isGreen(p)) {
      if (dr * dr + dg * dg + db * db <= 64 * 64) pixels[o] = pixels[o + 1] = pixels[o + 2] = pixels[o + 3] = 0;
      continue;
    }
    const alpha = clamp(1 - ((pixels[o + 1] - Math.max(pixels[o], pixels[o + 2])) / bgGreen), 0, 1);
    if (alpha < 0.1) {
      pixels[o] = pixels[o + 1] = pixels[o + 2] = pixels[o + 3] = 0;
      continue;
    }
    for (let c = 0; c < 3; c++) pixels[o + c] = Math.round(clamp((pixels[o + c] - bg[c] * (1 - alpha)) / alpha, 0, 255));
    pixels[o + 3] = Math.round(alpha * 255);
  }

  originalBytes += statSync(sourcePath).size;
  await sharp(pixels, { raw: { width, height, channels } })
    .resize(256, 256, { fit: 'inside', withoutEnlargement: true })
    .png({ compressionLevel: 9, adaptiveFiltering: true })
    .toFile(outputPath);
  processedBytes += statSync(outputPath).size;
}

console.log(`Processed ${sources.length} item icons: ${(originalBytes / 1024 / 1024).toFixed(1)} MiB → ${(processedBytes / 1024 / 1024).toFixed(1)} MiB`);
