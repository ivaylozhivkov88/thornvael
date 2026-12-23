/**
 * Generates public/data/content/npc-routines.json for all 75 story NPCs
 * (29 town NPCs from npcs.json + 46 field NPCs from field-npcs.json).
 *
 * Every NPC gets:
 *  - 6 time-of-day phases (night, dawn, morning, midday, afternoon, evening) with a real town POI,
 *    a role-based activity, an animation clip (idle/attack/special) and a short bark line;
 *  - 1-2 reciprocal talk partners (same town/phase/POI, two short lines);
 *  - quest/flag-driven changes (real side-quest ids and campaign flags) with a new phase stop/activity
 *    and an after-quest line.
 *
 * Run: node tools/make-npc-routines.mjs   (writes the JSON; deterministic, no randomness)
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const readJson = (p) => JSON.parse(readFileSync(resolve(ROOT, p), 'utf8'));
const npcs = readJson('public/data/content/npcs.json');
const fieldNpcs = readJson('public/data/content/field-npcs.json');

export const PHASES = ['night', 'dawn', 'morning', 'midday', 'afternoon', 'evening'];
export const PHASE_HOURS = {
  night: [22, 5],
  dawn: [5, 8],
  morning: [8, 11],
  midday: [11, 14],
  afternoon: [14, 18],
  evening: [18, 22],
};

/** Real, walkable town POIs (validated against both the mission map and the act world map). */
export const TOWNS = {
  'town-thornwick': {
    act: 1,
    map: 'act1-world',
    mission: 'thornwick-market',
    name: 'Thornwick',
    pois: {
      'reeve-hall': { name: 'Reeve\'s hall', x: 12, y: 13 },
      'parade-ground': { name: 'Parade ground', x: 15, y: 13 },
      'market': { name: 'Market square', x: 17, y: 15 },
      'market-lane': { name: 'Market lane', x: 13, y: 15 },
      'academy': { name: 'Academy', x: 22, y: 14 },
      'smithy': { name: 'Smithy', x: 31, y: 15 },
      'bellows': { name: 'Smithy bellows', x: 34, y: 14 },
      'alchemist': { name: 'Alchemist\'s shop', x: 24, y: 15 },
      'tavern': { name: 'Tavern', x: 10, y: 11 },
      'tavern-yard': { name: 'Tavern yard', x: 11, y: 12 },
      'north-gate': { name: 'North gate', x: 26, y: 6 },
      'east-gate': { name: 'East gate', x: 47, y: 22 },
      'mill': { name: 'Mill', x: 26, y: 13 },
      'granary': { name: 'Granary', x: 40, y: 15 },
      'graveyard': { name: 'Graveyard', x: 14, y: 24 },
      'stable': { name: 'Stable', x: 35, y: 24 },
      'docks': { name: 'Docks', x: 38, y: 31 },
      'dockside': { name: 'Dockside', x: 41, y: 31 },
      'tollhouse': { name: 'Tollhouse', x: 12, y: 20 },
      'peat-cuts': { name: 'Peat cuts', x: 16, y: 28 },
      'ferry-alder': { name: 'Alder ferry', x: 10, y: 18 },
      'sawmill': { name: 'Sawmill', x: 8, y: 24 },
      'willow': { name: 'Willow sink', x: 30, y: 22 },
      'herbalist': { name: 'Herbalist\'s stall', x: 38, y: 20 },
      'cairn': { name: 'Cairn stones', x: 42, y: 26 },
      'bridge': { name: 'Bridge', x: 46, y: 26 },
      'survey-hill': { name: 'Survey hill', x: 34, y: 20 },
      'quarry': { name: 'Quarry', x: 40, y: 24 },
      'north-road': { name: 'North road', x: 44, y: 8 },
      'east-road': { name: 'East road', x: 44, y: 14 },
    },
  },
  'town-redmarsh': {
    act: 2,
    map: 'act2-world',
    mission: 'redmarsh-outpost',
    name: 'Redmarsh Outpost',
    pois: {
      'quartermaster': { name: 'Quartermaster\'s stall', x: 16, y: 13 },
      'water-stall': { name: 'Water stall', x: 10, y: 13 },
      'archive': { name: 'Archive rubbings stall', x: 22, y: 13 },
      'north-gate': { name: 'North gate', x: 26, y: 6 },
      'east-gate': { name: 'East gate', x: 46, y: 18 },
      'caravan-yard': { name: 'Caravan yard', x: 14, y: 19 },
      'cistern': { name: 'Cistern', x: 38, y: 13 },
      'cistern-rim': { name: 'Cistern rim', x: 24, y: 17 },
      'salt-scale': { name: 'Salt-scale counter', x: 19, y: 19 },
      'outpost-watch': { name: 'Outpost watch-post', x: 34, y: 19 },
      'watch-ridge': { name: 'Watch ridge', x: 36, y: 19 },
      'mule-yard': { name: 'Mule yard', x: 40, y: 23 },
      'quarry': { name: 'Quarry terrace', x: 28, y: 13 },
      'alkali-flats': { name: 'Alkali flats', x: 12, y: 17 },
      'wardstone': { name: 'Wardstone monolith', x: 32, y: 15 },
      'peat-cuts': { name: 'Peat cuts', x: 36, y: 18 },
      'fen-hermitage': { name: 'Fen hermitage', x: 28, y: 14 },
      'leech-tent': { name: 'Leech apothecary tent', x: 12, y: 18 },
      'dike-line': { name: 'Dike survey line', x: 32, y: 16 },
      'scavenger-dock': { name: 'Scavenger\'s dock', x: 24, y: 18 },
      'penitent-post': { name: 'Penitent post', x: 38, y: 15 },
      'well-yard': { name: 'Well yard', x: 24, y: 16 },
      'outpost-square': { name: 'Outpost square', x: 20, y: 14 },
    },
  },
  'town-oakhaven': {
    act: 3,
    map: 'act3-world',
    mission: 'oakhaven-bastion',
    name: 'Oakhaven Bastion',
    pois: {
      'infirmary': { name: 'Healer\'s infirmary', x: 38, y: 14 },
      'lighthouse': { name: 'Lighthouse', x: 38, y: 15 },
      'net-mender': { name: 'Net-mender\'s stall', x: 22, y: 14 },
      'ward-hall': { name: 'Ward hall', x: 22, y: 13 },
      'bastion-keep': { name: 'Bastion keep', x: 32, y: 13 },
      'armory': { name: 'Armory', x: 16, y: 13 },
      'quarterdeck': { name: 'Quarterdeck', x: 10, y: 13 },
      'north-gate': { name: 'North gate', x: 26, y: 6 },
      'pier-west': { name: 'West pier', x: 19, y: 35 },
      'pier-east': { name: 'East pier', x: 35, y: 35 },
      'seawall': { name: 'Seawall', x: 14, y: 30 },
      'drydock': { name: 'Drydock', x: 32, y: 27 },
      'cliff-perch': { name: 'Cliff perch', x: 32, y: 28 },
      'drill-yard': { name: 'Drill yard', x: 18, y: 27 },
      'cistern-head': { name: 'Cistern head', x: 26, y: 16 },
      'tide-line': { name: 'Tide line', x: 30, y: 30 },
      'harbor-steps': { name: 'Harbor steps', x: 26, y: 33 },
      'market-dock': { name: 'Market dock', x: 24, y: 24 },
      'council-steps': { name: 'Council steps', x: 20, y: 16 },
    },
  },
  'town-ironcamp': {
    act: 4,
    map: 'act4-world',
    mission: 'highcrest-citadel',
    name: 'Highcrest Citadel',
    pois: {
      'weaponsmith': { name: 'Weaponsmith forge', x: 16, y: 12 },
      'forge-floor': { name: 'Forge floor', x: 16, y: 13 },
      'archives': { name: 'Ash archives', x: 22, y: 12 },
      'command-post': { name: 'Command post', x: 32, y: 12 },
      'commander-yard': { name: 'Commander\'s yard', x: 32, y: 14 },
      'harbor-marshal': { name: 'Harbor marshal\'s post', x: 38, y: 12 },
      'mess-hall': { name: 'Mess hall', x: 10, y: 12 },
      'north-gate': { name: 'North gate', x: 26, y: 6 },
      'south-gate': { name: 'South gate', x: 26, y: 32 },
      'powder-yard': { name: 'Powder yard', x: 10, y: 28 },
      'bastion-yard': { name: 'Bastion quartermaster yard', x: 18, y: 28 },
      'caldera-cistern': { name: 'Caldera cistern', x: 32, y: 28 },
      'smuggler-nook': { name: 'Smuggler\'s nook', x: 38, y: 13 },
      'ash-shrine': { name: 'Ash shrine', x: 24, y: 15 },
      'glacis': { name: 'Glacis', x: 30, y: 30 },
      'threshold-stair': { name: 'Threshold stair', x: 24, y: 20 },
    },
  },
};

/**
 * Profile tuple: [id, town, home POI, night POI, evening POI (null = home), anim, act?]
 * act is only needed for field NPCs (taken from field-npcs.json); town is the NPC's hub.
 */
export const PROFILES = [
  // ---- Thornwick (act 1) ----
  ['npc-hobb-smith', 'town-thornwick', 'smithy', 'smithy', 'tavern', 'attack'],
  ['npc-marta-alchemist', 'town-thornwick', 'alchemist', 'alchemist', 'tavern', 'special'],
  ['npc-garrick-captain', 'town-thornwick', 'parade-ground', 'parade-ground', 'tavern', 'attack'],
  ['npc-fenwick-ferryman', 'town-thornwick', 'docks', 'docks', 'tavern', 'idle'],
  ['npc-marlow-reeve', 'town-thornwick', 'reeve-hall', 'reeve-hall', 'tavern', 'idle'],
  ['npc-edda-miller', 'town-thornwick', 'mill', 'mill', 'tavern', 'idle'],
  ['npc-dunstan-innkeeper', 'town-thornwick', 'tavern', 'tavern', 'tavern', 'idle'],
  ['npc-vaelen-arcanist', 'town-thornwick', 'academy', 'academy', 'academy', 'special'],
  ['field-ashbrook-watchman', 'town-thornwick', 'north-road', 'north-road', 'tavern', 'idle'],
  ['field-ford-tollkeeper', 'town-thornwick', 'tollhouse', 'tavern', 'tavern', 'idle'],
  ['field-fen-peatcutter', 'town-thornwick', 'peat-cuts', 'tavern', 'tavern', 'idle'],
  ['field-ravenwatch-runner', 'town-thornwick', 'east-road', 'tavern', 'tavern', 'idle'],
  ['field-greywood-sawyer', 'town-thornwick', 'sawmill', 'sawmill', 'tavern', 'idle'],
  ['field-alder-ferryman', 'town-thornwick', 'ferry-alder', 'tavern', 'tavern', 'idle'],
  ['field-border-peddler', 'town-thornwick', 'market', 'tavern', 'tavern', 'idle'],
  ['field-willow-deserter', 'town-thornwick', 'willow', 'willow', 'tavern', 'idle'],
  ['field-ford-herbalist', 'town-thornwick', 'herbalist', 'herbalist', 'tavern', 'idle'],
  ['field-cairn-pilgrim', 'town-thornwick', 'cairn', 'tavern', 'tavern', 'idle'],
  ['field-bridge-tinker', 'town-thornwick', 'bridge', 'tavern', 'tavern', 'idle'],
  ['field-surveyor-hal', 'town-thornwick', 'survey-hill', 'tavern', 'tavern', 'idle'],
  ['field-foreman-durn', 'town-thornwick', 'quarry', 'tavern', 'tavern', 'idle'],

  // ---- Redmarsh Outpost (act 2) ----
  ['npc-bram-quartermaster', 'town-redmarsh', 'quartermaster', 'quartermaster', 'water-stall', 'idle'],
  ['npc-zahra-scholar', 'town-redmarsh', 'archive', 'archive', 'water-stall', 'special'],
  ['npc-tull-water-seller', 'town-redmarsh', 'water-stall', 'water-stall', 'water-stall', 'idle'],
  ['field-warden-hale', 'town-redmarsh', 'watch-ridge', 'caravan-yard', 'water-stall', 'idle'],
  ['field-miner-tomas', 'town-redmarsh', 'quarry', 'caravan-yard', 'water-stall', 'attack'],
  ['field-alkali-drover', 'town-redmarsh', 'alkali-flats', 'caravan-yard', 'water-stall', 'idle'],
  ['field-wardstone-surveyor', 'town-redmarsh', 'wardstone', 'archive', 'water-stall', 'special'],
  ['field-cistern-guard', 'town-redmarsh', 'cistern-rim', 'cistern', 'water-stall', 'idle'],
  ['field-peat-cutter', 'town-redmarsh', 'peat-cuts', 'caravan-yard', 'water-stall', 'idle'],
  ['field-fen-hermit', 'town-redmarsh', 'fen-hermitage', 'fen-hermitage', 'fen-hermitage', 'idle'],
  ['field-leech-apothecary', 'town-redmarsh', 'leech-tent', 'leech-tent', 'water-stall', 'special'],
  ['field-dike-surveyor', 'town-redmarsh', 'dike-line', 'archive', 'water-stall', 'idle'],
  ['field-bog-scavenger', 'town-redmarsh', 'scavenger-dock', 'caravan-yard', 'water-stall', 'idle'],
  ['field-marsh-flagellant', 'town-redmarsh', 'penitent-post', 'penitent-post', 'penitent-post', 'idle'],

  // ---- Oakhaven Bastion (act 3) ----
  ['npc-sera-healer', 'town-oakhaven', 'infirmary', 'infirmary', 'infirmary', 'special'],
  ['npc-kors-shipwright', 'town-oakhaven', 'drydock', 'drydock', 'quarterdeck', 'attack'],
  ['npc-lyra-warden', 'town-oakhaven', 'bastion-keep', 'north-gate', 'quarterdeck', 'idle'],
  ['npc-pip-mudlark', 'town-oakhaven', 'pier-east', 'net-mender', 'net-mender', 'idle'],
  ['npc-wellwright-maren', 'town-oakhaven', 'cistern-head', 'cistern-head', 'market-dock', 'idle'],
  ['npc-corin-scout', 'town-oakhaven', 'cliff-perch', 'bastion-keep', 'quarterdeck', 'idle'],
  ['npc-venn-pilot', 'town-oakhaven', 'harbor-steps', 'quarterdeck', 'quarterdeck', 'idle'],
  ['npc-odo-shipwright', 'town-oakhaven', 'drydock', 'drydock', 'quarterdeck', 'attack'],
  ['npc-orin-artificer', 'town-oakhaven', 'cistern-head', 'ward-hall', 'quarterdeck', 'special'],
  ['npc-tobb-sapper', 'town-oakhaven', 'tide-line', 'armory', 'quarterdeck', 'idle'],
  ['npc-mara-captain', 'town-oakhaven', 'seawall', 'bastion-keep', 'quarterdeck', 'idle'],
  ['npc-rolf-gunner', 'town-oakhaven', 'armory', 'armory', 'quarterdeck', 'attack'],
  ['npc-aldric-bailiff', 'town-oakhaven', 'ward-hall', 'ward-hall', 'quarterdeck', 'idle'],
  ['npc-elowen-scholar', 'town-oakhaven', 'ward-hall', 'ward-hall', 'lighthouse', 'special'],
  ['npc-toren-master', 'town-oakhaven', 'drill-yard', 'drill-yard', 'quarterdeck', 'attack'],
  ['field-salt-corporal', 'town-oakhaven', 'seawall', 'armory', 'quarterdeck', 'idle'],
  ['field-harbor-pilot', 'town-oakhaven', 'lighthouse', 'lighthouse', 'quarterdeck', 'idle'],
  ['field-oakhaven-surgeon', 'town-oakhaven', 'infirmary', 'infirmary', 'infirmary', 'special'],
  ['field-riverlock-keeper', 'town-oakhaven', 'tide-line', 'armory', 'quarterdeck', 'idle'],
  ['field-harbor-firewarden', 'town-oakhaven', 'seawall', 'drydock', 'quarterdeck', 'idle'],
  ['field-wreck-diver', 'town-oakhaven', 'pier-west', 'net-mender', 'quarterdeck', 'idle'],
  ['field-salt-raker', 'town-oakhaven', 'pier-east', 'net-mender', 'quarterdeck', 'idle'],
  ['field-escaped-oarsman', 'town-oakhaven', 'pier-west', 'net-mender', 'quarterdeck', 'idle'],
  ['field-cliff-falconer', 'town-oakhaven', 'cliff-perch', 'bastion-keep', 'quarterdeck', 'idle'],
  ['field-net-mender', 'town-oakhaven', 'net-mender', 'net-mender', 'quarterdeck', 'idle'],
  ['field-lighthouse-keeper', 'town-oakhaven', 'lighthouse', 'lighthouse', 'lighthouse', 'idle'],

  // ---- Highcrest Citadel (act 4) ----
  ['npc-rowan-commander', 'town-ironcamp', 'command-post', 'command-post', 'ash-shrine', 'idle'],
  ['npc-vok-forgemaster', 'town-ironcamp', 'forge-floor', 'forge-floor', 'ash-shrine', 'attack'],
  ['npc-elias-penitent', 'town-ironcamp', 'ash-shrine', 'ash-shrine', 'ash-shrine', 'special'],
  ['field-relic-smuggler', 'town-ironcamp', 'smuggler-nook', 'smuggler-nook', 'mess-hall', 'idle'],
  ['field-ash-scout', 'town-ironcamp', 'north-gate', 'mess-hall', 'mess-hall', 'idle'],
  ['field-siege-sapper', 'town-ironcamp', 'powder-yard', 'powder-yard', 'mess-hall', 'idle'],
  ['field-greystone-sentry', 'town-ironcamp', 'south-gate', 'south-gate', 'mess-hall', 'idle'],
  ['field-threshold-penitent', 'town-ironcamp', 'threshold-stair', 'ash-shrine', 'ash-shrine', 'special'],
  ['field-foundry-stoker', 'town-ironcamp', 'forge-floor', 'forge-floor', 'mess-hall', 'attack'],
  ['field-ash-collector', 'town-ironcamp', 'glacis', 'mess-hall', 'mess-hall', 'idle'],
  ['field-disgraced-scribe', 'town-ironcamp', 'archives', 'archives', 'mess-hall', 'idle'],
  ['field-siege-deserter', 'town-ironcamp', 'bastion-yard', 'bastion-yard', 'mess-hall', 'idle'],
  ['field-cinder-apothecary', 'town-ironcamp', 'ash-shrine', 'ash-shrine', 'mess-hall', 'special'],
  ['field-mad-prophet', 'town-ironcamp', 'threshold-stair', 'ash-shrine', 'ash-shrine', 'special'],
];

/**
 * Talk pairs: [a, b, phase, poi, lineA, lineB, source].
 * Both entries get reciprocal talk records for the same phase and POI (round-trip verified).
 * Existing data is used where possible (source: npcs.lines / field.line_first / city-quest-barks / new).
 */
export const TALKS = [
  // Thornwick
  ['npc-hobb-smith', 'npc-marta-alchemist', 'midday', 'smithy',
    'That poultice of yours stinks worse than the quench trough, Marta.',
    'Then keep your burns out of my basket, Hobb. Grok\'tar\'s gnolls don\'t forge iron; they just beat stolen plowshares.',
    'npcs.lines'],
  ['npc-hobb-smith', 'npc-garrick-captain', 'afternoon', 'smithy',
    'Forty pikes and two lieutenants short, and the capital sends plumes. Hold still, the rivets are hot.',
    'Make the hafts thick, Hobb. The ford is muddy and the men are greener than the reeds.',
    'new'],
  ['npc-garrick-captain', 'npc-marlow-reeve', 'morning', 'parade-ground',
    'Sign your mark on the roll or get off the parade ground, Reeve.',
    'Mind the tithe carts, Garrick. The Border Mint copper turned up in gnoll purses.',
    'npcs.greeting'],
  ['npc-fenwick-ferryman', 'field-ashbrook-watchman', 'dawn', 'north-road',
    'River\'s running high and thick this morning. Two copper to cross, Joren.',
    'Keep low by the gatehouse; their archers have the road ranged to the inch.',
    'npcs.lines'],
  ['npc-fenwick-ferryman', 'field-cairn-pilgrim', 'afternoon', 'docks',
    'Caught a chandelier in my eel-traps this morning. Yours, pilgrim?',
    'The old border stones remember what the river forgets. Pray for the drowned at the weir.',
    'npcs.lines'],
  ['npc-marlow-reeve', 'npc-edda-miller', 'afternoon', 'mill',
    'Mill-race still low, Edda? The tithe barn will not fill itself.',
    'The ford raiders broke two of my stones. A mill with one stone grinds slow and gossips faster.',
    'npcs.lines'],
  ['npc-marlow-reeve', 'npc-vaelen-arcanist', 'evening', 'tavern',
    'The Mint copper is signed in Oakhaven. Somebody there will answer for it.',
    'Speak plainly, Reeve. The prism listens, and it dislikes flattery.',
    'npcs.lines'],
  ['npc-dunstan-innkeeper', 'npc-fenwick-ferryman', 'evening', 'tavern',
    'Sit, Fenwick. The stew is hot and the rumours are free. The ale costs extra.',
    'Two copper to cross alive, one if I have to fish your boots out of the weir. Stew first.',
    'npcs.lines'],
  ['npc-dunstan-innkeeper', 'npc-edda-miller', 'evening', 'tavern',
    'Flour\'s dear this season, so mind the sacks, Edda. First bowl\'s on the house.',
    'Then refill it, Dunstan. A mill with one stone grinds slow and gossips faster.',
    'npcs.lines'],
  ['npc-vaelen-arcanist', 'npc-marta-alchemist', 'afternoon', 'academy',
    'Your leech jars are fermenting again, Marta. The prism finds the smell distracting.',
    'Better fermenting leeches than a prism that refuses shortcuts. Grind the herbs.',
    'new'],
  ['field-border-peddler', 'field-bridge-tinker', 'midday', 'market',
    'Even the highwaymen rarely rob a man carrying turnips and boot-grease. Need a buckle fixed?',
    'Cracked kettle? Bent buckle? Ten minutes and a pinch of flux. Give me a turnip.',
    'field.line_first'],
  ['field-willow-deserter', 'field-ford-herbalist', 'afternoon', 'herbalist',
    'If you see Thornwick patrols, tell them Vane drowned at the ford.',
    'Chew white willow bark when the river-chill gets in your joints. Then go tell the truth, Vane.',
    'field.line_first'],
  ['field-ford-tollkeeper', 'field-greywood-sawyer', 'morning', 'tollhouse',
    'Three months of river tariffs sank in that ditch! Don\'t let the gnolls chew the box.',
    'Tarn\'s turncoats locked our best iron axes in the timber shed. The toll box can wait.',
    'field.line_first'],
  ['field-surveyor-hal', 'field-foreman-durn', 'afternoon', 'quarry',
    'Not a scratch on the lens! Now Thornwick can draw an honest road map.',
    'Every silver bit accounted for. The crew remembers who kept their wages out of cultist hands.',
    'field.line_first'],
  ['field-ashbrook-watchman', 'field-ravenwatch-runner', 'afternoon', 'north-road',
    'Gate timbers are holding, barely. Tell Garrick we need iron wedges.',
    'The bone totems in the pines are feeding their wards. Burn them before night falls.',
    'field.line_return'],

  // Redmarsh
  ['npc-bram-quartermaster', 'npc-zahra-scholar', 'midday', 'archive',
    'Water is four silver a gill, shade two an hour. Rubbings extra, Chronicler.',
    'Please wipe the alkali mud from your greaves before stepping on the rubbings, Bram.',
    'npcs.greeting'],
  ['npc-bram-quartermaster', 'npc-tull-water-seller', 'morning', 'water-stall',
    'Water is four silver a gill and complaints are free. How is the cistern, Tull?',
    'Don\'t ask where the well is. Ask whether I boiled it before or after I fished the scorpion out.',
    'npcs.lines'],
  ['npc-tull-water-seller', 'field-cistern-guard', 'afternoon', 'cistern-rim',
    'Half a pint till Bram\'s wagons reach the gate, Ovric. Don\'t let beetle-bile near the rim.',
    'One drop ruins a whole cistern. I keep the scourges off the stone.',
    'new'],
  ['npc-zahra-scholar', 'field-dike-surveyor', 'afternoon', 'dike-line',
    'Every glyph on that parchment, Fenwick. Keep the rubbings dry.',
    'Half the roads on the royal map sank three winters ago. I redraw the dikes before the next collapse.',
    'field.line_return'],
  ['npc-zahra-scholar', 'field-wardstone-surveyor', 'morning', 'wardstone',
    'The quartz spire is cracking again. Kill the blood-chanters before the static cooks us.',
    'I will chalk the harmonics first, Zahra. Conclusions after.',
    'new'],
  ['field-warden-hale', 'field-peat-cutter', 'morning', 'peat-cuts',
    'Dust storms roll off the basin without warning. Keep your horns close, Marn.',
    'Dug up three rusted helmets and a pickled hand before noon. Redmarsh never lets go.',
    'field.line_first'],
  ['field-miner-tomas', 'field-bog-scavenger', 'midday', 'scavenger-dock',
    'Break the slave-pen locks on the middle terrace and three hundred picks join your line.',
    'You fight the ghouls, I fish their pockets. Fair division of labour.',
    'field.line_first'],
  ['field-leech-apothecary', 'field-marsh-flagellant', 'afternoon', 'leech-tent',
    'Swamp-bloat kills more mercenaries than steel. My leeches draw the black humour out.',
    'The Mire is our purgatory! Only through cold mud are our sins washed clean.',
    'field.line_first'],
  ['field-fen-hermit', 'field-dike-surveyor', 'evening', 'fen-hermitage',
    'Civilization rots faster than bog-oak. Out here, at least the monsters don\'t levy taxes.',
    'The mire-heretics chant at midnight. Plug your ears with beeswax, old man.',
    'field.line_first'],
  ['field-alkali-drover', 'field-cistern-guard', 'dawn', 'caravan-yard',
    'My lead mules bolted when the sand-raiders whistled. Help me haul these crates off the flats.',
    'Keep the dust out of the water cart, Yannic. One drop of beetle-bile ruins a cistern.',
    'field.line_first'],

  // Oakhaven
  ['npc-sera-healer', 'field-oakhaven-surgeon', 'morning', 'infirmary',
    'If you can walk in, you aren\'t dying fast enough to skip the queue, Linn. Boiled linen first.',
    'Keep those cleaver-happy raiders off the tent ropes. Half our wounded can\'t even crawl.',
    'npcs.lines'],
  ['npc-kors-shipwright', 'npc-odo-shipwright', 'midday', 'drydock',
    'Armour\'s just a hull for a man\'s guts. Keep the seams caulked and the bilge dry, Odo.',
    'Watch the pitch-pots. The brig takes one cut at her keel-chocks and slides to sea.',
    'npcs.lines'],
  ['npc-lyra-warden', 'npc-corin-scout', 'afternoon', 'bastion-keep',
    'Wind\'s twelve knots from the sou\'west. Aim two fingers left of the breastplate.',
    'Quiet on the ridge talk. The mirrors do the talking out there — smash the west one first.',
    'npcs.lines'],
  ['npc-pip-mudlark', 'field-salt-raker', 'morning', 'pier-east',
    'Found a dead knight at low tide, mister! Couldn\'t get his boots off \'cause his feet were swollen.',
    'Fresh water\'s worth twice as much as grog along this cliff. Leave the dead boots, Pip.',
    'npcs.lines'],
  ['npc-wellwright-maren', 'npc-tobb-sapper', 'morning', 'cistern-head',
    'Mind the cistern steps, they\'re wet. If the ward-rings crack, the lower pipes still need opening.',
    'The garrison sneaks water-bearers down the wooded gully after dark. Cap that spring first.',
    'npcs.lines'],
  ['npc-venn-pilot', 'field-cliff-falconer', 'afternoon', 'cliff-perch',
    'Charts first, talk second. Two longboats hugging the southern cove, Mirella?',
    'My bird spots corsair sails three leagues out. Cliff-harpies hate falcons — keeps them off my perch.',
    'field.line_first'],
  ['npc-orin-artificer', 'npc-venn-pilot', 'midday', 'harbor-steps',
    'Mind the pylons on the pine ridge. Three rune-anchors feed the Juggernaut\'s core.',
    'Then we shatter them before the tide. Charts first, talk second, Orin.',
    'npcs.lines'],
  ['npc-mara-captain', 'npc-rolf-gunner', 'morning', 'seawall',
    'Vane\'s debt-writs hold half the coast\'s shipwrights hostage. Keep the new trunnions oiled, Rolf.',
    'Three bronze trunnions in that salvage crate belong to Oakhaven\'s seawall. Secure the crate.',
    'npcs.lines'],
  ['npc-aldric-bailiff', 'npc-elowen-scholar', 'midday', 'ward-hall',
    'Every berth along the Iron Coast is accounted for. Keep your steel clear of the ledger, Elowen.',
    'Chalk first, conclusions after. The fog has harmonics the beacons should not be making.',
    'npcs.lines'],
  ['npc-toren-master', 'npc-kors-shipwright', 'afternoon', 'drill-yard',
    'Edge, grip, footing — in that order, every morning, whatever the fog is doing.',
    'Fog doesn\'t sink ships, Toren. Loose rivets do. Fall in, then.',
    'npcs.lines'],
  ['field-escaped-oarsman', 'field-net-mender', 'afternoon', 'pier-west',
    'Rowed for Draven\'s raiders four years before a reef cracked our keel. Never wearing chains again.',
    'Used to haul silver cod by the ton. Now half the time we pull up barnacle-crabs and bones.',
    'field.line_first'],
  ['field-lighthouse-keeper', 'field-salt-raker', 'evening', 'lighthouse',
    'Without whale-oil the beacon dies and ships pile onto the teeth every night.',
    'And wreckers cheer. Fresh water first, oil after. Keep your lamp lit, Torin.',
    'field.line_first'],
  ['field-wreck-diver', 'field-salt-raker', 'dawn', 'pier-east',
    'Three royal pay-ships went down off these reefs last gale. Corsairs get the decks; I get the holds.',
    'Fresh water\'s worth twice as much as grog when the dive goes long. Watch the tide-pools.',
    'field.line_first'],
  ['field-harbor-pilot', 'field-harbor-firewarden', 'afternoon', 'seawall',
    'Two hours before spring tide floods the lower ward. Keep off the kelp-slick steps, Cole.',
    'Pitch-pots are raining off the flagship. Clear the seawall stairs so we can douse the piers.',
    'field.line_first'],
  ['field-riverlock-keeper', 'npc-tobb-sapper', 'afternoon', 'tide-line',
    'Drive these wedges into the centre capstan before their sappers trip the floodgates.',
    'The gully spring is capped. The floodgates are yours, Orin.',
    'new'],

  // Highcrest Citadel
  ['npc-rowan-commander', 'npc-vok-forgemaster', 'morning', 'forge-floor',
    'Don\'t salute out here. The sniper-fiends on the obsidian ridge watch the parade ground.',
    'No coal needed here. Just stick the billet in the floor-crack and pull it before the rock melts.',
    'npcs.lines'],
  ['npc-rowan-commander', 'field-greystone-sentry', 'afternoon', 'south-gate',
    'Three demonic catapults chewing the east parapet. Hold the south gate, Varo.',
    'Parapet\'s patched with pumice mortar, commander, though my ears are still ringing.',
    'new'],
  ['npc-rowan-commander', 'npc-elias-penitent', 'evening', 'ash-shrine',
    'The ridge is quiet tonight, Brother. Rest while you can.',
    'I cannot see your heraldry, commander, only the heat of your blood and the weight of the iron.',
    'npcs.lines'],
  ['npc-vok-forgemaster', 'field-foundry-stoker', 'midday', 'forge-floor',
    'Vok needs slag-billets from the lower vents before we re-temper the vanguard\'s shields.',
    'Normal steel goes soft as butter in this caldera heat. Shove the billet in, Brann.',
    'field.line_first'],
  ['npc-vok-forgemaster', 'field-threshold-penitent', 'evening', 'forge-floor',
    'Speak softly in the nave, priest. The First Watch still stands bound to those obsidian pillars.',
    'Then I hammer the anchor seals with the rest of you. Hush, now.',
    'new'],
  ['npc-elias-penitent', 'field-cinder-apothecary', 'afternoon', 'ash-shrine',
    'I looked directly at the Shattered Beacons when they first ignited. Now I only see the heat of blood.',
    'Crown-fire blisters through boiled leather in seconds. Rub mutton-tallow on your skin first.',
    'field.line_first'],
  ['field-relic-smuggler', 'field-disgraced-scribe', 'afternoon', 'smuggler-nook',
    'Rich lords pay fortunes to sneak family heirlooms out before the city turns to stone.',
    'When the Inquisitor ordered the archives burned, I ran with the real debt-ledgers.',
    'field.line_first'],
  ['field-siege-sapper', 'field-ash-scout', 'morning', 'powder-yard',
    'Cover my team while we set the charges on the West Conduit. One spark ends us early.',
    'Stay off the yellow crust — boiling sulfur sits two inches beneath that brittle shell.',
    'field.line_first'],
  ['field-siege-deserter', 'field-siege-sapper', 'afternoon', 'bastion-yard',
    'I served twenty years until they ordered us to torch our own granaries. Primed charges still frighten me.',
    'Charges are primed; clear the dais before the stone splits. Keep your head down, sergeant.',
    'field.line_first'],
  ['field-mad-prophet', 'field-ash-collector', 'midday', 'mess-hall',
    'Gold melts, iron bends, flesh chars — only the ash remains equal under the Sovereign\'s sky!',
    'They pay two coppers a barrow to clear cinders off the royal road. Eat your gruel, prophet.',
    'field.line_first'],
  ['field-threshold-penitent', 'field-disgraced-scribe', 'morning', 'archives',
    'Speak softly — the First Watch still stands bound to those obsidian pillars.',
    'Every noble in the capital owes blood-gold to the Cinder Throne. I kept the ledgers.',
    'field.line_first'],
  ['npc-elias-penitent', 'field-threshold-penitent', 'dawn', 'ash-shrine',
    'The censers are cold this dawn. Bring the grey ash, Sola.',
    'The archivist reads the steles. The penitent carries the censer.',
    'new'],
];

/**
 * Quest-driven routine changes: id -> array of
 * { when: { flag | quest }, note, say, phases?: { phase: [poi, activity, anim] } }.
 * Every condition is a real flag from campaign-flags.ts / side-quest step rewards, or a real
 * stepped side-quest id from public/data/content/side-quests*.json.
 */
export const CHANGES = {
  // Thornwick
  'npc-hobb-smith': [
    { when: { flag: 'pay-disks-returned' }, note: 'Returned the turnip-ditch pay-disks (sq57) — Hobb walks the muster roll with Garrick and the smithy runs hot.', say: 'Pay-disks returned. Honest iron, honest coin — the forge sings again.', phases: { morning: ['parade-ground', 'fit-militia', 'attack'], afternoon: ['smithy', 'hammer-iron', 'attack'] } },
    { when: { flag: 'm06-saved-iron' }, note: 'Saved the Greywood iron shipment (m06) — Hobb works the good stock.', say: 'Greywood iron, saved from Tarn\'s depot. Now that is steel worth hammering.', phases: { midday: ['bellows', 'temper-greywood', 'attack'] } },
  ],
  'npc-marta-alchemist': [
    { when: { quest: 'sq56-green-slag-cullets' }, note: 'After the Kiln Ember (sq56) Marta distils in the market and treats the watch.', say: 'Green slag cullets, ground fine. Half the garrison will stop coughing tonight.', phases: { afternoon: ['parade-ground', 'dose-the-watch', 'special'] } },
    { when: { flag: 'm02-treated-bren' }, note: 'Bren was treated with Marta\'s antitoxin (m02) — she opens the leech jars with a lighter heart.', say: 'Bren still has his eyes. That antitoxin was worth every stinking jar.', phases: { evening: ['tavern', 'share-a-dram', 'idle'] } },
  ],
  'npc-garrick-captain': [
    { when: { quest: 'sq51-cellar-tally-books' }, note: 'The cellar tally books are recovered (sq51) — Garrick can muster the full roll again.', say: 'Tally books back in hand. The muster roll is full, or as full as Thornwick allows.', phases: { morning: ['market-lane', 'muster-recruits', 'idle'] } },
    { when: { flag: 'flag_hobb_paid' }, note: 'Hobb was paid for strapping (sq60) — the pikes are straight at the north gate.', say: 'Hobb\'s strapping holds my pikes straight. The north gate is armed again.', phases: { afternoon: ['north-gate', 'inspect-watch', 'idle'] } },
  ],
  'npc-fenwick-ferryman': [
    { when: { flag: 'flag_ferry_rights' }, note: 'The ferry rights are settled (sq61) — Fenwick poles the weir without haggling.', say: 'Ferry rights are paid. Step aboard; the punt waits at the weir for you.', phases: { morning: ['ferry-alder', 'pole-pilgrims', 'idle'] } },
  ],
  'npc-marlow-reeve': [
    { when: { flag: 'flag_toll_restored' }, note: 'The outer-gate toll ledger is closed clean (sq59) — the Reeve works from the tollhouse.', say: 'The toll ledger closes clean. A rare sound in Thornwick.', phases: { morning: ['tollhouse', 'audit-tolls', 'idle'] } },
  ],
  'npc-edda-miller': [
    { when: { flag: 'm05-lit-beacon' }, note: 'The northeast beacon was lit (m05) — grain deliveries reach the mill again.', say: 'Saw the beacon flare from the mill-yard. The highland carts will roll now.', phases: { morning: ['granary', 'weigh-sacks', 'idle'] } },
  ],
  'npc-dunstan-innkeeper': [
    { when: { flag: 'act1-cleared' }, note: 'Act I is cleared — the tavern is full of returning levymen.', say: 'Every road north is open. Sit, sit — the stew pot has never been fuller.', phases: { evening: ['tavern', 'pour-for-the-levy', 'idle'] } },
  ],
  'npc-vaelen-arcanist': [
    { when: { flag: 'm04-kept-grimoire' }, note: 'Mordred\'s grimoire was kept for study (m04) — Vaelen decodes it at the academy.', say: 'Mordred\'s grimoire. Careful — the prism dislikes shortcuts, and so do dead archmages.', phases: { midday: ['academy', 'decode-grimoire', 'special'] } },
  ],
  'field-ashbrook-watchman': [
    { when: { flag: 'm01-rescued-watchman' }, note: 'Rescued at Sunken Ford (m01) — Joren takes the north gate road with new boots.', say: 'Pulled from the tollhouse fire and still standing watch. The gate timbers hold.', phases: { morning: ['north-gate', 'guard-the-road', 'idle'] } },
  ],
  'field-ford-tollkeeper': [
    { when: { flag: 'flag_toll_restored' }, note: 'Toll restored (sq59) — Oswin returns to the tollhouse with a clean slate.', say: 'Ledger balanced, padlock replaced. The tollhouse is open for business.', phases: { morning: ['tollhouse', 'count-the-toll', 'idle'] } },
  ],
  'field-fen-peatcutter': [
    { when: { flag: 'flag_peat_cuts_clear' }, note: 'Hounds cleared from the peat cuts (sq63) — Mara cuts peat in the open.', say: 'Quiet in the peat cuts. The torch can burn bright again.', phases: { morning: ['peat-cuts', 'cut-peat', 'idle'] } },
  ],
  'field-ravenwatch-runner': [
    { when: { flag: 'flag_hobb_paid' }, note: 'Iron for the muster delivered (sq60) — Talia runs dispatches from the market.', say: 'Muster\'s fed and Hobb\'s paid. Dispatches move faster than I do.', phases: { morning: ['market', 'carry-dispatches', 'idle'] } },
  ],
  'field-greywood-sawyer': [
    { when: { flag: 'greywood-ledger-sold' }, note: 'The Greywood Mill Ledger was sold (sq53) — Dobb works the sawmill with a clear conscience.', say: 'Ledger sold, mill saved. The crosscut bites true again.', phases: { morning: ['sawmill', 'cut-timber', 'idle'] } },
    { when: { flag: 'greywood-ledger-burned' }, note: 'The Greywood Mill Ledger was burned (sq53) — Dobb keeps his distance from the mill.', say: 'Ledger\'s ash and the sawmill smells of smoke. The timber shed is mine.', phases: { afternoon: ['bridge', 'sort-timber', 'idle'] } },
  ],
  'field-alder-ferryman': [
    { when: { flag: 'm08-saved-oil' }, note: 'The guild oil wagon was saved at Alder Bridge (m08) — Garren ferries cargo across.', say: 'Oil wagon made it across in one piece. The skiff earns honest silver today.', phases: { afternoon: ['bridge', 'ferry-cargo', 'idle'] } },
  ],
  'field-border-peddler': [
    { when: { flag: 'flag_refugees_paid' }, note: 'The ford refugees were paid (sq59) — Merrin peddles at the market with a wider cart.', say: 'Refugees fed, turnips sold, boot-grease moving fast. Fine day!', phases: { morning: ['market', 'haggle-turnips', 'idle'] } },
  ],
  'field-willow-deserter': [
    { when: { quest: 'sq50-peat-spade-salvage' }, note: 'Vane survived the willow sink (sq50) — he drills with the militia in the market lane instead of hiding at the willow.', say: 'I marked the dry causeway on the map. No more hiding in the willow, thank you.', phases: { morning: ['market-lane', 'drill-with-the-levy', 'attack'] } },
  ],
  'field-ford-herbalist': [
    { when: { flag: 'flag_pilgrim_crossed' }, note: 'The pilgrims crossed the ford (sq64) — Tilda tends a fuller stall of willow bark.', say: 'Pilgrims crossed dry. The reeds grow thick, but the road is safe again.', phases: { morning: ['cairn', 'tend-pilgrims', 'special'] } },
  ],
  'field-cairn-pilgrim': [
    { when: { flag: 'flag_kiln_reliquary' }, note: 'The Kiln-Row reliquary is recovered (sq62) — Aldous keeps vigil at the graveyard.', say: 'The reliquary rests. Now I keep vigil among the old stones.', phases: { afternoon: ['graveyard', 'keep-vigil', 'idle'] } },
  ],
  'field-bridge-tinker': [
    { when: { flag: 'm08-lit-oil' }, note: 'The bridge was held (m08) — Pip tinkers at the market with new trade.', say: 'Burned wagon, held bridge. Bring me your bent buckles, all of you.', phases: { morning: ['market', 'mend-kettles', 'idle'] } },
  ],
  'field-surveyor-hal': [
    { when: { quest: 'sq54-sleet-cairn-oil' }, note: 'The Sleet Cairn theodolite was recovered (sq54) — Hal maps the north road.', say: 'Theodolite oiled and reading true. The quarry road is on the map at last.', phases: { morning: ['north-road', 'map-the-road', 'idle'] } },
  ],
  'field-foreman-durn': [
    { when: { flag: 'flag_tithe_vault_opened' }, note: 'The tithe-vault seals were opened (sq65) — Durn pays the shift at the quarry.', say: 'Tithe vault opened, the crew paid. Every silver bit accounted for.', phases: { morning: ['quarry', 'pay-the-shift', 'idle'] } },
  ],

  // Redmarsh
  'npc-bram-quartermaster': [
    { when: { quest: 'sq62-arroyo-firepot-oil' }, note: 'The naphtha jars were saved (sq62) — Bram opens the good stock at the quartermaster\'s stall.', say: 'Unbroken naphtha jars. The quartermaster remembers who delivers.', phases: { morning: ['quartermaster', 'inventory-naphtha', 'idle'] } },
    { when: { flag: 'm16-refused-acolyte' }, note: 'The acolyte was refused (m16) — Bram runs short on iron but keeps the ledger honest.', say: 'No acolyte, no shortcuts. The ledger balances, even here.', phases: { afternoon: ['salt-scale', 'weigh-iron', 'idle'] } },
  ],
  'npc-zahra-scholar': [
    { when: { quest: 'sq60-sniper-blind-tallies' }, note: 'The east-blind tallies were brought in (sq60) — Zahra files them at the archive.', say: 'Ash from the east blind, catalogued. The cleverest man in the marsh reads these.', phases: { morning: ['archive', 'catalogue-ash', 'special'] } },
    { when: { flag: 'm16-refused-acolyte' }, note: 'After m16 Zahra re-attunes the monolith in person.', say: 'The acolyte is dead and the monolith sings again. Hold the ladder steady.', phases: { afternoon: ['wardstone', 're-attune-wardstone', 'special'] } },
  ],
  'npc-tull-water-seller': [
    { when: { quest: 'sq65-redrock-silver-scales' }, note: 'The assay-vault balances were recovered (sq65) — Tull measures brine at the salt scale.', say: 'Silver scales back from the vault. Every gill is honest now — well, measured.', phases: { morning: ['salt-scale', 'measure-brine', 'idle'] } },
    { when: { flag: 'cleansedQuartzWardstones' }, note: 'The quartz wardstones were cleansed (act 2) — Tull\'s cistern runs clear.', say: 'Clear water from the cistern. Don\'t ask how; the stones did it.', phases: { midday: ['cistern', 'draw-clean-water', 'idle'] } },
  ],
  'field-warden-hale': [
    { when: { quest: 'sq59-whale-rib-rawhide' }, note: 'Rawhide for the Jawbone Gate was delivered (sq59) — Hale patrols the east gate.', say: 'Gate\'s hung with fresh rawhide. The raiders can rattle their bones elsewhere.', phases: { morning: ['east-gate', 'inspect-gate', 'idle'] } },
  ],
  'field-miner-tomas': [
    { when: { quest: 'sq67-quarry-chain-keys' }, note: 'The quarry chain keys were recovered (sq67) — Tomas works the upper terrace freely.', say: 'Iron keys of the third terrace. Every cage opens, every pick swings.', phases: { morning: ['quarry', 'free-the-shifts', 'attack'] } },
  ],
  'field-alkali-drover': [
    { when: { quest: 'sq61-hoodoo-signal-mirrors' }, note: 'The heliograph mirrors were broken (sq61) — Yannic runs the mule train again.', say: 'No more flashes in the grit. The pass is quiet and the mules are moving.', phases: { morning: ['east-gate', 'load-the-mules', 'idle'] } },
  ],
  'field-wardstone-surveyor': [
    { when: { quest: 'sq66-megalith-cauldron-soot' }, note: 'Bitumen soot was gathered from the Twelve Stones (sq66) — Nira seals the wardstone rifts.', say: 'Bitumen from the megaliths. The rifts are sealed before the static wakes.', phases: { afternoon: ['wardstone', 'seal-rifts', 'special'] } },
  ],
  'field-cistern-guard': [
    { when: { quest: 'sq64-bitter-well-skimming' }, note: 'The milking well was skimmed clean (sq64) — Ovric draws full rations again.', say: 'Skimmed clean to the stone. The cistern is open to every bucket.', phases: { morning: ['cistern', 'ration-water', 'idle'] } },
  ],
  'field-peat-cutter': [
    { when: { flag: 'evacuatedQuarryMiners' }, note: 'The quarry miners were evacuated (act 2) — Marn cuts peat for the extra mouths.', say: 'Miners came down from the terraces alive. They will want peat for the fires.', phases: { morning: ['peat-cuts', 'cut-peat', 'idle'] } },
  ],
  'field-fen-hermit': [
    { when: { flag: 'redeemedThirdDynastyDebt' }, note: 'The old dynasty debt was redeemed (act 2) — the hermit breaks his long silence.', say: 'The debt is redeemed. The bog will remember kinder than the taxmen did.', phases: { evening: ['water-stall', 'tell-old-tales', 'idle'] } },
  ],
  'field-leech-apothecary': [
    { when: { flag: 'm17-saved-medical' }, note: 'The medical crates were salvaged (m17) — Corvus restocks his leech tent.', say: 'Salvaged crates, stoppered jars. The wounded will keep their legs tonight.', phases: { afternoon: ['leech-tent', 'treat-the-fever', 'special'] } },
  ],
  'field-dike-surveyor': [
    { when: { flag: 'm14-recovered-satchel' }, note: 'The cipher-satchel was recovered (m14) — Fenwick charts from the archive stall.', say: 'The old routes are true again. I redraw the dikes by the archive lantern.', phases: { morning: ['archive', 'redraw-the-dikes', 'idle'] } },
  ],
  'field-bog-scavenger': [
    { when: { flag: 'm18-saved-grain' }, note: 'The grain was saved from the granary raid (m18) — Nell scavenges near the well yard.', say: 'Saved grain means full bellies. The silt gives up its dead quicker than its secrets.', phases: { midday: ['well-yard', 'sort-salvage', 'idle'] } },
  ],
  'field-marsh-flagellant': [
    { when: { flag: 'm16-acolyte-pact' }, note: 'The acolyte pact was made (m16) — Garr preaches from the cistern rim.', say: 'The mire washed us clean and the wounded walked. Purgatory is patient.', phases: { afternoon: ['cistern-rim', 'preach-penance', 'special'] } },
  ],

  // Oakhaven
  'npc-sera-healer': [
    { when: { quest: 'sq70-fumarole-sulfur-cakes' }, note: 'Sulfur cakes from the vents (sq70) — Sera mixes a new salve in the infirmary.', say: 'Yellow cakes from the vents. This salve will close a wound before the next tide.', phases: { morning: ['infirmary', 'mix-sulfur-salve', 'special'] } },
    { when: { flag: 'm35-held-gangplank' }, note: 'The gangplank held at Burning Harbor (m35) — Sera patches the whole line back to full health.', say: 'Every last man is back on his feet. Get the rest into the cots, not the sea.', phases: { evening: ['infirmary', 'tend-the-line', 'special'] } },
  ],
  'npc-kors-shipwright': [
    { when: { quest: 'sq69-salt-crab-carapaces' }, note: 'Salt-crab carapaces were gathered (sq69) — Kors fits brine-shield pavises at the drydock.', say: 'Crab-shell pavises, boiled and lacquered. The sea-raiders will get a surprise.', phases: { morning: ['drydock', 'fit-pavises', 'attack'] } },
  ],
  'npc-lyra-warden': [
    { when: { quest: 'sq71-split-tooth-cages' }, note: 'Split-tooth cages were recovered (sq71) — Lyra drills archers at the bastion keep.', say: 'The chains hold, the cages are full, and my archers have targets again.', phases: { morning: ['bastion-keep', 'drill-archers', 'idle'] } },
  ],
  'npc-pip-mudlark': [
    { when: { quest: 'sq75-orchard-gallows-axes' }, note: 'Night-orchard axes were recovered (sq75) — Pip shows his haul at the market dock.', say: 'Axes off the night orchard! Come see before the tide takes my boots again.', phases: { midday: ['market-dock', 'show-the-haul', 'idle'] } },
  ],
  'npc-wellwright-maren': [
    { when: { quest: 'sq-m25-aquifer-valves' }, note: 'The relief valves were cranked open (sq-m25) — Maren checks the cistern head calmly.', say: 'Hear that whistle? No burst pipes. Oakhaven owes you a dry cellar.', phases: { morning: ['cistern-head', 'check-valves', 'idle'] } },
  ],
  'npc-corin-scout': [
    { when: { quest: 'sq-m26-spotter-mirrors' }, note: 'The spotter mirrors were broken (sq-m26) — Corin watches from the cliff perch.', say: 'Signal mirrors shattered. Split Tooth is blind and my ridge is quiet.', phases: { morning: ['cliff-perch', 'watch-the-ridge', 'idle'] } },
  ],
  'npc-venn-pilot': [
    { when: { quest: 'sq-m28-harbor-charts' }, note: 'The harbor charts were recovered (sq-m28) — Venn plots the reef soundings at the chart table.', say: 'The drowned chart-room gave up its soundings. Now the tide holds no secrets.', phases: { morning: ['harbor-steps', 'plot-soundings', 'idle'] } },
  ],
  'npc-odo-shipwright': [
    { when: { quest: 'sq-m35-drydock-winches' }, note: 'The drydock winches were saved (sq-m35) — Odo works the unfinished brig.', say: 'Winches turn, keel-chocks hold. The brig will float before the pitch sets.', phases: { morning: ['drydock', 'brace-the-keel', 'attack'] } },
  ],
  'npc-orin-artificer': [
    { when: { quest: 'sq-m32-binding-anchors' }, note: 'The binding anchor pylons were shattered (sq-m32) — Orin tests the rune pylon at the cistern head.', say: 'Pylons shattered. The Juggernaut\'s core will run cold before it walks.', phases: { morning: ['cistern-head', 'ground-the-pylons', 'special'] } },
  ],
  'npc-tobb-sapper': [
    { when: { quest: 'sq-m30-orchard-well' }, note: 'The orchard spring was capped (sq-m30) — Tobb checks the seawall for leaks.', say: 'Spring\'s capped. No water-bearers slipping down the gully after dark now.', phases: { morning: ['seawall', 'check-caps', 'idle'] } },
  ],
  'npc-mara-captain': [
    { when: { quest: 'sq-m33-blackmail-writs' }, note: 'Vane\'s debt-writs were burned (sq-m33) — Captain Mara walks the harbor steps a free woman.', say: 'The writs are ash. Half the shipwrights of the coast just got their lives back.', phases: { morning: ['harbor-steps', 'rally-shipwrights', 'idle'] } },
  ],
  'npc-rolf-gunner': [
    { when: { quest: 'sq-m34-salvage-manifest' }, note: 'The stolen cannon-parts were reclaimed (sq-m34) — Rolf mounts fresh trunnions on the seawall.', say: 'All three trunnions mounted. Let the raiders try the sea wall now.', phases: { morning: ['seawall', 'mount-cannons', 'attack'] } },
  ],
  'npc-aldric-bailiff': [
    { when: { flag: 'rescuedTidalShipwrights' }, note: 'The tidal shipwrights were rescued (act 3) — Aldric records every recovered berth.', say: 'Every rescued shipwright is entered in the ledger. What is not in the ledger does not float.', phases: { morning: ['ward-hall', 'enter-berths', 'idle'] } },
  ],
  'npc-elowen-scholar': [
    { when: { flag: 'allEvacuationShipsSailed' }, note: 'Every evacuation ship sailed (act 3) — Elowen reads the beacon harmonics from the lighthouse.', say: 'The last ship cleared the bar. The harmonic drift is quieting at last.', phases: { evening: ['lighthouse', 'read-harmonics', 'special'] } },
  ],
  'npc-toren-master': [
    { when: { flag: 'executedMutineerCaptain' }, note: 'The mutineer captain was executed (act 3) — Toren drills the levy in the dark.', say: 'Edge, grip, footing. The mutiny is ended and the levy drills in fog.', phases: { morning: ['drill-yard', 'drill-in-fog', 'attack'] } },
  ],
  'field-salt-corporal': [
    { when: { quest: 'sq74-shingle-spit-beacons' }, note: 'Tide-stakes were set on the spit (sq74) — Brenn watches the tide line steadily.', say: 'Spit\'s marked. Heavy mail will not sink on my watch again.', phases: { morning: ['tide-line', 'mark-the-spit', 'idle'] } },
  ],
  'field-harbor-pilot': [
    { when: { quest: 'sq73-lighthouse-fresnel-lens' }, note: 'The drowned prism was recovered (sq73) — the pilot climbs the lighthouse.', say: 'Fresnel lens restored. The light catches the reef again tonight.', phases: { morning: ['lighthouse', 'trim-the-lens', 'idle'] } },
  ],
  'field-oakhaven-surgeon': [
    { when: { quest: 'sq72-chapel-linen-bales' }, note: 'Boiled linen bales arrived at the chapel (sq72) — Linn restocks the infirmary.', say: 'Fresh boiled linen. Half the wounded were sitting on straw before this.', phases: { midday: ['infirmary', 'stack-linen', 'special'] } },
  ],
  'field-riverlock-keeper': [
    { when: { quest: 'sq76-capstan-grease-drums' }, note: 'The capstan grease drums were delivered (sq76) — Orin oils the lock gears at the tide line.', say: 'Bronze gears greased. The east bridge is safe this winter.', phases: { morning: ['tide-line', 'grease-the-lock', 'idle'] } },
  ],
  'field-harbor-firewarden': [
    { when: { quest: 'sq78-culverin-sponge-rods' }, note: 'The sponge rods were delivered (sq78) — Cole drills the crews on the seawall.', say: 'Ramrods and sponge rods, ready at the culverin wall. Let them come.', phases: { morning: ['seawall', 'drill-crews', 'idle'] } },
  ],
  'field-wreck-diver': [
    { when: { flag: 'rescuedTidalShipwrights' }, note: 'The tidal shipwrights were saved (act 3) — Sal dives the inner reefs with a helper.', say: 'Now that the shipwrights are free, I dive for timber instead of corpses.', phases: { afternoon: ['pier-east', 'dive-inner-reef', 'idle'] } },
  ],
  'field-salt-raker': [
    { when: { flag: 'm35-salvaged-powder' }, note: 'The powder hulks were salvaged (m35) — Orin rakes salt at the east pier with spare coin.', say: 'Salvaged powder paid for the salt rake. Fresh water for everybody.', phases: { afternoon: ['pier-east', 'rake-salt', 'idle'] } },
  ],
  'field-escaped-oarsman': [
    { when: { flag: 'allEvacuationShipsSailed' }, note: 'Every evacuation ship sailed (act 3) — Kaelo takes a paid seat at the harbor steps.', say: 'Saw the last ship sail. No chains on these wrists ever again.', phases: { afternoon: ['harbor-steps', 'heave-on-the-ropes', 'idle'] } },
  ],
  'field-cliff-falconer': [
    { when: { flag: 'rescuedTidalShipwrights' }, note: 'The tidal shipwrights were rescued (act 3) — Mirella hunts corsair sails at dawn.', say: 'Two longboats on the horizon, but the shipwrights are safe. My hawk will sing.', phases: { dawn: ['cliff-perch', 'hunt-the-sails', 'idle'] } },
  ],
  'field-net-mender': [
    { when: { flag: 'm35-held-gangplank' }, note: 'The gangplank held (m35) — Barto repairs the net on the pier.', say: 'Gangplank held. Now the nets, before the fish are all bones.', phases: { afternoon: ['pier-west', 'mend-the-nets', 'idle'] } },
  ],
  'field-lighthouse-keeper': [
    { when: { quest: 'sq73-lighthouse-fresnel-lens' }, note: 'The Fresnel lens was recovered (sq73) — Torin keeps the beacon burning at the lighthouse.', say: 'The drowned prism shines again. Ships will see the teeth before they bite.', phases: { evening: ['lighthouse', 'trim-the-wick', 'special'] } },
  ],

  // Highcrest
  'npc-rowan-commander': [
    { when: { quest: 'sq80-highcrest-trench-stakes' }, note: 'Iron chevaux-de-frise were planted (sq80) — Rowan inspects the south gate.', say: 'Chevaux-de-frise planted along the trench. They will bleed for every yard.', phases: { morning: ['south-gate', 'inspect-trench', 'idle'] } },
    { when: { flag: 'm45-shattered-anchors' }, note: 'Both resonance anchors were shattered (m45) — Rowan rallies the company at the command post.', say: 'Anchors shattered, the company whole. One more push and this citadel is ours.', phases: { afternoon: ['command-post', 'rally-the-company', 'idle'] } },
  ],
  'npc-vok-forgemaster': [
    { when: { quest: 'sq84-unquenched-slag-billets' }, note: 'Billets from the Unquenched Jaw arrived (sq84) — Vok re-tempers shields at the forge.', say: 'Unquenched slag billets. Now the vanguard\'s shields will hold.', phases: { morning: ['forge-floor', 're-temper-shields', 'attack'] } },
    { when: { flag: 'm46-seized-ember-hoard' }, note: 'Vorak\'s hoard was seized (m46) — the forge runs on slag-gold.', say: 'Molten hoard, seized before the conduits fell. A finer alloy I have never seen.', phases: { evening: ['forge-floor', 'pour-slag-gold', 'attack'] } },
  ],
  'npc-elias-penitent': [
    { when: { quest: 'sq83-ashveil-charred-grimoires' }, note: 'The charred grimoires were recovered (sq83) — Elias reads them at the ash shrine.', say: 'Grimoires from the summit stair. I can almost see the words in the heat.', phases: { morning: ['ash-shrine', 'read-charred-pages', 'special'] } },
  ],
  'field-relic-smuggler': [
    { when: { flag: 'm39-took-malrik-alive' }, note: 'Malrik was taken alive (m39) — Vex has a valuable confession to move.', say: 'Malrik\'s confession is worth more than any heirloom. Buyers are waiting.', phases: { afternoon: ['mess-hall', 'broker-the-confession', 'idle'] } },
  ],
  'field-ash-scout': [
    { when: { quest: 'sq-m36-beacon-cairns' }, note: 'Beacon cairns were raised (sq-m36) — Riven scouts the north gate road.', say: 'Safe paths marked in the ash. The bluff is clear to the east.', phases: { morning: ['north-gate', 'scout-the-bluff', 'idle'] } },
  ],
  'field-siege-sapper': [
    { when: { quest: 'sq-m37-grounded-rods' }, note: 'Copper conductors were salvaged (sq-m37) — Garr grounds the west spire at the powder yard.', say: 'Grounding rods set. The west spire will not arc while my team works.', phases: { morning: ['powder-yard', 'ground-the-spire', 'idle'] } },
    { when: { quest: 'sq-m42-slag-sluices' }, note: 'The magma feeders were choked (sq-m42) — Garr memes the sluices at the glacis.', say: 'Sluices choked. The caldera is going cold under our feet.', phases: { afternoon: ['glacis', 'choke-the-sluices', 'idle'] } },
  ],
  'field-greystone-sentry': [
    { when: { quest: 'sq-m38-mortar-barrels' }, note: 'Quicklime mortar was hauled to the breach (sq-m38) — Varo patches the wall.', say: 'Parapet patched with pumice mortar. My ears are still ringing, but the wall holds.', phases: { morning: ['south-gate', 'patch-the-wall', 'idle'] } },
  ],
  'field-threshold-penitent': [
    { when: { quest: 'sq-m44-warden-tablets' }, note: 'The threshold steles were read (sq-m44) — Sola incenses the ash shrine.', say: 'The steles spoke. Two doors, two prices — and the First Watch listens still.', phases: { morning: ['ash-shrine', 'read-the-steles', 'special'] } },
  ],
  'field-foundry-stoker': [
    { when: { quest: 'sq-m41-golem-cores' }, note: 'Lodestone cores were extracted (sq-m41) — Brann feeds the forge floor.', say: 'Golem cores in the crucible. Vok will want these while they still hum.', phases: { morning: ['forge-floor', 'feed-the-crucible', 'attack'] } },
  ],
  'field-ash-collector': [
    { when: { quest: 'sq-m40-leysalt-stores' }, note: 'The ley-salt magazines were flooded (sq-m40) — Dax sweeps the mess hall steps.', say: 'Magazines flooded. Two coppers a barrow, and I didn\'t even get my boots wet.', phases: { morning: ['mess-hall', 'sweep-the-hall', 'idle'] } },
  ],
  'field-disgraced-scribe': [
    { when: { quest: 'sq-m39-dropped-codices' }, note: 'Malrik\'s scattered folios were gathered (sq-m39) — Malen collates them in the archives.', say: 'The folios are whole. The true debt-ledgers will be copied before the inquisition comes.', phases: { morning: ['archives', 'collate-folios', 'idle'] } },
  ],
  'field-siege-deserter': [
    { when: { quest: 'sq-m43-signal-towers' }, note: 'The relief signal flags were cut (sq-m43) — Thorne watches from the bastion yard.', say: 'Signal flags cut. No relief column will come to save what is left of them.', phases: { morning: ['bastion-yard', 'watch-the-road', 'idle'] } },
  ],
  'field-cinder-apothecary': [
    { when: { quest: 'sq-m45-fractured-resonators' }, note: 'The marble resonators were steadied (sq-m45) — Vesper compounds salves at the ash shrine.', say: 'The resonators are steady. The heat of the marble is a good sign — I think.', phases: { morning: ['ash-shrine', 'compound-salve', 'special'] } },
  ],
  'field-mad-prophet': [
    { when: { quest: 'sq-m46-quench-braziers' }, note: 'The oath-braziers were smothered (sq-m46) — Cinder-Tongue rings his cracked bell at the threshold stair.', say: 'The braziers are cold! Only the ash remains equal under the Sovereign\'s sky.', phases: { morning: ['threshold-stair', 'ring-the-cracked-bell', 'special'] } },
  ],
};

const ROLE_ACTIVITIES = [
  { re: /smith|forge|stoker|shipwright|kors/i, day: ['stoke-forge', 'hammer-iron', 'temper-steel', 'shoe-a-horse'], even: 'warm-hands-by-the-fire', night: 'bank-the-forge' },
  { re: /alchem|healer|apothec|medic|priest|penitent|surgeon|cinder-apothecary/i, day: ['grind-herbs', 'mix-poultices', 'tend-the-sick', 'chant-wards'], even: 'cut-willow-bark', night: 'watch-the-leeches' },
  { re: /captain|guard|sentry|warden|commander|bailiff|gunner|sapper|corporal|sergeant|deserter|marine|veteran|gate-sentry|wall-guard|outpost-scout|scout|cliff|harbor-firewarden/i, day: ['check-the-watch', 'drill-with-the-levy', 'oil-the-blades', 'walk-the-wall'], even: 'swap-watch-stories', night: 'keep-the-night-watch' },
  { re: /scholar|archivist|mage|artificer|surveyor|pilot|navigator|cartographer|geomancer|scribe|arcanist|ward-scholar/i, day: ['ink-the-charts', 'take-measurements', 'check-the-instruments', 'collate-notes'], even: 'read-by-candlelight', night: 'record-the-day' },
  { re: /merchant|peddler|tinker|quartermaster|fence|innkeeper|water-seller|teamster|drover|child|mudlark|reeve|miller|ferryman|laborer|salvager|salt-worker|peat-cutter|lumberjack|miner|quarry-foreman|fisherman|fisher|herbalist|hermit|pilgrim|prophet|smuggler|guide|gaoler/i, day: ['open-the-stall', 'sort-the-goods', 'greet-travellers', 'sweep-the-steps'], even: 'share-rumours', night: 'rest-by-the-hearth' },
  { re: /lord|noble/i, day: ['hear-petitions'], even: 'share-rumours', night: 'rest-by-the-hearth' },
];

function roleActivities(role) {
  const r = ROLE_ACTIVITIES.find((x) => x.re.test(role));
  return r ?? ROLE_ACTIVITIES[ROLE_ACTIVITIES.length - 2];
}

const ACTIVITY_LINES = {
  'stoke-forge': 'The coals are not hot enough. Blow, bellows, blow.',
  'hammer-iron': 'Straighten up, you bent nail. A few more blows and it will hold.',
  'temper-steel': 'Into the brine, quick now — too long and it cracks.',
  'temper-greywood': 'Greywood iron rings truer than Tarn\'s coin ever did.',
  'shoe-a-horse': 'Hold still, beast. This shoe will outlast the road.',
  're-temper-shields': 'Re-tempering the shields. This slag-billet burns clean.',
  'pour-slag-gold': 'Molten hoard, still warm. A finer alloy I have never seen.',
  'fit-pavises': 'Crab-shell pavises, boiled and lacquered. A surprise for the raiders.',
  'brace-the-keel': 'Keel-chocks hold. One more plank and she will swim.',
  'feed-the-crucible': 'Golem cores in the crucible. Vok will want these while they still hum.',
  'grind-herbs': 'Not the green bottle — the brown one. The green one loosens teeth.',
  'mix-poultices': 'Bruised willow bark and a little fat. Keeps the shaking fever off.',
  'tend-the-sick': 'Sit on the cot and let me see that wound.',
  'chant-wards': 'The ward holds as long as the sigil is unbroken.',
  'mix-sulfur-salve': 'Yellow cakes from the vents. This salve closes a cut before the tide.',
  'tend-the-line': 'Every last man is back on his feet. Rest, not sea.',
  'read-charred-pages': 'The words are in the heat. I can almost see them.',
  'compound-salve': 'Mutton-tallow and ash. The only thing that soothes crown-fire.',
  'read-the-steles': 'The steles still speak. Listen softly.',
  'watch-the-leeches': 'Do not scratch, and do not touch the jar.',
  'cut-willow-bark': 'White willow bark for the river-chill. Dry it before morning.',
  'check-the-watch': 'Eyes on the road. No one passes without being seen.',
  'drill-with-the-levy': 'Edge, grip, footing — again.',
  'drill-with-garrick': 'Edge, grip, footing. I learned it the hard way.',
  'drill-archers': 'Wind from the sou\'west. Aim two fingers left.',
  'drill-in-fog': 'Fog is no excuse. Fall in.',
  'drill-crews': 'Ramrod, sponge, load. Faster.',
  'oil-the-blades': 'A rusty pike is a club with ambitions.',
  'walk-the-wall': 'The stones hold. The watch holds. Good.',
  'inspect-watch': 'Straight pikes, dry powder. That will do.',
  'inspect-gate': 'Gate timbers solid and the rawhide fresh.',
  'inspect-trench': 'Chevaux-de-frise planted. They will bleed for every yard.',
  'guard-the-road': 'Keep low by the gatehouse and watch the treeline.',
  'keep-the-night-watch': 'The night is long and quiet. That is how I like it.',
  'check-the-valves': 'Hear that whistle? No burst pipes tonight.',
  'mount-cannons': 'All three trunnions mounted. Now she speaks.',
  'patch-the-wall': 'Pumice mortar sets fast. The parapet will hold.',
  'patch-parapet': 'The wall is patched — my ears are still ringing.',
  'ground-the-pylons': 'Pylons grounded. The core runs cold.',
  'ground-the-spire': 'Grounding rods set. No arc while my team works.',
  'choke-the-sluices': 'Sluices choked. The caldera goes cold.',
  'seal-rifts': 'Bitumen seals the rift before the static wakes.',
  'check-rifts': 'The monolith hums steady. Good.',
  're-attune-wardstone': 'Hold the ladder steady. The monolith will sing again.',
  'check-caps': 'Spring is capped. No water-bearers slipping down the gully.',
  'check-the-instruments': 'Lens clean, level true. Not a scratch.',
  'ink-the-charts': 'Reef soundings first, currents second, curses last.',
  'redraw-the-dikes': 'Half the roads sank three winters ago. Redraw the dikes.',
  'plot-soundings': 'The drowned chart-room gave up its soundings.',
  'take-measurements': 'Sighting glass up. Hold still while I read it.',
  'collate-notes': 'Folio three goes before folio two. Obviously.',
  'collate-folios': 'Malrik\'s folios, in order at last.',
  'catalogue-ash': 'Ash from the east blind, catalogued.',
  'map-the-road': 'The quarry road will be on the map at last.',
  'read-harmonics': 'The harmonic drift is quieting at last.',
  'redraw-the-maps': 'The old routes are true again.',
  'check-the-lens': 'The prism listens. It dislikes flattery.',
  'decode-grimoire': 'Mordred wrote in a cipher. Of course he did.',
  'read-by-candlelight': 'One more page before the candle drowns.',
  'record-the-day': 'Tidings of the day, written down before they rot.',
  'watch-the-leeches-evening': 'The leeches are fed. Sleep, little things.',
  'tend-the-wick': 'The wick trims clean. Ships will see the reef tonight.',
  'trim-the-lens': 'The Fresnel lens catches the reef again tonight.',
  'trim-the-wick': 'The drowned prism shines again.',
  'plot-the-reef': 'The reef holds no secrets now.',
  'open-the-stall': 'Turnips, boot-grease, bowstrings — fresh and mostly honest.',
  'haggle-turnips': 'Two copper for the turnips. One for the story.',
  'sort-the-goods': 'Turnips on the left, boot-grease on the right. Order.',
  'weigh-sacks': 'Every sack weighed. Every sack accounted for.',
  'weigh-iron': 'Iron weighed twice. The ledger balances.',
  'measure-brine': 'Every gill measured — well, honest.',
  'draw-clean-water': 'Clear water from the cistern. Don\'t ask how.',
  'ration-water': 'Half a pint till the wagons reach the gate.',
  'greet-travellers': 'Welcome, traveller. Wipe your boots and your purse.',
  'share-rumours': 'They say the strongbox is under the tavern stairs. They say a lot.',
  'rest-by-the-hearth': 'The fire is warm and the door is barred.',
  'sweep-the-steps': 'Dust in the Ditches, ash on the steps. Sweep it again.',
  'sweep-the-hall': 'Two coppers a barrow, and the mess hall swept after.',
  'keep-vigil': 'The old stones remember. Keep the vigil.',
  'tend-pilgrims': 'Pilgrims crossed dry. The reeds grow thick again.',
  'pole-pilgrims': 'Step aboard. Mind the pole and your purse.',
  'count-the-toll': 'Ledger balanced, padlock replaced. All clean.',
  'audit-tolls': 'The toll ledger closes clean. Rare in Thornwick.',
  'cut-peat': 'Black tussocks only. Green moss hides sinkholes.',
  'cut-timber': 'Crosscut bites true. Timbers for the mill.',
  'ferry-cargo': 'Oil wagon made it across in one piece.',
  'carry-dispatches': 'Dispatches move faster than I do.',
  'free-the-shifts': 'Keys to every cage. Every pick swings.',
  'pay-the-shift': 'Tithe vault opened, the crew paid. Every silver counted.',
  'load-the-mules': 'No more flashes in the grit. Load the mules.',
  'sort-salvage': 'Saved grain means full bellies. Silt gives up its dead slower.',
  'broker-the-confession': 'Malrik\'s confession is worth more than any heirloom.',
  'sell-heirlooms': 'Family heirlooms, no questions asked.',
  'haggle-turnips-market': 'Turnips and boot-grease! Fresh from beyond the furrow!',
  'mend-kettles': 'Cracked kettle? Ten minutes and a pinch of flux.',
  'mend-the-nets': 'Gangplank held. Now the nets, before the fish are bones.',
  'mend-net': 'Never cast near the Abyssal Pool. Trust me.',
  'dive-inner-reef': 'Now I dive for timber instead of corpses.',
  'dive-for-salvage': 'Royal pay-ships down here somewhere. Hold my line.',
  'heave-on-the-ropes': 'Heave! Dock her before the tide turns.',
  'rake-salt': 'Salt in the hair, salt in the teeth, salt in the pay. Fresh water for everybody.',
  'watch-the-ridge': 'Signal mirrors shattered. The ridge is quiet.',
  'hunt-the-sails': 'Two longboats on the horizon. My hawk will sing.',
  'scout-the-bluff': 'Safe paths marked. The bluff is clear to the east.',
  'watch-the-pass': 'Eyes on the pass. Dust means riders.',
  'swap-watch-stories': 'They say the dwarven vaults are open. They say a lot.',
  'convoy-rest': 'The mule train rests. The drivers do not.',
  'tend-the-mules': 'Easy, beasts. One more ridge and we water them.',
  'watch-the-trail': 'The trail is quiet. Keep it that way.',
  'toll-the-drovers': 'Toll’s paid at the gate, not at the graves.',
  'tend-the-leeches': 'Bring the black humor to the surface. Easy now.',
  'treat-the-fever': 'The fever breaks before dawn. Keep him warm.',
  'keep-the-post': 'This post is mine. Pray, complain, or pass.',
  'preach-penance': 'The mire washed us clean and the wounded walked.',
  'tell-old-tales': 'The bog remembers kinder than the taxmen did.',
  'keep-the-post-evening': 'The mire is quiet at dusk. Even the heretics whisper.',
  'treat-the-cots': 'Hold the line, boys. The healers are coming.',
  'tend-the-wounded': 'Sit on the cot and let me see that wound.',
  'stack-linen': 'Fresh boiled linen. Many will live because of this.',
  'grease-the-lock': 'Bronze gears greased. The east bridge is safe.',
  'heal-the-wounded': 'Only one doctor here and two hundred wounded. Wait your turn.',
  'mount-the-trunnions': 'Front sight, windage, powder. This gun will sing.',
  'tell-the-dead': 'The cinders give up their dead, not their names.',
  'keep-vigil-evening': 'The night is thick. Keep the lantern lit.',
  'sell-herbs': 'White willow for the joints; green for the headaches.',
  'chop-wood': 'Seasoned oak for the mill, nothing else.',
  'open-the-ledger': 'The ledger closes tonight. Every crate accounted for.',
  'count-the-casks': 'Brine barrels, empty casks, another quartermaster\'s headache.',
  'sell-dust': 'Rubbings, three copper. Do not sneeze.',
  'boil-water': 'Boiled before the scorpion, after the scorpion, always boil.',
  'draw-cistern': 'The rim is clean. The water is clean. Drink.',
  'split-wood': 'Kindling for the cook fire.',
  'sort-rations': 'Half for the column, half for the mules. The mules disagree.',
  'preach-mud': 'Mother Mire looks kindly on the clean of heart. Mostly.',
  'dig-peat': 'Three rusted helmets before noon. Redmarsh never lets go.',
  'swap-stories': 'The mire-heretics chant at midnight. Beeswax, friend.',
  'feed-the-leech': 'Swamp-bloat kills more than steel. The leeches earn their keep.',
  'tend-the-garden': 'Mud grows what it likes. Tend the roots anyway.',
  'read-omens': 'Whatever the bog gives back, it expects a story in return.',
  'cart-the-muck': 'Muck out before dusk. It smells better at night. Slightly.',
  'take-shelter': 'Rain, ash, or fog — the roof keeps most of it off.',
  'keep-the-ledger': 'Every crate, every cask, every missing tally is mine.',
  'bless-the-well': 'A clean well is a small miracle. Sanctify it anyway.',
  'quiet-council': 'The council talks behind a closed door. The lantern listens.',
  'read-the-tide': 'The tide tables say spring tide before dark. They rarely lie.',
  'rig-the-ropes': 'Standing rigging, running rigging, all of it chafed.',
  'report-watch': 'Quiet watch, nothing on the approaches. Filed.',
  'drill-the-guard': 'Edge, grip, footing. Even in the ash.',
  'muster-the-line': 'Fall in! Count the pikes and the men again.',
  'take-the-count': 'Full four hundred, if you don\'t count the cooks.',
  'keep-the-ledger-iron': 'Every coin and every cinder accounted for.',
  'preach-ash': 'Only the ash remains equal under the Sovereign\'s sky.',
  'bless-the-ashes': 'The censer smokes. The First Watch still listens.',
  'gather-the-ash': 'Two coppers a barrow. Mind the hot drifts.',
  'stoke-the-forge': 'Feed the billet to the crack. Pull it before the rock melts.',
  'tally-the-dead': 'Names in the ledger, ash in the urn. Both matter.',
  'walk-the-stair': 'The threshold stair is steep. The bound Watch stands below.',
  'bank-the-forge': 'Bank the coals, bank the doors. The forge sleeps.',
  'fit-militia': 'Hold still. The straps want to be snug before the march.',
  'warm-hands-by-the-fire': 'Hands warm, ears open. That is how you survive a winter levy.',
  'dose-the-watch': 'One spoonful each. No, not you, you will spit it out.',
  'share-a-dram': 'One dram for the cold, one for the road.',
  'muster-recruits': 'Fall in, straighten up, and stop looking at the tavern.',
  'inventory-naphtha': 'Unbroken jars, every one. The quartermaster remembers who delivers.',
  'show-the-haul': 'Axes off the night orchard! Come see before the tide takes my boots.',
  'rally-the-company': 'Anchors shattered, the company whole. One more push.',
  'pour-for-the-levy': 'Every road north is open. The first round is on the house.',
  'check-valves': 'Hear that whistle? No burst pipes tonight.',
  'rally-shipwrights': 'The writs are ash. Half the coast just got its lives back.',
  'enter-berths': 'Every rescued shipwright goes in the ledger. Every berth counted.',
  'sort-timber': 'Ledger\'s ash and the sawmill smells of smoke. Sort the timber here.',
  'mark-the-spit': 'Tide-stakes set. Heavy mail will not sink on my watch again.',
  'watch-the-road': 'Signal flags cut. No relief column will come for what is left.',
  'ring-the-cracked-bell': 'The braziers are cold! Only the ash remains equal.',
};

function activity(role, phase, anim, idx) {
  const set = roleActivities(role);
  if (phase === 'evening') return set.even;
  if (phase === 'night') return set.night;
  const dayIdx = phase === 'dawn' ? 0 : phase === 'morning' ? 1 : phase === 'midday' ? 2 : 3;
  return set.day[(dayIdx + idx) % set.day.length];
}

function lineFor(act, role) {
  if (ACTIVITY_LINES[act]) return ACTIVITY_LINES[act];
  return `${act.replace(/-/g, ' ')}. Ever so.`;
}

function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

function phasePoi(profile, phase) {
  const [, , home, night, evening] = profile;
  if (phase === 'night') return night;
  if (phase === 'evening') return evening ?? home;
  return home;
}

function build() {
  const npcById = new Map();
  for (const n of npcs) npcById.set(n.id, { ...n, kind: 'town', act: TOWNS[n.town].act });
  const actTown = { 1: 'town-thornwick', 2: 'town-redmarsh', 3: 'town-oakhaven', 4: 'town-ironcamp' };
  for (const n of fieldNpcs) npcById.set(n.id, { ...n, kind: 'field', town: actTown[n.act] });

  if (PROFILES.length !== 75) throw new Error(`expected 75 profiles, got ${PROFILES.length}`);
  const profileById = new Map();
  for (const p of PROFILES) {
    if (profileById.has(p[0])) throw new Error(`duplicate profile ${p[0]}`);
    profileById.set(p[0], p);
  }
  for (const id of npcById.keys()) if (!profileById.has(id)) throw new Error(`missing profile ${id}`);
  for (const id of profileById.keys()) if (!npcById.has(id)) throw new Error(`unknown profile id ${id}`);

  // Talk maps (round-trip: both sides get the same pair record).
  const talkByNpcPhase = new Map();
  const talksById = new Map();
  const talkSeen = new Set();
  for (const [a, b, phase, poi, lineA, lineB, source] of TALKS) {
    if (!npcById.has(a) || !npcById.has(b)) throw new Error(`talk unknown npc ${a}/${b}`);
    if (a === b) throw new Error(`talk self ${a}`);
    const key = [a, b].sort().join('|');
    if (talkSeen.has(key)) throw new Error(`duplicate talk pair ${key}`);
    talkSeen.add(key);
    const pa = profileById.get(a);
    const pb = profileById.get(b);
    if (pa[1] !== pb[1]) throw new Error(`talk across towns ${a} (${pa[1]}) / ${b} (${pb[1]})`);
    const townPois = TOWNS[pa[1]].pois;
    if (!townPois[poi]) throw new Error(`talk unknown poi ${poi} in ${pa[1]}`);
    if (!PHASES.includes(phase)) throw new Error(`talk bad phase ${phase}`);
    for (const [npcId] of [[a], [b]]) {
      const slot = `${npcId}|${phase}`;
      const prev = talkByNpcPhase.get(slot);
      if (prev && prev !== poi) throw new Error(`talk conflict ${npcId} ${phase}: ${prev} vs ${poi}`);
      talkByNpcPhase.set(slot, poi);
    }
    const push = (from, to, line, reply) => {
      if (!talksById.has(from)) talksById.set(from, []);
      talksById.get(from).push({ with: to, phase, poi, line, reply, source });
    };
    push(a, b, lineA, lineB);
    push(b, a, lineB, lineA);
  }

  // Validate changes: only 1-2 per NPC, real-ish conditions will be tested against data files.
  for (const id of profileById.keys()) {
    if (!CHANGES[id]) throw new Error(`missing changes for ${id}`);
  }

  const out = {
    version: 1,
    generatedBy: 'tools/make-npc-routines.mjs',
    phases: PHASES,
    phaseHours: PHASE_HOURS,
    towns: TOWNS,
    npcs: [],
  };

  for (const [id, profile] of profileById) {
    const [, town, home, , , anim] = profile;
    const npc = npcById.get(id);
    const role = npc.role;
    const idx = hashStr(id) % 4;
    const phases = {};
    const talkPhases = new Map();
    for (const t of talksById.get(id) ?? []) talkPhases.set(t.phase, t.poi);
    for (const phase of PHASES) {
      const poi = talkPhases.get(phase) ?? phasePoi(profile, phase);
      if (!TOWNS[town].pois[poi]) throw new Error(`${id}: unknown POI ${poi} for ${town}`);
      const act = activity(role, phase, anim, idx);
      phases[phase] = {
        poi,
        activity: act,
        // people rest and drink with friends in the evening/night, never swing hammers then
        anim: phase === 'evening' || phase === 'night' ? 'idle' : anim,
        line: lineFor(act, role),
      };
    }
    const changes = (CHANGES[id] ?? []).map((ch) => {
      const outCh = { when: ch.when, note: ch.note, say: ch.say };
      if (ch.phases) {
        outCh.phases = {};
        for (const [ph, [poi, act, a]] of Object.entries(ch.phases)) {
          if (!PHASES.includes(ph)) throw new Error(`${id}: bad change phase ${ph}`);
          if (!TOWNS[town].pois[poi]) throw new Error(`${id}: bad change POI ${poi}`);
          outCh.phases[ph] = { poi, activity: act, anim: a, line: lineFor(act, role) };
        }
      }
      return outCh;
    });
    out.npcs.push({
      id,
      kind: npc.kind,
      act: npc.act,
      town,
      role,
      home,
      phases,
      talks: talksById.get(id) ?? [],
      changes,
    });
  }

  // Stable order: npcs.json order then field-npcs.json order.
  const order = new Map([...npcs.map((n, i) => [n.id, i]), ...fieldNpcs.map((n, i) => [n.id, 1000 + i])]);
  out.npcs.sort((a, b) => order.get(a.id) - order.get(b.id));
  return out;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const data = build();
  const path = resolve(ROOT, 'public/data/content/npc-routines.json');
  writeFileSync(path, JSON.stringify(data, null, 2) + '\n', 'utf8');
  console.log(`wrote ${path}: ${data.npcs.length} NPCs, ${Object.values(data.towns).reduce((n, t) => n + Object.keys(t.pois).length, 0)} POIs, ${TALKS.length} talk pairs`);
}
