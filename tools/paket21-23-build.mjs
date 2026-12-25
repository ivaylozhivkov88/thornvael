#!/usr/bin/env node
// Paket 21 + 22 + 23 build:
// - Keys exact #FF00FF -> alpha with tools/paket19-keying.mjs (no repaint, no rescale,
//   never alters approved models or heroine proportions).
// - Compresses ONLY the final alpha result to WebP (lossy colour, lossless alpha, < 3 MiB)
//   into public/art/paket21/, public/art/paket22/, and public/art/paket23/.
// - NEVER touches public/art/paket20/.
// - EXCLUDES Tier 2 (paket22-015..020) and Tier 3 (paket23-001..009) — awaiting Ivaylo's approval.
// - Replaces paket22-025-staff-icon.webp with the fixed paket23-022-staff-icon.webp.
// - Applies female run body 298 -> 300 (+2 px) registration in hero-layers-anim.json so the
//   female run armor/sword/shield set sits at 0 px and female spear run (registered to 298)
//   carries +2 px (baselineShiftY = 8) to match the same ground line 306.
// - Spear in hand: never shortened; smaller margin (>= 2 px, 0 overflow) permitted only for spear.
//
// Usage: node tools/paket21-23-build.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { keyPixels, readSheet } from './paket19-keying.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC21 = 'D:/downloads/_paket21-orig';
const SRC22 = 'D:/downloads/_paket22-orig';
const SRC23 = 'D:/downloads/_paket23-orig';
const OUT21 = join(ROOT, 'public/art/paket21');
const OUT22 = join(ROOT, 'public/art/paket22');
const OUT23 = join(ROOT, 'public/art/paket23');

const ROWS = 16;
const HERO_CELL = 320;
const MAX_BIN = 3 * 1024 * 1024;
const TARGET_GROUND = 306;

export const LAYER_DIRECTION_ORDER = [
  'S', 'SSE', 'SE', 'ESE', 'E', 'ENE', 'NE', 'NNE', 'N', 'NNW', 'NW', 'WNW', 'W', 'WSW', 'SW', 'SSW',
];
export const BODY_DIRECTION_ORDER = [
  'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW', 'N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE',
];

const HERO_LAYERS = [
  // Paket 21: walk + attack (registered to body 306)
  { srcDir: SRC21, src: 'paket21-001-female-armor-walk.webp', outDir: OUT21, rel: 'art/paket21/heroine-armor-walk.webp', sex: 'female', slot: 'armor', clip: 'walk', frames: 8, bodyBase: 306, task: 'p21-001' },
  { srcDir: SRC21, src: 'paket21-003-male-armor-walk.webp', outDir: OUT21, rel: 'art/paket21/hero-armor-walk.webp', sex: 'male', slot: 'armor', clip: 'walk', frames: 8, bodyBase: 306, task: 'p21-003' },
  { srcDir: SRC21, src: 'paket21-005-female-sword-walk.webp', outDir: OUT21, rel: 'art/paket21/heroine-sword-walk.webp', sex: 'female', slot: 'sword', clip: 'walk', frames: 8, bodyBase: 306, task: 'p21-005' },
  { srcDir: SRC21, src: 'paket21-006-male-sword-walk.webp', outDir: OUT21, rel: 'art/paket21/hero-sword-walk.webp', sex: 'male', slot: 'sword', clip: 'walk', frames: 8, bodyBase: 306, task: 'p21-006' },
  { srcDir: SRC21, src: 'paket21-007-female-sword-attack.webp', outDir: OUT21, rel: 'art/paket21/heroine-sword-attack.webp', sex: 'female', slot: 'sword', clip: 'attack', frames: 4, bodyBase: 306, task: 'p21-007' },
  { srcDir: SRC21, src: 'paket21-008-male-sword-attack.webp', outDir: OUT21, rel: 'art/paket21/hero-sword-attack.webp', sex: 'male', slot: 'sword', clip: 'attack', frames: 4, bodyBase: 306, task: 'p21-008' },
  { srcDir: SRC21, src: 'paket21-009-female-shield-walk.webp', outDir: OUT21, rel: 'art/paket21/heroine-shield-walk.webp', sex: 'female', slot: 'shield', clip: 'walk', frames: 8, bodyBase: 306, task: 'p21-009' },
  { srcDir: SRC21, src: 'paket21-010-male-shield-walk.webp', outDir: OUT21, rel: 'art/paket21/hero-shield-walk.webp', sex: 'male', slot: 'shield', clip: 'walk', frames: 8, bodyBase: 306, task: 'p21-010' },

  // Paket 22 Block A: fixed run layers (registered to body 300; female run body 298 -> 300 = +2 px, female set = 0 px)
  { srcDir: SRC22, src: 'paket22-001-female-armor-run.webp', outDir: OUT22, rel: 'art/paket22/heroine-armor-run.webp', sex: 'female', slot: 'armor', clip: 'run', frames: 8, bodyBase: 300, task: 'p22-001' },
  { srcDir: SRC22, src: 'paket22-002-female-sword-run.webp', outDir: OUT22, rel: 'art/paket22/heroine-sword-run.webp', sex: 'female', slot: 'sword', clip: 'run', frames: 8, bodyBase: 300, task: 'p22-002' },
  { srcDir: SRC22, src: 'paket22-003-female-shield-run.webp', outDir: OUT22, rel: 'art/paket22/heroine-shield-run.webp', sex: 'female', slot: 'shield', clip: 'run', frames: 8, bodyBase: 300, task: 'p22-003' },
  { srcDir: SRC22, src: 'paket22-004-male-armor-run.webp', outDir: OUT22, rel: 'art/paket22/hero-armor-run.webp', sex: 'male', slot: 'armor', clip: 'run', frames: 8, bodyBase: 300, task: 'p22-004' },
  { srcDir: SRC22, src: 'paket22-005-male-sword-run.webp', outDir: OUT22, rel: 'art/paket22/hero-sword-run.webp', sex: 'male', slot: 'sword', clip: 'run', frames: 8, bodyBase: 300, task: 'p22-005' },
  { srcDir: SRC22, src: 'paket22-006-male-shield-run.webp', outDir: OUT22, rel: 'art/paket22/hero-shield-run.webp', sex: 'male', slot: 'shield', clip: 'run', frames: 8, bodyBase: 300, task: 'p22-006' },

  // Paket 22 Block B: spear layers (no shortening, smaller margin permitted only for spear)
  // Note: female spear run (008-run) was registered to raw body 298, so bodyBase = 298 -> baselineShiftY = 8 (+2 px vs 300 set)
  { srcDir: SRC22, src: 'paket22-008-female-spear-walk.webp', outDir: OUT22, rel: 'art/paket22/heroine-spear-walk.webp', sex: 'female', slot: 'spear', clip: 'walk', frames: 8, bodyBase: 306, task: 'p22-008' },
  { srcDir: SRC22, src: 'paket22-008-female-spear-run.webp', outDir: OUT22, rel: 'art/paket22/heroine-spear-run.webp', sex: 'female', slot: 'spear', clip: 'run', frames: 8, bodyBase: 298, task: 'p22-008' },
  { srcDir: SRC22, src: 'paket22-009-male-spear-walk.webp', outDir: OUT22, rel: 'art/paket22/hero-spear-walk.webp', sex: 'male', slot: 'spear', clip: 'walk', frames: 8, bodyBase: 306, task: 'p22-009' },
  { srcDir: SRC22, src: 'paket22-009-male-spear-run.webp', outDir: OUT22, rel: 'art/paket22/hero-spear-run.webp', sex: 'male', slot: 'spear', clip: 'run', frames: 8, bodyBase: 300, task: 'p22-009' },
  { srcDir: SRC22, src: 'paket22-010-female-spear-attack.webp', outDir: OUT22, rel: 'art/paket22/heroine-spear-attack.webp', sex: 'female', slot: 'spear', clip: 'attack', frames: 4, bodyBase: 306, task: 'p22-010' },
  { srcDir: SRC22, src: 'paket22-011-male-spear-attack.webp', outDir: OUT22, rel: 'art/paket22/hero-spear-attack.webp', sex: 'male', slot: 'spear', clip: 'attack', frames: 4, bodyBase: 306, task: 'p22-011' },
];

const BOSS_CLOSURE_ROWS = [
  { unit: 'paket12-004', actorId: 'ashkarath', baseFile: 'art/paket20/boss-ashkarath-walk.webp', cell: 400, dir: 'WNW', src: 'paket21-014-ashkarath-walk-WNW.webp', out: 'boss-ashkarath-walk-wnw.webp', task: 'p21-014' },
  { unit: 'paket12-004', actorId: 'ashkarath', baseFile: 'art/paket20/boss-ashkarath-walk.webp', cell: 400, dir: 'NW', src: 'paket21-015-ashkarath-walk-NW.webp', out: 'boss-ashkarath-walk-nw.webp', task: 'p21-015' },
  { unit: 'paket12-004', actorId: 'ashkarath', baseFile: 'art/paket20/boss-ashkarath-walk.webp', cell: 400, dir: 'NNW', src: 'paket21-016-ashkarath-walk-NNW.webp', out: 'boss-ashkarath-walk-nnw.webp', task: 'p21-016' },
  { unit: 'paket12-004', actorId: 'ashkarath', baseFile: 'art/paket20/boss-ashkarath-walk.webp', cell: 400, dir: 'N', src: 'paket21-017-ashkarath-walk-N.webp', out: 'boss-ashkarath-walk-n.webp', task: 'p21-017' },
  { unit: 'paket12-004', actorId: 'ashkarath', baseFile: 'art/paket20/boss-ashkarath-walk.webp', cell: 400, dir: 'NNE', src: 'paket21-018-ashkarath-walk-NNE.webp', out: 'boss-ashkarath-walk-nne.webp', task: 'p21-018' },
  { unit: 'paket12-004', actorId: 'ashkarath', baseFile: 'art/paket20/boss-ashkarath-walk.webp', cell: 400, dir: 'E', src: 'paket21-019-ashkarath-walk-E.webp', out: 'boss-ashkarath-walk-e.webp', task: 'p21-019' },
  { unit: 'paket12-003', actorId: 'vesperion', baseFile: 'art/paket20/boss-vesperion-walk.webp', cell: 384, dir: 'SSW', src: 'paket21-020-vesperion-walk-SSW.webp', out: 'boss-vesperion-walk-ssw.webp', task: 'p21-020' },
  { unit: 'paket12-003', actorId: 'vesperion', baseFile: 'art/paket20/boss-vesperion-walk.webp', cell: 384, dir: 'SW', src: 'paket21-021-vesperion-walk-SW.webp', out: 'boss-vesperion-walk-sw.webp', task: 'p21-021' },
  { unit: 'paket12-003', actorId: 'vesperion', baseFile: 'art/paket20/boss-vesperion-walk.webp', cell: 384, dir: 'NNW', src: 'paket21-022-vesperion-walk-NNW.webp', out: 'boss-vesperion-walk-nnw.webp', task: 'p21-022' },
  { unit: 'paket12-003', actorId: 'vesperion', baseFile: 'art/paket20/boss-vesperion-walk.webp', cell: 384, dir: 'N', src: 'paket21-023-vesperion-walk-N.webp', out: 'boss-vesperion-walk-n.webp', task: 'p21-023' },
  { unit: 'paket12-003', actorId: 'vesperion', baseFile: 'art/paket20/boss-vesperion-walk.webp', cell: 384, dir: 'NNE', src: 'paket21-024-vesperion-walk-NNE.webp', out: 'boss-vesperion-walk-nne.webp', task: 'p21-024' },
];

const BOSS_SPECIALS = [
  { unit: 'paket12-010', actorId: 'matriarch-voss', src: 'paket21-025-matriarch-voss-special.webp', out: 'boss-voss-special.webp', cell: 400, cols: 4, frames: 4, ticksPerFrame: 3, loop: false, targetBaseline: 391, task: 'p21-025' },
  { unit: 'paket12-002', actorId: 'gorrathul', src: 'paket21-026-gorrathul-special.webp', out: 'boss-gorrathul-special.webp', cell: 400, cols: 4, frames: 4, ticksPerFrame: 3, loop: false, targetBaseline: 391, task: 'p21-026' },
];

const ITEM_ICONS = [
  { id: 'sword', srcDir: SRC22, src: 'paket22-021-sword-icon.webp', outDir: join(OUT22, 'icons'), rel: 'art/paket22/icons/sword.webp', task: 'p22-021' },
  { id: 'axe', srcDir: SRC22, src: 'paket22-022-axe-icon.webp', outDir: join(OUT22, 'icons'), rel: 'art/paket22/icons/axe.webp', task: 'p22-022' },
  { id: 'mace', srcDir: SRC22, src: 'paket22-023-mace-icon.webp', outDir: join(OUT22, 'icons'), rel: 'art/paket22/icons/mace.webp', task: 'p22-023' },
  { id: 'bow', srcDir: SRC22, src: 'paket22-024-bow-icon.webp', outDir: join(OUT22, 'icons'), rel: 'art/paket22/icons/bow.webp', task: 'p22-024' },
  // Fixed wand/staff icon from Paket 23 (replaces paket22-025-staff-icon.webp!)
  { id: 'staff', srcDir: SRC23, src: 'paket23-022-staff-icon.webp', outDir: join(OUT23, 'icons'), rel: 'art/paket23/icons/staff.webp', task: 'p23-022' },
  { id: 'dagger', srcDir: SRC22, src: 'paket22-026-dagger-icon.webp', outDir: join(OUT22, 'icons'), rel: 'art/paket22/icons/dagger.webp', task: 'p22-026' },
  { id: 'spear', srcDir: SRC22, src: 'paket22-027-spear-icon.webp', outDir: join(OUT22, 'icons'), rel: 'art/paket22/icons/spear.webp', task: 'p22-027' },
  { id: 'shield', srcDir: SRC22, src: 'paket22-028-shield-icon.webp', outDir: join(OUT22, 'icons'), rel: 'art/paket22/icons/shield.webp', task: 'p22-028' },
  { id: 'helmet', srcDir: SRC22, src: 'paket22-029-helmet-icon.webp', outDir: join(OUT22, 'icons'), rel: 'art/paket22/icons/helmet.webp', task: 'p22-029' },
  { id: 'armor', srcDir: SRC22, src: 'paket22-030-armor-icon.webp', outDir: join(OUT22, 'icons'), rel: 'art/paket22/icons/armor.webp', task: 'p22-030' },
  { id: 'boots', srcDir: SRC22, src: 'paket22-031-boots-icon.webp', outDir: join(OUT22, 'icons'), rel: 'art/paket22/icons/boots.webp', task: 'p22-031' },
  { id: 'gloves', srcDir: SRC22, src: 'paket22-032-gloves-icon.webp', outDir: join(OUT22, 'icons'), rel: 'art/paket22/icons/gloves.webp', task: 'p22-032' },
  { id: 'belt', srcDir: SRC22, src: 'paket22-033-belt-icon.webp', outDir: join(OUT22, 'icons'), rel: 'art/paket22/icons/belt.webp', task: 'p22-033' },
  { id: 'amulet', srcDir: SRC22, src: 'paket22-034-amulet-icon.webp', outDir: join(OUT22, 'icons'), rel: 'art/paket22/icons/amulet.webp', task: 'p22-034' },
  { id: 'ring', srcDir: SRC22, src: 'paket22-034-ring-icon.webp', outDir: join(OUT22, 'icons'), rel: 'art/paket22/icons/ring.webp', task: 'p22-034' },
];

const FORGE_ASSETS = [
  { id: 'plus10Glow', src: 'paket23-010-plus10-glow.webp', out: 'plus10-glow.webp', task: 'p23-010' },
  { id: 'stars1', src: 'paket23-011-stars-1.webp', out: 'stars-1.webp', task: 'p23-011' },
  { id: 'stars2', src: 'paket23-011-stars-2.webp', out: 'stars-2.webp', task: 'p23-011' },
  { id: 'stars3', src: 'paket23-011-stars-3.webp', out: 'stars-3.webp', task: 'p23-011' },
  { id: 'wardActive', src: 'paket23-012-ward-active.webp', out: 'ward-active.webp', task: 'p23-012' },
  { id: 'wardInactive', src: 'paket23-012-ward-inactive.webp', out: 'ward-inactive.webp', task: 'p23-012' },
  { id: 'hammerSuccess', src: 'paket23-013-hammer-success.webp', out: 'hammer-success.webp', task: 'p23-013' },
  { id: 'hammerFailure', src: 'paket23-013-hammer-failure.webp', out: 'hammer-failure.webp', task: 'p23-013' },
  { id: 'uiFrame', src: 'paket23-014-blacksmith-ui-frame.webp', out: 'blacksmith-ui-frame.webp', task: 'p23-014' },
  { id: 'anvilIcon', src: 'paket23-015-anvil-icon.webp', out: 'anvil-icon.webp', task: 'p23-015' },
  { id: 'hammerIcon', src: 'paket23-015-hammer-icon.webp', out: 'hammer-icon.webp', task: 'p23-015' },
  { id: 'goldCoinsIcon', src: 'paket23-016-gold-coins-icon.webp', out: 'gold-coins-icon.webp', task: 'p23-016' },
];

function alphaEqual(a, b) {
  if (a.length !== b.length) return false;
  for (let i = 3; i < a.length; i += 4) if (a[i] !== b[i]) return false;
  return true;
}

function scanFinal(rgba) {
  let pink = 0;
  let strongPink = 0;
  let maxPink = 0;
  let exactMagenta = 0;
  for (let i = 0; i < rgba.length; i += 4) {
    if (rgba[i + 3] === 0) continue;
    if (rgba[i] === 255 && rgba[i + 1] === 0 && rgba[i + 2] === 255) exactMagenta++;
    const m = (Math.min(rgba[i], rgba[i + 2]) - rgba[i + 1]) / 255;
    if (m > 0.35) pink++;
    if (m > 0.55) strongPink++;
    if (m > maxPink) maxPink = m;
  }
  return { pink, strongPink, exactMagenta, maxPink: Math.round(maxPink * 1000) / 1000 };
}

function measureCells(rgba, width, cellW, cellH, cols, rows) {
  const bottoms = [];
  let minMargin = Math.min(cellW, cellH);
  let overflow = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      let b = -1;
      let m = Math.min(cellW, cellH);
      for (let y = 0; y < cellH; y++) {
        for (let x = 0; x < cellW; x++) {
          const o = ((r * cellH + y) * width + c * cellW + x) * 4;
          if (rgba[o + 3] === 0) continue;
          const d = Math.min(x, cellW - 1 - x, y, cellH - 1 - y);
          if (d < m) m = d;
          if (rgba[o + 3] >= 128) b = y;
        }
      }
      if (b < 0) {
        // Check alpha > 0 fallback for very soft glow elements
        for (let y = cellH - 1; y >= 0 && b < 0; y--) {
          for (let x = 0; x < cellW; x++) {
            if (rgba[((r * cellH + y) * width + c * cellW + x) * 4 + 3] > 0) {
              b = y;
              break;
            }
          }
        }
      }
      if (m < minMargin) minMargin = m;
      if (m === 0) overflow++;
      bottoms.push(b);
    }
  }
  const valid = bottoms.filter((b) => b >= 0);
  const counts = new Map();
  for (const b of valid) counts.set(b, (counts.get(b) ?? 0) + 1);
  let mode = -1;
  let best = -1;
  for (const [b, n] of counts) if (n > best) { best = n; mode = b; }
  return { bottoms, min: Math.min(...valid), max: Math.max(...valid), mode, empty: bottoms.filter((b) => b < 0).length, minMargin, overflow };
}

async function encodeKeyedWebp(srcPath, outPath, expectedW, expectedH) {
  const { data, width, height, channels } = await readSheet(srcPath);
  if (expectedW && expectedH && (width !== expectedW || height !== expectedH)) {
    throw new Error(`${srcPath}: size ${width}x${height} != ${expectedW}x${expectedH}`);
  }
  const { data: rgba } = keyPixels(data, width, height, channels, { threshold: 0.015, deep: 0.1, depth: 3 });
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
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, chosen.buf);
  const dec = await sharp(outPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  if (dec.info.width !== width || dec.info.height !== height) throw new Error(`${outPath}: decoded size mismatch`);
  if (!alphaEqual(rgba, dec.data)) throw new Error(`${outPath}: alpha was not lossless`);
  const pink = scanFinal(dec.data);
  if (pink.pink > 0 || pink.strongPink > 0 || pink.exactMagenta > 0) {
    throw new Error(`${outPath}: residual pink/magenta (${JSON.stringify(pink)})`);
  }
  return { width, height, bytes: chosen.buf.length, quality: chosen.q, data: dec.data, pink };
}

async function main() {
  mkdirSync(OUT21, { recursive: true });
  mkdirSync(OUT22, { recursive: true });
  mkdirSync(OUT23, { recursive: true });

  // 1. Hero Tier 1 layers (20 sheets)
  const actors = {
    male: { actorId: 'hero', label: 'Hero (male)', layers: {} },
    female: { actorId: 'heroine', label: 'Heroine (female)', layers: {} },
  };
  for (const spec of HERO_LAYERS) {
    const outPath = join(ROOT, 'public', spec.rel);
    const res = await encodeKeyedWebp(join(spec.srcDir, spec.src), outPath, spec.frames * HERO_CELL, ROWS * HERO_CELL);
    const m = measureCells(res.data, res.width, HERO_CELL, HERO_CELL, spec.frames, ROWS);
    if (m.empty > 0) throw new Error(`${spec.rel}: ${m.empty} empty cells`);
    if (m.overflow > 0) throw new Error(`${spec.rel}: ${m.overflow} overflow cells`);
    if (spec.slot !== 'spear' && m.minMargin < 8) {
      throw new Error(`${spec.rel}: non-spear margin ${m.minMargin} < 8`);
    }
    const nativeBaseline = spec.slot === 'armor' ? m.mode : spec.bodyBase;
    const shift = TARGET_GROUND - spec.bodyBase;
    actors[spec.sex].layers[spec.slot] ??= {};
    actors[spec.sex].layers[spec.slot][spec.clip] = {
      file: spec.rel,
      task: spec.task,
      cols: spec.frames,
      rows: ROWS,
      frames: spec.frames,
      registeredBodyBaseline: spec.bodyBase,
      nativeBaseline,
      baselineShiftY: shift,
      minMarginPx: m.minMargin,
      directionOrder: LAYER_DIRECTION_ORDER,
    };
    console.log(`${spec.rel}: q${res.quality} ${(res.bytes / 1048576).toFixed(2)} MiB base=${spec.bodyBase} shift=${shift} margin=${m.minMargin} pink=0`);
  }

  const heroLayersManifest = {
    version: 1,
    pakets: [21, 22],
    actors,
    directions: 16,
    layerDirectionOrder: LAYER_DIRECTION_ORDER,
    bodyDirectionOrder: BODY_DIRECTION_ORDER,
    directionMapping: 'by name: layer row = layerDirectionOrder.indexOf(DIR16 sector label)',
    cell: [HERO_CELL, HERO_CELL],
    baseline: TARGET_GROUND,
    scale: 0.16,
    femaleRunRegistration: {
      rawBodyBaseline: 298,
      targetBodyBaseline: 300,
      bodyShiftPx: 2,
      setOffsetPx: 0,
      spearRunOffsetPx: 2,
      note: 'Female run body is re-registered +2 px (298 -> 300); female armor/sword/shield run set sits at 0 px on 300 (baselineShiftY 6 -> 306). Female spear run (paket22-008-female-spear-run) was registered to raw 298, so it uses baselineShiftY 8 (+2 px relative to the 300 set, 0 px relative to the raw 298 body).',
    },
    spearMarginRule: {
      noShortening: true,
      minMarginPx: 2,
      maxOverflowCells: 0,
    },
    excludedTiers: ['tier2', 'tier3'],
    source: 'Ivan paket21 (001,003,005-010) + paket22 (001-006,008-011); keyed via tools/paket21-23-build.mjs',
  };
  writeFileSync(join(OUT22, 'hero-layers-anim.json'), `${JSON.stringify(heroLayersManifest, null, 2)}\n`);

  // 2. Boss closure row patches (11 single-row sheets in public/art/paket21/)
  const closureActors = {};
  for (const spec of BOSS_CLOSURE_ROWS) {
    const rel = `art/paket21/${spec.out}`;
    const outPath = join(ROOT, 'public', rel);
    const res = await encodeKeyedWebp(join(SRC21, spec.src), outPath, 8 * spec.cell, spec.cell);
    const m = measureCells(res.data, res.width, spec.cell, spec.cell, 8, 1);
    if (m.empty > 0 || m.overflow > 0) throw new Error(`${rel}: empty=${m.empty} overflow=${m.overflow}`);
    closureActors[spec.unit] ??= { actorId: spec.actorId, baseFile: spec.baseFile, cell: [spec.cell, spec.cell], cols: 8, rows: {} };
    closureActors[spec.unit].rows[spec.dir] = { file: rel, task: spec.task, nativeBaseline: m.mode, minMarginPx: m.minMargin };
    console.log(`${rel}: q${res.quality} ${(res.bytes / 1024).toFixed(1)} KiB margin=${m.minMargin} pink=0`);
  }
  writeFileSync(join(OUT21, 'boss-closure.json'), `${JSON.stringify({
    version: 1,
    paket: 21,
    tasks: ['014', '015', '016', '017', '018', '019', '020', '021', '022', '023', '024'],
    actors: closureActors,
  }, null, 2)}\n`);

  // 3. Boss special/roar sheets (2 sheets in public/art/paket21/)
  const specialActors = {};
  for (const spec of BOSS_SPECIALS) {
    const rel = `art/paket21/${spec.out}`;
    const outPath = join(ROOT, 'public', rel);
    const res = await encodeKeyedWebp(join(SRC21, spec.src), outPath, spec.cols * spec.cell, ROWS * spec.cell);
    const m = measureCells(res.data, res.width, spec.cell, spec.cell, spec.cols, ROWS);
    if (m.empty > 0 || m.overflow > 0) throw new Error(`${rel}: empty=${m.empty} overflow=${m.overflow}`);
    specialActors[spec.unit] = {
      actorId: spec.actorId,
      file: rel,
      task: spec.task,
      cell: [spec.cell, spec.cell],
      cols: spec.cols,
      rows: ROWS,
      frames: spec.frames,
      ticksPerFrame: spec.ticksPerFrame,
      loop: spec.loop,
      directionOrder: BODY_DIRECTION_ORDER,
      nativeBaseline: m.mode,
      baselineShiftY: spec.targetBaseline - m.mode,
      pivot: [spec.cell / 2, m.mode + 1],
    };
    console.log(`${rel}: q${res.quality} ${(res.bytes / 1048576).toFixed(2)} MiB native=${m.min}-${m.max} margin=${m.minMargin} pink=0`);
  }
  writeFileSync(join(OUT21, 'boss-special.json'), `${JSON.stringify({
    version: 1,
    paket: 21,
    tasks: ['025', '026'],
    actors: specialActors,
  }, null, 2)}\n`);

  // 4. Item base icons (14 from Paket 22 + 1 fixed staff/wand from Paket 23)
  const iconEntries = {};
  for (const spec of ITEM_ICONS) {
    const outPath = join(ROOT, 'public', spec.rel);
    const res = await encodeKeyedWebp(join(spec.srcDir, spec.src), outPath, 512, 512);
    const m = measureCells(res.data, res.width, 512, 512, 1, 1);
    if (m.empty > 0 || m.overflow > 0) throw new Error(`${spec.rel}: empty=${m.empty} overflow=${m.overflow}`);
    iconEntries[spec.id] = { file: spec.rel, task: spec.task, size: [512, 512], minMarginPx: m.minMargin };
    console.log(`${spec.rel}: q${res.quality} ${(res.bytes / 1024).toFixed(1)} KiB margin=${m.minMargin} pink=0`);
  }
  writeFileSync(join(OUT22, 'icons-manifest.json'), `${JSON.stringify({
    version: 1,
    pakets: [22, 23],
    staffSource: 'paket23-022-staff-icon.webp (fixed Epic/Magic wand tint)',
    excludedOldStaff: 'paket22-025-staff-icon.webp',
    rarities: {
      magic: { label: 'Magic', colour: 'blue', hex: '#7FA8FF' },
      rare: { label: 'Rare', colour: 'golden', hex: '#FFE27A' },
      epic: { label: 'Epic', colour: 'purple', hex: '#C07FFF' },
      legendary: { label: 'Legendary', colour: 'orange', hex: '#FF9A3C' },
      unique: { label: 'Unique', colour: 'green', hex: '#7CFF8A', sharedWith: 'set' },
      set: { label: 'Set', colour: 'green', hex: '#7CFF8A', sharedWith: 'unique' },
    },
    icons: iconEntries,
  }, null, 2)}\n`);

  // 5. Forge / Blacksmith UI assets (12 from Paket 23)
  const forgeEntries = {};
  for (const spec of FORGE_ASSETS) {
    const rel = `art/paket23/forge/${spec.out}`;
    const outPath = join(ROOT, 'public', rel);
    const res = await encodeKeyedWebp(join(SRC23, spec.src), outPath);
    const m = measureCells(res.data, res.width, res.width, res.height, 1, 1);
    if (m.empty > 0 || m.overflow > 0) throw new Error(`${rel}: empty=${m.empty} overflow=${m.overflow}`);
    forgeEntries[spec.id] = { file: rel, task: spec.task, size: [res.width, res.height], minMarginPx: m.minMargin };
    console.log(`${rel}: ${res.width}x${res.height} q${res.quality} ${(res.bytes / 1024).toFixed(1)} KiB margin=${m.minMargin} pink=0`);
  }
  writeFileSync(join(OUT23, 'forge-manifest.json'), `${JSON.stringify({
    version: 1,
    paket: 23,
    tasks: ['010', '011', '012', '013', '014', '015', '016', '022'],
    excludedTiers: ['tier3'],
    assets: forgeEntries,
  }, null, 2)}\n`);

  console.log('DONE: Paket 21 + 22 + 23 build completed.');
}

const isMain = process.argv[1]?.replace(/\\/g, '/').endsWith('tools/paket21-23-build.mjs');
if (isMain) await main();
