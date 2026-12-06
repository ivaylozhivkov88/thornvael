#!/usr/bin/env node
/**
 * Pack a helmet render run (tools/render-mixamo.py --helmet <form>) into the small per-form
 * helmet atlas that the runtime composites over the hero.
 *
 *   node tools/pack-helmet-atlas.mjs --in C:/tmp/helm-full/kettle --out public/sprites/helmets
 *
 * Input : frame_<clip>_<dir>_<n>.png (a crop of the 96px body cell) + render-manifest.json
 * Output: helmets/<unit>.png, <unit>-mask.png, <unit>.json
 *
 * Layout: one column per direction, one row per (clip, frame), each tile a small square.
 * The render's fixed crop is only a generous envelope; here every tile is re-centred on its
 * own alpha bounding box and its body-cell origin is shipped in `thornvael.offsets`, so the
 * head stays pinned to the neck across the whole die/cast travel without an 88px cell.
 *
 * The mask is generated only so the helmet sheet speaks the same sprite contract as a unit
 * atlas (white silhouette, never sampled); the runtime uploads the colour sheet alone.
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import sharp from 'sharp';
import { checkSheet } from '../src/sprites/contract.ts';

const CLIP_ORDER = ['stand', 'walk', 'attack', 'cast', 'hurt', 'die'];
const COMBAT_ANIMS = { stand: 4, walk: 8, attack: 4, cast: 4, hurt: 2, die: 4 };
const MAX_ATLAS = 2048;
const PAD = 2;

function parseArgs(argv) {
  const out = { in: '', out: 'public/sprites/helmets' };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--in') out.in = argv[++i];
    else if (a === '--out') out.out = argv[++i];
    else throw new Error(`unknown argument ${a}`);
  }
  if (!out.in) throw new Error('--in <render dir> is required');
  return out;
}

async function readFrame(path) {
  const { data, info } = await sharp(path).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  if (info.channels !== 4) throw new Error(`${path}: expected RGBA`);
  return { data, w: info.width, h: info.height };
}

function alphaBox(frame, interior) {
  const { data, w, h } = frame;
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!data[(y * w + x) * 4 + 3]) continue;
    if (x < x0) x0 = x;
    if (y < y0) y0 = y;
    if (x > x1) x1 = x;
    if (y > y1) y1 = y;
  }
  if (x1 < 0) return null;
  // A silhouette touching the render envelope is only a bug when that edge lies inside the
  // body cell. At the cell edge it is the same clip the body itself would show.
  if ((x0 === 0 && interior.left) || (y0 === 0 && interior.top) ||
      (x1 === w - 1 && interior.right) || (y1 === h - 1 && interior.bottom))
    throw new Error('helmet silhouette is clipped by the render crop');
  return { x0, y0, x1, y1 };
}

const align8 = (n) => Math.max(8, Math.ceil(n / 8) * 8);

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const inDir = resolve(args.in);
  const outDir = resolve(args.out);
  const manifestPath = join(inDir, 'render-manifest.json');
  if (!existsSync(manifestPath)) throw new Error(`missing ${manifestPath}`);
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  const form = manifest.helmet;
  if (!form) throw new Error('render-manifest.json has no helmet form');
  const unit = `helmet-${form}`;
  const dirs = manifest.dirs;
  if (dirs !== 16) throw new Error(`helmet atlas needs 16 directions, got ${dirs}`);
  if (!Array.isArray(manifest.helmet_crop)) throw new Error('render-manifest.json is missing the crop origin');
  const [cx, cy] = manifest.helmet_crop;
  const heroCell = manifest.hero_cell;
  if (heroCell !== 96) throw new Error(`helmet layers are registered against the 96px hero cell, got ${heroCell}`);
  const firstFrame = await readFrame(join(inDir, 'frame_stand_00_00.png'));
  const interior = { left: cx > 0, top: cy > 0, right: cx + firstFrame.w < heroCell, bottom: cy + firstFrame.h < heroCell };

  const missing = CLIP_ORDER.filter((c) => !manifest.anims[c]);
  if (missing.length) throw new Error(`render is missing clips: ${missing.join(', ')}`);
  for (const clip of CLIP_ORDER) {
    if (manifest.anims[clip].count !== COMBAT_ANIMS[clip])
      throw new Error(`${clip} has ${manifest.anims[clip].count} frames, runtime wants ${COMBAT_ANIMS[clip]}`);
  }

  // Pass 1: measure every frame's silhouette in body-cell coordinates.
  const entries = [];
  let cellW = 0, cellH = 0;
  for (const clip of CLIP_ORDER) {
    for (let n = 0; n < COMBAT_ANIMS[clip]; n++) {
      for (let d = 0; d < dirs; d++) {
        const file = `frame_${clip}_${String(d).padStart(2, '0')}_${String(n).padStart(2, '0')}.png`;
        const frame = await readFrame(join(inDir, file));
        const box = alphaBox(frame, interior);
        if (!box) throw new Error(`${file}: empty helmet frame`);
        const bx = cx + box.x0, by = cy + box.y0;
        const bw = box.x1 - box.x0 + 1, bh = box.y1 - box.y0 + 1;
        cellW = Math.max(cellW, align8(bw + 2 * PAD));
        cellH = Math.max(cellH, align8(bh + 2 * PAD));
        entries.push({ clip, d, n, file, frame, box, bx, by, bw, bh });
      }
    }
  }
  if (cellW > heroCell || cellH > heroCell) throw new Error(`helmet cell ${cellW}x${cellH} exceeds the body cell`);
  const atlasW = cellW * dirs;
  const atlasH = cellH * CLIP_ORDER.reduce((s, c) => s + COMBAT_ANIMS[c], 0);
  if (atlasW > MAX_ATLAS || atlasH > MAX_ATLAS) throw new Error(`atlas ${atlasW}x${atlasH} exceeds ${MAX_ATLAS}`);

  // Pass 2: re-centre each silhouette in the shared cell and record its body-cell origin.
  const color = Buffer.alloc(atlasW * atlasH * 4);
  const mask = Buffer.alloc(atlasW * atlasH * 4);
  const frames = {};
  const offsets = {};
  const animations = Object.fromEntries(CLIP_ORDER.map((c) => [c, []]));
  const hashes = new Map();
  let edge = 0;

  let row = 0;
  for (const clip of CLIP_ORDER) {
    for (let n = 0; n < COMBAT_ANIMS[clip]; n++, row++) {
      for (let d = 0; d < dirs; d++) {
        const e = entries[row * dirs + d];
        if (e.clip !== clip || e.n !== n || e.d !== d) throw new Error('frame order drifted');
        const name = `${unit}/${clip}/${String(d).padStart(2, '0')}/${String(n).padStart(2, '0')}`;
        const cellX = clamp(e.bx - PAD, 0, Math.min(heroCell - cellW, cx + e.frame.w - cellW));
        const cellY = clamp(e.by - PAD, 0, Math.min(heroCell - cellH, cy + e.frame.h - cellH));
        const lx = cellX - cx, ly = cellY - cy;
        if (lx < 0 || ly < 0 || lx + cellW > e.frame.w || ly + cellH > e.frame.h)
          throw new Error(`${e.file}: re-centred crop falls outside the rendered envelope`);
        const x = d * cellW;
        const y = row * cellH;
        for (let r = 0; r < cellH; r++) {
          for (let c = 0; c < cellW; c++) {
            const s = ((ly + r) * e.frame.w + lx + c) * 4;
            const o = ((y + r) * atlasW + x + c) * 4;
            color[o] = e.frame.data[s];
            color[o + 1] = e.frame.data[s + 1];
            color[o + 2] = e.frame.data[s + 2];
            color[o + 3] = e.frame.data[s + 3];
            const isEdge = c === 0 || r === 0 || c === cellW - 1 || r === cellH - 1;
            if (e.frame.data[s + 3]) {
              if (isEdge) edge++;
              mask[o] = 255; mask[o + 1] = 255; mask[o + 2] = 255; mask[o + 3] = 255;
            }
          }
        }
        frames[name] = {
          frame: { x, y, w: cellW, h: cellH },
          sourceSize: { w: cellW, h: cellH },
          spriteSourceSize: { x: 0, y: 0, w: cellW, h: cellH },
          rotated: false,
          trimmed: false,
          anchor: { x: 0.5, y: 0.85 },
        };
        offsets[name] = [cellX, cellY];
        const key = `${clip}/${d}`;
        if (!hashes.has(key)) hashes.set(key, new Set());
        hashes.get(key).add(createHash('sha256').update(e.frame.data).digest('hex'));
      }
    }
  }
  for (const [key, set] of hashes) if (set.size < 2) throw new Error(`${key}: only repeated still frames`);
  // The contract's animation list is direction-major (all frames of a facing, then the next).
  for (const clip of CLIP_ORDER)
    for (let d = 0; d < dirs; d++)
      for (let n = 0; n < COMBAT_ANIMS[clip]; n++)
        animations[clip].push(`${unit}/${clip}/${String(d).padStart(2, '0')}/${String(n).padStart(2, '0')}`);

  const sheet = {
    frames,
    animations,
    meta: {
      image: `${unit}.png`,
      format: 'RGBA8888',
      size: { w: atlasW, h: atlasH },
      scale: '1',
      thornvael: {
        contract: 1,
        unit,
        directions: dirs,
        cell: [cellW, cellH],
        anims: { ...COMBAT_ANIMS },
        mask: `${unit}-mask.png`,
        // Per-frame origin in the body cell: the runtime pins the layer with this each frame.
        offsets,
        heroCell,
      },
    },
  };
  const issues = checkSheet(sheet);
  if (issues.length) throw new Error(`contract: ${issues.join('; ')}`);

  mkdirSync(outDir, { recursive: true });
  const png = (buf, width, height) => sharp(buf, { raw: { width, height, channels: 4 } })
    .png({ compressionLevel: 9, effort: 10, palette: false }).toBuffer();
  const colorPng = await png(color, atlasW, atlasH);
  const maskPng = await png(mask, atlasW, atlasH);
  writeFileSync(join(outDir, `${unit}.png`), colorPng);
  writeFileSync(join(outDir, `${unit}-mask.png`), maskPng);
  writeFileSync(join(outDir, `${unit}.json`), JSON.stringify(sheet));

  const kb = (b) => `${(b.length / 1024).toFixed(0)} KB`;
  console.log(`packed ${unit}: ${cellW}x${cellH}px tiles at 16 columns -> ` +
    `${atlasW}x${atlasH} (${(atlasW * atlasH * 4 / 1048576).toFixed(2)} MB GPU) | ` +
    `${unit}.png ${kb(colorPng)}, ${unit}-mask.png ${kb(maskPng)}, json ${kb(readFileSync(join(outDir, `${unit}.json`)))}`);
}

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

main().catch((err) => {
  console.error(`pack-helmet-atlas: ${err.message}`);
  process.exitCode = 1;
});
