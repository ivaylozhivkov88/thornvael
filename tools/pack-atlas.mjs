#!/usr/bin/env node
/**
 * Pack a renderer frame run into a shipped unit atlas.
 *
 *   node tools/pack-atlas.mjs --in tools/.render/hero-warrior --out public/sprites --unit hero-warrior
 *
 * Input  : frame_<clip>_<dir>_<n>.png + render-manifest.json (tools/render-sprites.py)
 * Output : <unit>.png, <unit>-mask.png, <unit>.json (Sprite contract v1, combat profile)
 *
 * The mask is derived from the rendered colour, not modelled by hand: metal reads as the
 * armour-tier region, blue cloth as the team region, bright gold trim as the accent region.
 * Layer 0 (everything else) keeps the authored colours, so the pre-rendered lighting survives.
 *
 * Pure Node + the existing sharp dependency. Frames are placed on a fixed grid so a
 * re-render of unchanged art reproduces identical bytes.
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import sharp from 'sharp';
import { checkCombatSheet } from '../src/sprites/contract.ts';

const CLIP_ORDER = ['stand', 'walk', 'attack', 'cast', 'hurt', 'die'];
const COMBAT_ANIMS = { stand: 4, walk: 8, attack: 4, cast: 4, hurt: 2, die: 4 };

function parseArgs(argv) {
  const out = { in: '', out: 'public/sprites', unit: '', neutralizeTeam: false, headGuard: true };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--in') out.in = argv[++i];
    else if (a === '--out') out.out = argv[++i];
    else if (a === '--unit') out.unit = argv[++i];
    else if (a === '--neutralize-team') out.neutralizeTeam = true;
    else if (a === '--no-head-guard') out.headGuard = false;
    else throw new Error(`unknown argument ${a}`);
  }
  if (!out.in) throw new Error('--in <render dir> is required');
  return out;
}

/** Material-ish classification of one rendered pixel into a palette role.
 * 0 = authored colour, 1 = team (red channel), 2 = armour tier (green), 3 = accent (blue).
 *
 * For the Mixamo knight (red hooded surcoat, gold trim, steel plate, bright sleeves) the colour
 * of the *cloth* is what carries the team identity, so the team role is a saturated red hue —
 * shadowed folds included — not "any warm pixel". Skin is excluded first (it is bright and
 * greenish-warm) and gold trim is claimed by the accent role before the red test, so a face or
 * a gilded edge is never repainted. Every other neutral, lit pixel is plate.
 */
function classify(r, g, b) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  // Skin keeps its authored colour (bright, greenish-warm, bright relative to blue).
  if (r >= 140 && r - b >= 45 && g >= b + 12 && g >= 0.55 * r) return 0;
  // Gilding / bright warm yellow trim.
  if (r >= 120 && g >= 80 && r - b >= 55 && g - b >= 35) return 3;
  // Saturated red cloth (the surcoat and hood), including the shadowed folds.
  if (r >= 70 && r >= g + 30 && r >= b + 30) return 1;
  if (max - min <= 28) return lum >= 0.4 ? 2 : 0; // lit plate, not the shadowed side
  if (r >= b + 8 && lum >= 0.28 && lum <= 0.62) return 1; // warm leather / cloth fallback
  return 0;
}

async function readFrame(path) {
  const { data, info } = await sharp(path).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  if (info.channels !== 4) throw new Error(`${path}: expected RGBA`);
  return { data, w: info.width, h: info.height };
}

function buildMask(frame, opts = {}) {
  const { data, w, h } = frame;
  const mask = Buffer.alloc(w * h * 4);
  const seen = [0, 0, 0, 0];
  // The head keeps its authored skin tone: tinting a face is never right, and the brightest
  // warm pixels are exactly what the head is made of. Everything inside the top slice of the
  // silhouette, near its horizontal centre, stays on layer 0.
  let top = h, bottom = -1, left = w, right = -1;
  for (let p = 0; p < w * h; p++) {
    if (!data[p * 4 + 3]) continue;
    const x = p % w, y = (p - x) / w;
    if (y < top) top = y;
    if (y > bottom) bottom = y;
    if (x < left) left = x;
    if (x > right) right = x;
  }
  const headY = top + (bottom - top + 1) * 0.26;
  const cx = (left + right) / 2;
  const halfHead = (right - left + 1) * 0.32;
  const isHead = (x, y) => y < headY && Math.abs(x - cx) < halfHead;
  for (let p = 0; p < w * h; p++) {
    const o = p * 4;
    if (!data[o + 3]) continue;
    const x = p % w, y = (p - x) / w;
    const role = opts.headGuard === false ? classify(data[o], data[o + 1], data[o + 2])
      : isHead(x, y) ? 0 : classify(data[o], data[o + 1], data[o + 2]);
    seen[role]++;
    mask[o + 3] = 255;
    if (role === 1) {
      mask[o] = 255;
      // A tint layer multiplies the source colour by the team tint at runtime. Red cloth under
      // a navy tint turns to mud, so the source pixel is neutralised to its own luminance: the
      // painted folds survive and the runtime palette supplies the hue.
      if (opts.neutralizeTeam) {
        const v = Math.min(255, Math.round((0.299 * data[o] + 0.587 * data[o + 1] + 0.114 * data[o + 2]) * 1.05));
        data[o] = v; data[o + 1] = v; data[o + 2] = v;
      }
    } else if (role === 2) mask[o + 1] = 255;
    else if (role === 3) mask[o + 2] = 255;
  }
  // Every frame must carry a tinted pixel or the palette split has nothing to do. When the
  // classifier found none for a role, promote the *darkest* unassigned pixel: at the runtime's
  // brightness scaling a near-black pixel tints to near-black, so the promoted pixel is invisible
  // instead of becoming a bright dot on a face or a pauldron.
  for (const role of [1, 2, 3]) {
    if (seen[role]) continue;
    let best = Infinity;
    let bestAt = -1;
    for (let p = 0; p < w * h; p++) {
      const o = p * 4;
      if (!data[o + 3]) continue;
      if (mask[o] || mask[o + 1] || mask[o + 2]) continue; // keep existing regions intact
      const s = 0.299 * data[o] + 0.587 * data[o + 1] + 0.114 * data[o + 2];
      if (s < best) { best = s; bestAt = p; }
    }
    if (bestAt < 0) throw new Error('frame has no unassigned pixel to promote');
    const o = bestAt * 4;
    mask[o + (role === 1 ? 0 : role === 2 ? 1 : 2)] = 255;
    mask[o + 3] = 255;
    seen[role]++;
  }
  return { mask, seen };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const inDir = resolve(args.in);
  const outDir = resolve(args.out);
  const manifestPath = join(inDir, 'render-manifest.json');
  if (!existsSync(manifestPath)) throw new Error(`missing ${manifestPath}`);
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  const unit = args.unit || manifest.unit;
  if (!unit) throw new Error('--unit is required (or set --unit when rendering)');
  const cell = manifest.cell;
  if (cell !== 48 && cell !== 96) throw new Error(`combat profile needs a 48 or 96 cell, got ${cell}`);
  const dirs = manifest.dirs;
  const atlasPx = cell === 96 ? 2048 : 1024;

  const missing = CLIP_ORDER.filter((c) => !manifest.anims[c]);
  if (missing.length) throw new Error(`render is missing clips: ${missing.join(', ')}`);
  for (const clip of CLIP_ORDER) {
    const want = COMBAT_ANIMS[clip];
    if (manifest.anims[clip].count !== want) throw new Error(`${clip} has ${manifest.anims[clip].count} frames, runtime wants ${want}`);
  }

  const order = [];
  for (const clip of CLIP_ORDER) for (let d = 0; d < dirs; d++) for (let n = 0; n < manifest.anims[clip].count; n++) order.push({ clip, d, n });

  const cols = Math.floor(atlasPx / cell);
  if (order.length > cols * cols) throw new Error(`${order.length} frames do not fit a ${atlasPx}px atlas of ${cell}px cells`);
  const color = Buffer.alloc(atlasPx * atlasPx * 4);
  const mask = Buffer.alloc(atlasPx * atlasPx * 4);
  const frames = {};
  const animations = Object.fromEntries(CLIP_ORDER.map((c) => [c, []]));
  const hashes = new Map();
  const roleTotals = [0, 0, 0, 0];
  let border = 0;

  for (let i = 0; i < order.length; i++) {
    const { clip, d, n } = order[i];
    const file = `frame_${clip}_${String(d).padStart(2, '0')}_${String(n).padStart(2, '0')}.png`;
    const frame = await readFrame(join(inDir, file));
    if (frame.w !== cell || frame.h !== cell) throw new Error(`${file}: ${frame.w}x${frame.h}, expected ${cell}`);
    const { mask: built, seen } = buildMask(frame, { neutralizeTeam: args.neutralizeTeam, headGuard: args.headGuard });
    for (let k = 0; k < 4; k++) roleTotals[k] += seen[k];
    const x = (i % cols) * cell;
    const y = Math.floor(i / cols) * cell;
    for (let row = 0; row < cell; row++) {
      frame.data.copy(color, ((y + row) * atlasPx + x) * 4, row * cell * 4, (row + 1) * cell * 4);
      built.copy(mask, ((y + row) * atlasPx + x) * 4, row * cell * 4, (row + 1) * cell * 4);
    }
    // silhouette must not touch the cell border (checked here so packing fails early)
    for (let k = 0; k < cell; k++) {
      for (const p of [k, (cell - 1) * cell + k, k * cell, k * cell + cell - 1]) {
        if (frame.data[p * 4 + 3]) border++;
      }
    }
    const name = `${unit}/${clip}/${String(d).padStart(2, '0')}/${String(n).padStart(2, '0')}`;
    frames[name] = {
      frame: { x, y, w: cell, h: cell },
      sourceSize: { w: cell, h: cell },
      spriteSourceSize: { x: 0, y: 0, w: cell, h: cell },
      rotated: false,
      trimmed: false,
      anchor: { x: 0.5, y: 0.85 },
    };
    animations[clip].push(name);
    const key = `${clip}/${d}`;
    if (!hashes.has(key)) hashes.set(key, new Set());
    hashes.get(key).add(createHash('sha256').update(frame.data).digest('hex'));
  }
  for (const [key, set] of hashes) if (set.size < 2) throw new Error(`${key}: only repeated still frames`);

  const sheet = {
    frames,
    animations,
    meta: {
      image: `${unit}.png`,
      format: 'RGBA8888',
      size: { w: atlasPx, h: atlasPx },
      scale: '1',
      thornvael: {
        contract: 1,
        unit,
        directions: dirs,
        cell: [cell, cell],
        anims: { ...COMBAT_ANIMS },
        mask: `${unit}-mask.png`,
      },
    },
  };
  const issues = checkCombatSheet(sheet);
  if (issues.length) throw new Error(`contract: ${issues.join('; ')}`);
  if (border) throw new Error(`${border} pixels touch a cell border (clipped silhouette)`);

  mkdirSync(outDir, { recursive: true });
  // palette:false forces truecolour RGBA8; the atlas gate rejects indexed PNGs.
  const colorPng = await sharp(color, { raw: { width: atlasPx, height: atlasPx, channels: 4 } })
    .png({ compressionLevel: 9, effort: 10, palette: false }).toBuffer();
  const maskPng = await sharp(mask, { raw: { width: atlasPx, height: atlasPx, channels: 4 } })
    .png({ compressionLevel: 9, effort: 10, palette: false }).toBuffer();
  writeFileSync(join(outDir, `${unit}.png`), colorPng);
  writeFileSync(join(outDir, `${unit}-mask.png`), maskPng);
  writeFileSync(join(outDir, `${unit}.json`), JSON.stringify(sheet));

  const kb = (b) => `${(b.length / 1024).toFixed(0)} KB`;
  console.log(`packed ${order.length} frames (${cell}px cells) into ${atlasPx}x${atlasPx}: ` +
    `${unit}.png ${kb(colorPng)}, ${unit}-mask.png ${kb(maskPng)}, ${unit}.json ${kb(readFileSync(join(outDir, `${unit}.json`)))}`);
  console.log(`columns ${cols}, used rows ${Math.ceil(order.length / cols)}, scale ${manifest.fit?.px_per_unit?.toFixed(3)} px/unit`);
  const total = roleTotals.reduce((a, b) => a + b, 0);
  console.log(`roles: authored ${(100 * roleTotals[0] / total).toFixed(1)}% team ${(100 * roleTotals[1] / total).toFixed(1)}% ` +
    `armour ${(100 * roleTotals[2] / total).toFixed(1)}% accent ${(100 * roleTotals[3] / total).toFixed(1)}%`);
}

main().catch((err) => {
  console.error(`pack-atlas: ${err.message}`);
  process.exitCode = 1;
});
