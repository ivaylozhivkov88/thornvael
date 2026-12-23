// Builds the runtime manifest for the 16-direction actor sheets in public/art/paket12
// plus the curated paket13/14/15 replacement sheets that belong to the same actors.
// Output: public/art/paket12/anim.json (read-only on the art files themselves).
// Run: node tools/make-paket12-anim-manifest.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const P12 = 'art/paket12';
const P13 = 'art/paket13';
const P15 = 'art/paket15';

/** Curated replacement sheets (paket 13/14/15) for actors of paket 12. Clip -> relative file. */
const OVERRIDES = {
  // Matriarch Voss (010): armour + crown-band rework (13-007 walk/attack, 13-008 death)
  'paket12-010': {
    walk: `${P13}/paket13-007-walk.webp`,
    attack: `${P13}/paket13-007-attack.webp`,
    death: `${P13}/paket13-008-death.webp`,
  },
  // Henric Voss (025): lying death cells (13-014)
  'paket12-025': { death: `${P13}/paket13-014-death.webp` },
  // Mordred the Ashen (007): clearer face walk/hit + lying death (13-015)
  'paket12-007': {
    walk: `${P13}/paket13-015-walk.webp`,
    hit: `${P13}/paket13-015-hit.webp`,
    death: `${P13}/paket13-015-death.webp`,
  },
  // Edda Karg (031): removed second blade in WSW walk (13-016)
  'paket12-031': { walk: `${P13}/paket13-016-walk.webp` },
  // Rook Sallow (034): consistent shovel in walk/attack/hit (13-017)
  'paket12-034': {
    walk: `${P13}/paket13-017-walk.webp`,
    attack: `${P13}/paket13-017-attack.webp`,
    hit: `${P13}/paket13-017-hit.webp`,
  },
  // Sawyer Dobb (078): thinner saw + missing fingers (13-018)
  'paket12-078': { walk: `${P13}/paket13-018-walk.webp`, idle: `${P13}/paket13-018-idle.webp` },
  // Clerk Oswin (075), Runner Talia (077), Warden Hale (079), Miner Tomas (080), Drover Vane (081), Watchman Joren (074)
  'paket12-075': { walk: `${P13}/paket13-036-walk.webp`, idle: `${P13}/paket13-036-idle.webp` },
  'paket12-077': { walk: `${P13}/paket13-037-walk.webp`, idle: `${P13}/paket13-037-idle.webp` },
  'paket12-079': {
    walk: `${P13}/paket13-038-walk.webp`,
    idle: `${P13}/paket13-038-idle.webp`,
    attack: `${P13}/paket13-038-attack.webp`,
  },
  'paket12-080': { walk: `${P13}/paket13-039-walk.webp`, idle: `${P13}/paket13-039-idle.webp` },
  'paket12-081': { walk: `${P13}/paket13-040-walk.webp`, idle: `${P13}/paket13-040-idle.webp` },
  'paket12-074': {
    walk: `${P13}/paket13-041-walk.webp`,
    idle: `${P13}/paket13-041-idle.webp`,
    attack: `${P13}/paket13-041-attack.webp`,
  },
  // Six field-NPC variants chosen for Phase 3 (paket 13 block C 022-027 + paket 15-004 completions,
  // paket 14-014 single-boot fix for Corporal Vane).
  'paket12-092': {
    walk: `${P13}/paket13-022-walk.webp`,
    idle: `${P13}/paket13-022-idle.webp`,
    attack: `${P15}/paket15-004-022-attack.webp`,
  },
  'paket12-093': {
    walk: `${P13}/paket13-023-walk.webp`,
    idle: `${P13}/paket13-023-idle.webp`,
    attack: `${P15}/paket15-004-023-attack.webp`,
  },
  'paket12-096': {
    walk: `${P13}/paket13-024-walk.webp`,
    idle: 'art/paket14/paket14-014-idle.webp',
    attack: 'art/paket14/paket14-014-attack.webp',
  },
  'paket12-099': {
    walk: `${P13}/paket13-025-walk.webp`,
    idle: `${P13}/paket13-025-idle.webp`,
    attack: `${P15}/paket15-004-025-attack.webp`,
  },
  'paket12-105': {
    walk: `${P13}/paket13-026-walk.webp`,
    idle: `${P13}/paket13-026-idle.webp`,
    attack: `${P15}/paket15-004-026-attack.webp`,
  },
  'paket12-109': {
    walk: `${P15}/paket15-004-027-walk.webp`,
    idle: `${P15}/paket15-004-027-idle.webp`,
    attack: `${P13}/paket13-027-attack.webp`,
  },
};

/** Mercenary special sheets from paket 15-003 (021-044). */
for (let n = 21; n <= 44; n++) {
  const id = `paket12-${String(n).padStart(3, '0')}`;
  const rel = `${P15}/paket15-003-merc-${String(n).padStart(3, '0')}-special.webp`;
  OVERRIDES[id] = { ...(OVERRIDES[id] ?? {}), special: rel };
}

/** Units 001-119 are actors (bosses, enemies, mercs, town/field NPCs); 120-160 are hero pieces. */
const ACTOR_MAX = 119;
const GRID = 4;

async function dims(abs) {
  const m = await sharp(abs).metadata();
  return [m.width, m.height];
}

async function clipEntry(rel, manifestMeta) {
  const abs = resolve(ROOT, 'public', rel);
  if (!existsSync(abs)) return null;
  let sheet;
  let cell;
  let pivot;
  let baseline;
  if (manifestMeta) {
    sheet = manifestMeta.sheetSize;
    cell = manifestMeta.cellSize;
    pivot = manifestMeta.pivot;
    baseline = manifestMeta.baseline;
  } else {
    sheet = await dims(abs);
    const cw = Math.round(sheet[0] / GRID);
    const ch = Math.round(sheet[1] / GRID);
    cell = [cw, ch];
    baseline = Math.round(ch * 0.97);
    pivot = [Math.round(cw / 2), baseline];
  }
  // Reject sheets that are not a clean 4x4 grid.
  if (!sheet || sheet[0] % GRID || sheet[1] % GRID) throw new Error(`Bad sheet size ${rel}: ${sheet}`);
  return { file: rel, sheet, cell, pivot, baseline, cols: GRID, rows: GRID };
}

const source = JSON.parse(readFileSync(resolve(ROOT, 'public/art/paket12/manifest.json'), 'utf8'));
const units = {};
const missing = [];
for (let n = 1; n <= ACTOR_MAX; n++) {
  const id = `paket12-${String(n).padStart(3, '0')}`;
  const src = source.units[id];
  if (!src) { missing.push(id); continue; }
  const clips = {};
  for (const clip of src.clips) {
    const meta = src.clipMeta[clip];
    const entry = await clipEntry(`${P12}/${src.files[clip]}`, meta);
    if (entry) clips[clip] = entry;
  }
  for (const [clip, rel] of Object.entries(OVERRIDES[id] ?? {})) {
    const entry = await clipEntry(rel, null);
    if (entry) clips[clip] = entry;
    else missing.push(`${id}:${clip}`);
  }
  units[id] = { clips, override: Object.keys(OVERRIDES[id] ?? {}) };
}

const out = {
  version: 1,
  paket: 12,
  generatedBy: 'tools/make-paket12-anim-manifest.mjs',
  directions: 16,
  grid: [GRID, GRID],
  sourceManifest: 'art/paket12/manifest.json',
  notes: 'Runtime manifest for 16-dir actor sheets (units 001-119) with curated paket13/14/15 replacement clips. Pivot/baseline come from the source manifest (or cell*0.97 for replacement sheets); sheets are keyed at load time (alpha or magenta chroma-key).',
  unitCount: Object.keys(units).length,
  clipsPerUnit: {
    'walk+attack+hit+death+special': Object.values(units).filter((u) => ['walk', 'attack', 'hit', 'death', 'special'].every((c) => u.clips[c])).length,
    walkOnly: Object.values(units).filter((u) => Object.keys(u.clips).length === 1).length,
  },
  units,
  missing,
};
writeFileSync(resolve(ROOT, 'public/art/paket12/anim.json'), JSON.stringify(out, null, 1));
const clipCount = Object.values(units).reduce((a, u) => a + Object.keys(u.clips).length, 0);
console.log(`anim.json: ${out.unitCount} units, ${clipCount} clip sheets, missing ${missing.length}`);
if (missing.length) console.log('missing:', missing.join(', '));
