// One-off: slice the delivered 512x512 seamless bases into 32x32 tile variants.
// Chooses crops whose wrap edge is quiet so neighbouring tiles don't show a grid.
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const SRC = 'gemini-delivery/tiles';
const OUT = path.join('gemini-delivery', 'ready', 'tiles');
const BIOMES = [
  ['grass', 'tile_grass_base.png'],
  ['dirt', 'tile_dirt_base.png'],
  ['marsh', 'tile_marsh_base.png'],
];
const VARIANTS = 8;
const TILE = 32;
const MID = 64; // 512 / 8 -> 64px working image: one tile pixel == 1 screen px at zoom 1

fs.mkdirSync(OUT, { recursive: true });

async function load64(file) {
  const { data, info } = await sharp(file)
    .resize(MID, MID, { kernel: 'lanczos3' })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const px = new Float32Array(MID * MID * 3);
  for (let i = 0; i < MID * MID; i++) {
    px[i * 3] = data[i * info.channels];
    px[i * 3 + 1] = data[i * info.channels + 1];
    px[i * 3 + 2] = data[i * info.channels + 2];
  }
  return px;
}

const lum = (p, x, y) => 0.2126 * p[(y * MID + x) * 3] + 0.7152 * p[(y * MID + x) * 3 + 1] + 0.0722 * p[(y * MID + x) * 3 + 2];

function mirror(px, mx, my) {
  const out = new Float32Array(px.length);
  for (let y = 0; y < MID; y++) {
    for (let x = 0; x < MID; x++) {
      const sx = mx ? MID - 1 - x : x;
      const sy = my ? MID - 1 - y : y;
      const si = (sy * MID + sx) * 3;
      const di = (y * MID + x) * 3;
      out[di] = px[si]; out[di + 1] = px[si + 1]; out[di + 2] = px[si + 2];
    }
  }
  return out;
}

function crop(px, ox, oy) {
  const out = Buffer.alloc(TILE * TILE * 3);
  for (let y = 0; y < TILE; y++) {
    for (let x = 0; x < TILE; x++) {
      const sx = (ox + x) % MID;
      const sy = (oy + y) % MID;
      const si = (sy * MID + sx) * 3;
      const di = (y * TILE + x) * 3;
      out[di] = Math.round(px[si]);
      out[di + 1] = Math.round(px[si + 1]);
      out[di + 2] = Math.round(px[si + 2]);
    }
  }
  return out;
}

// Mean |dLum| between adjacent pixels: interior (normal detail) vs the four wrap edges.
function gradients(buf) {
  const L = (x, y) => {
    const i = (y * TILE + x) * 3;
    return 0.2126 * buf[i] + 0.7152 * buf[i + 1] + 0.0722 * buf[i + 2];
  };
  let interior = 0, n = 0;
  for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE - 1; x++) { interior += Math.abs(L(x + 1, y) - L(x, y)); n++; }
  for (let y = 0; y < TILE - 1; y++) for (let x = 0; x < TILE; x++) { interior += Math.abs(L(x, y + 1) - L(x, y)); n++; }
  interior /= n;
  let edge = 0, m = 0;
  for (let y = 0; y < TILE; y++) { edge += Math.abs(L(0, y) - L(TILE - 1, y)); m++; }
  for (let x = 0; x < TILE; x++) { edge += Math.abs(L(x, 0) - L(x, TILE - 1)); m++; }
  edge /= m;
  return { interior, edge, ratio: edge / Math.max(0.001, interior) };
}

const report = { generatedAt: new Date().toISOString(), tile: TILE, variants: VARIANTS, biomes: {} };

for (const [name, file] of BIOMES) {
  const src = path.join(SRC, file);
  const px = await load64(src);

  // Global luminance for reference.
  let sum = 0;
  for (let y = 0; y < MID; y++) for (let x = 0; x < MID; x++) sum += lum(px, x, y);
  const mean = sum / (MID * MID);

  // Mirroring a seamless texture keeps it seamless and gives four decorrelated copies,
  // so the eight variants don't all repeat the same clump of the source.
  const mirrored = [px, mirror(px, true, false), mirror(px, false, true), mirror(px, true, true)];
  const candidates = [];
  for (let m = 0; m < mirrored.length; m++) {
    for (let oy = 0; oy < MID; oy += 8) {
      for (let ox = 0; ox < MID; ox += 8) {
        const buf = crop(mirrored[m], ox, oy);
        const g = gradients(buf);
        candidates.push({ ox, oy, mirror: m, buf, ...g });
      }
    }
  }
  candidates.sort((a, b) => a.ratio - b.ratio);
  // Greedy: keep the quietest wrap edges, but force every variant to differ visibly
  // from the ones already chosen (mean abs pixel difference), so 8 crops never look alike.
  const diff = (a, b) => {
    let d = 0;
    for (let i = 0; i < a.length; i++) d += Math.abs(a[i] - b[i]);
    return d / a.length;
  };
  const chosen = [];
  for (const c of candidates) {
    if (chosen.length >= VARIANTS) break;
    if (chosen.every((p) => diff(p.buf, c.buf) >= 6)) chosen.push(c);
  }
  for (const c of candidates) if (chosen.length < VARIANTS && !chosen.includes(c)) chosen.push(c);

  const entries = [];
  for (let v = 0; v < chosen.length; v++) {
    const c = chosen[v];
    const outFile = path.join(OUT, `${name}-${v}.png`);
    await sharp(c.buf, { raw: { width: TILE, height: TILE, channels: 3 } }).png({ palette: false }).toFile(outFile);
    entries.push({
      frame: `${name}/${v}`,
      file: path.relative('.', outFile).replace(/\\/g, '/'),
      bytes: fs.statSync(outFile).size,
      offset: [c.ox, c.oy],
      mirror: ['none', 'flip-x', 'flip-y', 'flip-xy'][c.mirror],
      wrapRatio: Number(c.ratio.toFixed(2)),
      interiorGradient: Number(c.interior.toFixed(2)),
    });
  }

  // Mosaic check: 6x6 tiles picked by the same hash the game uses, so the measured
  // boundary discontinuity reflects real in-game adjacency, not a hand-picked order.
  const MOS = 6;
  const mosaic = Buffer.alloc(MOS * TILE * MOS * TILE * 3);
  const pick = (x, y) => (Math.abs((x * 73856093) ^ (y * 19349663)) % chosen.length);
  for (let ty = 0; ty < MOS; ty++) {
    for (let tx = 0; tx < MOS; tx++) {
      const b = chosen[pick(tx, ty)].buf;
      for (let y = 0; y < TILE; y++) {
        for (let x = 0; x < TILE; x++) {
          const s = (y * TILE + x) * 3;
          const d = ((ty * TILE + y) * (MOS * TILE) + tx * TILE + x) * 3;
          mosaic[d] = b[s]; mosaic[d + 1] = b[s + 1]; mosaic[d + 2] = b[s + 2];
        }
      }
    }
  }
  const M = MOS * TILE;
  const LL = (x, y) => 0.2126 * mosaic[(y * M + x) * 3] + 0.7152 * mosaic[(y * M + x) * 3 + 1] + 0.0722 * mosaic[(y * M + x) * 3 + 2];
  let interior = 0, n = 0;
  for (let y = 0; y < M; y++) for (let x = 0; x < M - 1; x++) { interior += Math.abs(LL(x + 1, y) - LL(x, y)); n++; }
  for (let y = 0; y < M - 1; y++) for (let x = 0; x < M; x++) { interior += Math.abs(LL(x, y + 1) - LL(x, y)); n++; }
  interior /= n;
  let seam = 0, m = 0;
  for (let k = 1; k < MOS; k++) {
    for (let y = 0; y < M; y++) { seam += Math.abs(LL(k * TILE, y) - LL(k * TILE - 1, y)); m++; }
    for (let x = 0; x < M; x++) { seam += Math.abs(LL(x, k * TILE) - LL(x, k * TILE - 1)); m++; }
  }
  seam /= m;

  await sharp(mosaic, { raw: { width: M, height: M, channels: 3 } })
    .resize(M * 2, M * 2, { kernel: 'nearest' })
    .png()
    .toFile(path.join(OUT, `_mosaic-${name}.png`));

  report.biomes[name] = {
    source: src.replace(/\\/g, '/'),
    sourceBytes: fs.statSync(src).size,
    meanLuminance: Number(mean.toFixed(1)),
    variants: entries,
    mosaicSeam: Number(seam.toFixed(2)),
    mosaicInterior: Number(interior.toFixed(2)),
    seamOverInterior: Number((seam / Math.max(0.001, interior)).toFixed(2)),
  };
}

fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2));

// Pack the same 24 tiles into the single tracked source sheet the atlas generator reads.
const SHEET = path.join('art-src', 'terrain-tiles.png');
fs.mkdirSync(path.dirname(SHEET), { recursive: true });
await sharp({
  create: { width: VARIANTS * TILE, height: BIOMES.length * TILE, channels: 3, background: { r: 0, g: 0, b: 0 } },
})
  .composite(BIOMES.flatMap(([name], row) =>
    Array.from({ length: VARIANTS }, (_, v) => ({ input: path.join(OUT, `${name}-${v}.png`), left: v * TILE, top: row * TILE })),
  ))
  .png({ compressionLevel: 9 })
  .toFile(SHEET);
console.log(`source sheet: ${SHEET} (rows: ${BIOMES.map(([n]) => n).join(', ')})`);

const lines = ['# Готови 32×32 плочки', '', `Изрязани от доставените 512×512 безшовни бази. По ${VARIANTS} варианта на биом, PNG RGB 32×32, готови за атласа.`, ''];
for (const [name, b] of Object.entries(report.biomes)) {
  lines.push(`## ${name}`, '', `- източник: \`${b.source}\` (${(b.sourceBytes / 1024).toFixed(0)} KB)`, `- средна яркост: ${b.meanLuminance}`, `- шев в мозайка 6×6: ${b.mosaicSeam} срещу вътрешен градиент ${b.mosaicInterior} → коефициент **${b.seamOverInterior}** (1.0 = шевът е невидим)`, '', '| вариант | файл | отместване | wrap коефициент |', '|---|---|---|---|');
  for (const v of b.variants) lines.push(`| ${v.frame} | \`${v.file}\` | ${v.offset.join(',')} | ${v.wrapRatio} |`);
  lines.push('');
}
lines.push('`_mosaic-<биом>.png` е 6×6 мозайка от вариантите при 2× мащаб — по нея се вижда дали има решетка.');
fs.writeFileSync(path.join(OUT, 'REPORT.md'), lines.join('\n') + '\n');

console.log(JSON.stringify(Object.fromEntries(Object.entries(report.biomes).map(([k, v]) => [k, { median: v.meanLuminance, seam: v.seamOverInterior, files: v.variants.length, bytes: v.variants.map((x) => x.bytes) }])), null, 2));
