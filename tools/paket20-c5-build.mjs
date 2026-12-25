#!/usr/bin/env node
// Paket 20 Claim 5 build: key the 2 Act 2 enemy full sets (tasks 029-030: glasswing,
// salt-crab; walk/attack/death/hurt) and the 3 Redmarsh NPC sets (task 031: hale, tull,
// zahra; idle/walk) with the paket19 keying pipeline (exact #FF00FF -> alpha, fringe/deep
// un-premultiply, no repaint), compress ONLY the final alpha result to WebP (lossy colour,
// lossless alpha, < 3 MiB per sheet) into public/art/paket20/, merge glasswing + salt-crab
// into public/art/paket20/enemy-anim.json, and write public/art/paket20/npc-anim.json.
//
// - Art is never shifted or repainted. Each clip keeps its native foot row (nativeBaseline);
//   the manifest records baselineShiftY = target - nativeBaseline and the runtime anchors each
//   clip at nativeBaseline + 1, so every clip's feet sit on the shared ground point.
// - Direction rows: ALL 14 Claim 5 sheets (029-031) are paket-20 clockwise order
//   (row 0 = S, 1 = SSE ... 15 = SSW = DIR16 sector index, "cw").
//
// Usage: node tools/paket20-c5-build.mjs [--stats <out.json>] [--only <out-name>]
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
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

export const DIRECTION_ORDER_CW = [
  'S', 'SSE', 'SE', 'ESE', 'E', 'ENE', 'NE', 'NNE', 'N', 'NNW', 'NW', 'WNW', 'W', 'WSW', 'SW', 'SSW',
];

/** 2 Act 2 enemy families (tasks 029-030): full 4-clip sets, all cw. */
export const CLAIM5_ENEMIES = [
  {
    family: 'glasswing',
    label: 'Glasswing',
    walk: { src: 'paket20-029-glasswing-walk.webp', task: '029' },
    attack: { src: 'paket20-029-glasswing-attack.webp', task: '029' },
    death: { src: 'paket20-029-glasswing-death.webp', task: '029' },
    hurt: { src: 'paket20-029-glasswing-hurt.webp', task: '029' },
  },
  {
    family: 'salt-crab',
    label: 'Salt Crab',
    walk: { src: 'paket20-030-salt-crab-walk.webp', task: '030' },
    attack: { src: 'paket20-030-salt-crab-attack.webp', task: '030' },
    death: { src: 'paket20-030-salt-crab-death.webp', task: '030' },
    hurt: { src: 'paket20-030-salt-crab-hurt.webp', task: '030' },
  },
];

/** 3 Redmarsh NPCs (task 031): idle (4 frames) + walk (8 frames), all cw. */
export const CLAIM5_NPCS = [
  {
    actorId: 'hale',
    name: 'Warden Hale',
    unit: 'paket12-079',
    npcId: 'field-warden-hale',
    townId: 'town-redmarsh',
    idle: { src: 'paket20-031-hale-idle.webp', task: '031' },
    walk: { src: 'paket20-031-hale-walk.webp', task: '031' },
  },
  {
    actorId: 'tull',
    name: 'Cask-Master Tull',
    unit: 'paket12-051',
    npcId: 'npc-tull-water-seller',
    townId: 'town-redmarsh',
    idle: { src: 'paket20-031-tull-idle.webp', task: '031' },
    walk: { src: 'paket20-031-tull-walk.webp', task: '031' },
  },
  {
    actorId: 'zahra',
    name: 'Chronicler Zahra',
    unit: 'paket12-050',
    npcId: 'npc-zahra-scholar',
    townId: 'town-redmarsh',
    idle: { src: 'paket20-031-zahra-idle.webp', task: '031' },
    walk: { src: 'paket20-031-zahra-walk.webp', task: '031' },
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
    pink,
    strongPink,
    maxPink: Math.round(maxPink * 1000) / 1000,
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
  const nativeBaseline = bottoms.mode;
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

function clipEntry(r) {
  return {
    file: `art/paket20/${r.out}`,
    cols: r.frames,
    rows: ROWS,
    frames: r.frames,
    ticksPerFrame: r.ticksPerFrame,
    loop: r.loop,
    task: r.task,
    directionOrder: 'cw',
    nativeBaseline: r.nativeBaseline,
    nativeMin: r.nativeMin,
    nativeMax: r.nativeMax,
    baselineShiftY: r.baselineShiftY,
    pivot: [CELL / 2, r.nativeBaseline + 1],
  };
}

function mergeEnemyManifest(results) {
  const path = join(OUT, 'enemy-anim.json');
  const existing = JSON.parse(readFileSync(path, 'utf8'));
  const tasks = new Set(existing.tasks ?? []);
  for (const fam of CLAIM5_ENEMIES) {
    const rs = results.filter((r) => r.kind === 'enemy' && r.family === fam.family);
    if (rs.length === 0) continue;
    const walk = rs.find((r) => r.clip === 'walk');
    const target = walk.nativeBaseline;
    const clips = {};
    for (const clip of ['walk', 'attack', 'death', 'hit']) {
      const r = rs.find((x) => x.clip === clip);
      if (!r) continue;
      tasks.add(r.task);
      r.baselineShiftY = target - r.nativeBaseline;
      clips[clip] = clipEntry(r);
    }
    existing.families[fam.family] = {
      family: fam.family,
      unit: `paket20-enemy-${fam.family}`,
      label: fam.label,
      cell: [CELL, CELL],
      baseline: target,
      pivot: [CELL / 2, target + 1],
      flying: false,
      clips,
    };
  }
  existing.tasks = [...tasks].sort();
  existing.grid =
    'frames across columns, direction down rows; Claim 4 walk rows (010-017) are ccw (row 0 = S, row 15 = SSE), Claim 4 attack/death/hurt (025-028) and Claim 5 (029-030) rows are cw (row 0 = S, row 15 = SSW = DIR16 sector index)';
  existing.source =
    'Ivan paket20 tasks 010-019 (16 enemy walk + 4 merc walk) + 025-028 (8 enemy attack/death/hurt) + 029-030 (glasswing, salt-crab full sets); keyed and compressed by tools/paket20-c4-build.mjs + tools/paket20-c5-build.mjs';
  return existing;
}

function npcManifest(results) {
  const npcs = {};
  for (const npc of CLAIM5_NPCS) {
    const rs = results.filter((r) => r.kind === 'npc' && r.actorId === npc.actorId);
    if (rs.length === 0) continue;
    const walk = rs.find((r) => r.clip === 'walk');
    const target = walk.nativeBaseline;
    const clips = {};
    for (const clip of ['idle', 'walk']) {
      const r = rs.find((x) => x.clip === clip);
      if (!r) continue;
      r.baselineShiftY = target - r.nativeBaseline;
      clips[clip] = clipEntry(r);
    }
    npcs[npc.actorId] = {
      actorId: npc.actorId,
      name: npc.name,
      unit: npc.unit,
      npcId: npc.npcId,
      townId: npc.townId,
      cell: [CELL, CELL],
      baseline: target,
      pivot: [CELL / 2, target + 1],
      clips,
    };
  }
  return {
    version: 1,
    paket: 20,
    tasks: ['031'],
    npcs,
    directions: 16,
    directionOrder: { cw: DIRECTION_ORDER_CW },
    grid: 'frames across columns, direction down rows; both idle and walk rows are cw (row 0 = S, row 15 = SSW = DIR16 sector index)',
    baselineNote:
      'Art is never shifted. Each clip keeps its native foot row (nativeBaseline); the runtime anchors each clip at nativeBaseline + 1 so its feet sit on the shared ground point. baselineShiftY = baseline - nativeBaseline is the programmatic shift relative to the actor target ground row (walk native baseline). Other clips (e.g. attack on paket12-079 Hale) stay on the paket12/13 anim.json sheets for the same unit.',
    source:
      'Ivan paket20 task 031 (Redmarsh NPCs: Warden Hale, Cask-Master Tull, Chronicler Zahra idle + walk); keyed and compressed by tools/paket20-c5-build.mjs',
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
  for (const fam of CLAIM5_ENEMIES) {
    specs.push({
      kind: 'enemy',
      family: fam.family,
      clip: 'walk',
      src: fam.walk.src,
      out: `enemy-${fam.family}-walk.webp`,
      task: fam.walk.task,
      frames: 8,
      ticksPerFrame: 2,
      loop: true,
    });
    for (const [clip, key] of [['attack', 'attack'], ['death', 'death'], ['hit', 'hurt']]) {
      const c = fam[key];
      specs.push({
        kind: 'enemy',
        family: fam.family,
        clip,
        src: c.src,
        out: `enemy-${fam.family}-${key}.webp`,
        task: c.task,
        frames: clip === 'hit' ? 2 : 4,
        ticksPerFrame: clip === 'death' ? 3 : 2,
        loop: false,
      });
    }
  }
  for (const npc of CLAIM5_NPCS) {
    specs.push({
      kind: 'npc',
      actorId: npc.actorId,
      clip: 'idle',
      src: npc.idle.src,
      out: `npc-${npc.actorId}-idle.webp`,
      task: npc.idle.task,
      frames: 4,
      ticksPerFrame: 4,
      loop: true,
    });
    specs.push({
      kind: 'npc',
      actorId: npc.actorId,
      clip: 'walk',
      src: npc.walk.src,
      out: `npc-${npc.actorId}-walk.webp`,
      task: npc.walk.task,
      frames: 8,
      ticksPerFrame: 2,
      loop: true,
    });
  }
  const results = [];
  for (const spec of specs) {
    if (only && spec.out !== only) continue;
    results.push(await buildSheet(spec));
  }
  if (!only) {
    const enemy = mergeEnemyManifest(results);
    const npc = npcManifest(results);
    writeFileSync(join(OUT, 'enemy-anim.json'), `${JSON.stringify(enemy, null, 2)}\n`);
    writeFileSync(join(OUT, 'npc-anim.json'), `${JSON.stringify(npc, null, 2)}\n`);
    const total = results.reduce((a, r) => a + r.bytes, 0);
    console.log(
      `manifests: public/art/paket20/enemy-anim.json (${Object.keys(enemy.families).length} families) + npc-anim.json (${Object.keys(npc.npcs).length} npcs); ` +
        `${results.length} new sheets, ${(total / 1048576).toFixed(2)} MiB total`,
    );
    for (const fam of CLAIM5_ENEMIES) {
      const entry = enemy.families[fam.family];
      const shifts = Object.entries(entry.clips)
        .map(([k, c]) => `${k}:${c.nativeBaseline}${c.baselineShiftY >= 0 ? '+' : ''}${c.baselineShiftY}`)
        .join(' ');
      console.log(`  ${entry.family}: target ${entry.baseline} | ${shifts}`);
    }
    for (const entry of Object.values(npc.npcs)) {
      const shifts = Object.entries(entry.clips)
        .map(([k, c]) => `${k}:${c.nativeBaseline}${c.baselineShiftY >= 0 ? '+' : ''}${c.baselineShiftY}`)
        .join(' ');
      console.log(`  ${entry.actorId} (${entry.unit}): target ${entry.baseline} | ${shifts}`);
    }
  }
  if (statsPath) writeFileSync(statsPath, JSON.stringify(results, null, 2));
}

const isMain = process.argv[1]?.replace(/\\/g, '/').endsWith('tools/paket20-c5-build.mjs');
if (isMain) await main();
