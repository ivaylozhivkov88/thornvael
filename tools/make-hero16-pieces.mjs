#!/usr/bin/env node
// Derives the per-slot overlay pieces for the 16-direction hero layers from the
// shipped sets (public/art/sprites/{armor,helmet,shield,boots}-16/).
//
// Every set is a full-body figure in the same 512x512 cell and pose; combining
// slots means drawing a full-body base (weapon / armor / boots / helmet / shield)
// and then only the item region of the other equipped sets on top. This script
// cuts those item regions once (offline) so the runtime only loads plain PNGs:
//   armor  - cuirass + belt + tassets (skin, arms, head and legs removed)
//   helmet - helmet + head above the neck line (rows 0..70 of the trimmed cell)
//   shield - kite shield (wood + steel rim) without the body behind/around it
//   boots  - leather boots on the lower legs (bare skin removed)
//   robe   - long belted robe (sleeves + skirt, hands/head/feet removed)
//   lava-armor / roman-armor - body garment diffed against the helmet-16 frame (same pose/body)
//   veil-robe - long hooded grey robe diffed against helmet-16 (hood up, face kept from base)
// Output: public/sprites/hero16/<sex>-<slot>-<sector>.png + pieces.json.
// Source art is never modified. Usage: node tools/make-hero16-pieces.mjs
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const ART = join(ROOT, 'public/art/sprites');
const OUT = join(ROOT, 'public/sprites/hero16');
const CELL = 512;
const SECTORS = ['s', 'sse', 'se', 'ese', 'e', 'ene', 'ne', 'nne', 'n', 'nnw', 'nw', 'wnw', 'w', 'wsw', 'sw', 'ssw'];
const SEXES = ['male', 'female'];
const SLOTS = {
  armor: 'armor-16',
  helmet: 'helmet-16',
  shield: 'shield-16',
  boots: 'boots-16',
  robe: 'robe-16',
  'lava-armor': 'lava-armor-16',
  'roman-armor': 'roman-armor-16',
  'veil-robe': 'veil-robe-16',
};
const SUIT_SLOTS = new Set(['lava-armor', 'roman-armor', 'veil-robe']);

function fail(message) { console.error(`make-hero16-pieces: ${message}`); process.exit(1); }

/** Read bbox_in_cell / bbox for every sector of one sex across the three manifest shapes. */
function readBboxes(setId, sex) {
  const raw = JSON.parse(readFileSync(join(ART, setId, 'manifest.json'), 'utf8'));
  const rows = {};
  if (raw.sprites) {
    for (const [short, e] of Object.entries(raw.sprites[sex])) rows[short] = e.bbox_in_cell ?? e.bbox;
  } else {
    const block = raw[sex];
    if (Array.isArray(block)) for (const e of block) rows[e.short] = e.bbox_in_cell ?? e.bbox;
    else for (const [short, e] of Object.entries(block)) rows[short] = e.bbox_in_cell ?? e.bbox;
  }
  for (const s of SECTORS) if (!rows[s] || rows[s].length !== 4) fail(`${setId}/${sex}/${s}: missing bbox`);
  return rows;
}

async function loadCell(setId, sex, sector, bbox) {
  const prefix = setId.replace(/-16$/, '');
  const file = join(ART, setId, `${sex}-${prefix}-${sector}-trimmed.webp`);
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  if (info.channels !== 4) fail(`${file}: expected RGBA`);
  const [x0, y0, x1, y1] = bbox;
  if (info.width !== x1 - x0 || info.height !== y1 - y0) fail(`${file}: size differs from manifest bbox`);
  const cell = new Uint8Array(CELL * CELL * 4);
  for (let y = 0; y < info.height; y++) {
    const src = y * info.width * 4;
    const dst = ((y + y0) * CELL + x0) * 4;
    cell.set(data.subarray(src, src + info.width * 4), dst);
  }
  return cell;
}

const idx = (x, y) => (y * CELL + x) * 4;

function maxFilter(src, k) {
  const r = (k - 1) >> 1;
  const tmp = new Uint8Array(CELL * CELL);
  const dst = new Uint8Array(CELL * CELL);
  for (let y = 0; y < CELL; y++) {
    for (let x = 0; x < CELL; x++) {
      let m = 0;
      for (let dx = -r; dx <= r; dx++) {
        const nx = x + dx;
        if (nx >= 0 && nx < CELL && src[y * CELL + nx] > m) m = src[y * CELL + nx];
      }
      tmp[y * CELL + x] = m;
    }
  }
  for (let y = 0; y < CELL; y++) {
    for (let x = 0; x < CELL; x++) {
      let m = 0;
      for (let dy = -r; dy <= r; dy++) {
        const ny = y + dy;
        if (ny >= 0 && ny < CELL && tmp[ny * CELL + x] > m) m = tmp[ny * CELL + x];
      }
      dst[y * CELL + x] = m;
    }
  }
  return dst;
}

function minFilter(src, k) {
  const r = (k - 1) >> 1;
  const tmp = new Uint8Array(CELL * CELL);
  const dst = new Uint8Array(CELL * CELL);
  for (let y = 0; y < CELL; y++) {
    for (let x = 0; x < CELL; x++) {
      let m = 255;
      for (let dx = -r; dx <= r; dx++) {
        const nx = x + dx;
        if (nx >= 0 && nx < CELL && src[y * CELL + nx] < m) m = src[y * CELL + nx];
      }
      tmp[y * CELL + x] = m;
    }
  }
  for (let y = 0; y < CELL; y++) {
    for (let x = 0; x < CELL; x++) {
      let m = 255;
      for (let dy = -r; dy <= r; dy++) {
        const ny = y + dy;
        if (ny >= 0 && ny < CELL && tmp[ny * CELL + x] < m) m = tmp[ny * CELL + x];
      }
      dst[y * CELL + x] = m;
    }
  }
  return dst;
}

/** 4-connected components: keep all >= minArea, or only the largest when minArea < 0. */
function components(mask, minArea) {
  const seen = new Uint8Array(CELL * CELL);
  const comps = [];
  const stack = new Int32Array(CELL * CELL);
  for (let start = 0; start < CELL * CELL; start++) {
    if (seen[start] || !mask[start]) continue;
    let top = 0;
    stack[top++] = start;
    seen[start] = 1;
    const comp = [];
    while (top > 0) {
      const p = stack[--top];
      comp.push(p);
      const x = p % CELL;
      const y = (p - x) / CELL;
      if (x + 1 < CELL && mask[p + 1] && !seen[p + 1]) { seen[p + 1] = 1; stack[top++] = p + 1; }
      if (x > 0 && mask[p - 1] && !seen[p - 1]) { seen[p - 1] = 1; stack[top++] = p - 1; }
      if (y + 1 < CELL && mask[p + CELL] && !seen[p + CELL]) { seen[p + CELL] = 1; stack[top++] = p + CELL; }
      if (y > 0 && mask[p - CELL] && !seen[p - CELL]) { seen[p - CELL] = 1; stack[top++] = p - CELL; }
    }
    comps.push(comp);
  }
  const keep = new Uint8Array(CELL * CELL);
  if (minArea < 0) {
    let best = null;
    for (const c of comps) if (!best || c.length > best.length) best = c;
    if (best) for (const p of best) keep[p] = 1;
  } else {
    for (const c of comps) if (c.length >= minArea) for (const p of c) keep[p] = 1;
  }
  return keep;
}

/** Fill regions enclosed by the mask (4-connected outside flood, like a bucket tool). */
function fillHoles(mask) {
  const outside = new Uint8Array(CELL * CELL);
  const queue = new Int32Array(CELL * CELL);
  let head = 0, tail = 0;
  const push = (p) => { if (!mask[p] && !outside[p]) { outside[p] = 1; queue[tail++] = p; } };
  for (let x = 0; x < CELL; x++) { push(x); push((CELL - 1) * CELL + x); }
  for (let y = 0; y < CELL; y++) { push(y * CELL); push(y * CELL + CELL - 1); }
  while (head < tail) {
    const p = queue[head++];
    const x = p % CELL;
    const y = (p - x) / CELL;
    if (x + 1 < CELL) push(p + 1);
    if (x > 0) push(p - 1);
    if (y + 1 < CELL) push(p + CELL);
    if (y > 0) push(p - CELL);
  }
  const out = new Uint8Array(CELL * CELL);
  for (let p = 0; p < CELL * CELL; p++) out[p] = mask[p] || !outside[p] ? 1 : 0;
  return out;
}

/** Fill enclosed holes only when they are small (fabric/wood highlights), never big openings like the robe front. */
function fillSmallHoles(mask, maxArea, maxDim) {
  const enclosed = fillHoles(mask);
  const out = new Uint8Array(CELL * CELL);
  for (let p = 0; p < CELL * CELL; p++) out[p] = mask[p];
  const seen = new Uint8Array(CELL * CELL);
  const stack = new Int32Array(CELL * CELL);
  for (let start = 0; start < CELL * CELL; start++) {
    if (seen[start] || mask[start] || !enclosed[start]) continue;
    let top = 0;
    stack[top++] = start;
    seen[start] = 1;
    const comp = [];
    let minX = CELL, maxX = 0, minY = CELL, maxY = 0;
    while (top > 0) {
      const p = stack[--top];
      comp.push(p);
      const x = p % CELL;
      const y = (p - x) / CELL;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      const push = (q) => { if (!seen[q] && !mask[q] && enclosed[q]) { seen[q] = 1; stack[top++] = q; } };
      if (x + 1 < CELL) push(p + 1);
      if (x > 0) push(p - 1);
      if (y + 1 < CELL) push(p + CELL);
      if (y > 0) push(p - CELL);
    }
    if (comp.length <= maxArea && maxX - minX <= maxDim && maxY - minY <= maxDim) {
      for (const p of comp) out[p] = 1;
    }
  }
  return out;
}

const isSkinBody = (r, g, b) => r > g && r - g > 28 && r - b > 50 && r > 60; // skin + brown cloth/shorts; keeps wood/leather boots
const isSkinArmor = (r, g, b) => r > g && g >= b && r - b > 28 && r > 70 && r - g > 8;

/** Differential garment mask: pixels that differ from the bare-body helmet-16 frame of the same sex/sector. */
function buildSuitMask(cell, refCell, sector) {
  const mask = new Uint8Array(CELL * CELL);
  const yStart = sector === 'veil-robe' ? 40 : 104;
  const yEnd = sector === 'veil-robe' ? 505 : 372;
  for (let y = yStart; y < yEnd; y++) {
    for (let x = 80; x < 440; x++) {
      const i = idx(x, y);
      if (cell[i + 3] < 110) continue;
      if (refCell[i + 3] < 110) { mask[y * CELL + x] = 1; continue; }
      const diff = (Math.abs(cell[i] - refCell[i]) + Math.abs(cell[i + 1] - refCell[i + 1]) + Math.abs(cell[i + 2] - refCell[i + 2])) / 3;
      if (diff > 26) mask[y * CELL + x] = 1;
    }
  }
  let out = minFilter(maxFilter(mask, 9), 9); // close fabric/detail gaps
  out = maxFilter(minFilter(out, 3), 3); // drop thin body slivers
  return components(out, 1500);
}

function buildMask(cell, sector, refCell) {
  if (SUIT_SLOTS.has(sector)) return buildSuitMask(cell, refCell, sector);
  let mask = new Uint8Array(CELL * CELL);
  for (let y = 0; y < CELL; y++) {
    for (let x = 0; x < CELL; x++) {
      const i = idx(x, y);
      const r = cell[i], g = cell[i + 1], b = cell[i + 2], a = cell[i + 3];
      if (a < 110) continue;
      if (sector === 'armor') {
        if (y >= 112 && y < 312 && x >= 100 && x < 420 && !isSkinArmor(r, g, b)) mask[y * CELL + x] = 1;
      } else if (sector === 'helmet') {
        if (y <= 70) mask[y * CELL + x] = 1;
      } else if (sector === 'shield') {
        if (y >= 120 && y <= 505 && !isSkinBody(r, g, b)) mask[y * CELL + x] = 1;
      } else if (sector === 'boots') {
        if (y >= 350 && !isSkinBody(r, g, b)) mask[y * CELL + x] = 1;
      } else if (sector === 'robe') {
        if (y >= 100 && !isSkinBody(r, g, b)) mask[y * CELL + x] = 1;
      }
    }
  }
  if (sector === 'helmet') return mask;
  if (sector === 'armor') {
    mask = minFilter(maxFilter(mask, 5), 5);
    mask = maxFilter(minFilter(mask, 3), 3);
    return components(mask, 350);
  }
  if (sector === 'shield') {
    mask = minFilter(maxFilter(mask, 13), 13); // seal highlight gaps inside the wood
    mask = maxFilter(minFilter(mask, 5), 5); // drop thin body slivers
    mask = components(mask, -1); // only the shield blob
    return fillHoles(mask);
  }
  if (sector === 'robe') {
    mask = minFilter(maxFilter(mask, 13), 13); // seal fabric highlight gaps
    mask = maxFilter(minFilter(mask, 5), 5); // drop thin body slivers
    mask = components(mask, -1);
    return fillSmallHoles(mask, 600, 40);
  }
  // boots
  mask = minFilter(maxFilter(mask, 3), 3);
  mask = components(mask, 200);
  return maxFilter(mask, 3);
}

async function pieceFromCell(cell, mask) {
  // Trim to alpha bbox; keep source pixels where the mask is set (alpha >= 30).
  let minX = CELL, minY = CELL, maxX = -1, maxY = -1;
  for (let y = 0; y < CELL; y++) {
    for (let x = 0; x < CELL; x++) {
      const p = y * CELL + x;
      if (!mask[p]) continue;
      if (cell[idx(x, y) + 3] < 30) continue;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
  if (maxX < 0) fail('empty piece');
  const w = maxX - minX + 1;
  const h = maxY - minY + 1;
  const out = Buffer.alloc(w * h * 4);
  let opaque = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = (y + minY) * CELL + (x + minX);
      const i = idx(x + minX, y + minY);
      if (mask[p] && cell[i + 3] >= 30) {
        out[(y * w + x) * 4] = cell[i];
        out[(y * w + x) * 4 + 1] = cell[i + 1];
        out[(y * w + x) * 4 + 2] = cell[i + 2];
        out[(y * w + x) * 4 + 3] = cell[i + 3];
        opaque++;
      }
    }
  }
  if (opaque < 200) fail(`piece too small (${opaque}px)`);
  return { png: await sharp(out, { raw: { width: w, height: h, channels: 4 } }).png({ compressionLevel: 9 }).toBuffer(), bbox: [minX, minY, maxX + 1, maxY + 1] };
}

mkdirSync(OUT, { recursive: true });
const manifest = {
  version: 1,
  cell: CELL,
  pivotX: CELL / 2,
  generator: 'tools/make-hero16-pieces.mjs',
  source: "Ivan's Gemini 16-dir sets via Muse 21.12.2026 (derived slot overlays, source art unchanged)",
  sets: {},
};
let count = 0;
for (const [sector, setId] of Object.entries(SLOTS)) {
  manifest.sets[sector] = {};
  for (const sex of SEXES) {
    const boxes = readBboxes(setId, sex);
    const refBoxes = SUIT_SLOTS.has(sector) ? readBboxes('helmet-16', sex) : null;
    manifest.sets[sector][sex] = {};
    for (const s of SECTORS) {
      const box = boxes[s];
      const cell = await loadCell(setId, sex, s, box);
      const refCell = refBoxes ? await loadCell('helmet-16', sex, s, refBoxes[s]) : null;
      const mask = buildMask(cell, sector, refCell);
      const { png, bbox } = await pieceFromCell(cell, mask);
      const file = `${sex}-${sector}-${s}.png`;
      writeFileSync(join(OUT, file), png);
      manifest.sets[sector][sex][s] = {
        file,
        bbox,
        groundY: box[3],
        trimmed_size: [bbox[2] - bbox[0], bbox[3] - bbox[1]],
      };
      count++;
    }
  }
}
writeFileSync(join(OUT, 'pieces.json'), `${JSON.stringify(manifest, null, 1)}\n`);
console.log(`make-hero16-pieces: wrote ${count} piece PNGs + pieces.json into public/sprites/hero16/`);
