#!/usr/bin/env node
// Paket 20 Claim 4 build: key the 16 Act 1 enemy walk sheets (tasks 010-019), the 4 mercenary
// walk sheets (tasks 018-019) and the 8 enemy attack/death/hurt sheets (tasks 025-028) with the
// paket19 keying pipeline (exact #FF00FF -> alpha, fringe/deep un-premultiply, no repaint),
// compress ONLY the final alpha result to WebP (lossy colour, lossless alpha, < 3 MiB per sheet)
// into public/art/paket20/, and write public/art/paket20/enemy-anim.json + merc-anim.json.
//
// - Art is never shifted or repainted. Each clip keeps its native foot row (nativeBaseline);
//   the manifest records baselineShiftY = target - nativeBaseline and the runtime anchors each
//   clip at nativeBaseline + 1, so every clip's feet sit on the shared ground point.
// - Flying walk sheets (imp, cinderling, mire-wisp) keep their designed vertical bob: the
//   nativeBaseline of a flying walk is the ground line (lowest rest frame = max bottom row),
//   the other frames hover 0/5/9/5 px (cinderling, mire-wisp) or 0/4/11/4 px (imp) above it.
// - Direction rows: walk/merc sheets are paket-19 order (row 0 = S, 1 = SSW ... 15 = SSE, "ccw");
//   attack/death/hurt sheets (025-028) are paket-20 task order (row 0 = S, 1 = SSE ... 15 = SSW, "cw").
//
// Usage: node tools/paket20-c4-build.mjs [--stats <out.json>] [--only <out-name>]
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { keyPixels, readSheet } from './paket19-keying.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = 'D:/downloads/_paket20-orig';
const OUT = join(ROOT, 'public/art/paket20');
const ROWS = 16;
const CELL = 256;
const MAX_BIN = 3 * 1024 * 1024;

export const DIRECTION_ORDER_CCW = [
  'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW', 'N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE',
];
export const DIRECTION_ORDER_CW = [
  'S', 'SSE', 'SE', 'ESE', 'E', 'ENE', 'NE', 'NNE', 'N', 'NNW', 'NW', 'WNW', 'W', 'WSW', 'SW', 'SSW',
];

/** Flying walk sheets: the vertical bob is by design (feet off the ground in 6 of 8 frames). */
export const FLYING = new Set(['imp', 'cinderling', 'mire-wisp']);

/** 16 Act 1 enemy families: walk (010-017) + attack/death/hurt for the first 8 (025-028). */
export const ENEMIES = [
  {
    family: 'briar-hound', label: 'Briar Hound',
    walk: { src: 'paket20-010-briar-hound-walk.webp', task: '010' },
    attack: { src: 'paket20-025-briar-hound-attack.webp', task: '025' },
    death: { src: 'paket20-025-briar-hound-death.webp', task: '025' },
    hurt: { src: 'paket20-025-briar-hound-hurt.webp', task: '025' },
  },
  {
    family: 'thorn-boar', label: 'Thorn Boar',
    walk: { src: 'paket20-010-thorn-boar-walk.webp', task: '010' },
    attack: { src: 'paket20-025-thorn-boar-attack.webp', task: '025' },
    death: { src: 'paket20-025-thorn-boar-death.webp', task: '025' },
    hurt: { src: 'paket20-025-thorn-boar-hurt.webp', task: '025' },
  },
  {
    family: 'gnoll', label: 'Gnoll',
    walk: { src: 'paket20-011-gnoll-walk.webp', task: '011' },
    attack: { src: 'paket20-026-gnoll-attack.webp', task: '026' },
    death: { src: 'paket20-026-gnoll-death.webp', task: '026' },
    hurt: { src: 'paket20-026-gnoll-hurt.webp', task: '026' },
  },
  {
    family: 'imp', label: 'Imp',
    walk: { src: 'paket20-011-imp-walk.webp', task: '011' },
    attack: { src: 'paket20-026-imp-attack.webp', task: '026' },
    death: { src: 'paket20-026-imp-death.webp', task: '026' },
    hurt: { src: 'paket20-026-imp-hurt.webp', task: '026' },
  },
  {
    family: 'skeleton', label: 'Skeleton',
    walk: { src: 'paket20-012-skeleton-walk.webp', task: '012' },
    attack: { src: 'paket20-027-skeleton-attack.webp', task: '027' },
    death: { src: 'paket20-027-skeleton-death.webp', task: '027' },
    hurt: { src: 'paket20-027-skeleton-hurt.webp', task: '027' },
  },
  {
    family: 'zombie', label: 'Zombie',
    walk: { src: 'paket20-012-zombie-walk.webp', task: '012' },
    attack: { src: 'paket20-027-zombie-attack.webp', task: '027' },
    death: { src: 'paket20-027-zombie-death.webp', task: '027' },
    hurt: { src: 'paket20-027-zombie-hurt.webp', task: '027' },
  },
  {
    family: 'cinderling', label: 'Cinderling',
    walk: { src: 'paket20-013-cinderling-walk.webp', task: '013' },
    attack: { src: 'paket20-028-cinderling-attack.webp', task: '028' },
    death: { src: 'paket20-028-cinderling-death.webp', task: '028' },
    hurt: { src: 'paket20-028-cinderling-hurt.webp', task: '028' },
  },
  {
    family: 'spore-matron', label: 'Spore Matron',
    walk: { src: 'paket20-013-spore-matron-walk.webp', task: '013' },
    attack: { src: 'paket20-028-spore-matron-attack.webp', task: '028' },
    death: { src: 'paket20-028-spore-matron-death.webp', task: '028' },
    hurt: { src: 'paket20-028-spore-matron-hurt.webp', task: '028' },
  },
  { family: 'claw-viper', label: 'Claw Viper', walk: { src: 'paket20-014-claw-viper-walk.webp', task: '014' } },
  { family: 'gloom-stag', label: 'Gloom Stag', walk: { src: 'paket20-014-gloom-stag-walk.webp', task: '014' } },
  { family: 'fallen-shaman', label: 'Fallen Shaman', walk: { src: 'paket20-015-fallen-shaman-walk.webp', task: '015' } },
  { family: 'quill-fiend', label: 'Quill Fiend', walk: { src: 'paket20-015-quill-fiend-walk.webp', task: '015' } },
  { family: 'pale-burrower', label: 'Pale Burrower', walk: { src: 'paket20-016-pale-burrower-walk.webp', task: '016' } },
  { family: 'rootbound', label: 'Rootbound', walk: { src: 'paket20-016-rootbound-walk.webp', task: '016' } },
  { family: 'husk-knight', label: 'Husk Knight', walk: { src: 'paket20-017-husk-knight-walk.webp', task: '017' } },
  { family: 'mire-wisp', label: 'Mire Wisp', walk: { src: 'paket20-017-mire-wisp-walk.webp', task: '017' } },
];

/** The 4 mercenaries with paket20 walk sheets (tasks 018-019), mapped to their paket12 units. */
export const MERCS = [
  {
    actorId: 'bram-tolliver', name: 'Bram Tolliver', unit: 'paket12-021', mercId: 'merc-thornwick-levyman', className: 'Warrior',
    walk: { src: 'paket20-018-bram-tolliver-walk.webp', task: '018' },
  },
  {
    actorId: 'sella-marrow', name: 'Sella Marrow', unit: 'paket12-022', mercId: 'merc-parish-sexton', className: 'Necromancer',
    walk: { src: 'paket20-018-sella-marrow-walk.webp', task: '018' },
  },
  {
    actorId: 'odo-fenwick', name: 'Odo Fenwick', unit: 'paket12-023', mercId: 'merc-alder-poacher', className: 'Archer',
    walk: { src: 'paket20-019-odo-fenwick-walk.webp', task: '019' },
  },
  {
    actorId: 'marta-quill', name: 'Marta Quill', unit: 'paket12-024', mercId: 'merc-hedge-leech', className: 'Mage',
    walk: { src: 'paket20-019-marta-quill-walk.webp', task: '019' },
  },
];

/** Last visible row (alpha > 0) per cell + min/max/mode/median. */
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
  const valid = bottoms.filter((b) => b >= 0).sort((a, b) => a - b);
  const counts = new Map();
  for (const b of valid) counts.set(b, (counts.get(b) ?? 0) + 1);
  let mode = -1;
  let best = -1;
  for (const [b, n] of counts) if (n > best) { best = n; mode = b; }
  return {
    bottoms,
    min: Math.min(...valid),
    max: Math.max(...valid),
    mode,
    median: valid[Math.floor(valid.length / 2)],
    empty: bottoms.filter((b) => b < 0).length,
  };
}

function measureGeometry(rgba, width, cell, cols) {
  let minMargin = cell;
  let overflow = 0;
  let edgeTouch = 0;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < cols; c++) {
      let m = cell;
      let touch = false;
      for (let y = 0; y < cell; y++) {
        for (let x = 0; x < cell; x++) {
          const o = ((r * cell + y) * width + c * cell + x) * 4;
          if (rgba[o + 3] === 0) continue;
          const d = Math.min(x, cell - 1 - x, y, cell - 1 - y);
          if (d < m) m = d;
          if (d === 0) touch = true;
        }
      }
      if (m < minMargin) minMargin = m;
      if (m < 8) overflow++;
      if (touch) edgeTouch++;
    }
  }
  return { minMargin, overflow, edgeTouch };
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

async function buildSheet(spec) {
  const srcPath = join(SRC, spec.src);
  const { data, width, height, channels } = await readSheet(srcPath);
  if (width !== spec.frames * CELL || height !== ROWS * CELL) {
    throw new Error(`${spec.src}: size ${width}x${height} != ${spec.frames * CELL}x${ROWS * CELL}`);
  }
  const { data: rgba, stats: keyStats } = keyPixels(data, width, height, channels, { threshold: 0.015, deep: 0.1, depth: 3 });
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
  const bottoms = measureBottoms(dec.data, width, CELL, spec.frames);
  const geometry = measureGeometry(dec.data, width, CELL, spec.frames);
  const meta = await sharp(outPath).metadata();
  // Ground line: flying walk sheets keep their designed bob, so the ground line is the lowest
  // rest frame (max bottom); every other sheet anchors on the most common foot row (mode).
  const nativeBaseline = spec.flyingWalk ? bottoms.max : bottoms.mode;
  console.log(
    `${spec.out}: ${width}x${height} q${chosen.q} ${(chosen.buf.length / 1048576).toFixed(2)} MiB alphaLossless=${alphaLossless} ` +
      `native=${bottoms.min}-${bottoms.max} (mode ${bottoms.mode}, anchor ${nativeBaseline}) margin=${geometry.minMargin} overflow=${geometry.overflow} ` +
      `pink=${final.pink}/${final.strongPink} maxPink=${final.maxPink}`,
  );
  return {
    ...spec,
    width,
    height,
    bytes: chosen.buf.length,
    quality: chosen.q,
    hasAlpha: Boolean(meta.hasAlpha),
    alphaLossless,
    keyStats,
    final,
    nativeBaseline,
    nativeMin: bottoms.min,
    nativeMax: bottoms.max,
    nativeMode: bottoms.mode,
    bobRangePx: bottoms.max - bottoms.min,
    emptyCells: bottoms.empty,
    geometry,
  };
}

function clipEntry(r, directionOrder) {
  return {
    file: `art/paket20/${r.out}`,
    cols: r.frames,
    rows: ROWS,
    frames: r.frames,
    ticksPerFrame: r.ticksPerFrame,
    loop: r.loop,
    task: r.task,
    directionOrder,
    nativeBaseline: r.nativeBaseline,
    nativeMin: r.nativeMin,
    nativeMax: r.nativeMax,
    baselineShiftY: r.baselineShiftY,
    pivot: [CELL / 2, r.nativeBaseline + 1],
  };
}

function enemyManifest(results) {
  const families = {};
  for (const fam of ENEMIES) {
    const rs = results.filter((r) => r.kind === 'enemy' && r.family === fam.family);
    if (rs.length === 0) continue;
    const walk = rs.find((r) => r.clip === 'walk');
    const target = walk.nativeBaseline;
    const clips = {};
    for (const clip of ['walk', 'attack', 'death', 'hit']) {
      const r = rs.find((x) => x.clip === clip);
      if (!r) continue;
      r.baselineShiftY = target - r.nativeBaseline;
      clips[clip] = clipEntry(r, r.directionOrder);
    }
    families[fam.family] = {
      family: fam.family,
      unit: `paket20-enemy-${fam.family}`,
      label: fam.label,
      cell: [CELL, CELL],
      baseline: target,
      pivot: [CELL / 2, target + 1],
      flying: FLYING.has(fam.family),
      clips,
    };
  }
  return {
    version: 1,
    paket: 20,
    tasks: ['010', '011', '012', '013', '014', '015', '016', '017', '018', '019', '025', '026', '027', '028'],
    families,
    directions: 16,
    directionOrder: { ccw: DIRECTION_ORDER_CCW, cw: DIRECTION_ORDER_CW },
    grid: 'frames across columns, direction down rows; walk rows are ccw (row 0 = S, row 15 = SSE), attack/death/hurt rows are cw (row 0 = S, row 15 = SSW = DIR16 sector index)',
    baselineNote:
      'Art is never shifted. Each clip keeps its native foot row (nativeBaseline); the runtime anchors each clip at nativeBaseline + 1 so its feet sit on the shared ground point. baselineShiftY = baseline - nativeBaseline is the programmatic shift relative to the family target ground row (walk native baseline). Flying walk sheets (imp, cinderling, mire-wisp) keep their designed vertical bob: nativeBaseline is the ground line (lowest rest frame) and the other frames hover above it.',
    source:
      'Ivan paket20 tasks 010-019 (16 enemy walk + 4 merc walk) + 025-028 (8 enemy attack/death/hurt); keyed and compressed by tools/paket20-c4-build.mjs',
  };
}

function mercManifest(results) {
  const mercs = {};
  for (const m of MERCS) {
    const r = results.find((x) => x.kind === 'merc' && x.actorId === m.actorId);
    if (!r) continue;
    r.baselineShiftY = 0;
    mercs[m.actorId] = {
      actorId: m.actorId,
      name: m.name,
      unit: m.unit,
      mercId: m.mercId,
      className: m.className,
      cell: [CELL, CELL],
      baseline: r.nativeBaseline,
      pivot: [CELL / 2, r.nativeBaseline + 1],
      clips: { walk: clipEntry(r, 'ccw') },
    };
  }
  return {
    version: 1,
    paket: 20,
    tasks: ['018', '019'],
    mercs,
    directions: 16,
    directionOrder: { ccw: DIRECTION_ORDER_CCW },
    grid: 'frames across columns, direction down rows; walk rows are ccw (row 0 = S, row 15 = SSE)',
    baselineNote:
      'Art is never shifted. The walk clip keeps its native foot row (nativeBaseline 239); the runtime anchors it at nativeBaseline + 1. Other clips (attack/hit/death/special) stay on the paket12 anim.json sheets for the same unit.',
    source:
      'Ivan paket20 tasks 018-019 (Bram Tolliver, Sella Marrow, Odo Fenwick, Marta Quill walk); keyed and compressed by tools/paket20-c4-build.mjs',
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
  const specs = [];
  for (const fam of ENEMIES) {
    const flying = FLYING.has(fam.family);
    specs.push({
      kind: 'enemy', family: fam.family, clip: 'walk', src: fam.walk.src, out: `enemy-${fam.family}-walk.webp`,
      task: fam.walk.task, frames: 8, ticksPerFrame: 2, loop: true, directionOrder: 'ccw', flyingWalk: flying,
    });
    for (const [clip, key] of [['attack', 'attack'], ['death', 'death'], ['hit', 'hurt']]) {
      const c = fam[key];
      if (!c) continue;
      specs.push({
        kind: 'enemy', family: fam.family, clip, src: c.src, out: `enemy-${fam.family}-${key}.webp`,
        task: c.task, frames: clip === 'hit' ? 2 : 4, ticksPerFrame: clip === 'death' ? 3 : 2, loop: false,
        directionOrder: 'cw', flyingWalk: false,
      });
    }
  }
  for (const m of MERCS) {
    specs.push({
      kind: 'merc', actorId: m.actorId, clip: 'walk', src: m.walk.src, out: `merc-${m.actorId}-walk.webp`,
      task: m.walk.task, frames: 8, ticksPerFrame: 2, loop: true, directionOrder: 'ccw', flyingWalk: false,
    });
  }
  const results = [];
  for (const spec of specs) {
    if (only && spec.out !== only) continue;
    results.push(await buildSheet(spec));
  }
  if (!only) {
    const enemy = enemyManifest(results);
    const merc = mercManifest(results);
    writeFileSync(join(OUT, 'enemy-anim.json'), `${JSON.stringify(enemy, null, 2)}\n`);
    writeFileSync(join(OUT, 'merc-anim.json'), `${JSON.stringify(merc, null, 2)}\n`);
    const total = results.reduce((a, r) => a + r.bytes, 0);
    console.log(
      `manifests: public/art/paket20/enemy-anim.json (${Object.keys(enemy.families).length} families) + merc-anim.json (${Object.keys(merc.mercs).length} mercs); ` +
        `${results.length} sheets, ${(total / 1048576).toFixed(2)} MiB total`,
    );
    for (const fam of Object.values(enemy.families)) {
      const shifts = Object.entries(fam.clips).map(([k, c]) => `${k}:${c.nativeBaseline}${c.baselineShiftY >= 0 ? '+' : ''}${c.baselineShiftY}`).join(' ');
      console.log(`  ${fam.family}: target ${fam.baseline} | ${shifts}`);
    }
  }
  if (statsPath) writeFileSync(statsPath, JSON.stringify(results, null, 2));
}

const isMain = process.argv[1]?.replace(/\\/g, '/').endsWith('tools/paket20-c4-build.mjs');
if (isMain) await main();
