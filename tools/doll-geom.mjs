#!/usr/bin/env node
/**
 * Shared paperdoll geometry: how a `DollLayer` (x,y,w,h in percent, plus rot and the
 * rotation origin ox,oy) maps an overlay PNG onto the 597x800 base canvas.
 *
 * The runtime rule (src/doll.ts) and this module must agree:
 *
 *   element box   left:x% top:y% width:w% height:h%   (object-fit: fill)
 *   rotation      transform: rotate(rot deg), origin at (ox%, oy%) of the element box
 *
 * A pixel `s` of the source PNG therefore lands on the canvas at
 *
 *   c = Q + R(rot) * ((s - P) * (sx, sy))
 *
 * where sx = elementWidth / srcWidth, sy = elementHeight / srcHeight, P is the source
 * pixel under the rotation origin, and Q is that same point on the canvas. Keeping P
 * explicit lets a layer rotate about its grip, its cuff or its brim instead of its middle.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

export const DOLL_DIR = 'public/townart/doll';
export const ALPHA = 40; // alpha at or above this counts as painted

const cache = new Map();

/** Decode a layer PNG once; returns its RGBA bytes, size and alpha bounding box.
 *  `dir` is the folder under public/townart (default: the legacy `doll` folder). */
export async function readArt(file, dir = 'doll') {
  const rel = `${dir}/${file}`;
  if (cache.has(rel)) return cache.get(rel);
  const { data, info } = await sharp(join('public/townart', dir, file)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const alpha = new Uint8Array(info.width * info.height);
  let x0 = info.width, y0 = info.height, x1 = -1, y1 = -1;
  for (let p = 0, i = 3; p < alpha.length; p++, i += 4) {
    const a = data[i];
    alpha[p] = a;
    if (a < ALPHA) continue;
    const x = p % info.width, y = (p / info.width) | 0;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  const art = {
    file, w: info.width, h: info.height, alpha,
    bbox: x1 < 0 ? { x0: 0, y0: 0, x1: info.width - 1, y1: info.height - 1 } : { x0, y0, x1, y1 },
  };
  // A rotated layer's on-canvas extents follow the painted shape, not its bounding box:
  // diagonal weapons are painted corner to corner, so the bbox corners are empty and would
  // shrink every diagonal item to nothing. Cache the painted outline (per-row and per-column
  // extremes) and measure against that.
  const outline = [];
  for (let y = art.bbox.y0; y <= art.bbox.y1; y++) {
    let a0 = -1, a1 = -1;
    for (let x = art.bbox.x0; x <= art.bbox.x1; x++) {
      if (alpha[y * info.width + x] < ALPHA) continue;
      if (a0 < 0) a0 = x;
      a1 = x;
    }
    if (a0 >= 0) { outline.push({ x: a0, y }, { x: a1, y }); }
  }
  for (let x = art.bbox.x0; x <= art.bbox.x1; x++) {
    let b0 = -1, b1 = -1;
    for (let y = art.bbox.y0; y <= art.bbox.y1; y++) {
      if (alpha[y * info.width + x] < ALPHA) continue;
      if (b0 < 0) b0 = y;
      b1 = y;
    }
    if (b0 >= 0) { outline.push({ x, y: b0 }, { x, y: b1 }); }
  }
  art.outline = outline;
  cache.set(rel, art);
  return art;
}

export const bboxW = (b) => b.x1 - b.x0 + 1;
export const bboxH = (b) => b.y1 - b.y0 + 1;
export const bboxCx = (b) => (b.x0 + b.x1) / 2;
export const bboxCy = (b) => (b.y0 + b.y1) / 2;

export function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

/** Alpha coverage of a source rectangle, as a fraction of that rectangle's area. */
export function coverage(art, x0, y0, x1, y1) {
  let n = 0, hit = 0;
  for (let y = Math.max(0, y0); y <= Math.min(art.h - 1, y1); y++) {
    const row = y * art.w;
    for (let x = Math.max(0, x0); x <= Math.min(art.w - 1, x1); x++) {
      n++;
      if (art.alpha[row + x] >= ALPHA) hit++;
    }
  }
  return n ? hit / n : 0;
}

/** Mean luminance of the painted pixels of a source rectangle (0..255). Needs RGB. */
// (kept out of here: luminance work lives in measure-doll-art.mjs, which has its own decode)

const deg = Math.PI / 180;
export const cosd = (a) => Math.cos(a * deg);
export const sind = (a) => Math.sin(a * deg);

/** Normalise an optional layer to concrete numbers (missing rot/ox/oy default to none/middle). */
export function layerParams(layer, art) {
  const rot = layer.rot ?? 0;
  const ox = (layer.ox ?? 50) / 100 * art.w;
  const oy = (layer.oy ?? 50) / 100 * art.h;
  return { rot, ox, oy };
}

/**
 * The canvas frame of a layer: scale factors, the canvas point Q that the source pivot P
 * maps to, and the rotation. Percentages are relative to the base canvas.
 */
export function frameOf(layer, art, canvas) {
  const { rot, ox, oy } = layerParams(layer, art);
  const elW = (layer.w / 100) * canvas.w;
  const elH = (layer.h / 100) * canvas.h;
  const sx = elW / art.w;
  const sy = elH / art.h;
  const elX = (layer.x / 100) * canvas.w;
  const elY = (layer.y / 100) * canvas.h;
  return { sx, sy, rot, px: ox, py: oy, qx: elX + ox * sx, qy: elY + oy * sy, elX, elY, elW, elH };
}

/** Source pixel -> canvas point. */
export function toCanvas(f, s) {
  const dx = (s.x - f.px) * f.sx;
  const dy = (s.y - f.py) * f.sy;
  const c = cosd(f.rot), sn = sind(f.rot);
  return { x: f.qx + dx * c - dy * sn, y: f.qy + dx * sn + dy * c };
}

/** Canvas point -> source pixel. */
export function toSource(f, c) {
  const dx = c.x - f.qx, dy = c.y - f.qy;
  const co = cosd(-f.rot), sn = sind(-f.rot);
  const rx = dx * co - dy * sn, ry = dx * sn + dy * co;
  return { x: f.px + rx / f.sx, y: f.py + ry / f.sy };
}

/** Axis-aligned canvas box of the layer's painted content. A layer that shows only part of
 * its art (a boot cut out of a displayed pair) carries the visible part's source bbox in
 * `box`, which is exact and cheaper than filtering the outline. */
export function contentBox(layer, art, canvas) {
  const f = frameOf(layer, art, canvas);
  const pts = [];
  if (layer.box) {
    const b = layer.box;
    for (const s of [{ x: b.x0, y: b.y0 }, { x: b.x1 + 1, y: b.y0 }, { x: b.x0, y: b.y1 + 1 }, { x: b.x1 + 1, y: b.y1 + 1 }]) pts.push(toCanvas(f, s));
  } else {
    for (const s of art.outline) pts.push(toCanvas(f, s));
  }
  if (!pts.length) {
    const b = art.bbox;
    for (const s of [{ x: b.x0, y: b.y0 }, { x: b.x1 + 1, y: b.y0 }, { x: b.x0, y: b.y1 + 1 }, { x: b.x1 + 1, y: b.y1 + 1 }]) pts.push(toCanvas(f, s));
  }
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of pts) {
    if (p.x < x0) x0 = p.x;
    if (p.x > x1) x1 = p.x;
    if (p.y < y0) y0 = p.y;
    if (p.y > y1) y1 = p.y;
  }
  return { x0, y0, x1, y1 };
}

/** Is the layer painted at this canvas point? */
export function paintedAt(layer, art, canvas, p) {
  const s = toSource(frameOf(layer, art, canvas), p);
  const x = Math.round(s.x), y = Math.round(s.y);
  if (x < 0 || y < 0 || x >= art.w || y >= art.h) return false;
  if (layer.clip) {
    const left = (layer.clip[0] / 100) * art.w, right = art.w - (layer.clip[1] / 100) * art.w;
    if (x < left || x > right) return false;
  }
  return art.alpha[y * art.w + x] >= ALPHA;
}

/**
 * Place a layer so that the source pivot P lands on the canvas point Q, with the content
 * scaled by (sx, sy) and rotated by `rot` about that pivot. Returns the layer fields.
 */
export function placeLayer({ art, P, Q, sx, sy, rot = 0, canvas }) {
  const elW = art.w * sx;
  const elH = art.h * sy;
  const elX = Q.x - P.x * sx;
  const elY = Q.y - P.y * sy;
  return {
    x: round(elX / canvas.w * 100), y: round(elY / canvas.h * 100),
    w: round(elW / canvas.w * 100), h: round(elH / canvas.h * 100),
    rot: round(rot, 1),
    ox: round((P.x / art.w) * 100), oy: round((P.y / art.h) * 100),
  };
}

const round = (v, d = 2) => Math.round(v * 10 ** d) / 10 ** d;

/** Fit the alpha bbox centre onto a canvas rectangle (uniform or per-axis scale). */
export function placeContentBox({ art, rect, rot = 0, pivot, canvas }) {
  const b = art.bbox;
  const sx = (rect.x1 - rect.x0) / (b.x1 - b.x0 + 1);
  const sy = (rect.y1 - rect.y0) / (b.y1 - b.y0 + 1);
  const P = pivot ?? { x: bboxCx(b), y: bboxCy(b) };
  const Q = { x: (rect.x0 + rect.x1) / 2, y: (rect.y0 + rect.y1) / 2 };
  return placeLayer({ art, P, Q, sx, sy, rot, canvas });
}
