// Builds public/art/paket6/boss-anim.json from the decoded paket-6 boss animation
// sheets (bosses-idle/walk/attack-windup/attack-impact/roar/phase2/death).
//
// Run after `python public/art/paket6/decode.py bosses-`:
//   node tools/make-boss-anim-manifest.mjs
//
// The 12 boss sheets are 4x4 grids of 400px cells; cells 1..12 are the bosses in the
// order Ivan authored (R1 Arch-Mage, Arch-Warden, Captain Draven, Elder Juggernaut;
// R2 Ember Overlord, High-Tide Oracle, Inquisitor, Ironclad Leviathan; R3 Krag Ironhide,
// Lady Selene, Malakor, Matriarch Voss; R4 empty / not wired).
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const ART = join(ROOT, 'public/art');
const CELL_MIN_OPAQUE = 500;

// Sheet order + per-boss uniform scale multiplier on the shared baseCellPx.
// Scale targets: hero body ~129 world px. Standard bosses settle around 1.5-1.7x the
// hero, colossi/dragons around 1.8-2.0x. Uniform per boss, never per frame.
export const BOSS_CELL_ORDER = [
  { slug: 'arch-mage', cell: 1, scale: 1.75 },
  { slug: 'arch-warden', cell: 2, scale: 1.85 },
  { slug: 'captain-draven', cell: 3, scale: 1.7 },
  { slug: 'elder-juggernaut', cell: 4, scale: 2.15 },
  { slug: 'ember-overlord', cell: 5, scale: 2.1 },
  { slug: 'high-tide-oracle', cell: 6, scale: 1.6 },
  { slug: 'inquisitor', cell: 7, scale: 1.7 },
  { slug: 'ironclad-leviathan', cell: 8, scale: 2.25 },
  { slug: 'krag-ironhide', cell: 9, scale: 2.2 },
  { slug: 'lady-selene', cell: 10, scale: 1.7 },
  { slug: 'malakor', cell: 11, scale: 1.85 },
  { slug: 'matriarch-voss', cell: 12, scale: 1.9 },
];

// Data ids (unit families / super-unique ids / bosses.json ids) -> paket-6 boss slug.
export const BOSS_DATA_BINDINGS = {
  'krag-ironhide': 'krag-ironhide',
  'dreadlord-malakor': 'malakor',
  'malakor-the-drowned': 'malakor',
  malakor: 'malakor',
  'lady-selene': 'lady-selene',
  'matriarch-voss': 'matriarch-voss',
  'elder-juggernaut': 'elder-juggernaut',
  'arch-mage-malrik': 'arch-mage',
  'arch-mage': 'arch-mage',
  'arch-warden-korrath': 'arch-warden',
  'arch-warden': 'arch-warden',
  'ember-overlord-vorak': 'ember-overlord',
  'ember-overlord': 'ember-overlord',
  'captain-draven': 'captain-draven',
  'high-tide-oracle': 'high-tide-oracle',
  'inquisitor-varro': 'inquisitor',
  inquisitor: 'inquisitor',
  'ironclad-leviathan': 'ironclad-leviathan',
};

// Bosses that have a placed unit in the shipped maps (live on the map right now).
export const BOSS_LIVE_IN_MAPS = {
  'krag-ironhide': 'act1-world zone m09 (Ironhide Hunt) hand-placed boss unit / super-unique (unit 237)',
  malakor: 'map4-obsidian-caldera super-unique family dreadlord-malakor (data display name Lord Varakh, the Seal Keeper)',
};

// Bosses with a data record (bosses.json / boss-dialogue / mission-rosters) but no unit
// placed on any shipped map yet. The art / theme / roar bindings resolve by these ids,
// so they light up as soon as a map places the boss.
export const BOSS_DATA_ONLY = {
  'arch-mage': 'bosses.json arch-mage-malrik (Act 4 m39-flight-of-malrik), no placed unit',
  'arch-warden': 'bosses.json arch-warden-korrath (Act 4 m45-crown-of-order), no placed unit',
  'elder-juggernaut': 'bosses.json elder-juggernaut (Act 3 m32-elder-juggernaut), no placed unit',
  'ember-overlord': 'bosses.json ember-overlord-vorak (Act 4 m46-ember-reckoning), no placed unit',
  'lady-selene': 'bosses.json lady-selene (Act 2 m16-wardstone-rupture), no placed unit',
  'matriarch-voss': 'bosses.json matriarch-voss (Act 2 m19-hexer-capture), no placed unit',
  'high-tide-oracle': 'boss-dialogue + mission-rosters m40, no bosses.json entry / placed unit',
  inquisitor: 'boss-dialogue inquisitor-varro + mission-rosters m44, no bosses.json entry / placed unit',
  'ironclad-leviathan': 'boss-dialogue + mission-rosters m43, no bosses.json entry / placed unit',
};

// Slugs that exist only as dialogue / achievement names; no boss record and no map unit.
export const BOSS_MISSING_DATA = {
  'captain-draven': 'boss-dialogue / boss-extra / achievement-trigger name only; no bosses.json entry, no placed unit',
};

// Data bosses with no paket-6 boss cell: keep their current art (legacy story atlas or
// Slice B enemy animation) and list them honestly.
export const NO_PAKET6_ART_BOSSES = [
  'morvessa',
  'gorrathul',
  'vesperion',
  'ashkarath',
  'velen',
  'grok-tar',
  'mordred-the-ashen',
  'lord-captain-korvus',
  'baron-vane',
];

const SHEETS = {
  idle: ['bosses-idle'],
  walk: ['bosses-walk'],
  attack: ['bosses-attack-windup', 'bosses-attack-impact'],
  roar: ['bosses-roar'],
  phase2: ['bosses-phase2'],
  death: ['bosses-death'],
};

const paket6 = JSON.parse(readFileSync(join(ART, 'paket6/manifest.json'), 'utf8'));
const sheetByName = new Map(paket6.sheets.map((s) => [s.sheet.replace(/\.webp$/, ''), s]));

const cellUrl = (stem, idx) => {
  const sheet = sheetByName.get(stem);
  if (!sheet) throw new Error(`manifest missing sheet ${stem}`);
  const c = sheet.cells.find((x) => x.index === idx);
  if (!c) throw new Error(`manifest missing cell ${stem}-${idx}`);
  const rel = `art/paket6/sheets/${stem}/${c.file}`;
  const opaque = c.opaque_px ?? 0;
  const missing = c.missing === true || opaque < CELL_MIN_OPAQUE;
  if (!missing && !existsSync(join(ROOT, 'public', rel))) throw new Error(`missing decoded cell ${rel}`);
  return { rel, opaque, missing };
};

const bosses = {};
const missingCells = [];
const declaredSlugs = new Set(BOSS_CELL_ORDER.map((b) => b.slug));

for (const { slug, cell, scale } of BOSS_CELL_ORDER) {
  const frames = {};
  for (const [clip, stems] of Object.entries(SHEETS)) {
    const list = [];
    for (const stem of stems) {
      const info = cellUrl(stem, cell);
      if (info.missing) {
        throw new Error(`${slug}: ${clip} cell ${stem}#${cell} is empty (opaque ${info.opaque})`);
      }
      list.push(info.rel);
    }
    frames[clip] = clip === 'attack' ? list : list[0];
  }
  const dataIds = Object.entries(BOSS_DATA_BINDINGS)
    .filter(([, target]) => target === slug)
    .map(([id]) => id);
  bosses[slug] = {
    slug,
    cell,
    scale,
    cellSize: 400,
    pivot: [200, 400],
    frames: {
      idle: frames.idle,
      walk: frames.walk,
      attack: frames.attack,
      roar: frames.roar,
      phase2: frames.phase2,
      death: frames.death,
    },
    dataIds,
    liveInMaps: BOSS_LIVE_IN_MAPS[slug] ?? null,
    status: BOSS_LIVE_IN_MAPS[slug] ? 'live' : BOSS_DATA_ONLY[slug] ? 'data-only' : 'missing-data',
    note: BOSS_LIVE_IN_MAPS[slug] ?? BOSS_DATA_ONLY[slug] ?? BOSS_MISSING_DATA[slug] ?? '',
  };
}

// Cells 13..16 exist on the sheets but carry no boss (R4 is empty on idle/walk/phase2/death/attack-impact,
// and only faint fragments on roar). They are never wired; record them for transparency.
for (const stems of Object.values(SHEETS)) {
  for (const stem of stems) {
    const sheet = sheetByName.get(stem);
    for (const c of sheet.cells) {
      if (c.index > 12) {
        missingCells.push({
          sheet: stem,
          cell: c.index,
          file: `art/paket6/sheets/${stem}/${c.file}`,
          opaque_px: c.opaque_px ?? 0,
          reason: c.index > 12 && (c.opaque_px ?? 0) >= CELL_MIN_OPAQUE
            ? 'unused boss cell beyond the 12 authored bosses (not wired)'
            : 'empty boss cell (opaque_px < 500) - not wired as an invisible sprite',
        });
      }
    }
  }
}

const decodedSheets = Object.values(SHEETS).flat().sort();
const out = {
  version: 1,
  paket: 6,
  generatedBy: 'tools/make-boss-anim-manifest.mjs',
  baseCellPx: 118,
  pivot: [200, 400],
  cellSize: 400,
  source: 'Ivan/Muse paket 6 boss sheets (idle/walk/attack/roar/phase2/death) 22.12.2026',
  decodedSheets,
  slots: BOSS_CELL_ORDER,
  bosses,
  bindings: BOSS_DATA_BINDINGS,
  liveInMaps: BOSS_LIVE_IN_MAPS,
  dataOnly: BOSS_DATA_ONLY,
  missingData: BOSS_MISSING_DATA,
  noPaket6ArtBosses: NO_PAKET6_ART_BOSSES,
  missingCells,
  declaredSlugs: [...declaredSlugs],
};
const outPath = join(ART, 'paket6/boss-anim.json');
writeFileSync(outPath, `${JSON.stringify(out, null, 1)}\n`);
console.log(
  `wrote ${outPath}: ${Object.keys(bosses).length} bosses, ${decodedSheets.length} sheets, ` +
    `${missingCells.length} unused/missing cells, ${Object.keys(BOSS_DATA_BINDINGS).length} data bindings`,
);
