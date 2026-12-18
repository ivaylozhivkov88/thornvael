#!/usr/bin/env python3
"""Build docs/GENERATE-MYSELF.md — every non-Kokoro asset to generate manually, each with its own prompt."""
from __future__ import annotations

import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'docs', 'GENERATE-MYSELF.md')
BG = 'isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text'
ART_STYLE = 'dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light'

units: list[dict] = []


def slugify(s: str) -> str:
    return re.sub(r'[^a-z0-9]+', '_', s.lower()).strip('_')


def dash(s: str) -> str:
    s = re.sub(r"'s\b", 's', s.lower().replace("'", ''))
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')


def add(section: str, name: str, dest: str, explain: str, prompt: str | None, kind: str = 'normal') -> None:
    units.append({'section': section, 'name': name, 'dest': dest, 'explain': explain, 'prompt': prompt, 'kind': kind})


# ---------- 1. Item icons ----------
POTIONS = [
    ('Healing Draught', 'potion, t1', 'червена стъклена фласка с корк', 'round glass healing potion with bright red liquid and cork stopper'),
    ('Greater Healing Draught', 'potion, t3', 'по-голяма червена фласка със златен обков', 'large ornate greater healing flask, crimson liquid, gold filigree bands and heavy cork'),
    ('Mana Draught', 'potion, t1', 'синя стъклена фласка с корк', 'round glass mana potion with glowing azure blue liquid and cork stopper'),
    ('Greater Mana Draught', 'potion, t3', 'по-голяма синя фласка със златен обков', 'large faceted greater mana vial, deep sapphire liquid, gold filigree bands'),
    ('Elixir of Body', 'potion, t4', 'кехлибарен еликсир, мускулест/каменен мотив', 'amber stat elixir in a corked vial with a carved stone-heart and muscular arm motif on the label'),
    ('Elixir of Agility', 'potion, t4', 'зелено-жълт еликсир, перо/стъпка мотив', 'green-gold stat elixir in a corked vial with a floating feather and swift footprint motif'),
    ('Elixir of Mind', 'potion, t4', 'виолетов еликсир, око/звезда мотив', 'violet stat elixir in a corked vial with a glowing third-eye and star motif'),
    ('Elixir of Spirit', 'potion, t4', 'бяло-златист еликсир, пламък/слънце мотив', 'white-gold stat elixir in a corked vial with a rising flame and sunburst motif'),
]
for name, tt, bg, p in POTIONS:
    add('potions', name, f'public/itemicons/{dash(name)}.png',
        f'Item икона за {name} ({tt}); предложение: {bg}. В момента показва общия `sh-material.png`. Свързване: alias `"{name}": "{dash(name)}"` в `src/data/item-icon-aliases.json` → `npm run wiki:data`.',
        f'{ART_STYLE}, {p}, {BG}')

TOMES = [
    ('Tome of Ice Storm', 'water', 4, 'лед/синьо', 'ice crystal storm emblem, icy blue gem, frost-rime on corners'),
    ('Tome of Healing Rain', 'water', 4, 'капки/светло синьо', 'three falling water droplets over a crescent, pale blue gem'),
    ('Tome of Chain Lightning', 'air', 4, 'мълния/жълто-бяло', 'forked lightning bolt emblem, yellow-white gem, storm-blue leather'),
    ('Tome of Stone Curse', 'earth', 4, 'пукнат камък/сиво-кафяво', 'cracked stone skull emblem, grey-brown gem, dusty leather'),
    ('Tome of Quake', 'earth', 5, 'разцепена земя/кехлибар', 'splitting earth fissure emblem, amber gem, heavy iron corners'),
    ('Tome of Resurrect', 'astral', 5, 'слънце/злато', 'radiant golden sun emblem, gold gem, white-gold leather'),
    ('Tome of Meteor', 'fire', 5, 'огнено кълбо/оранжево', 'falling meteor with ember trail emblem, orange gem, scorched leather'),
    ('Tome of Blizzard', 'water', 5, 'снежинка/ледено синьо', 'six-armed snowflake emblem, pale ice-blue gem, silver corners'),
    ('Tome of Thunderstorm', 'air', 5, 'буря/виолетово-жълто', 'storm cloud with lightning emblem, violet gem, dark storm leather'),
    ('Tome of Time Warp', 'astral', 5, 'пясъчен часовник/злато', 'golden hourglass emblem with orbiting stars, gold gem, worn astral leather'),
]
for name, school, tier, bg, p in TOMES:
    add('tomes', name, f'public/itemicons/{dash(name)}.png',
        f'Spell tome икона: {name} (школа {school}, тиър {tier}; {bg}). Голям том с кожена корица, метални ъгли. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.',
        f'{ART_STYLE}, thick leather-bound spell tome, {p}, metal corner caps, {BG}')

SCROLLS = [
    ('Fire Bolt', 'fire', 3), ('Fireball', 'fire', 4), ('Flame Burst', 'fire', 3), ('Ignite', 'fire', 3),
    ('Inferno', 'fire', 4), ('Cinder Lance', 'fire', 2), ('Peat-Gas Blast', 'fire', 3), ('Vitrify', 'fire', 4),
    ('Frost Bolt', 'water', 3), ('Chain Frost', 'water', 4), ('Healing', 'water', 3), ('Grit Through Pain', 'water', 2),
    ('Brine Frost', 'water', 3), ('Grave Chill', 'water', 2),
    ('Lightning', 'air', 3), ('Haste', 'air', 3), ('Gale', 'air', 3), ('Wind Ward', 'air', 3), ('Static Arc', 'air', 2),
    ('Rock Throw', 'earth', 3), ('Stone Skin', 'earth', 3), ('Poison Cloud', 'earth', 3), ('Iron Skin', 'earth', 4),
    ('Acid Rain', 'earth', 4), ('Shield Bash', 'earth', 2), ('Cleave Arc', 'earth', 2), ('Hamstring Cut', 'earth', 2),
    ('Sunder Plate', 'earth', 3), ('Whirlwind Maul', 'earth', 4), ("Executioner's Blow", 'earth', 4), ('Bodkin Shot', 'earth', 2),
    ('Volley of Reeds', 'earth', 3), ('Heartseeker', 'earth', 4),
    ('Blessing', 'astral', 3), ('Weaken', 'astral', 3), ('Corpse Burst', 'astral', 4), ('Meditation', 'astral', 2),
    ('Mana Burn', 'astral', 4), ('Siphon Ley', 'astral', 2), ('Marrow Dart', 'astral', 2),
]
SCHOOL_PAL = {
    'fire': ('warm red-orange wax seal with a flame sigil', 'charred parchment with glowing ember edges'),
    'water': ('pale blue wax seal with a frost rune', 'damp blue-tinted parchment with rime crystals'),
    'air': ('yellow-white wax seal with a lightning sigil', 'storm-grey parchment tied with a wind-charm ribbon'),
    'earth': ('green-brown wax seal with a cracked stone sigil', 'rough ochre parchment with a pebble-weight seal'),
    'astral': ('gold-violet wax seal with an eye-and-star sigil', 'deep violet parchment with gold ink glyphs'),
}
SCROLL_MOTIF = {
    'Fire Bolt': 'a single dart of flame drawn on the ribbon', 'Fireball': 'a rising fireball scorch mark',
    'Flame Burst': 'a radial flame-burst emblem', 'Ignite': 'a lit match-flame glyph', 'Inferno': 'a roaring wall of fire glyph',
    'Cinder Lance': 'a long spear of embers', 'Peat-Gas Blast': 'a green-orange gas explosion glyph',
    'Vitrify': 'glass-crystalized flame glyph', 'Frost Bolt': 'a shard of ice glyph', 'Chain Frost': 'linked frost crystals in a chain',
    'Healing': 'a soft water-drop with a plus sign', 'Grit Through Pain': 'a clenched fist over water drops',
    'Brine Frost': 'a salt-crusted ice crystal', 'Grave Chill': 'a snowflake over a grave stone',
    'Lightning': 'a jagged lightning bolt', 'Haste': 'a winged hourglass rune', 'Gale': 'a swirling wind spiral',
    'Wind Ward': 'a circular wind-shield rune', 'Static Arc': 'a crackling arc of sparks', 'Rock Throw': 'a flying boulder glyph',
    'Stone Skin': 'a granite slab with rune cracks', 'Poison Cloud': 'a bubbling green cloud with skull hint',
    'Iron Skin': 'a riveted iron plate with rune', 'Acid Rain': 'falling acid droplets with corrosion',
    'Shield Bash': 'a shield striking forward with impact lines', 'Cleave Arc': 'a wide crescent blade arc',
    'Hamstring Cut': 'a curved blade slashing a tendon line', 'Sunder Plate': 'a splitting breastplate',
    'Whirlwind Maul': 'a spinning war-maul with cyclone trail', "Executioner's Blow": 'a headsman axe with a falling verdict mark',
    'Bodkin Shot': 'a bodkin arrow piercing a plate', 'Volley of Reeds': 'a fan of reed arrows in flight',
    'Heartseeker': 'an arrow piercing a heart outline', 'Blessing': 'a radiant sunburst with a hand', 'Weaken': 'a cracked downward chevron',
    'Corpse Burst': 'a bursting skull with green-violet wisps', 'Meditation': 'a lotus-like glowing rune circle',
    'Mana Burn': 'a blue orb burning in violet fire', 'Siphon Ley': 'a swirling ley-line thread drawn into a star',
    'Marrow Dart': 'a bone needle dart with violet glow',
}
for name, school, tier in SCROLLS:
    seal, parch = SCHOOL_PAL[school]
    motif = SCROLL_MOTIF[name]
    add('scrolls', name, f'public/itemicons/{dash(name)}.png',
        f'Spell scroll икона: {name} (школа {school}, тиър {tier}). Навит пергамент с восъчен печат, {SCHOOL_PAL[school][0]}. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.',
        f'{ART_STYLE}, rolled parchment spell scroll, {parch}, {seal}, {motif} on the ribbon, {BG}')

RINGS = [
    ('Ring of Might', 'heavy iron ring with a lion-crest ruby'), ('Ring of Grace', 'slender silver ring with a swan-feather sapphire'),
    ('Ring of Insight', 'thin gold ring with a clear seeing-eye gem'), ('Ring of Calm', 'smooth jade ring with a still-water rune'),
    ('Great Ring of Might', 'massive bronze war-ring with a crimson fist gem'), ('Great Ring of Grace', 'wide mithril ring with wing-shaped filigree and aquamarine'),
    ('Great Ring of Insight', 'broad gold ring with a star-sapphire eye'), ('Great Ring of Calm', 'thick pale-jade ring with a lotus engraving'),
    ('Copper Band', 'simple hammered copper band with verdigris'), ('Bone Ring', 'carved ivory ring shaped from a finger bone'),
    ('Ring of Valor', 'steel ring with crossed-swords crest and garnet'), ('Ring of the Scribe', 'brass ring with miniature quill and inkpot seal'),
    ('Ring of the Champions', 'ornate gold ring with laurel wreath and emerald'), ('Ring of the High Archon', 'heavy sun-gold ring with a radiant sunstone'),
    ('Signet of Unbroken Vigor', 'blocky iron signet with an oak-heart seal'), ("Boreal Frost-Weaver's Band", 'frost-etched silver band with a pale ice-blue crystal'),
]
for name, desc in RINGS:
    add('rings', name, f'public/itemicons/{dash(name)}.png',
        f'Пръстен без собствен арт (споделя `tvitem-boreal-frost-weavers-band`). Икона 128×128, отделен PNG. Свързване: `public/itemicons/{dash(name)}.png` + slug в `src/own-item-icons.json`, alias в `item-icon-aliases.json`, `npm run wiki:data`.',
        f'{ART_STYLE}, {desc}, {BG}')

AMULETS = [
    ('Ember Charm', 'glowing ember-stone amulet on a dark leather cord'), ('Storm Charm', 'storm-glass pendant crackling with tiny lightning, silver chain'),
    ('Stone Charm', 'rough carved granite talisman on a hemp cord'), ('Clay Talisman', 'painted clay tablet pendant with earth runes'),
    ('Bronze Locket', 'tarnished bronze locket with embossed sunburst'), ('Astral Medallion', 'gold astral medallion with orbiting star discs'),
    ('Prismatic Choker', 'choker of seven small prism gems refracting rainbow light'), ("Astral Sovereign's Eye", 'ornate teal eye-gem amulet in a golden star setting'),
    ('Frost Charm', 'icicle-shaped frost charm on a silver chain'), ('Life Charm', 'green leaf-and-drop charm on a living vine cord'),
    ('Mind Charm', 'violet crystal charm shaped like an open eye'), ('Ward Charm', 'iron shield-rune charm with amber inlay'),
    ('Bloodstone Pendant', 'faceted bloodstone pendant in dark bronze claw setting'), ('Heart of the Colossus', 'carved stone heart pendant with glowing amber cracks'),
    ('Medallion of the Celestial Spire', 'silver medallion with a tall spire and stars, moonstone tip'), ('Heart of Cinders', 'blackened iron heart pendant with a smoldering ember core'),
]
for name, desc in AMULETS:
    add('amulets', name, f'public/itemicons/{dash(name)}.png',
        f'Амулет без собствен арт (споделя `tvitem-astral-sovereigns-eye` / `tvitem-heart-of-cinders`). Икона 128×128, отделен PNG. Свързване: `public/itemicons/{dash(name)}.png` + slug в `src/own-item-icons.json`, alias в `item-icon-aliases.json`, `npm run wiki:data`.',
        f'{ART_STYLE}, {desc}, {BG}')

UNIQUES = [
    ("Tollkeeper's Receipt", 'cleaver (base handaxe)', 'brutal tollkeeper cleaver whose blade is a jagged tax ledger page with a red wax seal, iron-wrapped handle'),
    ("Tax-Collector's Recurve", 'ash-shortbow.png', 'recurve shortbow of blackened ash wood with brass coin-tokens hanging from the string, tax-mark brand on the limb'),
    ('Ash-Draft Greatbow', 'windpiercer-greatbow.png', 'tall greatbow of pale ash wood with brass draft-hooks and an ember-red string'),
    ('Redrock Misericorde', 'canva-dirk.png', 'slim misericorde dagger chipped from red sandstone flint, crimson-wrapped grip and a narrow needle blade'),
    ('Gale-Rigging Composite', 'composite-war-bow.png', 'composite war bow rigged with ship-rigging cables and brass pulleys, small sailcloth charms'),
    ("Whispering Dirk of the Fen-Strider", 'canva-dirk.png', 'rusted fen-green dirk trailing wisps of marsh mist, reed-wrapped hilt with a pale ghostlight gem'),
    ("Warden's Seal-Wand", 'astral-archon-wand.png', 'short warden wand tipped with a golden blood-stamped seal disc, rune-etched oak shaft'),
    ('Ruptured Spire Lens', 'orb.png', 'cracked crystal focus orb leaking violet astral light from a spiral fissure, held in a broken bronze cradle'),
]
for name, base, desc in UNIQUES:
    add('uniques', name, f'public/itemicons/{dash(name)}.png',
        f'Уникат без dedicated PNG (в момента ползва `{base}`). P2 — собствена икона 128×128. Свързване: `public/itemicons/{dash(name)}.png` + slug в `src/own-item-icons.json` и alias/override в `src/data/item-icon-aliases.json`, `npm run wiki:data`.',
        f'{ART_STYLE}, unique weapon icon: {desc}, {BG}')

SET_PARTS = [
    ("Iron Warden's Visor", 'helm'), ("Iron Warden's Tower", 'shield'), ("Iron Warden's Hauberk", 'armor'), ("Iron Warden's Greaves", 'boots'),
    ("Ember-Weaver's Focus", 'wand'), ("Robe of the Blazing Core", 'armor'), ('Heart of Cinders', 'amulet'),
    ("Shadow-Stalker's Cowl", 'helm'), ('Boots of the Mist-Strider', 'boots'),
    ("Alder Vanguard's Sallet", 'helm'), ("Alder Vanguard's Brigandine", 'armor'), ("Alder Vanguard's Striders", 'boots'),
    ("Redmarsh Reaver's Cleaver", 'axe'), ("Redmarsh Reaver's Visage", 'helm'), ("Redmarsh Reaver's Hauberk", 'armor'),
    ("Boreal Frost-Weaver's Wand", 'wand'), ("Boreal Frost-Weaver's Circlet", 'helm'), ("Boreal Frost-Weaver's Robe", 'armor'), ("Boreal Frost-Weaver's Band", 'ring'),
    ('Crown-Forged Greatmaul', 'mace'), ('Crown-Forged Great-Helm', 'helm'), ('Crown-Forged Full Plate', 'armor'), ('Crown-Forged Greaves', 'boots'),
    ("Astral Sovereign's Spire", 'wand'), ("Astral Sovereign's Diadem", 'helm'), ("Astral Sovereign's Robes", 'armor'), ("Astral Sovereign's Eye", 'amulet'),
    ('Mirror of the Astral Veil', 'offhand-mirror'), ("Whispering Dirk of the Fen-Strider", 'dagger'),
]
SET_THEME = {
    'Iron Warden': 'weathered blue-steel plate with iron rivets and a faint amber ward glow',
    'Ember-Weaver': 'charcoal leather and blackened steel with ember-orange glowing seams',
    'Robe of the Blazing Core': 'charcoal leather and blackened steel with ember-orange glowing seams',
    'Heart of Cinders': 'blackened iron with a smoldering ember core',
    'Shadow-Stalker': 'dark moss-grey cloth and studded leather with faint green mist',
    'Alder Vanguard': 'burnished bronze-trimmed olive steel with a white alder-leaf crest',
    'Redmarsh Reaver': 'bog-stained rusted iron, bone charms and patches of red marsh cloth',
    'Boreal Frost-Weaver': 'pale silver and frost-white crystal with icy blue runes',
    'Crown-Forged': 'regal gold-inlaid royal steel with a crown engraving and crimson enamel',
    'Astral Sovereign': 'violet-black metal with golden astral star filigree and glowing amethyst',
    'Mirror of the Astral Veil': 'ornate silver mirror frame holding a starry violet astral reflection',
    'Whispering Dirk': 'fen-green rusted dagger with reed-wrapped hilt and ghostlight gem',
}
SET_ICON_DESC = {
    'helm': 'matching helm icon', 'shield': 'matching shield icon', 'armor': 'matching chest armor icon', 'boots': 'matching pair of boots icon',
    'wand': 'matching wand icon', 'axe': 'matching battleaxe icon', 'mace': 'matching two-handed maul icon', 'ring': 'matching signet ring icon',
    'amulet': 'matching amulet icon', 'dagger': 'matching dagger icon', 'offhand-mirror': 'matching ornate hand mirror icon',
}
for name, slot in SET_PARTS:
    theme = next((v for k, v in SET_THEME.items() if name.startswith(k) or k in name), 'weathered steel and dark leather with a faint ward glow')
    add('setparts', name, f'public/itemicons/{dash(name)}.png',
        f'Set/unique част ({slot}) извън базовите 118 — P2, в момента на споделен `tvitem-*`/огледален файл. По CB7 иконата на gear се реже от одобрен doll модел; този промпт е САМО ако решиш да има отделна standalone икона. Свързване: `own-item-icons.json` + alias, `npm run wiki:data`.',
        f'{ART_STYLE}, {SET_ICON_DESC[slot]} of the set: {theme.replace("matching ", "")}, {BG}')

# ---------- 2. Music ----------
BOSSES = [
    ('velen', 'Velen', 'Siege Commander of the Ashbrook Host', 'battering-ram war drums, low brass ostinato, groaning timber gates, grim male-less martial cadence'),
    ('grok-tar', 'Grok\'tar', 'Chieftain of the River Horde', 'tribal river war-drums, guttural bone war-horns, stomping percussion, snare-like gnoll howl motif'),
    ('mordred-the-ashen', 'Mordred the Ashen', 'Renegade Warlord of the Sunken Sanctum', 'drowned crypt bells, ash-choked strings, slow bowed bass, distant tolling anvil'),
    ('krag-ironhide', 'Krag Ironhide', 'The Stonehide Colossus', 'granite anvil strikes, crushing slow percussion, colossal low tuba and trombone, earth-shudder bass'),
    ('lady-selene', 'Lady Selene', 'Warden of the Bleeding Wardstone', 'eerie glass harmonica and solo violin, pulsing blood-rhythm bass drum, swelling dissonant strings'),
    ('matriarch-voss', 'Matriarch Voss', 'Mother of the Rotting Hollow', 'bog-hollow woodwinds, bowed rusted metal, swampy brood-pulse drums, sickly creeping strings'),
    ('elder-juggernaut', 'Elder Juggernaut', 'Primeval Titan of the Highland Cairn', 'cavernous war pipes, stone-on-stone giant footfalls, deep operatic brass chorale without voices'),
    ('lord-captain-korvus', 'Lord-Captain Korvus', 'The Iron Anchor, Warlord of the Eastern War Pier', 'clanging iron anchor and ship bells, minor-key sea-shanty brass, rolling dock drums'),
    ('arch-mage-malrik', 'Arch-Mage Malrik', 'Grand Conspirator of the Iron Pact', 'arcane choir pad, ticking clockwork, cold glassy synth arpeggios, conspiratorial minor cello ostinato'),
    ('arch-warden-korrath', 'Arch-Warden Korrath', 'The Living Law, Eternal Sentinel of the Crown Vault', 'regal cathedral organ, bronze bell strikes, marble-hall reverb, unyielding stately brass'),
    ('ember-overlord-vorak', 'Ember Overlord Vorak', 'The Living Kiln, Overlord of the Furnace Heart', 'volcanic forge percussion, furnace-bellows drone, magma-roar brass, relentless blast-beat drums'),
    ('baron-vane', 'Baron Vane', 'Baron of the Hollow Treasury', 'ornate harpsichord, clinking coins and silver scales percussion, sly minor-key waltz strings, smug brass'),
]


def music_prompt(bid: str, name: str, title: str, style: str) -> str:
    return (f'dark fantasy orchestral boss battle theme for {name} — {title}, {style}, minor key, ~150 bpm with a 2/3 dynamic swell, '
            f'90-120s seamless loop, no fade to silence at the end, 192 kbps, no vocals')


for bid, name, title, style in BOSSES:
    add('music', f'{name} — boss theme', f'public/audio/music_boss_{bid}.m4a',
        f'Липсваща музикална тема за боса {name} ({title}); в момента ползва `music_battle_elite`. Формат: .m4a AAC 128–192 kbps, 60–150 s, seamless loop. Свързване: добави id в `MUSIC_BOSS`/`getBossMusic` в `src/audio-catalog.ts`, `npm run manifest`, audio тестовете.',
        music_prompt(bid, name, title, style))

# ---------- 3. SFX ----------
ROARS = {
    'velen': 'hoarse armored commander war-bellow with a metallic helm resonance and rising battle-cry',
    'grok-tar': 'hyena-like gnoll chieftain roar with snapping jaws and nasal snarl, fierce and cruel',
    'mordred-the-ashen': 'hollow undead warlord roar, airy ash-choked echo with a dry rattling undertone',
    'krag-ironhide': 'cavernous stone-plated colossus bellow, grinding granite timbre, ground-shaking low end',
    'lady-selene': 'eerie high sorceress shriek layered with a ghostly glass chime and echoing whisper',
    'matriarch-voss': 'wet bog-hag roar, multiple layered voices, bubbling swamp echo and chitinous click',
    'elder-juggernaut': 'immense primal titan roar, ancient rune echo, bone-deep rumbling with stone crackle',
    'lord-captain-korvus': 'barking sea-warlord roar over clanging anchor iron and crashing waves',
    'arch-mage-malrik': 'cold arcane archmage roar, reverb-drenched with crackling violet energy',
    'arch-warden-korrath': 'regal hollow sentinel roar, echoing cathedral bronze and stern metallic edge',
    'ember-overlord-vorak': 'volcanic overlord roar like a blast furnace igniting, molten crackle and deep magma rumble',
    'baron-vane': 'greedy aristocrat stagemad roar with a sneering hiss and metallic coin-rattle resonance',
}
for bid, name, title, _ in BOSSES:
    add('roars', f'{name} — boss roar', f'public/audio/boss_roar_{bid}.m4a',
        f'Липсващ бос роар за {name} ({title}). В момента `playBossRoar`/`getBossRoarSfx` падат към null (има само 4: morvessa/gorrathul/vesperion/ashkarath). Формат: .m4a/.ogg, 1.5–3 s, mono, 44.1/48 kHz, без дълъг reverb опашка. Свързване: id в `SFX_BOSS_ROARS` в `src/audio-catalog.ts` + `ALL_ON_DEMAND_SFX_IDS`, `npm run manifest`.',
        f'{ROARS[bid]}, single short boss monster roar, 2s, dark fantasy game SFX, punchy attack with clean tail, no reverb wash, 48kHz mono')

bestiary = json.load(open(os.path.join(ROOT, 'public', 'data', 'content', 'bestiary-extra.json'), encoding='utf-8'))
FAM_TIMBRE = {
    'beast': 'feral animal growl with wet snarl and throaty rasp',
    'humanoid': 'harsh humanoid monster cry with guttural grit',
    'construct': 'grinding stone-and-metal groan with hollow resonance',
    'undead': 'dry hollow undead moan with rattling breath',
    'vermin': 'clicking chittering insectoid skitter with thin hiss',
    'elemental': 'elemental surge burst with crackling energy and airy roar',
    'astral': 'uncanny astral wail with reverse-echo shimmer',
}
for sp in bestiary:
    name, fam, beh = sp['name'], sp['family'], re.sub(r'\s+', ' ', sp['behavior']).strip().rstrip('.')
    slug = slugify(sp['id'])
    timbre = FAM_TIMBRE.get(fam, 'monster growl')
    short_beh = beh[:160]
    add('monsters', f'{name} — aggro', f'public/audio/mon_aggro_{slug}.m4a',
        f'Видов чудовищен глас (aggro) за {name} ({fam}): {short_beh}. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.',
        f'short aggro monster voice for a "{name}" ({fam} creature), {timbre}, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail')
    add('monsters', f'{name} — hit', f'public/audio/mon_hit_{slug}.m4a',
        f'Видов чудовищен глас (hit/болка) за {name} ({fam}): {short_beh}. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.',
        f'short pained hit grunt for a "{name}" ({fam} creature), {timbre}, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX')
    add('monsters', f'{name} — death', f'public/audio/death_{slug}.m4a',
        f'Видов чудовищен глас (death) за {name} ({fam}): {short_beh}. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.',
        f'death cry for a "{name}" ({fam} creature), {timbre}, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX')

SWINGS = [
    ('swing_axe_2', 'леко/бързо замах с брадва', 'fast light axe swing whoosh with a short metallic air-slice'),
    ('swing_blunt_1', 'тежък замах с тъпо оръжие', 'heavy blunt weapon swing whoosh, broad low air sweep with a faint wooden creak'),
    ('swing_blunt_2', 'втори вариант тежък тъп замах', 'second heavier blunt swing whoosh, slower wind-up and weighty push of air'),
    ('swing_mace_1', 'замах с боздуган', 'mace swing whoosh with a whistling head and subtle chain-rattle edge'),
    ('swing_hammer_1', 'замах с чук', 'warhammer swing whoosh, thick dense air cut with a low end thump'),
]
for sid, bg, p in SWINGS:
    add('swings', sid, f'public/audio/{sid}.m4a',
        f'Липсващ вариант замах за оръжие ({bg}). В `WEAPON_SWINGS` (`src/audiologic.ts`) axe/blunt/mace/hammer споделят `swing_axe_1`. Формат: .m4a/.ogg, 0.25–0.6 s, mono, 44.1/48 kHz. Свързване: добави id в `WEAPON_SWINGS`/`CORE_SFX_SET` при нужда + `npm run manifest`.',
        f'{p}, {0.4 if "fast" in p else 0.5}s, mono, 48kHz, crisp dark fantasy melee game SFX, no music')

HITS = [
    ('hit_mace_1', 'удар с боздуган', 'heavy mace crush impact, dull metal crunch with a short bone crack'),
    ('hit_mace_2', 'втори удар с боздуган', 'mace glancing blow, ringing steel dent with softer thud'),
    ('hit_hammer_1', 'удар с чук', 'warhammer hammering impact, deep metallic clang and wood-splinter bite'),
    ('hit_hammer_2', 'втори удар с чук', 'hammer crushing hit, compressed low boom with a ringing rivet'),
    ('hit_bow_1', 'попадание на стрела', 'arrow piercing flesh and leather, short woody thwack with a sharp hiss'),
    ('hit_bow_2', 'второ попадание на стрела', 'arrow striking a shield/plate, crisp metallic ping with splintering wood'),
    ('hit_dagger_2', 'втори удар с кама', 'quick dagger stab, wet short puncture and leather tear'),
    ('hit_dagger_3', 'трети удар с кама', 'dagger glancing slash, sharp airy rip with thin metallic scrape'),
]
for sid, bg, p in HITS:
    add('hits', sid, f'public/audio/{sid}.m4a',
        f'Липсващ вариант удар ({bg}). В `WEAPON_HITS` (`src/audiologic.ts`) mace/hammer ползват `hit_blunt_*`, bow/arrow — `hit_pierce_*`, dagger — `hit_pierce`. Формат: .m4a/.ogg, 0.15–0.5 s, mono. Свързване: id в `WEAPON_HITS`/`CORE_SFX_SET` при нужда + `npm run manifest`.',
        f'{p}, 0.35s, mono, 48kHz, punchy dark fantasy combat game SFX, tight transient, no reverb')

# ---------- 4. VFX ----------
VFX = [
    ('Shield Bash', 'earth', 'a round shield slamming forward, golden impact ring and dust burst'),
    ('Cleave Arc', 'earth', 'a wide crescent steel slash arc with ember sparks and dust'),
    ('Hamstring Cut', 'earth', 'a low curved blade slash sweeping at leg height with a red-gold trail'),
    ('Sunder Plate', 'earth', 'a breastplate cracking apart with flying rivets and orange fracture lines'),
    ('Grit Through Pain', 'water', 'a blue-green restorative pulse with droplets rising and a clenched resolve glyph'),
    ('Whirlwind Maul', 'earth', 'a spinning cyclone of dust around a heavy maul head with debris'),
    ('Executioner\'s Blow', 'earth', 'a heavy overhead axe drop with a dark impact cross and dust shockwave'),
    ('Bodkin Shot', 'earth', 'a bodkin arrow piercing forward with a sharp white-gold puncture line'),
    ('Volley of Reeds', 'earth', 'a fan of reed arrows streaking down with green-gold trails'),
    ('Heartseeker', 'earth', 'a glowing arrow homing into a crimson heart pulse with spark burst'),
    ('Cinder Lance', 'fire', 'a long spear of embers thrusting forward with trailing sparks'),
    ('Brine Frost', 'water', 'a wave of salt-crusted ice crystals bursting from the ground'),
    ('Peat-Gas Blast', 'fire', 'a green-orange gas pocket igniting into a rolling fireball'),
    ('Siphon Ley', 'astral', 'a swirling ley-line thread pulled into a glowing violet star core'),
    ('Vitrify', 'fire', 'flame turning into radiant glass shards bursting outward'),
    ('Marrow Dart', 'astral', 'a bone needle dart streaking forward with violet-green necrotic trail'),
    ('Grave Chill', 'water', 'a frosty mist rising from a grave mound with blue snowflakes'),
    ('Healing Rain', 'water', 'soft luminous raindrops falling through a pale blue healing ring'),
    ('Chain Frost', 'water', 'icy frost bolts arcing between targets in a chain with crystal shards'),
    ('Lightning', 'air', 'a jagged white-yellow lightning bolt striking down with crackling forks'),
    ('Haste', 'air', 'a wind-winged hourglass aura with accelerating blue-white speed lines'),
    ('Gale', 'air', 'a swirling green-white wind vortex pushing dust and leaves outward'),
    ('Wind Ward', 'air', 'a transparent circular barrier of rotating wind rings deflecting sparks'),
    ('Rock Throw', 'earth', 'a hurled boulder with dust trail smashing into the ground'),
    ('Stone Curse', 'earth', 'a target turning to cracking grey stone with dark earth runes'),
    ('Stone Skin', 'earth', 'granite plates assembling around the caster with dust puffs and amber rune glow'),
    ('Poison Cloud', 'earth', 'a billowing green-violet toxic cloud with bubbling blisters'),
    ('Quake', 'earth', 'ground fissures splitting open with amber cracks, dust and rolling stones'),
    ('Blessing', 'astral', 'a warm golden sunburst descending with soft rising motes'),
    ('Weaken', 'astral', 'a target slumping under a cracking violet downward aura with dimming light'),
    ('Resurrect', 'astral', 'a radiant golden pillar rising from a fallen ally with rising ash motes'),
    ('Corpse Burst', 'astral', 'a corpse exploding in violet-green necrotic wisps and bone fragments'),
    ('Meditation', 'astral', 'a calm glowing lotus-like rune circle with floating blue motes'),
    ('Inferno', 'fire', 'a roaring circular wall of fire with rising black smoke and embers'),
    ('Blizzard', 'water', 'a howling snowstorm vortex with ice shards and pale blue frost streaks'),
    ('Thunderstorm', 'air', 'a dark storm cloud dropping multiple violet-yellow lightning bolts'),
]
for name, school, desc in VFX:
    slug = slugify(name)
    add('vfx', name, f'public/vfx/spells/{slug}.png (8-кадров sheet 8×64×64 в 512×512)',
        f'Няма bespoke VFX за умение {name} (школа {school}); в момента ползва общ school projectile/impact. P2. Спец: 8-кадров хоризонтален/вертикален sprite sheet 512×512 (64×64 клетка), прозрачен фон, additive-safe, ярък core + тъмен rim. Свързване: нов запис в `public/vfx/spells.json` + atlas `spells.png` (144 кадъра) и mapping в `src/fx/spell-vfx.ts` / `src/render/spell-vfx-layer.ts`.',
        f'2D game spell VFX sprite sheet, 8 frames in a row, each cell 64x64 on a 512x512 transparent PNG, {desc}, bright glowing core with dark rim, additive-safe, crisp silhouettes, dark fantasy, no text')

# ---------- 5. Paperdoll ----------
UNIQUE_DOLL = [
    ("Voss's Marrow-Needle", 'a long bone-thin needle rapier carved from yellowed marrow with a needle point and wrapped sinew grip'),
    ('Horn of the Broken Ford', 'a curved war-horn made from a river-beast tusk bound in rusted iron and ford-reed cord'),
    ('Ashbrook Breaker', 'a brutal two-handed siege maul of charred ash timber and cracked gate-iron, ash-grey stone head'),
]
for name, desc in UNIQUE_DOLL:
    slug = dash(name)
    add('dollunique', name, f'public/townart/doll-anchored/{{m,f}}/{slug}--arm.png + --front.png + {slug}.png',
        f'Уникатно оръжие без собствен doll слой в `src/doll-layers.json` (липсва ключ). Canvas 597×800 RGBA PNG, прозрачен фон (генерирай на #FF00FF), мащаб melee ~35–50% от височината на тялото, grip в дланта; по един set за 8-те тела (`warrior/mage/archer/necromancer` × m/f) + mapping в `src/doll-layers.json` (arm z=15/41, front z=60, gloves z=65), anchor по `docs/PAPERDOLL-ANCHOR-CONTRACT.md`.',
        f'2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, {desc}, full weapon drawn upright with the grip anchored at the lower-middle of the canvas, left arm layer + front layer separated, hand-painted, dark outline, isolated on solid magenta #FF00FF background, no character body, no text')

BASE_DOLL = [
    ('weapon--base-sword', 'Base sword', 'a plain but well-made single-handed army sword with a crossguard and wrapped leather grip'),
    ('weapon--base-axe', 'Base axe', 'a plain woodcutter-style battle axe with a bearded iron head and birch haft'),
    ('weapon--base-mace', 'Base mace', 'a simple flanged iron mace on an oak shaft with a leather-wrapped grip'),
    ('weapon--base-dagger', 'Base dagger', 'a short workmanlike stiletto dagger with a guardless grip and narrow blade'),
    ('weapon--base-spear', 'Base spear', 'a straight ash-wood infantry spear with a leaf-shaped iron head and leather wrap'),
    ('weapon--base-staff', 'Base staff', 'a plain gnarled ash-wood wizard staff with a wrapped grip and iron-shod foot'),
]
for slug, name, desc in BASE_DOLL:
    add('dollbase', name, f'public/townart/doll-anchored/{{m,f}}/{slug}--arm.png + --front.png + {slug}.png',
        f'Базов тип оръжие с generic модел (по ARTL-AUDIT §3; покрити са само лъковете/арбалетите по Q29b). Един базов модел на тип (не на предмет), за 8-те тела. Canvas 597×800 RGBA, grip в дланта, прозрачен/магента фон, mapping в `src/doll-layers.json` (z arm 15/41, front 60).',
        f'2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, {desc}, weapon drawn upright with the grip anchored in the hand position, separate arm and front layers, hand-painted, dark outline, isolated on solid magenta #FF00FF background, no body, no text')

MELEE = [
    ('weapon', 'Rusty Sword', 'a pitted rust-eaten arming sword with a notched blade and fraying leather grip'),
    ('weapon', 'Iron Sword', 'a reliable plain iron broadsword with a simple crossguard and iron pommel'),
    ('weapon', 'Steel Sword', 'a well-balanced polished steel longsword with a fuller and steel wheel pommel'),
    ('weapon', 'Knight Sword', 'a noble knightly sword with an ornate brass crossguard and blue leather grip'),
    ('weapon', 'Thorn Blade', 'a jagged blade shaped from a black briar-thorn with bark-like guard and pale green sap sheen'),
    ('weapon', 'Two-Handed Claymore', 'a tall two-handed claymore with a downward-angled quatrefoil guard and long wrapped grip'),
    ('weapon', 'Bastard Greatsword', 'a hand-and-a-half bastard sword with a strapped forward grip and heavy steel pommel'),
    ('weapon', 'Flamberge', 'a wavy-bladed flamberge greatsword with rippling flame-shaped edges and wide guard'),
    ('weapon', 'Executioner Blade', 'a wide cleaver-like executioner\'s sword with a blunt-tipped heavy blade and worn binding'),
    ('weapon', 'Dreadnought Zweihander', 'a massive zweihander with oversized parrying hooks and blackened riveted steel'),
    ('weapon', "Ember-Weaver's Focus", 'a slender ritual sword-wand with ember-orange glowing runes along the blade and charcoal grip'),
    ('weapon', "Boreal Frost-Weaver's Wand", 'a pale frost-crystal wand shaped like a long icicle blade with silver frost filigree'),
    ('weapon', "Astral Sovereign's Spire", 'a tall violet-black spire staff with golden astral star rings and amethyst tip'),
    ('weapon', 'Zephyr-Bough of the Tempest', 'a curved storm-bough wand of pale wind-bleached wood with tiny brass lightning vanes'),
    ('weapon', 'Colossus of the Fallen Dynasty', 'a colossal ancient stone-and-bronze great sword etched with fallen-dynasty sigils'),
    ('weapon', 'Glacial Shard of the First Frost', 'a long blade of ancient blue glacial ice held in a silver frost-wrought hilt'),
    ('weapon', 'Caduceus of the Dawn-Bearer', 'a tall golden staff-wand with twin serpents and a small radiant dawn-disc finial'),
    ('weapon', "Blood-Drinker's Crescent", 'a crescent-hooked ritual blade of dark blood-steel with a red-wrapped grip'),
    ('weapon', 'Pyre-Branch of the Ash-Witch', 'a blackened branch-wand with glowing ash-orange embers at its forked tip'),
    ('weapon', 'Scepter of the Howling Void', 'a dark violet scepter with a hollow void-ring finial and howling silver runes'),
    ('weapon-axe', 'Woodcutter Handaxe', 'a compact woodcutter handaxe with a dented iron head and birch haft'),
    ('weapon-axe', 'Bearded Battleaxe', 'a bearded battleaxe with a long hooked lower edge and leather-bound oak haft'),
    ('weapon-axe', 'Tempered War Axe', 'a war axe with a dark tempered steel head, reinforced cheek and iron langets'),
    ('weapon-axe', 'Crescent Broadaxe', 'a wide crescent-bladed broadaxe with a polished gleaming edge and long haft'),
    ('weapon-axe', 'Berserker Decapitator', 'a huge double-bit berserker axe with jagged edges and red cloth wrappings'),
    ('weapon-axe', "Redmarsh Reaver's Cleaver", 'a rusted bog-iron cleaver-axe with rope-bound haft and red marsh cloth scraps'),
    ('weapon-axe', 'Cleaver of the Bog Troll', 'a crude huge cleaver hacked from green-black bog iron with a troll-tooth charm'),
    ('weapon-mace', 'Spiked Cudgel', 'a short heavy spiked cudgel of ironwood with a crude studded iron head'),
    ('weapon-mace', 'Flanged Mace', 'a steel flanged mace with four raised flanges and a grip-wrapped shaft'),
    ('weapon-mace', 'Heavy Morningstar', 'a heavy morningstar with a spiked iron ball and long two-hand oak haft'),
    ('weapon-mace', 'Steel Warhammer', 'a warhammer with a squared steel head, a rear spike and metal langets'),
    ('weapon-mace', 'Obsidian Greatmaul', 'a two-handed greatmaul with a huge jagged volcanic obsidian head'),
    ('weapon-mace', 'Crown-Forged Greatmaul', 'a royal greatmaul with a gold-inlaid crown-engraved head and crimson-wrapped haft'),
    ('weapon-mace', 'Hammer of the Earth-Breaker', 'a colossal stone-headed warhammer bound with bronze bands and earth runes'),
    ('weapon-mace', 'Obsidian Doom-Maul', 'a black obsidian doom-maul with a skull-shaped block and smoldering cracks'),
    ('weapon-dagger', 'Adamantium Needle', 'a thin adamantium needle dagger with a silvery sheen and wire-wrapped grip'),
    ('weapon-dagger', 'Flint Stiletto', 'a stiletto with a knapped dark flint blade and rawhide-wrapped hilt'),
    ('weapon-dagger', 'Steel Rondel', 'a rondel dagger with a stiff triangular blade and disc-shaped steel guard and pommel'),
    ('weapon-dagger', 'Duelist Poignard', 'a swept-guard parrying poignard with a long slender blade and wire grip'),
    ('weapon-dagger', 'Main-Gauche', 'a left-hand parrying dagger with an S-curved quillons guard and broad tapering blade'),
    ('weapon-dagger', 'Shadow Dirk', 'a slim blackened shadow dirk with a wrapped hilt and a dull violet sheen'),
    ('weapon-dagger', "Whispering Dirk of the Fen-Strider", 'a rusted fen-green dirk trailing a faint mist, reed-wrapped hilt and pale ghostlight gem'),
]
for slot, name, desc in MELEE:
    slug = dash(name)
    add('dollmelee', f'{name} ({slot})', f'public/townart/doll-anchored/{{m,f}}/{slug}--arm.png + --front.png + {slug}.png',
        f'P0 Q151: melee оръжие с legacy `doll-new` hanging спрайт (дръжката не е в ръката). Нужен anchored Dual-Z арт за 8-те тела (`public/townart/doll-anchored/{{m,f}}/`), пълна canvas 597×800 RGBA, grip в дланта (hand rect), мащаб melee ~35–50% от височината, separate `--arm` (z=15/41) + `--front` (z=60) + combined `<slug>.png`, cutout/eraser ако е нужно; mapping в `src/doll-layers.json`; guard в `tests/q151-seamless-paperdoll.test.ts`.',
        f'2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, {desc}, weapon drawn upright with the grip anchored at the hand position (lower-middle of canvas), separate over-arm layer and front layer, hand-painted, thick dark outline, warm key light, isolated on solid magenta #FF00FF background, no body, no text')

P2 = json.load(open(os.path.join(ROOT, '.planning', 'q151', 'audit-items.json'), encoding='utf-8'))
for entry in P2.get('legacy-helm-pct', []):
    slot, name = entry.split('|', 1)
    add('dollp2', f'{name} ({slot})', f'public/townart/doll-anchored/{{m,f}}/{dash(name)}--helm.png',
        f'P2 козметично (не блокира): {name} е legacy pct-box helm слой (200 occ за 25 helm item-а; визуално OK). Опционален anchored helm слой 597×800 RGBA, content 30–210 px, top ≥ 0, център +30% от head width; mapping в `src/doll-layers.json`.',
        f'2D dark fantasy paperdoll helm layer for a 597x800 RGBA canvas, a distinctive {name.lower()} shaped to fit a humanoid head at the top-center of the canvas, side view facing right, hand-painted, thick dark outline, isolated on solid magenta #FF00FF background, no head, no body, no text')
for entry in P2.get('legacy-shield-art', []):
    slot, name = entry.split('|', 1)
    add('dollp2', f'{name} ({slot})', f'public/townart/doll-anchored/{{m,f}}/{dash(name)}--offhand.png',
        f'P2 козметично (не блокира): {name} е legacy pct-box offhand (focus/orb/mirror; 48 occ за 6 item-а). Опционален anchored offhand слой 597×800 RGBA, grip в дланта, z=41; mapping в `src/doll-layers.json`.',
        f'2D dark fantasy paperdoll offhand mage focus layer for a 597x800 RGBA canvas, an ornate {name.lower()} held upright at the left-hand position, glowing centerpiece, hand-painted, thick dark outline, isolated on solid magenta #FF00FF background, no hand, no body, no text')

# ---------- write markdown ----------
SEC_TITLES = {
    'potions': ('1.1 Отвари / еликсири (non-gear, P1) — 8', 'Всички в `public/data/items.json` (`kind: potion`); сега показват общия `sh-material.png`.'),
    'tomes': ('1.2 Томове (non-gear, P2) — 10', 'Кожена корица, метални ъгли, school-ен символ/цвят; сега `sh-material.png`.'),
    'scrolls': ('1.3 Свитъци (non-gear, P1/P2) — 40', 'Навит пергамент с восъчен печат и school цвят; сега `sh-material.png`.'),
    'rings': ('1.4 Пръстени (rings без dedicated арт, P2) — 16', 'Нямат doll слой и собствена икона; споделят `tvitem-boreal-frost-weavers-band`.'),
    'amulets': ('1.5 Амулети (amulets без dedicated арт, P2) — 16', 'Нямат doll слой и собствена икона; споделят `tvitem-astral-sovereigns-eye` / `tvitem-heart-of-cinders`.'),
    'uniques': ('1.6 Unique оръжия без dedicated PNG (P2) — 8', 'От Q98 фикстура `uniqueMissing`; сега ползват базова икона.'),
    'setparts': ('1.7 Set/unique части извън базовите 118 (P2) — 29', 'По CB7 решение gear икони НЕ се генерират отделно — иконата се реже от одобрен doll модел. Промптите по-долу са САМО опционални, ако решиш standalone икона; част от тях (пръстени/амулети/кама) вече са в §1.4–§1.6.'),
    'music': ('2. Музика — 12 липсващи бос теми', 'Формат: .m4a AAC (или .ogg/.mp3), loop-safe (без fade към тишина в края), 128–192 kbps, 60–150 s; мрачно фентъзи, оркестрално-синтезирано, без вокали. Свързване: `MUSIC_BOSS`/`getBossMusic` в `src/audio-catalog.ts`, `npm run manifest`, audio тестове.'),
    'roars': ('3.1 Бос роари — 12', 'Формат: .m4a/.ogg, 1.5–3 s, mono, 44.1/48 kHz. Свързване: `SFX_BOSS_ROARS` + `ALL_ON_DEMAND_SFX_IDS` в `src/audio-catalog.ts`; файл `public/audio/boss_roar_<id>.m4a`.'),
    'monsters': ('3.2 Видови чудовищни гласове — 60 вида × 3 варианта (aggro/hit/death) = 180', 'Всички 60 вида от `public/data/content/bestiary-extra.json`; сега 52 вида ползват семейния fallback (`mon_aggro_<family>`, `mon_hit_<family>`, `death_<family>` за beast/undead/skeleton/caster/construct/insect). Приоритет: босове-чудовища, mimics, drakes, eater/colossus, после по-чести. Формат: .m4a/.ogg, 0.25–2 s, mono, 44.1/48 kHz. Свързване: `getMonster*Sfx` в `src/audio-catalog.ts`.'),
    'swings': ('3.3 Различни замахи за оръжия — 5', 'В `WEAPON_SWINGS` (`src/audiologic.ts`) axe/blunt/mace/hammer споделят `swing_axe_1`. Формат: .m4a/.ogg, 0.25–0.6 s, mono. Свързване: `WEAPON_SWINGS`/`CORE_SFX_SET` при нужда + `npm run manifest`.'),
    'hits': ('3.4 Удари mace/hammer/bow/dagger — 8', 'В `WEAPON_HITS`: mace/hammer → `hit_blunt_*`, bow/arrow → `hit_pierce_*`, dagger → `hit_pierce`. Формат: .m4a/.ogg, 0.15–0.5 s, mono. Свързване: `WEAPON_HITS`/`CORE_SFX_SET` + `npm run manifest`.'),
    'vfx': ('4. Ефекти / VFX — 36 умения без bespoke VFX (P2)', 'Има 18 bespoke spell ефекта (144 кадъра, `public/vfx/spells.json` + `spells.png`) и 16 static VFX. Уменията тук ползват общ school projectile/impact. Спец: 8-кадров sheet 512×512 (64×64 клетка), прозрачен фон, additive-safe, ярък core + тъмен rim. Свързване: `public/vfx/spells.{json,png}` + mapping в `src/fx/spell-vfx.ts` / `src/render/spell-vfx-layer.ts`.'),
    'dollunique': ('5.1 Unique оръжия без собствен paperdoll слой (P0/P1) — 3', 'Canvas 597×800 RGBA PNG, прозрачен фон (генерирай на #FF00FF), мащаб melee ~35–50% от височината, grip в дланта; 8 тела × (`--arm.png`, `--front.png`, combined `<slug>.png`); mapping в `src/doll-layers.json` (z: arm 15/41, front 60, gloves 65); anchor по `docs/PAPERDOLL-ANCHOR-CONTRACT.md`.'),
    'dollbase': ('5.2 Базови оръжия с generic модели — 6 типа', 'Q29b покри лъковете/арбалетите (33 ключа × 8 тела). За меч/брадва/маса/кама/копие/пръчка: по 1 базов модел на тип (не на предмет), за 8-те тела в `public/townart/doll-anchored/{m,f}/`, mapping в `src/doll-layers.json`.'),
    'dollmelee': ('5.3 P0 — 42 melee оръжия без anchored Dual-Z слоеве (336 item×тяло)', 'В момента legacy `doll-new` hanging спрайтове. За всяко оръжие: 8 тела × (`<slug>--arm.png`, `<slug>--front.png`, combined `<slug>.png`, cutout/eraser при нужда) в `public/townart/doll-anchored/{m,f}/`; blend с anchor ръка (handL/handR), grip ≥ 50 px в hand rect, мащаб 140–660 px; mapping в `src/doll-layers.json`; guard в `tests/q151-seamless-paperdoll.test.ts`.'),
    'dollp2': ('5.4 P2 — козметични / опционални (не блокират) — 25 helm + 6 offhand', 'Legacy pct-box слоеве (визуално OK). Опционални anchored слоеве 597×800 RGBA; боots подметка/класов hue tint са отделни решения, не арт.'),
}
ORDER = ['potions', 'tomes', 'scrolls', 'rings', 'amulets', 'uniques', 'setparts', 'music', 'roars', 'monsters', 'swings', 'hits', 'vfx', 'dollunique', 'dollbase', 'dollmelee', 'dollp2']
by_sec = {k: [u for u in units if u['section'] == k] for k in ORDER}
counts = {k: len(by_sec[k]) for k in ORDER}
total = sum(counts.values())
prompt_total = sum(1 for u in units if u['prompt'])

L: list[str] = []
L.append('# GENERATE-MYSELF — всичко не-Kokoro за ръчно генериране (с индивидуален промпт за всяка единица)')
L.append('')
L.append('Дата: **18.12.2026** (Sofia). Kokoro говорните клипове (1655 липсващи реплики) се генерират локално с `tools/generate-missing-voices.py` и **НЕ са в този файл** — виж §8 на [`docs/MISSING-TO-GENERATE.md`](MISSING-TO-GENERATE.md) и [`docs/KOKORO-VOICE-AUDIT.md`](KOKORO-VOICE-AUDIT.md).')
L.append('')
L.append(f'**Общо единици в този файл: {total} · индивидуални промпта: {prompt_total}.** Всяка единица има: име, дестинация (файл/папка), кратко обяснение (какво е, защо/къде се ползва, формат) и **отделен готов за копиране промпт** точно за нея.')
L.append('')
L.append('| # | Категория | Единици | Промпти |')
L.append('|---|---|---:|---:|')
for k in ORDER:
    if not counts[k]:
        continue
    L.append(f'| {SEC_TITLES[k][0].split(" ")[0]} | {SEC_TITLES[k][0].split(" ", 1)[1]} | {counts[k]} | {sum(1 for u in by_sec[k] if u["prompt"])} |')
L.append(f'| | **ОБЩО** | **{total}** | **{prompt_total}** |')
L.append('')
L.append('Правила за всички арт икони: **128×128 PNG (RGBA)**, прозрачен фон; ако генерираш на плътен фон — чисто магента `#FF00FF` (или `#00FF00` ако предметът е магента/лилав/розов), без градиент, без сянка на пода, без рамка; flood-fill от 4-те ъгъла + despill на ръба; тъмен контур, топъл/студен key light, четим силует на 32–48 px, без текст върху иконата. Стил: D2-стил dark fantasy. Нов public файл → запис в `assets.json` (`license: "own"`) и `npm run manifest`. В markdown/промпти не се ползват забранени имена на игри.')
L.append('')
L.append('Свързване на item икони (общо): `public/itemicons/<slug>.png` + slug в `src/own-item-icons.json`; slug-ът НЕ трябва да е в `src/data/bad-itemicons.json`; за базови/non-gear предмети — alias в `src/data/item-icon-aliases.json` (напр. `"Healing Draught": "healing-draught"`); после `npm run wiki:data` и тестовете `tests/q98-item-icons-wiring.test.ts`, `tests/q150-item-icons-shop-doll.test.ts`, `tests/generated-item-icons.test.ts`, `tests/cb7-icon-doll-wiring.test.ts`.')
L.append('')
L.append('---')
L.append('')
n = 0
cur = None
for k in ORDER:
    if not counts[k]:
        continue
    title, intro = SEC_TITLES[k]
    if k != cur:
        L.append(f'## {title}')
        L.append('')
        L.append(intro)
        L.append('')
        cur = k
    for u in by_sec[k]:
        n += 1
        L.append(f'### {n}. {u["name"]} — `{u["dest"]}`')
        L.append('')
        L.append(u['explain'])
        L.append('')
        if u['prompt']:
            L.append('**Prompt:**')
            L.append('```text')
            L.append(u['prompt'])
            L.append('```')
            L.append('')
    L.append('---')
    L.append('')

L.append('## 6. Какво НЕ е в този файл (и защо)')
L.append('')
L.append('- **Kokoro говорни клипове (1655)** — генерирани локално с `tools/generate-missing-voices.py` от `tools/kokoro-missing-voices.json`; не се генерират ръчно.')
L.append('- **57 нови item икони от PDF-а** — в процес по отделна задача (не са част от този списък).')
L.append('- **60 gear missing-model предмета** (30 оръжия + 11 helm + 8 щит/offhand + 7 брони + 4 ботуши; пълният списък е в §1.2 на `MISSING-TO-GENERATE.md`) — по CB7 решение НЕ се генерира отделна икона; чакат одобрен/нов doll модел (повечето от оръжията са в §5.3 горе).')
L.append('- **32 одобрени, но невключени икони** (27 ръкавици от премахнатия gloves слот + 5 chronicle икони) — готови PNG-та; чакат решение за слот/предмети, не са за генериране.')
L.append('- **Портрети, loading slides, skill/spell икони, map/town/atlas арт, UI skin** — 0 липси (одит 18.12).')
L.append('- **Съществуващи невключени SFX** (`sfx_chest_open`, `sfx_door_heavy`, `sfx_trap_trigger`, `step_snow_*`, `ui_menu_open` и др.) — готови файлове; чакат wiring, не се генерират наново.')
L.append('- **21 дублирани spell impact файла** — работят; евентуален polish, не задължително.')
L.append('- **Нови варианти на стъпки (0–10)** — по избор само ако искаш 4+ варианта на терен; съществуващите 10 невключени стъпки чакат wiring в `TERRAIN_STEPS` (`src/audiologic.ts`).')
L.append('')

with open(OUT, 'w', encoding='utf-8', newline='\n') as f:
    f.write('\n'.join(L))
print(f'Wrote {OUT}: units={total} prompts={prompt_total}')
for k in ORDER:
    print(f'  {k}: {counts[k]} (prompts {sum(1 for u in by_sec[k] if u["prompt"])})')
