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
const baseArt = (f) => f.replace(/--(upright(-left)?|flip|torso)\.png$/, '.png');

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

function fitArmor(a, p, canvas, body) {
  // The cuirass is painted with its sleeves spread wider than the base's arms, so matching
  // the art's widest row (the sleeve cuffs) to the shoulder line shrinks the breastplate to
  // a collar. Instead the art is matched by height: the collar row sits at the neck base and
  // the skirt hem at the hips, which keeps the breastplate over the chest and belt and lets
  // the painted sleeves lie on the upper arms.
  // Mage collars are tall; a collar whose top row lands on the chin counts as covering the
  // face, so on those bodies the cuirass is dropped a few pixels further below the neck base.
  const top = p.head.bottom + (MAGE_BODIES.has(body) ? 8 : 3);
  const s = ((p.torso.hipY + 0.04 * p.figure.h) - top) / bboxH(a.bbox);
  const P = { x: bboxCx(a.bbox), y: a.bbox.y0 };
  const Q = { x: p.torso.centerX, y: top };
  return placeLayer({ art: a, P, Q, sx: s, sy: s, rot: 0, canvas });
}

/** Drop every painted island whose rows do not overlap the garment body's rows. The armour art
 * is a painted display dummy: the collar can be severed above the garment and the dummy's
 * trouser legs survive below the hem after the band trim, while the art's own bbox still spans
 * them - which squashed the breastplate into a belt when the layer was fitted collar to hip.
 * Mutates `alpha` and returns how many pixels went. */
function dropOffBody(alpha, a, b) {
  const seen = new Uint8Array(alpha.length);
  const parts = [];
  for (let y = b.y0; y <= b.y1; y++) {
    for (let x = b.x0; x <= b.x1; x++) {
      const q0 = y * a.w + x;
      if (seen[q0] || alpha[q0] < ALPHA) continue;
      const st = [q0];
      const cells = [];
      seen[q0] = 1;
      let y0 = y, y1 = y;
      while (st.length) {
        const q = st.pop();
        cells.push(q);
        const qx = q % a.w, qy = (q / a.w) | 0;
        if (qy < y0) y0 = qy;
        if (qy > y1) y1 = qy;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const nx = qx + dx, ny = qy + dy;
            if (nx < b.x0 || ny < b.y0 || nx > b.x1 || ny > b.y1) continue;
            const nq = ny * a.w + nx;
            if (seen[nq] || alpha[nq] < ALPHA) continue;
            seen[nq] = 1;
            st.push(nq);
          }
        }
      }
      parts.push({ cells, y0, y1 });
    }
  }
  if (parts.length < 2) return 0;
  const main = parts.reduce((m, q) => (q.cells.length > m.cells.length ? q : m), parts[0]);
  let gone = 0;
  for (const q of parts) {
    if (q === main) continue;
    if (q.y1 >= main.y0 && q.y0 <= main.y1) continue;
    for (const c of q.cells) { alpha[c] = 0; gone++; }
  }
  return gone;
}

/** The armor art is a display dummy with the sleeves held out, so on every body (the mage
 * figures stand with their arms out and the warriors stand with their arms down) the painted
 * sleeves hang beside the figure instead of on it. Rather than scale the breastplate down to
 * the sleeve cuffs, the painted arms are erased: in the band between the shoulder line and the
 * hip - exactly where the dummy's sleeves hang - only the run of paint around the torso's
 * centre line (and pieces chained to it across a hairline gap) is kept, and the torso column
 * outside the shoulder width is feathered away. Pauldrons sit above the shoulder line and the
 * skirt below the hip, so both survive untouched. The per-row run test also catches the thin
 * sleeve slivers left by a straight column cut, and a final pass drops any fragment too small
 * to be part of the garment (the severed arcs that used to float beside the hips).
 * Returns null when there is nothing to cut. */
function trimArmorSides(a, p, body) {
  const b = a.bbox;
  const top = p.head.bottom + (MAGE_BODIES.has(body) ? 8 : 3);
  const s = ((p.torso.hipY + 0.04 * p.figure.h) - top) / bboxH(b);
  const P = { x: bboxCx(b), y: b.y0 };
  const toCanvasX = (x) => p.torso.centerX + (x - P.x) * s;
  const toCanvasY = (y) => top + (y - P.y) * s;
  const half = 0.55 * p.torso.shoulderWidth;
  const feather = 2.5;
  const gapMax = 5;
  const cx = bboxCx(b);
  const alpha = new Uint8Array(a.alpha);
  let removed = 0;
  for (let y = b.y0; y <= b.y1; y++) {
    const cy = toCanvasY(y);
    if (cy < p.torso.shoulderY - 6 || cy > p.torso.hipY) continue;
    const runs = [];
    let start = -1;
    for (let x = b.x0; x <= b.x1; x++) {
      const on = alpha[y * a.w + x] >= ALPHA;
      if (on && start < 0) start = x;
      if (!on && start >= 0) { runs.push([start, x - 1]); start = -1; }
    }
    if (start >= 0) runs.push([start, b.x1]);
    if (!runs.length) continue;
    // The torso is the run under the centre line; anything within a few pixels of it is still
    // body (trim, buckle), while the sleeve pieces sit beyond a visible gap.
    const keep = new Set(runs.filter((r) => r[0] - gapMax <= cx && cx <= r[1] + gapMax));
    if (!keep.size) {
      for (let x = b.x0; x <= b.x1; x++) {
        const q = y * a.w + x;
        if (alpha[q]) { alpha[q] = 0; removed++; }
      }
      continue;
    }
    const gap = (r, q) => Math.max(0, q[0] - r[1] - 1, r[0] - q[1] - 1);
    for (let grew = true; grew;) {
      grew = false;
      for (const r of runs) {
        if (keep.has(r)) continue;
        for (const k of keep) if (gap(r, k) <= gapMax) { keep.add(r); grew = true; break; }
      }
    }
    for (const r of runs) {
      for (let x = r[0]; x <= r[1]; x++) {
        const q = y * a.w + x;
        if (!alpha[q]) continue;
        if (!keep.has(r)) { alpha[q] = 0; removed++; continue; }
        const d = Math.abs(toCanvasX(x) - p.torso.centerX);
        if (d <= half) continue;
        const f = Math.max(0, 1 - (d - half) / feather);
        if (f <= 0) { alpha[q] = 0; removed++; } else alpha[q] = Math.round(alpha[q] * f);
      }
    }
  }
  // A row cut can leave pieces that no longer belong to the garment: the arc of the collar
  // above it and, below the hem, the display dummy's own trouser legs, which were painted into
  // the art and only survive outside the trimmed band. Anything that sits entirely above or
  // entirely below the garment body goes, plus leaf-sized debris; a belt or a pauldron painted
  // as its own island still overlaps the body vertically and is kept.
  let total = 0;
  for (let i = 0; i < alpha.length; i++) if (alpha[i] >= ALPHA) total++;
  if (!removed) {
    const far = dropOffBody(alpha, a, b);
    return far ? { alpha, removed: far } : null;
  }
  dropOffBody(alpha, a, b);
  const floor = Math.max(12, 0.01 * total);
  const seen = new Uint8Array(alpha.length);
  for (let y = b.y0; y <= b.y1; y++) {
    for (let x = b.x0; x <= b.x1; x++) {
      const q0 = y * a.w + x;
      if (seen[q0] || alpha[q0] < ALPHA) continue;
      const st = [q0];
      const cells = [];
      seen[q0] = 1;
      while (st.length) {
        const q = st.pop();
        cells.push(q);
        const qx = q % a.w, qy = (q / a.w) | 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const nx = qx + dx, ny = qy + dy;
            if (nx < b.x0 || ny < b.y0 || nx > b.x1 || ny > b.y1) continue;
            const nq = ny * a.w + nx;
            if (seen[nq] || alpha[nq] < ALPHA) continue;
            seen[nq] = 1;
            st.push(nq);
          }
        }
      }
      if (cells.length < floor) {
        for (const q of cells) { alpha[q] = 0; removed++; }
      }
    }
  }
  return removed ? { alpha, removed } : null;
}

/** Write the sleeve-trimmed armor next to its source as `<name>--torso.png` and return the
 * trimmed art, so the runtime draws exactly what was fitted. Regenerated on every run. */
async function sleevelessArt(file, p, body) {
  const source = baseArt(file);
  const a = await readArt(source);
  const cut = trimArmorSides(a, p, body);
  if (!cut) return a;
  const derived = source.replace(/\.png$/, '--torso.png');
  const { data, info } = await sharp(join(DOLL_DIR, source)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let p = 0, i = 3; p < cut.alpha.length; p++, i += 4) data[i] = cut.alpha[p];
  await sharp(data, { raw: { width: info.width, height: info.height, channels: info.channels } }).png().toFile(join(DOLL_DIR, derived));
  const trimmed = await readArt(derived);
  if (trimmed.bbox.x1 < 0) {
    // The art was nothing but sleeves: drawing an empty layer hides the item completely.
    // Keep the source art and let the checker record the item for a person instead.
    console.warn(`sleeveless: ${source} lost all its paint; keeping the source art`);
    return a;
  }
  return trimmed;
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
  const halfBox = { x0: half.x0, y0: half.y0, x1: half.x1, y1: half.y1 };
  /** Place at the given scale/tilt/nudge, then slide down so the sole sits on the ground. */
  const place = (sx, syv, rot, dx, sink) => {
    let cand = placeLayer({ art: a, P: { x: sole.centerX, y: half.y1 + 1 }, Q: { x: foot.centerX + dx, y: ground }, sx, sy: syv, rot, canvas });
    // Rotating about the sole lifts one corner; slide it back so the lowest painted row sits on
    // the ground line (a 2 px sink is allowed and hides the tips of bare toes).
    const cb = contentBox({ ...cand, box: halfBox }, a, canvas);
    const dy = ground - cb.y1 + sink;
    cand = { ...cand, y: round2(cand.y + (dy / canvas.h) * 100) };
    return { cand, box: contentBox({ ...cand, box: halfBox }, a, canvas) };
  };
  let best = null;
  for (const cap of [1.15, 1.6]) {
  for (let rot = -14; rot <= 14; rot += 2) {
    for (let mul = 0.9; mul <= cap + 0.0001; mul += 0.05) {
      // A turned-out foot under a front-facing boot has to be tilted, and the tilt lifts the
      // cuff over the knee; a slightly shorter boot is the honest fix, so the height is part of
      // the search instead of being fixed by the knee-to-floor distance alone.
      for (const syMul of [1, 0.99, 0.98, 0.97, 0.96]) {
      for (let dx = -16; dx <= 16; dx += 2) {
        for (const sink of [0, 1, 2]) {
        const sx = baseSx * mul;
        const { cand, box } = place(sx, sy * syMul, rot, dx, sink);
        if (cand.y < 0 || cand.y + cand.h > 100.5) continue;
        // A cuff that still climbs over the knee is priced, not rejected: the check below fails
        // it if the search leaves no option at all.
        const above = Math.max(0, p.legs.kneeY - box.y0);
        let miss = 0;
        for (const q of pts) if (!paintedNear(a, cand, canvas, q)) miss++;
        const score = miss * 1000 + above * 20000 + Math.max(0, mul - 1) * 400
          + (1 - syMul) * 3000 + Math.abs(rot) * 40 + Math.abs(dx) * 6;
        if (!best || score < best.score) best = { score, cand, miss };
        }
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
  const s = kind.scale === 'height'
    ? (head.height * kind.mult) / bboxH(a.bbox)
    : (head.width * kind.mult) / bboxW(a.bbox);
  const P = { x: bboxCx(a.bbox), y: a.bbox.y0 };
  const Q = { x: head.centerX, y: head.top + kind.top * head.height };
  return placeLayer({ art: a, P, Q, sx: s, sy: s, rot: 0, canvas });
}

/** `down` = degrees below the horizontal for melee carried at rest, tip into the lower-left
 * corner (the RoM II idle). Weapons without `down` keep their upright presentation. */
const WEAPON_FIT = {
  sword: { len: 0.50, grip: 0.12, down: 58 },
  dagger: { len: 0.34, grip: 0.12, down: 55 },
  axe: { len: 0.42, grip: 0.14, down: 52 },
  mace: { len: 0.42, grip: 0.14, down: 52 },
  spear: { len: 0.54, grip: 0.18, down: 60 },
  staff: { len: 0.84, grip: 0.48, angle: 11 },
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
  // Melee hangs from the fist, tip down into the lower-left corner: the axis is turned past
  // straight down by `down` degrees towards the left edge, which also flips the blade so the
  // pommel ends up above the hand and the fist stays on the grip. A bow keeps its approved
  // upright presentation and a mage's staff stays a walking staff.
  const resting = head.down !== undefined;
  // On the mage bodies a staff is held upright like a walking staff: gripped a little below
  // its middle so the ornamented head clears the crown and the butt reaches the ground beside
  // the foot. Warrior staffs keep the presentation angle they were approved with.
  const tall = !resting && !!body && MAGE_BODIES.has(body) && (d?.kind === 'staff' || d?.kind === 'spear');
  const grip = tall ? 0.45 : head.grip;
  const P = { x: butt.x + (tip.x - butt.x) * grip, y: butt.y + (tip.y - butt.y) * grip };
  let rot;
  let targetLen;
  if (resting) {
    // 270 deg clockwise from up is straight left; back off by `down` to aim at the corner.
    rot = 270 - head.down - artTilt;
    const th = (head.down * Math.PI) / 180;
    // Longest blade that still stops inside the frame, so the clamp below never has to
    // shorten a resting weapon to make it fit.
    const room = Math.min(hand.x / Math.cos(th), (canvas.h - 6 - hand.y) / Math.sin(th));
    targetLen = Math.min(head.len * p.figure.h, room);
  } else {
    rot = sign * head.angle - artTilt;
    targetLen = (tall ? 1.06 : head.len) * p.figure.h;
  }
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
  const Q = { x: hand.x, y: hand.y };
  let out = placeLayer({ art: a, P, Q, sx, sy, rot, canvas });
  for (let i = 0; i < 60; i++) {
    const b = contentBox(out, a, canvas);
    const insideX = b.x0 >= 1 && b.x1 <= canvas.w - 1;
    const insideY = b.y0 >= 1 && b.y1 <= canvas.h - 1;
    if (insideX && insideY) break;
    if (resting) {
      // A resting blade that overhangs an edge is trimmed a hair at a time: sliding the whole
      // weapon would pull the grip out of the fist, which is exactly what must not happen.
      sx *= 0.99;
      sy = sx;
    } else if (tall) {
      if (!insideX) sx *= 0.99;
      if (!insideY) sy *= 0.995;
    } else {
      sx *= 0.93;
      sy = sx;
    }
    out = placeLayer({ art: a, P, Q, sx, sy, rot, canvas });
  }
  // A wide staff ornament that still catches the cheek is narrowed about its axis; the shaft
  // stays centred in the fist, so only the ornament shrinks.
  if (tall) {
    for (let i = 0; i < 80 && faceOverlap(out, a, p, canvas); i++) {
      sx *= 0.99;
      out = placeLayer({ art: a, P, Q, sx, sy, rot, canvas });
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
  const w = bboxW(a.bbox), h = bboxH(a.bbox);
  // A shield is carried at the side: its inner edge starts at the chest centre line, so the
  // breastplate stays visible instead of being hidden behind a board laid across the body.
  // The width left between that line and the frame caps the scale, and the middle of the
  // shield is never pushed further from the fist than an arm's reach, so it still reads as
  // held rather than floating beside the doll.
  const chest = p.torso.centerX + sign * 0.05 * p.torso.shoulderWidth;
  const limit = sign > 0 ? canvas.w - 2 : 2;
  const room = Math.abs(limit - chest) / 1.05; // the 4 degree tilt widens the box
  const s = Math.min((cls * p.figure.h) / h, room / w);
  const centre = chest + (sign * w * s) / 2;
  const y0 = free.y - (big ? 0.09 : 0) * p.figure.h - (h * s) / 2;
  // Keep the middle of the shield within an arm's reach of the fist (measured radially, the
  // lift included), so no shield drifts away from the hand that is supposed to hold it.
  const reach = 0.42 * p.figure.w;
  const dy = y0 + (h * s) / 2 - free.y;
  const dx = Math.sqrt(Math.max(0, reach * reach - dy * dy));
  const cx = sign > 0 ? Math.min(centre, free.x + dx) : Math.max(centre, free.x - dx);
  return placeContentBox({ art: a, rect: { x0: cx - (w * s) / 2, y0, x1: cx + (w * s) / 2, y1: y0 + h * s }, rot: big ? sign * -4 : 0, canvas });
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
      const weaponFile = rule === 'weapon' ? baseArt(layer.file) : layer.file;
      const a0 = rule === 'weapon' && tall
        ? await uprightArt(weaponFile, p.gripHand === 'left')
        : await readArt(weaponFile);
      const a = rule === 'armor' ? await sleevelessArt(layer.file, p, body) : a0;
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
