import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { buildDoll, dollSet, dollLayerOrder } from '../src/doll';

const TOWNART = 'public/townart';
type L = { dir?: string; file: string; armFile?: string; eraserFile?: string; rot?: number; x: number; y: number; w: number; h: number };
const layers = JSON.parse(readFileSync('src/doll-layers.json', 'utf8')) as Record<string, Record<string, L>>;

const BODIES = ['warrior-m', 'warrior-f', 'mage-m', 'mage-f', 'archer-m', 'archer-f', 'necromancer-m', 'necromancer-f'];
const BOW_KEYS = ['weapon-bow', 'weapon:Ash Shortbow', 'weapon:Recurve Bow', 'weapon:Composite War Bow', 'weapon:Windpiercer Greatbow',
  'weapon:Alder-Limb Flatbow', 'weapon:Fen-Reed Longbow', 'weapon:Salt-Backed Horn Bow', 'weapon:Cliff-Gale Selfbow',
  'weapon:Ash-Spire Warbow', 'weapon:Waxed Fen-Yew Bow', 'weapon:Toll-Post Ash Shortbow', 'weapon:Shark-Skin Composite Bow', 'weapon:Alder Flatbow',
  "weapon:Fen-Poacher's Yew", 'weapon:Bracken Wind-Reader', "weapon:Tax-Collector's Recurve", 'weapon:Gale-Rigging Composite',
  'weapon:Willow-Creek String', 'weapon:Sedge-Bank Recurve', 'weapon:Ember-Glass Windpiercer', 'weapon:Ash-Draft Greatbow',
  'weapon:Caldera Glass Greatbow', 'weapon:Salt-Mirage Longbow'];
const XBOW_KEYS = ['weapon:Heavy Arbalest', 'weapon:Latched Poacher Prod', 'weapon:Bridge-Watch Latchet', 'weapon:Salt-Bed Gastraphetes',
  'weapon:Cranequin Sea-Arbalest', 'weapon:Slag-Spring Repeater', 'weapon:Customs-Tower Steel Arbalest', 'weapon:Toll-Tower Prod',
  'weapon:Harborwall Winch-Arbalest'];
const ALL_WEAPONS: Array<[string, 'bow' | 'xbow']> = [...BOW_KEYS.map((k) => [k, 'bow'] as [string, 'bow']), ...XBOW_KEYS.map((k) => [k, 'xbow'] as [string, 'xbow'])];
const BOW_MAX_H = 464;  // <= 58% of the 800px canvas
const XBOW_MAX_H = 240; // <= 30% of the canvas

function decodePng(rel: string): { data: Uint8Array; w: number; h: number } {
  const buf = readFileSync(`${TOWNART}/${rel}`);
  let pos = 8, w = 0, h = 0;
  const idat: Buffer[] = [];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.toString('ascii', pos + 4, pos + 8);
    const chunk = buf.subarray(pos + 8, pos + 8 + len);
    if (type === 'IHDR') { w = chunk.readUInt32BE(0); h = chunk.readUInt32BE(4); }
    else if (type === 'IDAT') idat.push(chunk);
    pos += 12 + len;
  }
  const raw = inflateSync(Buffer.concat(idat));
  const bpp = 4, stride = w * bpp;
  const out = new Uint8Array(w * h * bpp);
  for (let y = 0; y < h; y++) {
    const filter = raw[y * (stride + 1)]!;
    const row = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    const cur = out.subarray(y * stride, (y + 1) * stride);
    const prev = y > 0 ? out.subarray((y - 1) * stride, y * stride) : null;
    for (let i = 0; i < stride; i++) {
      const a = i >= bpp ? cur[i - bpp]! : 0;
      const b = prev ? prev[i]! : 0;
      const c = prev && i >= bpp ? prev[i - bpp]! : 0;
      let v = row[i]!;
      if (filter === 1) v = (v + a) & 255;
      else if (filter === 2) v = (v + b) & 255;
      else if (filter === 3) v = (v + ((a + b) >> 1)) & 255;
      else if (filter === 4) {
        const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
        v = (v + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c)) & 255;
      }
      cur[i] = v;
    }
  }
  return { data: out, w, h };
}

type Png = { data: Uint8Array; w: number; h: number };
const cache = new Map<string, Png>();
function png(rel: string): Png {
  if (!cache.has(rel)) cache.set(rel, decodePng(rel));
  return cache.get(rel)!;
}

function bboxOfAlpha(im: Png, thr = 16): { x0: number; y0: number; x1: number; y1: number; count: number } {
  let x0 = im.w, y0 = im.h, x1 = -1, y1 = -1, count = 0;
  for (let y = 0; y < im.h; y++) for (let x = 0; x < im.w; x++) {
    if (im.data[(y * im.w + x) * 4 + 3]! > thr) {
      count++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
  }
  return { x0, y0, x1, y1, count };
}

function maxStraightEdge(im: Png, vertical: boolean): number {
  const at = (x: number, y: number) => im.data[(y * im.w + x) * 4 + 3]!;
  let best = 0;
  if (vertical) {
    for (let x = 0; x < im.w; x++) {
      let run = 0;
      for (let y = 0; y < im.h; y++) {
        const a = at(x, y);
        const nb = (y > 0 ? at(x, y - 1) : 0) || (y < im.h - 1 ? at(x, y + 1) : 0);
        const edge = a >= 200 && (nb === 0 || (y > 0 && at(x, y - 1) === 0) || (y < im.h - 1 && at(x, y + 1) === 0));
        run = edge ? run + 1 : 0;
        if (run > best) best = run;
      }
    }
  } else {
    for (let y = 0; y < im.h; y++) {
      let run = 0;
      for (let x = 0; x < im.w; x++) {
        const a = at(x, y);
        const edge = a >= 200 && ((x > 0 && at(x - 1, y) === 0) || (x < im.w - 1 && at(x + 1, y) === 0));
        run = edge ? run + 1 : 0;
        if (run > best) best = run;
      }
    }
  }
  return best;
}

function countMagenta(im: Png): number {
  let n = 0;
  for (let i = 0; i < im.w * im.h; i++) {
    const r = im.data[i * 4]!, g = im.data[i * 4 + 1]!, b = im.data[i * 4 + 2]!, a = im.data[i * 4 + 3]!;
    if (a > 200 && r > 200 && g < 80 && b > 200) n++;
  }
  return n;
}

describe('Q29b bow/crossbow scale, connection and full-configuration guard', () => {
  it('every bow/crossbow weapon key in all 8 bodies is Dual-Z anchored (arm, eraser, anchored dir, rot 0)', () => {
    const missing: string[] = [];
    for (const body of BODIES) {
      const L = layers[body]!;
      for (const [key, kind] of ALL_WEAPONS) {
        const l = L[key];
        if (!l) { missing.push(`${body} ${key} missing key`); continue; }
        if (!(l.dir ?? '').startsWith('doll-anchored/')) missing.push(`${body} ${key} dir=${l.dir}`);
        if (!l.file.endsWith('--front.png')) missing.push(`${body} ${key} file=${l.file}`);
        if (!l.armFile?.endsWith('--arm.png')) missing.push(`${body} ${key} arm=${l.armFile}`);
        const er = kind === 'bow' ? '_left_arm_eraser.png' : '_right_arm_eraser.png';
        if (l.eraserFile !== er) missing.push(`${body} ${key} eraser=${l.eraserFile}`);
        if ((l.rot ?? 0) !== 0) missing.push(`${body} ${key} rot=${l.rot}`);
        if (!(l.x === 0 && l.y === 0 && l.w === 100 && l.h === 100)) missing.push(`${body} ${key} not full canvas`);
        for (const f of [l.file, l.armFile, l.eraserFile!]) if (!existsSync(`${TOWNART}/${l.dir}/${f}`)) missing.push(`${body} ${key} file missing ${f}`);
        const cut = kind === 'bow' ? '_left_arm_cutout.png' : '_right_arm_cutout.png';
        if (!existsSync(`${TOWNART}/${l.dir}/${cut}`)) missing.push(`${body} ${key} cutout missing ${cut}`);
      }
    }
    expect(missing).toEqual([]);
  });

  it('proportional scale: bows <= 58% of the canvas (464px), crossbows <= 30% (240px), none reaches the ground', () => {
    const bad: string[] = [];
    for (const body of BODIES) {
      for (const [key, kind] of ALL_WEAPONS) {
        const l = layers[body]![key]!;
        const im = png(`${l.dir}/${l.file}`);
        const bb = bboxOfAlpha(im, 16);
        const h = bb.y1 - bb.y0 + 1;
        const maxH = kind === 'bow' ? BOW_MAX_H : XBOW_MAX_H;
        const minH = kind === 'bow' ? 300 : 180;
        if (h > maxH || h < minH) bad.push(`${body} ${key} ${kind} height=${h} (allowed ${minH}..${maxH})`);
        if (bb.y1 > 640) bad.push(`${body} ${key} bottom=${bb.y1} reaches the ground`);
        if (bb.x1 - bb.x0 + 1 > 300) bad.push(`${body} ${key} width=${bb.x1 - bb.x0 + 1}`);
      }
    }
    expect(bad).toEqual([]);
  }, 60000);

  it('complete weapon silhouette: every bow/crossbow front keeps both limbs/tips/string (no cut lower limb, no fragmented arc)', () => {
    const bad: string[] = [];
    const stems = new Map<string, { dir: string; stem: string; kind: 'bow' | 'xbow'; keys: string[] }>();
    for (const body of BODIES) for (const [key, kind] of ALL_WEAPONS) {
      const l = layers[body]![key]!;
      const id = `${l.dir}/${l.file}`;
      if (!stems.has(id)) stems.set(id, { dir: l.dir!, stem: l.file.replace(/--front\.png$/, ''), kind, keys: [] });
      stems.get(id)!.keys.push(`${body}:${key}`);
    }
    for (const { dir, stem, kind, keys } of stems.values()) {
      const im = png(`${dir}/${stem}--front.png`);
      const { w, h: H } = im;
      const m = new Uint8Array(w * H);
      let count = 0, x0 = w, y0 = H, x1 = -1, y1 = -1;
      for (let y = 0; y < H; y++) for (let x = 0; x < w; x++) {
        if (im.data[(y * w + x) * 4 + 3]! > 16) {
          m[y * w + x] = 1; count++;
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
      }
      const bh = y1 - y0 + 1;
      // 1) largest 8-connected silhouette component must hold nearly all weapon pixels (a broken
      //    lower limb/string detaches into small fragments -> main drops)
      const seen = new Uint8Array(w * H);
      let best = 0;
      const stack: number[] = [];
      for (let i = 0; i < m.length; i++) {
        if (!m[i] || seen[i]) continue;
        let n = 0; seen[i] = 1; stack.push(i);
        while (stack.length) {
          const j = stack.pop()!; n++;
          const jx = j % w, jy = (j / w) | 0;
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
            const nx = jx + dx, ny = jy + dy;
            if (nx < 0 || nx >= w || ny < 0 || ny >= H) continue;
            const k = ny * w + nx;
            if (m[k] && !seen[k]) { seen[k] = 1; stack.push(k); }
          }
        }
        if (n > best) best = n;
      }
      const mainShare = count ? best / count : 0;
      // 2) solid alpha through the lower quarter of the bbox (lower limb/tip/prod must be present,
      //    not eaten away into transparent gaps)
      const yLow = y0 + Math.floor(bh * 0.75);
      let rowsWith = 0;
      const rowsTot = y1 - yLow + 1;
      for (let y = yLow; y <= y1; y++) {
        let n = 0;
        for (let x = x0; x <= x1; x++) if (m[y * w + x]) n++;
        if (n >= 3) rowsWith++;
      }
      const lowCover = rowsWith / rowsTot;
      // 3) a bow stave is ~19-40px of alpha per px of height; a hollowed-out front falls below 18
      const pxPerHeight = count / bh;
      if (mainShare < 0.95 || lowCover < 0.9 || (kind === 'bow' && pxPerHeight < 18)) {
        bad.push(`${dir}/${stem} kind=${kind} main=${mainShare.toFixed(2)} lowCover=${lowCover.toFixed(2)} pxPerH=${pxPerHeight.toFixed(1)} (${keys[0]})`);
      }
    }
    expect(bad).toEqual([]);
  }, 90000);

  it('organic contours: no rectangular blocks/patch in any bow/crossbow arm or front, no magenta, no shoulder patch in front', () => {
    const bad: string[] = [];
    const stems = new Map<string, { dir: string; stem: string; kind: 'bow' | 'xbow' }>();
    for (const body of BODIES) for (const [key, kind] of ALL_WEAPONS) {
      const l = layers[body]![key]!;
      stems.set(`${l.dir}/${l.file}`, { dir: l.dir!, stem: l.file.replace(/--front\.png$/, ''), kind });
    }
    for (const { dir, stem, kind } of stems.values()) {
      for (const suf of ['--arm.png', '--front.png']) {
        const im = png(`${dir}/${stem}${suf}`);
        const he = maxStraightEdge(im, false), ve = maxStraightEdge(im, true);
        if (he > 6 || ve > 6) bad.push(`${dir}/${stem}${suf} straight edges h=${he} v=${ve}`);
        const mag = countMagenta(im);
        if (mag > 0) bad.push(`${dir}/${stem}${suf} magenta=${mag}`);
      }
      // the old rectangular shoulder/arm patch lived in the front layer; the front only holds the
      // bow art + gripping hand, so the torso/shoulder box above the hand may contain only thin
      // bow/string strokes (never a wide solid block: max horizontal alpha run <= 16px)
      const fr = png(`${dir}/${stem}--front.png`);
      const box = kind === 'bow' ? { x0: 360, x1: 410, y0: 250, y1: 335 } : { x0: 200, x1: 246, y0: 250, y1: 330 };
      let widestRun = 0, leak = 0;
      for (let y = box.y0; y <= box.y1; y++) {
        let run = 0;
        for (let x = box.x0; x <= box.x1; x++) {
          if (fr.data[(y * fr.w + x) * 4 + 3]! > 8) { leak++; run++; if (run > widestRun) widestRun = run; } else run = 0;
        }
      }
      if (widestRun > 16 || leak > 250) bad.push(`${dir}/${stem} shoulder-box block run=${widestRun} px=${leak}`);
    }
    expect(bad).toEqual([]);
  }, 90000);

  it('arm join is hole-free at the cutout cut row (no background seam / rectangle at biceps or armpit)', () => {
    const bad: string[] = [];
    const checked = new Set<string>();
    for (const body of ['warrior-m', 'warrior-f']) {
      const sex = body.slice(-1);
      const base = png(`doll-new/${body}-base.png`);
      const cuts = {
        bow: png(`doll-anchored/${sex}/_left_arm_cutout.png`),
        xbow: png(`doll-anchored/${sex}/_right_arm_cutout.png`),
      };
      for (const [key, kind] of ALL_WEAPONS) {
        const l = layers[body]![key]!;
        const id = `${l.dir}/${l.armFile}`;
        if (checked.has(id)) continue;
        checked.add(id);
        const arm = png(id);
        const front = png(`${l.dir}/${l.file}`);
        const cut = l.armFile?.endsWith('--fit--arm.png') && kind === 'bow'
          ? png(`doll-anchored/${sex}/_left_arm_bow_fit_cutout.png`)
          : cuts[kind];
        // top row of the removed hanging base arm on this side
        let cutRow = -1;
        for (let y = 240; y < 400 && cutRow < 0; y++) {
          for (let x = 150; x < 460; x++) {
            if (base.data[(y * base.w + x) * 4 + 3]! > 128 && cut.data[(y * cut.w + x) * 4 + 3]! < 16) { cutRow = y; break; }
          }
        }
        if (cutRow < 0) { bad.push(`${id} no cut row found`); continue; }
        for (let y = cutRow; y <= cutRow + 6; y++) {
          // arm span on this row from the arm layer
          let ax0 = 999, ax1 = -1;
          for (let x = 0; x < arm.w; x++) if (arm.data[(y * arm.w + x) * 4 + 3]! > 16) { if (x < ax0) ax0 = x; if (x > ax1) ax1 = x; }
          if (ax1 < 0) { bad.push(`${id} arm empty at y=${y}`); continue; }
          for (let x = ax0; x <= ax1; x++) {
            const i = (y * base.w + x) * 4 + 3;
            if (base.data[i]! > 128 && cut.data[i]! < 16) {
              const covered = arm.data[i]! > 16 || front.data[i]! > 16;
              if (!covered) { bad.push(`${id} hole at cut row y=${y} x=${x}`); break; }
            }
          }
        }
      }
    }
    expect(bad).toEqual([]);
  }, 90000);

  it('runtime: every bow/crossbow key renders in order for all 8 bodies (arm under armour, hand/bow over, arm over shield)', () => {
    const prevDoc = globalThis.document;
    const made: Array<{ className: string; src: string; style: { cssText: string }; dataset: Record<string, string> }> = [];
    const makeEl = () => {
      const el = { className: '', src: '', alt: '', style: { cssText: '' }, dataset: {} as Record<string, string>, children: [] as unknown[], append() {}, querySelectorAll: () => [] };
      made.push(el);
      return el;
    };
    (globalThis as unknown as { document: unknown }).document = { createElement: makeEl };
    try {
      const bad: string[] = [];
      for (const body of BODIES) {
        const female = body.endsWith('-f');
        const cls = body.startsWith('warrior') ? 0 : body.startsWith('mage') ? 1 : body.startsWith('archer') ? 2 : 3;
        const set = dollSet(cls, female)!;
        for (const [key, kind] of ALL_WEAPONS) {
          made.length = 0;
          buildDoll(set, [key, 'armor:Plate Armor', 'shield-kite'], '/');
          const imgs = made.filter((el) => el.className === 'doll-layer').map((el) => el.src);
          const armorAt = imgs.findIndex((s) => s.includes('armor--test-plate'));
          const frontAt = imgs.findIndex((s) => s.includes('--front.png') && s.includes(key.startsWith('weapon:') ? '' : ''));
          const armAt = imgs.findIndex((s) => s.includes('--arm.png'));
          const shieldAt = imgs.findIndex((s) => s.includes('shield-kite-guard.png'));
          if (!(shieldAt >= 0 && armAt > shieldAt && frontAt > armorAt && frontAt > armAt)) {
            bad.push(`${body} ${key} order shield=${shieldAt} arm=${armAt} armor=${armorAt} front=${frontAt}`);
          }
          const base = made.find((el) => el.className === '' && el.src.includes('/townart/'))!;
          // bow + shield both erase the left arm; crossbow (right) + shield (left) erase both
          const fitted = set.layers[key]?.armFile?.endsWith('--fit--arm.png');
          const cutName = kind === 'bow' ? (fitted ? '_left_arm_bow_fit_cutout.png' : '_left_arm_cutout.png') : '_both_arm_cutout.png';
          if (!base.src.endsWith(cutName)) bad.push(`${body} ${key} base=${base.src}`);
          made.length = 0;
          buildDoll(set, [key, 'armor:Plate Armor'], '/');
          const imgs2 = made.filter((el) => el.className === 'doll-layer').map((el) => el.src);
          const armor2 = imgs2.findIndex((s) => s.includes('armor--test-plate.png'));
          const arm2 = imgs2.findIndex((s) => s.includes('--arm.png'));
          const front2 = imgs2.findIndex((s) => s.includes('--front.png'));
          if (!(arm2 >= 0 && arm2 < armor2 && front2 > armor2)) bad.push(`${body} ${key} no-shield order arm=${arm2} armor=${armor2} front=${front2}`);
        }
      }
      expect(bad).toEqual([]);
      // grip glove stays topmost over the weapon for a new extra bow
      const set = dollSet(2, false)!;
      expect(dollLayerOrder('gloves-l', set.gripHand)).toBe(65);
      expect(dollLayerOrder('weapon:Ash-Draft Greatbow', set.gripHand)).toBe(60);
    } finally {
      (globalThis as unknown as { document: unknown }).document = prevDoc;
    }
  }, 30000);
});
