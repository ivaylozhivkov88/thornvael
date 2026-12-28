#!/usr/bin/env node
// Safe WebP folder optimizer (format & compression only — never changes models/proportions/dimensions).
// - Case A (already RGBA): re-encodes with lossy colour (preset: picture) + lossless alpha (alphaQuality: 100),
//   and asserts 100% bit-identical alpha channel + no new residual pink pixels.
// - Case B (unkeyed RGB with exact #FF00FF background >= 5%): keys exact magenta to clean alpha FIRST via
//   tools/paket19-keying.mjs, then encodes lossy colour + lossless alpha (never runs lossy WebP on raw #FF00FF).
// - Case C (opaque RGB without #FF00FF): re-encodes directly with WebP picture preset.
// - Keep-if-smaller guard: only overwrites when newBuf.length < origBytes && newBuf.length < 3 MiB.
//
// Usage:
//   node tools/optimize-webp-folder.mjs --dir public/art/paket20 [--quality 82] [--effort 5] [--concurrency 4] [--recursive] [--dry-run]
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import sharp from 'sharp';
import { keyPixels } from './paket19-keying.mjs';

const MAX_BIN = 3 * 1024 * 1024;

function parseArgs(argv) {
  const opts = { quality: 82, effort: 5, concurrency: 4, recursive: false, dryRun: false, dir: '' };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--dir') opts.dir = argv[++i];
    else if (a === '--quality') opts.quality = Number(argv[++i]);
    else if (a === '--effort') opts.effort = Number(argv[++i]);
    else if (a === '--concurrency') opts.concurrency = Number(argv[++i]);
    else if (a === '--recursive') opts.recursive = true;
    else if (a === '--dry-run') opts.dryRun = true;
  }
  if (!opts.dir) throw new Error('Missing --dir <path>');
  return opts;
}

function listWebpFiles(dir, recursive) {
  const out = [];
  for (const ent of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, ent.name);
    if (ent.isDirectory() && recursive) out.push(...listWebpFiles(full, true));
    else if (ent.isFile() && ent.name.toLowerCase().endsWith('.webp')) out.push(full);
  }
  out.sort();
  return out;
}

function scanPink(rgba) {
  let pink = 0;
  let strongPink = 0;
  let maxPink = 0;
  for (let i = 0; i < rgba.length; i += 4) {
    if (rgba[i + 3] === 0) continue;
    const m = (Math.min(rgba[i], rgba[i + 2]) - rgba[i + 1]) / 255;
    if (m > 0.35) pink++;
    if (m > 0.55) strongPink++;
    if (m > maxPink) maxPink = m;
  }
  return { pink, strongPink, maxPink: Math.round(maxPink * 1000) / 1000 };
}

function alphaEqual(a, b) {
  if (a.length !== b.length) return false;
  for (let i = 3; i < a.length; i += 4) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

function magentaRatio(data, channels, pixelCount) {
  let mag = 0;
  for (let i = 0; i < data.length; i += channels) {
    if (data[i] === 255 && data[i + 1] === 0 && data[i + 2] === 255) mag++;
  }
  return mag / pixelCount;
}

function pinkWithinDelta(basePink, newPink) {
  if (basePink.pink === 0) {
    return newPink.pink === 0 && newPink.maxPink <= Math.max(0.24, basePink.maxPink + 0.04);
  }
  const pinkTol = Math.max(5, Math.round(basePink.pink * 0.02));
  const strongTol = Math.max(2, Math.round(basePink.strongPink * 0.02));
  return newPink.pink <= basePink.pink + pinkTol && newPink.strongPink <= basePink.strongPink + strongTol;
}

async function processFile(filePath, opts) {
  const origBuf = readFileSync(filePath);
  const origBytes = origBuf.length;
  const meta = await sharp(origBuf).metadata();
  const { width, height, hasAlpha } = meta;
  const pixelCount = width * height;

  if (hasAlpha) {
    // Case A: Already RGBA — lossless alpha, lossy colour.
    const origRaw = await sharp(origBuf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const origPink = scanPink(origRaw.data);
    const newBuf = await sharp(origRaw.data, { raw: { width, height, channels: 4 } })
      .webp({ quality: opts.quality, alphaQuality: 100, effort: opts.effort, preset: 'picture' })
      .toBuffer();

    if (newBuf.length >= origBytes || newBuf.length >= MAX_BIN) {
      return { file: filePath, mode: 'rgba-skip', skipped: true, origBytes, newBytes: origBytes, maxPink: origPink.maxPink, alphaOk: true, keyed: false };
    }
    const newRaw = await sharp(newBuf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const alphaOk = alphaEqual(origRaw.data, newRaw.data);
    const newPink = scanPink(newRaw.data);
    if (!alphaOk) {
      return { file: filePath, mode: 'rgba-alpha-mismatch', skipped: true, origBytes, newBytes: origBytes, maxPink: newPink.maxPink, alphaOk: false, keyed: false };
    }
    if (!pinkWithinDelta(origPink, newPink)) {
      // Retry once at slightly higher quality to prevent magenta edge drift.
      const hiBuf = await sharp(origRaw.data, { raw: { width, height, channels: 4 } })
        .webp({ quality: Math.min(92, opts.quality + 6), alphaQuality: 100, effort: opts.effort, preset: 'picture' })
        .toBuffer();
      const hiRaw = await sharp(hiBuf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      const hiPink = scanPink(hiRaw.data);
      if (hiBuf.length < origBytes && hiBuf.length < MAX_BIN && alphaEqual(origRaw.data, hiRaw.data) && pinkWithinDelta(origPink, hiPink)) {
        if (!opts.dryRun) writeFileSync(filePath, hiBuf);
        return { file: filePath, mode: 'rgba-hi', skipped: false, origBytes, newBytes: hiBuf.length, maxPink: hiPink.maxPink, alphaOk: true, keyed: false };
      }
      return { file: filePath, mode: 'rgba-pink-guard', skipped: true, origBytes, newBytes: origBytes, maxPink: newPink.maxPink, alphaOk: true, keyed: false };
    }
    if (!opts.dryRun) writeFileSync(filePath, newBuf);
    return { file: filePath, mode: 'rgba', skipped: false, origBytes, newBytes: newBuf.length, maxPink: newPink.maxPink, alphaOk: true, keyed: false };
  }

  // RGB (no alpha channel)
  const raw = await sharp(origBuf).raw().toBuffer({ resolveWithObject: true });
  const mag = magentaRatio(raw.data, raw.info.channels, pixelCount);
  if (mag >= 0.05) {
    // Case B: Unkeyed RGB with exact #FF00FF -> key FIRST, then encode lossless-alpha WebP.
    const { data: rgba } = keyPixels(raw.data, width, height, raw.info.channels, { threshold: 0.015, deep: 0.1, depth: 3 });
    const keyedPink = scanPink(rgba);
    const newBuf = await sharp(rgba, { raw: { width, height, channels: 4 } })
      .webp({ quality: opts.quality, alphaQuality: 100, effort: opts.effort, preset: 'picture' })
      .toBuffer();
    const newRaw = await sharp(newBuf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const newPink = scanPink(newRaw.data);
    const alphaOk = alphaEqual(rgba, newRaw.data);
    if (!alphaOk || newBuf.length >= origBytes || newBuf.length >= MAX_BIN || !pinkWithinDelta(keyedPink, newPink)) {
      return { file: filePath, mode: 'key-skip', skipped: true, origBytes, newBytes: origBytes, maxPink: newPink.maxPink, alphaOk, keyed: false, pink: newPink.pink };
    }
    if (!opts.dryRun) writeFileSync(filePath, newBuf);
    return { file: filePath, mode: 'rgb-keyed', skipped: false, origBytes, newBytes: newBuf.length, maxPink: newPink.maxPink, alphaOk: true, keyed: true };
  }

  // Case C: Opaque RGB without #FF00FF.
  const newBuf = await sharp(raw.data, { raw: { width, height, channels: raw.info.channels } })
    .webp({ quality: opts.quality, effort: opts.effort, preset: 'picture' })
    .toBuffer();
  if (newBuf.length >= origBytes || newBuf.length >= MAX_BIN) {
    return { file: filePath, mode: 'rgb-skip', skipped: true, origBytes, newBytes: origBytes, maxPink: 0, alphaOk: true, keyed: false };
  }
  if (!opts.dryRun) writeFileSync(filePath, newBuf);
  return { file: filePath, mode: 'rgb', skipped: false, origBytes, newBytes: newBuf.length, maxPink: 0, alphaOk: true, keyed: false };
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const absDir = resolve(opts.dir);
  const files = listWebpFiles(absDir, opts.recursive);
  let idx = 0;
  const results = new Array(files.length);

  const worker = async () => {
    while (idx < files.length) {
      const i = idx++;
      results[i] = await processFile(files[i], opts);
    }
  };
  await Promise.all(Array.from({ length: Math.min(opts.concurrency, Math.max(1, files.length)) }, worker));

  let before = 0;
  let after = 0;
  let optimized = 0;
  let skipped = 0;
  let keyedCount = 0;
  let alphaMismatchCount = 0;
  let maxPink = 0;
  const skipReasons = {};

  for (const r of results) {
    before += r.origBytes;
    after += r.newBytes;
    if (r.skipped) {
      skipped++;
      skipReasons[r.mode] = (skipReasons[r.mode] ?? 0) + 1;
    } else {
      optimized++;
    }
    if (r.keyed) keyedCount++;
    if (!r.alphaOk) alphaMismatchCount++;
    if (r.maxPink > maxPink) maxPink = r.maxPink;
  }
  const saved = before - after;
  const pct = before > 0 ? ((saved / before) * 100).toFixed(1) : '0.0';
  const summary = {
    dir: opts.dir,
    quality: opts.quality,
    dryRun: opts.dryRun,
    files: files.length,
    optimized,
    skipped,
    skipReasons,
    keyedCount,
    alphaMismatchCount,
    maxPink,
    beforeMiB: +(before / 1048576).toFixed(2),
    afterMiB: +(after / 1048576).toFixed(2),
    savedMiB: +(saved / 1048576).toFixed(2),
    savedPct: `${pct}%`,
  };
  console.log(JSON.stringify(summary, null, 2));
}

await main();
