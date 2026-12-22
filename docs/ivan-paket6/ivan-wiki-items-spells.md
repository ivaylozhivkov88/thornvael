# Thornvael — Wiki таблици: предмети и заклинания
- Дата: 2026-12-22
- HEAD: 9d1896a
- Източници: `public/data/spells.json` (50 runtime заклинания), `public/data/items.json` (176 предмета), `src/wiki/data/spells.json` (86 wiki записа) от лекото копие.
- Честно проверено: таблиците са генерирани програмно от данните, числата са както са в runtime файловете. Cooldown е в ticks; 25 ticks = 1 секунда според баланс одита, затова е даден и в секунди.
- Честно непроверено: живият tooltip в играта не е сниман за тази задача; несъответствията по-долу са между wiki tooltip текста и runtime числата. Нищо не е публикувано, това е чернова за wiki.
## Tooltip несъответствия
| Заклинание | Runtime данни | Wiki tooltip | Разлика |
|---|---|---|---|
| Healing | лекува 20–28, cost 10, cd 30 | „restoring 30-45 HP. Cost: 10 mana, CD: 30" | tooltip обещава 30–45, данните дават 20–28 |
| Healing Rain | лекува 12–18, radius 3, cost 18, cd 50 | „restoring 14-22 HP. Cost: 18 mana, CD: 50" | tooltip обещава 14–22, данните дават 12–18 |

Проверка: при останалите 48 runtime заклинания диапазонът min–max и цената в wiki summary съвпадат с runtime данните. Wiki файлът има 86 записа: 50-те runtime заклинания плюс 36 записа, които не са runtime заклинания (Archer/Necromancer имена като Pinning Bodkin, Raise Indentured, Cold Ledger, Gale Pin, Rite of Ash). Те не бива да се представят във wiki като castable заклинания, докато не влязат в runtime; част от имената съвпадат със skill node-ове, от които 26/38 active не са castable.

Други wiki рискове от предишни одити: `spells-new.json`, `gear-prices.json`, `new-prices.json`, `vendor-stock.json` не се зареждат от runtime и не бива да са източник за wiki числа. В `items.json` няма rarity/set/flavor поле; tier 5 не значи автоматично unique за wiki страницата, макар цената и магазинът да го третират така.

## Заклинания (50)
| # | Име | Клас | Школа | Цел | Mana | CD ticks | CD s | Reach | Ефект |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Fire Bolt | Mage | fire | foe | 8 | 30 | 1.20 | 7 | щета 16–24 |
| 2 | Fireball | Mage | fire | ground | 14 | 40 | 1.60 | 8 | щета 18–28; radius 2 |
| 3 | Flame Burst | Mage | fire | multi | 12 | 35 | 1.40 | 7 | щета 12–18; radius 3.5; цели 3 |
| 4 | Ignite | Mage | fire | foe | 8 | 30 | 1.20 | 6 | burn 6s; val 2 |
| 5 | Frost Bolt | Mage | water | foe | 8 | 30 | 1.20 | 7 | щета 12–18; slow 8s |
| 6 | Ice Storm | Mage | water | ground | 16 | 45 | 1.80 | 8 | щета 10–16; radius 2.5; slow 6s |
| 7 | Chain Frost | Mage | water | multi | 14 | 40 | 1.60 | 7 | щета 9–14; radius 3.5; цели 4; slow 4s |
| 8 | Healing | Common | water | ally | 10 | 30 | 1.20 | 7 | лекува 20–28 |
| 9 | Healing Rain | Common | water | ground | 18 | 50 | 2.00 | 8 | лекува 12–18; radius 3 |
| 10 | Lightning | Mage | air | foe | 12 | 35 | 1.40 | 8 | щета 24–34 |
| 11 | Chain Lightning | Mage | air | multi | 16 | 40 | 1.60 | 7 | щета 14–22; radius 3.5; цели 4 |
| 12 | Haste | Archer | air | ally | 12 | 30 | 1.20 | 7 | haste 25s |
| 13 | Gale | Archer | air | ground | 12 | 40 | 1.60 | 8 | щета 8–12; radius 3; slow 5s |
| 14 | Wind Ward | Archer | air | self | 8 | 30 | 1.20 | 0 | shield 45s; val 35 |
| 15 | Rock Throw | Warrior | earth | foe | 9 | 32 | 1.28 | 7 | щета 18–26 |
| 16 | Stone Curse | Warrior | earth | foe | 16 | 40 | 1.60 | 6 | stone 5s |
| 17 | Stone Skin | Warrior | earth | ally | 10 | 30 | 1.20 | 7 | shield 45s; val 50 |
| 18 | Poison Cloud | Archer | earth | ground | 12 | 40 | 1.60 | 8 | radius 2.5; poison 12s; val 1 |
| 19 | Quake | Warrior | earth | ground | 22 | 60 | 2.40 | 7 | щета 20–30; radius 3.5 |
| 20 | Blessing | Warrior | astral | ally | 10 | 30 | 1.20 | 7 | bless 60s |
| 21 | Weaken | Necromancer | astral | foe | 8 | 30 | 1.20 | 7 | weaken 30s |
| 22 | Resurrect | Necromancer | astral | corpse | 30 | 75 | 3.00 | 6 |  |
| 23 | Corpse Burst | Necromancer | astral | corpse | 14 | 50 | 2.00 | 7 | щета 18–26; radius 2.5 |
| 24 | Meditation | Mage | astral | self | 0 | 250 | 10.00 | 0 | val 12 |
| 25 | Meteor | Mage | fire | ground | 26 | 70 | 2.80 | 8 | щета 32–48; radius 3; burn 8s; val 4 |
| 26 | Inferno | Mage | fire | multi | 20 | 45 | 1.80 | 7 | щета 22–34; radius 4; цели 5 |
| 27 | Blizzard | Mage | water | ground | 24 | 65 | 2.60 | 8 | щета 20–30; radius 3.5; slow 10s |
| 28 | Thunderstorm | Mage | air | multi | 22 | 50 | 2.00 | 8 | щета 26–38; radius 4; цели 4 |
| 29 | Iron Skin | Warrior | earth | self | 18 | 60 | 2.40 | 0 | shield 60s; val 100 |
| 30 | Acid Rain | Necromancer | earth | ground | 20 | 55 | 2.20 | 8 | щета 14–20; radius 3.5; poison 16s; val 2 |
| 31 | Mana Burn | Necromancer | astral | foe | 15 | 40 | 1.60 | 7 | щета 25–40 |
| 32 | Time Warp | Mage | astral | self | 25 | 80 | 3.20 | 0 | haste 40s |
| 33 | Shield Bash | Warrior | earth | foe | 10 | 25 | 1.00 | 1 | щета 14–20 |
| 34 | Cleave Arc | Warrior | earth | multi | 14 | 30 | 1.20 | 2 | щета 18–26; radius 2; цели 3 |
| 35 | Hamstring Cut | Warrior | earth | foe | 9 | 28 | 1.12 | 1 | щета 12–18; slow 5s |
| 36 | Sunder Plate | Warrior | earth | foe | 15 | 35 | 1.40 | 1 | щета 20–28 |
| 37 | Grit Through Pain | Warrior | water | self | 14 | 50 | 2.00 | 0 | лекува 28–36 |
| 38 | Whirlwind Maul | Warrior | earth | self | 22 | 55 | 2.20 | 0 | щета 15–22; radius 2; цели 2 |
| 39 | Executioner's Blow | Warrior | earth | foe | 24 | 60 | 2.40 | 1 | щета 34–46; val 50 |
| 40 | Bodkin Shot | Archer | earth | foe | 10 | 25 | 1.00 | 9 | щета 18–25 |
| 41 | Volley of Reeds | Archer | earth | ground | 16 | 38 | 1.52 | 9 | щета 14–20; radius 2 |
| 42 | Heartseeker | Archer | earth | foe | 24 | 58 | 2.32 | 10 | щета 36–48 |
| 43 | Cinder Lance | Mage | fire | foe | 14 | 30 | 1.20 | 8 | щета 20–28; burn 5s; val 6 |
| 44 | Brine Frost | Mage | water | ground | 15 | 34 | 1.36 | 7 | щета 16–22; radius 2; slow 4s |
| 45 | Static Arc | Mage | air | foe | 12 | 28 | 1.12 | 6 | щета 18–26 |
| 46 | Peat-Gas Blast | Mage | fire | ground | 19 | 42 | 1.68 | 7 | щета 22–30; radius 2 |
| 47 | Siphon Ley | Mage | astral | foe | 6 | 32 | 1.28 | 7 | щета 14–20 |
| 48 | Vitrify | Mage | fire | foe | 28 | 62 | 2.48 | 8 | щета 38–50 |
| 49 | Marrow Dart | Necromancer | astral | foe | 10 | 24 | 0.96 | 8 | щета 15–22 |
| 50 | Grave Chill | Necromancer | water | self | 14 | 35 | 1.40 | 0 | щета 14–20; radius 3; slow 5s |

Бележка: Archer наследява Warrior заклинанията, Necromancer наследява Mage заклинанията; класът в таблицата е стойността от данните, не пълният списък кой може да каства.

## Предмети: обобщение
Общо 176 предмета: gear 118, learn 50, potion 8. По tier: tier 1: 21, tier 2: 36, tier 3: 46, tier 4: 43, tier 5: 30.

| Слот | Брой |
|---|---|
| — | 58 |
| weapon | 41 |
| ring | 15 |
| armor | 14 |
| amulet | 14 |
| shield | 12 |
| helm | 12 |
| boots | 10 |

## Предмети (176)
| # | Име | Вид | Слот | Клас | Tier | Тегло | Изискване | Числа |
|---|---|---|---|---|---|---|---|---|
| 0 | Rusty Sword | gear | weapon | warrior | 1 | 4 | body 4 | min=2, max=3 |
| 1 | Iron Sword | gear | weapon | warrior | 2 | 6 | body 8 | min=4, max=6, acc=1 |
| 2 | Steel Sword | gear | weapon | warrior | 3 | 7 | body 11 | min=7, max=9, acc=2 |
| 3 | Knight Sword | gear | weapon | warrior | 4 | 8 | body 14 | min=10, max=13, acc=3 |
| 4 | Thorn Blade | gear | weapon | warrior | 5 | 9 | body 17 | min=14, max=18, acc=4 |
| 5 | Oak Staff | gear | weapon | mage | 1 | 3 | mind 5 | min=0, max=1, mana=4, pow=6 |
| 6 | Ash Staff | gear | weapon | mage | 2 | 3 | mind 8 | min=1, max=2, mana=8, pow=12 |
| 7 | Rune Staff | gear | weapon | mage | 3 | 4 | mind 11 | min=1, max=2, mana=14, pow=20 |
| 8 | Star Staff | gear | weapon | mage | 4 | 4 | mind 14 | min=2, max=3, mana=22, pow=30 |
| 9 | Thorn Staff | gear | weapon | mage | 5 | 5 | mind 17 | min=2, max=4, mana=32, pow=42 |
| 10 | Wooden Buckler | gear | shield | warrior | 1 | 3 | body 4 | cover=['head', 'torso', 'arms'], def=1 |
| 11 | Iron Shield | gear | shield | warrior | 2 | 7 | body 8 | cover=['head', 'torso', 'arms'], def=2, abs=1 |
| 12 | Tower Shield | gear | shield | warrior | 3 | 12 | body 12 | cover=['head', 'torso', 'arms'], def=3, abs=2 |
| 13 | Knight Shield | gear | shield | warrior | 4 | 13 | body 15 | cover=['head', 'torso', 'arms'], def=4, abs=3 |
| 14 | Leather Cap | gear | helm | both | 1 | 1 | body 3 | cover=['head'], def=1, abs=1 |
| 15 | Iron Helm | gear | helm | warrior | 2 | 4 | body 7 | cover=['head'], def=2, abs=3 |
| 16 | Steel Helm | gear | helm | warrior | 4 | 5 | body 12 | cover=['head'], def=3, abs=5 |
| 17 | Scholar Hat | gear | helm | mage | 2 | 1 | mind 6 | cover=['head'], mana=6 |
| 18 | Wizard Hat | gear | helm | mage | 4 | 2 | mind 12 | cover=['head'], abs=1, mana=16, pow=6 |
| 19 | Padded Jerkin | gear | armor | both | 1 | 5 | body 4 | cover=['torso'], abs=2 |
| 20 | Chain Mail | gear | armor | warrior | 2 | 14 | body 9 | cover=['torso', 'arms'], def=1, abs=3 |
| 21 | Plate Armor | gear | armor | warrior | 4 | 24 | body 14 | cover=['torso', 'arms'], def=2, abs=6 |
| 22 | Cloth Robe | gear | armor | mage | 1 | 2 | mind 4 | cover=['torso'], mana=6 |
| 23 | Mage Robe | gear | armor | mage | 3 | 3 | mind 9 | cover=['torso', 'arms'], abs=1, res=[10, 10, 10, 10, 10], mana=14 |
| 24 | Star Robe | gear | armor | mage | 5 | 4 | mind 15 | cover=['torso', 'arms'], def=1, abs=2, res=[18, 18, 18, 18, 18], mana=26, pow=8 |
| 25 | Sandals | gear | boots | both | 1 | 1 | agility 3 | cover=['legs'] |
| 26 | Leather Boots | gear | boots | both | 2 | 2 | agility 6 | cover=['legs'], def=1, abs=1 |
| 27 | Iron Boots | gear | boots | warrior | 3 | 5 | body 10 | cover=['legs'], def=1, abs=3 |
| 28 | Swift Boots | gear | boots | both | 4 | 2 | agility 12 | cover=['legs'], def=1, abs=1, attr=[0, 2, 0, 0] |
| 29 | Ring of Might | gear | ring | both | 2 | 0 | spirit 6 | attr=[1, 0, 0, 0] |
| 30 | Ring of Grace | gear | ring | both | 2 | 0 | spirit 6 | attr=[0, 1, 0, 0] |
| 31 | Ring of Insight | gear | ring | both | 2 | 0 | spirit 6 | attr=[0, 0, 1, 0] |
| 32 | Ring of Calm | gear | ring | both | 2 | 0 | spirit 6 | attr=[0, 0, 0, 1] |
| 33 | Great Ring of Might | gear | ring | both | 4 | 0 | spirit 11 | attr=[2, 0, 0, 0] |
| 34 | Great Ring of Grace | gear | ring | both | 4 | 0 | spirit 11 | attr=[0, 2, 0, 0] |
| 35 | Great Ring of Insight | gear | ring | both | 4 | 0 | spirit 11 | attr=[0, 0, 2, 0] |
| 36 | Great Ring of Calm | gear | ring | both | 4 | 0 | spirit 11 | attr=[0, 0, 0, 2] |
| 37 | Ember Charm | gear | amulet | both | 2 | 1 | spirit 5 | res=[25, 0, 0, 0, 0] |
| 38 | Frost Charm | gear | amulet | both | 2 | 1 | spirit 5 | res=[0, 25, 0, 0, 0] |
| 39 | Storm Charm | gear | amulet | both | 2 | 1 | spirit 5 | res=[0, 0, 25, 0, 0] |
| 40 | Stone Charm | gear | amulet | both | 2 | 1 | spirit 5 | res=[0, 0, 0, 25, 0] |
| 41 | Life Charm | gear | amulet | both | 3 | 1 | body 8 | hp=30 |
| 42 | Mind Charm | gear | amulet | both | 3 | 1 | mind 8 | mana=25 |
| 43 | Ward Charm | gear | amulet | both | 4 | 1 | spirit 10 | res=[12, 12, 12, 12, 12] |
| 44 | Healing Draught | potion | — | — | 1 | 1 |  | heal=65 |
| 45 | Greater Healing Draught | potion | — | — | 3 | 1 |  | heal=180 |
| 46 | Mana Draught | potion | — | — | 1 | 1 |  | restore=50 |
| 47 | Greater Mana Draught | potion | — | — | 3 | 1 |  | restore=140 |
| 48 | Elixir of Body | potion | — | — | 4 | 1 |  | grow=body |
| 49 | Elixir of Agility | potion | — | — | 4 | 1 |  | grow=agility |
| 50 | Elixir of Mind | potion | — | — | 4 | 1 |  | grow=mind |
| 51 | Elixir of Spirit | potion | — | — | 4 | 1 |  | grow=spirit |
| 52 | Scroll of Fire Bolt | learn | — | — | 3 | 1 | mind 4 | spell=Fire Bolt |
| 53 | Scroll of Fireball | learn | — | — | 4 | 1 | mind 6 | spell=Fireball |
| 54 | Scroll of Flame Burst | learn | — | — | 3 | 1 | mind 5 | spell=Flame Burst |
| 55 | Scroll of Ignite | learn | — | — | 3 | 1 | mind 4 | spell=Ignite |
| 56 | Scroll of Frost Bolt | learn | — | — | 3 | 1 | mind 4 | spell=Frost Bolt |
| 57 | Tome of Ice Storm | learn | — | — | 4 | 2 | mind 9 | spell=Ice Storm |
| 58 | Scroll of Chain Frost | learn | — | — | 4 | 1 | mind 6 | spell=Chain Frost |
| 59 | Scroll of Healing | learn | — | — | 3 | 1 | mind 5 | spell=Healing |
| 60 | Tome of Healing Rain | learn | — | — | 4 | 2 | mind 9 | spell=Healing Rain |
| 61 | Scroll of Lightning | learn | — | — | 3 | 1 | mind 5 | spell=Lightning |
| 62 | Tome of Chain Lightning | learn | — | — | 4 | 2 | mind 9 | spell=Chain Lightning |
| 63 | Scroll of Haste | learn | — | — | 3 | 1 | mind 5 | spell=Haste |
| 64 | Scroll of Gale | learn | — | — | 3 | 1 | mind 5 | spell=Gale |
| 65 | Scroll of Wind Ward | learn | — | — | 3 | 1 | mind 4 | spell=Wind Ward |
| 66 | Scroll of Rock Throw | learn | — | — | 3 | 1 | mind 4 | spell=Rock Throw |
| 67 | Tome of Stone Curse | learn | — | — | 4 | 2 | mind 9 | spell=Stone Curse |
| 68 | Scroll of Stone Skin | learn | — | — | 3 | 1 | mind 5 | spell=Stone Skin |
| 69 | Scroll of Poison Cloud | learn | — | — | 3 | 1 | mind 5 | spell=Poison Cloud |
| 70 | Tome of Quake | learn | — | — | 5 | 2 | mind 11 | spell=Quake |
| 71 | Scroll of Blessing | learn | — | — | 3 | 1 | mind 5 | spell=Blessing |
| 72 | Scroll of Weaken | learn | — | — | 3 | 1 | mind 4 | spell=Weaken |
| 73 | Tome of Resurrect | learn | — | — | 5 | 2 | mind 13 | spell=Resurrect |
| 74 | Scroll of Corpse Burst | learn | — | — | 4 | 1 | mind 6 | spell=Corpse Burst |
| 75 | Scroll of Meditation | learn | — | — | 2 | 1 | mind 3 | spell=Meditation |
| 76 | Mithril Gale Buckler | gear | shield | warrior | 3 | 4 | body 10 | cover=['arms'], def=2, abs=1, res=[0, 0, 12, 0, 0], attr=[0, 1, 0, 0] |
| 77 | Adamantium Needle | gear | weapon | warrior | 4 | 2 | agility 13 | min=6, max=9, acc=5, attr=[0, 1, 0, 0] |
| 78 | Dragon Leather Mantle | gear | armor | both | 4 | 7 | agility 13 | cover=['torso', 'arms'], def=1, abs=3, res=[18, 0, 0, 0, 0], attr=[0, 1, 0, 0] |
| 79 | Tome of Meteor | learn | — | — | 5 | 2 | mind 14 | spell=Meteor |
| 80 | Scroll of Inferno | learn | — | — | 4 | 1 | mind 8 | spell=Inferno |
| 81 | Tome of Blizzard | learn | — | — | 5 | 2 | mind 13 | spell=Blizzard |
| 82 | Tome of Thunderstorm | learn | — | — | 5 | 2 | mind 12 | spell=Thunderstorm |
| 83 | Scroll of Iron Skin | learn | — | — | 4 | 1 | mind 9 | spell=Iron Skin |
| 84 | Scroll of Acid Rain | learn | — | — | 4 | 1 | mind 8 | spell=Acid Rain |
| 85 | Scroll of Mana Burn | learn | — | — | 4 | 1 | mind 9 | spell=Mana Burn |
| 86 | Tome of Time Warp | learn | — | — | 5 | 2 | mind 15 | spell=Time Warp |
| 87 | Woodcutter Handaxe | gear | weapon | warrior | 1 | 4 | body 4 | min=1, max=4, acc=0 |
| 88 | Bearded Battleaxe | gear | weapon | warrior | 2 | 6 | body 8 | min=3, max=7, acc=0 |
| 89 | Tempered War Axe | gear | weapon | warrior | 3 | 8 | body 11 | min=5, max=11, acc=1 |
| 90 | Crescent Broadaxe | gear | weapon | warrior | 4 | 10 | body 14 | min=8, max=16, acc=1 |
| 91 | Berserker Decapitator | gear | weapon | warrior | 5 | 11 | body 17 | min=11, max=22, acc=2 |
| 92 | Spiked Cudgel | gear | weapon | warrior | 1 | 5 | body 4 | min=3, max=3, acc=0 |
| 93 | Flanged Mace | gear | weapon | warrior | 2 | 7 | body 8 | min=5, max=6, acc=0 |
| 94 | Heavy Morningstar | gear | weapon | warrior | 3 | 9 | body 11 | min=8, max=9, acc=1 |
| 95 | Steel Warhammer | gear | weapon | warrior | 4 | 12 | body 14 | min=12, max=13, acc=1 |
| 96 | Obsidian Greatmaul | gear | weapon | warrior | 5 | 14 | body 17 | min=16, max=18, acc=2 |
| 97 | Flint Stiletto | gear | weapon | both | 1 | 1 | agility 4 | min=1, max=2, acc=3 |
| 98 | Steel Rondel | gear | weapon | both | 2 | 2 | agility 7 | min=3, max=4, acc=4 |
| 99 | Duelist Poignard | gear | weapon | both | 3 | 2 | agility 10 | min=5, max=7, acc=5 |
| 100 | Main-Gauche | gear | weapon | both | 4 | 2 | agility 13 | min=7, max=10, acc=4, def=1 |
| 101 | Shadow Dirk | gear | weapon | both | 5 | 2 | agility 16 | min=11, max=14, acc=6, attr=[0, 2, 0, 0] |
| 102 | Two-Handed Claymore | gear | weapon | warrior | 1 | 8 | body 5 | min=3, max=5, acc=0 |
| 103 | Bastard Greatsword | gear | weapon | warrior | 2 | 10 | body 9 | min=6, max=8, acc=0 |
| 104 | Flamberge | gear | weapon | warrior | 3 | 12 | body 12 | min=9, max=12, acc=1 |
| 105 | Executioner Blade | gear | weapon | warrior | 4 | 14 | body 15 | min=13, max=17, acc=2 |
| 106 | Dreadnought Zweihander | gear | weapon | warrior | 5 | 16 | body 18 | min=18, max=24, acc=2 |
| 107 | Willow Wand | gear | weapon | mage | 1 | 1 | mind 4 | min=0, max=1, mana=8, pow=4 |
| 108 | Yew Wand | gear | weapon | mage | 2 | 1 | mind 7 | min=0, max=1, mana=16, pow=8 |
| 109 | Amber Focus Wand | gear | weapon | mage | 3 | 1 | mind 10 | min=1, max=1, mana=24, pow=14, res=[4, 4, 4, 4, 4] |
| 110 | Crystal Siphon Wand | gear | weapon | mage | 4 | 2 | mind 13 | min=1, max=2, mana=36, pow=22, res=[8, 8, 8, 8, 8] |
| 111 | Astral Archon Wand | gear | weapon | mage | 5 | 2 | mind 16 | min=1, max=2, mana=50, pow=32, attr=[0, 0, 2, 0] |
| 112 | Ash Shortbow | gear | weapon | both | 1 | 2 | agility 4 | min=1, max=3, acc=2 |
| 113 | Recurve Bow | gear | weapon | both | 2 | 3 | agility 7 | min=3, max=6, acc=3 |
| 114 | Composite War Bow | gear | weapon | both | 3 | 4 | agility 10 | min=6, max=9, acc=4 |
| 115 | Heavy Arbalest | gear | weapon | both | 4 | 7 | agility 13 | min=9, max=14, acc=3 |
| 116 | Windpiercer Greatbow | gear | weapon | both | 5 | 5 | agility 16 | min=12, max=17, acc=5, attr=[0, 2, 0, 0] |
| 117 | Steel Kite Shield | gear | shield | warrior | 3 | 9 | body 11 | cover=['head', 'torso', 'arms'], def=3, abs=1, acc=1 |
| 118 | Aegis of the Citadel | gear | shield | warrior | 5 | 15 | body 17 | cover=['head', 'torso', 'arms'], def=5, abs=4, hp=30, res=[8, 8, 8, 8, 8] |
| 119 | Novice Glass Focus | gear | shield | mage | 1 | 1 | mind 4 | mana=8, pow=4 |
| 120 | Chiseled Quartz Focus | gear | shield | mage | 2 | 1 | mind 7 | mana=16, pow=8, res=[5, 5, 5, 5, 5] |
| 121 | Astral Sphere | gear | shield | mage | 3 | 2 | mind 10 | mana=25, pow=12, res=[10, 10, 10, 10, 10] |
| 122 | Radiant Spell-Mirror | gear | shield | mage | 4 | 2 | mind 13 | cover=['arms'], def=1, abs=1, mana=36, pow=18, res=[15, 15, 15, 15, 15] |
| 123 | Eye of the Cosmos | gear | shield | mage | 5 | 2 | mind 16 | cover=['arms'], def=2, abs=1, mana=50, pow=24, attr=[0, 0, 1, 1], res=[20, 20, 20, 20, 20] |
| 124 | Steel Basinet | gear | helm | warrior | 3 | 4 | body 10 | cover=['head'], def=2, abs=4 |
| 125 | Dread Crest Helm | gear | helm | warrior | 5 | 6 | body 16 | cover=['head'], def=4, abs=6, hp=25 |
| 126 | Apprentice Circlet | gear | helm | mage | 1 | 1 | mind 4 | cover=['head'], mana=8, pow=3 |
| 127 | Sage Cowl | gear | helm | mage | 3 | 1 | mind 9 | cover=['head'], abs=1, mana=16, pow=8, res=[5, 5, 5, 5, 5] |
| 128 | Archmage Diadem | gear | helm | mage | 5 | 2 | mind 15 | cover=['head'], def=1, abs=2, mana=32, pow=16, attr=[0, 0, 1, 1] |
| 129 | Stalker Hood | gear | helm | both | 3 | 1 | agility 9 | cover=['head'], def=2, abs=2, acc=2 |
| 130 | Shadow Mask | gear | helm | both | 5 | 2 | agility 15 | cover=['head'], def=3, abs=3, acc=3, attr=[0, 2, 0, 0] |
| 131 | Interlocking Ring Mail | gear | armor | warrior | 3 | 18 | body 11 | cover=['torso', 'arms'], def=1, abs=4 |
| 132 | Gothic Full Plate | gear | armor | warrior | 5 | 28 | body 17 | cover=['torso', 'arms'], def=3, abs=8, hp=40 |
| 133 | Studded Leather Armor | gear | armor | both | 2 | 7 | agility 6 | cover=['torso', 'arms'], def=1, abs=2 |
| 134 | Hardened Brigandine | gear | armor | both | 3 | 10 | agility 10 | cover=['torso', 'arms'], def=2, abs=3 |
| 135 | Wyrmscale Cuirass | gear | armor | both | 5 | 11 | agility 15 | cover=['torso', 'arms'], def=3, abs=5, attr=[0, 1, 0, 0], res=[12, 12, 12, 12, 12] |
| 136 | Weaver Robe | gear | armor | mage | 2 | 2 | mind 7 | cover=['torso', 'arms'], mana=12, pow=4, res=[6, 6, 6, 6, 6] |
| 137 | Mystic Velvet Mantle | gear | armor | mage | 4 | 3 | mind 12 | cover=['torso', 'arms'], abs=1, mana=22, pow=6, res=[14, 14, 14, 14, 14] |
| 138 | Steel Greaves | gear | boots | warrior | 4 | 6 | body 13 | cover=['legs'], def=2, abs=4 |
| 139 | Juggernaut War Greaves | gear | boots | warrior | 5 | 8 | body 16 | cover=['legs'], def=2, abs=5, hp=25 |
| 140 | Tracker Treads | gear | boots | both | 3 | 2 | agility 9 | cover=['legs'], def=2, abs=1, acc=1 |
| 141 | Windrunner Striders | gear | boots | both | 5 | 2 | agility 15 | cover=['legs'], def=3, abs=2, acc=2, attr=[0, 2, 0, 0] |
| 142 | Scholar Slippers | gear | boots | mage | 2 | 1 | mind 6 | cover=['legs'], mana=8 |
| 143 | Astral Walkers | gear | boots | mage | 5 | 1 | mind 15 | cover=['legs'], def=1, abs=1, mana=24, pow=6, res=[10, 10, 10, 10, 10] |
| 144 | Copper Band | gear | ring | both | 1 | 0 | spirit 3 | hp=12 |
| 145 | Bone Ring | gear | ring | both | 1 | 0 | spirit 3 | mana=12 |
| 146 | Ring of Valor | gear | ring | both | 3 | 0 | spirit 8 | attr=[1, 1, 0, 0] |
| 147 | Ring of the Scribe | gear | ring | both | 3 | 0 | spirit 8 | attr=[0, 0, 1, 1] |
| 148 | Ring of the Champions | gear | ring | warrior | 5 | 0 | spirit 14 | attr=[2, 1, 0, 0], hp=35, acc=2 |
| 149 | Ring of the High Archon | gear | ring | mage | 5 | 0 | spirit 14 | attr=[0, 0, 2, 1], mana=40, pow=10 |
| 150 | Signet of Unbroken Vigor | gear | ring | both | 5 | 0 | spirit 14 | attr=[1, 1, 1, 1], hp=20, mana=20 |
| 151 | Clay Talisman | gear | amulet | both | 1 | 1 | spirit 3 | res=[6, 6, 6, 6, 6] |
| 152 | Bronze Locket | gear | amulet | both | 1 | 1 | spirit 3 | hp=15 |
| 153 | Astral Medallion | gear | amulet | both | 3 | 1 | spirit 8 | res=[0, 0, 0, 0, 25], mana=15, pow=5 |
| 154 | Bloodstone Pendant | gear | amulet | both | 3 | 1 | body 9 | hp=40, abs=1 |
| 155 | Prismatic Choker | gear | amulet | both | 4 | 1 | spirit 11 | res=[15, 15, 15, 15, 15], mana=15 |
| 156 | Heart of the Colossus | gear | amulet | warrior | 5 | 1 | body 16 | hp=60, abs=2, attr=[2, 0, 0, 0] |
| 157 | Medallion of the Celestial Spire | gear | amulet | mage | 5 | 1 | mind 16 | mana=50, pow=16, attr=[0, 0, 2, 0] |
| 158 | Scroll of Shield Bash | learn | — | — | 2 | 1 | body 6 | spell=Shield Bash |
| 159 | Scroll of Cleave Arc | learn | — | — | 2 | 1 | body 6 | spell=Cleave Arc |
| 160 | Scroll of Hamstring Cut | learn | — | — | 2 | 1 | body 6 | spell=Hamstring Cut |
| 161 | Scroll of Sunder Plate | learn | — | — | 3 | 1 | body 7 | spell=Sunder Plate |
| 162 | Scroll of Grit Through Pain | learn | — | — | 2 | 1 | body 6 | spell=Grit Through Pain |
| 163 | Scroll of Whirlwind Maul | learn | — | — | 4 | 1 | body 8 | spell=Whirlwind Maul |
| 164 | Scroll of Executioner's Blow | learn | — | — | 4 | 1 | body 8 | spell=Executioner's Blow |
| 165 | Scroll of Bodkin Shot | learn | — | — | 2 | 1 | agility 6 | spell=Bodkin Shot |
| 166 | Scroll of Volley of Reeds | learn | — | — | 3 | 1 | agility 7 | spell=Volley of Reeds |
| 167 | Scroll of Heartseeker | learn | — | — | 4 | 1 | agility 8 | spell=Heartseeker |
| 168 | Scroll of Cinder Lance | learn | — | — | 2 | 1 | mind 6 | spell=Cinder Lance |
| 169 | Scroll of Brine Frost | learn | — | — | 3 | 1 | mind 7 | spell=Brine Frost |
| 170 | Scroll of Static Arc | learn | — | — | 2 | 1 | mind 6 | spell=Static Arc |
| 171 | Scroll of Peat-Gas Blast | learn | — | — | 3 | 1 | mind 7 | spell=Peat-Gas Blast |
| 172 | Scroll of Siphon Ley | learn | — | — | 2 | 1 | mind 6 | spell=Siphon Ley |
| 173 | Scroll of Vitrify | learn | — | — | 4 | 1 | mind 8 | spell=Vitrify |
| 174 | Scroll of Marrow Dart | learn | — | — | 2 | 1 | spirit 6 | spell=Marrow Dart |
| 175 | Scroll of Grave Chill | learn | — | — | 2 | 1 | spirit 6 | spell=Grave Chill |

Индексът е позицията в масива на `items.json`; предметите нямат поле id. Unique/set предметите не са в тази таблица: те живеят в `UNIQUE_ARTIFACTS`, uniques JSON-ите и sets данните (278 записа във flavor файла от пакет 4) и за wiki искат отделна таблица с източник, за да не се смесват с базовите предмети.
