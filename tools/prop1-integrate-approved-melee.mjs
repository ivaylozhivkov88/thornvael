import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';

// Every name is an existing base gear definition. Where one approved style is
// absent for a sex, use that sex's existing visual from the same weapon family.
// This table adds no gameplay items, stats or art that isn't in doll-test.
const gear = {
  'Rusty Sword': ['short_sword', 'short_sword'],
  'Iron Sword': ['sword', 'sword'],
  'Steel Sword': ['sword', 'sword'],
  'Knight Sword': ['knight_sword', 'light_sword'],
  'Thorn Blade': ['falchion', 'falchion'],
  'Adamantium Needle': ['stiletto', 'stiletto'],
  'Woodcutter Handaxe': ['hatchet', 'hatchet'],
  'Bearded Battleaxe': ['axe', 'axe'],
  'Tempered War Axe': ['battle_axe_v2', 'battle_axe_v2'],
  'Crescent Broadaxe': ['double_axe', 'battle_hatchet'],
  'Berserker Decapitator': ['double_axe', 'battle_hatchet'],
  'Spiked Cudgel': ['spiked_club_v2', 'spiked_club_v2'],
  'Flanged Mace': ['flanged_mace', 'mace_v2'],
  'Heavy Morningstar': ['mace', 'mace'],
  'Steel Warhammer': ['warhammer', 'warhammer'],
  'Obsidian Greatmaul': ['heavy_hammer', 'warhammer'],
  'Flint Stiletto': ['stiletto', 'stiletto'],
  'Steel Rondel': ['dagger', 'dagger'],
  'Duelist Poignard': ['dagger', 'dagger'],
  'Main-Gauche': ['dagger', 'dagger'],
  'Shadow Dirk': ['dagger', 'curved_dagger'],
  'Two-Handed Claymore': ['claymore_v2', 'claymore_v2'],
  'Bastard Greatsword': ['claymore_v2', 'claymore_v2'],
  'Flamberge': ['claymore_v2', 'claymore_v2'],
  'Executioner Blade': ['cleaver_v2', 'cleaver_v2'],
  'Dreadnought Zweihander': ['claymore_v2', 'claymore_v2'],
};
const authoredNamedGear = {
  "Redmarsh Reaver's Cleaver": ['cleaver_v2', 'cleaver_v2'],
  'Cleaver of the Bog Troll': ['cleaver', 'cleaver'],
  'Crown-Forged Greatmaul': ['heavy_hammer', 'warhammer'],
  'Hammer of the Earth-Breaker': ['heavy_hammer', 'warhammer'],
  'Obsidian Doom-Maul': ['heavy_hammer', 'warhammer'],
  'Whispering Dirk of the Fen-Strider': ['dagger', 'dagger'],
};

const path = 'src/doll-layers.json';
const tables = JSON.parse(readFileSync(path, 'utf8'));
const authoredItems = JSON.parse(readFileSync('public/data/items.json', 'utf8')).items;
for (const name of Object.keys(gear)) {
  if (!authoredItems.some(item => item.name === name && item.slot === 'weapon')) throw Error(`Missing existing weapon: ${name}`);
}
const namedSource = readFileSync('src/sim/affixes.ts', 'utf8') + readFileSync('src/sim/sets.ts', 'utf8');
for (const name of Object.keys(authoredNamedGear)) {
  if (!namedSource.includes(name)) throw Error(`Missing existing named weapon: ${name}`);
}
const contentDir = 'public/data/content';
const contentUniques = readdirSync(contentDir).filter(file => /^uniques.*\.json$/.test(file)).flatMap(file => {
  const data = JSON.parse(readFileSync(`${contentDir}/${file}`, 'utf8'));
  return Array.isArray(data) ? data : [];
});
for (const [body, table] of Object.entries(tables)) {
  const sex = body.endsWith('-f') ? 'f' : 'm';
  for (const [name, styles] of Object.entries({ ...gear, ...authoredNamedGear })) {
    const style = styles[sex === 'f' ? 1 : 0];
    const file = `melee-${style}--fit.png`;
    const dir = `doll-anchored/${sex}`;
    if (!existsSync(`public/townart/${dir}/${file}`)) throw Error(`Missing approved fit: ${sex} ${style}`);
    table[`weapon:${name}`] = { file, x: 0, y: 0, w: 100, h: 100, full: true, dir, rot: 0, ox: 50, oy: 50, paintedSkin: true };
  }
  // These authored weapons state the implement in their name/lore. Reuse an
  // identical already-fitted school style; no new gameplay item is created.
  table['weapon:Glacial Shard of the First Frost'] = { ...table['weapon:Amber Focus Wand'] };
  table['weapon:Caduceus of the Dawn-Bearer'] = { ...table['weapon:Oak Staff'] };
  table['weapon:Zephyr-Bough of the Tempest'] = { ...table['weapon:Salt-Mirage Longbow'] };
  // Content uniques have an explicit existing base gear definition. Retire
  // their old floating sprite in favour of that base's current approved fit.
  for (const unique of contentUniques) {
    const key = `weapon:${unique.name}`;
    const old = table[key];
    const fittedBase = table[`weapon:${unique.base}`];
    if (old?.dir === 'doll-new' && fittedBase?.dir === `doll-anchored/${sex}`) {
      table[key] = { ...fittedBase };
    }
  }
}
writeFileSync(path, `${JSON.stringify(tables, null, 1)}\n`);
