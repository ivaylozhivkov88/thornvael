#!/usr/bin/env node
/**
 * Judge sheets for the pre-rendered hero atlases, no browser involved:
 *
 *   node tools/art-sheet.mjs [--out <dir>]
 *
 *   compare.png       stand dir 0 of hero (hand-authored), hero-warrior (Quaternius) and
 *                     hero-warrior-mixamo, composited exactly like UnitSprite (splitMask +
 *                     the heroic palette), at one shared 4x zoom.
 *   contact-sheet.png all 16 walk directions (frame 4) and all 16 attack directions
 *                     (contact frame) of the Mixamo render, at one shared 3x zoom.
 *
 * The composite mirrors src/sprites/palette.ts: a masked pixel becomes max(r,g,b) x tint, so
 * what this prints is what the engine draws.
 */
import { mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
};
const outDir = path.resolve(opt('out', path.join(process.env.TEMP || '.', 'opencode', 'sprite-test-mixamo')));
mkdirSync(outDir, { recursive: true });

const TINTS = [0xffffff, 0x1e40af, 0x71797e, 0xf59e0b]; // units.ts heroic branch, armour tier 0
const atlasPx = 2048;

async function loadAtlas(unit) {
  const sheet = JSON.parse(readFileSync(`public/sprites/${unit}.json`, 'utf8'));
  const color = await sharp(`public/sprites/${unit}.png`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const mask = await sharp(`public/sprites/${unit}-mask.png`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  if (color.info.width !== atlasPx) throw new Error(`${unit}: unexpected atlas size`);
  return { sheet, color: color.data, mask: mask.data, w: color.info.width };
}

function composePixels(atlas, name) {
  const f = atlas.sheet.frames[name];
  if (!f) throw new Error(`${name} missing from ${atlas.sheet.meta.thornvael.unit}`);
  const { x, y, w, h } = f.frame;
  const out = Buffer.alloc(w * h * 4);
  for (let row = 0; row < h; row++) {
    for (let col = 0; col < w; col++) {
      const s = ((y + row) * atlas.w + x + col) * 4;
      const o = (row * w + col) * 4;
      if (!atlas.color[s + 3]) continue;
      const high = Math.max(atlas.mask[s], atlas.mask[s + 1], atlas.mask[s + 2]);
      const role = atlas.mask[s + 3] && high > 32 ? (atlas.mask[s] === high ? 1 : atlas.mask[s + 1] === high ? 2 : 3) : 0;
      if (role === 0) {
        out[o] = atlas.color[s]; out[o + 1] = atlas.color[s + 1]; out[o + 2] = atlas.color[s + 2];
      } else {
        const light = Math.max(atlas.color[s], atlas.color[s + 1], atlas.color[s + 2]);
        const tint = TINTS[role];
        out[o] = Math.round(light * ((tint >> 16) & 255) / 255);
        out[o + 1] = Math.round(light * ((tint >> 8) & 255) / 255);
        out[o + 2] = Math.round(light * (tint & 255) / 255);
      }
      out[o + 3] = atlas.color[s + 3];
    }
  }
  return { buf: out, w, h };
}

const labelSvg = (lines, w, h) =>
  `<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">` +
  `<rect width="100%" height="100%" fill="#1b1f27"/>` +
  lines.map((t, i) => `<text x="12" y="${24 + i * 18}" font-family="Segoe UI, sans-serif" font-size="14" fill="#e8edf5">${t}</text>`).join('') +
  '</svg>';

// ---------------------------------------------------------------- compare (3-up)
const units = [
  ['hero', 'Hand-authored (stock)'],
  ['hero-warrior', 'Quaternius render'],
  ['hero-warrior-mixamo', 'Mixamo render (new)'],
];
const zoom = 4;
const cell = 96;
const pad = 16;
const labelH = 52;
const panels = [];
for (const [unit, label] of units) {
  const atlas = await loadAtlas(unit);
  const { buf, w, h } = composePixels(atlas, `${unit}/stand/00/00`);
  const labelPng = await sharp(Buffer.from(labelSvg([label], cell * zoom, labelH))).png().toBuffer();
  const sprite = await sharp(buf, { raw: { width: w, height: h, channels: 4 } })
    .resize(w * zoom, h * zoom, { kernel: 'nearest' }).png().toBuffer();
  panels.push({ labelPng, sprite, w: cell * zoom, h: cell * zoom });
}
const panelW = cell * zoom;
const totalW = pad + panels.length * (panelW + pad);
const totalH = pad + labelH + cell * zoom + pad;
await sharp({ create: { width: totalW, height: totalH, channels: 4, background: { r: 27, g: 31, b: 39, alpha: 1 } } })
  .composite(panels.flatMap((p, i) => [
    { input: p.labelPng, left: pad + i * (panelW + pad), top: pad },
    { input: p.sprite, left: pad + i * (panelW + pad), top: pad + labelH },
  ])).png().toFile(path.join(outDir, 'compare.png'));

// ---------------------------------------------------------------- contact sheet
const mix = await loadAtlas('hero-warrior-mixamo');
const rows = [
  ['walk', 4, 'walk · 16 directions'],
  ['attack', 1, 'attack · contact · 16 directions'],
];
const z = 3;
const cells = [];
for (let r = 0; r < rows.length; r++) {
  const [clip, frame] = rows[r];
  for (let d = 0; d < 16; d++) {
    const { buf, w, h } = composePixels(mix, `hero-warrior-mixamo/${clip}/${String(d).padStart(2, '0')}/${String(frame).padStart(2, '0')}`);
    cells.push({
      input: await sharp(buf, { raw: { width: w, height: h, channels: 4 } }).resize(w * z, h * z, { kernel: 'nearest' }).png().toBuffer(),
      left: pad + d * (cell * z + 4), top: pad + r * (cell * z + 4 + 22),
    });
  }
}
const sheetW = pad + 16 * (cell * z + 4);
const sheetH = pad + rows.length * (cell * z + 4 + 22);
const rowLabels = rows.map((row, r) => ({
  input: Buffer.from(`<svg width="${sheetW}" height="22" xmlns="http://www.w3.org/2000/svg"><text x="4" y="16" font-family="Segoe UI, sans-serif" font-size="14" fill="#c9d3e0">${row[2]}</text></svg>`),
  left: 0, top: pad + r * (cell * z + 4 + 22) - 22 + 4,
}));
await sharp({ create: { width: sheetW, height: sheetH, channels: 4, background: { r: 27, g: 31, b: 39, alpha: 1 } } })
  .composite([...cells, ...rowLabels]).png().toFile(path.join(outDir, 'contact-sheet.png'));

console.log(`wrote ${path.join(outDir, 'compare.png')} and ${path.join(outDir, 'contact-sheet.png')}`);
