#!/usr/bin/env node
/**
 * Measure anatomical anchors for every painted doll base.
 *
 *   node tools/measure-doll-anchors.mjs [--debug dir]
 *
 * The bases are flat-background JPEGs of one standing figure, so the silhouette is simply
 * whatever differs from the sampled corner colour. Every anchor below is derived from the
 * silhouette alone (no colour/skin detection, which the four painted bodies light too
 * differently): row extents give the head, neck, shoulders, torso line and feet, and the
 * separate runs beside the torso give the arms, palms and fingertips.
 *
 * Output: src/doll-anchors.json, all values in base-image pixels.
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

/** The four painted base bodies. archer-* reuse warrior-*, necromancer-* reuse mage-*. */
const BODIES = [
  { id: 'warrior-m', file: 'warrior-m-base.jpg', grip: 'left' },
  { id: 'warrior-f', file: 'warrior-f-base.jpg', grip: 'left' },
  { id: 'mage-m', file: 'mage-m-base.jpg', grip: 'left' },
  { id: 'mage-f', file: 'mage-f-base.jpg', grip: 'right' },
];
const DIR = 'public/townart/doll';
const BG_TOL = 30; // RGB distance that still counts as background
const MIN_RUN = 4; // ignore specks narrower than this

const r1 = (v) => Math.round(v * 10) / 10;

function argValue(argv, flag) {
  const i = argv.indexOf(flag);
  return i >= 0 ? argv[i + 1] : null;
}

async function decode(file) {
  const { data, info } = await sharp(join(DIR, file)).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, w: info.width, h: info.height };
}

/** Per-row runs of body pixels: [[x0,x1], ...]. */
function rowRuns({ data, w, h }) {
  const bg = [data[0], data[1], data[2]];
  const runs = Array.from({ length: h }, () => []);
  for (let y = 0; y < h; y++) {
    let start = -1;
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 3;
      const dr = data[i] - bg[0], dg = data[i + 1] - bg[1], db = data[i + 2] - bg[2];
      const on = dr * dr + dg * dg + db * db > BG_TOL * BG_TOL;
      if (on && start < 0) start = x;
      if (!on && start >= 0) { if (x - start >= MIN_RUN) runs[y].push([start, x - 1]); start = -1; }
    }
    if (start >= 0 && w - start >= MIN_RUN) runs[y].push([start, w - 1]);
  }
  return runs;
}

const median = (a) => {
  const s = [...a].sort((x, y) => x - y);
  return s.length ? s[(s.length - 1) >> 1] : 0;
};

function measure(img) {
  const { w, h } = img;
  const runs = rowRuns(img);

  let top = h, bottom = -1, left = w, right = -1;
  const minX = new Int32Array(h).fill(w);
  const maxX = new Int32Array(h).fill(-1);
  for (let y = 0; y < h; y++) {
    const r = runs[y];
    if (!r.length) continue;
    minX[y] = r[0][0];
    maxX[y] = r[r.length - 1][1];
    if (y < top) top = y;
    if (y > bottom) bottom = y;
    if (minX[y] < left) left = minX[y];
    if (maxX[y] > right) right = maxX[y];
  }
  const figW = right - left + 1;
  const figH = bottom - top + 1;
  const extent = (y) => (maxX[y] < 0 ? 0 : maxX[y] - minX[y] + 1);

  // Head: the widest row of the top tenth is the skull/hair; the chin sits ~1.12 head
  // widths below the crown, which holds up even when long hair hides the neck.
  let skullW = 0, skullY = top;
  for (let y = top; y <= Math.min(bottom, top + Math.round(0.10 * figH)); y++) {
    if (extent(y) > skullW) { skullW = extent(y); skullY = y; }
  }
  const headW = Math.max(48, skullW);
  const headTop = top;
  const headBottom = Math.min(bottom, headTop + Math.round(1.12 * headW) - 1);
  const eyeY = Math.round(headTop + 0.5 * (headBottom - headTop));
  const headCx = (minX[eyeY] + maxX[eyeY]) / 2;

  // Neck: narrowest row in the band under the skull.
  let neckY = skullY, neckW = Infinity;
  for (let y = skullY; y <= Math.min(bottom, top + Math.round(0.30 * figH)); y++) {
    const e = extent(y);
    if (e > 0.35 * headW && e < neckW) { neckW = e; neckY = y; }
  }

  // Shoulders: first row below the chin reaching 1.55 head widths.
  let shoulderY = headBottom;
  for (let y = headBottom; y <= bottom; y++) {
    if (extent(y) > 1.55 * headW) { shoulderY = y; break; }
  }
  let shoulderW = 0;
  for (let y = shoulderY; y <= Math.min(bottom, shoulderY + Math.round(0.06 * figH)); y++) shoulderW = Math.max(shoulderW, extent(y));

  const hipY = Math.round(top + 0.68 * figH);
  const waistY = Math.round(top + 0.55 * figH);
  let cxSum = 0, cxN = 0;
  for (let y = neckY; y <= hipY; y++) if (maxX[y] >= 0) { cxSum += (minX[y] + maxX[y]) / 2; cxN++; }
  const torsoCx = cxN ? cxSum / cxN : w / 2;

  // Arms/hands, silhouette only. Going down the hanging arm the outer edge first travels
  // outwards to the knuckles, then retreats as the hand tapers and the leg takes over;
  // the fingertips are the first row after that outermost point where the edge has
  // retreated. Below the waist the edge of the leg moves outwards again, but only after
  // the hand has gone, so a retreat of 10 px is an unambiguous fingertip signal.
  const handH = Math.round(0.44 * headW);
  // A standing hand seen from the front is about 0.42 head widths across; the silhouette
  // alone under-reports it whenever the hand is partly behind the hip or a sleeve, and the
  // four bases disagree badly, so the width is taken from the head and only the centre is
  // measured (from the arm's outer edge over the hand band).
  const handW = Math.round(0.42 * headW);
  const bandLo = Math.round(top + 0.50 * figH);
  const bandHi = Math.round(top + 0.70 * figH);
  // The hip's outer edges: the hand hangs beside them and reaches past them, so walking
  // up from the hips finds the fingertips at the first row that extends beyond them.
  let hipL = w, hipR = -1;
  for (let y = Math.round(top + 0.60 * figH); y <= Math.round(top + 0.72 * figH); y++) {
    if (minX[y] < hipL) hipL = minX[y];
    if (maxX[y] > hipR) hipR = maxX[y];
  }
  const edgeAt = (side, y) => (side < 0 ? minX[y] : maxX[y]);
  const pastHip = (side, y) => (side < 0 ? minX[y] < hipL - 6 : maxX[y] > hipR + 6);
  function hand(side) {
    let tipY = -1;
    for (let y = bandHi; y >= bandLo; y--) {
      if (pastHip(side, y)) { tipY = y; break; }
    }
    if (tipY < 0) tipY = Math.round(top + 0.60 * figH);
    const wristY = tipY - handH + 1;
    const edges = [];
    for (let y = Math.max(bandLo, wristY); y <= tipY; y++) {
      if (minX[y] >= 0) edges.push(edgeAt(side, y));
    }
    const outer = median(edges);
    const cx = side < 0 ? outer + handW / 2 : outer - handW / 2;
    const elbowY = Math.round(tipY - 0.40 * (tipY - shoulderY));
    return {
      x: r1(cx), y: r1((wristY + tipY) / 2),
      w: handW, h: handH,
      left: Math.round(cx - handW / 2), right: Math.round(cx + handW / 2),
      wristY, tipY: tipY + 1, elbowY,
    };
  }
  const handL = hand(-1);
  const handR = hand(1);
  // Both hands hang at the same height on every base. When one side touches the hip and the
  // silhouette cannot separate it (the fingertip search then walks down onto the thigh), the
  // good hand is mirrored about the body's centre instead of keeping a hand at knee height.
  {
    const tol = Math.round(0.04 * figH);
    const mirror = (h, axis) => ({
      ...h,
      x: r1(2 * axis - h.x),
      left: Math.round(2 * axis - h.right),
      right: Math.round(2 * axis - h.left),
    });
    const axis = (handL.x + handR.x) / 2;
    if (Math.abs(handL.tipY - handR.tipY) > tol) {
      if (handR.tipY > handL.tipY) Object.assign(handR, mirror(handL, axis));
      else Object.assign(handL, mirror(handR, axis));
    }
  }

  // Feet: the lowest band of the silhouette is bare feet (every base is barefoot); its
  // union of runs gives the ground line and the outer span, and splitting the band at the
  // body centre gives each foot's own centre, width and lowest row. The bases stand with
  // one foot turned out, so those per-foot values - not just the union - drive the boots.
  const footH = Math.max(24, Math.round(0.11 * figH));
  const feetBottom = bottom;
  const feetTop = bottom - footH + 1;
  let fLeft = w, fRight = -1;
  const foot = { lx0: w, lx1: -1, lb: -1, rx0: w, rx1: -1, rb: -1 };
  for (let y = feetTop; y <= bottom; y++) {
    if (minX[y] < fLeft) fLeft = minX[y];
    if (maxX[y] > fRight) fRight = maxX[y];
    for (const [x0, x1] of runs[y]) {
      if ((x0 + x1) / 2 < torsoCx) {
        if (x0 < foot.lx0) foot.lx0 = x0;
        if (x1 > foot.lx1) foot.lx1 = x1;
        if (y > foot.lb) foot.lb = y;
      } else {
        if (x0 < foot.rx0) foot.rx0 = x0;
        if (x1 > foot.rx1) foot.rx1 = x1;
        if (y > foot.rb) foot.rb = y;
      }
    }
  }
  const footSplit = [];
  for (let y = feetTop; y <= bottom; y++) footSplit.push(runs[y]);

  // Legs. The silhouette has no landmark for the knee joint (the trouser fold varies per
  // body), so the joint is placed by the standard standing proportion - 28.5% of stature
  // above the floor - and stored here, where the boots are fitted against it instead of
  // guessing from the foot band.
  const ground = feetBottom + 1;
  const stature = ground - top;
  const kneeY = Math.round(ground - 0.285 * stature);
  const ankleY = Math.round(ground - 0.07 * stature);
  // The knee row is where a boot's shaft sits, so its per-leg extents give each shin's own
  // centre and width: a boot is centred on the leg above it, not on the bare foot below it
  // (one base foot is turned out, which would drag its boot outwards).
  const knee = { left: { x0: w, x1: -1 }, right: { x0: w, x1: -1 } };
  for (let y = kneeY - 2; y <= kneeY + 2; y++) {
    for (const [x0, x1] of runs[y]) {
      if (x1 - x0 < 6) continue;
      const side = (x0 + x1) / 2 < torsoCx ? knee.left : knee.right;
      if (x0 < side.x0) side.x0 = x0;
      if (x1 > side.x1) side.x1 = x1;
    }
  }

  // Forearm angle from vertical, CSS clockwise degrees, shoulder -> palm.
  const deg = (sx, sy, hx, hy) => (Math.atan2(hx - sx, Math.max(1, hy - sy)) * 180) / Math.PI;

  return {
    figure: { x: left, y: top, w: figW, h: figH },
    head: {
      top: headTop, bottom: headBottom, width: headW, height: headBottom - headTop + 1,
      centerX: r1(headCx), centerY: r1((headTop + headBottom) / 2), eyeY,
    },
    neck: { y: neckY, width: neckW },
    torso: { centerX: r1(torsoCx), shoulderY, shoulderWidth: shoulderW, waistY, hipY },
    handL, handR,
    legs: {
      kneeY, ankleY, ground, stature,
      leftCx: r1((knee.left.x0 + knee.left.x1) / 2), rightCx: r1((knee.right.x0 + knee.right.x1) / 2),
      leftW: knee.left.x1 - knee.left.x0 + 1, rightW: knee.right.x1 - knee.right.x0 + 1,
    },
    feet: {
      left: fLeft, right: fRight, bottom: feetBottom, top: feetTop,
      centerX: r1((fLeft + fRight) / 2), span: fRight - fLeft + 1, height: footH,
      footL: { left: foot.lx0, right: foot.lx1, bottom: foot.lb, centerX: r1((foot.lx0 + foot.lx1) / 2), width: foot.lx1 - foot.lx0 + 1 },
      footR: { left: foot.rx0, right: foot.rx1, bottom: foot.rb, centerX: r1((foot.rx0 + foot.rx1) / 2), width: foot.rx1 - foot.rx0 + 1 },
      // Ground-line runs, so the fitting tool can align each boot to its own foot.
      runs: footSplit,
    },
    armL: { deg: r1(deg(minX[shoulderY] + 0.03 * figW, shoulderY, handL.x, handL.y)) },
    armR: { deg: r1(deg(maxX[shoulderY] - 0.03 * figW, shoulderY, handR.x, handR.y)) },
  };
}

async function drawDebug(file, id, a, dir) {
  mkdirSync(dir, { recursive: true });
  const img = await decode(file);
  const box = (c, x0, y0, x1, y1) => `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="none" stroke="${c}" stroke-width="2"/>`;
  const cross = (c, x, y) => `<path d="M${x - 11} ${y}H${x + 11}M${x} ${y - 11}V${y + 11}" stroke="${c}" stroke-width="1.6"/>`;
  const parts = [
    box('#39ff14', a.head.centerX - a.head.width / 2, a.head.top, a.head.centerX + a.head.width / 2, a.head.bottom),
    cross('#39ff14', a.head.centerX, a.head.eyeY),
    box('#00e5ff', a.handL.left, a.handL.wristY, a.handL.right, a.handL.tipY),
    box('#00e5ff', a.handR.left, a.handR.wristY, a.handR.right, a.handR.tipY),
    box('#ff3b3b', a.feet.left, a.feet.top, a.feet.right, a.feet.bottom),
    `<path d="M${a.feet.left} ${a.feet.bottom}H${a.feet.right}" stroke="#ff3b3b" stroke-width="2"/>`,
    `<path d="M0 ${a.torso.shoulderY}H${img.w}" stroke="#ffffff" stroke-width="1" opacity=".6"/>`,
    `<path d="M0 ${a.torso.hipY}H${img.w}" stroke="#bbbbbb" stroke-width="1" opacity=".6"/>`,
    box('#ffffff', a.figure.x, a.figure.y, a.figure.x + a.figure.w, a.figure.y + a.figure.h),
  ];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${img.w}" height="${img.h}">${parts.join('')}</svg>`;
  const png = await sharp(join(DIR, file)).composite([{ input: Buffer.from(svg) }]).png().toBuffer();
  writeFileSync(join(dir, `${id}-anchors.png`), png);
}

async function main() {
  const debug = argValue(process.argv.slice(2), '--debug');
  const bodies = {};
  for (const b of BODIES) {
    const img = await decode(b.file);
    const a = measure(img);
    const gripHand = b.grip;
    const g = gripHand === 'left' ? a.handL : a.handR;
    bodies[b.id] = {
      base: b.file, canvas: { w: img.w, h: img.h }, ...a,
      gripHand, grip: { x: g.x, y: g.y, wristY: g.wristY, tipY: g.tipY },
    };
    console.log(
      `${b.id}: head ${a.head.width}x${a.head.height} eyeY=${a.head.eyeY} cx=${a.head.centerX} ` +
      `L(${a.handL.left}..${a.handL.right} tip ${a.handL.tipY}) R(${a.handR.left}..${a.handR.right} tip ${a.handR.tipY}) ` +
      `feet ${a.feet.left}..${a.feet.right}@${a.feet.bottom} arms ${a.armL.deg}/${a.armR.deg} grip=${gripHand}`,
    );
    if (debug) await drawDebug(b.file, b.id, a, debug);
  }
  writeFileSync('src/doll-anchors.json', JSON.stringify({
    generatedBy: 'tools/measure-doll-anchors.mjs',
    note: 'Anatomical anchors per painted base body, in base-image pixels. archer-* reuse warrior-*, necromancer-* reuse mage-*.',
    bodies,
  }, null, 2) + '\n');
  console.log('wrote src/doll-anchors.json');
}

main().catch((e) => { console.error(e); process.exitCode = 1; });
