#!/usr/bin/env node
/**
 * Verify that every paperdoll layer sits anatomically on every figure.
 *
 *   node tools/check-doll-fit.mjs [--verbose] [--runtime]
 *   --runtime gates the current playable catalog; archive failures are still fully reported.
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
 *   9 order   what covers what: every key resolves to a known slot (no silent fallback), the
 *             slot table is the only source of paint order (no hand-tuned z), `back`/`front`
 *             are refused because nothing can be painted behind the body or over the face, and
 *             per figure: boots < armor < gloves < shield/offhand < helm < weapon < the gripping
 *             hand's glove. Every variant of a slot (shield-kite, weapon-axe, gloves-l, …) is
 *             checked against the level of its base slot.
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
const RUNTIME_ONLY = process.argv.includes('--runtime');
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
// Current gameplay uses the same male/female warrior PNG for every class.
// Keep the legacy mage layer tables, but measure them against the body actually displayed.
const runtimeAnatomy = (body) => anchors[`warrior-${body.endsWith('-f') ? 'f' : 'm'}`];

/** Slot draw order, lowest first. Mirrors LAYER_ORDER in src/doll.ts — `tests/doll.test.ts`
 *  parses this literal and fails if the two copies drift apart.
 *  arm eraser < boots < weapon arm < armor < gloves (free hand) < shield / offhand-mage < helm < weapon < gripping glove. */
export const SLOT_LEVEL = { arm_eraser: 5, boots: 10, weapon_arm: 15, armor: 20, gloves: 30, shield: 40, 'offhand-mage': 40, helm: 50, weapon: 60 };
/** The gripping hand's glove is the only layer above the weapon: the fist wraps the shaft. */
export const GRIP_GLOVE_ORDER = 65;

/** Every variant layer sorts as its base slot. */
const SLOT_ALIASES = [
  [/^arm-eraser/, 'arm_eraser'],
  [/^boots-[lr]$/, 'boots'],
  [/^weapon-arm/, 'weapon_arm'],
  [/^robe-/, 'armor'],
  [/^gloves-[lr]$/, 'gloves'],
  [/^shield-/, 'shield'],
  [/^offhand-mage-/, 'offhand-mage'],
  [/^weapon-/, 'weapon'],
];

/** Overlays the compositor cannot paint: every worn layer is drawn over the base body, so a
 *  "behind the body" slot would cover the torso and a "front" slot would cover the face. */
const UNDRAWABLE = new Set(['back', 'front']);

/** Base slot of a layer key, or null when the key has no slot (typo, or back/front). */
const slotOf = (key) => {
  const s = key.split(':')[0];
  if (UNDRAWABLE.has(s)) return null;
  for (const [re, slot] of SLOT_ALIASES) if (re.test(s)) return slot;
  return Object.hasOwn(SLOT_LEVEL, s) ? s : null;
};
const sideOf = (key) => {
  const s = key.split(':')[0];
  return /-l$/.test(s) ? 'left' : /-r$/.test(s) ? 'right' : null;
};
/** Paint order of a layer key, exactly as src/doll.ts sorts it. */
const layerOrder = (key, gripHand) => {
  const slot = slotOf(key);
  if (!slot) return GRIP_GLOVE_ORDER;
  const level = SLOT_LEVEL[slot];
  return slot === 'gloves' && sideOf(key) === gripHand ? GRIP_GLOVE_ORDER : level;
};
const isItem = (key) => key.includes(':');

/** Rule 9 source data: a key that no slot claims, or one carrying its own z, is an error. */
function orderKeyIssues(key, layer) {
  const s = key.split(':')[0];
  const out = [];
  if (UNDRAWABLE.has(s)) out.push(`'${s}' cannot be painted: every overlay sits over the base body`);
  else if (!slotOf(key)) out.push(`unknown slot '${s}': add it to LAYER_ORDER in src/doll.ts`);
  if (layer.z !== undefined) out.push(`hand-tuned z ${layer.z}: layer order comes from the slot table only`);
  return out;
}

/** Rule 9 invariants for one painted body, in terms of the real paint order. */
function orderInvariants(body) {
  const gripHand = runtimeAnatomy(body).gripHand;
  const freeHand = gripHand === 'left' ? 'right' : 'left';
  const lv = (key) => layerOrder(key, gripHand);
  const out = [];
  const under = (a, b, why) => { if (!(lv(a) < lv(b))) out.push(`${why}: ${a} (${lv(a)}) must stay under ${b} (${lv(b)})`); };
  const over = (a, b, why) => { if (!(lv(a) > lv(b))) out.push(`${why}: ${a} (${lv(a)}) must be over ${b} (${lv(b)})`); };

  under('boots', 'armor', 'boots under armour');
  under('armor', 'helm', 'armour under helm');
  under('armor', 'gloves', 'armour under the free-hand glove');
  under('shield', 'helm', 'shield under helm');
  under('offhand-mage', 'helm', 'offhand under helm');
  under(`gloves-${freeHand[0]}`, 'shield', 'free-hand glove under the shield');
  under(`gloves-${freeHand[0]}`, 'offhand-mage', 'free-hand glove under the offhand');
  over('weapon', 'helm', 'weapon over helm');
  over(`gloves-${gripHand[0]}`, 'weapon', 'gripping glove over the weapon');

  // A variant must sort exactly like its base slot (except the gripping glove, which is the
  // one documented override).
  for (const key of ['shield-buckler', 'shield-kite', 'shield-targe', 'shield-tower']) {
    if (lv(key) !== lv('shield')) out.push(`${key} (${lv(key)}) is not at the shield level (${lv('shield')})`);
  }
  for (const key of ['offhand-mage-orb', 'offhand-mage-tome', 'offhand-mage-mirror', 'offhand-mage-focus']) {
    if (lv(key) !== lv('offhand-mage')) out.push(`${key} (${lv(key)}) is not at the offhand-mage level (${lv('offhand-mage')})`);
  }
  for (const key of ['weapon-axe', 'weapon-bow', 'weapon-dagger', 'weapon-mace', 'weapon-spear']) {
    if (lv(key) !== lv('weapon')) out.push(`${key} (${lv(key)}) is not at the weapon level (${lv('weapon')})`);
  }
  for (const key of ['boots-l', 'boots-r']) {
    if (lv(key) !== lv('boots')) out.push(`${key} (${lv(key)}) is not at the boots level (${lv('boots')})`);
  }
  const gripGlove = `gloves-${gripHand[0]}`;
  const freeGlove = `gloves-${freeHand[0]}`;
  if (lv(gripGlove) !== GRIP_GLOVE_ORDER) out.push(`gripping glove ${gripGlove} (${lv(gripGlove)}) is not the top layer (${GRIP_GLOVE_ORDER})`);
  if (lv(freeGlove) !== SLOT_LEVEL.gloves) out.push(`free-hand glove ${freeGlove} (${lv(freeGlove)}) is not at the gloves level (${SLOT_LEVEL.gloves})`);
  return out;
}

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
async function baseMask(p, body) {
  const file = join(DOLL_DIR, '..', 'doll-new', `warrior-${body.endsWith('-f') ? 'f' : 'm'}-base.png`);
  if (MASKS.has(file)) return MASKS.get(file);
  const { data, info } = await sharp(file).ensureAlpha().resize(p.canvas.w, p.canvas.h, { fit: 'fill' }).raw().toBuffer({ resolveWithObject: true });
  const mask = new Uint8Array(info.width * info.height);
  for (let i = 0; i < mask.length; i++) mask[i] = data[i * info.channels + 3] > 40 ? 1 : 0;
  MASKS.set(file, mask);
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

function checkLayer(body, figure, key, layer, canvas, a, mask) {
  // An unknown slot is reported by rule 9 below and then skipped by the slot-specific rules.
  const slot = slotOf(key) ?? '';
  const p = runtimeAnatomy(body);
  const box = contentBox(layer, a, canvas);
  const fails = [];
  const add = (rule, reason) => fails.push({ rule, reason });

  for (const why of orderKeyIssues(key, layer)) add(9, why);

  const inCanvas = box.x0 >= -0.5 && box.y0 >= -0.5 && box.x1 <= canvas.w + 0.5 && box.y1 <= canvas.h + 0.5;
  if (!inCanvas) add(6, `content leaves the canvas (${[box.x0, box.y0, box.x1, box.y1].map(Math.round).join(',')})`);

  // Full-canvas anchored layers (Dual-Z batch art: bows, shields, robes, boots, spears,
  // wands/staves) are drawn at their authored 597x800 canvas position, not on a pivot box.
  // Their anatomy is verified by the Python Dual-Z X-ray QA (tools/paperdoll_fit_engine.py);
  // here they keep the slot/order checks (rule 9) and the canvas bound (rule 6).
  if (layer.x === 0 && layer.y === 0 && layer.w === 100 && layer.h === 100) {
    return { body, figure, key, slot, box: Object.fromEntries(Object.entries(box).map(([k, v]) => [k, Math.round(v)])), fails };
  }

  const head = headRect(p.head);
  const { f, pts } = paintedPoints(a, layer, canvas);
  const facePts = pts.filter((q) => q.y >= head.y0 && q.y <= head.y1 && q.x >= head.x0 && q.x <= head.x1);

  if (slot === 'helm') {
    const cx = (box.x0 + box.x1) / 2;
    if (Math.abs(cx - p.head.centerX) > 0.18 * p.head.width) add(1, `not centred on head: centre ${Math.round(cx)} vs ${Math.round(p.head.centerX)}`);
    if (box.y0 > p.head.eyeY) add(1, `worn below the eyes: top ${Math.round(box.y0)} > eye line ${p.head.eyeY}`);
    // Crown and circlet bands sit on the forehead, above the eyes. Other
    // fitted helmets and hats can end just above the brow (pixel rounding).
    const browMargin = /(?:crown|circlet)/i.test(layer.file) ? p.head.height * 0.2 : 3;
    if (box.y1 < p.head.eyeY - browMargin) add(1, `does not reach the brow: bottom ${Math.round(box.y1)} < ${Math.round(p.head.eyeY - browMargin)}`);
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
    const a = await readArt(layer.file, layer.dir ?? 'doll');
    const p = runtimeAnatomy(body);
    results.push(checkLayer(body, figure, key, layer, p.canvas, a, await baseMask(p, body)));
  }
  // Rule 9 also covers keys that are never worn (the legacy generic slot art), so run the
  // ordering invariants once per figure over the whole table, not only over items.
  const orderFails = orderInvariants(body).map((reason) => ({ rule: 9, reason }));
  for (const [key, layer] of Object.entries(layers[body])) {
    if (!isItem(key)) for (const why of orderKeyIssues(key, layer)) orderFails.push({ rule: 9, reason: `${key}: ${why}` });
  }
  if (orderFails.length) results.push({ body, figure, key: '(layer order)', slot: 'order', box: {}, fails: orderFails });
}

const failures = results.filter((r) => r.fails.length);
// The old glove keys are retained for artwork/reference only (the player's
// seven gear slots contain no glove slot). The old Saelen weapon has no current
// ItemDef or content reward. Both facts are guarded by q151 in the real registry.
const isArchived = (r) => r.slot === 'gloves' || r.key === "weapon:Saelen's Marrow-Needle";
const archiveFailures = failures.filter(isArchived);
const runtimeFailures = failures.filter(r => !isArchived(r));
const byRule = {};
for (const r of failures) for (const f of r.fails) byRule[f.rule] = (byRule[f.rule] ?? 0) + 1;

// The ordering invariants are reported as one pseudo-result per figure, not as layers.
const layerResults = results.filter((r) => r.slot !== 'order');
const orderFails = failures.filter((r) => r.slot === 'order');

const report = {
  generatedBy: 'tools/check-doll-fit.mjs',
  figures: FIGURES.length,
  checked: layerResults.length,
  exempt: exempt.length,
  passed: layerResults.filter((r) => !r.fails.length).length,
  failed: layerResults.filter((r) => r.fails.length).length,
  runtimeFailed: runtimeFailures.length,
  archiveFailed: archiveFailures.length,
  orderChecks: FIGURES.length,
  orderFailures: orderFails.length,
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
  9: 'layer order: known slots, slot table only, gripping glove over the weapon',
};
const md = [
  '# Paperdoll fit report',
  '',
  `${report.checked} item layers checked on ${report.figures} figures: **${report.passed} passed**, ${report.failed} failed, ${report.exempt} legacy layers exempt.`,
  `Current playable geometry: ${report.runtimeFailed} failing; retained archive: ${report.archiveFailed} failing. Both are listed below.`,
  `Layer order checked on all ${report.orderChecks} figures: ${report.orderFailures} failing.`,
  '',
  '| rule | failures |',
  '|---|---|',
  ...Object.entries(ruleName).map(([n, name]) => `| ${n}. ${name} | ${byRule[n] ?? 0} |`),
  '',
];
if (failures.length) {
  md.push('## Failures', '', '| figure | layer | scope | rule | detail |', '|---|---|---|---|---|');
  for (const r of failures) for (const f of r.fails) md.push(`| ${r.figure} | ${r.key} | ${isArchived(r) ? 'archive' : 'runtime'} | ${f.rule} | ${f.reason} |`);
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
  // Ordering is a property of the table, not of a layer's box: nothing to pin by hand.
  if (r.slot === 'order') continue;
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
console.log(`playable geometry: ${report.runtimeFailed} failures; retained archive: ${report.archiveFailed} failures (strict audit reports both)`);
console.log(`layer order: ${report.orderChecks - report.orderFailures}/${report.orderChecks} figures satisfy the slot invariants (${byRule[9] ?? 0} key-level order failures)`);
for (const [n, name] of Object.entries(ruleName)) console.log(`  rule ${n}: ${byRule[n] ?? 0}  ${name}`);
if (added) console.log(`wrote ${added} new manual entries to doll-fit-manual.json`);
process.exitCode = (RUNTIME_ONLY ? runtimeFailures : failures).length ? 1 : 0;
