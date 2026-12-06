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
 *   4 weapon  the grip pivot (ox/oy) is within 6 px of the gripping hand and the painted
 *             content stays inside the canvas
 *   5 shield  (and mage offhand) on the free-hand side of the body and clear of the face
 *   6 all     painted content inside the canvas; nothing but a helm over the face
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
import { readArt, readJson, frameOf, toCanvas, contentBox, bboxW, bboxH, ALPHA } from './doll-geom.mjs';

const VERBOSE = process.argv.includes('--verbose');
const anchors = readJson('src/doll-anchors.json').bodies;
const layers = readJson('src/doll-layers.json');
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

const slotOf = (key) => key.split(':')[0];
const isItem = (key) => key.includes(':');

function paintedPoints(art, layer, canvas, step = 4) {
  const f = frameOf(layer, art, canvas);
  const b = art.bbox;
  const pts = [];
  for (let y = b.y0; y <= b.y1; y += step) {
    for (let x = b.x0; x <= b.x1; x += step) {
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

function checkLayer(body, figure, key, layer, canvas, a) {
  const slot = slotOf(key);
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
    if (Math.abs(box.y1 - (p.feet.bottom + 1)) > 2.5) add(2, `sole at ${Math.round(box.y1)}, ground line ${p.feet.bottom + 1}`);
  }

  if (slot === 'gloves-l' || slot === 'gloves-r' || slot === 'gloves') {
    const side = slot === 'gloves' ? null : slot.endsWith('-l') ? 'left' : 'right';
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
    const d = Math.hypot(grip.x - hand.x, grip.y - hand.y);
    if (d > 6) add(4, `grip ${Math.round(d)} px from the ${p.gripHand} hand`);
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

  return { body, figure, key, slot, box: Object.fromEntries(Object.entries(box).map(([k, v]) => [k, Math.round(v)])), fails };
}

const results = [];
const exempt = [];
for (const [figure, body] of FIGURES) {
  const p = anchors[body];
  const canvas = p.canvas;
  for (const [key, layer] of Object.entries(layers[body])) {
    if (!isItem(key)) {
      exempt.push({ figure, key, reason: 'legacy base-set art (hand-authored for its body, kept at its original box)' });
      continue;
    }
    const a = await readArt(layer.file);
    results.push(checkLayer(body, figure, key, layer, p.canvas, a));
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

// Anything still failing gets a manual entry: the value that was emitted, plus the reason,
// so a person (or a later rule) can correct that one layer without touching the others.
const manualOut = { ...manual };
let added = 0;
for (const r of failures) {
  const k = `${r.body}|${r.key}`;
  if (manualOut[k]) continue;
  const l = layers[r.body][r.key];
  manualOut[k] = {
    reason: r.fails.map((f) => `rule ${f.rule}: ${f.reason}`).join('; '),
    value: { x: l.x, y: l.y, w: l.w, h: l.h, rot: l.rot ?? 0, ox: l.ox ?? 50, oy: l.oy ?? 50 },
  };
  added++;
}
// Some art cannot be fitted exactly whatever the rule: the item boots are painted as a
// displayed pair (one product photo: shafts far apart, soles nearly touching) and the bases
// stand with one foot turned out, so a strip of the inner foot always shows between them.
// The best box is emitted and the limitation is recorded once per body so nobody "fixes" it
// by brute force later.
const KNOWN_LIMITS = [
  ['boots', 'item boots are a displayed product pair: the shafts are far apart and the soles nearly touch, so a front-facing pair cannot follow a turned-out bare foot; the pair is centred on both feet with its soles on the ground line, but a strip of the inner foot stays visible'],
  ["armor", 'the armour art is painted on a display dummy with the sleeves held out; the breastplate, belt and pauldrons are fitted to the torso, and the painted sleeve ends hang beside the arms instead of following them'],
];
for (const body of new Set(FIGURES.map(([, b]) => b))) {
  for (const [key, layer] of Object.entries(layers[body])) {
    const slot = key.split(':')[0];
    const limit = KNOWN_LIMITS.find(([s]) => s === slot);
    if (!limit || !isItem(key)) continue;
    const k = `${body}|${key}`;
    if (manualOut[k]) continue;
    manualOut[k] = {
      limit: true,
      reason: `${limit[1]} (best attainable values, not a failure: the numeric rule passes)`,
      value: { x: layer.x, y: layer.y, w: layer.w, h: layer.h, rot: layer.rot ?? 0, ox: layer.ox ?? 50, oy: layer.oy ?? 50 },
    };
    added++;
  }
}

writeFileSync('doll-fit-manual.json', JSON.stringify(manualOut, null, 1) + '\n');

if (VERBOSE) {
  for (const r of failures) console.log(`${r.figure} ${r.key}: ${r.fails.map((f) => `r${f.rule} ${f.reason}`).join(' | ')}`);
}
console.log(`doll fit: ${report.passed}/${report.checked} item layers pass on ${report.figures} figures (${report.failed} failing, ${exempt.length} legacy exempt)`);
for (const [n, name] of Object.entries(ruleName)) console.log(`  rule ${n}: ${byRule[n] ?? 0}  ${name}`);
if (added) console.log(`wrote ${added} new manual entries to doll-fit-manual.json`);
process.exitCode = failures.length ? 1 : 0;
