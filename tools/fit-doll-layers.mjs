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
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { readArt, readJson, placeLayer, placeContentBox, contentBox, bboxW, bboxH, bboxCx, bboxCy, coverage, ALPHA } from './doll-geom.mjs';

const args = process.argv.slice(2);
const flag = (n) => args.includes(n);
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };

const anchors = readJson('src/doll-anchors.json').bodies;
const art = readJson('src/doll-fit-art.json');
const layers = readJson('src/doll-layers.json');
const manual = existsSync('doll-fit-manual.json') ? readJson('doll-fit-manual.json') : {};
const onlyBody = opt('--body');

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

/** Painted span of one row. */
function rowSpan(a, y) {
  let x0 = -1, x1 = -1;
  for (let x = a.bbox.x0; x <= a.bbox.x1; x++) {
    if (a.alpha[y * a.w + x] < ALPHA) continue;
    if (x0 < 0) x0 = x;
    x1 = x;
  }
  return x0 < 0 ? null : { x0, x1 };
}

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// ---------------------------------------------------------------- slot rules

function fitArmor(a, p, canvas) {
  // The cuirass is painted with its sleeves spread wider than the base's arms, so matching
  // the art's widest row (the sleeve cuffs) to the shoulder line shrinks the breastplate to
  // a collar. Instead the art is matched by height: the collar row sits at the neck base and
  // the skirt hem at the hips, which keeps the breastplate over the chest and belt and lets
  // the painted sleeves lie on the upper arms.
  const top = p.head.bottom + 3;
  const s = ((p.torso.hipY + 0.04 * p.figure.h) - top) / bboxH(a.bbox);
  const P = { x: bboxCx(a.bbox), y: a.bbox.y0 };
  const Q = { x: p.torso.centerX, y: top };
  return placeLayer({ art: a, P, Q, sx: s, sy: s, rot: 0, canvas });
}

function fitBoots(a, p, canvas) {
  // Item boots are painted as a displayed pair, not as worn legs: their two shafts are
  // spread across the pair's full width, but their soles nearly touch. So the pair's width
  // is scaled to cover both feet, and the pair is tilted by the small angle between the
  // two feet - one base foot is turned out and stands a little higher - so each sole meets
  // its own foot instead of one boot floating and the other sinking.
  const { footL: L, footR: R } = p.feet;
  const footW = Math.max(L.width, R.width);
  const pairW = R.centerX - L.centerX + footW * 1.26;
  const s = pairW / bboxW(a.bbox);
  // A pair of front-facing boots cannot follow a turned-out bare foot exactly; the pair is
  // worn upright (no tilt, so the greaves stay vertical) and just wide/long enough that both
  // feet sit inside a boot.
  const rot = 0;
  const P = { x: bboxCx(a.bbox), y: a.bbox.y1 + 1 };
  const Q = { x: (L.centerX + R.centerX) / 2, y: p.feet.bottom + 2 };
  return placeLayer({ art: a, P, Q, sx: s, sy: s, rot, canvas });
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

const WEAPON_FIT = {
  sword: { len: 0.62, grip: 0.10, angle: 24 },
  dagger: { len: 0.30, grip: 0.12, angle: 26 },
  axe: { len: 0.44, grip: 0.14, angle: 28 },
  mace: { len: 0.44, grip: 0.14, angle: 28 },
  staff: { len: 0.84, grip: 0.48, angle: 11 },
  spear: { len: 0.84, grip: 0.46, angle: 11 },
  bow: { len: 0.60, grip: 0.50, angle: 7 },
};

function fitWeapon(a, p, canvas) {
  const d = art.weapon[a.file];
  const head = (d && WEAPON_FIT[d.kind]) || WEAPON_FIT.sword;
  // Fall back to a vertical axis through the bbox for art the measuring pass has not seen.
  const butt = d?.butt ?? { x: bboxCx(a.bbox), y: a.bbox.y1 };
  const tip = d?.tip ?? { x: bboxCx(a.bbox), y: a.bbox.y0 };
  const artLen = d?.len ?? Math.hypot(tip.x - butt.x, tip.y - butt.y);
  const artTilt = d?.artTilt ?? 0;
  const targetLen = head.len * p.figure.h;
  const hand = p.gripHand === 'left' ? p.handL : p.handR;
  const sign = p.gripHand === 'left' ? -1 : 1;
  const P = { x: butt.x + (tip.x - butt.x) * head.grip, y: butt.y + (tip.y - butt.y) * head.grip };
  const rot = sign * head.angle - artTilt;
  // Keep the grip on the hand and shrink the weapon until no painted pixel leaves the
  // canvas: a weapon that overflows is worse than one drawn at 80% length.
  let s = targetLen / artLen;
  let out = placeLayer({ art: a, P, Q: { x: hand.x, y: hand.y }, sx: s, sy: s, rot, canvas });
  for (let i = 0; i < 24; i++) {
    const b = contentBox(out, a, canvas);
    if (b.x0 >= 1 && b.y0 >= 1 && b.x1 <= canvas.w - 1 && b.y1 <= canvas.h - 1) break;
    s *= 0.93;
    out = placeLayer({ art: a, P, Q: { x: hand.x, y: hand.y }, sx: s, sy: s, rot, canvas });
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
  const cls = (SHIELD_CLASS.find(([re]) => re.test(a.file)) ?? [, 0.42])[1];
  const free = p.gripHand === 'left' ? p.handR : p.handL;
  const sign = p.gripHand === 'left' ? 1 : -1;
  const s = (cls * p.figure.h) / bboxH(a.bbox);
  const big = cls > 0.3;
  const Q = {
    x: free.x + sign * (big ? 0.025 : 0.01) * p.figure.w,
    y: free.y - (big ? 0.09 : 0.0) * p.figure.h,
  };
  return placeContentBox({ art: a, rect: { x0: Q.x - bboxW(a.bbox) * s / 2, y0: Q.y - bboxH(a.bbox) * s / 2, x1: Q.x + bboxW(a.bbox) * s / 2, y1: Q.y + bboxH(a.bbox) * s / 2 }, rot: big ? sign * -4 : 0, canvas });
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
  armor: (a, p, c) => fitArmor(a, p, c),
  boots: (a, p, c) => fitBoots(a, p, c),
  gloves: (a, p, c, key) => (key === 'gloves' ? fitBothGloves(a, p, c) : fitGloves(a, p, c, key.endsWith('-l') ? 'left' : 'right')),
  helm: (a, p, c) => fitHelm(a, p, c),
  weapon: (a, p, c) => fitWeapon(a, p, c),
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
      const rule = ruleFor(key);
      if (!rule) {
        // Legacy boxes keep their authored x/y/w/h but still carry an explicit 0deg / 50%
        // pivot, so every layer in the table has the same shape.
        entries[key] = { file: layer.file, x: layer.x, y: layer.y, w: layer.w, h: layer.h, rot: layer.rot ?? 0, ox: layer.ox ?? 50, oy: layer.oy ?? 50, ...(layer.full ? { full: true } : {}) };
        skipped++;
        continue;
      }
      const a = await readArt(layer.file);
      let box = RULES[rule](a, p, canvas, key.split(':')[0]);
      const override = manual[`${body}|${key}`];
      if (override?.value && !override.limit) box = { ...box, ...override.value };
      entries[key] = { file: layer.file, ...box };
      fitted++;
    }
  }
  if (flag('--dry')) {
    console.log(JSON.stringify(layers, null, 1).slice(0, 1200));
    console.log(`dry run: ${fitted} layers fitted, ${skipped} skipped`);
    return;
  }
  writeFileSync('src/doll-layers.json', JSON.stringify(layers, null, 1) + '\n');
  console.log(`fitted ${fitted} layers on ${Object.keys(layers).length} bodies (${skipped} non-equipment layers untouched)`);
}

main().catch((e) => { console.error(e); process.exitCode = 1; });
