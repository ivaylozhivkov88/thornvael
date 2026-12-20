import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';

const file = 'src/doll-layers.json';
const tables = JSON.parse(readFileSync(file, 'utf8'));
const baseItems = JSON.parse(readFileSync('public/data/items.json', 'utf8')).items;
const contentDir = 'public/data/content';
const contentBases = JSON.parse(readFileSync(`${contentDir}/base-items.json`, 'utf8'));
const bases = new Map([...contentBases, ...baseItems].map(item => [item.name.toLowerCase(), item]));
const uniqueEntries = readdirSync(contentDir).filter(name => /^uniques.*\.json$/.test(name)).flatMap(name => JSON.parse(readFileSync(`${contentDir}/${name}`, 'utf8')));

// Current approved styles with an explicit existing gameplay counterpart.
const baseKeys = {
  "Warden's Arming Blade": 'weapon:Iron Sword',
  'Wooden Buckler': 'shield-buckler', 'Iron Shield': 'shield-round',
  'Tower Shield': 'shield-tower', 'Knight Shield': 'shield-heater',
  'Steel Kite Shield': 'shield-kite', 'Aegis of the Citadel': 'shield-round',
  'Scholar Hat': 'helm:Conclave Grounding Hat', 'Wizard Hat': "helm:Hedge-Tutor's Hat",
  'Apprentice Circlet': "helm:High Assayer's Diadem", 'Archmage Diadem': "helm:High Assayer's Diadem",
  'Iron Helm': 'helm', 'Steel Helm': 'helm', 'Steel Basinet': 'helm', 'Dread Crest Helm': 'helm',
};
// These shield names explicitly describe the painted shape. The approved art
// already exists and is reused unchanged.
const shieldStyles = {
  'Boardwalk Pavise': 'shield-tower', 'Breakwater Kite Shield': 'shield-kite',
  'Cinder-Crown Bulwark': 'shield-tower', "Garrick's Sluice-Lid": 'shield-buckler',
  'Iron Wheel of Wagon Four': 'shield-round', 'Portcullis of the First Checkpoint': 'shield-tower',
  'Ravenwatch Bailey Pavise': 'shield-tower', 'Splinter of the Bailey': 'shield-buckler',
};
const approvedHelms = new Set(['helm--goggles.png', 'helm--witchhat-rope.png', 'helm--iron-crown.png', 'helm--sallet.png', 'helm--visor.png', 'helm--witchhat-belt.png', 'helm--circlet.png', 'helm--cagehelm.png', 'helm--minerhelm.png', 'helm--iron-crown-2.png']);
const isApproved = layer => Boolean(layer && (layer.dir?.startsWith('doll-anchored/') || (layer.dir === 'doll-new' && approvedHelms.has(layer.file))));
const slotName = slot => slot === 'chest' ? 'armor' : slot === 'helmet' ? 'helm' : slot;
// Existing named equipment whose family is specified in its authored name.
// Match the current approved family instead of the previous generic fallback.
const namedGear = {
  "helm:Iron Warden's Visor": 'helm:Dent of Greystone Wall',
  'helm:Redmarsh Reaver\'s Visage': 'helm:Dent of Greystone Wall',
  'helm:Crown of the Primordial Ages': 'helm:helm--iron-crown-2',
  'helm:Visor of the Ashen Vanguard': 'helm:Dent of Greystone Wall',
  "helm:Boreal Frost-Weaver's Circlet": "helm:High Assayer's Diadem",
  "helm:Astral Sovereign's Diadem": "helm:High Assayer's Diadem",
  'helm:Diadem of the Tempest Eye': "helm:High Assayer's Diadem",
  "armor:Iron Warden's Hauberk": 'armor:Chain Mail',
  "armor:Alder Vanguard's Brigandine": 'armor:Hardened Brigandine',
  "armor:Redmarsh Reaver's Hauberk": 'armor:Chain Mail',
  'armor:Jerkin of the Weeping Willow': 'armor:Studded Leather Armor',
  'armor:Robe of the Blazing Core': 'armor:Mage Robe',
  "armor:Boreal Frost-Weaver's Robe": 'armor:Weaver Robe',
  "armor:Astral Sovereign's Robes": 'armor:Star Robe',
  'armor:Mantle of the Storm-Caller': 'armor:Mystic Velvet Mantle',
  'armor:Shroud of the Glacial Hermit': 'armor:Weaver Robe',
  "boots:Iron Warden's Greaves": 'boots:Iron Boots',
  'boots:Crown-Forged Greaves': 'boots:Juggernaut War Greaves',
  'boots:Boots of the Mist-Strider': 'boots:Swift Boots',
  "boots:Alder Vanguard's Striders": 'boots:Windrunner Striders',
  "boots:Dune-Strider's Treads": 'boots:Windrunner Striders',
  'boots:Boots of the Shadow-Dancer': 'boots:Swift Boots',
  'boots:Greaves of the Mountain Ram': 'boots:Steel Greaves',
  "boots:Ghost-Strider's Treads": 'boots:Windrunner Striders',
  'boots:Slippers of the Spring Rain': 'boots:Scholar Slippers',
  'shield:Spiked Targe of Redmarsh': 'shield-spiked',
};

for (const [body, table] of Object.entries(tables)) {
  const sex = body.endsWith('-f') ? 'f' : 'm';
  for (const unique of uniqueEntries) {
    const base = bases.get(unique.base.toLowerCase());
    if (!base) throw Error(`Missing official content base: ${unique.base}`);
    const slot = slotName(base.slot);
    if (!['weapon', 'armor', 'shield', 'boots', 'helm'].includes(slot)) continue;
    const key = `${slot}:${unique.name}`;
    if (isApproved(table[key])) continue;
    const baseKey = shieldStyles[unique.name] ?? baseKeys[unique.base] ?? `${slot}:${unique.base}`;
    const approved = table[baseKey];
    if (isApproved(approved)) table[key] = { ...approved };
  }
  for (const [key, baseKey] of Object.entries(namedGear)) {
    const approved = table[baseKey];
    if (!isApproved(approved)) throw Error(`Missing current approved style: ${body}/${baseKey}`);
    table[key] = { ...approved };
  }
  if (sex === 'f') {
    // The local catalog has a female sickle, but no approved male variant.
    const file = 'melee-war_sickle--fit.png';
    if (!existsSync(`public/townart/doll-anchored/f/${file}`)) throw Error('Approved female sickle missing');
    table["weapon:Blood-Drinker's Crescent"] = { file, x: 0, y: 0, w: 100, h: 100, full: true, dir: 'doll-anchored/f', rot: 0, ox: 50, oy: 50, paintedSkin: true };
  }
}
writeFileSync(file, `${JSON.stringify(tables, null, 1)}\n`);
