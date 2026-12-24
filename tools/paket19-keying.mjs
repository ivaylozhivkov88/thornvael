#!/usr/bin/env node
// Paket 19 keying pipeline: lossless WebP sheet with exact #FF00FF background -> RGBA with alpha.
//
// Method (conservative — figure interior is never repainted):
//   1. Background = exact magenta #FF00FF (originals are lossless, ~80-90% of pixels).
//      These pixels get alpha 0. No compression happens before keying.
//   2. Magenta score for every non-background pixel:
//        m = clamp((min(R,B) - G) / 255, 0, 1)
//      (exact magenta m=1; a white blend has m=1-a exactly; clean figure colours have
//      m<=0.02 or negative). At true blend p = a*F + (1-a)*M the score is
//      m ~ 1-a (slightly lower for warm colours), so a = 1-m is a safe alpha estimate.
//   3. Keyed pixels, two classes:
//        a) shallow fringe: within 3 px (8-connected BFS from exact background) and
//           m > 0.015 — the anti-alias ring around every contour;
//        b) deep magenta contamination: m > 0.10 anywhere, or m > 0.05 with G strongly
//           suppressed (G < 0.55*min(R,B)) — narrow gaps/slits between tattered cloth,
//           fingers, hair, legs where the magenta blend never reaches a pure #FF00FF pixel.
//           Ordinary figure colours (incl. purple-grey cloth, red-brown bark) stay below.
//   4. For each keyed pixel:
//        alpha = 1 - m
//        F     = (p - m*M) / (1 - m)      (un-premultiply the magenta contribution)
//      This removes the pink background contribution and restores the true local edge
//      colour (the same figure colour, just matte-decontaminated). If a < 0.03 -> alpha 0.
//   5. Every other pixel (the whole figure interior) is copied byte-for-byte with alpha 255.
//      No repaint, rescale, recolor, erosion or feather blur of the model.
//
// Usage:
//   node tools/paket19-keying.mjs <in.webp> <out.png|out.webp> [--threshold 0.015]
//        [--deep 0.10] [--depth 3]
// Output format follows the extension: .png (lossless RGBA) or .webp (lossless RGBA).
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import sharp from 'sharp';

export const MAGENTA = [255, 0, 255];

export function keyPixels(data, width, height, channels, opts = {}) {
  const threshold = opts.threshold ?? 0.015; // shallow fringe magenta score
  const deep = opts.deep ?? 0.1; // interior magenta contamination score
  const depth = opts.depth ?? 3; // shallow fringe width in px
  const n = width * height;
  const out = Buffer.alloc(n * 4);

  const bg = new Uint8Array(n);
  const mArr = new Float32Array(n);
  let exactMagenta = 0;
  for (let i = 0; i < n; i++) {
    const o = i * channels;
    const r = data[o];
    const g = data[o + 1];
    const b = data[o + 2];
    if (r === 255 && g === 0 && b === 255) {
      bg[i] = 1;
      exactMagenta++;
    } else {
      const m = (Math.min(r, b) - g) / 255;
      mArr[i] = m < 0 ? 0 : m > 1 ? 1 : m;
    }
  }

  // 8-connected BFS depth from exact background (shallow fringe zone).
  const dist = new Uint8Array(n).fill(255);
  let frontier = [];
  for (let i = 0; i < n; i++) {
    if (bg[i]) {
      dist[i] = 0;
      frontier.push(i);
    }
  }
  for (let d = 1; d <= depth; d++) {
    const next = [];
    for (const i of frontier) {
      const x = i % width;
      const y = (i / width) | 0;
      for (let dy = -1; dy <= 1; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= height) continue;
        for (let dx = -1; dx <= 1; dx++) {
          if (dx === 0 && dy === 0) continue;
          const nx = x + dx;
          if (nx < 0 || nx >= width) continue;
          const j = ny * width + nx;
          if (dist[j] === 255) {
            dist[j] = d;
            next.push(j);
          }
        }
      }
    }
    frontier = next;
  }

  // Shallow fringe is always keyed. Deep magenta contamination (m > 0.10, or m > 0.05
  // with strongly suppressed G: G < 0.55*min(R,B)) is keyed only when it forms small /
  // thin regions (gaps, slits, finger holes). Large solid purple regions or warm skin
  // patches are left untouched, so the model is not desaturated.
  let shallowKeyed = 0;
  let deepKeyed = 0;
  let deepKeptLarge = 0;
  const keyed = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    if (!bg[i] && dist[i] <= depth && mArr[i] > threshold) {
      keyed[i] = 1;
      shallowKeyed++;
    }
  }
  const deepCand = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    if (bg[i] || dist[i] <= depth) continue;
    const o = i * channels;
    const m = mArr[i];
    if (m > deep || (m > 0.05 && data[o + 1] < 0.55 * Math.min(data[o], data[o + 2]))) {
      deepCand[i] = 1;
    }
  }
  const seen = new Uint8Array(n);
  const stack = [];
  for (let start = 0; start < n; start++) {
    if (!deepCand[start] || seen[start]) continue;
    // Collect 8-connected candidate component.
    const comp = [];
    stack.length = 0;
    stack.push(start);
    seen[start] = 1;
    let minX = width;
    let maxX = -1;
    let minY = height;
    let maxY = -1;
    while (stack.length) {
      const i = stack.pop();
      comp.push(i);
      const x = i % width;
      const y = (i / width) | 0;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      for (let dy = -1; dy <= 1; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= height) continue;
        for (let dx = -1; dx <= 1; dx++) {
          if (dx === 0 && dy === 0) continue;
          const nx = x + dx;
          if (nx < 0 || nx >= width) continue;
          const j = ny * width + nx;
          if (deepCand[j] && !seen[j]) {
            seen[j] = 1;
            stack.push(j);
          }
        }
      }
    }
    const bw = maxX - minX + 1;
    const bh = maxY - minY + 1;
    const smallOrThin = comp.length <= 600 || bw <= 4 || bh <= 4;
    if (smallOrThin) {
      for (const i of comp) keyed[i] = 1;
      deepKeyed += comp.length;
    } else {
      deepKeptLarge += comp.length;
    }
  }

  let alpha0 = 0;
  let opaque = 0;
  let semitransparent = 0;
  let unmixClamped = 0;

  for (let i = 0; i < n; i++) {
    const o = i * channels;
    const q = i * 4;
    const m = mArr[i];
    if (bg[i]) {
      out[q] = out[q + 1] = out[q + 2] = out[q + 3] = 0;
      alpha0++;
      continue;
    }
    if (!keyed[i]) {
      out[q] = data[o];
      out[q + 1] = data[o + 1];
      out[q + 2] = data[o + 2];
      out[q + 3] = 255;
      opaque++;
      continue;
    }
    const a = 1 - m;
    if (a < 0.03) {
      out[q] = out[q + 1] = out[q + 2] = out[q + 3] = 0;
      alpha0++;
      continue;
    }
    const r = data[o];
    const g = data[o + 1];
    const b = data[o + 2];
    const inv = 1 / a;
    const fr = (r - m * 255) * inv;
    const fg = g * inv;
    const fb = (b - m * 255) * inv;
    if (fr < 0 || fr > 255 || fg > 255 || fb < 0 || fb > 255) unmixClamped++;
    out[q] = Math.max(0, Math.min(255, Math.round(fr)));
    out[q + 1] = Math.max(0, Math.min(255, Math.round(fg)));
    out[q + 2] = Math.max(0, Math.min(255, Math.round(fb)));
    const a8 = Math.round(a * 255);
    if (a8 <= 2) {
      out[q] = out[q + 1] = out[q + 2] = out[q + 3] = 0;
      alpha0++;
      continue;
    }
    out[q + 3] = a8;
    if (a8 === 255) opaque++;
    else semitransparent++;
  }

  // Residual pink check on the OUTPUT: non-transparent pixels still looking magenta-family.
  let residualPink = 0;
  let residualStrongPink = 0;
  let maxPinkScore = 0;
  for (let i = 0; i < n; i++) {
    const q = i * 4;
    if (out[q + 3] === 0) continue;
    const r = out[q];
    const g = out[q + 1];
    const b = out[q + 2];
    const m = (Math.min(r, b) - g) / 255;
    if (m > 0.35) residualPink++;
    if (m > 0.55) residualStrongPink++;
    if (m > maxPinkScore) maxPinkScore = m;
  }

  const pct = (v) => Math.round((v / n) * 10000) / 100;
  return {
    data: out,
    stats: {
      width,
      height,
      pixels: n,
      exactMagentaBeforePct: pct(exactMagenta),
      transparentPct: pct(alpha0),
      semitransparentPct: pct(semitransparent),
      opaquePct: pct(opaque),
      shallowKeyedPixels: shallowKeyed,
      deepKeyedPixels: deepKeyed,
      deepKeptLargePixels: deepKeptLarge,
      unmixClampedPixels: unmixClamped,
      residualPinkPixels: residualPink,
      residualStrongPinkPixels: residualStrongPink,
      maxResidualPinkScore: Math.round(maxPinkScore * 1000) / 1000,
    },
  };
}

export async function readSheet(path) {
  const { data, info } = await sharp(path).raw().toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height, channels: info.channels };
}

export async function keySheet(inputPath, outputPath, opts = {}) {
  const { data, width, height, channels } = await readSheet(inputPath);
  const { data: rgba, stats } = keyPixels(data, width, height, channels, opts);
  if (outputPath) {
    mkdirSync(dirname(outputPath), { recursive: true });
    const img = sharp(rgba, { raw: { width, height, channels: 4 } });
    if (outputPath.toLowerCase().endsWith('.webp')) {
      await img.webp({ lossless: true, effort: 4 }).toFile(outputPath);
    } else {
      await img.png({ compressionLevel: 9 }).toFile(outputPath);
    }
  }
  return { rgba, stats, width, height };
}

const isMain = process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('tools/paket19-keying.mjs');
if (isMain) {
  const args = process.argv.slice(2);
  const opts = { threshold: 0.015, deep: 0.1, depth: 3 };
  const pos = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--threshold') opts.threshold = Number(args[++i]);
    else if (args[i] === '--deep') opts.deep = Number(args[++i]);
    else if (args[i] === '--depth') opts.depth = Number(args[++i]);
    else pos.push(args[i]);
  }
  if (pos.length < 2) {
    console.error('Usage: node tools/paket19-keying.mjs <in.webp> <out.png|out.webp> [--threshold 0.015] [--deep 0.1] [--depth 3]');
    process.exit(2);
  }
  const { stats } = await keySheet(pos[0], pos[1], opts);
  console.log(JSON.stringify(stats, null, 2));
}
