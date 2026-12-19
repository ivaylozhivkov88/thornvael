import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { buildDoll, dollSet } from '../src/doll';

const TOWNART = 'public/townart';
const layers = JSON.parse(readFileSync('src/doll-layers.json', 'utf8')) as Record<
  string,
  Record<string, { dir?: string; file: string; armFile?: string; eraserFile?: string }>
>;

/** Minimal 8-bit RGBA non-interlaced PNG decoder (no native deps in vitest workers). */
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

type Alpha = { data: Uint8Array; w: number; h: number };

function alphaOf(rel: string): Alpha {
  const { data, w, h } = decodePng(rel);
  const out = new Uint8Array(w * h);
  for (let i = 0; i < out.length; i++) out[i] = data[i * 4 + 3]!;
  return { data: out, w, h };
}

/** Longest run of hard boundary pixels along an axis: alpha >= 200 with a fully transparent
 *  neighbour across the axis. An axis-aligned rectangular crop scores tens of px; an organic
 *  painted contour stays at 1-3 px. */
function maxStraightEdge({ data, w, h }: Alpha, vertical: boolean): number {
  const at = (x: number, y: number) => data[y * w + x]!;
  let best = 0;
  if (vertical) {
    // boundaries stacked vertically -> runs along y for each column
    for (let x = 0; x < w; x++) {
      let run = 0;
      for (let y = 0; y < h; y++) {
        const a = at(x, y);
        const nb = (y > 0 ? at(x, y - 1) : 0) || (y < h - 1 ? at(x, y + 1) : 0);
        const edge = a >= 200 && (nb === 0 || (y > 0 && at(x, y - 1) === 0) || (y < h - 1 && at(x, y + 1) === 0));
        run = edge ? run + 1 : 0;
        if (run > best) best = run;
      }
    }
  } else {
    for (let y = 0; y < h; y++) {
      let run = 0;
      for (let x = 0; x < w; x++) {
        const a = at(x, y);
        const edge = a >= 200 && ((x > 0 && at(x - 1, y) === 0) || (x < w - 1 && at(x + 1, y) === 0));
        run = edge ? run + 1 : 0;
        if (run > best) best = run;
      }
    }
  }
  return best;
}

function countMagenta(rel: string): number {
  const { data, w, h } = decodePng(rel);
  let n = 0;
  for (let i = 0; i < w * h; i++) {
    const r = data[i * 4]!, g = data[i * 4 + 1]!, b = data[i * 4 + 2]!, a = data[i * 4 + 3]!;
    if (a > 200 && r > 200 && g < 80 && b > 200) n++;
  }
  return n;
}

describe('Q29 Dual-Z doll fit guard', () => {
  it('every Dual-Z bow/crossbow/shield layer points at existing art (arm, front, eraser, cutout)', () => {
    const missing: string[] = [];
    for (const body of ['warrior-m', 'warrior-f']) {
      for (const [key, l] of Object.entries(layers[body]!)) {
        if (l.armFile) {
          for (const f of [l.armFile, l.file]) if (!existsSync(`${TOWNART}/${l.dir}/${f}`)) missing.push(`${body} ${key} ${f}`);
        }
        if (l.eraserFile) {
          if (!existsSync(`${TOWNART}/${l.dir}/${l.eraserFile}`)) missing.push(`${body} ${key} ${l.eraserFile}`);
          const side = l.eraserFile.includes('_left_arm') ? '_left_arm_cutout.png' : '_right_arm_cutout.png';
          if (!existsSync(`${TOWNART}/${l.dir}/${side}`)) missing.push(`${body} ${key} ${side}`);
        }
      }
      for (const f of ['_left_arm_cutout.png', '_right_arm_cutout.png', '_both_arm_cutout.png']) {
        if (!existsSync(`${TOWNART}/doll-anchored/${body.slice(-1)}/${f}`)) missing.push(`${body} ${f}`);
      }
    }
    expect(missing).toEqual([]);
  });

  it('arm, front, eraser and cutout layers have organic contours (no rectangular alpha blocks) and no magenta spill', () => {
    const files = new Set<string>();
    for (const body of ['warrior-m', 'warrior-f']) {
      const sex = body.slice(-1);
      files.add(`doll-anchored/${sex}/_left_arm_eraser.png`);
      files.add(`doll-anchored/${sex}/_right_arm_eraser.png`);
      for (const l of Object.values(layers[body]!)) {
        if (l.armFile) {
          files.add(`${l.dir}/${l.armFile}`);
          files.add(`${l.dir}/${l.file}`);
        }
        if (l.eraserFile && /^shield-/.test(l.file)) files.add(`${l.dir}/${l.file}`);
      }
    }
    const bad: string[] = [];
    for (const rel of files) {
      const a = alphaOf(rel);
      const hEdge = maxStraightEdge(a, false);
      const vEdge = maxStraightEdge(a, true);
      if (hEdge > 6 || vEdge > 6) bad.push(`${rel} straight edges h=${hEdge} v=${vEdge}`);
      const mag = countMagenta(rel);
      if (mag > 0) bad.push(`${rel} magenta px=${mag}`);
    }
    expect(bad).toEqual([]);
  }, 30000);

  it('regression: f bone-necro bow and f crossbow arms are full organic arms (no rectangular cut near bicep/wrist)', () => {
    // Previously the female bone bow arm was a 24px straight horizontal cut at y=315 and the
    // crossbow arm was clipped to a ~36px wide rectangle; both now span the full generated arm.
    for (const [file, minPx, minWidth, minTop] of [
      ['bow-bone-necro--arm.png', 3000, 100, 266],
      ['crossbow-heavy-arbalest--arm.png', 1800, 22, 266],
      ['crossbow-dark-rune--arm.png', 1800, 22, 266],
    ] as const) {
      const rel = `doll-anchored/f/${file}`;
      const a = alphaOf(rel);
      let px = 0, x0 = a.w, x1 = -1, y0 = a.h;
      for (let y = 0; y < a.h; y++) for (let x = 0; x < a.w; x++) {
        if (a.data[y * a.w + x]! > 0) { px++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; }
      }
      expect([file, px >= minPx, x1 - x0 + 1 >= minWidth, y0 <= minTop + 2]).toEqual([file, true, true, true]);
      expect(maxStraightEdge(a, false)).toBeLessThanOrEqual(4);
      expect(maxStraightEdge(a, true)).toBeLessThanOrEqual(4);
    }
  });

  it('all shields are solid (no interior holes) and the m kite shield has no body slivers at its rim', () => {
    const shields = ['shield-buckler-iron', 'shield-round-wood', 'shield-round-bronze', 'shield-heater-knight', 'shield-kite-guard', 'shield-tower-pavise', 'shield-spiked-barbarian', 'shield-bone-necro'];
    const bad: string[] = [];
    for (const sex of ['m', 'f']) {
      for (const n of shields) {
        const { data, w, h } = decodePng(`doll-anchored/${sex}/${n}.png`);
        const solid = new Uint8Array(w * h);
        for (let i = 0; i < w * h; i++) solid[i] = data[i * 4 + 3]! >= 128 ? 1 : 0;
        // flood transparent pixels from the border; anything transparent not reached is an interior hole
        const outside = new Uint8Array(w * h);
        const q: number[] = [];
        const push = (x: number, y: number) => {
          const i = y * w + x;
          if (!outside[i] && !solid[i]) { outside[i] = 1; q.push(i); }
        };
        for (let x = 0; x < w; x++) { push(x, 0); push(x, h - 1); }
        for (let y = 0; y < h; y++) { push(0, y); push(w - 1, y); }
        while (q.length) {
          const i = q.pop()!; const x = i % w, y = (i / w) | 0;
          if (x > 0) push(x - 1, y); if (x < w - 1) push(x + 1, y);
          if (y > 0) push(x, y - 1); if (y < h - 1) push(x, y + 1);
        }
        let holes = 0;
        for (let i = 0; i < w * h; i++) if (!solid[i] && !outside[i]) holes++;
        if (holes > 12) bad.push(`${sex}/${n} interior holes=${holes}`);
        if (sex === 'm' && n === 'shield-kite-guard') {
          // former rectangular hole area must be solid shield paint now
          for (const [x, y] of [[360, 270], [370, 280], [350, 260]] as const) {
            if (data[(y * w + x) * 4 + 3]! < 200) bad.push(`m kite hole at ${x},${y}`);
          }
          // left sliver zone outside the rim (x < 318, y 240..420) must be essentially empty
          let sliver = 0;
          for (let y = 240; y <= 420; y++) for (let x = 0; x < 306; x++) if (data[(y * w + x) * 4 + 3]! > 0) sliver++;
          if (sliver > 20) bad.push(`m kite left slivers=${sliver}`);
        }
      }
    }
    expect(bad).toEqual([]);
  });

  it('bow/crossbow front layers carry no bright orange colorkey fringe (m greatbow + f bow regression)', () => {
    const bad: string[] = [];
    for (const sex of ['m', 'f']) {
      for (const f of ['bow-steel-war--front.png', 'bow-short-hunting--fit--front.png', 'bow-bone-necro--front.png', 'crossbow-heavy-arbalest--front.png', 'crossbow-dark-rune--front.png']) {
        const { data, w, h } = decodePng(`doll-anchored/${sex}/${f}`);
        let bright = 0;
        for (let i = 0; i < w * h; i++) {
          const a = data[i * 4 + 3]!, r = data[i * 4]!, g = data[i * 4 + 1]!, b = data[i * 4 + 2]!;
          if (a > 0 && a < 250 && r > 190 && r - b > 110 && g > 60) bright++;
        }
        if (bright > 80) bad.push(`${sex}/${f} bright fringe px=${bright}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('bow/crossbow arm sits above the shield when a shield is worn (no hand poking through the shield face)', () => {
    const prevDoc = globalThis.document;
    const made: Array<{ className: string; src: string; style: { cssText: string }; dataset: Record<string, string> }> = [];
    const makeEl = () => {
      const el = { className: '', src: '', alt: '', style: { cssText: '' }, dataset: {} as Record<string, string>, children: [] as unknown[], append() {}, querySelectorAll: () => [] };
      made.push(el);
      return el;
    };
    (globalThis as unknown as { document: unknown }).document = { createElement: makeEl };
    try {
      const set = dollSet(0, true)!;
      buildDoll(set, ['weapon:Ash Shortbow', 'shield-kite', 'armor:Mystic Velvet Mantle'], '/');
      const order = made.filter((el) => el.className === 'doll-layer').map((el) => el.src);
      const shieldAt = order.findIndex((s) => s.includes('shield-kite-guard.png'));
      const armAt = order.findIndex((s) => s.includes('bow-short-hunting--fit--arm.png'));
      const frontAt = order.findIndex((s) => s.includes('bow-short-hunting--fit--front.png'));
      expect(shieldAt).toBeGreaterThanOrEqual(0);
      expect(armAt).toBeGreaterThan(shieldAt);
      expect(frontAt).toBeGreaterThan(armAt);
      // without a shield the arm stays under the armour sleeve
      made.length = 0;
      buildDoll(set, ['weapon:Ash Shortbow', 'armor:Mystic Velvet Mantle'], '/');
      const order2 = made.filter((el) => el.className === 'doll-layer').map((el) => el.src);
      const armorAt = order2.findIndex((s) => s.includes('robe-air-archmage.png'));
      const armAt2 = order2.findIndex((s) => s.includes('bow-short-hunting--fit--arm.png'));
      expect(armorAt).toBeGreaterThan(armAt2);
    } finally {
      (globalThis as unknown as { document: unknown }).document = prevDoc;
    }
  });

  it('runtime swaps the base for the arm cutout and keeps arm < armor < front order', () => {
    const prevDoc = globalThis.document;
    const made: Array<{ className: string; src: string; style: { cssText: string }; dataset: Record<string, string> }> = [];
    const makeEl = () => {
      const el = { className: '', src: '', alt: '', style: { cssText: '' }, dataset: {} as Record<string, string>, children: [] as unknown[], append() {}, querySelectorAll: () => [] };
      made.push(el);
      return el;
    };
    (globalThis as unknown as { document: unknown }).document = { createElement: makeEl };
    try {
      const set = dollSet(0, true)!;
      buildDoll(set, ['weapon:Ash Shortbow', 'armor:Mystic Velvet Mantle', 'boots:boots-plate-gold'], '/');
      const base = made.find((el) => el.className === '' && el.src.includes('/townart/'))!;
      expect(base.src).toContain('doll-anchored/f/_left_arm_bow_fit_cutout.png');
      expect(made.some((el) => el.src.includes('_arm_eraser.png'))).toBe(false);
      const order = made.filter((el) => el.className === 'doll-layer').map((el) => el.src);
      const armAt = order.findIndex((s) => s.includes('bow-short-hunting--fit--arm.png'));
      const armorAt = order.findIndex((s) => s.includes('robe-air-archmage'));
      const frontAt = order.findIndex((s) => s.includes('bow-short-hunting--fit--front.png'));
      expect(armAt).toBeGreaterThanOrEqual(0);
      expect(armorAt).toBeGreaterThan(armAt);
      expect(frontAt).toBeGreaterThan(armorAt);
    } finally {
      (globalThis as unknown as { document: unknown }).document = prevDoc;
    }
  });
});
