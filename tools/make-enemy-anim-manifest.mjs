// Builds public/art/paket6/enemy-anim.json from the decoded paket-6 enemy sheets
// (enemies-act1..4 walk/attack/hit/death/special-cast), the paket-5 standing poses
// (enemies-act2/3/4) and the cell -> real monster-family mapping below.
//
// Run after `python public/art/paket6/decode.py enemies-act` and the paket-5 decoders:
//   node tools/make-enemy-anim-manifest.mjs
//
// Cells with opaque_px < 500 (empty special-cast slots) are listed in missingCells and
// never emitted as frames; the runtime falls back to the attack wind-up frame for cast.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const ART = join(ROOT, 'public/art');
const CELL_MIN_OPAQUE = 500;

// family -> [act, 1-based cell, per-family uniform size multiplier].
// Only real monster families from public/data/monsters.json (draft cells without a
// data family — gnoll/imp/skeleton/zombie, act3 cells 9-16, act4 cells 11-16 — stay out).
export const ENEMY_ART_MAP = {
  // Act 1 families (best real cell; some overlap sheets keep the home-act art)
  'briar-hound': [1, 1, 0.95],
  'thorn-boar': [1, 2, 1.0],
  'cinderling': [1, 7, 0.8],
  'gloom-stag': [1, 10, 1.0],
  'fallen-shaman': [1, 11, 0.98],
  'quill-fiend': [1, 12, 0.9],
  'rootbound': [1, 13, 1.1],
  // Act 2 families
  'dune-lurker': [2, 1, 0.9],
  'sand-raider': [2, 2, 0.98],
  'dune-scarab': [2, 3, 0.85],
  'claw-viper': [2, 4, 0.95],
  'dune-beast': [2, 5, 0.9],
  'maggot-swarm': [2, 6, 0.72],
  'basalt-brute': [2, 7, 1.22],
  'pale-burrower': [2, 8, 0.82],
  'salt-crab': [2, 9, 0.85],
  'fetish-blowdart': [2, 10, 0.9],
  'witch-doctor': [2, 11, 0.98],
  'spore-matron': [2, 12, 1.02],
  'mire-wisp': [2, 13, 0.86],
  'flintback': [2, 14, 0.85],
  'lantern-eel': [2, 15, 0.88],
  'silt-colossus': [2, 16, 1.22],
  // Act 3 families
  'hollow-knight': [3, 1, 1.0],
  'hollow-king': [3, 2, 1.1],
  'greater-mummy': [3, 3, 1.0],
  'ruin-mite': [3, 4, 0.78],
  'night-orchard': [3, 5, 1.08],
  'rift-moth': [3, 6, 0.9],
  'ash-weaver': [3, 8, 0.98],
  // Act 4 families
  'redglass-drake': [4, 3, 1.12],
  'doom-knight': [4, 5, 1.08],
  'cinderhorn': [4, 6, 1.22],
  'anvilmaw-smith': [4, 7, 1.28],
  'cinder-shaman': [4, 9, 0.98],
};

export const CLIP_SHEETS = {
  walk: ['walk-frame1', 'walk-frame2', 'walk-frame3', 'walk-frame4'],
  attack: ['attack-windup', 'attack-impact'],
  cast: ['special-cast'],
  hurt: ['hit'],
  die: ['death'],
};

function loadJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

const paket6 = loadJson(join(ART, 'paket6/manifest.json'));
const sheetByName = new Map(paket6.sheets.map((s) => [s.sheet.replace(/\.webp$/, ''), s]));

// standing poses from paket 5, keyed by slug from the manifest name (`slug`)
const P5_SLUG_ALIASES = {
  'dread-knight': 'doom-knight',
  'cinder-shaman': 'fallen-shaman',
  'cinder-warder': 'cinder-shaman',
};
const standingBySlug = new Map();
for (const act of [2, 3, 4]) {
  const man = loadJson(join(ART, `enemies-act${act}/manifest.json`));
  for (const e of man) {
    let m = /`([a-z0-9-]+)`/.exec(e.name);
    if (!m) {
      const stem = e.file.split('/').pop().replace(/\.png$/, '');
      m = [null, P5_SLUG_ALIASES[stem] ?? stem];
    }
    if (!m) continue;
    const rel = `art/${e.file}`;
    if (!existsSync(join(ROOT, 'public', rel))) throw new Error(`missing standing pose ${rel}`);
    const list = standingBySlug.get(m[1]) ?? [];
    if (!list.some((x) => x.act === act)) list.push({ act, rel, size: e.size, pivot: e.pivot });
    standingBySlug.set(m[1], list);
  }
}

const cellUrl = (act, suffix, idx) => {
  const stem = `enemies-act${act}-${suffix}`;
  const sheet = sheetByName.get(stem);
  if (!sheet) throw new Error(`manifest missing sheet ${stem}`);
  const c = sheet.cells.find((x) => x.index === idx);
  if (!c) throw new Error(`manifest missing cell ${stem}-${idx}`);
  const rel = `art/paket6/sheets/${stem}/${c.file}`;
  if (!existsSync(join(ROOT, 'public', rel))) throw new Error(`missing decoded cell ${rel}`);
  return { rel, opaque: c.opaque_px ?? null, missing: c.missing === true || (c.opaque_px ?? 0) < CELL_MIN_OPAQUE };
};

const families = {};
const missingCells = [];
for (const act of [1, 2, 3, 4]) {
  for (const [suffix] of Object.entries(CLIP_SHEETS).flatMap(([, list]) => list.map((x) => [x]))) {
    const stem = `enemies-act${act}-${suffix}`;
    const sheet = sheetByName.get(stem);
    if (!sheet) continue;
    for (const c of sheet.cells) {
      if ((c.opaque_px ?? 0) < CELL_MIN_OPAQUE) {
        missingCells.push({
          sheet: stem,
          cell: c.index,
          file: `art/paket6/sheets/${stem}/${c.file}`,
          opaque_px: c.opaque_px ?? 0,
          reason: 'empty cell (opaque_px < 500) — not wired as an invisible sprite',
        });
      }
    }
  }
}

for (const [family, [act, cell, scale]] of Object.entries(ENEMY_ART_MAP)) {
  const frames = {};
  for (const [clip, suffixes] of Object.entries(CLIP_SHEETS)) {
    const list = [];
    for (const suffix of suffixes) {
      const info = cellUrl(act, suffix, cell);
      if (info.missing) {
        if (clip === 'walk' || clip === 'attack' || clip === 'hurt' || clip === 'die') {
          throw new Error(`${family}: ${clip} frame ${suffix} is empty (cell ${act}/${cell})`);
        }
        continue;
      }
      list.push(info.rel);
    }
    frames[clip] = list;
  }
  const standOwn = standingBySlug.get(family)?.find((x) => x.act === act);
  // Standing pose from paket 5 is used only when it belongs to the same act as the
  // chosen animation sheet; otherwise stand = first walk frame (consistent art).
  const stand = standOwn ? standOwn.rel : frames.walk[0];
  families[family] = {
    family,
    act,
    cell,
    scale,
    cellSize: 400,
    pivot: [200, 400],
    frames: { stand, ...frames },
    missing: {
      cast: frames.cast.length === 0,
    },
  };
}

const familiesInData = loadJson(join(ROOT, 'public/data/monsters.json')).families.map((f) => f.id);
const unmapped = familiesInData.filter((id) => !families[id]);

const decodedSheets = readdirSync(join(ART, 'paket6/sheets'))
  .filter((d) => d.startsWith('enemies-act'))
  .sort();

const out = {
  version: 1,
  paket: 6,
  generatedBy: 'tools/make-enemy-anim-manifest.mjs',
  baseCellPx: 118,
  pivot: [200, 400],
  cellSize: 400,
  source: 'Ivan/Muse paket 5 (standing) + paket 6 (walk/attack/hit/death/special-cast) 22.12.2026',
  decodedSheets,
  families,
  missingCells,
  unmappedFamilies: unmapped,
};
const outPath = join(ART, 'paket6/enemy-anim.json');
writeFileSync(outPath, `${JSON.stringify(out, null, 1)}\n`);
console.log(
  `wrote ${outPath}: ${Object.keys(families).length} families, ${decodedSheets.length} sheets, ` +
    `${missingCells.length} missing cells, ${unmapped.length} unmapped families`,
);
