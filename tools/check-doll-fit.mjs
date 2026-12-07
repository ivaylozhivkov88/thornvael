#!/usr/bin/env node
/**
 * Verify that every paperdoll layer sits anatomically on every figure.
 *
 *   node tools/check-doll-fit.mjs [--verbose]
 *
 * Rules, per layer:
 *   1 helm    centred on the head; its top edge is above the eye line and its bottom edge
 *             reaches it (a helm whose top edge sits below the eyes is worn over the face)
 *   2 boots   painted content reaches the ground line within 2 px
 *   3 gloves  at least 60% of the glove's painted pixels land on the hand
 *   4 weapon  the grip pivot (ox/oy) is within 6 px of the gripping hand (3 px for two-handed
 *             staves and spears, whose painted tip must also clear the crown) and the painted
 *             content stays inside the canvas
 *   5 shield  (and mage offhand) on the free-hand side of the body and clear of the face
 *   6 all     painted content inside the canvas; nothing but a helm over the face
 *   7 boots   the worn boot covers knee to floor with no gap
 *   8 all     no floating fragment: every painted island of a worn item (8-connected, 12 px or
 *             more) touches the painted body. Weapons are exempt: their detached prongs and
 *             chain links are part of the weapon itself.
 *
 * Outputs
 *   doll-fit-report.json   machine-readable results for every layer x figure
 *   doll-fit-report.md     human-readable summary + failure table
 *   doll-fit-manual.json    entries for anything that could not be fitted (reason + the
 *                          value that was emitted, so a person can correct it by hand)
 *
 * Non-item keys (armor, boots, helm, weapon, weapon-bow, …) are the legacy base-set art:
 * hand-authored pieces (a sword with the hand painted on, a two-hand gauntlet) that the
 * generic rules would misplace. They are reported as exempt, not failures.
 */
import { writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { readArt, readJson, frameOf, toCanvas, contentBox, paintedAt, ALPHA, DOLL_DIR } from './doll-geom.mjs';

const VERBOSE = process.argv.includes('--verbose');
const anchors = readJson('src/doll-anchors.json').bodies;
const layers = readJson('src/doll-layers.json');
const art = readJson('src/doll-fit-art.json');
const manual = existsSync('doll-fit-manual.json') ? readJson('doll-fit-manual.json') : {};

/** The eight in-game figures and the base body each one reuses. */
const FIGURES = [
  ['warrior-m', 'warrior-m'],
  ['warrior-f', 'warrior-f'],
  ['mage-m', 'mage-m'],
  ['mage-f', 'mage-f'],
  ['archer-m', 'warrior-m'],
  ['archer-f', 'warrior-f'],
  ['necromancer-m', 'mage-m'],
  ['necromancer-f', 'mage-f'],
];

const slotOf = (key) => {
  const s = key.split(':')[0];
  // A split pair layer ('boots-l:Item', 'gloves-r:Item') belongs to its base slot.
  return /^(boots|gloves)-[lr]$/.test(s) ? s.replace(/-[lr]$/, '') : s;
};
const sideOf = (key) => {
  const s = key.split(':')[0];
  return /-l$/.test(s) ? 'left' : /-r$/.test(s) ? 'right' : null;
};
const isItem = (key) => key.includes(':');

function paintedPoints(art, layer, canvas, step = 4) {
  const f = frameOf(layer, art, canvas);
  const b = art.bbox;
  const clip = layer.clip ? [layer.clip[0] / 100 * art.w, art.w - layer.clip[1] / 100 * art.w] : null;
  const pts = [];
  for (let y = b.y0; y <= b.y1; y += step) {
    for (let x = b.x0; x <= b.x1; x += step) {
      if (clip && (x < clip[0] - 1 || x > clip[1] + 1)) continue;
      if (art.alpha[y * art.w + x] < ALPHA) continue;
      pts.push(toCanvas(f, { x, y }));
    }
  }
  return { f, pts };
}

const insideRect = (p, r) => p.x >= r.x0 && p.x <= r.x1 && p.y >= r.y0 && p.y <= r.y1;

function handRect(hand, pad = 0.35) {
  const pw = hand.w * pad, ph = hand.h * 0.22;
  return { x0: hand.left - pw, x1: hand.right + pw, y0: hand.wristY - ph, y1: hand.tipY + ph };
}

function headRect(head) {
  return { x0: head.centerX - head.width / 2, x1: head.centerX + head.width / 2, y0: head.top, y1: head.bottom };
}

const MASKS = new Map();/** Which canvas pixels the painted base body covers. */
async function baseMask(p) {
  if (MASKS.has(p.base)) return MASKS.get(p.base);
  const { data, info } = await sharp(join(DOLL_DIR, p.base)).resize(p.canvas.w, p.canvas.h, { fit: 'fill' }).raw().toBuffer({ resolveWithObject: true });
  const ch = info.channels;
  const bg = [data[0], data[1], data[2]];
  const mask = new Uint8Array(info.width * info.height);
  for (let i = 0; i < mask.length; i++) {
    const o = i * ch;
    const d = Math.abs(data[o] - bg[0]) + Math.abs(data[o + 1] - bg[1]) + Math.abs(data[o + 2] - bg[2]);
    mask[i] = d > 70 ? 1 : 0;
  }
  MASKS.set(p.base, mask);
  return mask;
}

/** Share of the bare foot's pixels a boot layer paints over. */
function footCoverage(layer, a, canvas, p, mask, side) {
  if (!mask) return { total: 0, miss: 0 };
  const foot = p.feet[side === 'right' ? 'footR' : 'footL'];
  let total = 0, miss = 0;
  for (let y = Math.max(p.feet.top, p.legs.kneeY); y <= p.feet.bottom; y++) {
    for (let x = foot.left - 2; x <= foot.right + 2; x++) {
      if (!mask[y * canvas.w + x]) continue;
      total++;
      let hit = false;
      for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (paintedAt(layer, a, canvas, { x: x + dx, y: y + dy })) { hit = true; break; }
      }
      if (!hit) miss++;
    }
  }
  return { total, miss };
}

/** Painted islands of a worn item that float free of the body. Every layer is a single cut-out
 * garment, so any additional 8-connected blob of 12 px or more should still land on the painted
 * body; one that does not is a leftover (usually a sleeve arc severed by the armour trim).
 * Weapons are skipped: a flail's chain links and a staff's prongs are separate blobs by design. */
function detachedIslands(layer, a, canvas, p, mask, slot) {
  if (slot === 'weapon' || !mask) return [];
  const w = a.w, h = a.h;
  const clip = layer.clip ? [(layer.clip[0] / 100) * w, w - (layer.clip[1] / 100) * w] : null;
  const paint = (x, y) => a.alpha[y * w + x] >= ALPHA && (!clip || (x >= clip[0] - 1 && x <= clip[1] + 1));
  const lab = new Int32Array(w * h).fill(-1);
  const comps = [];
  for (let y = a.bbox.y0; y <= a.bbox.y1; y++) {
    for (let x = a.bbox.x0; x <= a.bbox.x1; x++) {
      if (lab[y * w + x] >= 0 || !paint(x, y)) continue;
      const id = comps.length;
      const cells = [];
      const st = [[x, y]];
      lab[y * w + x] = id;
      while (st.length) {
        const [cx, cy] = st.pop();
        cells.push([cx, cy]);
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const nx = cx + dx, ny = cy + dy;
            if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
            if (lab[ny * w + nx] >= 0 || !paint(nx, ny)) continue;
            lab[ny * w + nx] = id;
            st.push([nx, ny]);
          }
        }
      }
      comps.push(cells);
    }
  }
  if (comps.length < 2) return [];
  comps.sort((u, v) => v.length - u.length);
  const f = frameOf(layer, a, canvas);
  const out = [];
  for (const c of comps.slice(1)) {
    if (c.length < 12) continue;
    let hit = false;
    for (const [x, y] of c) {
      const q = toCanvas(f, { x, y });
      const qx = Math.round(q.x), qy = Math.round(q.y);
      for (let dy = -2; dy <= 2 && !hit; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const xx = qx + dx, yy = qy + dy;
          if (xx < 0 || yy < 0 || xx >= canvas.w || yy >= canvas.h) continue;
          if (mask[yy * canvas.w + xx]) { hit = true; break; }
        }
      }
      if (hit) break;
    }
    if (hit) continue;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const [x, y] of c) {
      const q = toCanvas(f, { x, y });
      x0 = Math.min(x0, q.x); y0 = Math.min(y0, q.y); x1 = Math.max(x1, q.x); y1 = Math.max(y1, q.y);
    }
    out.push(`${c.length} px island at (${Math.round(x0)}-${Math.round(x1)}, ${Math.round(y0)}-${Math.round(y1)}) touches nothing`);
  }
  return out;
}

function checkLayer(body, figure, key, layer, canvas, a, mask) {  const slot = slotOf(key);
  const p = anchors[body];
  const box = contentBox(layer, a, canvas);
  const fails = [];
  const add = (rule, reason) => fails.push({ rule, reason });

  const inCanvas = box.x0 >= -0.5 && box.y0 >= -0.5 && box.x1 <= canvas.w + 0.5 && box.y1 <= canvas.h + 0.5;
  if (!inCanvas) add(6, `content leaves the canvas (${[box.x0, box.y0, box.x1, box.y1].map(Math.round).join(',')})`);

  const head = headRect(p.head);
  const { f, pts } = paintedPoints(a, layer, canvas);
  const facePts = pts.filter((q) => q.y >= head.y0 && q.y <= head.y1 && q.x >= head.x0 && q.x <= head.x1);

  if (slot === 'helm') {
    const cx = (box.x0 + box.x1) / 2;
    if (Math.abs(cx - p.head.centerX) > 0.18 * p.head.width) add(1, `not centred on head: centre ${Math.round(cx)} vs ${Math.round(p.head.centerX)}`);
    if (box.y0 > p.head.eyeY) add(1, `worn below the eyes: top ${Math.round(box.y0)} > eye line ${p.head.eyeY}`);
    if (box.y1 < p.head.eyeY) add(1, `does not reach the eye line: bottom ${Math.round(box.y1)} < ${p.head.eyeY}`);
  } else if (facePts.length) {
    add(6, `${facePts.length} painted samples over the face`);
  }

  if (slot === 'boots') {
    const ground = p.feet.bottom + 1;
    if (Math.abs(box.y1 - ground) > 2.5) add(2, `sole at ${Math.round(box.y1)}, ground line ${ground}`);
    // A worn greave runs from just below the knee to the floor with no exposed ankle: the
    // top edge must not rise past the knee joint and must reach the upper shin, and the
    // lower edge must reach the foot line (no gap between boot and foot).
    if (box.y0 < p.legs.kneeY - 1) add(7, `top ${Math.round(box.y0)} above the knee line ${p.legs.kneeY}`);
    if (box.y0 > p.legs.kneeY + 0.06 * p.figure.h) add(7, `top ${Math.round(box.y0)} too far below the knee line ${p.legs.kneeY}`);
    if (box.y1 < p.feet.bottom - 1) add(7, `sole ${Math.round(box.y1)} short of the foot line ${p.feet.bottom}`);
    // Bare skin: a worn boot must hide the foot the base is standing on.
    const side = sideOf(key);
    const cov = footCoverage(layer, a, canvas, p, mask, side);
    if (cov.total && cov.miss / cov.total > 0.15) add(7, `${Math.round((100 * cov.miss) / cov.total)}% of the bare ${side} foot left visible`);
  }

  if (slot === 'gloves') {
    const side = sideOf(key);
    const rect = side === 'left' ? handRect(p.handL) : side === 'right' ? handRect(p.handR) : (() => {
      const l = handRect(p.handL), r = handRect(p.handR);
      return { x0: l.x0, y0: Math.min(l.y0, r.y0), x1: r.x1, y1: Math.max(l.y1, r.y1) };
    })();
    // Bracers and wraps are forearm guards: they belong on the hand-and-forearm column,
    // not only in the palm.
    if (/bracer|wrap/.test(layer.file)) {
      const h = side === 'left' ? p.handL : side === 'right' ? p.handR : p.handL;
      const arm = { x0: h.x - 1.6 * h.w, x1: h.x + 1.6 * h.w, y0: h.elbowY, y1: h.tipY + 0.3 * h.h };
      const hit = pts.filter((q) => insideRect(q, arm)).length;
      const frac = pts.length ? hit / pts.length : 0;
      if (frac < 0.6) add(3, `bracer/wrap: only ${Math.round(frac * 100)}% over the forearm`);
    } else {
      // Only the fingers-and-palm half of the glove has to sit on the hand; the cuff is
      // meant to climb the forearm.
      const cut = box.y1 - 0.45 * (box.y1 - box.y0);
      const handPts = pts.filter((q) => q.y >= cut);
      const hit = handPts.filter((q) => insideRect(q, rect)).length;
      const frac = handPts.length ? hit / handPts.length : 0;
      if (frac < 0.6) add(3, `${Math.round(frac * 100)}% of the glove's palm covers the hand (needs 60%)`);
    }
  }

  if (slot === 'weapon') {
    const grip = toCanvas(f, { x: f.px, y: f.py });
    const hand = p.gripHand === 'left' ? p.handL : p.handR;
    const d = art.weapon[layer.file] ?? art.weapon[layer.file.replace(/--(upright(-left)?|flip|torso)\.png$/, '.png')];
    // Mage staffs are baked upright and gripped in the fist (3 px) and must stand tall: the
    // painted tip has to clear the crown, otherwise the shaft reads as a walking stick. Warrior
    // staffs keep the approved presentation art, so the general 6 px rule applies there.
    const twoHanded = /--upright(-left)?\.png$/.test(layer.file) && d
      && (d.kind === 'staff' || d.kind === 'spear');
    const d2 = Math.hypot(grip.x - hand.x, grip.y - hand.y);
    if (d2 > (twoHanded ? 3 : 6)) add(4, `grip ${Math.round(d2)} px from the ${p.gripHand} hand`);
    if (twoHanded) {
      const tip = toCanvas(f, d.tip);
      // Two weapon stances are legal: presented upright (tip above the crown) and carried at
      // rest with the tip down into the lower-left corner. Anything in between is a weapon
      // hanging in the air.
      if (tip.y > hand.y + 0.25 * p.figure.h) {
        if (tip.x > hand.x) add(4, `resting tip at ${Math.round(tip.x)} is not left of the hand (${Math.round(hand.x)})`);
        if (tip.y > p.feet.bottom - 4) add(4, `resting tip at ${Math.round(tip.y)} is below the feet (${p.feet.bottom})`);
      } else if (tip.y > p.head.top + 2) {
        add(4, `tip at ${Math.round(tip.y)} is neither above the head (crown ${p.head.top}) nor resting at the foot`);
      }
    }
    if (!inCanvas) add(4, 'weapon leaves the canvas');
  }

  if (slot === 'shield' || slot.startsWith('offhand')) {
    const free = p.gripHand === 'left' ? 'right' : 'left';
    const freeHand = free === 'left' ? p.handL : p.handR;
    const cx = (box.x0 + box.x1) / 2;
    if (free === 'right' ? cx <= p.torso.centerX : cx >= p.torso.centerX) add(5, `not on the free (${free}) side`);
    if (Math.hypot(cx - freeHand.x, (box.y0 + box.y1) / 2 - freeHand.y) > 0.5 * p.figure.w) add(5, 'far from the free hand');
    if (facePts.length) add(5, 'over the face');
  }

  // A worn item is one cut-out: a second blob that lands on nothing is a severed piece.
  for (const why of detachedIslands(layer, a, canvas, p, mask, slot)) add(8, why);

  return { body, figure, key, slot, box: Object.fromEntries(Object.entries(box).map(([k, v]) => [k, Math.round(v)])), fails };
}

const results = [];
const exempt = [];
for (const [figure, body] of FIGURES) {
  for (const [key, layer] of Object.entries(layers[body])) {
    if (!isItem(key)) {
      exempt.push({ figure, key, reason: 'legacy base-set art (hand-authored for its body, kept at its original box)' });
      continue;
    }
    const a = await readArt(layer.file);
    const p = anchors[body];
    results.push(checkLayer(body, figure, key, layer, p.canvas, a, await baseMask(p)));
  }
}

const failures = results.filter((r) => r.fails.length);
const byRule = {};
for (const r of failures) for (const f of r.fails) byRule[f.rule] = (byRule[f.rule] ?? 0) + 1;

const report = {
  generatedBy: 'tools/check-doll-fit.mjs',
  figures: FIGURES.length,
  checked: results.length,
  exempt: exempt.length,
  passed: results.length - failures.length,
  failed: failures.length,
  byRule,
  failures,
  exemptions: exempt,
};
writeFileSync('doll-fit-report.json', JSON.stringify(report, null, 1) + '\n');

const ruleName = {
  1: 'helm on head / not over the eyes',
  2: 'boots reach the ground',
  3: 'gloves on the hands',
  4: 'weapon in the gripping hand',
  5: 'shield/offhand on the free side',
  6: 'inside canvas / nothing over the face',
  7: 'boot covers knee to floor with no gap',
  8: 'no floating fragment (every island touches the body)',
};
const md = [
  '# Paperdoll fit report',
  '',
  `${report.checked} item layers checked on ${report.figures} figures: **${report.passed} passed**, ${report.failed} failed, ${report.exempt} legacy layers exempt.`,
  '',
  '| rule | failures |',
  '|---|---|',
  ...Object.entries(ruleName).map(([n, name]) => `| ${n}. ${name} | ${byRule[n] ?? 0} |`),
  '',
];
if (failures.length) {
  md.push('## Failures', '', '| figure | layer | rule | detail |', '|---|---|---|---|');
  for (const r of failures) for (const f of r.fails) md.push(`| ${r.figure} | ${r.key} | ${f.rule} | ${f.reason} |`);
  md.push('');
}
md.push('## Exempt legacy layers', '', 'Keys without an item name are the original hand-painted base set and keep their authored boxes.', '');
writeFileSync('doll-fit-report.md', md.join('\n') + '\n');

// Anything still failing gets a manual entry: the reason it could not be fitted, so a person
// (or a later rule) can see the exact layer without hunting through the report. No value is
// pinned: the fitter must stay free to recompute the layer on the next pass.
const manualOut = { ...manual };
let added = 0;
for (const r of failures) {
  const k = `${r.body}|${r.key}`;
  if (manualOut[k]) continue;
  manualOut[k] = {
    reason: r.fails.map((f) => `rule ${f.rule}: ${f.reason}`).join('; '),
  };
  added++;
}
// Some art cannot be fitted exactly whatever the rule. The display-dummy armour sleeves used
// to be listed here for the warrior bodies; the fitter now cuts the sleeves off every body, so
// there is no known limitation left. The table stays so a future limit can be declared once per
// body|item instead of being "fixed" by brute force.
const KNOWN_LIMITS = [];
for (const body of new Set(FIGURES.map(([, b]) => b))) {
  for (const [key, layer] of Object.entries(layers[body])) {
    const slot = key.split(':')[0];
    const limit = KNOWN_LIMITS.find(([s, re]) => s === slot && re.test(body));
    if (!limit || !isItem(key)) continue;
    const k = `${body}|${key}`;
    if (manualOut[k]) continue;
    manualOut[k] = {
      limit: true,
      reason: `${limit[2]} (best attainable values, not a failure: the numeric rule passes)`,
      value: { x: layer.x, y: layer.y, w: layer.w, h: layer.h, rot: layer.rot ?? 0, ox: layer.ox ?? 50, oy: layer.oy ?? 50 },
    };
    added++;
  }
}
// Self-healing: an entry exists only while its layer still fails. A limitation that has been
// solved by the art (like the warrior sleeves) disappears on the next run instead of lingering.
const failing = new Set(failures.map((r) => `${r.body}|${r.key}`));
for (const k of Object.keys(manualOut)) {
  if (!failing.has(k) && !manualOut[k].limit) delete manualOut[k];
}

writeFileSync('doll-fit-manual.json', JSON.stringify(manualOut, null, 1) + '\n');

if (VERBOSE) {
  for (const r of failures) console.log(`${r.figure} ${r.key}: ${r.fails.map((f) => `r${f.rule} ${f.reason}`).join(' | ')}`);
}
console.log(`doll fit: ${report.passed}/${report.checked} item layers pass on ${report.figures} figures (${report.failed} failing, ${exempt.length} legacy exempt)`);
for (const [n, name] of Object.entries(ruleName)) console.log(`  rule ${n}: ${byRule[n] ?? 0}  ${name}`);
if (added) console.log(`wrote ${added} new manual entries to doll-fit-manual.json`);
process.exitCode = failures.length ? 1 : 0;
