import './setup';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { describe, expect, it, vi } from 'vitest';
import { dollLayerOrder, dollSet, dollSlotOf, dollSwapEffect, lookFor, weaponKind, wornDoll, type DollLayer, type DollSet } from '../src/doll';
import { iconForItemDef } from '../src/codex';
import { getItemDef, ITEMS, itemId, Slot, type ItemDef } from '../src/sim/items';
import { ACT1_CHRONICLE_UNIQUES, ALL_UNIQUE_ARTIFACTS } from '../src/sim/affixes';
import { SLOT_COUNT } from '../src/sim/item-types';

const TOWNART = 'public/townart';
const SLOT_NAME = ['Weapon', 'Shield', 'Helm', 'Armor', 'Boots', 'Ring', 'Amulet'];
const BODIES = [
  [0, false, 'warrior-m'], [0, true, 'warrior-f'], [1, false, 'mage-m'], [1, true, 'mage-f'],
  [2, false, 'archer-m'], [2, true, 'archer-f'], [3, false, 'necromancer-m'], [3, true, 'necromancer-f'],
] as const;

/** Q151 known P0 allowlist: melee weapon layers that still use the legacy doll-new hanging
 *  sprites and need anchored art (see docs/Q151-SEAMLESS-PAPERDOLL.md). Frozen on purpose:
 *  a new legacy mapping fails this guard, and fixing one should shrink the list. */
const LEGACY_HANGING_KEYS = ['weapon', 'weapon-axe', 'weapon-mace', 'weapon-dagger'];
const LEGACY_HANGING_ITEM_COUNT = 0; // WIRE3: all fitted melee weapons (including Colossus and Blood-Drinker's Crescent) now use anchored art

type Layer = DollLayer & { dir?: string; file: string; armFile?: string; eraserFile?: string };
const rawTables = JSON.parse(readFileSync('src/doll-layers.json', 'utf8')) as Record<string, Record<string, Layer>>;
const anchors = JSON.parse(readFileSync('src/doll-anchors.json', 'utf8')).bodies as Record<string, {
  canvas: { w: number; h: number }; head: { top: number; bottom: number; centerX: number; width: number; eyeY: number };
  torso: { centerX: number }; feet: { bottom: number };
  handL: { x: number; y: number; left: number; right: number; wristY: number; tipY: number };
  handR: { x: number; y: number; left: number; right: number; wristY: number; tipY: number };
}>;
const anchorOf = (body: string) => anchors[`${body.startsWith('mage') || body.startsWith('necromancer') ? 'mage' : 'warrior'}-${body.slice(-1)}`]!;

type Png = { data: Uint8Array; w: number; h: number };
const pngCache = new Map<string, Png>();
function png(rel: string): Png {
  if (pngCache.has(rel)) return pngCache.get(rel)!;
  const buf = readFileSync(`${TOWNART}/${rel}`);
  let pos = 8, w = 0, h = 0, ct = 6;
  const idat: Buffer[] = [];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.toString('ascii', pos + 4, pos + 8);
    const chunk = buf.subarray(pos + 8, pos + 8 + len);
    if (type === 'IHDR') { w = chunk.readUInt32BE(0); h = chunk.readUInt32BE(4); ct = chunk[9]!; }
    else if (type === 'IDAT') idat.push(chunk);
    pos += 12 + len;
  }
  const raw = inflateSync(Buffer.concat(idat));
  const bpp = ct === 6 ? 4 : 3, stride = w * bpp;
  const out = new Uint8Array(w * h * 4);
  const cur = new Uint8Array(stride), prev = new Uint8Array(stride);
  for (let y = 0; y < h; y++) {
    const filter = raw[y * (stride + 1)]!;
    for (let i = 0; i < stride; i++) {
      const a = i >= bpp ? cur[i - bpp]! : 0, b = prev[i]!, c = i >= bpp ? prev[i - bpp]! : 0;
      let v = raw[y * (stride + 1) + 1 + i]!;
      if (filter === 1) v = (v + a) & 255;
      else if (filter === 2) v = (v + b) & 255;
      else if (filter === 3) v = (v + ((a + b) >> 1)) & 255;
      else if (filter === 4) {
        const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
        v = (v + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c)) & 255;
      }
      cur[i] = v;
    }
    for (let x = 0; x < w; x++) {
      const o = (y * w + x) * 4;
      out[o] = cur[x * bpp]!; out[o + 1] = cur[x * bpp + 1]!; out[o + 2] = cur[x * bpp + 2]!;
      out[o + 3] = bpp === 4 ? cur[x * bpp + 3]! : 255;
    }
    prev.set(cur);
  }
  const p = { data: out, w, h };
  pngCache.set(rel, p);
  return p;
}

const isFull = (l: Layer) => Boolean(l.full || (l.x === 0 && l.y === 0 && l.w === 100 && l.h === 100));
it('fitted melee art is transparent outside the painted hand and weapon', () => {
  for (const sex of ['m', 'f']) {
    const dir = `doll-anchored/${sex}`;
    for (const file of readdirSync(`${TOWNART}/${dir}`).filter(file => /^melee-.*--fit\.png$/.test(file))) {
      const { data } = png(`${dir}/${file}`);
      let mattePixels = 0;
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3]! > 200 && Math.abs(data[i]! - 32) <= 2 && Math.abs(data[i + 1]! - 32) <= 2 && Math.abs(data[i + 2]! - 42) <= 2) mattePixels++;
      }
      expect(mattePixels, `${sex}/${file} preview backdrop pixels`).toBeLessThan(12);
    }
  }
});
it('fitted footwear removes canvas-edge debris while preserving the original boots', () => {
  for (const sex of ['m', 'f']) {
    const dir = `doll-anchored/${sex}`;
    const files = readdirSync(`${TOWNART}/${dir}`).filter(file => /^(?:boots|shoes)-.*--fit\.png$/.test(file));
    expect(files).toHaveLength(8);
    for (const file of files) {
      const source = png(`${dir}/${file.replace('--fit', '')}`);
      const fitted = png(`${dir}/${file}`);
      let debris = 0;
      let changed = 0;
      let mattePixels = 0;
      for (let y = 0; y < fitted.h; y++) {
        for (let x = 0; x < fitted.w; x++) {
          const offset = (y * fitted.w + x) * 4;
          if (x < 180 || x >= 440 || y >= 780) {
            if (fitted.data[offset + 3] !== 0) debris++;
          } else {
            const matte = Math.abs(source.data[offset]! - 32) <= 2 && Math.abs(source.data[offset + 1]! - 32) <= 2 && Math.abs(source.data[offset + 2]! - 42) <= 2;
            if (matte && fitted.data[offset + 3]! > 0) mattePixels++;
            if (fitted.data.subarray(offset, offset + 4).some((value, i) => value !== source.data[offset + i]) && !(matte && fitted.data[offset + 3] === 0)) changed++;
          }
        }
      }
      expect(debris, `${sex}/${file} edge debris`).toBe(0);
      expect(mattePixels, `${sex}/${file} preview matte`).toBeLessThan(12);
      expect(changed, `${sex}/${file} changed boot pixels`).toBe(0);
    }
  }
});
const dirOf = (l: Layer) => l.dir ?? 'doll';

function maxStraightEdge(im: Png): { h: number; v: number } {
  const at = (x: number, y: number) => im.data[(y * im.w + x) * 4 + 3]!;
  let h = 0, v = 0;
  for (let y = 0; y < im.h; y++) {
    let run = 0;
    for (let x = 0; x < im.w; x++) {
      const a = at(x, y);
      const edge = a >= 200 && ((x > 0 && at(x - 1, y) === 0) || (x < im.w - 1 && at(x + 1, y) === 0));
      run = edge ? run + 1 : 0; if (run > h) h = run;
    }
  }
  for (let x = 0; x < im.w; x++) {
    let run = 0;
    for (let y = 0; y < im.h; y++) {
      const a = at(x, y);
      const edge = a >= 200 && ((y > 0 && at(x, y - 1) === 0) || (y < im.h - 1 && at(x, y + 1) === 0));
      run = edge ? run + 1 : 0; if (run > v) v = run;
    }
  }
  return { h, v };
}

/** Canvas-space painted bbox (honours percent box, rotation about ox/oy and clip). */
function contentBox(l: Layer, im: Png, canvas: { w: number; h: number }): { x0: number; y0: number; x1: number; y1: number } {
  const full = isFull(l);
  const ex = full ? 0 : (l.x / 100) * canvas.w, ey = full ? 0 : (l.y / 100) * canvas.h;
  const ew = full ? canvas.w : (l.w / 100) * canvas.w, eh = full ? canvas.h : (l.h / 100) * canvas.h;
  const sx = ew / im.w, sy = eh / im.h;
  const rot = (l.rot ?? 0) * Math.PI / 180, c = Math.cos(rot), sn = Math.sin(rot);
  const ox = ((l.ox ?? 50) / 100) * im.w, oy = ((l.oy ?? 50) / 100) * im.h;
  const qx = ex + ox * sx, qy = ey + oy * sy;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const clip = l.clip;
  for (let y = 0; y < im.h; y += 1) for (let x = 0; x < im.w; x += 1) {
    if (im.data[(y * im.w + x) * 4 + 3]! < 40) continue;
    if (clip && ((x / im.w) * 100 < clip[0] || (x / im.w) * 100 > 100 - clip[1])) continue;
    const dx = (x - ox) * sx, dy = (y - oy) * sy;
    const px = qx + dx * c - dy * sn, py = qy + dx * sn + dy * c;
    if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py;
  }
  return { x0, y0, x1, y1 };
}

/** Painted pixels (step 2) that fall inside a hand rectangle (±3px): a held weapon crosses it. */
function handGripPixels(l: Layer, im: Png, canvas: { w: number; h: number }, a: ReturnType<typeof anchorOf>): number {
  const full = isFull(l);
  const ex = full ? 0 : (l.x / 100) * canvas.w, ey = full ? 0 : (l.y / 100) * canvas.h;
  const ew = full ? canvas.w : (l.w / 100) * canvas.w, eh = full ? canvas.h : (l.h / 100) * canvas.h;
  const sx = ew / im.w, sy = eh / im.h;
  const rot = (l.rot ?? 0) * Math.PI / 180, c = Math.cos(rot), sn = Math.sin(rot);
  const ox = ((l.ox ?? 50) / 100) * im.w, oy = ((l.oy ?? 50) / 100) * im.h;
  const qx = ex + ox * sx, qy = ey + oy * sy;
  const inHand = (px: number, py: number, h: typeof a.handL) => px >= h.left - 3 && px <= h.right + 3 && py >= h.wristY - 4 && py <= h.tipY + 4;
  let n = 0;
  for (let y = 0; y < im.h; y += 2) for (let x = 0; x < im.w; x += 2) {
    if (im.data[(y * im.w + x) * 4 + 3]! < 40) continue;
    if (l.clip && ((x / im.w) * 100 < l.clip[0] || (x / im.w) * 100 > 100 - l.clip[1])) continue;
    const dx = (x - ox) * sx, dy = (y - oy) * sy;
    const px = qx + dx * c - dy * sn, py = qy + dx * sn + dy * c;
    if (inHand(px, py, a.handL) || inHand(px, py, a.handR)) n++;
  }
  return n;
}

/** Layer keys wornDoll pushes for one item in one equipment slot (mirrors src/doll.ts). */
function keysFor(set: DollSet, def: ItemDef): string[] {
  if (def.slot === 4 && set.layers[`boots-l:${def.name}`] && set.layers[`boots-r:${def.name}`]) return [`boots-l:${def.name}`, `boots-r:${def.name}`];
  const k = lookFor(set, def.slot, def.tier, def.name);
  return k ? [k] : [];
}

const GEAR = (ITEMS as readonly ItemDef[]).filter((d) => d.kind === 0 && d.slot >= 0 && d.slot <= 4);

describe('Q151 seamless paperdoll guard', () => {
  it('keeps archive-only geometry outside the playable gear registry', () => {
    const active = [...ITEMS, ...ALL_UNIQUE_ARTIFACTS, ...ACT1_CHRONICLE_UNIQUES];
    expect(SLOT_COUNT).toBe(7);
    expect(active.some(def => def.kind === 0 && def.slot >= SLOT_COUNT)).toBe(false);
    expect(active.some(def => def.name === "Saelen's Marrow-Needle")).toBe(false);
  });
  it('all gear items x 8 bodies resolve to an existing, non-empty layer with the right slot prefix and z-level', () => {
    const bad: string[] = [];
    let checked = 0;
    const alphaCounts = new Map<string, number>();
    const EXPECT_LEVEL: Record<string, number> = { boots: 10, armor: 20, shield: 40, 'offhand-mage': 40, helm: 50, weapon: 60 };
    for (const [cls, female, body] of BODIES) {
      const set = dollSet(cls, female)!;
      for (const def of GEAR) {
        const keys = keysFor(set, def);
        if (!keys.length) { bad.push(`${body} ${def.name}: no layer key`); continue; }
        for (const k of keys) {
          checked++;
          const l = set.layers[k];
          if (!l) { bad.push(`${body} ${def.name}: missing key ${k}`); continue; }
          const slot = dollSlotOf(k);
          const wantSlot = ['weapon', 'shield', 'helm', 'armor', 'boots'][def.slot]!;
          if (!slot) bad.push(`${body} ${def.name}: key ${k} has no LAYER_ORDER slot`);
          const pref = k.split(':')[0]!;
          const want = def.slot === 1 ? /^(shield|offhand-mage)/ : new RegExp(`^${wantSlot}`);
          if (!want.test(pref)) bad.push(`${body} ${def.name}: ${SLOT_NAME[def.slot]} mapped to ${k}`);
          const order = dollLayerOrder(k, set.gripHand);
          const expected = slot === 'gloves' && k.startsWith(`gloves-${set.gripHand[0]}`) ? 65 : EXPECT_LEVEL[slot!];
          if (expected !== undefined && order !== expected) bad.push(`${body} ${def.name}: ${k} order ${order} != ${expected}`);
          const rel = `${dirOf(l)}/${l.file}`;
          if (!existsSync(`${TOWNART}/${rel}`)) { bad.push(`${body} ${def.name}: missing file ${rel}`); continue; }
          let alpha = alphaCounts.get(rel);
          if (alpha === undefined) {
            const im = png(rel);
            alpha = 0;
            for (let i = 3; i < im.data.length; i += 4) if (im.data[i]! > 40) alpha++;
            alphaCounts.set(rel, alpha);
          }
          if (alpha < 60) bad.push(`${body} ${def.name}: empty layer ${rel} alpha=${alpha}`);
        }
      }
      if (dollLayerOrder(`gloves-${set.gripHand[0]}`, set.gripHand) !== 65) bad.push(`${body}: gripping glove is not topmost`);
      if (dollLayerOrder(`gloves-${set.gripHand === 'left' ? 'r' : 'l'}`, set.gripHand) !== 30) bad.push(`${body}: free-hand glove is not at 30`);
    }
    expect(bad).toEqual([]);
    expect(checked).toBe(GEAR.length * BODIES.length);
  });

  it('every referenced layer is clean: no magenta, no rectangular patch, painted content inside the 597x800 canvas', () => {
    const bad: string[] = [];
    const files = new Set<string>();
    for (const [cls, female] of BODIES) {
      const set = dollSet(cls, female)!;
      for (const def of GEAR) for (const k of keysFor(set, def)) {
        const l = set.layers[k]!;
        files.add(`${dirOf(l)}/${l.file}`);
        if (l.armFile) files.add(`${dirOf(l)}/${l.armFile}`);
      }
    }
    // per-distinct (body, key): decode once per body/key pair, not once per item
    for (const [cls, female, body] of BODIES) {
      const set = dollSet(cls, female)!;
      const a = anchorOf(body);
      const seen = new Set<string>();
      for (const def of GEAR) for (const k of keysFor(set, def)) {
        const l = set.layers[k]!;
        const id = `${dirOf(l)}/${l.file}`;
        if (seen.has(id)) continue;
        seen.add(id);
        const im = png(id);
        let mag = 0;
        for (let i = 0; i < im.w * im.h; i++) {
          const r = im.data[i * 4]!, g = im.data[i * 4 + 1]!, b = im.data[i * 4 + 2]!, al = im.data[i * 4 + 3]!;
          if (al > 200 && r > 200 && g < 80 && b > 200) mag++;
        }
        if (mag) bad.push(`${body} ${def.name} ${k}: magenta=${mag}`);
        const box = contentBox(l, im, a.canvas);
        if (box.x0 < -1 || box.y0 < -1 || box.x1 > a.canvas.w + 1 || box.y1 > a.canvas.h + 1) {
          bad.push(`${body} ${def.name} ${k}: content outside canvas (${[box.x0, box.y0, box.x1, box.y1].map(Math.round).join(',')})`);
        }
      }
    }
    for (const rel of files) {
      const im = png(rel);
      const se = maxStraightEdge(im);
      if (se.h > 8 || se.v > 8) bad.push(`${rel}: rectangular patch edges h=${se.h} v=${se.v}`);
    }
    expect(bad).toEqual([]);
    expect(files.size).toBeGreaterThan(40);
  }, 60000);

  it('proportional scale & anchor bounds per slot on all 8 bodies', () => {
    const bad: string[] = [];
    for (const [cls, female, body] of BODIES) {
      const set = dollSet(cls, female)!;
      const a = anchorOf(body);
      for (const def of GEAR) for (const k of keysFor(set, def)) {
        const l = set.layers[k]!;
        const im = png(`${dirOf(l)}/${l.file}`);
        const b = contentBox(l, im, a.canvas);
        const bh = b.y1 - b.y0, bw = b.x1 - b.x0, cx = (b.x0 + b.x1) / 2;
        if (def.slot === 0) {
          // The approved short stiletto and dagger paints are intentionally
          // smaller than the older generic 140px weapon sprites.
          const minHeight = /^melee-(dagger|stiletto)--fit\.png$/.test(l.file) ? 120 : 140;
          if (bh < minHeight || bh > 660) bad.push(`${body} ${def.name}: weapon height ${Math.round(bh)}px outside ${minHeight}..660`);
          if (bw > 340) bad.push(`${body} ${def.name}: weapon width ${Math.round(bw)}px > 340`);
          if (k.includes('bow') || /bow|arbalest/i.test(l.file)) {
            if (!l.armFile || !l.eraserFile) bad.push(`${body} ${def.name}: bow/xbow without arm+eraser (Dual-Z)`);
            if (l.armFile && !existsSync(`${TOWNART}/${dirOf(l)}/${l.armFile}`)) bad.push(`${body} ${def.name}: missing armFile ${l.armFile}`);
          } else {
            const gripPx = handGripPixels(l, im, a.canvas, a);
            if (LEGACY_HANGING_KEYS.includes(k)) {
              // known P0: must still be flagged as legacy (not silently accepted as fixed)
              if (isFull(l) && dirOf(l).startsWith('doll-anchored/')) bad.push(`${body} ${def.name}: ${k} is now anchored — remove from LEGACY_HANGING_KEYS`);
            } else {
              const scaledImplement = dirOf(l).startsWith('doll-anchored/') && /^(staff-|wand-)/.test(l.file) && (l.rot ?? 0) === 0 && l.x >= 0 && l.y >= 0;
              if (!(isFull(l) || scaledImplement) || !dirOf(l).startsWith('doll-anchored/')) bad.push(`${body} ${def.name}: weapon ${k} is not Dual-Z anchored (${dirOf(l)}/${l.file})`);
              // Q82: anchored staff/wand art paints its own gripping hand/forearm (often extended past
              // the hanging-body hand anchor), so the body hand rect does not apply to them.
              const ownPaintedGrip = /^(staff-|wand-)/.test(l.file);
              if (l.paintedSkin && /^melee-.*--fit\.png$/.test(l.file)) {
                // Every current class uses the approved warrior base. Its
                // hanging hand is actually at x=180..221, y=410..444 on the
                // 597×800 canvas; the older per-class anchor points lie farther
                // down/right and previously counted the preview matte as grip.
                let fittedGrip = 0;
                for (let y = 410; y < 445; y++) for (let x = 180; x < 222; x++) {
                  if (im.data[(y * im.w + x) * 4 + 3]! > 100) fittedGrip++;
                }
                if (fittedGrip < 400) bad.push(`${body} ${def.name}: approved hand overlap ${fittedGrip} < 400`);
              } else if (!ownPaintedGrip && gripPx < 50) bad.push(`${body} ${def.name}: grip pixels in hand ${gripPx} < 50 (${dirOf(l)}/${l.file})`);
            }
          }
        } else if (def.slot === 1) {
          if (bh < 90 || bh > 560) bad.push(`${body} ${def.name}: shield height ${Math.round(bh)}px outside 90..560`);
          const overFace = b.y1 > a.head.top && b.y0 < a.head.bottom && cx > a.head.centerX - a.head.width && cx < a.head.centerX + a.head.width;
          if (overFace && bh > 120) bad.push(`${body} ${def.name}: shield covers the head box`);
        } else if (def.slot === 2) {
          if (bh < 30 || bh > 210) bad.push(`${body} ${def.name}: helm height ${Math.round(bh)}px outside 30..210`);
          if (bw < 55 || bw > 210) bad.push(`${body} ${def.name}: helm width ${Math.round(bw)}px outside 55..210`);
          if (b.y0 < -1) bad.push(`${body} ${def.name}: helm leaves the canvas top (${Math.round(b.y0)})`);
          if (Math.abs(cx - a.head.centerX) > a.head.width * 0.3) bad.push(`${body} ${def.name}: helm off-centre (${Math.round(cx)} vs ${a.head.centerX})`);
        } else if (def.slot === 3) {
          if (bh < 300 || bh > 660) bad.push(`${body} ${def.name}: armor height ${Math.round(bh)}px outside 300..660`);
        } else if (def.slot === 4) {
          if (b.y1 < 740) bad.push(`${body} ${def.name}: boots stop at ${Math.round(b.y1)} before the feet`);
          if (b.y0 < 400) bad.push(`${body} ${def.name}: boots start at ${Math.round(b.y0)} above the legs`);
        }
      }
    }
    expect(bad).toEqual([]);
  }, 60000);

  it('legacy hanging melee weapons are a frozen, counted P0 set (no silent growth)', () => {
    let count = 0;
    const sites = new Set<string>();
    for (const [cls, female] of BODIES) {
      const set = dollSet(cls, female)!;
      for (const def of GEAR) {
        if (def.slot !== Slot.Weapon) continue;
        for (const k of keysFor(set, def)) {
          if (LEGACY_HANGING_KEYS.includes(k)) { count++; sites.add(`${def.name} -> ${k}`); }
        }
      }
    }
    expect(sites.size).toBe(LEGACY_HANGING_ITEM_COUNT);
    expect([...sites].sort()).toEqual([]);
    expect(count).toBe(LEGACY_HANGING_ITEM_COUNT * BODIES.length);
    // and every one of those keys is really the legacy percent-box art (the reason it is P0)
    for (const k of LEGACY_HANGING_KEYS) {
      for (const body of ['warrior-m', 'warrior-f']) {
        const l = rawTables[body]![k]!;
        expect(isFull(l), `${body} ${k}`).toBe(false);
        expect(dirOf(l)).toBe('doll-new');
      }
    }
  });

  it('all boots/armors/shields/helms/focus items use the anchored 597x800 pipeline (no legacy pct boxes)', () => {
    const bad: string[] = [];
    for (const [cls, female, body] of BODIES) {
      const set = dollSet(cls, female)!;
      for (const def of GEAR) {
        if (![Slot.Armor, Slot.Boots, Slot.Helm, Slot.Shield].includes(def.slot as 1 | 2 | 3 | 4)) continue;
        for (const k of keysFor(set, def)) {
          const l = set.layers[k]!;
          if (def.slot === Slot.Shield && k.startsWith('offhand-mage')) continue; // legacy offhand sprites: P2, still anchored to free hand
          if (!isFull(l) || !dirOf(l).startsWith('doll-anchored/')) bad.push(`${body} ${def.name}: ${k} -> ${dirOf(l)}/${l.file}`);
        }
      }
    }
    expect(bad).toEqual([]);
  });

  it('Scholar Hat / Wizard Hat / Diadem stay inside the canvas and on the head', () => {
    for (const [cls, female, body] of BODIES) {
      const set = dollSet(cls, female)!;
      const a = anchorOf(body);
      for (const name of ['Scholar Hat', 'Wizard Hat', 'Archmage Diadem', 'Leather Cap']) {
        const key = lookFor(set, Slot.Helm, 3, name)!;
        const l = set.layers[key]!;
        const b = contentBox(l, png(`${dirOf(l)}/${l.file}`), a.canvas);
        expect(b.y0, `${body} ${name} top`).toBeGreaterThanOrEqual(-0.5);
        expect(b.y1, `${body} ${name} bottom`).toBeGreaterThan(a.head.top + 20);
        expect(b.y1, `${body} ${name} not over the mouth`).toBeLessThan(a.head.bottom + 45);
        expect(Math.abs((b.x0 + b.x1) / 2 - a.head.centerX), `${body} ${name} centred`).toBeLessThan(a.head.width * 0.3);
      }
    }
  });

  it('WIRE3: every helm item and the two remaining legacy melee uniques resolve to fitted anchored layers', () => {
    const bad: string[] = [];
    for (const [cls, female, body] of BODIES) {
      const set = dollSet(cls, female)!;
      const a = anchorOf(body);
      for (const def of GEAR.filter((d) => d.slot === Slot.Helm)) {
        const k = lookFor(set, def.slot, def.tier, def.name)!;
        const l = set.layers[k]!;
        const rel = `${dirOf(l)}/${l.file}`;
        if (!isFull(l) || !dirOf(l).startsWith('doll-anchored/')) bad.push(`${body} ${def.name}: helm not anchored (${rel})`);
        if (!/^helm-.*--fit\.png$/.test(l.file)) bad.push(`${body} ${def.name}: helm file ${rel}`);
        if (!existsSync(`${TOWNART}/${rel}`)) { bad.push(`${body} ${def.name}: missing ${rel}`); continue; }
        const im = png(rel);
        if (im.w !== 597 || im.h !== 800) bad.push(`${body} ${def.name}: ${rel} dims ${im.w}x${im.h}`);
        const b = contentBox(l, im, a.canvas);
        if (b.y0 < -1 || b.x0 < -1 || b.x1 > a.canvas.w + 1 || b.y1 > a.canvas.h + 1) bad.push(`${body} ${def.name}: helm outside canvas`);
        if (Math.abs((b.x0 + b.x1) / 2 - a.head.centerX) > a.head.width * 0.3) bad.push(`${body} ${def.name}: helm off-centre`);
        if (b.y1 < a.head.top + 20 || b.y1 > a.head.bottom + 45) bad.push(`${body} ${def.name}: helm off the head`);
      }
      for (const name of ["Colossus of the Fallen Dynasty", "Blood-Drinker's Crescent"]) {
        const k = lookFor(set, Slot.Weapon, 5, name)!;
        const l = set.layers[k]!;
        const rel = `${dirOf(l)}/${l.file}`;
        if (!isFull(l) || !dirOf(l).startsWith('doll-anchored/') || !/^melee-.*--fit\.png$/.test(l.file)) bad.push(`${body} ${name}: melee not anchored (${rel})`);
        if (!existsSync(`${TOWNART}/${rel}`)) { bad.push(`${body} ${name}: missing ${rel}`); continue; }
        const im = png(rel);
        if (im.w !== 597 || im.h !== 800) bad.push(`${body} ${name}: ${rel} dims ${im.w}x${im.h}`);
        let grip = 0;
        for (let y = 410; y < 445; y++) for (let x = 180; x < 222; x++) if (im.data[(y * im.w + x) * 4 + 3]! > 100) grip++;
        if (grip < 400) bad.push(`${body} ${name}: fitted hand overlap ${grip} < 400`);
      }
    }
    expect(bad).toEqual([]);
  }, 60000);

  it('runtime: every item composes on every body and full outfits keep boots < armor < shield/offhand < helm < weapon', () => {
    const prevDoc = globalThis.document;
    type Made = { className: string; src: string; alt: string; style: { cssText: string }; dataset: Record<string, string>; children: Made[]; append(...n: Made[]): void };
    const made: Made[] = [];
    const makeEl = (): Made => {
      const el: Made = { className: '', src: '', alt: '', style: { cssText: '' }, dataset: {}, children: [], append(...n: Made[]) { el.children.push(...n); } };
      made.push(el);
      return el;
    };
    (globalThis as unknown as { document: unknown }).document = { createElement: makeEl };
    const existsSrc = (src: string) => existsSync(`public/${src.replace(/^\/+/, '')}`);
    const bad: string[] = [];
    try {
      for (const [cls, female, body] of BODIES) {
        const set = dollSet(cls, female)!;
        // 1) every item individually
        for (const def of GEAR) {
          const eq = Array<number>(7).fill(-1);
          eq[def.slot] = 1;
          made.length = 0;
          const box = wornDoll(set, (s) => (eq[s] === 1 ? def : undefined), '/');
          const imgs = made.filter((e) => e.className === 'doll-layer');
          if (imgs.length < 1) { bad.push(`${body} ${def.name}: no layer image`); continue; }
          const keys = keysFor(set, def);
          const wantImgs = keys.length + keys.filter((k) => set.layers[k]?.armFile).length;
          if (imgs.length !== wantImgs) bad.push(`${body} ${def.name}: ${imgs.length} images, expected ${wantImgs}`);
          for (const im of imgs) if (!existsSrc(im.src)) bad.push(`${body} ${def.name}: broken src ${im.src}`);
          for (const im of made) if (im.style.cssText.includes('filter:')) bad.push(`${body} ${def.name}: approved painting tinted (${im.src})`);
          if (box.children.length < 2) bad.push(`${body} ${def.name}: doll has no base+layers`);
        }
        // 2) full outfits (real item names from the registry)
        const outfits: Array<[string, Array<[number, string]>]> = [
          ['bare', []],
          ['plate', [[3, 'Plate Armor'], [4, 'Leather Boots'], [2, 'Iron Helm']]],
          ['melee+shield', [[0, 'Iron Sword'], [1, 'Wooden Buckler'], [3, 'Plate Armor'], [4, 'Leather Boots'], [2, 'Steel Basinet']]],
          ['bow', [[0, 'Ash Shortbow'], [3, 'Studded Leather Armor'], [4, 'Swift Boots'], [2, 'Leather Cap']]],
          ['bow+shield', [[0, 'Ash Shortbow'], [1, 'Steel Kite Shield'], [3, 'Chain Mail']]],
          ['mage', [[0, 'Oak Staff'], [1, 'Novice Glass Focus'], [3, 'Mage Robe'], [4, 'Scholar Slippers'], [2, 'Wizard Hat']]],
        ];
        for (const [label, parts] of outfits) {
          const eq = Array<number>(7).fill(-1);
          const bySlot = new Map<number, { name: string; tier: number }>();
          for (const [s, name] of parts) {
            const id = itemId(name);
            if (id < 0) { bad.push(`unknown test item ${name}`); continue; }
            eq[s] = id;
            const d = getItemDef(id)!;
            bySlot.set(s, d);
          }
          made.length = 0;
          wornDoll(set, (s) => bySlot.get(s), '/');
          const layers = made.filter((e) => e.className === 'doll-layer');
          if (label === 'bare') { if (layers.length !== 0) bad.push(`${body} bare: ${layers.length} layers`); continue; }
          const hasOff = bySlot.has(1);
          const orders = layers.map((e) => e.src.includes('--arm.png') ? (hasOff ? 41 : 15) : dollLayerOrder(layerKeyOf(e.src, set), set.gripHand));
          for (let i = 1; i < orders.length; i++) if (orders[i]! < orders[i - 1]!) bad.push(`${body} ${label}: layer order not sorted (${orders.join(',')})`);
          for (const l of layers) if (!existsSrc(l.src)) bad.push(`${body} ${label}: broken src ${l.src}`);
          const srcs = layers.map((e) => e.src);
          for (const layer of made) if (layer.style.cssText.includes('filter:')) bad.push(`${body} ${label}: approved painting tinted (${layer.src})`);
          if (bySlot.has(3) && bySlot.has(2)) {
            const armorIdx = srcs.findIndex((s) => s.includes('/doll-anchored/') && (s.includes('/armor--') || s.includes('/robe-')));
            const helmIdx = srcs.findIndex((s) => /\/helm-[^/]+--fit\.png$/.test(s));
            const weaponIdx = srcs.map((s, i) => (s.includes('/melee-') || s.includes('weapon--') || s.includes('--front.png') || s.includes('staff-') || s.includes('wand-') || s.includes('spear-') ? i : -1)).filter((i) => i >= 0).pop() ?? -1;
            if (armorIdx >= 0 && helmIdx >= 0 && !(armorIdx < helmIdx)) bad.push(`${body} ${label}: armor ${armorIdx} not under helm ${helmIdx}`);
            if (weaponIdx >= 0 && helmIdx >= 0 && !(weaponIdx > helmIdx)) bad.push(`${body} ${label}: weapon ${weaponIdx} not over helm ${helmIdx}`);
          }
          if (label === 'bow' || label === 'bow+shield') {
            const base = made.find((e) => e.className === '' && e.src.includes('/townart/'));
            if (!base || !/_(left|right|both)_arm(?:_bow_fit)?_cutout\.png$/.test(base.src)) bad.push(`${body} ${label}: base not swapped for arm cutout (${base?.src})`);
          }
          if (label === 'bow+shield') {
            const shieldAt = srcs.findIndex((s) => s.includes('shield-kite-guard'));
            const armAt = srcs.findIndex((s) => s.includes('--arm.png'));
            const frontAt = srcs.findIndex((s) => s.includes('--front.png'));
            if (!(shieldAt >= 0 && armAt > shieldAt && frontAt > armAt)) bad.push(`${body} bow+shield: shield ${shieldAt} arm ${armAt} front ${frontAt}`);
          }
        }
      }
    } finally {
      (globalThis as unknown as { document: unknown }).document = prevDoc;
    }
    expect(bad).toEqual([]);
  }, 60000);

  it('mapping <-> icon: every gear item has an approved icon file and weapon families match their doll layer key', () => {
    const bad: string[] = [];
    for (const def of GEAR) {
      const icon = iconForItemDef(def);
      if (!icon || !existsSync(`public/${icon}`)) bad.push(`${def.name}: icon ${icon} missing`);
      if (icon === 'itemicons/sh-material.png') bad.push(`${def.name}: gear fell back to material placeholder`);
      if (def.slot !== Slot.Weapon) continue;
      for (const [, , body] of BODIES.slice(0, 2)) {
        const set = dollSet(body === 'warrior-f' ? 0 : 0, false)!;
        const key = lookFor(set, def.slot, def.tier, def.name)!;
        const fam = /^weapon-(axe|mace|dagger|spear|bow)$/.exec(key)?.[1];
        if (fam) {
          const wk = weaponKind(def.name);
          if (fam !== 'bow' && wk !== fam) bad.push(`${def.name}: key ${key} but weaponKind=${wk}`);
          if (fam === 'bow' && !(wk === 'bow' || /bow|arbalest/i.test(key))) bad.push(`${def.name}: key ${key} but weaponKind=${wk}`);
        }
      }
    }
    // Authored base names now resolve to the fitted layer while preserving the
    // semantic weapon family used by the rest of the item UI.
    const set = dollSet(0, false)!;
    expect(lookFor(set, Slot.Weapon, 1, 'Spiked Cudgel')).toBe('weapon:Spiked Cudgel');
    expect(lookFor(set, Slot.Weapon, 2, 'Bearded Battleaxe')).toBe('weapon:Bearded Battleaxe');
    expect(lookFor(set, Slot.Weapon, 4, 'Steel Warhammer')).toBe('weapon:Steel Warhammer');
    expect(lookFor(set, Slot.Weapon, 4, 'Adamantium Needle')).toBe('weapon:Adamantium Needle');
    expect(lookFor(set, Slot.Weapon, 3, 'Flamberge')).toBe('weapon:Flamberge');
    expect(weaponKind('Spiked Cudgel')).toBe('mace');
    expect(weaponKind('Bearded Battleaxe')).toBe('axe');
    expect(weaponKind('Adamantium Needle')).toBe('dagger');
    expect(lookFor(set, Slot.Weapon, 5, 'Windpiercer Greatbow')).toBe('weapon:Windpiercer Greatbow');
    expect(bad).toEqual([]);
  });

  it('live equip effect: only changed slots animate in, flash overlay is pointer-transparent, no-op without changes', () => {
    const anims: Array<{ keyframes: unknown[]; opts: Record<string, unknown> }> = [];
    const layer = (slot: number) => ({
      dataset: { layer: String(slot) },
      animate: vi.fn((keyframes: unknown[], opts: Record<string, unknown>) => { anims.push({ keyframes, opts }); return { addEventListener() {}, cancel() {} }; }),
    });
    const layers = [layer(0), layer(1), layer(2), layer(3), layer(4)];
    const appended: Array<{ className: string; style: { cssText: string }; animate: ReturnType<typeof vi.fn> }> = [];
    const box = {
      classList: { add: vi.fn() },
      querySelectorAll: (sel: string) => { const m = /data-layer="(\d+)"/.exec(sel); return m ? layers.filter((l) => l.dataset.layer === m[1]) : []; },
      append: (el: { className: string; style: { cssText: string }; animate: ReturnType<typeof vi.fn> }) => { appended.push(el); },
    };
    const prevDoc = globalThis.document;
    (globalThis as unknown as { document: unknown }).document = {
      createElement: () => {
        const el = { className: '', style: { cssText: '' }, setAttribute() {}, remove: vi.fn(), animate: vi.fn(() => ({ addEventListener(_e: string, cb: () => void) { cb(); } })) };
        return el;
      },
    };
    try {
      // equip a helm (slot 2): only [data-layer="2"] animates, plus one flash overlay
      expect(dollSwapEffect(box as unknown as HTMLElement, [-1, -1, -1, -1, -1], [-1, -1, 11, -1, -1])).toBe(true);
      expect(anims).toHaveLength(1);
      expect(anims[0]!.keyframes).toHaveLength(3);
      expect((anims[0]!.opts as { delay: number }).delay).toBe(0);
      expect(anims[0]!.opts.duration).toBeGreaterThanOrEqual(250);
      expect(appended).toHaveLength(1);
      expect(appended[0]!.className).toBe('doll-swap-flash');
      expect(appended[0]!.style.cssText).toContain('pointer-events:none');
      expect(box.classList.add).toHaveBeenCalledWith('doll-swap');
      anims.length = 0; appended.length = 0;
      // swap several slots in one go: changed slots in ascending order, staggered delays
      expect(dollSwapEffect(box as unknown as HTMLElement, [-1, -1, 11, -1, -1], [-1, 22, -1, 11, 33])).toBe(true);
      expect(anims).toHaveLength(4);
      expect(anims[0]!.opts.delay).toBe(0);
      expect((anims[1]!.opts as { delay: number }).delay).toBeGreaterThan(0);
      anims.length = 0; appended.length = 0;
      // unchanged equipment: nothing animates and no flash is mounted
      expect(dollSwapEffect(box as unknown as HTMLElement, [-1, 22, -1, 11, 33], [-1, 22, -1, 11, 33])).toBe(false);
      expect(anims).toHaveLength(0);
      expect(appended).toHaveLength(0);
      // static guard: the live UI wires the effect after every rebuild (sheet + shop try-on)
      const heroui = readFileSync('src/heroui.ts', 'utf8');
      const townui = readFileSync('src/townui.ts', 'utf8');
      expect(heroui).toContain('dollSwapEffect(art, prevDoll.eq, eqNow)');
      expect(townui).toContain('dollSwapEffect(art, prevDoll.eq, eqEff)');
    } finally {
      (globalThis as unknown as { document: unknown }).document = prevDoc;
    }
  });
});

/** Reverse map a rendered layer src back to its doll-layers key (for paint-order assertions). */
function layerKeyOf(src: string, set: DollSet): string {
  const hit = Object.entries(set.layers).find(([, l]) => src.endsWith(`/${l.dir ?? 'doll'}/${l.file}`) || (l.cutFile && src.endsWith(`/${l.dir ?? 'doll'}/${l.cutFile}`)) || (l.bowCutFile && src.endsWith(`/${l.dir ?? 'doll'}/${l.bowCutFile}`)) || (l.armFile && src.endsWith(`/${l.dir ?? 'doll'}/${l.armFile}`)) || Object.values(l.legCutFiles ?? {}).some((f) => src.endsWith(`/${l.dir ?? 'doll'}/${f}`)) || Object.values(l.legCutCutFiles ?? {}).some((f) => src.endsWith(`/${l.dir ?? 'doll'}/${f}`)));
  return hit ? hit[0] : 'weapon';
}
