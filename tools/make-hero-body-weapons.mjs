#!/usr/bin/env node
// Derives 4-direction weapon overlay pieces for the hero body animations
// (walk/cast/hit-flinch/block-parry/death-4dir). The body animation sheets carry
// no weapon, so the equipped weapon is composited on top as its own slot layer.
// All 8 weapon-16 sets share the same bare body in the same 512 cell/pose, so
// the body is their consensus (pixels matching several other weapon sets) and
// the weapon is what remains. Output:
// public/sprites/hero16/body-weapons/<sex>-<kind>-<sector>.png (s/e/n/w)
// + body-weapons.json. Source art is never modified.
// Usage: node tools/make-hero-body-weapons.mjs
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const ART = join(ROOT, 'public/art/sprites');
const OUT = join(ROOT, 'public/sprites/hero16/body-weapons');
const CELL = 512;
const SECTORS = ['s', 'e', 'n', 'w'];
const SEXES = ['male', 'female'];
const KINDS = {
  sword: 'sword-16',
  dagger: 'dagger-16',
  axe: 'axe-16',
  mace: 'mace-16',
  bow: 'bow-16',
  crossbow: 'crossbow-16',
  staff: 'staff-16',
  wand: 'wand-16',
};

function fail(message) { console.error(`make-hero-body-weapons: ${message}`); process.exit(1); }

function readBboxes(setId, sex) {
  const raw = JSON.parse(readFileSync(join(ART, setId, 'manifest.json'), 'utf8'));
  const rows = {};
  if (raw.sprites) {
    const block = raw.sprites[sex];
    if (Array.isArray(block)) for (const e of block) rows[e.short ?? e.direction] = e.bbox_in_cell ?? e.bbox;
    else for (const [short, e] of Object.entries(block)) rows[short] = e.bbox_in_cell ?? e.bbox;
  } else {
    const block = raw[sex];
    if (Array.isArray(block)) for (const e of block) rows[e.short ?? e.direction] = e.bbox_in_cell ?? e.bbox;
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
  for (let y = 0; y < CELL; y++) for (let x = 0; x < CELL; x++) {
    let m = 0;
    for (let dx = -r; dx <= r; dx++) { const nx = x + dx; if (nx >= 0 && nx < CELL && src[y * CELL + nx] > m) m = src[y * CELL + nx]; }
    tmp[y * CELL + x] = m;
  }
  for (let y = 0; y < CELL; y++) for (let x = 0; x < CELL; x++) {
    let m = 0;
    for (let dy = -r; dy <= r; dy++) { const ny = y + dy; if (ny >= 0 && ny < CELL && tmp[ny * CELL + x] > m) m = tmp[ny * CELL + x]; }
    dst[y * CELL + x] = m;
  }
  return dst;
}

function minFilter(src, k) {
  const r = (k - 1) >> 1;
  const tmp = new Uint8Array(CELL * CELL);
  const dst = new Uint8Array(CELL * CELL);
  for (let y = 0; y < CELL; y++) for (let x = 0; x < CELL; x++) {
    let m = 255;
    for (let dx = -r; dx <= r; dx++) { const nx = x + dx; if (nx >= 0 && nx < CELL && src[y * CELL + nx] < m) m = src[y * CELL + nx]; }
    tmp[y * CELL + x] = m;
  }
  for (let y = 0; y < CELL; y++) for (let x = 0; x < CELL; x++) {
    let m = 255;
    for (let dy = -r; dy <= r; dy++) { const ny = y + dy; if (ny >= 0 && ny < CELL && tmp[ny * CELL + x] < m) m = tmp[ny * CELL + x]; }
    dst[y * CELL + x] = m;
  }
  return dst;
}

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

/** Weapon = pixels opaque in this set that are NOT part of the shared bare-body consensus across all 8 weapon sets. */
const isSkin = (r, g, b) => r > g && g >= b && r - b > 28 && r > 70 && r - g > 8;

function buildWeaponMask(cells, own, dropSkin) {
  const cell = cells[own];
  let mask = new Uint8Array(CELL * CELL);
  for (let y = 0; y < CELL; y++) {
    for (let x = 0; x < CELL; x++) {
      const i = idx(x, y);
      if (cell[i + 3] < 110) continue;
      if (dropSkin && isSkin(cell[i], cell[i + 1], cell[i + 2])) continue;
      let matches = 0;
      for (let k = 0; k < cells.length; k++) {
        if (k === own) continue;
        const o = cells[k];
        let hit = false;
        for (let dy = -2; dy <= 2 && !hit; dy++) {
          const ny = y + dy;
          if (ny < 0 || ny >= CELL) continue;
          for (let dx = -2; dx <= 2; dx++) {
            const nx = x + dx;
            if (nx < 0 || nx >= CELL) continue;
            const j = idx(nx, ny);
            if (o[j + 3] < 110) continue;
            const diff = (Math.abs(cell[i] - o[j]) + Math.abs(cell[i + 1] - o[j + 1]) + Math.abs(cell[i + 2] - o[j + 2])) / 3;
            if (diff <= 34) { hit = true; break; }
          }
        }
        if (hit) matches++;
      }
      if (matches <= 3) mask[y * CELL + x] = 1;
    }
  }
  mask = minFilter(maxFilter(mask, 5), 5);
  mask = maxFilter(minFilter(mask, 3), 3);
  return components(mask, 220);
}

async function pieceFromCell(cell, mask) {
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
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = (y + minY) * CELL + (x + minX);
      const i = idx(x + minX, y + minY);
      if (mask[p] && cell[i + 3] >= 30) {
        out[(y * w + x) * 4] = cell[i];
        out[(y * w + x) * 4 + 1] = cell[i + 1];
        out[(y * w + x) * 4 + 2] = cell[i + 2];
        out[(y * w + x) * 4 + 3] = cell[i + 3];
      }
    }
  }
  return { png: await sharp(out, { raw: { width: w, height: h, channels: 4 } }).png({ compressionLevel: 9 }).toBuffer(), bbox: [minX, minY, maxX + 1, maxY + 1] };
}

mkdirSync(OUT, { recursive: true });
const manifest = {
  version: 1,
  cell: CELL,
  pivotX: CELL / 2,
  sectors: SECTORS,
  generator: 'tools/make-hero-body-weapons.mjs',
  source: "Ivan's Gemini 16-dir weapon sets via Muse 21.12.2026 (derived 4-dir weapon overlays for hero body animations, source art unchanged)",
  sets: {},
};
let count = 0;
const kindList = Object.keys(KINDS);
for (const sex of SEXES) {
  for (const s of SECTORS) {
    const cells = [];
    const boxes = [];
    for (const kind of kindList) {
      const bb = readBboxes(KINDS[kind], sex)[s];
      cells.push(await loadCell(KINDS[kind], sex, s, bb));
      boxes.push(bb);
    }
    for (let ki = 0; ki < kindList.length; ki++) {
      const kind = kindList[ki];
      const mask = buildWeaponMask(cells, ki, false);
      const { png, bbox } = await pieceFromCell(cells[ki], mask);
      const file = `${sex}-${kind}-${s}.png`;
      writeFileSync(join(OUT, file), png);
      manifest.sets[kind] ??= {};
      manifest.sets[kind][sex] ??= {};
      manifest.sets[kind][sex][s] = {
        file,
        bbox,
        groundY: boxes[ki][3],
        trimmed_size: [bbox[2] - bbox[0], bbox[3] - bbox[1]],
      };
      count++;
    }
  }
}
writeFileSync(join(OUT, 'body-weapons.json'), `${JSON.stringify(manifest, null, 1)}\n`);
console.log(`make-hero-body-weapons: wrote ${count} weapon piece PNGs + body-weapons.json into public/sprites/hero16/body-weapons/`);
