// No dependencies: validate metadata using the SAME TS contract as the renderer,
// then decode the shipped PNG pixels (Node 24 type stripping and zlib).
import { readFileSync, readdirSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import { checkCombatSheet, checkSheet, frameName } from '../src/sprites/contract.ts';

export function decodePng(bytes) {
  if (!bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) throw Error('invalid PNG signature');
  let w = 0, h = 0;
  const data = [];
  for (let p = 8; p < bytes.length;) {
    const n = bytes.readUInt32BE(p), kind = bytes.toString('ascii', p + 4, p + 8);
    if (p + 12 + n > bytes.length) throw Error('truncated PNG chunk');
    if (kind === 'IHDR') {
      w = bytes.readUInt32BE(p + 8); h = bytes.readUInt32BE(p + 12);
      if (!w || !h || w > 2048 || h > 2048 || bytes[p + 16] !== 8 || bytes[p + 17] !== 6 || bytes[p + 20] !== 0) throw Error('expected <=2048px noninterlaced RGBA8 PNG');
    }
    if (kind === 'IDAT') data.push(bytes.subarray(p + 8, p + 8 + n));
    p += n + 12;
  }
  if (!w || !h) throw Error('missing PNG dimensions');
  const stride = w * 4;
  const raw = inflateSync(Buffer.concat(data), { maxOutputLength: (stride + 1) * h });
  if (raw.length !== (stride + 1) * h) throw Error('invalid PNG pixel count');
  const pixels = new Uint8Array(stride * h);
  for (let y = 0; y < h; y++) {
    const filter = raw[y * (stride + 1)];
    if (filter > 4) throw Error('invalid PNG filter');
    for (let x = 0; x < stride; x++) {
      const i = y * stride + x;
      const a = x >= 4 ? pixels[i - 4] : 0, b = y ? pixels[i - stride] : 0, c = y && x >= 4 ? pixels[i - stride - 4] : 0;
      const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
      const prediction = filter === 0 ? 0 : filter === 1 ? a : filter === 2 ? b : filter === 3 ? Math.floor((a + b) / 2) : pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      pixels[i] = raw[y * (stride + 1) + x + 1] + prediction;
    }
  }
  return { w, h, pixels };
}

const HELMET_CLIPS = { stand: 4, walk: 8, attack: 4, cast: 4, hurt: 2, die: 4 };
const HELMET_FORMS = ['kettle', 'great', 'horned'];

/** Equipment helmet layers live in a subdirectory: each is a crop of the body cell, not a
 *  full 48/96px combat cell, so they keep the generic v1 contract plus their own rules. */
export function checkHelmetAtlasFiles(root = 'public/sprites', provenance = 'assets.json') {
  const errors = [];
  const dir = `${root}/helmets`;
  let files;
  try { files = readdirSync(dir); } catch { return errors; }
  const manifest = JSON.parse(readFileSync(provenance, 'utf8')).assets;
  const seen = new Set();
  const jsonFiles = files.filter((f) => f.endsWith('.json'));
  for (const name of jsonFiles) {
    try {
      const sheet = JSON.parse(readFileSync(`${dir}/${name}`, 'utf8'));
      const issues = checkSheet(sheet);
      if (issues.length) throw Error(issues.join('; '));
      const meta = sheet.meta, t = meta.thornvael;
      if (name !== `${t.unit}.json`) throw Error('filename does not match unit id');
      if (!/^helmet-[a-z]+$/.test(t.unit)) throw Error(`unit ${t.unit} is not helmet-<form>`);
      if (Object.keys(t.anims).length !== Object.keys(HELMET_CLIPS).length) throw Error('helmet layer requires exactly six clips');
      for (const [clip, count] of Object.entries(HELMET_CLIPS))
        if (t.anims[clip] !== count) throw Error(`helmet layer requires ${clip}=${count}`);
      if (!sheet.animations) throw Error('helmet layer requires animation sequences');
      for (const [clip, count] of Object.entries(HELMET_CLIPS)) {
        const list = sheet.animations[clip];
        const want = Array.from({ length: 16 * count }, (_, i) => frameName(t.unit, clip, Math.floor(i / count), i % count));
        if (!Array.isArray(list) || list.length !== want.length || list.some((n, i) => n !== want[i]))
          throw Error(`animation ${clip} has incorrect frame sequence`);
      }
      const [cw, ch] = t.cell;
      if (cw > 48 || ch > 48) throw Error(`helmet crop ${cw}x${ch} is larger than 48px`);
      if (!t.offsets || typeof t.offsets !== 'object') throw Error('helmet layer needs per-frame body-cell offsets');
      if (t.heroCell !== 96) throw Error('helmet layer is registered against the 96px hero cell');
      for (const [key, at] of Object.entries(t.offsets)) {
        if (!Array.isArray(at) || at.length !== 2 || !at.every(Number.isSafeInteger))
          throw Error(`${key}: invalid helmet offset`);
        if (at[0] < 0 || at[1] < 0 || at[0] + cw > t.heroCell || at[1] + ch > t.heroCell)
          throw Error(`${key}: helmet offset lies outside the body cell`);
        if (!sheet.frames[key]) throw Error(`${key}: offset has no frame`);
      }
      for (const key of Object.keys(sheet.frames)) if (!t.offsets[key]) throw Error(`${key}: missing helmet offset`);
      if (meta.size.w > 2048 || meta.size.h > 2048) throw Error('helmet atlas exceeds 2048px');
      for (const file of [name, meta.image, t.mask]) {
        if (!files.includes(file)) throw Error(`missing exact-case file ${file}`);
        seen.add(file);
        const entry = manifest.find((a) => a.path === `${dir}/${file}`);
        if (!entry || entry.license !== 'own' || !entry.source || !entry.note) throw Error(`missing generated-art provenance: ${file}`);
      }
      const color = decodePng(readFileSync(`${dir}/${meta.image}`));
      if (color.w !== meta.size.w || color.h !== meta.size.h) throw Error('PNG dimensions differ from metadata');
      for (const [key, { frame: r }] of Object.entries(sheet.frames)) {
        let opaque = 0;
        for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) {
          if (color.pixels[(y * color.w + x) * 4 + 3]) opaque++;
        }
        if (!opaque) throw Error(`${key}: empty helmet frame`);
      }
    } catch (error) { errors.push(`${dir}/${name}: ${error.message}`); }
  }
  for (const file of files.filter((f) => f.endsWith('.png'))) if (!seen.has(file)) errors.push(`${dir}/${file}: orphan helmet image`);
  for (const form of HELMET_FORMS) if (!jsonFiles.includes(`helmet-${form}.json`)) errors.push(`${dir}: missing helmet form ${form}`);
  return errors;
}

export function checkAtlasFiles(root = 'public/sprites', provenance = 'assets.json') {  const errors = [], seen = new Set();
  const manifest = JSON.parse(readFileSync(provenance, 'utf8')).assets;
  const files = readdirSync(root);
  for (const name of files.filter((f) => f.endsWith('.json'))) {
    try {
      const sheet = JSON.parse(readFileSync(`${root}/${name}`, 'utf8'));
      const issues = checkCombatSheet(sheet);
      if (issues.length) throw Error(issues.join('; '));
      const meta = sheet.meta, t = meta.thornvael;
      if (name !== `${t.unit}.json`) throw Error('filename does not match unit id');
      for (const file of [name, meta.image, t.mask]) {
        if (!files.includes(file)) throw Error(`missing exact-case file ${file}`);
        seen.add(file);
        const entry = manifest.find((a) => a.path === `${root}/${file}`);
        if (!entry || entry.license !== 'own' || !entry.source || !entry.note) throw Error(`missing generated-art provenance: ${file}`);
      }
      const color = decodePng(readFileSync(`${root}/${meta.image}`));
      const mask = decodePng(readFileSync(`${root}/${t.mask}`));
      if ([color, mask].some((im) => im.w !== meta.size.w || im.h !== meta.size.h)) throw Error('PNG dimensions differ from metadata');
      const channels = [0, 0, 0];
      const animationHashes = new Map();
      for (const [key, { frame: r }] of Object.entries(sheet.frames)) {
        let opaque = 0, marked = 0, top = r.h, bottom = -1;
        const hash = createHash('sha256');
        for (let y = r.y; y < r.y + r.h; y++) hash.update(color.pixels.subarray((y * color.w + r.x) * 4, (y * color.w + r.x + r.w) * 4));
        const sequence = key.slice(0, key.lastIndexOf('/'));
        if (!animationHashes.has(sequence)) animationHashes.set(sequence, new Set());
        animationHashes.get(sequence).add(hash.digest('hex'));
        for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) {
          const p = (y * color.w + x) * 4;
          if (color.pixels[p + 3]) {
            opaque++;
            if (x === r.x || y === r.y || x === r.x + r.w - 1 || y === r.y + r.h - 1)
              throw Error(`${key}: silhouette touches the cell border (possible clipping)`);
          }
          if (color.pixels[p + 3] > 128) { top = Math.min(top, y - r.y); bottom = Math.max(bottom, y - r.y); }
          if (mask.pixels[p + 3] > 128) {
            marked++;
            if (!color.pixels[p + 3]) throw Error(`${key}: mask outside colour silhouette`);
            for (let c = 0; c < 3; c++) if (mask.pixels[p + c] > 128) channels[c]++;
          }
        }
        if (!opaque || !marked) throw Error(`${key}: empty colour or mask frame`);
        if (key.split('/')[1] === 'stand') {
          // 64px logical cells must retain a readable subject, not silently
          // shrink the whole model to fit an overextended combat pose.
          const logicalHeight = (bottom - top + 1) * 64 / r.h;
          const bounds = t.unit === 'hero' ? [36, 48] : t.unit === 'archer' ? [32, 46] : [32, 47];
          if (logicalHeight < bounds[0] || logicalHeight > bounds[1])
            throw Error(`${key}: neutral subject height ${logicalHeight.toFixed(2)}px outside ${bounds.join('..')} logical px`);
        }
      }
      if (channels.some((n) => !n)) throw Error('RGB mask must contain all three palette regions');
      for (const [sequence, hashes] of animationHashes) if (hashes.size < 2) throw Error(`${sequence}: animation contains only repeated still frames`);
    } catch (error) { errors.push(`${root}/${name}: ${error.message}`); }
  }
  for (const unit of ['hero', 'archer', 'golem']) if (!files.includes(`${unit}.json`)) errors.push(`missing required unit ${unit}`);
  for (const file of files.filter((f) => f.endsWith('.png'))) if (!seen.has(file)) errors.push(`orphan atlas image ${file}`);
  errors.push(...checkHelmetAtlasFiles(root, provenance));
  return errors;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const errors = checkAtlasFiles();
  if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
  else console.log('Atlas contract, PNG pixels and provenance passed.');
}
