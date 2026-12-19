import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const path = 'src/doll-layers.json';
const tables = JSON.parse(readFileSync(path, 'utf8'));

function helmFitName(file) {
  const stem = file.replace(/\.png$/, '').replace(/^helm--/, '');
  return `helm-${stem}--fit.png`;
}

let helmEntries = 0;
for (const [body, table] of Object.entries(tables)) {
  const sex = body.endsWith('-f') ? 'f' : 'm';
  for (const [key, layer] of Object.entries(table)) {
    if (!key.startsWith('helm')) continue;
    if (!layer.full) {
      const file = helmFitName(layer.file);
      if (!existsSync(`public/townart/doll-anchored/${sex}/${file}`)) throw new Error(`missing fitted helm ${sex}/${file}`);
      table[key] = { file, x: 0, y: 0, w: 100, h: 100, full: true, dir: `doll-anchored/${sex}`, rot: 0, ox: 50, oy: 50 };
      helmEntries++;
    }
  }
  // WIRE3: the two remaining legacy hanging melee uniques move onto the current fitted melee art.
  const colossus = { file: 'melee-claymore_v2--fit.png', x: 0, y: 0, w: 100, h: 100, full: true, dir: `doll-anchored/${sex}`, rot: 0, ox: 50, oy: 50, paintedSkin: true };
  const crescent = { file: 'melee-war_sickle--fit.png', x: 0, y: 0, w: 100, h: 100, full: true, dir: 'doll-anchored/f', rot: 0, ox: 50, oy: 50, paintedSkin: true };
  if (!existsSync(`public/townart/${colossus.dir}/${colossus.file}`)) throw new Error(`missing ${colossus.dir}/${colossus.file}`);
  if (!existsSync(`public/townart/${crescent.dir}/${crescent.file}`)) throw new Error(`missing ${crescent.dir}/${crescent.file}`);
  table['weapon:Colossus of the Fallen Dynasty'] = { ...colossus };
  table["weapon:Blood-Drinker's Crescent"] = { ...crescent };
}
writeFileSync(path, `${JSON.stringify(tables, null, 1)}\n`);

// Migrate the approved doll-test page helm entries to the same anchored layers.
const htmlPath = 'public/doll-test.html';
let html = readFileSync(htmlPath, 'utf8');
const match = /const DATA = (\{.*?\});\r?\n/.exec(html);
if (!match) throw new Error('DATA not found in doll-test.html');
const DATA = JSON.parse(match[1]);
let pageHelms = 0;
for (const body of ['warrior-m', 'warrior-f']) {
  const sex = body.endsWith('-f') ? 'f' : 'm';
  for (const [key, layer] of Object.entries(DATA.bodies[body])) {
    if (!key.startsWith('helm:')) continue;
    const stem = layer.file.split('/').pop().replace(/\.png$/, '').replace(/^helm--/, '');
    const file = `townart/doll-anchored/${sex}/helm-${stem}--fit.png`;
    if (!existsSync(`public/${file}`)) throw new Error(`missing page helm ${file}`);
    DATA.bodies[body][key] = { file, x: 0, y: 0, w: 100, h: 100, rot: 0, scale: 1 };
    pageHelms++;
  }
}
const nl = html.includes('\r\n') ? '\r\n' : '\n';
html = html.slice(0, match.index) + `const DATA = ${JSON.stringify(DATA)};${nl}` + html.slice(match.index + match[0].length);
writeFileSync(htmlPath, html);

// Provenance entries for the new anchored helm PNGs (append to the assets array, preserving format).
const assetsPath = 'assets.json';
const assetsText = readFileSync(assetsPath, 'utf8');
if (!assetsText.includes('public/townart/doll-anchored/m/helm-sallet--fit.png')) {
  const dirs = ['m', 'f'];
  const rows = [];
  for (const sex of dirs) {
    const dir = `public/townart/doll-anchored/${sex}`;
    const files = JSON.parse(readFileSync(path, 'utf8'));
    const names = new Set();
    for (const table of Object.values(files)) for (const [k, l] of Object.entries(table)) {
      if (k.startsWith('helm') && l.dir === `doll-anchored/${sex}` && l.full) names.add(l.file);
    }
    for (const file of [...names].sort()) {
      rows.push({ path: `${dir}/${file}`, license: 'own', source: 'tools/wire3-fit-approved-helms.py from approved legacy pct-box helm sprite (source art unchanged)', note: 'WIRE3: full-canvas 597x800 anchored render of approved helm layer' });
    }
  }
  const block = rows.map((r) => `  {\n   "path": ${JSON.stringify(r.path)},\n   "license": ${JSON.stringify(r.license)},\n   "source": ${JSON.stringify(r.source)},\n   "note": ${JSON.stringify(r.note)}\n  }`).join(',\n');
  const marker = '\n ],\n';
  const pos = assetsText.indexOf(marker);
  if (pos < 0) throw new Error('assets array end not found');
  const updated = assetsText.slice(0, pos) + ',\n' + block + assetsText.slice(pos);
  writeFileSync(assetsPath, updated);
  console.log('assets entries added', rows.length);
}
console.log({ helmEntries, pageHelms });
