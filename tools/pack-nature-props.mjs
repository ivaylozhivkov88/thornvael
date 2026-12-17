#!/usr/bin/env node
/**
 * Pack the 7 owner-painted nature props (T-008: oak-a, pine-a, dead-tree-a, rock-a, ruins-a,
 * bush-a, campfire-a) from `gemini-delivery/props/` into one shipped atlas.
 *
 *   node tools/pack-nature-props.mjs
 *
 * Output: public/objects/nature-props.png + public/objects/nature-props.json
 * Deterministic shelf pack (fixed order, 4px padding, max width 512), anchor 0.5 / 0.9.
 */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import sharp from 'sharp';

const APPROVED = [
  ['nature/oak', 'oak-a'],
  ['nature/pine', 'pine-a'],
  ['nature/dead-tree', 'dead-tree-a'],
  ['nature/rock', 'rock-a'],
  ['nature/ruins', 'ruins-a'],
  ['nature/bush', 'bush-a'],
  ['nature/campfire', 'campfire-a'],
];
const SRC = 'gemini-delivery/props';
const OUT = 'public/objects';
const PAD = 4;
const MAX_W = 512;

const frames = {};
const placements = [];
let x = PAD;
let y = PAD;
let rowH = 0;
let maxX = 0;
for (const [key, name] of APPROVED) {
  const file = resolve(SRC, `${name}.png`);
  if (!existsSync(file)) throw new Error(`missing approved prop: ${file}`);
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const w = info.width;
  const h = info.height;
  if (x + w + PAD > MAX_W && x > PAD) {
    x = PAD;
    y += rowH + PAD;
    rowH = 0;
  }
  placements.push({ name, file, x, y, w, h, data });
  frames[key] = {
    frame: { x, y, w, h },
    sourceSize: { w, h },
    spriteSourceSize: { x: 0, y: 0, w, h },
    rotated: false,
    trimmed: false,
    anchor: { x: 0.5, y: 0.9 },
  };
  x += w + PAD;
  rowH = Math.max(rowH, h);
  maxX = Math.max(maxX, x);
}
const atlasW = Math.ceil(maxX / 4) * 4;
const atlasH = Math.ceil((y + rowH + PAD) / 4) * 4;

const composite = placements.map((p) => ({ input: p.data, raw: { width: p.w, height: p.h, channels: 4 }, left: p.x, top: p.y }));
mkdirSync(OUT, { recursive: true });
const png = await sharp({ create: { width: atlasW, height: atlasH, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
  .composite(composite)
  .png()
  .toBuffer();
writeFileSync(resolve(OUT, 'nature-props.png'), png);
const sheet = {
  frames,
  meta: {
    app: 'tools/pack-nature-props.mjs',
    version: '1.0',
    image: 'nature-props.png',
    format: 'RGBA8888',
    size: { w: atlasW, h: atlasH },
    scale: '1',
  },
};
writeFileSync(resolve(OUT, 'nature-props.json'), `${JSON.stringify(sheet, null, 2)}\n`);
console.log(`nature-props atlas: ${placements.length} frames, ${atlasW}x${atlasH}, ${png.length} bytes`);
