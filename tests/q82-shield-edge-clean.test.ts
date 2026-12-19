import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { buildDoll, dollLayerOrder, dollSet, lookFor } from '../src/doll';
import { ITEMS, isTwoHandedRanged, Slot } from '../src/sim/items';

const TOWNART = 'public/townart';
type L = { dir?: string; file: string; cutFile?: string; eraserFile?: string; armFile?: string; x: number; y: number; w: number; h: number; rot?: number };
const layers = JSON.parse(readFileSync('src/doll-layers.json', 'utf8')) as Record<string, Record<string, L>>;
const BODIES = ['warrior-m', 'warrior-f', 'mage-m', 'mage-f', 'archer-m', 'archer-f', 'necromancer-m', 'necromancer-f'];
const SHIELDS = ['shield-buckler-iron', 'shield-round-wood', 'shield-round-bronze', 'shield-heater-knight', 'shield-kite-guard', 'shield-tower-pavise', 'shield-spiked-barbarian', 'shield-bone-necro'];
const CONVEX = ['shield-heater-knight', 'shield-kite-guard', 'shield-tower-pavise', 'shield-spiked-barbarian', 'shield-bone-necro'];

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

const cache = new Map<string, { data: Uint8Array; w: number; h: number }>();
function png(rel: string) {
  if (!cache.has(rel)) cache.set(rel, decodePng(rel));
  return cache.get(rel)!;
}

function alphaAt(rel: string, x: number, y: number): number {
  const p = png(rel);
  return p.data[(y * p.w + x) * 4 + 3]!;
}

function maxStraightEdge(im: { data: Uint8Array; w: number; h: number }, vertical: boolean): number {
  const at = (x: number, y: number) => im.data[(y * im.w + x) * 4 + 3]!;
  let best = 0;
  if (vertical) {
    for (let x = 0; x < im.w; x++) {
      let run = 0;
      for (let y = 0; y < im.h; y++) {
        const edge = at(x, y) >= 200 && ((y > 0 && at(x, y - 1) === 0) || (y < im.h - 1 && at(x, y + 1) === 0));
        run = edge ? run + 1 : 0;
        if (run > best) best = run;
      }
    }
  } else {
    for (let y = 0; y < im.h; y++) {
      let run = 0;
      for (let x = 0; x < im.w; x++) {
        const edge = at(x, y) >= 200 && ((x > 0 && at(x - 1, y) === 0) || (x < im.w - 1 && at(x + 1, y) === 0));
        run = edge ? run + 1 : 0;
        if (run > best) best = run;
      }
    }
  }
  return best;
}

/** Warm body/leather texture touching the shield silhouette (the old hip/arm strip that used to
 *  hang outside the rim): total px and largest connected component. */
function bodyEdgeMetric(rel: string): { total: number; maxComp: number } {
  const { data, w, h } = png(rel);
  const band = new Uint8Array(w * h);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const a = data[i * 4 + 3]!;
      if (a === 0) continue;
      let near = false;
      for (let dy = -3; dy <= 3 && !near; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const j = (y + dy) * w + (x + dx);
          if (data[j * 4 + 3] === 0) { near = true; break; }
        }
      }
      if (!near) continue;
      const r = data[i * 4]!, g = data[i * 4 + 1]!, b = data[i * 4 + 2]!;
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const sat = Math.max(r, g, b) - Math.min(r, g, b);
      if (sat >= 24 && lum < 125 && r - b > 14 && g < 0.74 * r) band[i] = 1;
    }
  }
  const seen = new Uint8Array(w * h);
  let maxComp = 0, total = 0;
  const q: number[] = [];
  for (let i = 0; i < band.length; i++) {
    if (!band[i] || seen[i]) continue;
    let size = 0;
    seen[i] = 1; q.push(i);
    while (q.length) {
      const k = q.pop()!; size++;
      const x = k % w, y = (k / w) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const j = ny * w + nx;
        if (band[j] && !seen[j]) { seen[j] = 1; q.push(j); }
      }
    }
    total += size;
    if (size > maxComp) maxComp = size;
  }
  return { total, maxComp };
}

function fakeDom() {
  const made: Array<{ className: string; src: string; style: { cssText: string }; dataset: Record<string, string> }> = [];
  const makeEl = () => {
    const el = { className: '', src: '', alt: '', style: { cssText: '' }, dataset: {} as Record<string, string>, children: [] as unknown[], append() {}, querySelectorAll: () => [] };
    made.push(el);
    return el;
  };
  const prev = globalThis.document;
  (globalThis as unknown as { document: unknown }).document = { createElement: makeEl };
  return { made, restore: () => { (globalThis as unknown as { document: unknown }).document = prev; } };
}

describe('Q82 shields on armor and white robes: no body/rim remnants, clean cutouts', () => {
  it('anchored armour/robe layers have a derived cutFile; it only clears the erased-arm mask, leaving 0 remnants', () => {
    const bad: string[] = [];
    let pairs = 0;
    for (const sex of ['m', 'f']) {
      const base = png(`doll-new/warrior-${sex}-base.png`);
      const cut = png(`doll-anchored/${sex}/_left_arm_cutout.png`);
      const removed = new Uint8Array(base.w * base.h);
      for (let i = 0; i < removed.length; i++) removed[i] = base.data[i * 4 + 3]! > 0 && cut.data[i * 4 + 3]! === 0 ? 1 : 0;
      // 2-step (Manhattan) dilation of the removed arm, matching the cutout generator
      const mask = new Uint8Array(removed.length);
      for (let y = 0; y < base.h; y++) for (let x = 0; x < base.w; x++) {
        if (!removed[y * base.w + x]) continue;
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
          if (Math.abs(dx) + Math.abs(dy) > 2) continue;
          const nx = x + dx, ny = y + dy;
          if (nx >= 0 && ny >= 0 && nx < base.w && ny < base.h) mask[ny * base.w + nx] = 1;
        }
      }
      const seenFiles = new Set<string>();
      for (const body of BODIES.filter((b) => b.endsWith(`-${sex}`))) {
        for (const [k, l] of Object.entries(layers[body]!)) {
          if (!(k.startsWith('armor:') || k.startsWith('robe-'))) continue;
          if (l.dir !== `doll-anchored/${sex}` || !/^(armor--|robe-)/.test(l.file)) continue;
          if (seenFiles.has(l.file)) continue;
          seenFiles.add(l.file);
          pairs++;
          if (!l.cutFile) { bad.push(`${body} ${k}: missing cutFile`); continue; }
          const relCut = `${l.dir}/${l.cutFile}`;
          if (!existsSync(`${TOWNART}/${relCut}`)) { bad.push(`${relCut} missing`); continue; }
          const src = png(`${l.dir}/${l.file}`);
          const out = png(relCut);
          let remnant = 0, changed = 0;
          for (let i = 0; i < mask.length; i++) {
            if (mask[i]) {
              if (out.data[i * 4 + 3]! > 0) remnant++;
            } else {
              const sa = src.data[i * 4 + 3]!, oa = out.data[i * 4 + 3]!;
              if (sa !== oa || (sa > 0 && (src.data[i * 4] !== out.data[i * 4] || src.data[i * 4 + 1] !== out.data[i * 4 + 1] || src.data[i * 4 + 2] !== out.data[i * 4 + 2]))) changed++;
            }
          }
          if (remnant > 0) bad.push(`${relCut}: ${remnant} armour px remain inside the erased arm`);
          if (changed > 0) bad.push(`${relCut}: ${changed} px changed outside the erased arm`);
        }
      }
    }
    expect(pairs).toBeGreaterThanOrEqual(26);
    expect(bad).toEqual([]);
  }, 60000);

  it('runtime: wearing a shield swaps every anchored armour/robe to its cutFile in all 8 bodies (sample plate + white robe), order armor < shield', () => {
    const dom = fakeDom();
    try {
      const bad: string[] = [];
      for (const body of BODIES) {
        const female = body.endsWith('-f');
        const cls = body.startsWith('warrior') ? 0 : body.startsWith('mage') ? 1 : body.startsWith('archer') ? 2 : 3;
        const set = dollSet(cls, female)!;
        for (const armor of ['armor:Plate Armor', 'armor:Cloth Robe', 'armor:Mystic Velvet Mantle', 'armor:Chain Mail', 'armor:Leather Armor']) {
          const key = lookFor(set, Slot.Armor, 1, armor.slice(6));
          if (!key) continue;
          const layer = set.layers[key]!;
          dom.made.length = 0;
          buildDoll(set, [key, 'shield-kite'], '/');
          const srcs = dom.made.filter((e) => e.className === 'doll-layer').map((e) => e.src);
          const armorSrc = layer.cutFile ? srcs.find((s) => s.endsWith(layer.cutFile!)) : undefined;
          if (!layer.cutFile || !armorSrc) bad.push(`${body} ${armor}: shield did not use ${layer.cutFile} (${srcs.join(',')})`);
          if (srcs.some((s) => s.endsWith(layer.file) && !s.includes('--cutout'))) bad.push(`${body} ${armor}: original un-cut armour still drawn under the shield`);
          const armorAt = srcs.findIndex((s) => s.includes('--cutout.png'));
          const shieldAt = srcs.findIndex((s) => s.includes('shield-kite-guard.png'));
          if (!(armorAt >= 0 && shieldAt > armorAt)) bad.push(`${body} ${armor}: order armor=${armorAt} shield=${shieldAt}`);
          // without a shield the approved original jewellery/painting is used unchanged
          dom.made.length = 0;
          buildDoll(set, [key], '/');
          const plain = dom.made.filter((e) => e.className === 'doll-layer').map((e) => e.src);
          if (!plain.some((s) => s.endsWith(layer.file) && !s.includes('--cutout'))) bad.push(`${body} ${armor}: no-shield layer not the original ${layer.file}`);
        }
      }
      expect(bad).toEqual([]);
    } finally {
      dom.restore();
    }
  });

  it('all bow/crossbow arms still sit above the shield (z=41) and armour cutouts never hide the bow arm', () => {
    const dom = fakeDom();
    try {
      const set = dollSet(0, true)!;
      buildDoll(set, ['weapon:Ash Shortbow', 'shield-kite', 'armor:Mystic Velvet Mantle'], '/');
      const srcs = dom.made.filter((e) => e.className === 'doll-layer').map((e) => e.src);
      expect(srcs.findIndex((s) => s.includes('bow-short-hunting--fit--arm.png'))).toBeGreaterThan(srcs.findIndex((s) => s.includes('shield-kite-guard.png')));
      expect(dollLayerOrder('weapon-arm', set.gripHand)).toBe(15);
      expect(dollLayerOrder('shield-kite', set.gripHand)).toBe(40);
    } finally {
      dom.restore();
    }
  });

  it('every shield layer is solid/organic and the convex shields carry no hip/leather strip or alpha-204 remnant along the rim (m + f)', () => {
    const bad: string[] = [];
    for (const sex of ['m', 'f']) {
      for (const name of SHIELDS) {
        const rel = `doll-anchored/${sex}/${name}.png`;
        if (!existsSync(`${TOWNART}/${rel}`)) { bad.push(`${rel} missing`); continue; }
        const im = png(rel);
        if (im.w !== 597 || im.h !== 800) bad.push(`${rel} size ${im.w}x${im.h}`);
        const hEdge = maxStraightEdge(im, false), vEdge = maxStraightEdge(im, true);
        if (hEdge > 6 || vEdge > 6) bad.push(`${rel} rectangular edge h=${hEdge} v=${vEdge}`);
        // interior holes + magenta + single dominant component
        const solid = new Uint8Array(im.w * im.h);
        let magenta = 0, opaque = 0;
        for (let i = 0; i < im.w * im.h; i++) {
          const r = im.data[i * 4]!, g = im.data[i * 4 + 1]!, b = im.data[i * 4 + 2]!, a = im.data[i * 4 + 3]!;
          if (a >= 128) solid[i] = 1;
          if (a > 0) opaque++;
          if (a > 200 && r > 200 && g < 80 && b > 200) magenta++;
        }
        if (magenta > 0) bad.push(`${rel} magenta px=${magenta}`);
        if (opaque < 8000) bad.push(`${rel} too few opaque px=${opaque}`);
        const outside = new Uint8Array(im.w * im.h);
        const q: number[] = [];
        const push = (x: number, y: number) => {
          const i = y * im.w + x;
          if (!outside[i] && !solid[i]) { outside[i] = 1; q.push(i); }
        };
        for (let x = 0; x < im.w; x++) { push(x, 0); push(x, im.h - 1); }
        for (let y = 0; y < im.h; y++) { push(0, y); push(im.w - 1, y); }
        while (q.length) {
          const i = q.pop()!; const x = i % im.w, y = (i / im.w) | 0;
          if (x > 0) push(x - 1, y); if (x < im.w - 1) push(x + 1, y);
          if (y > 0) push(x, y - 1); if (y < im.h - 1) push(x, y + 1);
        }
        let holes = 0;
        for (let i = 0; i < im.w * im.h; i++) if (!solid[i] && !outside[i]) holes++;
        if (holes > 12) bad.push(`${rel} interior holes=${holes}`);
        if (CONVEX.includes(name)) {
          const m = bodyEdgeMetric(rel);
          if (m.maxComp > 260 || m.total > 560) bad.push(`${rel} warm body/leather remnant along rim total=${m.total} maxComp=${m.maxComp}`);
        }
      }
    }
    expect(bad).toEqual([]);
  }, 60000);

  it('regression: previously bad strip/pole pixels on the convex shields are transparent (m + f)', () => {
    // Coordinates inside the old hip/leather strip and the top leather strap that Q29 left on
    // the shield layers (outside the painted rim); they must never come back.
    const spots: Record<string, Array<[string, number, number]>> = {
      'shield-heater-knight': [['m', 363, 225], ['m', 320, 296], ['m', 314, 355], ['m', 349, 405], ['f', 367, 245], ['f', 333, 273], ['f', 316, 335], ['f', 341, 401]],
      'shield-kite-guard': [['m', 369, 220], ['m', 315, 373], ['m', 309, 399], ['m', 327, 419], ['f', 358, 219], ['f', 309, 366], ['f', 316, 412], ['f', 325, 444]],
      'shield-tower-pavise': [['m', 298, 351], ['m', 305, 375], ['m', 314, 398], ['m', 323, 448], ['f', 317, 376], ['f', 321, 405], ['f', 319, 434], ['f', 324, 461]],
      'shield-spiked-barbarian': [['m', 365, 223], ['m', 306, 405], ['m', 307, 424], ['m', 326, 443], ['f', 310, 385], ['f', 328, 436], ['f', 319, 461]],
      'shield-bone-necro': [['m', 365, 226], ['m', 324, 404], ['m', 335, 424], ['m', 341, 457], ['f', 338, 277], ['f', 311, 377], ['f', 313, 393], ['f', 335, 411]],
    };
    const bad: string[] = [];
    for (const [name, pts] of Object.entries(spots)) {
      for (const [sex, x, y] of pts) {
        const a = alphaAt(`doll-anchored/${sex}/${name}.png`, x, y);
        if (a !== 0) bad.push(`${sex}/${name} (${x},${y}) alpha=${a}`);
      }
    }
    expect(bad).toEqual([]);
  });
});

const MAGIC_NAME = /\b(wand|focus|scepter|sceptre|spire|rod|twig|baton|staff|stave|crozier|crosier|bough|branch|pillar)s?\b/i;

function layerContentHeight(l: L): { h: number; w: number } {
  const p = png(`${l.dir ?? 'doll'}/${l.file}`);
  const bw = Math.max(1, Math.round((l.w / 100) * 597));
  const bh = Math.max(1, Math.round((l.h / 100) * 800));
  // content bbox ratio of the image scaled into the layer box
  let y0 = p.h, y1 = -1, x0 = p.w, x1 = -1;
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
    if (p.data[(y * p.w + x) * 4 + 3]! > 16) {
      if (y < y0) y0 = y; if (y > y1) y1 = y; if (x < x0) x0 = x; if (x > x1) x1 = x;
    }
  }
  return { h: ((y1 - y0 + 1) / p.h) * bh, w: ((x1 - x0 + 1) / p.w) * bw };
}

describe('Q82 mage/warrior/archer/necro weapon mapping and scale: no wand/staff falls to a mace/hammer or giant fallback', () => {
  it('every wand/staff/rod/focus/scepter/spire/branch/bough item maps to an anchored wand-* or staff-* layer on all 8 bodies', () => {
    const bad: string[] = [];
    let checked = 0;
    for (const body of BODIES) {
      const female = body.endsWith('-f');
      const cls = body.startsWith('warrior') ? 0 : body.startsWith('mage') ? 1 : body.startsWith('archer') ? 2 : 3;
      const set = dollSet(cls, female)!;
      for (const it of ITEMS) {
        // Bows whose names contain "bough" (Zephyr-Bough of the Tempest) are ranged weapons, not wands/staves.
        if (it.slot !== Slot.Weapon || isTwoHandedRanged(it) || !MAGIC_NAME.test(it.name)) continue;
        checked++;
        const key = lookFor(set, Slot.Weapon, it.tier, it.name);
        const l = key ? set.layers[key] : null;
        if (!key || !l) { bad.push(`${body} ${it.name}: no layer`); continue; }
        if (!/^(wand-|staff-)/.test(l.file)) bad.push(`${body} ${it.name} -> ${key} ${l.dir}/${l.file} (not wand/staff)`);
        if (!(l.dir ?? '').startsWith('doll-anchored/')) bad.push(`${body} ${it.name} -> legacy pct box ${l.dir}/${l.file}`);
        if (!existsSync(`${TOWNART}/${l.dir}/${l.file}`)) bad.push(`${body} ${it.name}: missing art`);
        if ((l.rot ?? 0) !== 0) bad.push(`${body} ${it.name}: rot ${l.rot}`);
      }
    }
    expect(checked).toBeGreaterThan(0);
    expect(bad).toEqual([]);
  });

  it('wands stay wand-sized (<= 36% canvas), staves are scaled down (<= 47% canvas), melee stays <= 45%', () => {
    const bad: string[] = [];
    const LIMIT: Array<[RegExp, number]> = [[/^wand-/, 36], [/^staff-/, 47]];
    for (const sex of ['m', 'f']) {
      for (const body of [`warrior-${sex}`, `mage-${sex}`]) {
        for (const [key, l] of Object.entries(layers[body]!)) {
          if (!key.startsWith('weapon')) continue;
          if (l.dir !== `doll-anchored/${sex}`) continue;
          if (/^(bow-|crossbow-|spear-)/.test(l.file)) continue;
          const hit = LIMIT.find(([re]) => re.test(l.file));
          if (!hit) continue;
          const { h } = layerContentHeight(l);
          if (h / 800 * 100 > hit[1]) bad.push(`${body} ${key} ${l.file} height=${(h / 800 * 100).toFixed(1)}% > ${hit[1]}%`);
          if (l.x < 0 || l.y < 0 || l.x + l.w > 100.01 || l.y + l.h > 100.01) bad.push(`${body} ${key} box out of canvas`);
        }
      }
    }
    for (const body of BODIES) {
      const female = body.endsWith('-f');
      const cls = body.startsWith('warrior') ? 0 : body.startsWith('mage') ? 1 : body.startsWith('archer') ? 2 : 3;
      const set = dollSet(cls, female)!;
      for (const it of ITEMS) {
        if (it.slot !== Slot.Weapon) continue;
        if (!/\b(sword|blade|axe|cleaver|mace|cudgel|morningstar|hammer|maul|club|flail|dagger|stiletto|rondel|poignard|gauche|dirk|knife)\b/i.test(it.name)) continue;
        const key = lookFor(set, Slot.Weapon, it.tier, it.name);
        const l = key ? set.layers[key] : null;
        if (!l) continue;
        const { h } = layerContentHeight(l);
        if (h / 800 * 100 > 45) bad.push(`${body} ${it.name} -> ${key} ${l.file} melee height=${(h / 800 * 100).toFixed(1)}% > 45%`);
      }
    }
    expect(bad).toEqual([]);
  }, 30000);

  it('runtime regression: mage-f wand/staff item uses the wand/staff layer and never the mace or generic fallback', () => {
    const dom = fakeDom();
    try {
      const set = dollSet(1, true)!;
      const cases: Array<[string, RegExp]> = [
        ["Boreal Frost-Weaver's Wand", /doll-anchored\/f\/wand-/],
        ['Willow Wand', /doll-anchored\/f\/wand-wood\.png/],
        ['Ash Staff', /doll-anchored\/f\/staff-dark\.png/],
        ['Rune Staff', /doll-anchored\/f\/staff-crystal\.png/],
        ['Scepter of the Howling Void', /doll-anchored\/f\/wand-/],
      ];
      for (const [name, re] of cases) {
        const key = lookFor(set, Slot.Weapon, 1, name);
        expect(key, name).toBeTruthy();
        dom.made.length = 0;
        buildDoll(set, [key!], '/');
        const imgs = dom.made.filter((e) => e.className === 'doll-layer').map((e) => e.src);
        expect(imgs.some((s) => re.test(s)), `${name} -> ${imgs.join(',')}`).toBe(true);
        expect(imgs.some((s) => /mace|hammer|maul|legacy|doll-new\/weapon--/.test(s)), `${name} used fallback ${imgs.join(',')}`).toBe(false);
      }
    } finally {
      dom.restore();
    }
  });
});
