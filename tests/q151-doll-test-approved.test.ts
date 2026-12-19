import { existsSync, readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';

/** Guard for the approved doll-test page (`public/doll-test.html`):
 * 8 shields x 14 armors x 10 helms x 8 boots x 60 hand+weapons x 2 bodies = 537 600 combinations.
 * The page has its own DATA table and renderer (not src/doll.ts), so this test validates the
 * approved list, the mapping/anchors/cutouts and the full Cartesian product programmatically. */

const HTML = readFileSync('public/doll-test.html', 'utf8');
const DATA = JSON.parse(/const DATA = (\s*\{.*?\});\r?\n/.exec(HTML)![1]!) as {
  bodies: Record<string, Record<string, Layer>>;
  labels: Record<string, string>;
  items: Record<string, string[]>;
};
type Layer = { file: string; icon?: string; cutFile?: string; armFile?: string; armCut?: 'left' | 'right' | 'both'; mappedFrom?: string; x: number; y: number; w: number; h: number; rot?: number; scale?: number; ox?: number; oy?: number };
const LAYERS = JSON.parse(readFileSync('src/doll-layers.json', 'utf8')) as Record<string, Record<string, { dir?: string; file: string; x: number; y: number; w: number; h: number; rot: number }>>;
const ANCHORS = JSON.parse(readFileSync('src/doll-anchors.json', 'utf8')).bodies as Record<string, {
  canvas: { w: number; h: number }; head: { top: number; bottom: number; centerX: number; width: number };
  handL: { x: number; y: number };
}>;

const TABS = ['shield', 'armor', 'helm', 'boots', 'handweapon'] as const;
const APPROVED = { shield: 8, armor: 14, helm: 10, boots: 8, handweapon: 60 } as const;
const BODIES = ['warrior-m', 'warrior-f'] as const;
const SEX = (b: string) => (b.endsWith('-f') ? 'f' : 'm');
const CUTS = ['_left_arm_cutout.png', '_right_arm_cutout.png', '_both_arm_cutout.png'];
const Z = { boots: 30, arm: 40, armor: 50, shield: 60, armShield: 65, helm: 70, weapon: 80 };

type Png = { w: number; h: number; data: Uint8Array };
const cache = new Map<string, Png>();
function png(rel: string): Png {
  if (cache.has(rel)) return cache.get(rel)!;
  const buf = readFileSync(`public/${rel}`);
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
  const p = { w, h, data: out };
  cache.set(rel, p);
  return p;
}

/** Page percent box -> painted bbox in canvas px (scale grows w/h from the top-left, rotation about ox/oy). */
function contentBox(l: Layer, im: Png, canvas: { w: number; h: number }) {
  const sc = l.scale ?? 1;
  const bw = (l.w * sc / 100) * canvas.w, bh = (l.h * sc / 100) * canvas.h;
  const cx = (l.x / 100) * canvas.w, cy = (l.y / 100) * canvas.h;
  const ox = cx + bw * ((l.ox ?? 50) / 100), oy = cy + bh * ((l.oy ?? 50) / 100);
  const rot = ((l.rot ?? 0) * Math.PI) / 180, c = Math.cos(rot), s = Math.sin(rot);
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let y = 0; y < im.h; y++) for (let x = 0; x < im.w; x++) {
    if (im.data[(y * im.w + x) * 4 + 3]! < 32) continue;
    const px = cx + ((x + 0.5) / im.w) * bw - ox, py = cy + ((y + 0.5) / im.h) * bh - oy;
    const rx = ox + px * c - py * s, ry = oy + px * s + py * c;
    if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
  }
  return { x0, y0, x1, y1 };
}

/** Every layer file the page can render (main, cutout, arm, base cutout). */
function layerFiles(): Set<string> {
  const files = new Set<string>();
  for (const b of BODIES) for (const l of Object.values(DATA.bodies[b]!)) {
    for (const k of ['file', 'cutFile', 'armFile'] as const) if (l[k]) files.add(l[k]!);
  }
  for (const sex of ['m', 'f']) for (const c of CUTS) files.add(`townart/doll-anchored/${sex}/${c}`);
  return files;
}

describe('Q151 doll-test approved list and full combination review', () => {
  it('approved list is exactly 8 shields x 14 armors x 10 helms x 8 boots x 60 hand+weapons on both bodies, no legacy items', () => {
    expect(Object.keys(DATA.items).sort()).toEqual([...TABS].sort());
    expect(DATA.labels).toEqual({ shield: 'щит', armor: 'броня', helm: 'каска', boots: 'ботуши', handweapon: 'ръка+оръжие' });
    for (const tab of TABS) {
      expect(DATA.items[tab]!.length, tab).toBe(APPROVED[tab]);
      expect(new Set(DATA.items[tab]!).size, `${tab} unique`).toBe(APPROVED[tab]);
    }
    const allowed = new Set(TABS.flatMap((tab) => DATA.items[tab]!.map((n) => `${tab}:${n}`)));
    for (const b of BODIES) {
      const keys = Object.keys(DATA.bodies[b]!);
      expect(keys.length, b).toBe(100);
      expect(keys.filter((k) => !allowed.has(k)), `${b} legacy keys`).toEqual([]);
      expect(keys.filter((k) => { const p = k.split(':')[0]; return !(TABS as readonly string[]).includes(p); }), `${b} non-approved slot`).toEqual([]);
    }
    // legacy/fallback code and old sandbox data are gone from the page
    for (const dead of ['anchored-toggle', 'ANCHORED_ITEMS', 'DUAL_Z_BOWS', 'DUAL_Z_XBOWS', 'SHORT_SLEEVE_ARMORS', 'ANCHORED_SHIELDS', 'weaponFront', 'maskImage', 'occluder', 'id="tz"', 'doll-new/armor--', 'doll-new/weapon--', 'doll-new/shield--', 'batch-armors-shortsleeve', 'batch-shields-anchored/m/', 'batch-shields-anchored/f/']) {
      expect(HTML.includes(dead), `legacy marker ${dead}`).toBe(false);
    }
    expect(/["']weapon:/.test(HTML)).toBe(false);
    expect(HTML.includes('gloves-')).toBe(false);
  });

  it('anchors match the approved game art: Q151 Scholar Hat box, Q82 staff scale, full-canvas anchored layers, helms inside canvas', () => {
    for (const b of BODIES) {
      const sex = SEX(b);
      const table = DATA.bodies[b]!;
      // WIRE3: Scholar Hat (and every approved helm) now uses the anchored 597x800 layer in both
      // src/doll-layers.json and the doll-test page, preserving the approved head placement.
      for (const t of ['warrior-m', 'warrior-f', 'mage-m', 'mage-f']) {
        const g = LAYERS[t]!['helm:Conclave Grounding Hat']!;
        expect([g.dir, g.file, g.x, g.y, g.w, g.h, g.rot ?? 0], `${b} ${t}`).toEqual([`doll-anchored/${t.endsWith('-f') ? 'f' : 'm'}`, 'helm-witchhat-rope--fit.png', 0, 0, 100, 100, 0]);
      }
      {
        const p = table['helm:helm--witchhat-rope']!;
        expect([p.file, p.x, p.y, p.w, p.h, p.rot ?? 0, p.scale], `${b} Scholar Hat page`).toEqual([`townart/doll-anchored/${sex}/helm-witchhat-rope--fit.png`, 0, 0, 100, 100, 0, 1]);
      }
      // Q82 staff scale boxes match the game table
      for (const staff of ['staff-crystal', 'staff-lantern', 'staff-book', 'staff-dark']) {
        const g = LAYERS[`${sex === 'm' ? 'warrior-m' : 'warrior-f'}`]!['weapon-staff']!;
        const p = table[`handweapon:${staff}`]!;
        expect([p.file, p.x, p.y, p.w, p.h, p.rot], `${b} ${staff}`).toEqual([`townart/doll-anchored/${sex}/${staff}.png`, g.x, g.y, g.w, g.h, 0]);
      }
      // anchored slots are full-canvas 597x800 layers pointing at the approved doll-anchored batch
      for (const tab of ['shield', 'armor', 'boots'] as const) {
        for (const name of DATA.items[tab]!) {
          const l = table[`${tab}:${name}`]!;
          expect([l.file, l.x, l.y, l.w, l.h, l.rot ?? 0, l.scale], `${b} ${tab}:${name}`).toEqual([`townart/doll-anchored/${sex}/${name}.png`, 0, 0, 100, 100, 0, 1]);
          if (tab === 'armor') expect(l.cutFile, `${b} ${tab}:${name} cutout`).toBe(`townart/doll-anchored/${sex}/${name}--cutout.png`);
          if (tab === 'shield') expect(l.armCut).toBe('left');
        }
      }
      // spears/wands full-canvas, bows/crossbows Dual-Z front+arm with arm cutout side
      for (const w of ['spear-plain', 'spear-heavy', 'spear-banner', 'spear-magic', 'wand-wood', 'wand-crystal', 'wand-lantern', 'wand-rune']) {
        const l = table[`handweapon:${w}`]!;
        expect([l.file, l.x, l.y, l.w, l.h, l.rot ?? 0], `${b} ${w}`).toEqual([`townart/doll-anchored/${sex}/${w}.png`, 0, 0, 100, 100, 0]);
      }
      for (const w of ['bow-short-hunting', 'bow-long-yew', 'bow-composite-recurved', 'bow-elven-ranger', 'bow-steel-war', 'bow-bone-necro']) {
        const l = table[`handweapon:${w}`]!;
        expect([l.file, l.armFile, l.armCut, l.x, l.y, l.w, l.h], `${b} ${w}`).toEqual([`townart/doll-anchored/${sex}/${w}--front.png`, `townart/doll-anchored/${sex}/${w}--arm.png`, 'left', 0, 0, 100, 100]);
      }
      for (const w of ['crossbow-light-wood', 'crossbow-heavy-arbalest', 'crossbow-repeater', 'crossbow-dark-rune']) {
        const l = table[`handweapon:${w}`]!;
        expect([l.file, l.armFile, l.armCut, l.x, l.y, l.w, l.h], `${b} ${w}`).toEqual([`townart/doll-anchored/${sex}/${w}--front.png`, `townart/doll-anchored/${sex}/${w}--arm.png`, 'right', 0, 0, 100, 100]);
      }
      // WIRE3: helms use the anchored 597x800 full-canvas layers and stay inside the canvas on the head
      const a = ANCHORS[b]!;
      for (const name of DATA.items.helm!) {
        const l = table[`helm:${name}`]!;
        const fit = `helm-${name.replace(/^helm--/, '')}--fit.png`;
        expect([l.file, l.x, l.y, l.w, l.h, l.rot ?? 0, l.scale], `${b} ${name}`).toEqual([`townart/doll-anchored/${sex}/${fit}`, 0, 0, 100, 100, 0, 1]);
        const box = contentBox(l, png(l.file), a.canvas);
        expect(box.y0, `${b} ${name} top`).toBeGreaterThanOrEqual(-0.5);
        expect(box.x0, `${b} ${name} left`).toBeGreaterThanOrEqual(0);
        expect(box.x1, `${b} ${name} right`).toBeLessThanOrEqual(a.canvas.w);
        expect(box.y1, `${b} ${name} bottom`).toBeLessThanOrEqual(a.canvas.h);
        const cx = (box.x0 + box.x1) / 2;
        expect(Math.abs(cx - a.head.centerX), `${b} ${name} centred`).toBeLessThan(a.head.width * 0.3);
      }
      // old hand+weapon pct pieces sit on the gripping hand (mapped cross-sex pieces included)
      for (const name of DATA.items.handweapon!) {
        const l = table[`handweapon:${name}`]!;
        if (!l.file.includes('batch-weapons')) continue;
        expect(l.x, `${b} ${name} x`).toBeGreaterThanOrEqual(0);
        expect(l.y, `${b} ${name} y`).toBeGreaterThanOrEqual(0);
        expect(l.x + l.w, `${b} ${name} right`).toBeLessThanOrEqual(100);
        expect(l.y + l.h, `${b} ${name} bottom`).toBeLessThanOrEqual(100);
        const box = contentBox(l, png(l.file), a.canvas);
        const dx = Math.max(box.x0 - a.handL.x, 0, a.handL.x - box.x1);
        const dy = Math.max(box.y0 - a.handL.y, 0, a.handL.y - box.y1);
        expect(Math.max(dx, dy), `${b} ${name} on hand`).toBeLessThanOrEqual(15);
      }
    }
  });

  it('full combinatorics 8 x 14 x 10 x 8 x 60 x 2 = 537 600: every combination resolves to a deterministic, sorted layer stack', () => {
    const seen = new Set<string>();
    for (const rel of layerFiles()) {
      expect(existsSync(`public/${rel}`), `missing ${rel}`).toBe(true);
      seen.add(rel);
    }
    const tables = BODIES.map((b) => {
      const sex = SEX(b);
      const map: Record<string, Map<string, { l: Layer; z: number; rel: string }[]>> = { shield: new Map(), armor: new Map(), helm: new Map(), boots: new Map(), handweapon: new Map() };
      for (const tab of TABS) {
        for (const name of DATA.items[tab]!) {
          const l = DATA.bodies[b]![`${tab}:${name}`]!;
          const layers: { l: Layer; z: number; rel: string }[] = [];
          if (tab === 'handweapon') {
            if (l.armFile) layers.push({ l, z: -1, rel: l.armFile }); // z resolved per combination (shield)
            layers.push({ l, z: Z.weapon, rel: l.file });
          } else if (tab === 'boots') layers.push({ l, z: Z.boots, rel: l.file });
          else if (tab === 'armor') layers.push({ l, z: Z.armor, rel: l.file });
          else if (tab === 'shield') layers.push({ l, z: Z.shield, rel: l.file });
          else layers.push({ l, z: Z.helm, rel: l.file });
          map[tab]!.set(name, layers);
        }
      }
      return { b, sex, map, baseCut: new Set(CUTS.map((c) => `townart/doll-anchored/${sex}/${c}`)) };
    });
    let combos = 0;
    const bad: string[] = [];
    for (const { sex, map, baseCut } of tables) {
      for (const shield of DATA.items.shield!) {
        const s = map.shield!.get(shield)!;
        for (const armor of DATA.items.armor!) {
          const a = map.armor!.get(armor)!;
          for (const helm of DATA.items.helm!) {
            const h = map.helm!.get(helm)!;
            for (const boots of DATA.items.boots!) {
              const b = map.boots!.get(boots)!;
              for (const hw of DATA.items.handweapon!) {
                const w = map.handweapon!.get(hw)!;
                combos++;
                // base arm cutout choice (shield: left arm, bow: left arm, crossbow: right arm)
                const left = !!s.length || w.some((e) => e.l.armCut === 'left' || e.l.armCut === 'both');
                const right = w.some((e) => e.l.armCut === 'right' || e.l.armCut === 'both');
                const base = left && right ? `_both_arm_cutout.png` : left ? `_left_arm_cutout.png` : right ? `_right_arm_cutout.png` : `warrior-${sex}-base.png`;
                if (base.endsWith('.png') && base.startsWith('_') && !baseCut.has(`townart/doll-anchored/${sex}/${base}`)) bad.push(`base cutout ${base}`);
                // deterministic paint order: boots < arm (under armor) / shield < arm over shield < helm < weapon
                const stack: { z: number; rel: string }[] = [];
                for (const e of b) stack.push(e);
                for (const e of w) {
                  if (e.z === -1) stack.push({ z: s.length ? Z.armShield : Z.arm, rel: e.rel });
                  else stack.push(e);
                }
                for (const e of s) stack.push(e);
                for (const e of a) stack.push({ z: e.z, rel: s.length && e.l.cutFile ? e.l.cutFile : e.rel });
                for (const e of h) stack.push(e);
                stack.sort((x, y) => x.z - y.z);
                if (stack.length !== 5 + (w.length - 1)) bad.push(`stack size ${stack.length}`);
                for (let i = 0; i < stack.length; i++) {
                  if (!seen.has(stack[i]!.rel)) bad.push(`unresolved ${stack[i]!.rel}`);
                  if (i > 0 && stack[i]!.z <= stack[i - 1]!.z) bad.push(`z order ${stack[i - 1]!.z} >= ${stack[i]!.z}`);
                }
                if (s.length && a.some((e) => !e.l.cutFile)) bad.push(`no cutout ${armor}`);
                if (bad.length > 20) break;
              }
              if (bad.length > 20) break;
            }
            if (bad.length > 20) break;
          }
          if (bad.length > 20) break;
        }
        if (bad.length > 20) break;
      }
    }
    expect(bad).toEqual([]);
    expect(combos).toBe(8 * 14 * 10 * 8 * 60 * 2);
  });

  it('every referenced layer file exists, is 597x800 where anchored, non-empty and free of magenta key pixels', () => {
    const files = [...layerFiles()];
    const bad: string[] = [];
    for (const rel of files) {
      if (!existsSync(`public/${rel}`)) { bad.push(`missing ${rel}`); continue; }
      const im = png(rel);
      if (/doll-anchored\/(m|f)\//.test(rel) && !rel.endsWith('--arm.png') && (im.w !== 597 || im.h !== 800)) bad.push(`${rel} dims ${im.w}x${im.h}`);
      let alpha = 0, mag = 0;
      for (let i = 0; i < im.w * im.h; i++) {
        const r = im.data[i * 4]!, g = im.data[i * 4 + 1]!, b = im.data[i * 4 + 2]!, a = im.data[i * 4 + 3]!;
        if (a > 32) alpha++;
        if (a > 200 && r > 200 && g < 80 && b > 200) mag++;
      }
      if (alpha < 60) bad.push(`${rel} empty alpha=${alpha}`);
      if (mag) bad.push(`${rel} magenta=${mag}`);
    }
    expect(bad).toEqual([]);
    expect(files.length).toBeGreaterThan(180);
  }, 60000);
});
