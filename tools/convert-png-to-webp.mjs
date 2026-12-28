#!/usr/bin/env node
/**
 * Convert PNG files in specified directories to WebP (q=82, alphaQuality=100,
 * effort=5, preset='picture') with bit-identical alpha verification and
 * optional `assets.json` provenance path updates.
 *
 * Usage:
 *   node tools/convert-png-to-webp.mjs [--dry-run] [--update-assets] <dir1> [dir2 ...]
 *
 * Safety guards:
 * - Skips any directory named `b64`.
 * - Refuses any path touching `public/townart/doll*`, `public/sprites/helmets`,
 *   or top-level `public/sprites/*.png` (PNG-locked by `tools/check-atlases.mjs`).
 */
import { readdirSync, readFileSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { extname, join, relative, resolve, sep } from 'node:path';
import sharp from 'sharp';

const ROOT = resolve(process.cwd());

function toPosix(p) {
  return p.split(sep).join('/');
}

function isForbiddenPath(absPath) {
  const rel = toPosix(relative(ROOT, absPath));
  if (/^public\/townart\/doll/i.test(rel)) return `paperdoll locked (${rel})`;
  if (/^public\/sprites\/helmets(\/|$)/i.test(rel)) return `check-atlases helmet PNG locked (${rel})`;
  if (/^public\/sprites\/[^/]+\.png$/i.test(rel)) return `check-atlases unit atlas PNG locked (${rel})`;
  return null;
}

function collectPngs(dir, out, skipSubdirs) {
  const abs = resolve(ROOT, dir);
  const forbiddenDir = isForbiddenPath(abs);
  if (forbiddenDir) throw new Error(`Refusing forbidden directory: ${forbiddenDir}`);
  const entries = readdirSync(abs, { withFileTypes: true });
  for (const entry of entries) {
    const full = join(abs, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'b64') continue;
      if (skipSubdirs.has(toPosix(relative(ROOT, full)))) continue;
      collectPngs(full, out, skipSubdirs);
    } else if (entry.isFile() && extname(entry.name).toLowerCase() === '.png') {
      const forbiddenFile = isForbiddenPath(full);
      if (forbiddenFile) {
        console.warn(`[skip-locked] ${forbiddenFile}`);
        continue;
      }
      out.push(full);
    }
  }
}

function alphaEqual(a, b) {
  if (a.length !== b.length) return false;
  for (let i = 3; i < a.length; i += 4) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

async function encodeAndVerify(srcPath) {
  const srcBytes = readFileSync(srcPath);
  const srcSize = srcBytes.length;
  const srcRaw = await sharp(srcBytes).ensureAlpha().raw().toBuffer({ resolveWithObject: true });

  const lossyBuf = await sharp(srcBytes)
    .webp({ quality: 82, alphaQuality: 100, effort: 5, preset: 'picture' })
    .toBuffer();
  const lossyRaw = await sharp(lossyBuf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const lossyOk =
    lossyRaw.info.width === srcRaw.info.width &&
    lossyRaw.info.height === srcRaw.info.height &&
    alphaEqual(srcRaw.data, lossyRaw.data);

  let chosenBuf = lossyBuf;
  let mode = 'lossy';
  let fallback = false;

  if (!lossyOk || lossyBuf.length >= srcSize) {
    const losslessBuf = await sharp(srcBytes).webp({ lossless: true, effort: 5 }).toBuffer();
    const losslessRaw = await sharp(losslessBuf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const losslessOk =
      losslessRaw.info.width === srcRaw.info.width &&
      losslessRaw.info.height === srcRaw.info.height &&
      alphaEqual(srcRaw.data, losslessRaw.data);
    if (!losslessOk) {
      throw new Error(`Alpha or dimension mismatch even in lossless WebP for ${srcPath}`);
    }
    if (!lossyOk) {
      chosenBuf = losslessBuf;
      mode = 'lossless-alpha-fallback';
      fallback = true;
    } else if (losslessBuf.length < lossyBuf.length) {
      chosenBuf = losslessBuf;
      mode = 'lossless-smaller';
      fallback = true;
    }
  }

  return { srcSize, outBuf: chosenBuf, mode, fallback };
}

function updateAssetsJson(convertedPairs) {
  const assetsPath = join(ROOT, 'assets.json');
  const raw = JSON.parse(readFileSync(assetsPath, 'utf8'));
  const map = new Map(convertedPairs.map(([fromRel, toRel]) => [fromRel, toRel]));
  let updated = 0;
  for (const entry of raw.assets ?? []) {
    const next = map.get(entry.path);
    if (next) {
      entry.path = next;
      updated++;
    }
  }
  writeFileSync(assetsPath, `${JSON.stringify(raw, null, 2)}\n`, 'utf8');
  return updated;
}

async function runPool(items, concurrency, worker) {
  let cursor = 0;
  const runners = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (cursor < items.length) {
      const idx = cursor++;
      await worker(items[idx], idx);
    }
  });
  await Promise.all(runners);
}

async function main() {
  const args = process.argv.slice(2);
  let dryRun = false;
  let updateAssets = false;
  const skipSubdirs = new Set();
  const dirs = [];

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--dry-run') dryRun = true;
    else if (arg === '--update-assets') updateAssets = true;
    else if (arg === '--skip-dir' && args[i + 1]) skipSubdirs.add(toPosix(relative(ROOT, resolve(ROOT, args[++i]))));
    else if (arg.startsWith('--')) throw new Error(`Unknown flag: ${arg}`);
    else dirs.push(arg);
  }

  if (!dirs.length) {
    throw new Error('Usage: node tools/convert-png-to-webp.mjs [--dry-run] [--update-assets] [--skip-dir <dir>] <dir1> [dir2 ...]');
  }

  const files = [];
  for (const dir of dirs) collectPngs(dir, files, skipSubdirs);
  files.sort();

  let totalBefore = 0;
  let totalAfter = 0;
  let fallbackCount = 0;
  let largerCount = 0;
  const convertedPairs = [];

  await runPool(files, 8, async (srcPath) => {
    const { srcSize, outBuf, mode, fallback } = await encodeAndVerify(srcPath);
    const dstPath = srcPath.replace(/\.png$/i, '.webp');
    totalBefore += srcSize;
    totalAfter += outBuf.length;
    if (fallback) fallbackCount++;
    if (outBuf.length >= srcSize) {
      largerCount++;
      console.warn(`[larger:${mode}] ${toPosix(relative(ROOT, srcPath))} ${srcSize}B -> ${outBuf.length}B`);
    }
    if (!dryRun) {
      writeFileSync(dstPath, outBuf);
      unlinkSync(srcPath);
    }
    convertedPairs.push([toPosix(relative(ROOT, srcPath)), toPosix(relative(ROOT, dstPath))]);
  });

  const beforeMiB = totalBefore / (1024 * 1024);
  const afterMiB = totalAfter / (1024 * 1024);
  const savedMiB = beforeMiB - afterMiB;
  const pct = totalBefore ? (savedMiB / beforeMiB) * 100 : 0;

  let assetsUpdated = 0;
  if (updateAssets && !dryRun && convertedPairs.length) {
    assetsUpdated = updateAssetsJson(convertedPairs);
  }

  console.log(
    `Converted: ${convertedPairs.length} files (${dryRun ? 'dry-run' : 'written'}) | ` +
      `${beforeMiB.toFixed(2)} MiB -> ${afterMiB.toFixed(2)} MiB | ` +
      `Saved: ${savedMiB.toFixed(2)} MiB (${pct.toFixed(1)}%) | ` +
      `fallbacks=${fallbackCount} | larger=${largerCount}` +
      (updateAssets ? ` | assets.json updated=${assetsUpdated}` : ''),
  );
  // Sanity check that statSync wasn't left unused
  if (!dryRun && convertedPairs.length) {
    const sample = resolve(ROOT, convertedPairs[0][1]);
    if (!statSync(sample).isFile()) throw new Error(`Missing output sample ${sample}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
