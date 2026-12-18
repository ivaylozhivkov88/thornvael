# MISSING-TO-GENERATE — всичко, което липсва за генериране (арт, икони, музика, звуци, ефекти)

Дата: **18.12.2026** (Sofia) · Задание: Q170 одит на свързаното в живата игра + единен списък на липсващото за Muse/потребителя.
Обхват: `public/itemicons/`, `public/townart/`, `src/doll-layers.json`, `public/audio/` (264 root + voices), `src/audio*.ts`, `public/vfx/`, `public/spellicons/`, `public/skillicons/`, `public/townnpcs/`, `public/art/slides/`, `docs/AUDIO-AUDIT.md`, `docs/Q150-ITEM-ICONS-AUDIT.md`, `docs/Q98-ITEM-ICONS-REPORT.md`, `docs/ART-AUDIT-2026-12-16.md`, `tests/q98-item-icons-wiring.fixture.json`.

> **Легенда — Kokoro (добавено 18.12.2026):** Kokoro е **текст-към-говор (TTS)** и може да генерира **само говорни клипове** (NPC реплики, бойни викове с думи, разказвач, tutorial, radio). **Kokoro: ДА** = само секция **8** (говорни клипове). **Kokoro: НЕ** = музика, бос роари, чудовищни гласове, SFX, арт, икони, спрайтове, VFX — те остават за генериране с други инструменти. Колоната `Kokoro?` в резюмето и маркерите по секции го показват изрично.

> **Ръчно генериране (всичко не-Kokoro):** музика, бос роари, чудовищни гласове, SFX, VFX, икони, спрайтове и paperdoll липси са събрани на едно място с **индивидуален промпт за всяка единица** в [`docs/GENERATE-MYSELF.md`](GENERATE-MYSELF.md) (462 единици / 462 промпта).

## Резюме с числа

| Категория | Липсва за генериране | Kokoro? | Бележка |
|---|---:|---|---|
| Item икони — non-gear (отвари/еликсири, томове, свитъци) | **58** | НЕ — арт/икона | 8 отвари/еликсира + 10 тома + 40 свитъка; всички показват общия `itemicons/sh-material.png` |
| Item икони — rings/amulets без dedicated арт (за генериране) | **32** | НЕ — арт/икона | 16 пръстена + 16 амулета; всички без собствен doll слой, споделят 3 файла (`tvitem-boreal-frost-weavers-band`, `tvitem-astral-sovereigns-eye`, `tvitem-heart-of-cinders`). С non-gear: **90** за генериране |
| Item икони — CB7 навързани от doll слоеве (готово, не липсва) | **0** | НЕ — готово | CB7 изряза **23** икони от doll слоеве (`tests/cb7-icon-doll-wiring.fixture.json`): 9 оръжия + 7 брони + 1 ботуши + 6 helm през alias слой; махнати от alias/BAD, добавени в own списъка |
| Item икони — gear missing-model (НЕ за генериране на икони) | **60** | НЕ — чака модел | 30 оръжия + 11 helm + 8 щит/offhand + 7 брони + 4 ботуши без точен doll слой и без собствена икона; иконата е споделена, моделът на куклата е generic — чака одобрение/нов модел (Q81/Q82 зона), не нова икона |
| Item икони — unique без dedicated PNG | **8** | НЕ — арт/икона | от Q98 фикстура `uniqueMissing` (отделен приоритет; Warden's Seal-Wand вече ползва CB7 иконата на базовия Astral Archon Wand) |
| Item икони — set/unique части извън базовите 118 | **29** | НЕ — арт/икона | от тях **17** сет части по Q150 §6 (+12 unique/сет частична употреба); всички са в missing-model или rings/amulets списъците по-горе |
| Item икони — одобрени, но невключени (сираци) | **32** | НЕ — арт/икона | 27 ръкавици/гривни от премахнатия gloves слот + 5 chronicle икони без item данни |
| Paperdoll — липсващи собствени модели | **3** | НЕ — арт/paperdoll | Voss's Marrow-Needle, Horn of the Broken Ford, Ashbrook Breaker (по ART-AUDIT; в `doll-layers.json` няма такива ключове) |
| Portrait арт | **0** | НЕ — арт/портрет | 73/73 портрета (24 merc + 49 NPC) + 47/47 mon + 8 героя съществуват; 171 wiki икони в `public/wiki/icons/` |
| Loading slides | **0** | НЕ — арт/слайдове | 12/12 модерни слайда в `public/art/slides/`, всички заредени |
| Skill/Spell икони | **0** | НЕ — арт/икона | skillicons атлас 48/48 кадъра (4 класа × 12), spellicons 18 кадъра в атласа |
| Музика — липсващи теми | **12** | НЕ — музика | 12 от 16 боса нямат собствена тема (ползват `music_battle_elite`); 44 музикални файла в repo, 42 в каталога (+2 готови невключени) |
| Звуци (SFX) — липсващи за генериране | **~52+** | НЕ — роари/чудовищни гласове/SFX | 12 бос роара (само 4 имат), ~40 видови/семейни чудовищни гласа, варианти за оръжия; 17 готови звука стоят невключени |
| VFX | **~32** | НЕ — VFX | 18 bespoke spell VFX + 16 static VFX срещу 50 умения; останалите ползват school projectile/impact |
| **Говорни клипове — липсващи (Kokoro)** | **0** | **ДА — TTS говор** | Всички 1655 са генерирани; B 1183 са свързани в runtime от CB8 (quest 259, boss phase/death/taunt 140, radio 444 — доказани живо; tutorial 34 индексирани без UI playback момент; reactions 106 + town barks 200 навързани като fallback bark, живо недостигнати заради greeting приоритет). Пълен списък: §8 и [`docs/KOKORO-VOICE-AUDIT.md`](KOKORO-VOICE-AUDIT.md). |

**Общо липсващи неща за генериране: ~127 арт/иконни единици за генериране (58 non-gear + 32 rings/amulets + 8 unique без dedicated PNG + 29 set/unique части; има припокривания между списъците) + 60 gear missing-model без икона за генериране (чакат модел) + 12 музикални теми + ~52+ звука + ~32 VFX.)**
**Kokoro (TTS) — говорни клипове: 0 липсващи (1655 генерирани; B свързан от CB8, виж §8.3); съществуващи: 3902 `.m4a` клипа (3294 root + 608 hero), всички валидирани AAC 24kHz mono от CB8 (ffprobe, 0 невалидни); runtime индексът реферира 2891 root клипа.**

---

## 1. Item икони без одобрен dedicated арт

> **Kokoro: НЕ** — арт/икони (Kokoro е TTS и не генерира изображения).

Правила за всички икони в тази секция:
- **Размер:** 128×128 PNG (RGBA), прозрачен фон; ако генерираш на плътен фон — чисто магента `#FF00FF` (или `#00FF00` ако предметът е магента/лилав/розов), без градиент, без сянка на пода, без рамка; flood-fill от 4-те ъгъла + despill на ръба.
- **Стил:** като одобрените `own-item-icons` (тъмен контур, топъл/студен key light, читаем силует на 32–48 px, без текст върху иконата).
- **Свързване:** `public/itemicons/<slug>.png` + slug в `src/own-item-icons.json`; slug-ът НЕ трябва да е в `src/data/bad-itemicons.json` (иначе `OWN_ICONS` го филтрира). За базови предмети с общ alias: махни реда от `src/data/item-icon-aliases.json` или го насочи към новия slug; за non-gear: `iconForItemDef` в `src/codex.ts` вече връща `NON_GEAR_ICON_FALLBACK`, т.е. при dedicated арт за non-gear трябва да се добави изключение/alias в `item-icon-aliases.json` (напр. `"Healing Draught": "healing-draught"`) — без да се пипа `bad-itemicons.json` освен ако slug-ът е там като стар placeholder (тогава новият файл се записва със същия slug и се маха от BAD списъка след одобрение).
- **Wiki:** `npm run wiki:data` след добавяне; `tools/build-wiki-data.mjs` чете същите таблици.
- **Приоритет:** P1 = неща, които играчът вижда постоянно (отвари/свитъци в инвентара и магазина, базови оръжия/брони); P2 = рядко виждани; P3 = уникати/сетове.

### 1.1 Non-gear — 58 предмета (P1, всички на `itemicons/sh-material.png`)

Всички тези имена са в `public/data/items.json` (kind `potion`/`learn`), без одобрен dedicated арт. Иконите им в момента са един и същ свитък `sh-material.png` — най-видимата липса в инвентар/магазин/кодекс.

**Отвари/еликсири — 8 (P1):**

| Име | Тип / тиър | Предложение за икона |
|---|---|---|
| Healing Draught | potion, t1 | червена стъклена фласка с корк |
| Greater Healing Draught | potion, t3 | по-голяма червена фласка със златен обков |
| Mana Draught | potion, t1 | синя стъклена фласка с корк |
| Greater Mana Draught | potion, t3 | по-голяма синя фласка със златен обков |
| Elixir of Body | potion, t4 | кехлибарен еликсир, мускулест/каменен мотив |
| Elixir of Agility | potion, t4 | зелено-жълт еликсир, перо/стъпка мотив |
| Elixir of Mind | potion, t4 | виолетов еликсир, око/звезда мотив |
| Elixir of Spirit | potion, t4 | бяло-златист еликсир, пламък/слънце мотив |

Примерни промптове:
1. `dark fantasy RPG item icon, round glass healing potion with red liquid and cork stopper, thick dark outline, warm rim light, isolated on solid magenta #FF00FF background, 128x128, no text`
2. `dark fantasy RPG item icon, ornate greater mana elixir, deep blue liquid in faceted glass vial with gold filigree, hand-painted, dark outline, solid magenta #FF00FF background, 128x128, no shadow`
3. `dark fantasy RPG item icon, set of four stat elixirs: amber body, green agility, violet mind, gold spirit, each a corked vial with matching gem motif, hand-painted, solid magenta #FF00FF background, 128x128`

**Томове — 10 (P2; по-голям том с кожена корица, метални ъгли, school-ен символ):**

| Том | Школа | Тиър | Символ/цвят |
|---|---|---|---|
| Tome of Ice Storm | water | 4 | лед/синьо |
| Tome of Healing Rain | water | 4 | капки/светло синьо |
| Tome of Chain Lightning | air | 4 | мълния/жълто-бяло |
| Tome of Stone Curse | earth | 4 | пукнат камък/сиво-кафяво |
| Tome of Quake | earth | 5 | разцепена земя/кехлибар |
| Tome of Resurrect | astral | 5 | слънце/злато |
| Tome of Meteor | fire | 5 | огнено кълбо/оранжево |
| Tome of Blizzard | water | 5 | снежинка/ледено синьо |
| Tome of Thunderstorm | air | 5 | буря/виолетово-жълто |
| Tome of Time Warp | astral | 5 | пясъчен часовник/злато |

Примерни промптове:
1. `dark fantasy RPG item icon, thick leather-bound spell tome with ice crystal emblem on cover, blue gem, metal corners, hand-painted, dark outline, solid magenta #FF00FF background, 128x128, no text`
2. `dark fantasy RPG item icon, ancient astral tome with golden sun emblem and hourglass, worn leather, hand-painted, dark outline, solid magenta #FF00FF background, 128x128`

**Свитъци — 40 (P1/P2; навит пергамент с восъчен печат и училищен цвят):**

| Школа | Брой | Свитъци (тиър) |
|---|---:|---|
| fire | 8 | Fire Bolt (3), Fireball (4), Flame Burst (3), Ignite (3), Inferno (4), Cinder Lance (2), Peat-Gas Blast (3), Vitrify (4) |
| water | 6 | Frost Bolt (3), Chain Frost (4), Healing (3), Grit Through Pain (2), Brine Frost (3), Grave Chill (2) |
| air | 5 | Lightning (3), Haste (3), Gale (3), Wind Ward (3), Static Arc (2) |
| earth | 14 | Rock Throw (3), Stone Skin (3), Poison Cloud (3), Iron Skin (4), Acid Rain (4), Shield Bash (2), Cleave Arc (2), Hamstring Cut (2), Sunder Plate (3), Whirlwind Maul (4), Executioner's Blow (4), Bodkin Shot (2), Volley of Reeds (3), Heartseeker (4) |
| astral | 7 | Blessing (3), Weaken (3), Corpse Burst (4), Meditation (2), Mana Burn (4), Siphon Ley (2), Marrow Dart (2) |

Примерни промптове:
1. `dark fantasy RPG item icon, rolled parchment spell scroll tied with cord, red wax seal with flame sigil, warm orange glow, hand-painted, dark outline, solid magenta #FF00FF background, 128x128, no text`
2. `dark fantasy RPG item icon, rolled parchment scroll with blue frost wax seal and ice rune, hand-painted, dark outline, solid magenta #FF00FF background, 128x128, no text`
3. `dark fantasy RPG item icon, charred leather-bound scroll with green poison seal and cracked stone sigil, hand-painted, dark outline, solid magenta #FF00FF background, 128x128, no text`

> Забележка: може да се направи по 1 базова рисунка на школа/тип и варианти, но за да изчезне `sh-material.png` напълно е нужен поне по 1 собствен PNG на предмет (58 файла).

### 1.2 Gear икони след CB7 — навързани, за генериране, missing-model (18.12.2026)

> **CB7 решение (Ivaylo): нови gear икони НЕ се генерират.** Иконата и моделът на куклата трябва да са един и същ предмет. Gear без собствен модел чака одобрение за модел — за него НЕ се генерира отделна икона. За генериране остават само: non-gear (§1.1, 58) + rings/amulets без dedicated арт (32) = **90**.

Проверени числа (runtime `iconForItemDef` × точни ключове в `src/doll-layers.json`, 18.12 след CB7):
- 188 gear предмета: **72** със собствен slug икона (`own-item-icons.json`, вкл. 23-те CB7 изрязания) + **21** с alias към единствена dedicated рисунка = **93** със собствена/единствена рисунка.
- **95** без собствена рисунка: 32 rings/amulets (за генериране) + 60 missing-model + 3 с точен doll слой без собствен slug (Swift Boots и Windrunner Striders вече ползват `boots-ranger.png` — същото изкуство като слоя; Willow Wand има точен слой `wand-wood.png`, но изрязването без ръка уврежда дървото — оставен на споделената икона до одобрено решение).

**CB7 — навързани с изрязване от doll слой (23, готово):** иконата е копие/кроп от същия слой, който куклата рисува; източниците в `public/townart/` не са пипани (hash-ове в `tests/cb7-icon-doll-wiring.fixture.json`).
- Оръжия (9, skin-mask махане на ръката + alpha bbox кроп от `doll-anchored/m`): Oak Staff (`staff-book`), Ash Staff + Thorn Staff (`staff-dark`), Rune Staff (`staff-crystal`), Star Staff (`staff-lantern`), Yew Wand (`wand-rune`), Amber Focus Wand + Astral Archon Wand (`wand-crystal`), Crystal Siphon Wand (`wand-lantern`).
- Брони (7, alpha bbox кроп на cutout слоя): Padded Jerkin + Studded Leather Armor (`armor--leather-heavy--cutout`), Chain Mail + Interlocking Ring Mail (`armor--scrap-plate--cutout`), Plate Armor + Gothic Full Plate (`armor--test-plate--cutout`), Hardened Brigandine (`armor--barbarian-harness--cutout`).
- Ботуши (1): Juggernaut War Greaves (`boots-plate-gold`) — махнат alias към `tvitem-iron-wardens-greaves`.
- Helm (6, през съществуващия helm alias слой): Scholar Hat (`helm--witchhat-rope`), Apprentice Circlet + Archmage Diadem (`helm--circlet`), Sage Cowl + Stalker Hood (`helm--midge-veil-hood`), Shadow Mask (`helm--inquisition-sight-veil`).
- Всички 23 slug-а са махнати от `src/data/bad-itemicons.json` (330 остават) и добавени в `src/own-item-icons.json` (267 общо).

**За генериране — Rings (16) и Amulets (16):** нямат doll слой и собствена икона; споделят 3 файла.
- `tvitem-boreal-frost-weavers-band` (16): Ring of Might, Ring of Grace, Ring of Insight, Ring of Calm, Great Ring of Might, Great Ring of Grace, Great Ring of Insight, Great Ring of Calm, Copper Band, Bone Ring, Ring of Valor, Ring of the Scribe, Ring of the Champions, Ring of the High Archon, Signet of Unbroken Vigor, Boreal Frost-Weaver's Band
- `tvitem-astral-sovereigns-eye` (8): Ember Charm, Storm Charm, Stone Charm, Clay Talisman, Bronze Locket, Astral Medallion, Prismatic Choker, Astral Sovereign's Eye
- `tvitem-heart-of-cinders` (8): Frost Charm, Life Charm, Mind Charm, Ward Charm, Bloodstone Pendant, Heart of the Colossus, Medallion of the Celestial Spire, Heart of Cinders

Примерни промптове (rings/amulets):
1. `dark fantasy RPG item icon, heavy iron signet ring with ember gem, hand-painted, thick dark outline, isolated on solid magenta #FF00FF background, 128x128, no text`
2. `dark fantasy RPG item icon, astral amulet with glowing teal eye gem on worn chain, hand-painted, thick dark outline, isolated on solid magenta #FF00FF background, 128x128, no text`

**Missing-model — НЕ се генерира икона (60):** предметът няма точен собствен слой за никое тяло (`resolved` е generic вид), а иконата му е споделена. Първо трябва одобрен/нов модел; иконата после се реже от него като CB7. Групиране по generic слоя, който куклата ползва в момента (`lookFor` warrior-m):
- `weapon` (10): Rusty Sword, Iron Sword, Steel Sword, Knight Sword, Thorn Blade, Two-Handed Claymore, Bastard Greatsword, Flamberge, Executioner Blade, Dreadnought Zweihander
- `weapon-axe` (6): Woodcutter Handaxe, Bearded Battleaxe, Tempered War Axe, Crescent Broadaxe, Berserker Decapitator, Redmarsh Reaver's Cleaver
- `weapon-dagger` (7): Adamantium Needle, Flint Stiletto, Steel Rondel, Duelist Poignard, Main-Gauche, Shadow Dirk, Whispering Dirk of the Fen-Strider
- `weapon-mace` (4): Spiked Cudgel, Heavy Morningstar, Steel Warhammer, Crown-Forged Greatmaul
- `weapon-wand` (3): Ember-Weaver's Focus, Boreal Frost-Weaver's Wand, Astral Sovereign's Spire
- `helm` (11): Iron Helm, Steel Helm, Steel Basinet, Dread Crest Helm, Iron Warden's Visor, Shadow-Stalker's Cowl, Alder Vanguard's Sallet, Redmarsh Reaver's Visage, Boreal Frost-Weaver's Circlet, Crown-Forged Great-Helm, Astral Sovereign's Diadem
- щит/offhand (8): Knight Shield (`shield-heater`), Aegis of the Citadel (`shield-round`), Iron Warden's Tower (`shield-tower`), Novice Glass Focus + Chiseled Quartz Focus + Eye of the Cosmos (`offhand-mage-focus`), Astral Sphere (`offhand-mage-orb`), Radiant Spell-Mirror (`offhand-mage-mirror`)
- `armor` generic (7): Iron Warden's Hauberk, Robe of the Blazing Core, Alder Vanguard's Brigandine, Redmarsh Reaver's Hauberk, Boreal Frost-Weaver's Robe, Crown-Forged Full Plate, Astral Sovereign's Robes
- `boots` generic (4): Iron Warden's Greaves, Boots of the Mist-Strider, Alder Vanguard's Striders, Crown-Forged Greaves

> Q98 фикстурата (`tests/q98-item-icons-wiring.fixture.json` → `gearMissing`) е обновена с CB7: 197 → **174** имена без собствен `<slug>.png` (118 базови от `items.json` + set/unique части). Това е по-широкият списък „без собствен файл“; за генериране от него остават само non-gear и rings/amulets по-горе, останалото е missing-model или вече навързано през alias/батч рисунка.

### 1.3 Unique без dedicated PNG — 8 (P2)

| Unique | Базова икона в момента (Q150 §2) |
|---|---|
| Tollkeeper's Receipt | cleaver (base handaxe) |
| Tax-Collector's Recurve | `ash-shortbow.png` |
| Ash-Draft Greatbow | `windpiercer-greatbow.png` |
| Redrock Misericorde | `canva-dirk.png` |
| Gale-Rigging Composite | `composite-war-bow.png` |
| Whispering Dirk of the Fen-Strider | `canva-dirk.png` |
| Warden's Seal-Wand | `astral-archon-wand.png` (CB7 изрязана от doll слоя на базовия Astral Archon Wand) |
| Ruptured Spire Lens | `orb.png` (през Chiseled Quartz Focus) |

Пример: `dark fantasy RPG item icon, ornate unique greatbow of ash wood with brass draft-hooks and ember-red string, hand-painted, dark outline, solid magenta #FF00FF background, 128x128, no text`

### 1.4 Set/unique части извън базовите 118 — 29 (от тях 17 сет части по Q150 §6) (P2)

Всички са на споделен `tvitem-*`/огледало файл:
- Iron Warden's Visor, Tower, Hauberk, Greaves
- Ember-Weaver's Focus, Robe of the Blazing Core, Heart of Cinders
- Shadow-Stalker's Cowl, Boots of the Mist-Strider
- Alder Vanguard's Sallet, Brigandine, Striders
- Redmarsh Reaver's Cleaver, Visage, Hauberk
- Boreal Frost-Weaver's Wand, Circlet, Robe, Band
- Crown-Forged Greatmaul, Great-Helm, Full Plate, Greaves
- Astral Sovereign's Spire, Diadem, Robes, Eye
- Mirror of the Astral Veil, Whispering Dirk of the Fen-Strider

Пълният списък на липсващите сет части по Q98 е 44 имена в `fixture.setMissing` (17 JSON set pieces + 27 sim-set pieces); след Q150 §7 част от тях вече са с одобрени батч икони. За генератор: дай приоритет на 17-те сет части, които са в `ITEMS` (горния списък).

### 1.5 Одобрени, но невключени dedicated PNG — 32 (не за генериране, за решение)

- **27** остатъци от премахнатия gloves слот: `archon-handwraps`, `ash-runner-grips`, `bowyers-horn-bracer`, `brawlers-ironknuckles`, `cinder-weavers-wraps`, `gauntlets-of-the-stone-colossus`, `glove-l`, `grips-of-the-zephyr-archer`, `insulated-assay-gloves`, `iron-gauntlets`, `leather-gloves`, `net-sinker-channeler-wraps`, `novice-wraps`, `peat-ash-silk-gloves`, `punt-pole-grips`, `reinforced-vambraces`, `seawall-grip-bracers`, `shadowstrike-grips`, `silk-gloves`, `spellslingers-silk-cuffs`, `steel-gauntlets`, `studded-bracers`, `tannin-stained-wraps`, `titan-war-gauntlets`, `vanes-whisper-grips`, `velvet-channelers`, `wreck-divers-bracers` — готови PNG-та, но няма gloves слот в runtime; за да се покажат, трябва решение за нов слот/предмети.
- **5** Act I chronicle икони без item данни: `copper-grounding-ring`, `customs-wardens-seal`, `flintbound-cuirass`, `sealed-courier-tube`, `watchmans-arming-sword`.
- 330-те стари процедурни placeholder-а в `src/data/bad-itemicons.json` НЕ се ползват и не трябва да се връщат (CB7 махна 23 slug-а от BAD и замени файловете им с реални 128×128 изрязания от doll слоеве).

---

## 2. Арт и спрайтове

> **Kokoro: НЕ** — арт, спрайтове, картинки (Kokoro е TTS).

### 2.1 Карта/град/зони

Одитът на 18.12 не намери липсващи map/town арт файлове: 4 atlases (`objects`, `wave3-objects`, `nature-props`, `props-wave2`, `props-story`), 16 boss telegraph PNG-а, 48 townfolk спрайта (`public/townnpcs/townnpcs.{png,json}` — 12 роли × 4 idle кадъра), 12 loading slides, 39 spell icons, 16 static VFX, 144 spell VFX кадъра — всичко е реферирано и се рисува. `npm run check:atlases` минава (exit 0).

### 2.2 Paperdoll — доказани липси

- **3 unique оръжия без собствен слой в `src/doll-layers.json`:** `Voss's Marrow-Needle`, `Horn of the Broken Ford`, `Ashbrook Breaker` (проверено: няма такива ключове; по ART-AUDIT §3 липсват и 5-те оръжия, но `Fossilized Lien Wand` и `Leviathan-Rib Focus` вече съществуват). За тях: PNG 597×800 RGBA, чист `#FF00FF` фон, мащаб и anchor по `docs/PAPERDOLL-ANCHOR-CONTRACT.md`; свързване в `doll-layers.json` (8 тела).
- **Базови оръжия с generic модели:** по ART-AUDIT §3 41 базови вида ползваха generic `weapon-bow/axe/mace/spear/dagger`. Q29b покри лъковете и арбалетите (33 ключа × 8 тела, `doll-anchored`). За останалите базови типове (меч, брадва, маса, кама, копие, пръчка) няма документиран нов собствен модел — ако още не е покрито, генерирай по 1 базов модел на тип (не на предмет).
- **Ръкавици:** gloves слотът е премахнат визуално; 27-те готови икони горе чакат решение — не генерирай нови.

### 2.3 Портрети и NPC

- 0 липси: 49 NPC + 24 merc портрета в `public/townart/portraits/` (вкл. `npc-marlow-reeve`, `npc-edda-miller`, `npc-dunstan-innkeeper`, които ART-AUDIT от 16.12 бележеше като липсващи), 47 mon портрета, 8 hero портрета.
- Единствените „нереферирани“ файлове в `public/townart/doll/` са 16 стари експериментални helm слоя (`helm--new-*`, `helm--sheet*`) — не са одобрени за runtime и не са част от този списък.

---

## 3. Музика

> **Kokoro: НЕ — музика.** Kokoro е текст-към-говор и не генерира музикални теми; те са за друг инструмент/човек.

### 3.1 Какво има и какво се ползва

44 `.m4a` файла в `public/audio/music_*.m4a`; каталог/директор в `src/audio-catalog.ts`, `src/audio-adaptive.ts`, `src/audio.ts`. Всички 42 каталог-трака съществуват на диск. Свързани по контекст:
- Меню: `music_main_theme` (66 s seamless loop, собственият „The Anvil's Last Chord“), `music_char_select`.
- Град: `music_town_thornwick`, `music_town_redmarsh`, `music_town_oakhaven`, `music_town_ironcamp`, generic `music_town` (през `MUSIC_HUBS`).
- Поле: 12 експлор теми (`music_explore_act{1..4}_*`, 3 на акт) + generic `music_explore` (през `getMusicForAct`/`setRegionMusicIndex`).
- Бой: `music_battle_act1..4`, `music_battle_elite`, generic `music_battle`.
- Бос: `music_boss_{morvessa,gorrathul,vesperion,ashkarath,ashkarath_phase2}`.
- Skirmish: `music_skirmish_{forest,marsh,desert,crypt,volcanic}`.
- Изход/финал: `music_victory`, `music_defeat`, `music_cutscene_crown`, `music_cutscene_omen`, `music_ending_crown`, `music_ending_ember`.
- **Готови, но невключени (не генерирай наново):** `music_main_menu` (стар синт menu bed, заместен от main theme), `music_stinger_low_hp` (ниско HP ползва процедурален heartbeat `playLowHpHeartbeat`).

### 3.2 Липсващи музикални теми за генериране

Формат: `.m4a` AAC (или `.ogg`/`.mp3` при нужда), loop-safe (без fade към тишина в края, ~2–4 s intro/outro или seamless loop), 128–192 kbps, 60–150 s; стил: мрачно фентъзи, оркестрално-синтезирано (като съществуващите `music_*`), без вокали.

| Контекст | Липсва | Защо |
|---|---:|---|
| Бос теми за 12 не-акт босове | **12** | `public/data/content/bosses.json` има 16 боса; само morvessa, gorrathul, vesperion, ashkarath (+phase2) имат тема. Останалите: `velen`, `grok-tar`, `mordred-the-ashen`, `krag-ironhide`, `lady-selene`, `matriarch-voss`, `elder-juggernaut`, `lord-captain-korvus`, `arch-mage-malrik`, `arch-warden-korrath`, `ember-overlord-vorak`, `baron-vane` → ползват `music_battle_elite`. |
| Експлор варианти (по избор) | 0–12 | 3 теми на акт за 46 мисии; може да добавиш 3-та/4-та тема за акт или под-биом. |

Примерни промптове:
1. `dark fantasy orchestral boss theme, 90-120s seamless loop, low brass ostinato, taiko and anvil hits, choir pad, aggressive string ostinato, minor key, 150 bpm, no vocals, mp3/ogg 192kbps`
2. `dark fantasy action RPG boss theme for a pale sorceress duel, eerie strings, glass harmonica motif, war drums, swell to 2/3, loopable, no vocals`
3. `dark fantasy exploration loop, 120s seamless, sparse lute and low strings, distant horns, mountain wind ambience, melancholic, no vocals`

Свързване: добави id в `MUSIC_BOSS`/`getBossMusic` (`src/audio-catalog.ts`) и файл `public/audio/<id>.m4a`; пусни `npm run manifest` (manifest чете git index) и тестовете за audio.

---

## 4. Звуци / SFX

> **Kokoro: НЕ — роари/чудовищни гласове/SFX.** Kokoro е TTS и не прави бос роари, чудовищни гласове или звукови ефекти; те са за друг инструмент/човек.

### 4.1 Какво има

264 root `.m4a` в `public/audio/` (82 `sfx_*`, 31 spell cast/impact, 18 amb, 22 стъпки, 10+ удара/замаха, 18 UI/town, 12+ чудовища/босове) + 3902 гласови клипа (3294 root + 608 hero, CB8 преброяване). Ядрени SFX (76), 32 spell cast, музика и гласове: **0 липсващи файла** (`docs/AUDIO-AUDIT.md`). Всички са preload-нати през `src/audio.ts`/`src/audio-catalog.ts`.

**Готови, но невключени в gameplay (не генерирай наново — за решаване/свързване):**
- `sfx_achievement` — вече свързан в `src/main.ts` (Q170).
- `sfx_game_save` — вече свързан в `src/saveui.ts` при ръчен save (Q170).
- Останалите невключени: `sfx_chest_open`, `sfx_door_heavy`, `sfx_trap_trigger`, `sfx_secret_reveal`, `sfx_waypoint_activate`, `sfx_cooldown_ready`, `sfx_low_health`, `sfx_mana_empty`, `sfx_quest_fail`, `sfx_unit_select`, `sfx_cmd_attack/hold/move`, `amb_weather_rain`, `amb_weather_embers`, `town_market_crowd`, `town_anvil_hammer`, `town_cart_wheel`, `town_tavern_murmur`, `town_watch_bell`, `ui_button_hover`, `ui_menu_open`, `ui_menu_close`; както и 10-те стъпки `step_snow_*`, `step_ash_*`, `step_snow_ash_*`, `step_wood_plank_*`, `step_marsh_mud_*` (кодът ползва `TERRAIN_STEPS` в `audiologic.ts`, който мапва само grass/dirt/water/stone).
- По SHA-256 проверка (FREE-AUDIT, преповерена от CB9): само 1 група от 6 spell impact файла са идентични по съдържание (blessing/mana_burn/meditation/resurrect/time_warp/weaken) — работят, но звучат еднакво. Твърдението за 21 дублирани беше грешно.

### 4.2 Липсващи за генериране

Формат: кратки `.m4a`/`.ogg`/`.wav` (60 ms–3 s за удари/UI, 1–3 s за гласове/роари), mono за пространствени, 44.1/48 kHz; стил: органично-синтезиран dark fantasy (като съществуващите).

| Категория | Липсва | Детайли / къде се свързва |
|---|---:|---|
| Бос роари | **12** | `SFX_BOSS_ROARS` в `audio-catalog.ts` има само morvessa/gorrathul/vesperion/ashkarath; `playBossRoar`/`getBossRoarSfx` падат към null. Добави `boss_roar_<id>.m4a` за 12-те боса от §3.2. |
| Видови чудовищни гласове (aggro/hit/death) | **~36–40** | Има 6 семейства (`beast/undead/skeleton/caster/construct/insect`) и `mon_aggro_*`, `mon_hit_*`, `death_*`; 52 вида в bestiary ползват семейния fallback. Приоритет: уникатни видове (босове-чудовища, mimics, drakes, eater/colossus), после по-чести. Свързване: `getMonster*Sfx` в `src/audio-catalog.ts` по family/kind. |
| Различни замахи за оръжия | **4–6** | `WEAPON_SWINGS` в `audiologic.ts`: axe/blunt/mace/hammer споделят `swing_axe_1`; нужни са `swing_axe_2`, `swing_blunt_1..2`, `swing_mace_1`, `swing_hammer_1`. |
| Удари за mace/hammer и лък/стрела/кама | **6–8** | `WEAPON_HITS`: mace/hammer ползват `hit_blunt_1..3`; bow/arrow ползват `hit_pierce_1..2`; dagger ползва `hit_pierce`; нужни са `hit_mace_1..2`, `hit_hammer_1..2`, `hit_bow_1..2`, `hit_dagger_2..3`. |
| Стъпки — още варианти | **0–10** | Налични са по 2–3 на терен; `step_snow_*`, `step_ash_*`, `step_wood_plank_*`, `step_marsh_mud_*` съществуват, но не се пускат (виж §4.1). Нови файлове са нужни само ако искаш 4+ варианта на терен. |
| Miscellaneous готови за довършване | — | Повечето UI/амбиент звуци вече съществуват; не генерирай дубликати преди да се свържат невключените. |

Примерни промптове:
1. `short boss monster roar, deep guttural bellow with metal resonance, 2s, dark fantasy, no reverb tail`
2. `short bow release and arrow whoosh impact, woody thwack, 0.4s, crisp, mono`
3. `heavy mace swing whoosh, airy low sweep, 0.5s, mono, dark fantasy melee`
4. `short dragon-like aggro growl, raspy bark, 0.9s, mono, game monster voice`
5. `UI hover soft tick, subtle wooden/metal click, 80ms, quiet, non-fatiguing`

Свързване: файл `public/audio/<id>.m4a` + id в `SFX_*`/`ALL_ON_DEMAND_SFX_IDS` (`src/audio-catalog.ts`), `CORE_SFX_SET` при нужда (`src/audio.ts`); `npm run manifest`.

---

## 5. Ефекти / VFX

> **Kokoro: НЕ — VFX.**

Има 18 bespoke spell ефекта (144 кадъра, `public/vfx/spells.json` + `spells.png`): `arcane_shield, bone_armor, bone_spear, chain_lightning, corpse_explosion, curse_iron_maiden, enchant_weapon, fireball_explosion, flame_wall, frost_nova, healing_wave, ice_shard, level_up_pillar, life_drain, meteor_impact, poison_nova, static_field, teleport` и 16 static ефекта (`public/vfx/static.json`): `arcane-shield, bone-bolt, cast-ring, chain-lightning, curse-sigil, ember-sparks, fire-explosion, fireball, flame-ring, frost-nova, healing-wave, ice-shard, level-up, necro-summon, poison-cloud, shock-impact`. Свързани през `SpellVfxLayer` / `src/render` / `src/fx/spell-vfx.ts`.

**Липси (P2):** 50 умения в `public/data/spells.json` (fire 9, water 9, air 7, earth 16, astral 9) споделят тези 16–18 ефекта по школа; няма bespoke VFX за ~32 умения. Приоритет: signature умения на класовете, които нямат собствен ефект: `Shield Bash, Cleave Arc, Hamstring Cut, Sunder Plate, Grit Through Pain, Whirlwind Maul, Executioner's Blow, Bodkin Shot, Volley of Reeds, Heartseeker, Cinder Lance, Brine Frost, Peat-Gas Blast, Siphon Ley, Vitrify, Marrow Dart, Grave Chill, Healing Rain, Chain Frost, Lightning, Haste, Gale, Wind Ward, Rock Throw, Stone Curse, Stone Skin, Poison Cloud, Quake, Blessing, Weaken, Resurrect, Corpse Burst, Meditation, Inferno, Blizzard, Thunderstorm` (списък от `spells.json`; част могат да ползват общите school ефекти).

Примерни промптове/спец:
- 8-кадров horizontal/vertical sprite sheet 512×512 (64×64 клетка), прозрачен фон, additive-safe, ярък core + тъмен rim: `fire spell impact sprite sheet, 8 frames, 64x64 cells, ember burst + smoke ring, transparent background`
- `earth spike eruption sprite sheet, 8 frames, 64x64 cells, cracked ground, dust, transparent background`
- `arcane buff aura loop, 8 frames, golden runes orbiting, transparent background, 64x64 cells`

Свързване: `public/vfx/spells.{json,png}` кадри + mapping в `src/fx/spell-vfx.ts` / `src/render/spell-vfx-layer.ts`.

---

## 6. Друго

- **Loading/музика/икони/UI:** не липсват задължителни файлове; `public/uiskin/*` (5 PNG + css) се ползват от `uiskin.css` (зареден в `index.html`).
- **Бележки за свързване след генериране:**
  - Item икони: `public/itemicons/<slug>.png` → `src/own-item-icons.json` (+ alias в `src/data/item-icon-aliases.json` за базови/non-gear) → `npm run wiki:data` → тестове `tests/q98-item-icons-wiring.test.ts`, `tests/q150-item-icons-shop-doll.test.ts`, `tests/generated-item-icons.test.ts`, `tests/cb7-icon-doll-wiring.test.ts` (guard: икона = кроп от същия doll слой, източникът е непокътнат по hash).
  - Non-gear: `iconForItemDef` връща fallback за всички non-gear; за да се покаже dedicated икона, добави alias в `item-icon-aliases.json` (кодът вече проверява alias преди всичко) или разшири mapping-а.
  - Арт binary файлове: нов public файл изисква запис в `assets.json` (provenance, license `own`) и `npm run manifest`; НЕ пипай `assets.json` без одобрение.
  - Забранени имена на игри: в текстове/промпти използвай само „D2-стил“.
- **Отчет за одита Q170 (18.12):** всички изброени готови неща (Q29b, Q147, Q148, Q149/Q149b, Q150, Q152, Q98) са проверени в нов build (`vite preview` :4182) с Playwright и се виждат; скрийншоти: `docs/screenshots/q170-wire-*.png` (untracked).

## 7. Q151 — липсващ арт за куклата (paperdoll, 18.12.2026)

> **Kokoro: НЕ — paperdoll арт.**

Пълен списък и дизайн: `docs/Q151-SEAMLESS-PAPERDOLL.md` (секции 3, 4, 4.8, 7).

### P0 — 42 melee оръжия без anchored Dual-Z слоеве (всички 8 тела, 336 item×тяло)
- `weapon` 20 предмета, `weapon-axe` 7, `weapon-mace` 8, `weapon-dagger` 7 — в момента legacy `doll-new` hanging спрайтове (дръжката не е в ръката; визуално „висят“ до тялото).
- Нужно: anchored арт по модела на Q29b лъковете — за всяко оръжие и за всяко от 8-те тела (`warrior/mage/archer/necromancer` × m/f): `public/townart/doll-anchored/{m,f}/<slug>--arm.png`, `<slug>--front.png`, combined `<slug>.png`, cutout/eraser ако е нужно; канава 597×800, grip в дланта, прозрачен фон (chroma-key magenta #FF00FF при генериране), мащаб melee ~35–50% от височината на тялото; mapping в `src/doll-layers.json` (arm z=15/41, front z=60, ръкавица z=65).
- Алтернатива (ако няма нов арт): потвърждение да останат като позволен legacy allowlist (42/4 в `tests/q151-seamless-paperdoll.test.ts`).

### P2 — козметични / опционални (не блокират)
- 25 helm item-а legacy pct-box (200 occ, визуално OK) — при желание anchored helm слоеве.
- 6 offhand focus/orb/mirror (48 occ, визуално OK) — anchored offhand арт.
- Boots подметка до y=799 при ground 765 (леко потъване) — ground-line корекция или нови boots спрайтове.
- Класовият hue tint оцветява и оръжията (напр. розов лък при archer-f) — решение: спиране на tint за оръжия или отделен tint канал.

---

## 8. Kokoro — говорни клипове (Kokoro: ДА)

> **Kokoro: ДА — само говорни клипове (TTS).** Kokoro НЕ е за музика, бос роари, чудовищни гласове, SFX, арт, икони или VFX (виж маркерите в §1–§5 и §7). Тук са всички липсващи **говорни** реплики; **нищо не е генерирано** в този одит и аудио файловете не са пипани.

**Пълни данни за генериране (текст + говорител + глас/тон + име на файл за всяка реплика): [`docs/KOKORO-VOICE-AUDIT.md`](KOKORO-VOICE-AUDIT.md)** — 1655 реда, групирани като A.1–A.6 (задължителни) и B.1–B.8 (свързани от CB8, виж §8.3).

### 8.1 Метод на одита
- Сверени са `src/voice-clips.ts` (`VOICE_CLIP_IDS`, `MAP_VOICE_INDEX`, `BARK_VOICE_INDEX`, `TEXT_VOICE_INDEX`), `src/audio-catalog.ts` (`resolveDialogueVoiceClip`/`resolveBarkVoiceClip`), `src/herovoice.ts` + `public/audio/voices/hero/index.json`, `tools/generate-all-voices.py` (`collect_clips()`), `tools/voice-cast.json` и всички текстови източници (`src/missions/*.map.json`, `src/worlds/*.map.json`, `src/data/text/barks.json`, `public/data/content/*.json`, `src/story.ts`, `src/townui.ts`).
- За всяка реплика е изчислен същият hash (`normalizeVoiceHashKey`) и е търсен в `TEXT_VOICE_INDEX`, плюс lookup по `MAP_VOICE_INDEX`/`BARK_VOICE_INDEX`; отделно е проверен очакваният `clipId` от генератора срещу файловете на диска.
- Брои се по срещания на реплики; `.m4a` файловете в `public/audio/voices/` са **3294 root + 608 hero = 3902** (+ `hero/index.json` = 3903 файла; CB8/CB9 преброяване).

### 8.2 Числа
| Група | Липсващи | Тип |
|---|---:|---|
| **A. Задължителни — runtime вече ги търси, чува се тишина / fallback bark** | **472** | |
| A.1 Map NPC реплики (Act II/III/IV world maps) | 13 | `map__*__npc_*` |
| A.2 Mission intro cutscene-scripts (briefing intro) — 12 мисии × 6 | 72 | `mcs_*` |
| A.3 Missions `intro_scene` (22 нови + 14 остарели текста) | 36 | `mc_*` |
| A.4 Mission-texts briefings (остарели текстове; файловете съществуват) | 8 | `mt_*_briefing` |
| A.5 Boss pre-fight — `baron-vane` | 6 | `boss_baron_vane_pre_*` |
| A.6 NPC town dialogue nodes (`npc-dialogues.json`) | 337 | `dlg__*` (нова конвенция) |
| **B. Говорни линии в данните без глас и без wiring (Kokoro: ДА, първо свързване)** | **1183** | |
| B.1 Quest briefings/summaries (48 briefing + 55 summary) | 103 | `sq__*__brief` |
| B.2 Quest accept lines | 78 | `sq__*__accept` |
| B.3 Quest complete lines | 78 | `sq__*__complete` |
| B.4 Boss phase / death / class taunt lines (`boss-dialogue.json`) | 140 | `boss_*_phase_*`, `boss_*_death`, `boss_*_taunt_*` |
| B.5 Tutorial hints (`tutorial.json`, 34 стъпки) | 34 | `tut_<step>_<hint_key>` |
| B.6 NPC reactions (`npc-reactions.json`) | 106 | `react__*` |
| B.7 Town ambient barks (`town-barks.json`) | 200 | `townbark__NNN` |
| B.8 Mission radio (`mission-radio*.json`) | 444 | `radio_<mission>_<field>` |
| **ОБЩО липсващи говорни клипове** | **1655** | 472 + 1183 |

**Какво вече е налично (0 липси):** геройски бойни викове/реплики **608/608** (8 героя × 76 = 552 barks + 8 intro + 24 town_greeting + 24 refusal); barks 264/264; акт cutscenes 64/64; boss-dialogue intro 25/25; story slides 12/12; town lore fallback 17/17; map briefing/msg 232/232; boss pre-fight 62/68; mission-texts 38/46; intro_scene 179/215; cutscene-scripts 98/170; npc-dialogues 0/337.

**Сираци/остарели файлове:** 376 root `.m4a` не са реферирани никъде (стари map slug файлове от преименувани карти/размери); още 27 стари `mc_*` intro клипа са в индекса, но текстът им вече не съществува в играта; **22** съществуващи клипа са с остарял текст (8 `mt_*` briefing + 14 `mc_*` intro) и още **1** map ред (`map__lantern_passage__msg_4`) — те се презаписват със същото име. Runtime индексът реферира 1264 root + 608 hero = 1872 `.m4a`.

### 8.3 Конвенция за имена и гласове
- Файловете са `public/audio/voices/<clipId>.m4a` (mono AAC-LC, 24 kHz, 48–56 kbps, през `tools/generate-all-voices.py --engine kokoro`).
- Гласовете са от съществуващия каст: `tools/voice-cast.json` (`tools/voice_cast.py` → `canon(speaker)`) дава точния Kokoro глас, скорост, semitone shift и ехо/бос FX за всеки познат герой/NPC/бос; за нови говорители — `KOKORO_CAST`/`pick_profile` в `tools/generate-all-voices.py`. В таблиците в `KOKORO-VOICE-AUDIT.md` всяка реплика има колона „Глас/тон (Kokoro)“ с глас, скорост, роля и профил.
- Задължителните A.1–A.5 вече се събират от `collect_clips()` на генератора (просто `--engine kokoro` за липсващите ID; за A.4/A.3 остарелите — `--force` или изтрий стария файл). A.6 е добавен в `149f98f1`; B.1–B.8 са добавени от CB8 (`collect_clips` секция 7 от `tools/kokoro-missing-voices.json`, индекс 2891 клипа) и са навързани на UI местата: radio toast, quest talk (briefing/accept/complete), boss engage/phase/death, town bark + NPC reaction fallback. Изключения, записани честно в CB8 доклада: B.5 tutorial клиповете са само индексирани/resolvable (runtime tutorial текстовете са различни и няма per-lesson playback момент); B.6/B.7 живо недостигнати, защото authored greeting взима приоритет при всички роли на Thornwick.
- `npc-dialogues.json` изборите (`choices[].label`) са отговори на играча и не са в списъка; `enemy-barks.json` (невербални `*съскане*` текстове), `class-banter`, `merc-party-banter`, `merc-hire-dialogues`, `tavern-rumors`, `lore-books` също не са в списъка (не са свързани към глас / не са реплики за TTS).
- Пълният списък с точни текстове, говорители, глас/тон и имена на файлове е в [`docs/KOKORO-VOICE-AUDIT.md`](KOKORO-VOICE-AUDIT.md).
