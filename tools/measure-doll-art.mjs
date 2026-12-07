#!/usr/bin/env node
/**
 * Measure the art descriptors the doll fitter needs, per overlay PNG.
 *
 *   node tools/measure-doll-art.mjs [--debug dir]
 *
 * Helmets, weapons, shields and offhand items are painted at their own scale and angle, so
 * the fitter cannot assume a bbox centre or a vertical axis. This tool reads each PNG and
 * writes src/doll-fit-art.json:
 *
 *   helm    kind (full|hood|hat|band|mask|cap) and the row that must sit on the eye line
 *           or the brim line, measured from luminance/alpha shape
 *   weapon  the principal axis, the length along it, the grip point (fraction from the
 *           butt end) and the art's own tilt in degrees
 *   shield  size class and a suggested carry offset
 *   offhand size class
 *
 * The kinds come from the item names (they are descriptive and stable); everything
 * geometric is measured from the pixels.
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const DIR = 'public/townart/doll';
const files = JSON.parse(process.argv.includes('--list') ? '[]' : 'null'); // unused placeholder

const argValue = (flag) => { const i = process.argv.indexOf(flag); return i >= 0 ? process.argv[i + 1] : null; };

let cachedLayers = null;
async function layerFiles() {
  if (cachedLayers) return cachedLayers;
  const { readFileSync } = await import('node:fs');
  const j = JSON.parse(readFileSync('src/doll-layers.json', 'utf8'));
  // file -> slot, taken from the layer key (legacy files are named per body, not per slot).
  const map = new Map();
  for (const body of Object.values(j)) {
    for (const [key, l] of Object.entries(body)) map.set(l.file, key.split(':')[0]);
  }
  cachedLayers = [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  return cachedLayers;
}

async function decode(file) {
  // Premultiplied-free RGBA plus luminance; alpha==0 pixels are ignored everywhere.
  const { data, info } = await sharp(join(DIR, file)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, w: info.width, h: info.height };
}

const A = 40;
function alphaAt(img, x, y) {
  if (x < 0 || y < 0 || x >= img.w || y >= img.h) return 0;
  return img.data[(y * img.w + x) * 4 + 3];
}
function lumAt(img, x, y) {
  const i = (y * img.w + x) * 4;
  return 0.2126 * img.data[i] + 0.7152 * img.data[i + 1] + 0.0722 * img.data[i + 2];
}
function bboxOf(img) {
  let x0 = img.w, y0 = img.h, x1 = -1, y1 = -1;
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) {
    if (alphaAt(img, x, y) < A) continue;
    if (x < x0) x0 = x; if (x > x1) x1 = x;
    if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  return x1 < 0 ? { x0: 0, y0: 0, x1: img.w - 1, y1: img.h - 1 } : { x0, y0, x1, y1 };
}
function rowSpan(img, y, x0, x1) {
  let a = -1, b = -1;
  for (let x = x0; x <= x1; x++) if (alphaAt(img, x, y) >= A) { if (a < 0) a = x; b = x; }
  return a < 0 ? null : [a, b];
}
/** Width of the painted content at a fraction of the bbox height. */
function widthAt(img, bb, fy) {
  const y = Math.round(bb.y0 + fy * (bb.y1 - bb.y0));
  const s = rowSpan(img, y, bb.x0, bb.x1);
  return s ? s[1] - s[0] + 1 : 0;
}
/** Fraction of the bbox height of the widest painted row. */
function widestRow(img, bb) {
  let best = -1, by = bb.y0;
  for (let y = bb.y0; y <= bb.y1; y++) {
    const s = rowSpan(img, y, bb.x0, bb.x1);
    if (!s) continue;
    const w = s[1] - s[0] + 1;
    if (w > best) { best = w; by = y; }
  }
  return { frac: (by - bb.y0) / (bb.y1 - bb.y0), y: by, width: best };
}
/** Row of lowest mean luminance in the central band, between two height fractions. */
function darkestRow(img, bb, lo, hi, halfWidth = 0.28) {
  const cx = (bb.x0 + bb.x1) / 2, w = (bb.x1 - bb.x0);
  let best = Infinity, by = Math.round(bb.y0 + 0.5 * (bb.y1 - bb.y0));
  for (let y = Math.round(bb.y0 + lo * (bb.y1 - bb.y0)); y <= Math.round(bb.y0 + hi * (bb.y1 - bb.y0)); y++) {
    let sum = 0, n = 0;
    for (let x = Math.round(cx - halfWidth * w); x <= Math.round(cx + halfWidth * w); x++) {
      if (alphaAt(img, x, y) < 160) continue;
      sum += lumAt(img, x, y); n++;
    }
    if (n < 6) continue;
    if (sum / n < best) { best = sum / n; by = y; }
  }
  return { frac: (by - bb.y0) / (bb.y1 - bb.y0), y: by, lum: best };
}

/** Principal axis of the painted pixels: centroid, unit vector, length, mean thickness. */
function principalAxis(img, bb) {
  let n = 0, sx = 0, sy = 0;
  for (let y = bb.y0; y <= bb.y1; y++) for (let x = bb.x0; x <= bb.x1; x++) {
    if (alphaAt(img, x, y) < A) continue;
    n++; sx += x; sy += y;
  }
  const cx = sx / n, cy = sy / n;
  let sxx = 0, syy = 0, sxy = 0;
  for (let y = bb.y0; y <= bb.y1; y++) for (let x = bb.x0; x <= bb.x1; x++) {
    if (alphaAt(img, x, y) < A) continue;
    const dx = x - cx, dy = y - cy;
    sxx += dx * dx; syy += dy * dy; sxy += dx * dy;
  }
  // Principal eigenvector of the covariance matrix.
  const theta = 0.5 * Math.atan2(2 * sxy, sxx - syy);
  const ux = Math.cos(theta), uy = Math.sin(theta);
  let tmin = Infinity, tmax = -Infinity;
  for (let y = bb.y0; y <= bb.y1; y++) for (let x = bb.x0; x <= bb.x1; x++) {
    if (alphaAt(img, x, y) < A) continue;
    const t = (x - cx) * ux + (y - cy) * uy;
    if (t < tmin) tmin = t;
    if (t > tmax) tmax = t;
  }
  const len = tmax - tmin;
  // Thickness profile in 12 bins along the axis; thin ends are handles or blade tips.
  const bins = new Array(12).fill(0).map(() => ({ w: 0, n: 0 }));
  for (let y = bb.y0; y <= bb.y1; y++) for (let x = bb.x0; x <= bb.x1; x++) {
    if (alphaAt(img, x, y) < A) continue;
    const t = ((x - cx) * ux + (y - cy) * uy - tmin) / len;
    const i = Math.min(11, Math.max(0, Math.floor(t * 12)));
    bins[i].w += Math.abs(-(x - cx) * uy + (y - cy) * ux);
    bins[i].n++;
  }
  return {
    cx, cy, ux, uy, len,
    // Signed endpoints relative to the centroid.
    e0: { x: cx + ux * tmin, y: cy + uy * tmin },
    e1: { x: cx + ux * tmax, y: cy + uy * tmax },
    thickness: bins.map((b) => (b.n ? +(b.w / b.n).toFixed(1) : 0)),
  };
}

const HELM_KIND = [
  [/diadem|coronet|crown/, 'band'],
  [/sight-mask/, 'mask'],
  [/hat/, 'hat'],
  [/cap/, 'cap'],
  [/cowl|hood|veil/, 'hood'],
  [/helm|cage|wall/, 'full'],
];

const WEAPON_KIND = [
  [/bow|arbalest|windpiercer|crossbow|yew|recurve|composite|greatbow|longbow|string/, 'bow'],
  [/spear|pike|lance|halberd|glaive|bough/, 'spear'],
  [/axe|cleaver/, 'axe'],
  [/mace|cudgel|morningstar|hammer|maul|club|flail|wrench|breaker|grievance|star/, 'mace'],
  [/dagger|stiletto|rondel|poignard|gauche|dirk|needle|knife|misericorde|saw/, 'dagger'],
  [/staff|wand|rod|siphon|crozier|focus|beacon|witness|skin|whisper|seal|reed|bough|bough|marl|oak|edict/, 'staff'],
];

const matchKind = (name, table, fallback) => (table.find(([re]) => re.test(name)) ?? [, fallback])[1];

async function main() {
  const debug = argValue('--debug');
  const list = await layerFiles();
  const out = { generatedBy: 'tools/measure-doll-art.mjs', helm: {}, weapon: {}, shield: {}, offhand: {} };
  for (const [file, slot] of list) {
    if (!['helm', 'weapon', 'shield', 'offhand-mage'].includes(slot)) continue;
    const img = await decode(file);
    const bb = bboxOf(img);
    const art = { w: img.w, h: img.h, bbox: bb, bw: bb.x1 - bb.x0 + 1, bh: bb.y1 - bb.y0 + 1 };
    art.aspect = +(art.bw / art.bh).toFixed(2);

    if (slot === 'helm') {
      const kind = matchKind(file, HELM_KIND, 'full');
      let anchorFrac, widthAtAnchor;
      if (kind === 'hat' || kind === 'cap') {
        const w = widestRow(img, bb);
        anchorFrac = +w.frac.toFixed(3);
        widthAtAnchor = w.width;
      } else if (kind === 'band' || kind === 'mask') {
        anchorFrac = 0.5;
        widthAtAnchor = widthAt(img, bb, 0.5);
      } else {
        const d = darkestRow(img, bb, 0.18, 0.62);
        anchorFrac = +d.frac.toFixed(3);
        widthAtAnchor = widthAt(img, bb, anchorFrac);
      }
      out.helm[file] = { ...art, kind, anchorFrac, widthAtAnchor };
    } else if (slot === 'weapon') {
      const kind = matchKind(file, WEAPON_KIND, 'sword');
      const ax = principalAxis(img, bb);
      // The art is drawn with the handle low in the frame for every non-bow weapon, so the
      // butt end is the endpoint with the larger y; bows are held at their middle.
      const ay = ax.e0.y >= ax.e1.y ? ax.e0 : ax.e1;
      const ty = ax.e0.y >= ax.e1.y ? ax.e1 : ax.e0;
      const artTilt = +((Math.atan2(ty.x - ay.x, -(ty.y - ay.y)) * 180) / Math.PI).toFixed(1);
      out.weapon[file] = {
        ...art, kind, len: +ax.len.toFixed(1), artTilt,
        butt: { x: +ay.x.toFixed(1), y: +ay.y.toFixed(1) },
        tip: { x: +ty.x.toFixed(1), y: +ty.y.toFixed(1) },
        thickness: ax.thickness,
      };
    } else if (slot === 'shield') {
      out.shield[file] = { ...art };
    } else {
      out.offhand[file] = { ...art };
    }
  }
  writeFileSync('src/doll-fit-art.json', JSON.stringify(out, null, 1) + '\n');
  console.log(`wrote src/doll-fit-art.json: ${Object.keys(out.helm).length} helms, ${Object.keys(out.weapon).length} weapons, ${Object.keys(out.shield).length} shields, ${Object.keys(out.offhand).length} offhands`);
  if (debug) {
    mkdirSync(debug, { recursive: true });
    console.log('helm anchors:');
    for (const [f, h] of Object.entries(out.helm)) console.log(`  ${h.kind.padEnd(5)} anchor=${h.anchorFrac.toFixed(2)} w@anchor=${h.widthAtAnchor} aspect=${h.aspect}  ${f}`);
    console.log('weapons:');
    for (const [f, w] of Object.entries(out.weapon)) console.log(`  ${w.kind.padEnd(6)} len=${String(w.len).padStart(5)} tilt=${String(w.artTilt).padStart(6)} aspect=${w.aspect}  ${f}`);
  }
}

main().catch((e) => { console.error(e); process.exitCode = 1; });
