#!/usr/bin/env node
/**
 * Pack the 15 Act I story props (T-030/T-033 approved 11 + T-041 strongbox/beacon/lantern/mill)
 * into one shipped atlas.
 *
 *   node tools/pack-story-props.mjs
 *
 * Input  : gemini-delivery/props-story/<name>.png (approved 12.12: cairn, bone-totem, vault, ledger,
 *          granary, kiln, weir, tithe-vault, boundary-obelisk, portcullis, well, strongbox, beacon,
 *          lantern, mill)
 * Output : public/props-story/props-story.png + public/props-story/props-story.json
 *
 * Layout is a deterministic shelf pack (fixed order, 4px padding, max width 512), so a re-run
 * reproduces identical bytes. Anchors follow the props-wave2 atlas: base-centred at 0.5 / 0.9.
 */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import sharp from 'sharp';

const APPROVED = [
  'cairn',
  'bone-totem',
  'vault',
  'ledger',
  'granary',
  'kiln',
  'weir',
  'tithe-vault',
  'boundary-obelisk',
  'portcullis',
  'well',
  // T-041: the remaining story-map interactables delivered in the same batch
  'strongbox',
  'beacon',
  'lantern',
  'mill',
];
const SRC = 'gemini-delivery/props-story';
const OUT = 'public/props-story';
const PAD = 4;
const MAX_W = 512;

const frames = {};
const placements = [];
let x = PAD;
let y = PAD;
let rowH = 0;
let maxX = 0;
for (const name of APPROVED) {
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
  frames[`story/${name}`] = {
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
writeFileSync(resolve(OUT, 'props-story.png'), png);
const sheet = {
  frames,
  meta: {
    app: 'tools/pack-story-props.mjs',
    version: '1.0',
    image: 'props-story.png',
    format: 'RGBA8888',
    size: { w: atlasW, h: atlasH },
    scale: '1',
  },
};
writeFileSync(resolve(OUT, 'props-story.json'), `${JSON.stringify(sheet, null, 2)}\n`);
console.log(`props-story atlas: ${placements.length} frames, ${atlasW}x${atlasH}, ${png.length} bytes`);
