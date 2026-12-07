#!/usr/bin/env node
/**
 * Fit every paperdoll overlay layer to its body.
 *
 *   node tools/fit-doll-layers.mjs [--dry] [--body warrior-m] [--report]
 *
 * Inputs
 *   src/doll-anchors.json   anatomical anchors per base body (tools/measure-doll-anchors.mjs)
 *   src/doll-fit-art.json   per-PNG art descriptors (tools/measure-doll-art.mjs)
 *   src/doll-layers.json    the layer table this tool rewrites
 *   doll-fit-manual.json    optional hand values for anything the rules cannot fit
 *
 * Model
 *   A layer is pinned by an artwork point (the pivot) onto an anatomical point, scaled by
 *   one or two factors, and optionally rotated about that pivot. All measurements are in
 *   base-image pixels; the written x/y/w/h are percentages, as the runtime expects.
 *
 *   armor   shoulder row + shoulder width   -> torso shoulders     (isotropic)
 *   boots   sole width + sole line          -> feet span + ground  (isotropic)
 *   gloves  knuckle span + fingertip line   -> hand width + tip    (isotropic, worn 180deg)
 *   bracer  forearm length                  -> elbow..wrist        (isotropic)
 *   helm    anchor row + width there        -> eye line / forehead (isotropic)
 *   weapon  grip point on its axis          -> gripping hand       (isotropic, tilted)
 *   shield  content height by class         -> free forearm
 *   offhand content height by class         -> free palm
 */
import { writeFileSync, existsSync } from 'node:fs';
import { readArt, readJson, placeLayer, placeContentBox, contentBox, bboxW, bboxH, bboxCx, bboxCy, paintedAt, ALPHA, DOLL_DIR, frameOf, toCanvas } from './doll-geom.mjs';
import sharp from 'sharp';
import { join } from 'node:path';

const round2 = (v) => Math.round(v * 100) / 100;

const args = process.argv.slice(2);
const flag = (n) => args.includes(n);
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };

const anchors = readJson('src/doll-anchors.json').bodies;
const art = readJson('src/doll-fit-art.json');
const layers = readJson('src/doll-layers.json');
const manual = existsSync('doll-fit-manual.json') ? readJson('doll-fit-manual.json') : {};
const onlyBody = opt('--body');
/** Bodies whose base art stands with the arms out (mage figure family: mage, necromancer). */
const MAGE_BODIES = new Set(['mage-m', 'mage-f']);
/** Set when a derived art descriptor is added and src/doll-fit-art.json needs rewriting. */
let artDirty = false;
/** Layer file -> the authored source file it was derived from. */
const baseArt = (f) => f.replace(/(--(upright(-left)?|flip|torso|chest|sleeve-[lr]|fit))+\.png$/, '.png');

/** Widest painted row inside a vertical slice of a layer's own bbox, plus its width. */
function widestRowIn(a, lo, hi) {
  const bb = a.bbox;
  let best = -1, by = bb.y0, span = null;
  for (let y = Math.round(bb.y0 + lo * bboxH(bb)); y <= Math.round(bb.y0 + hi * bboxH(bb)); y++) {
    let x0 = -1, x1 = -1;
    for (let x = bb.x0; x <= bb.x1; x++) {
      if (a.alpha[y * a.w + x] < ALPHA) continue;
      if (x0 < 0) x0 = x;
      x1 = x;
    }
    if (x0 < 0) continue;
    const w = x1 - x0 + 1;
    if (w > best) { best = w; by = y; span = { x0, x1 }; }
  }
  return { y: by, width: best, span, frac: (by - bb.y0) / bboxH(bb) };
}

// ---------------------------------------------------------------- slot rules

/** The frame every armour piece is fitted in: the collar row under the chin, the hem at the
 * hips. The trim and both sleeve bakes share it so the pieces stay in register. */
function armorFrame(a, p, body) {
  const top = p.head.bottom + (MAGE_BODIES.has(body) ? 8 : 3);
  const s = ((p.torso.hipY + 0.04 * p.figure.h) - top) / Math.max(1, bboxH(a.bbox));
  return { s, top, P: { x: bboxCx(a.bbox), y: a.bbox.y0 }, Q: { x: p.torso.centerX, y: top } };
}

/** Whole-painting fallback for an armour with no sleeves to split off. */
function fitArmor(a, p, canvas, body) {
  const f = armorFrame(a, p, body);
  return placeLayer({ art: a, P: f.P, Q: f.Q, sx: f.s, sy: f.s, rot: 0, canvas });
}

/** Copy one alpha mask into a derived PNG next to its source and read it back. */
async function derivedArt(source, alpha, name) {
  const { data, info } = await sharp(join(DOLL_DIR, source)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let p = 0, i = 3; p < alpha.length; p++, i += 4) data[i] = alpha[p];
  await sharp(data, { raw: { width: info.width, height: info.height, channels: info.channels } }).png().toFile(join(DOLL_DIR, name));
  return readArt(name);
}

/** Distance from the torso centre line to the arm joint, as a fraction of shoulder width. */
const SHOULDER_OUT = 0.41;

/** 8-connected components of a boolean/alpha mask, each as a flat list of pixel indices. */
function componentsOf(mask, w, h) {
  const seen = new Uint8Array(mask.length);
  const out = [];
  for (let i = 0; i < mask.length; i++) {
    if (seen[i] || !mask[i]) continue;
    const st = [i];
    seen[i] = 1;
    const cells = [];
    while (st.length) {
      const q = st.pop();
      cells.push(q);
      const qx = q % w, qy = (q / w) | 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = qx + dx, ny = qy + dy;
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          const j = ny * w + nx;
          if (seen[j] || !mask[j]) continue;
          seen[j] = 1;
          st.push(j);
        }
      }
    }
    out.push(cells);
  }
  return out;
}

/** Drop painted islands smaller than `floor` pixels: leaf-sized debris beside the garment. */
function dropDebris(alpha, w, h, floor) {
  const seen = new Uint8Array(alpha.length);
  for (let i = 0; i < alpha.length; i++) {
    if (seen[i] || alpha[i] < ALPHA) continue;
    const st = [i];
    const cells = [];
    seen[i] = 1;
    while (st.length) {
      const q = st.pop();
      cells.push(q);
      const qx = q % w, qy = (q / w) | 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = qx + dx, ny = qy + dy;
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          const nq = ny * w + nx;
          if (seen[nq] || alpha[nq] < ALPHA) continue;
          seen[nq] = 1;
          st.push(nq);
        }
      }
    }
    if (cells.length < floor) for (const q of cells) alpha[q] = 0;
  }
  return alpha;
}

/** Drop islands that are a sliver of the garment: anything smaller than `floor` pixels or than
 *  `rel` of the largest island. A cut can leave a strap tip or a resampled edge hanging clear
 *  of the body, and a garment has one main sheet of cloth. */
function pruneSmall(alpha, w, h, floor, rel) {
  const mask = new Uint8Array(alpha.length);
  for (let i = 0; i < alpha.length; i++) if (alpha[i] >= ALPHA) mask[i] = 1;
  const comps = componentsOf(mask, w, h);
  let big = 0;
  for (const c of comps) if (c.length > big) big = c.length;
  const keep = Math.max(floor, rel * big);
  for (const c of comps) if (c.length < keep) for (const q of c) alpha[q] = 0;
  return alpha;
}

/** Drop painted scraps that hang clear of the cloth by a hairline.
 *
 *  Scraps are often joined to the garment by a one-pixel stroke of paint, so they are not islands
 *  yet - but once the art is scaled down to a figure the hairline goes and the scrap floats. The
 *  cloth is therefore split by eroding one pixel, and any eroded group that is small is wiped
 *  together with a two-pixel halo, which takes the hairline with it. */
function pruneScraps(alpha, w, h, floor, rel) {
  const strong = new Uint8Array(alpha.length);
  const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && alpha[y * w + x] >= ALPHA;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (on(x, y) && on(x - 1, y) && on(x + 1, y) && on(x, y - 1) && on(x, y + 1)) strong[y * w + x] = 1;
    }
  }
  const comps = componentsOf(strong, w, h);
  let big = 0;
  for (const c of comps) if (c.length > big) big = c.length;
  const keep = Math.max(floor, rel * big);
  for (const c of comps) {
    if (c.length >= keep) continue;
    for (const q of c) {
      const qx = q % w, qy = (q / w) | 0;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const nx = qx + dx, ny = qy + dy;
          if (nx >= 0 && ny >= 0 && nx < w && ny < h) alpha[ny * w + nx] = 0;
        }
      }
    }
  }
  return alpha;
}

/** Find one painted sleeve as a mask, with the axis it was painted on.
 *
 *  The display dummy's arms hang almost straight down with a slight outward tilt, so the
 *  sleeve is the paint that lies outboard of the chest. The arm's line is taken from the
 *  principal direction of that outboard paint, then a corridor along it is walked from the
 *  shoulder to the cuff. The corridor is re-centred on the sleeve's own cloth before the final
 *  cut, because the flare of a pauldron drags the principal line outboard and a cut made there
 *  would leave half the sleeve on the chest. The piece above the widest slice (the pauldron)
 *  stays on the chest.
 *  Returns null when the painting has no sleeve that reads as its own limb. */
function paintSleeve(a, side) {
  const b = a.bbox;
  const bw = bboxW(b), bh = bboxH(b);
  const cx = bboxCx(b);
  const outward = side === 'left' ? -1 : 1;
  // The arm's paint, outboard of the chest.
  const band = [];
  let mxs = 0, mys = 0;
  for (let y = Math.round(b.y0 + 0.28 * bh); y <= Math.round(b.y0 + 0.62 * bh); y++) {
    for (let x = b.x0; x <= b.x1; x++) {
      if (a.alpha[y * a.w + x] < ALPHA) continue;
      if ((x - cx) * outward < 0.30 * bw) continue;
      band.push(x, y);
      mxs += x;
      mys += y;
    }
  }
  const n = band.length / 2;
  if (n < 0.01 * bw * bh) return null;
  const C = { x: mxs / n, y: mys / n };
  let sxx = 0, sxy = 0, syy = 0;
  for (let i = 0; i < band.length; i += 2) {
    const dx = band[i] - C.x, dy = band[i + 1] - C.y;
    sxx += dx * dx;
    sxy += dx * dy;
    syy += dy * dy;
  }
  const theta = 0.5 * Math.atan2(2 * sxy, sxx - syy);
  let u = { x: Math.cos(theta), y: Math.sin(theta) };
  if (u.y < 0) u = { x: -u.x, y: -u.y };
  if (u.x * outward < 0) u = { x: -u.x, y: -u.y };
  const v = { x: -u.y, y: u.x };
  // The shoulder: the point of that line level with the top of the chest.
  const A = { x: cx + outward * 0.24 * bw, y: b.y0 + 0.30 * bh };
  const k = (A.x - C.x) * u.x + (A.y - C.y) * u.y;
  const S = { x: C.x + u.x * k, y: C.y + u.y * k };
  const at = (t, dv) => {
    const x = Math.round(S.x + u.x * t + v.x * dv);
    const y = Math.round(S.y + u.y * t + v.y * dv);
    if (x < 0 || y < 0 || x >= a.w || y >= a.h) return false;
    return a.alpha[y * a.w + x] >= ALPHA;
  };
  const span = (range) => {
    let tFirst = -1, tLast = -1, gap = 0;
    // A painted arm can be broken by a transparent seam where the plates part (an elbow
    // showing between a rerebrace and a vambrace), so a short gap is walked through.
    const gapMax = Math.round(0.045 * bh);
    for (let t = 0; t <= 0.9 * bh; t++) {
      let on = false;
      for (let dv = -range; dv <= range && !on; dv++) on = at(t, dv);
      if (!on) {
        if (tFirst < 0) continue;
        if (++gap > gapMax) break;
        continue;
      }
      gap = 0;
      if (tFirst < 0) tFirst = t;
      tLast = t;
    }
    return { tFirst, tLast };
  };
  const core = Math.max(1, Math.round(0.04 * bw));
  const { tFirst, tLast } = span(core);
  if (tFirst < 0 || tLast - tFirst < 0.15 * bh) return null;
  const tCut = tFirst + 0.30 * (tLast - tFirst);
  // Centre the corridor on the sleeve's own cloth.
  const halfV = 0.14 * bw;
  let vC0 = 0;
  const corridor = (x, y) => {
    const px = x - S.x, py = y - S.y;
    const t = px * u.x + py * u.y;
    if (t < tCut || t > tLast) return false;
    return Math.abs(px * v.x + py * v.y - vC0) <= 1.4 * halfV;
  };
  let sumV = 0, cnt = 0;
  for (let t = tCut; t <= tLast; t++) {
    for (let dv = -halfV; dv <= halfV; dv++) {
      if (!at(t, dv)) continue;
      sumV += dv;
      cnt++;
    }
  }
  vC0 = cnt ? sumV / cnt : 0;
  // The sleeve is a whole piece of cloth: take every painted pixel joined to it inside the
  // corridor, so the cut edge lands on the chest's seam instead of leaving a strap behind.
  const region = new Uint8Array(a.alpha.length);
  for (let y = b.y0; y <= b.y1; y++) {
    for (let x = b.x0; x <= b.x1; x++) {
      const q = y * a.w + x;
      if (a.alpha[q] < ALPHA || !corridor(x, y)) continue;
      region[q] = 1;
    }
  }
  const seedQ = [];
  for (let y = b.y0; y <= b.y1; y++) {
    for (let x = b.x0; x <= b.x1; x++) {
      const q = y * a.w + x;
      if (!region[q]) continue;
      const dv = (x - S.x) * v.x + (y - S.y) * v.y - vC0;
      if (Math.abs(dv) > halfV) continue;
      seedQ.push(q);
    }
  }
  const comps = componentsOf(region, a.w, a.h);
  const mask = new Uint8Array(a.alpha.length);
  let painted = 0;
  const seeds = new Set(seedQ);
  for (const c of comps) {
    if (!c.some((q) => seeds.has(q))) continue;
    for (const q of c) mask[q] = a.alpha[q];
    painted += c.length;
  }
  if (painted < 0.015 * bw * bh) return null;
  const L = tLast - tCut;
  // A sleeve is a tube of cloth: at least as long along the arm as it is wide. A cuirass with
  // short pauldrons and no arms of its own only yields a shoulder cap - wider than it is long -
  // and stretching that cap down the arm is what makes a stiff plate strip. Such a painting
  // stays one piece.
  let mnv = Infinity, mxv = -Infinity;
  for (let y = b.y0; y <= b.y1; y++) {
    for (let x = b.x0; x <= b.x1; x++) {
      if (!mask[y * a.w + x]) continue;
      const dv = (x - S.x) * v.x + (y - S.y) * v.y;
      if (dv < mnv) mnv = dv;
      if (dv > mxv) mxv = dv;
    }
  }
  if (mxv - mnv > 1.35 * L) return null;
  // A cut can leave a cap-sized piece; a sleeve has to reach down the arm to be worth moving.
  if (L < 0.14 * bh) return null;
  const vC = vC0;
  const P = { x: S.x + u.x * tCut + v.x * vC, y: S.y + u.y * tCut + v.y * vC };
  return { side, mask, P, u, L };
}
/** Bake one painted sleeve into a canvas-resolution PNG that hangs straight down from its
 * shoulder end, stretched to the body's shoulder-to-wrist length.
 *
 *  The armour is painted on a display dummy whose arms are held out and drawn short, so the
 *  sleeve can neither be dropped in as-is (it would float beside the body) nor uniformly
 *  scaled (it would be half the body's arm). The sleeve is re-sampled along its own axis: the
 *  cut edge becomes the top of the image, the painted cuff the bottom, and the pivot is the
 *  top centre. The layer then only needs a rotation about that pivot. */
async function bakeSleeve(raw, a, sleeve, p, canvas) {
  const { side, mask, P, u, L } = sleeve;
  const v = { x: -u.y, y: u.x };
  const b = a.bbox;
  const w = a.w;
  const outward = side === 'left' ? -1 : 1;
  const joint = { x: p.torso.centerX + outward * SHOULDER_OUT * p.torso.shoulderWidth, y: p.torso.shoulderY };
  const hand = side === 'left' ? p.handL : p.handR;
  const wrist = { x: hand.x, y: hand.wristY };
  const Lc = Math.hypot(wrist.x - joint.x, wrist.y - joint.y);
  let maxV = 0;
  for (let y = b.y0; y <= b.y1; y++) {
    for (let x = b.x0; x <= b.x1; x++) {
      if (!mask[y * w + x]) continue;
      const dv = (x - P.x) * v.x + (y - P.y) * v.y;
      if (Math.abs(dv) > maxV) maxV = Math.abs(dv);
    }
  }
  // The cloth is resampled to the body's own arm width - the painting's sleeve is drawn for a
  // dummy whose arms are thicker than the figure's, and it must not spill over the chest.
  const W = Math.ceil(1.3 * hand.w) + 2;
  const vScale = (2 * maxV) / (W - 2);
  const H = Math.ceil(Lc) + 1;
  // Along the axis: source pixels per output pixel (the sleeve is stretched to Lc).
  const aPerPx = L / Lc;
  const ch = raw.info.channels;
  const plane = new Uint8Array(W * H * 4);
  const sample = (x, y, c) => {
    if (x < b.x0 || y < b.y0 || x > b.x1 || y > b.y1) return 0;
    return raw.data[(y * w + x) * ch + c];
  };
  const alphaAt = (x, y) => (x < 0 || y < 0 || x >= w || y >= a.h ? 0 : mask[y * w + x]);
  const mix = (p00, p10, p01, p11, fx, fy) => (p00 * (1 - fx) + p10 * fx) * (1 - fy) + (p01 * (1 - fx) + p11 * fx) * fy;
  for (let oy = 0; oy < H; oy++) {
    for (let ox = 0; ox < W; ox++) {
      const da = oy * aPerPx;
      const dv = (ox - W / 2) * vScale;
      const sx = P.x + u.x * da + v.x * dv;
      const sy = P.y + u.y * da + v.y * dv;
      const x0 = Math.floor(sx), y0 = Math.floor(sy);
      const fx = sx - x0, fy = sy - y0;
      // Alpha comes from the mask, so paint outside this sleeve samples as nothing.
      const alpha = mix(alphaAt(x0, y0), alphaAt(x0 + 1, y0), alphaAt(x0, y0 + 1), alphaAt(x0 + 1, y0 + 1), fx, fy);
      if (alpha < 8) continue;
      const o = (oy * W + ox) * 4;
      for (let c = 0; c < 3; c++) {
        plane[o + c] = Math.round(mix(sample(x0, y0, c), sample(x0 + 1, y0, c), sample(x0, y0 + 1, c), sample(x0 + 1, y0 + 1, c), fx, fy));
      }
      plane[o + 3] = Math.round(alpha);
    }
  }
  // A resampled edge can leave a one-pixel sliver hanging off the sleeve; keep only the cloth.
  const planeAlpha = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) planeAlpha[i] = plane[i * 4 + 3];
  pruneSmall(planeAlpha, W, H, 16, 0.02);
  for (let i = 0; i < W * H; i++) if (!planeAlpha[i]) plane[i * 4 + 3] = 0;
  // Crop to the painted content; the pivot is the top centre of the uncropped strip.
  let x0 = W, x1 = -1, y0 = H, y1 = -1;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (plane[(y * W + x) * 4 + 3] < 8) continue;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
  }
  if (x1 < 0) return null;
  const cw = x1 - x0 + 1, chh = y1 - y0 + 1;
  const cropped = new Uint8Array(cw * chh * 4);
  for (let y = 0; y < chh; y++) {
    for (let x = 0; x < cw; x++) {
      const src = ((y + y0) * W + x + x0) * 4, dst = (y * cw + x) * 4;
      for (let c = 0; c < 4; c++) cropped[dst + c] = plane[src + c];
    }
  }
  const name = `${baseArt(a.file).replace(/\.png$/, '')}--sleeve-${side[0]}.png`;
  await sharp(cropped, { raw: { width: cw, height: chh, channels: 4 } }).png().toFile(join(DOLL_DIR, name));
  const art = await readArt(name);
  const pivot = { x: W / 2 - x0, y: -y0 };
  // Positive CSS rotation turns the hanging strip clockwise onto the body's arm line.
  const rot = Math.atan2(-(wrist.x - joint.x), wrist.y - joint.y) * 180 / Math.PI;
  return { side, art, box: placeLayer({ art, P: pivot, Q: joint, sx: 1, sy: 1, rot, canvas }) };
}

/** Split an armour painting into breastplate + two sleeves.
 *
 *  Each sleeve is found as the painted limb (paintSleeve) and cut out of the chest alpha, so
 *  the pauldrons, wing flares and skirt stay with the body while the sleeve follows the arm.
 *  Written as `<name>--chest.png` and `<name>--sleeve-l/r.png`. Returns null when the painting
 *  has no arms to split, in which case the whole painting is fitted as one box. */
async function splitArmor(a, p, canvas, body) {
  const sleeves = [paintSleeve(a, 'left'), paintSleeve(a, 'right')];
  if (!sleeves[0] || !sleeves[1]) return null;
  const chestAlpha = new Uint8Array(a.alpha);
  for (const s of sleeves) for (let i = 0; i < chestAlpha.length; i++) if (s.mask[i]) chestAlpha[i] = 0;
  dropDebris(chestAlpha, a.w, a.h, Math.max(24, 0.0008 * bboxW(a.bbox) * bboxH(a.bbox)));
  pruneSmall(chestAlpha, a.w, a.h, 40, 0.02);
  pruneScraps(chestAlpha, a.w, a.h, 40, 0.02);
  const source = baseArt(a.file);
  const chest = await derivedArt(source, chestAlpha, source.replace(/\.png$/, '--chest.png'));
  const { data, info } = await sharp(join(DOLL_DIR, source)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const raw = { data, info };
  const frame = armorFrame(a, p, body);
  const pieces = [];
  for (const s of sleeves) {
    const piece = await bakeSleeve(raw, a, s, p, canvas);
    if (piece) pieces.push(piece);
  }
  if (pieces.length < 2) return null;
  const chestBox = placeLayer({ art: chest, P: frame.P, Q: frame.Q, sx: frame.s, sy: frame.s, rot: 0, canvas });
  return { chest: { art: chest, box: chestBox }, pieces };
}

/** A lantern or censer is painted hanging from a hook just below the shaft's tip, so after the
 * staff is stood upright a bare length of shaft sticks up above it and the lantern reads as a
 * separate object floating beside the staff. The hook is what holds it: cut the staff back to
 * the ornament's top, so the ornament IS the head. Only a head ornament is cut (a censer slung
 * at mid-shaft is left alone), and the descriptor length is shortened by the same amount so
 * the fit still stands the visible head above the crown. Returns the cut in pixels (0 = none).
 * Works on the upright buffer, where the staff axis is the vertical line x = cx. */
function cutAboveOrnament(buf, S, cx) {
  const A = 24;
  const on = (x, y) => buf[(y * S + x) * 4 + 3] >= A;
  let top = S, bottom = -1;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (on(x, y)) { if (y < top) top = y; if (y > bottom) bottom = y; }
  const span = bottom - top;
  if (span < 100) return 0;
  // Shaft column, from the mid body where nothing but the shaft is painted.
  const los = [], his = [];
  for (let y = Math.round(top + 0.45 * span); y <= Math.round(top + 0.75 * span); y++) {
    let x0 = -1, x1 = -1;
    for (let k = 0; k <= 14 && x0 < 0; k++) for (const x of [Math.round(cx) - k, Math.round(cx) + k]) {
      if (!on(x, y)) continue;
      x0 = x; while (on(x0 - 1, y)) x0--; x1 = x; while (on(x1 + 1, y)) x1++;
      break;
    }
    if (x0 >= 0) { los.push(x0); his.push(x1); }
  }
  if (los.length < 10) return 0;
  los.sort((a, b) => a - b); his.sort((a, b) => a - b);
  const L = los[los.length >> 1], R = his[his.length >> 1];
  const w = R - L;
  // Which side, if either, carries an ornament that hangs clear of the shaft in the head band?
  const band = Math.round(top + 0.55 * span);
  const side = { left: { n: 0, out: 0, y0: S, y1: -1 }, right: { n: 0, out: 0, y0: S, y1: -1 } };
  for (let y = top; y <= band; y++) {
    for (let x = 0; x < L - 3; x++) if (on(x, y)) { const o = side.left; o.n++; o.out = Math.max(o.out, cx - x); if (y < o.y0) o.y0 = y; if (y > o.y1) o.y1 = y; }
    for (let x = R + 4; x < S; x++) if (on(x, y)) { const o = side.right; o.n++; o.out = Math.max(o.out, x - cx); if (y < o.y0) o.y0 = y; if (y > o.y1) o.y1 = y; }
  }
  const pick = side.right.out >= side.left.out + 8 ? side.right : side.left.out >= side.right.out + 8 ? side.left : null;
  if (!pick || pick.n < 80) return 0;
  // It has to be a hanging blob a good shaft-width away from the axis, near the top of the art.
  if (pick.out < 1.5 * w + 6) return 0;
  if (pick.y1 - pick.y0 > 0.45 * span) return 0;
  const cut = pick.y0 - top;
  if (cut < 16 || cut > 0.22 * span) return 0;
  for (let y = 0; y < pick.y0; y++) for (let x = 0; x < S; x++) buf[(y * S + x) * 4 + 3] = 0;
  return cut;
}

/** Bake a staff/spear art upright: rotate it so its measured axis is vertical, optionally
 * mirror it so the ornament hangs away from the body, and crop to the painted bbox. The
 * resulting image is narrow enough that the layer box can sit inside the canvas - rotating
 * the long diagonal in CSS would push the element (and with it the tip) off the canvas
 * before the rotation is applied. Writes `<name>--upright[-left].png` plus its descriptors. */
async function uprightArt(file, mirror) {
  const source = baseArt(file);
  const d = art.weapon[source];
  const a = await readArt(source);
  const { data, info } = await sharp(join(DOLL_DIR, source)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const px = d.butt.x + (d.tip.x - d.butt.x) * 0.45;
  const py = d.butt.y + (d.tip.y - d.butt.y) * 0.45;
  const th = (-d.artTilt * Math.PI) / 180;
  const cos = Math.cos(th), sin = Math.sin(th);
  const S = Math.ceil(Math.abs(cos) * a.w + Math.abs(sin) * a.h) + 16;
  const cx = S / 2, cy = S / 2;
  const buf = new Uint8Array(S * S * 4);
  const ch = info.channels;
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const dx = x - cx, dy = y - cy;
      const sx = px + dx * cos + dy * sin;
      const sy = py - dx * sin + dy * cos;
      if (sx < 0 || sy < 0 || sx > a.w - 1 || sy > a.h - 1) continue;
      const x0 = Math.floor(sx), y0 = Math.floor(sy);
      const fx = sx - x0, fy = sy - y0;
      const o = (y * S + x) * 4;
      for (let c = 0; c < 4; c++) {
        const p00 = data[(y0 * a.w + x0) * ch + c], p10 = data[(y0 * a.w + x0 + 1) * ch + c];
        const p01 = data[((y0 + 1) * a.w + x0) * ch + c], p11 = data[((y0 + 1) * a.w + x0 + 1) * ch + c];
        const top = p00 + (p10 - p00) * fx, bot = p01 + (p11 - p01) * fx;
        buf[o + c] = Math.round(top + (bot - top) * fy);
      }
    }
  }
  // A head ornament becomes the staff's head; see cutAboveOrnament.
  const cut = d.kind === 'staff' || d.kind === 'spear' ? cutAboveOrnament(buf, S, cx) : 0;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    if (buf[(y * S + x) * 4 + 3] > 8) { if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
  }
  const pad = 2;
  bx0 = Math.max(0, bx0 - pad); by0 = Math.max(0, by0 - pad);
  bx1 = Math.min(S - 1, bx1 + pad); by1 = Math.min(S - 1, by1 + pad);
  const w = bx1 - bx0 + 1, h = by1 - by0 + 1;
  const cropped = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const s = ((y + by0) * S + x + bx0) * 4, o = (y * w + x) * 4;
    for (let c = 0; c < 4; c++) cropped[o + c] = buf[s + c];
  }
  // Mirror after the rotation, so the shaft stays vertical and only the ornament swaps sides.
  if (mirror) {
    for (let y = 0; y < h; y++) for (let x = 0; x < (w >> 1); x++) {
      const a0 = (y * w + x) * 4, b0 = (y * w + w - 1 - x) * 4;
      for (let c = 0; c < 4; c++) { const t = cropped[a0 + c]; cropped[a0 + c] = cropped[b0 + c]; cropped[b0 + c] = t; }
    }
  }
  // The rotation maps the baked pivot to the centre of the S-space buffer, so the pivot in the
  // cropped image is the centre minus the crop origin (mirrored with the art).
  const rawGx = cx - bx0, rawGy = cy - by0;
  const gx = mirror ? w - 1 - rawGx : rawGx;
  const gy = rawGy;
  const out = source.replace(/\.png$/, mirror ? '--upright-left.png' : '--upright.png');
  await sharp(cropped, { raw: { width: w, height: h, channels: 4 } }).png().toFile(join(DOLL_DIR, out));
  art.weapon[out] = {
    w, h, bbox: { x0: 0, y0: 0, x1: w - 1, y1: h - 1 }, bw: w, bh: h, aspect: w / h,
    kind: d.kind, len: d.len - cut, artTilt: 0, thickness: d.thickness,
    // Shortening the head moves the grip up by 0.45 of the cut, so the visible tip stays
    // 0.55 of the remaining length above the fist.
    butt: { x: gx, y: gy + 0.45 * d.len }, tip: { x: gx, y: gy + 0.45 * d.len - (d.len - cut) },
  };
  artDirty = true;
  return readArt(out);
}

/** The two boots of a displayed pair, split at the empty column between them. */
function splitBootPair(a) {
  const b = a.bbox;
  const mid = Math.round((b.x0 + b.x1) / 2);
  let split = mid, best = Infinity;
  // Prefer the emptiest column in the middle half; the pair is painted with a visible gap
  // between the two boots so this always lands on background.
  for (let x = Math.round(b.x0 + 0.3 * (b.x1 - b.x0)); x <= Math.round(b.x0 + 0.7 * (b.x1 - b.x0)); x++) {
    let n = 0;
    for (let y = b.y0; y <= b.y1; y += 2) if (a.alpha[y * a.w + x] >= ALPHA) n++;
    if (n < best) { best = n; split = x; }
  }
  return split;
}

/** Painted bbox of the art restricted to a source column range. */
function clipBbox(a, x0, x1) {
  let bx0 = Infinity, by0 = Infinity, bx1 = -1, by1 = -1;
  for (let y = a.bbox.y0; y <= a.bbox.y1; y++) {
    for (let x = Math.max(x0, a.bbox.x0); x <= Math.min(x1, a.bbox.x1); x++) {
      if (a.alpha[y * a.w + x] < ALPHA) continue;
      if (x < bx0) bx0 = x;
      if (x > bx1) bx1 = x;
      if (y < by0) by0 = y;
      if (y > by1) by1 = y;
    }
  }
  return { x0: bx0, y0: by0, x1: bx1, y1: by1 };
}

async function fitBootHalf(a, p, canvas, side, split) {
  // The pair is a product photo: each boot is painted flat with its toe pointing away from
  // the other. Worn, each boot keeps its own toe direction (the bases stand turned out) but
  // must be centred on ITS foot, so the pair is split and each half is placed separately:
  // sole on the ground line, greave top just below the knee measured from doll-anchors.
  // The pair is painted toes-inward (each boot's sole reaches toward the other), while the
  // bases stand toes-outward. Swapping the two halves puts each boot on the opposite foot,
  // which is the same as mirroring it: the toe then points out over the bare foot it covers.
  const artSide = side === 'left' ? 'right' : 'left';
  const range = artSide === 'left' ? [a.bbox.x0, split - 1] : [split, a.bbox.x1];
  const half = clipBbox(a, range[0], range[1]);
  const legW = side === 'left' ? p.legs.leftW : p.legs.rightW;
  const ground = p.feet.bottom + 1;
  // A worn greave spans the wearer's knee to the floor: the height is dictated by the leg,
  // so the art is scaled vertically to exactly that distance and the sole lands on the
  // ground line. Width is not the pair's own proportion (the painted pair is spread much
  // wider than any base's stance), but the shin it covers.
  const top = p.legs.kneeY + 2;
  const sy = (ground - top) / (half.y1 - half.y0 + 1);
  // Width: the sole has to cover the bare foot and the shaft has to cover the shin, and the
  // art's own two centres differ in the right direction, so the larger of the two demands is
  // used and the sole is pinned to the foot centre - which then puts the shaft over the shin.
  const shaft = widestRowInClipped(a, half, 0.3, 0.5);
  const sole = footBand(a, half, 0.88);
  const foot = p.feet[side === 'left' ? 'footL' : 'footR'];
  // The base feet are turned out, so a front-facing boot never lines up by construction:
  // the placement (scale, small tilt, sideways nudge) is chosen by counting the bare-foot
  // pixels it leaves visible, keeping the sole on the ground and the cuff below the knee.
  const mask = await baseMask(p);
  const pts = [];
  for (let y = Math.max(p.feet.top, p.legs.kneeY); y <= p.feet.bottom; y++) {
    for (let x = foot.left - 2; x <= foot.right + 2; x++) {
      if (mask[y * canvas.w + x]) pts.push({ x, y });
    }
  }
  const baseSx = Math.max((legW * 1.06) / Math.max(1, shaft.width), (foot.width * 1.12) / Math.max(1, sole.width));
  let best = null;
  for (const cap of [1.15, 1.6]) {
  for (let rot = -14; rot <= 14; rot += 2) {
    for (let mul = 0.9; mul <= cap + 0.0001; mul += 0.05) {
      for (let dx = -16; dx <= 16; dx += 2) {
        for (const sink of [0, 1, 2]) {
        const sx = baseSx * mul;
        const P = { x: sole.centerX, y: half.y1 + 1 };
        let cand = placeLayer({ art: a, P, Q: { x: foot.centerX + dx, y: ground }, sx, sy, rot, canvas });
        // Rotating about the sole lifts one corner; slide it back so the lowest painted row
        // sits on the ground line (a 2 px sink is allowed and hides the tips of bare toes).
        const cb = contentBox({ ...cand, box: { x0: half.x0, y0: half.y0, x1: half.x1, y1: half.y1 } }, a, canvas);
        const dy = ground - cb.y1 + sink;
        cand = { ...cand, y: round2(cand.y + (dy / canvas.h) * 100) };
        if (cand.y < 0 || cand.y + cand.h > 100.5) continue;
        const box = contentBox({ ...cand, box: { x0: half.x0, y0: half.y0, x1: half.x1, y1: half.y1 } }, a, canvas);
        if (box.y0 < p.legs.kneeY - 1) continue;
        let miss = 0;
        for (const q of pts) if (!paintedNear(a, cand, canvas, q)) miss++;
        const score = miss * 1000 + Math.max(0, mul - 1) * 400 + Math.abs(rot) * 40 + Math.abs(dx) * 6;
        if (!best || score < best.score) best = { score, cand, miss };
        }
      }
    }
  }
  if (best.miss <= 0.15 * pts.length) break;
  best = null;
  }
  const out = best.cand;
  return {
    ...out,
    clip: [Math.round((range[0] / a.w) * 10000) / 100, Math.round(((a.w - 1 - range[1]) / a.w) * 10000) / 100],
    box: { x0: half.x0, y0: half.y0, x1: half.x1, y1: half.y1 },
  };
}

/** True when the layer paints the canvas point or one of its 1px neighbours. */
function paintedNear(a, box, canvas, q) {
  for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
    if (paintedAt(box, a, canvas, { x: q.x + dx, y: q.y + dy })) return true;
  }
  return false;
}

const MASK_CACHE = new Map();

/** Which canvas pixels the painted base body covers, so a boot is measured against the foot
 * it actually has to hide rather than a rectangle around it. */
async function baseMask(p) {
  if (MASK_CACHE.has(p.base)) return MASK_CACHE.get(p.base);
  const { data, info } = await sharp(join(DOLL_DIR, p.base)).resize(p.canvas.w, p.canvas.h, { fit: 'fill' }).raw().toBuffer({ resolveWithObject: true });
  const ch = info.channels;
  const bg = [data[0], data[1], data[2]];
  const mask = new Uint8Array(info.width * info.height);
  for (let i = 0; i < mask.length; i++) {
    const o = i * ch;
    const d = Math.abs(data[o] - bg[0]) + Math.abs(data[o + 1] - bg[1]) + Math.abs(data[o + 2] - bg[2]);
    mask[i] = d > 70 ? 1 : 0;
  }
  MASK_CACHE.set(p.base, mask);
  return mask;
}

/** Union of the painted columns in the bottom `from..1` slice of a clipped half: the sole,
 * which is what has to sit on the foot (single rows at the very bottom are just a spike or
 * the tip of the toe and would pull the centre off). */
function footBand(a, box, from) {
  const h = box.y1 - box.y0 + 1;
  let x0 = a.w, x1 = -1;
  for (let y = Math.round(box.y0 + from * h); y <= box.y1; y++) {
    for (let x = box.x0; x <= box.x1; x++) {
      if (a.alpha[y * a.w + x] < ALPHA) continue;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
    }
  }
  return x1 < 0 ? { centerX: (box.x0 + box.x1) / 2, width: 0 } : { centerX: (x0 + x1) / 2, width: x1 - x0 + 1 };
}

/** Widest painted row band inside a clipped half of an art, as {centerX, width} in source px. */function widestRowInClipped(a, box, from, to) {
  const h = box.y1 - box.y0 + 1;
  let best = { centerX: (box.x0 + box.x1) / 2, width: 0 };
  for (let y = Math.round(box.y0 + from * h); y <= Math.round(box.y0 + to * h); y++) {
    let x0 = a.w, x1 = -1;
    for (let x = box.x0; x <= box.x1; x++) {
      if (a.alpha[y * a.w + x] < ALPHA) continue;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
    }
    if (x1 - x0 > best.width) best = { centerX: (x0 + x1) / 2, width: x1 - x0 + 1 };
  }
  return best;
}


function fitGloves(a, p, canvas, side) {
  const hand = side === 'left' ? p.handL : p.handR;
  const bracer = /bracer|wrap/.test(a.file);
  if (bracer) {
    // Forearm guard: the elbow end (wide) at the elbow, the wrist end just past the wrist.
    const len = Math.max(40, hand.wristY - hand.elbowY);
    const s = (len * 1.06) / bboxH(a.bbox);
    const P = { x: bboxCx(a.bbox), y: bboxCy(a.bbox) };
    const Q = { x: hand.x, y: (hand.elbowY + hand.wristY) / 2 };
    return placeLayer({ art: a, P, Q, sx: s, sy: s, rot: 0, canvas });
  }
  // Glove: the art is worn cuff-up, fingers-down, exactly like a hanging hand, so it needs
  // no turn. The palm spans the hand's width and the fingertips reach the fingertip line.
  const palm = widestRowIn(a, 0.38, 0.72);
  const s = (hand.w * 1.18) / palm.width;
  const contentH = bboxH(a.bbox) * s;
  const P = { x: bboxCx(a.bbox), y: bboxCy(a.bbox) };
  const Q = { x: hand.x, y: hand.tipY + 1 - contentH / 2 };
  return placeLayer({ art: a, P, Q, sx: s, sy: s, rot: 0, canvas });
}

const HELM_KIND = {
  // scale: 'width' matches the head width, 'height' matches the head height (tall helms that
  // also cover the neck); top: where the art's top row sits, as a fraction of head height
  // measured from the crown (negative is above the crown).
  full: { scale: 'height', mult: 1.30, top: -0.03 },
  hood: { scale: 'height', mult: 1.46, top: -0.07 },
  hat: { scale: 'width', mult: 1.65, top: -0.10 },
  cap: { scale: 'width', mult: 1.24, top: -0.05 },
  band: { scale: 'width', mult: 1.10, top: 0.20 },
  mask: { scale: 'width', mult: 1.08, top: 0.18 },
};

function fitHelm(a, p, canvas) {
  const d = art.helm[a.file] ?? { kind: 'full' };
  const head = p.head;
  const kind = HELM_KIND[d.kind] ?? HELM_KIND.full;
  const byWidthOrHeight = kind.scale === 'height'
    ? (head.height * kind.mult) / bboxH(a.bbox)
    : (head.width * kind.mult) / bboxW(a.bbox);
  // A width-matched hat/bucket helm with a square art box would otherwise be scaled up until
  // it is taller than the head itself (the parapet helm came out 1.6x the head). Cap the
  // painted height on every kind so no helm can outgrow the skull.
  const capH = kind.scale === 'height' ? kind.mult : 1.30;
  const s = Math.min(byWidthOrHeight, (head.height * capH) / bboxH(a.bbox));
  const P = { x: bboxCx(a.bbox), y: a.bbox.y0 };
  const Q = { x: head.centerX, y: head.top + kind.top * head.height };
  return placeLayer({ art: a, P, Q, sx: s, sy: s, rot: 0, canvas });
}

const WEAPON_FIT = {
  // `hang: true` means the blade points down from the gripping fist, the way a weapon is
  // carried at rest: the pivot is the hand and the length is measured hand-to-tip downward.
  // A hanging two-hander may not exceed the hand-to-ground distance.
  sword: { len: 0.46, grip: 0.10, angle: 9, hang: true },
  dagger: { len: 0.26, grip: 0.12, angle: 12, hang: true },
  axe: { len: 0.36, grip: 0.12, angle: 13, hang: true },
  mace: { len: 0.34, grip: 0.12, angle: 13, hang: true },
  staff: { len: 0.84, grip: 0.48, angle: 11 },
  spear: { len: 0.84, grip: 0.46, angle: 11 },
  bow: { len: 0.60, grip: 0.50, angle: 7 },
};

/** Painted samples of a placed layer that land on the head box, counted exactly like the
 * checker does (source grid, 4 px step), so the fitter can narrow a staff until the ornament
 * clears the face. */
function faceOverlap(layer, a, p, canvas) {
  const f = frameOf(layer, a, canvas);
  const b = a.bbox;
  const x0 = p.head.centerX - p.head.width / 2, x1 = p.head.centerX + p.head.width / 2;
  let n = 0;
  for (let y = b.y0; y <= b.y1; y += 4) {
    for (let x = b.x0; x <= b.x1; x += 4) {
      if (a.alpha[y * a.w + x] < ALPHA) continue;
      const q = toCanvas(f, { x, y });
      if (q.y >= p.head.top && q.y <= p.head.bottom && q.x >= x0 && q.x <= x1) n++;
    }
  }
  return n;
}

function fitWeapon(a, p, canvas, body) {
  const d = art.weapon[a.file];
  const head = (d && WEAPON_FIT[d.kind]) || WEAPON_FIT.sword;
  // Fall back to a vertical axis through the bbox for art the measuring pass has not seen.
  const butt = d?.butt ?? { x: bboxCx(a.bbox), y: a.bbox.y1 };
  const tip = d?.tip ?? { x: bboxCx(a.bbox), y: a.bbox.y0 };
  const artLen = d?.len ?? Math.hypot(tip.x - butt.x, tip.y - butt.y);
  const artTilt = d?.artTilt ?? 0;
  const hand = p.gripHand === 'left' ? p.handL : p.handR;
  const sign = p.gripHand === 'left' ? -1 : 1;
  // On the mage bodies a staff is held upright like a walking staff: gripped a little below
  // its middle so the ornamented head clears the crown and the butt reaches the ground beside
  // the foot. Warrior staffs keep the presentation angle they were approved with.
  const tall = !!body && MAGE_BODIES.has(body) && (d?.kind === 'staff' || d?.kind === 'spear');
  const targetLen = (tall ? 1.06 : head.len) * p.figure.h;
  const grip = tall ? 0.45 : head.grip;
  const P = { x: butt.x + (tip.x - butt.x) * grip, y: butt.y + (tip.y - butt.y) * grip };
  let rot = sign * head.angle - artTilt;
  if (head.hang) rot = 180 - sign * head.angle - artTilt;
  let sx = targetLen / artLen;
  let sy = sx;
  if (tall) {
    // The shaft is vertical, so it can be stretched along its length without getting wider:
    // the ornament is raised above the crown by scaling sy only, which leaves the horizontal
    // footprint alone. The outward lean is chosen to balance the canvas edge and the head -
    // the wide croziers need every pixel of that gap.
    const W = canvas.w;
    const headL = p.head.centerX - p.head.width / 2;
    const headR = p.head.centerX + p.head.width / 2;
    const outward = p.gripHand === 'left' ? -1 : 1;
    const room = p.gripHand === 'left' ? (2 * hand.x - headL) : (W - 2 * hand.x + headR);
    const R = Math.asin(Math.max(0.03, Math.min(0.7, room / 728))) * (180 / Math.PI);
    rot = outward * R - artTilt;
    const along = (hand.y - (p.head.top - 4)) / Math.cos(R * (Math.PI / 180));
    sy = along / (0.55 * artLen);
    sx = sy;
  }
  let out = placeLayer({ art: a, P, Q: { x: hand.x, y: hand.y }, sx, sy, rot, canvas });
  for (let i = 0; i < 60; i++) {
    const b = contentBox(out, a, canvas);
    const insideX = b.x0 >= 1 && b.x1 <= canvas.w - 1;
    const insideY = b.y0 >= 1 && b.y1 <= canvas.h - 1;
    if (insideX && insideY) break;
    if (tall) {
      if (!insideX) sx *= 0.99;
      if (!insideY) sy *= 0.995;
    } else {
      sx *= 0.93;
      sy = sx;
    }
    out = placeLayer({ art: a, P, Q: { x: hand.x, y: hand.y }, sx, sy, rot, canvas });
  }
  // A wide staff ornament that still catches the cheek is narrowed about its axis; the shaft
  // stays centred in the fist, so only the ornament shrinks.
  if (tall) {
    for (let i = 0; i < 80 && faceOverlap(out, a, p, canvas); i++) {
      sx *= 0.99;
      out = placeLayer({ art: a, P, Q: { x: hand.x, y: hand.y }, sx, sy, rot, canvas });
    }
  }
  return out;
}

const SHIELD_CLASS = [
  [/buckler/, 0.20],
  [/targe/, 0.26],
  [/tower|pavise|portcullis|bulwark/, 0.54],
  [/kite|bailey|breakwater|splinter|garrick|wagon|cinder-crown/, 0.46],
  [/round/, 0.34],
];

function fitShield(a, p, canvas) {
  const hit = SHIELD_CLASS.find(([re]) => re.test(a.file));
  const cls = hit ? hit[1] : 0.42;
  const free = p.gripHand === 'left' ? p.handR : p.handL;
  const sign = p.gripHand === 'left' ? 1 : -1;
  const big = cls > 0.3;
  const rot = big ? sign * -4 : 0;
  const y = free.y - (big ? 0.06 : 0) * p.figure.h;
  // The shield hangs on the forearm: its inner edge overlaps the body side by a hand's width,
  // the rest is outside the silhouette. Centring it on the hand buried the breastplate.
  const overlap = Math.max(0.06 * p.figure.w, bboxW(a.bbox) * 0.06);
  let out = null;
  let q = null;
  for (let i = 0; i < 90; i++) {
    const s = (cls * p.figure.h) / bboxH(a.bbox) * Math.pow(0.985, i);
    const halfW = (bboxW(a.bbox) * s) / 2;
    // Slide it out from under the chest, but never so far that it leaves the forearm.
    const shift = Math.min(halfW * 0.55, 0.34 * p.figure.w);
    q = { x: free.x + sign * Math.max(shift, overlap), y };
    out = placeContentBox({ art: a, rect: { x0: q.x - halfW, y0: q.y - (bboxH(a.bbox) * s) / 2, x1: q.x + halfW, y1: q.y + (bboxH(a.bbox) * s) / 2 }, rot, canvas });
    const b = contentBox(out, a, canvas);
    if (b.x0 >= 1 && b.x1 <= canvas.w - 1 && b.y0 >= 1 && b.y1 <= canvas.h - 1) break;
  }
  return out;
}

function fitOffhand(a, p, canvas) {
  const free = p.gripHand === 'left' ? p.handR : p.handL;
  const sign = p.gripHand === 'left' ? 1 : -1;
  const big = /orb|tome|mirror|astrolabe|codex|grimoire/.test(a.file);
  const cls = big ? 0.115 : 0.085;
  const s = (cls * p.figure.h) / bboxH(a.bbox);
  const Q = { x: free.x + sign * 0.012 * p.figure.w, y: free.y - 0.01 * p.figure.h };
  return placeContentBox({ art: a, rect: { x0: Q.x - bboxW(a.bbox) * s / 2, y0: Q.y - bboxH(a.bbox) * s / 2, x1: Q.x + bboxW(a.bbox) * s / 2, y1: Q.y + bboxH(a.bbox) * s / 2 }, rot: 0, canvas });
}

/** Legacy two-hand gauntlets: span both hands. */
function fitBothGloves(a, p, canvas) {
  const span = (p.handR.x - p.handL.x) + (p.handL.w + p.handR.w);
  const s = span / bboxW(a.bbox);
  const P = { x: bboxCx(a.bbox), y: a.bbox.y1 };
  const Q = { x: (p.handL.x + p.handR.x) / 2, y: (p.handL.y + p.handR.y) / 2 + 0.02 * p.figure.h };
  return placeLayer({ art: a, P, Q, sx: s, sy: s, rot: 0, canvas });
}

// ---------------------------------------------------------------- driver

const RULES = {
  armor: (a, p, c, key, body) => fitArmor(a, p, c, body),
  gloves: (a, p, c, key) => (key === 'gloves' ? fitBothGloves(a, p, c) : fitGloves(a, p, c, key.endsWith('-l') ? 'left' : 'right')),
  helm: (a, p, c) => fitHelm(a, p, c),
  weapon: (a, p, c, key, body) => fitWeapon(a, p, c, body),
  shield: (a, p, c) => fitShield(a, p, c),
  'offhand-mage': (a, p, c) => fitOffhand(a, p, c),
};

function ruleFor(key) {
  // Keys without an item name ('armor', 'helm', 'weapon-bow', …) are the legacy base-set
  // art: single-hand-painted pieces (a sword with the hand already on it, a two-hand
  // gauntlet) authored for one body. Generic rules misplace them, so they keep their
  // hand-tuned boxes and are reported as exempt by tools/check-doll-fit.mjs.
  if (!key.includes(':')) return null;
  const slot = key.split(':')[0];
  if (slot.startsWith('gloves')) return 'gloves';
  if (slot.startsWith('offhand-mage')) return 'offhand-mage';
  if (slot.startsWith('shield')) return 'shield';
  if (slot.startsWith('weapon')) return 'weapon';
  if (slot.startsWith('helm')) return 'helm';
  if (slot === 'armor') return 'armor';
  if (slot === 'boots') return 'boots';
  return null;
}

async function main() {
  let fitted = 0, skipped = 0;
  for (const [body, entries] of Object.entries(layers)) {
    if (onlyBody && body !== onlyBody) continue;
    const p = anchors[body];
    if (!p) continue;
    const canvas = p.canvas;
    // Sleeve layers are derived, not authored: drop the previous pass and re-emit only the
    // armours that split, so a changed painting cannot leave an orphan sleeve behind.
    for (const key of Object.keys(entries)) if (/^armor-sleeve-[lr]:/.test(key)) delete entries[key];
    for (const [key, layer] of Object.entries(entries)) {
      // Split pair layers are recomputed from their own file, so fitting twice is the same
      // as fitting once (the pair key they came from no longer exists in the table).
      if (/^boots-[lr]:/.test(key)) {
        const a = await readArt(layer.file);
        const side = key[6] === 'l' ? 'left' : 'right';
        entries[key] = { file: layer.file, ...(await fitBootHalf(a, p, canvas, side, splitBootPair(a))) };
        fitted++;
        continue;
      }
      const rule = ruleFor(key);
      if (!rule) {
        // Legacy boxes keep their authored x/y/w/h but still carry an explicit 0deg / 50%
        // pivot, so every layer in the table has the same shape.
        entries[key] = { file: layer.file, x: layer.x, y: layer.y, w: layer.w, h: layer.h, rot: layer.rot ?? 0, ox: layer.ox ?? 50, oy: layer.oy ?? 50, ...(layer.full ? { full: true } : {}), ...(layer.clip ? { clip: layer.clip } : {}) };
        skipped++;
        continue;
      }
      if (rule === 'boots' && key.includes(':')) {
        // Item boots are two independent worn pieces: emit one layer per foot and drop the
        // old pair box. `boots-l:<item>` / `boots-r:<item>` are what the runtime draws.
        const a = await readArt(layer.file);
        const split = splitBootPair(a);
        const name = key.slice(key.indexOf(':') + 1);
        for (const side of ['left', 'right']) {
          const box = await fitBootHalf(a, p, canvas, side, split);
          entries[`boots-${side[0]}:${name}`] = { file: layer.file, ...box };
          fitted++;
        }
        delete entries[key];
        continue;
      }
      const kind = art.weapon[layer.file]?.kind
        ?? art.weapon[baseArt(layer.file)]?.kind;
      // On the mage bodies staffs are baked upright (and mirrored for a left-hand grip) so the
      // layer box stays inside the canvas and the ornament hangs away from the body. Warrior
      // staffs keep their authored art and presentation angle, so any stale derived file from
      // an earlier pass is reset to its source.
      const tall = MAGE_BODIES.has(body) && (kind === 'staff' || kind === 'spear');
      // Armour is always fitted from its authored painting: the chest/sleeve files in the table
      // are this tool's own output from the previous run.
      const weaponFile = rule === 'weapon' || rule === 'armor' ? baseArt(layer.file) : layer.file;
      const a = rule === 'weapon' && tall
        ? await uprightArt(weaponFile, p.gripHand === 'left')
        : await readArt(weaponFile);
      if (rule === 'armor') {
        const name = key.slice(key.indexOf(':') + 1);
        const split = await splitArmor(a, p, canvas, body);
        if (split) {
          const chestOverride = manual[`${body}|${key}`];
          const chestBox = chestOverride?.value && !chestOverride.limit ? { ...split.chest.box, ...chestOverride.value } : split.chest.box;
          entries[key] = { file: split.chest.art.file, ...chestBox };
          for (const piece of split.pieces) {
            const skey = `armor-sleeve-${piece.side[0]}:${name}`;
            const override = manual[`${body}|${skey}`];
            entries[skey] = { file: piece.art.file, ...(override?.value && !override.limit ? { ...piece.box, ...override.value } : piece.box) };
          }
          fitted += 1 + split.pieces.length;
          continue;
        }
        // An armour with nothing to split off. Its painting can still carry a scrap hanging
        // clear of the cloth, which would float beside the body once the box is scaled down to
        // a smaller figure, so the fallback is fitted from a scrap-free copy.
        const cleanAlpha = new Uint8Array(a.alpha);
        pruneSmall(cleanAlpha, a.w, a.h, 40, 0.02);
        pruneScraps(cleanAlpha, a.w, a.h, 40, 0.02);
        const cleanName = `${baseArt(a.file).replace(/\.png$/, '')}--fit.png`;
        const cleanArt = await derivedArt(baseArt(a.file), cleanAlpha, cleanName);
        a.file = cleanArt.file;
        a.alpha = cleanArt.alpha;
        a.bbox = cleanArt.bbox;
        a.w = cleanArt.w;
        a.h = cleanArt.h;
      }
      let box = RULES[rule](a, p, canvas, key.split(':')[0], body);
      const override = manual[`${body}|${key}`];
      if (override?.value && !override.limit) box = { ...box, ...override.value };
      entries[key] = { file: a.file, ...box };
      // On the mage bodies the staff is thick enough to hide the fist, so the gripping glove
      // is raised above the weapon and the hand visibly wraps the shaft.
      if (rule === 'gloves' && MAGE_BODIES.has(body) && key.startsWith(`gloves-${p.gripHand[0]}`)) {
        entries[key].z = 7;
      }
      fitted++;
    }
  }
  if (flag('--dry')) {
    console.log(JSON.stringify(layers, null, 1).slice(0, 1200));
    console.log(`dry run: ${fitted} layers fitted, ${skipped} skipped`);
    return;
  }
  writeFileSync('src/doll-layers.json', JSON.stringify(layers, null, 1) + '\n');
  if (artDirty) writeFileSync('src/doll-fit-art.json', JSON.stringify(art, null, 1) + '\n');
  console.log(`fitted ${fitted} layers on ${Object.keys(layers).length} bodies (${skipped} non-equipment layers untouched)`);
}

main().catch((e) => { console.error(e); process.exitCode = 1; });
