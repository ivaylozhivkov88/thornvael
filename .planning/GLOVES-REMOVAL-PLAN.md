# Премахване на ръкавиците (`gloves`) от Thornvael — диагноза и план

> Статус: **САМО ПЛАН**. Нищо не е редактирано по играта.
> Репо: `D:\ROM 2 clone\game`, клон `main`, работно дърво **мръсно** (арт агентът е изтрил PNG-та от `public/townart/doll/` / `doll-new/`, плюс ~17 модифицирани JSON-а в `public/data/content/`).
> Дата: 2026-12-09.
>
> Обхват на търсенето: `rg -i -n "glove" src public/data tests tools` (без `node_modules`, `dist`)
> → **401 реда в 69 файла**. Отделно са проверени по име и всички предмети с `slot: "gloves"` (те не винаги съдържат думата „glove“ в името — напр. `Iron Gauntlets`, `Studded Bracers`, `Shadowstrike Grips`).

---

## 0. Най-важното решение, което трябва да се вземе ПРЕДИ първия ред код

**Item id = позиция в масива.** `src/sim/items.ts:740` (`itemId`) и `:754` (`setItems`) правят id-то от индекса:
`ITEMS = [...items.json (187), ...ALL_SET_ITEMS (32), ...UNIQUE_ARTIFACTS (48)]` (`src/sim/data.ts:206`), общо **267**.

Ако просто изтрием 11-те ръкавици от `items.json`, **всички следващи id-та се разместват** (стават с 4/11 по-малки), а сетовите и уникатните предмети — с 11. Всеки стар сейв (инвентар, екипировка, carry, инстанции, куест награди, codex прогрес) ще сочи към **други предмети**. Това е най-големият риск в цялата задача.

Три варианта (искам решение на собственика):

| Вариант | Какво значи | Цена |
|---|---|---|
| **A. Пълна миграция (препоръчително)** | Махаме предметите; `SAVE_VERSION` 7→8; в `migrateSave` ремапваме старите id-та по таблица `стар_индекс → нов_индекс` (генерирана програмно от `itemId(name)`), изхвърляме ръкавиците от `inv`/`eq`/`carry`/`instances` (инстанциите пазят `def.name` и `def.slot`, така че се разпознават), подрязваме `eq` до новия `SLOT_COUNT`. | ~1 доп. стъпка, ~80 реда код + тест за миграция |
| B. Без миграция | Старите сейвове се обявяват за несъвместими (bump на версията + ясно съобщение). | губим играчите със сейвове |
| C. Запазваме id-та | Оставяме 11 „мъртви“ записа на местата им (напр. `kind: "key"`, име „Sealed Pattern“) само за да не мърдат индексите. | противоречи на „никакви остатъци“; 11 фиктивни предмета в таблицата |

Всичко по-долу е написано за **вариант A**.

---

## 1. Инвентар на всички срещания

### 1.1 Слот / тип (ядрото на симулацията)

| Файл:ред | Какво има |
|---|---|
| `src/sim/item-types.ts:3` | `Slot = { Weapon:0 … Amulet:6, Gloves:7 }` — тук се маха `Gloves: 7` |
| `src/sim/item-types.ts:4` | `SLOT_COUNT = 8` → 7 |
| `src/sim/item-types.ts:5` | `SLOT_NAMES = [... 'Amulet', 'Gloves']` → 7 имена |
| `src/sim/data.ts:59` | `SLOTS = SLOT_NAMES.map(lowercase)` — парсерът на `items.json`; след промяната `slot: "gloves"` в JSON хвърля `unknown slot "gloves"` (това е желаното поведение — валидатор) |
| `src/sim/affixes.ts:610,627` | `SLOTS_LOWER` + `indexOf(slot)` връща `-1` → ако някой affix още изброява `gloves`, той тихо ще стане невалиден (затова `affixes-2.json`, 1.5) |
| `src/sim/hero.ts:663` | `eq: Array<number>(SLOT_COUNT).fill(-1)` — нов герой |
| `src/sim/hero.ts:773` | валидация `d.slot >= SLOT_COUNT` при екипиране |
| `src/sim/hero.ts:1528` | граници на слота при команда |
| `src/save.ts:79` | **`h.eq.length !== 8`** — твърдо 8 в `campaignSnapshot`; трябва `SLOT_COUNT` + миграция (виж 2.2) |
| `tests/veterancy-bounties-runewords.test.ts:44` | `eq: Array(8).fill(-1)` — тестов хелпър, трябва `SLOT_COUNT` |
| `src/sim/item-catalog.ts:6,47` | само коментари, изброяващи слотове |
| `src/doll.ts:93` | `SLOT_KEY = [... 'gloves']` (индекс 7) — **арт** |
| `src/townicons.ts:19` | `SLOT_ICONS = [... 'gloves']` — **арт** |
| `tools/build-wiki-data.mjs:128` | `SLOT_NAME = [... 'Gloves']` — генерира wiki |
| `tools/build-wiki-data.mjs:1302` | `SET_SLOT_FALLBACK.Gloves = 'iron-gauntlets'` |

### 1.2 Предмети

**`public/data/items.json` — 11 предмета със `slot: "gloves"` (индекси в масива = бъдещи id-та):**

| Индекс | Име | Ред |
|---|---|---|
| 76 | Leather Gloves | 960 |
| 77 | Iron Gauntlets | 975 |
| 78 | Steel Gauntlets | 990 |
| 79 | Silk Gloves | 1006 |
| 148 | Titan War Gauntlets | 2122 |
| 149 | Studded Bracers | 2144 |
| 150 | Reinforced Vambraces | 2159 |
| 151 | Shadowstrike Grips | 2175 |
| 152 | Novice Wraps | 2197 |
| 153 | Velvet Channelers | 2212 |
| 154 | Archon Handwraps | 2228 |

**`public/data/content/base-items.json` — 10 „base“ предмета (крафт бази, отделна система, ползва се от wiki):**
`split-rawhide-mitts` (60), `ink-stained-fingerless` (61), `greased-archers-tab-gloves` (62), `riveted-scale-cuffs` (63), `alkali-proof-gauntlets` (64), `copper-sewn-conduit-gloves` (65), `harbor-riggers-grips` (66), `bone-knuckle-grips` (67), `slag-forged-crushers` (68), `ember-weave-handwraps` (69) — редове 481–560.
⚠️ `cliff-grip-greaves` (76) е **ботуши** („Greaves“) — не се пипа.
⚠️ 3 от тях (`Tallow-Greased Bracers`, `Barnacle-Scraper Gauntlets`, `Foundry Tongs-Grips`) са само в `item-flavor.json`, не са в `base-items.json` — текст, не предмет.

**`public/data/content/crafting-recipes.json` — 3 рецепти с ръкавици:**
`recipe-greased-archers-tab-gloves` (761–773), `recipe-harbor-riggers-grips` (778–790), `recipe-ember-weave-handwraps` (795–813).
⚠️ `recipe-cliff-grip-greaves` (850) е ботуши.

**Уникати (JSON), които стъпват на ръкавична база:**
- `public/data/content/uniques-2.json`: `uniq-string-slap-bracer` „Bowyers' Horn Bracer“ (183–185, база Studded Bracers), `uniq-night-blade-grips` „Vane's Whisper Grips“ (198–200, база Shadowstrike Grips), `uniq-galvanic-channelers` „Insulated Assay Gloves“ (709–710, база Velvet Channelers).
- `public/data/content/uniques-3.json`: `uniq-ferryman-gloves` „Punt-Pole Grips“ (78–80), `uniq-bog-mummy-wraps` „Tannin-Stained Wraps“ (333–335), `uniq-cliff-talon-grips` „Wreck-Diver's Bracers“ (423–425), `uniq-cinder-stalker-gloves` „Ash-Runner Grips“ (618–620).
- `src/data/act2/uniques.json`: `uniq2-lime-gauntlets` (435), `uniq2-pick-grips` (447), `uniq2-scribe-mitts` (460), `uniq2-gorrathul-fists` (472) — всички с `"slot": "gloves"`. Файлът се чете само от `tools/validate-all.mjs:67` (+бъдещ act2), не влиза в `ITEMS`.

**Уникати (TypeScript) — `src/sim/affixes.ts`:**
`Cinder-Weaver's Wraps` (339), `Brawler's Ironknuckles` (454), `Spellslinger's Silk Cuffs` (504), `Grips of the Zephyr Archer` (524), `Gauntlets of the Stone Colossus` (539) — всички `slot: Slot.Gloves`.
⚠️ `uniq-gauntlet-pacifier-shield` (`uniques.json:747`) е **щит** с „gauntlet“ в името — не се пипа.

**Сетове (`src/sim/sets.ts`, TS):** 5 бройки —
`Grip of the Night-Hunter` (336–338, set `shadow_stalker`), `Alder Vanguard's Grips` (442–444, `alder_vanguard`), `Redmarsh Reaver's Claws` (602–605, `redmarsh_reaver`), `Crown-Forged Gauntlets` (909–911, `crown_forged`), `Astral Sovereign's Handwraps` (1086–1088, `astral_sovereign`). Коментари, които цитират ръкавици: 797, 972–974.

**Сетове (`public/data/content/item-sets*.json`, JSON):** 6 бройки —
`Anvilmaw Riveted Gauntlets` (`item-sets.json:45–46`), `Seawall Grip Bracers` (107–108), `Insulated Brass-Eyelet Gloves` (136), `Bog-Tannin Linen Wraps` (`item-sets-2.json:107–108`), `Peat-Ash Silk Gloves` (132–133), `Net-Sinker Channeler Wraps` (219–220).
⚠️ `Kelp-Grip Reef Striders` (`item-sets-2.json:194`) е ботуши — не се пипа.

### 1.3 Икономика / магазини / дроп

| Файл:ред | Какво |
|---|---|
| `public/data/content/vendor-stock.json:56,57,108,109,130,131` | `greased-archers-tab-gloves`, `riveted-scale-cuffs` в три стока |
| `:146,147,198,199,220,221` | `alkali-proof-gauntlets`, `copper-sewn-conduit-gloves` |
| `:236,237,288,289,310,311` | `harbor-riggers-grips`, `bone-knuckle-grips` (+ `cliff-grip-greaves` — ботуши, остава) |
| `:327` | `ember-weave-handwraps` |
| `public/data/content/gear-prices.json:267,273,279,285,651,657,663,669,675,687` | 10 цени по `item_id` (липсват записи за `velvet-channelers` — него го няма и сега) |
| `public/data/content/new-prices.json:75,81,285,327,381,405` | цени на 6 униката (Bowyers' Horn Bracer, Vane's Whisper Grips, Insulated Assay Gloves, Anvilmaw Riveted Gauntlets, Seawall Grip Bracers, Insulated Brass-Eyelet Gloves) |
| `public/data/content/random-events.json:1492–1495` | **реален дроп**: събитие дава `"item": "Leather Gloves"` |
| `public/data/content/random-events.json:551,1376` | само текст/избор („steel gauntlets“) — козметично |
| Дроп таблиците | отделен файл няма: дропът е автоматичен по `kind`+`tier` (`src/sim/items.ts:754` `setItems` строи `POOL`) — махането на предметите ги вади от пула само̀ |

### 1.4 Куестове и награди

| Файл:ред | Какво |
|---|---|
| `public/data/content/side-quests-3.json:774–778` | **sq59** `Rawhide for the Jawbone Gate` — fetch стъпка иска `Studded Bracers` (ръкавица!) |
| `public/data/content/side-quests-3.json:1024–1035` | **sq62** `Unbroken Naphtha Jars` — fetch `Iron Gauntlets`, плюс objectives 995–996 и accept/complete реплики 977, 990–991 |
| `public/data/content/side-quests-3.json:1528–1538` | **sq68** `Re-Carving the Crossroads` — fetch `Leather Gloves`, objectives 1499–1500, реплики 1481, 1494–1495 |
| `public/data/content/npc-dialogues.json:5231,5250,5264` | репликите на Брам за sq62 („the gauntlets“) |
| `public/data/content/npc-dialogues.json:5537,5556` | репликите на Хейл за sq68 („the cutter's gloves“) |
| `src/sidequests-rewards.ts:16` | `inferFallbackSlot`: `glove|gauntlet → Slot.Gloves` (fallback за награда, ако предметът не съществува) |
| `src/sidequests.ts:206` | `collect_item` проверява инвентара — без предмет куестът е **незавършим** (виж 2.3) |
| `public/data/content/class-progression.json:44` | архерът започва с `"Leather Gloves"` в `start_items` (чете се само от wiki, но е публична документация) |

### 1.5 Текст / lore / wiki

| Файл:ред | Какво |
|---|---|
| `public/data/content/item-flavor.json:382–400` | 4 записа (Leather/Iron/Steel/Silk) |
| `:742–775` | 7 записа (Titan War Gauntlets … Archon Handwraps) |
| `:1119–1129` | `Tallow-Greased Bracers`, `Barnacle-Scraper Gauntlets`, `Foundry Tongs-Grips` — текстове без предмет |
| `src/data/text/item-lore.json:52,53,87,93,110,116,129` | lore на 7-те JSON униката |
| `:143,146,159,165,219,224,237,242` | lore на 6-те JSON сетови бройки + сетови текстове |
| `:270,275,282,295,302` | lore на 5-те TS сетови бройки |
| `src/codex.ts:199` | `case Slot.Gloves: return sh('gloves')` — икона в Codex |
| `src/codex.ts:500,526` | броячи в коментари („132 JSON + 48 = 180“, „112 pieces across 28 sets“) |
| `src/wiki/data/*.json` (9 файла) | **генерирани**; 120 item записа, 15 set записа, 23 unique записа и т.н. съдържат ръкавици → само `npm run wiki:data` |
| `tools/build-wiki-data.mjs:79` | regex `gloves|gauntlet|grips|wraps|bracers|cuffs|knuckle → 'gloves'` (категория икони) |
| `tools/build-wiki-data.mjs:1718` | списък „Fletcher“ gear → `greased-archers-gloves` |
| `public/data/content/monster-codex.json:167,419,727,895,1147` | `loot_theme` текстове („light gloves“, „gauntlets“) — козметика |
| `public/data/content/npcs.json:190` | `shop_theme`: „accuracy-enhancing gloves“ |
| `public/data/content/heroes-8.json:675,753,1090`, `heroes.json:395`, `bosses.json:42,351,451` | реплики в диалози — козметика |
| `public/data/content/loading-tips.json`, wiki `tips.json` | текст „187 Armory Bases“ — числото се мени (267→246 в ITEMS, виж 2.4) |

### 1.6 Герои / визуализация (не-арт)

| Файл:ред | Какво |
|---|---|
| `src/hero-figure.ts:69–74` | SVG fallback икона `case Slot.Gloves` |
| `src/hero-figure.ts:309–317` | рисуване на ръкавици върху фигурата-силует |
| `src/hero-presentation.ts:27` | `layerOrder = [..., Slot.Gloves, ...]` |
| `src/sprites/units.ts:578` | само коментар |
| `public/data/content/hero-visuals.json:29,63,97` | описание на екипировка в проза („reinforced gauntlets“) — козметика |

### 1.7 UI / арт (**ЧУЖДИ на Gemini — НЕ ги пипаме**)

`src/doll.ts` (11 реда: `:7,17–19,29–30,93,167,171–175,202`), `src/doll-layers.json` (**136 слоя** за 4 тела, вкл. базови ключове `gloves-l`/`gloves-r` на 1313/1885…), `src/townui.ts:805` (меню „Gamble for slot“ → Gloves), `src/townicons.ts:9,19,230` (категория `gloves` + SVG иконата), `src/townstyle.css:593` (`eq7` Hands: Gloves в grid-а), `public/doll-test.html` (опция „ръкавици“, `DATA` с `doll-new`), `public/townart/doll-test/kit.json`, `tools/check-doll-fit.mjs:7,47,53,57`, `tools/fit-doll-layers.mjs`, `tools/migrate-doll-base-layers.mjs`, `tools/restore-doll-base-layers.mjs`, `tools/doll-guides.py`, `tools/doll-contact-sheets.py`, `tools/gen-art-wave3.py`, `tools/gen-item-icons.py`.

### 1.8 Тестове

| Файл:ред | Какво |
|---|---|
| `tests/armour.test.ts:24` | `expect(ITEMS).toHaveLength(267)` → 246 |
| `tests/armour.test.ts:32` | `ITEMS[itemId('Iron Gauntlets')].slot === Slot.Gloves` |
| `tests/armour.test.ts:78–85` | тест „gauntlets only the arms“ — цялата идея пада |
| `tests/townicons.test.ts:15–32` | гигантски масив с точна категория за **всеки** item (21 „gloves“ записа) |
| `tests/townicons.test.ts:62–63,110,126–148` | `Silk Gloves`, `Slot.Gloves` цикъл, 5 униката |
| `tests/sets.test.ts:48` | `ALL_SET_ITEMS` 32 → 27 |
| `tests/codex-holy-grail.test.ts:446` | `COMBINED_SET_ITEMS` 112 → 101 (5 TS + 6 JSON бройки) |
| `tests/generated-item-icons.test.ts:44` | `charm` „unrelated“ списък с gloves икона |
| `tests/doll.test.ts:38–64` | тест за `gloves-l/gloves-r` слоеве — **арт** |
| `tests/shop-equip-paperdoll.test.ts:121–234` | 35 реда: `set.layers.gloves`, `lookFor(Slot.Gloves)`, equip/unequip на ръкавици — **арт+UI** |

### 1.9 Фалшиви попадения — НЕ пипай

`map4-gauntlet-of-iron` (мисия/регион „The Gauntlet of Iron“), `uniq-gauntlet-pacifier-shield`, `Bailiff's Knuckle-Seal` (пръстен), `Knuckle-Dice Ring` (пръстен), `Cliff-Grip Greaves` (ботуши), `Kelp-Grip Reef Striders` (ботуши), `cliff-grip-greaves` рецепта, `weapon grip`/`haft grip` текстове, `src/doll.ts:7` (`weapon's grip`).

---

## 2. Блокери, които искат решение на собственика

### 2.1 Арт файлове на Gemini — ще счупят typecheck/тестове

| Файл | Какво се чупи при махане на `Slot.Gloves` / 8-ия слот | Какво трябва да направи собственикът |
|---|---|---|
| `src/doll.ts:93` | `SLOT_KEY` е `as const` масив с 8 елемента; `wornDoll` итерира `[3,4,7,0,1,2]` и `slot===7` → при `Slot.Gloves` без стойност **typecheck грешка** в `doll.ts` | Gemini: маха `'gloves'` от `SLOT_KEY`, `LAYER_ORDER` (`:17–19`), цикъла `:167`, блока `:171–176`, коментара `:202`; `doll-layers.json` — 136 слоя |
| `src/townui.ts:805` | `{ label: 'Gloves', slot: Slot.Gloves }` → **typecheck грешка** (непозволен за мен файл) | Gemini/собственик: маха реда от `gambleSlots` |
| `src/townicons.ts:9,19,230` | `ItemIconCategory` съдържа `'gloves'`; `SLOT_ICONS` е позиционен спрямо слотовете → след 7 слота иконата за Ring/Amulet мърда; `case 'gloves'` остава мъртъв код | Gemini: маха `'gloves'` от типа, масива и SVG case-а (или го оставя — тогава само typecheck-ът на `SLOT_ICONS` е ок, но 7-иконният масив трябва да е 7) |
| `src/townstyle.css:593` | `[data-equipment-target="eq7"]` сочи към слот, който вече не се рендира → празна клетка в grid-а; `eq8` (belt) остава сам на ред 3 | Gemini: пренарежда grid-а (Hands ред се маха) |
| `public/doll-test.html` | `<option value="gloves">`, `labels.gloves`, `zIndex` за `gloves` | Gemini |
| `public/townart/doll-test/kit.json` | `labels: {… gloves: "ръкавици"}`, `items.gloves: []` | Gemini |
| `tools/check-doll-fit.mjs:7,47,53,57` | правило 3 „gloves 60% on the hand“; `slotOf`/`sideOf` за `gloves-l/r` → `npm run check:doll` пада/шуми | Gemini |
| `tools/fit-doll-layers.mjs`, `migrate-…`, `restore-…`, `doll-*.py` | работят върху `gloves*` ключове | Gemini |
| `public/townart/doll/*glove*.png` (25 файла) | вече са „сираци“ след махането на слоя | Gemini решава дали да ги трие |

**Моят typecheck няма да мине, докато тези 4 TS файла не се пипнат от арт собственика.** Затова редът е: първо той пуска своя PR (или поне `src/doll.ts`, `src/townui.ts`, `src/townicons.ts`), после моята стъпка 1. Иначе `npm run typecheck` е червен по чужд текст.

Допълнително: **`npm run check:doll` в момента вероятно вече е червен** — арт агентът е изтрил `doll-new` PNG-та, но `public/doll-test.html`/`kit.json` още ги сочат. Това не е моя грижа, но трябва да се знае, за да не се обърка „зеленият чек“.

### 2.2 Сейв съвместимост — ДА, има проблем

- `src/save.ts:20` `SAVE_VERSION = 7`; `migrateSave` (`:151–187`) прави стъпки 1→2→…→7 и **не пипа `hero.eq`**.
- `src/save.ts:79` валидира `h.eq.length !== 8` → стар сейв с 8 слота ще гръмне с „damaged“, ако `SLOT_COUNT` стане 7.
- `src/sim/hero.ts:116` `eq: number[]` — дължината не се пази изрично другаде.
- Инстанциите (`sim.createItemInstance`, `src/sim/sim.ts:232`) пазят `name` и `def` в себе си → разпознават се като ръкавици по `def.slot === 7` / име.
- **Статичните id-та в `inv`/`eq` са позиционни** → без ремап старият сейв мълчаливо дава грешни предмети (по-лошо от грешка).

**Решение (вариант A):**
1. `SAVE_VERSION = 8`.
2. В `migrateSave`: за `v < 8` — ремап на статичните id-та по таблица, генерирана от `itemId(name)` за всички непроменени имена (тестът `tests/save*.test.ts` да покрие: сейв с `Silk Gloves` в инвентара и в `eq[7]` → след миграция `eq` е 7 елемента, ръкавицата е премахната/обезщетена със злато, останалите предмети сочат правилния предмет).
3. Решение на собственика: **ръкавиците от стар сейв се изхвърлят** или **се обменят за злато** (напр. `gear-prices` стойност)? Аз предлагам изхвърляне + бележка в UI, но това е продуктова реплика.

### 2.3 Куестови предмети — 3 куеста чупят

`sq59` (Studded Bracers), `sq62` (Iron Gauntlets), `sq68` (Leather Gloves) изискват `collect_item` с точно този предмет. `src/sidequests.ts:206` проверява инвентара → без предмет **куестът е незавършим завинаги** (и `collect_item` няма друг източник освен дроп/събитие).

Опции (искам избор):
- **A. Сменяме предмета** на не-ръкавица от същия tier (напр. `Iron Helm`, `Studded Leather Armor`, `Padded Jerkin`) и пренаписваме 4–6 реплики в `side-quests-3.json` + `npc-dialogues.json`.
- **B. Правим ги чисто „kill“ куестове** (махваме fetch стъпката и objectives реда) — по-малко текст, но губим разказ.
- **C. Оставяме предмета като `keep: true` куест предмет** (изключение от правилото „никакви ръкавици“) — не го препоръчвам, защото пак остава ръкавица в играта.

Забележка: `collect_item` в момента не дава предмета — играчът трябва да го намери като дроп. Ако изберем A/B, трябва да се провери и дали съответният нов предмет реално пада в тази зона, иначе куестът пак е блокиран (това е съществуващ проблем, не нов).

### 2.4 Сет бонуси — 12 сета губят последния си бонус

`SetBonus.pieces` е твърдо число; след махане на бройката максималният достижим брой пада:

| Сет | Бройки | Бонус-степени | След махане | Ефект |
|---|---|---|---|---|
| `shadow_stalker` (TS) | 3 | 2, **3 (Full Set)** | 2 | пълният бонус става **недостижим** |
| `alder_vanguard` (TS) | 4 | 2,3,**4** | 3 | 4-бонус недостижим |
| `redmarsh_reaver` (TS) | 4 | 2,3,**4** | 3 | 4-бонус недостижим |
| `crown_forged` (TS) | 5 | 2,3,4,**5** | 4 | 5-бонус недостижим |
| `astral_sovereign` (TS) | 5 | 2,3,4,**5** | 4 | 5-бонус недостижим |
| 6 JSON сета (`item-sets*.json`) | 4 | 2,3,**4** | 3 | 4-бонус недостижим |

Освен това `ALL_SET_ITEMS` 32→27 и `COMBINED_SET_ITEMS` 112→101 (тестове 1.8), а Codex tome II показва „112 pieces across 28 sets“.

Опции: (A) пренареждаме `bonuses` (махаме последния tier и усилваме предпоследния), (B) оставяме недостижим tier (лошо — Codex лъже), (C) добавяме нов не-ръкавичен предмет към сета. Искам решение по сет; най-малкото е **A** за 11-те сета + проверка, че числовият бонус не излиза извън баланса.

### 2.5 Други, които трябва да се знаят

- **Item id миграция** (вж. §0) — без нея всичко останало е опасно.
- `src/codex.ts` броячите (180 униката, 112 сета, 187 бази) са и в текстове (`tips`, `loading-tips`) — числата се менят.
- `src/data/generated-item-icons.json` има категория `gloves` с 5 икони и `byName` записи за ръкавични предмети; тестът иска `byName` = 62 записа. Ако чистим иконите, трябва регенерация на този файл (или оставяне на „сираците“ — тестът не ги проверява срещу `ITEMS`).
- `src/data/bad-itemicons.json` — голям списък slug-ове, включва ръкавични; безвредни, но могат да се изчистят.

---

## 3. План на микро-стъпки (всяка със зелен чек + комит)

> Предусловие: клон `gloves-removal` от чист `main` **след** като арт PR-ът е влязъл (или поне `src/doll.ts`, `src/townui.ts`, `src/townicons.ts` са обновени). Работното дърво сега е мръсно — не се комитва върху него.

### Стъпка 0 — решение и подготовка (без код)
- Собственикът избира: вариант за id-та (§0), съдба на старите ръкавици (§2.2), куестовете (§2.3), сетовете (§2.4).
- Аз подготвям **таблицата стар→нов id** като генериран артефакт (скрипт в `tools/`, който не влиза в билда) — тя е вход за миграцията.
- Чек: `git status` чист, `npm run typecheck` зелен (след арт PR).

### Стъпка 1 — слотът и ядрото на симулацията
- Файлове: `src/sim/item-types.ts` (3–5), `src/save.ts` (20, 79, migrate), `src/sim/hero.ts` (само ако трябва), `tests/veterancy-bounties-runewords.test.ts:44`.
- Маха се: `Gloves: 7`, 8-ият елемент на `SLOT_NAMES`, `SLOT_COUNT = 7`; `eq.length !== SLOT_COUNT`; `SAVE_VERSION = 8` + миграция (ремап + изхвърляне на ръкавиците + `eq.slice(0,7)`).
- Чек: `npm run typecheck` + `npx vitest run tests/save tests/hero` + нов тест за миграция (сейв v7 с ръкавица → v8 без нея, останалите id-та правилни).
- Комит: `refactor(sim): drop the gloves slot; migrate saves to v8`.
- Остава за Gemini: `doll.ts`, `townui.ts`, `townicons.ts` (иначе typecheck червен — затова е предусловие).

### Стъпка 2 — предметите в данните
- `public/data/items.json`: 11 записа (960–1010, 2122–2245).
- `public/data/content/base-items.json`: 10 бази (481–560) + `crafting-recipes.json`: 3 рецепти.
- `src/sim/affixes.ts`: 5 униката; `src/sim/sets.ts`: 5 бройки + коментари.
- `public/data/content/item-sets.json` / `item-sets-2.json`: 6 бройки; `uniques-2.json` / `uniques-3.json`: 7 униката; `src/data/act2/uniques.json`: 4 записа.
- Сетовете: пренареждане на `bonuses` по решението от §2.4.
- Чек: `npm run validate` + `npx vitest run tests/armour tests/sets tests/codex` (след като числата в тестовете са обновени в стъпка 6 — затова тук `validate` е основният чек; `armour` се пуска след 6).
- Комит: `feat(data): remove glove items, sets pieces and glove uniques`.

### Стъпка 3 — икономика / дроп / магазини
- `vendor-stock.json` (8 реда), `gear-prices.json` (10 записа), `new-prices.json` (6), `random-events.json:1492–1495` (дроп → друг предмет или чист gold), козметика 551/1376 по желание.
- Чек: `npm run validate`; кратък `node` скрипт, който проверява, че всеки `item_id`/`item` в тези файлове съществува в `items.json` (ако такъв чек няма — добавяме го в `validate-all.mjs`).
- Комит: `feat(economy): purge glove stock, prices and event drops`.

### Стъпка 4 — куестове и награди
- `side-quests-3.json` sq59/sq62/sq68 (по избора от §2.3), `npc-dialogues.json` 5 реплики, `src/sidequests-rewards.ts:16` (махване на `glove|gauntlet` fallback), `class-progression.json:44` (`start_items`).
- Чек: `npm run validate` + `npx vitest run tests/sidequests tests/campaign-act1` (ако има тест за тези куестове).
- Комит: `feat(quests): retarget the three glove fetch quests`.

### Стъпка 5 — текстове, lore, Codex, wiki
- `item-flavor.json` (11 записа), `src/data/text/item-lore.json` (20 реда), `src/codex.ts:199` (+броячи 500/526), `tools/build-wiki-data.mjs:79,128,1302,1718`, `monster-codex.json`/`npcs.json`/`heroes*.json` козметика.
- `npm run wiki:data` (регенерира `src/wiki/data/*.json`).
- Чек: `npm run typecheck` + `npm run check:repo` + `npm run wiki:data` без diff извън очакваното.
- Комит: `docs(lore): purge gloves from flavour, codex and wiki data`.

### Стъпка 6 — тестовете
- `tests/armour.test.ts` (24 → 246, 32 и 78–85 се махат/пренаписват на ръкавична алтернатива, напр. boots), `tests/townicons.test.ts` (масивът + 62/110/126–148), `tests/sets.test.ts:48` (27), `tests/codex-holy-grail.test.ts:446` (101), `tests/generated-item-icons.test.ts:44`.
- Арт тестовете (`tests/doll.test.ts`, `tests/shop-equip-paperdoll.test.ts`) — **не ги пипам**; Gemini ги обновява/трие.
- Чек: `npm test` (пълно) — очаквано зелено с изключение на арт тестовете, ако арт PR-ът още не е влязъл (затова редът е след него).
- Комит: `test: update counts and drop glove expectations`.

### Стъпка 7 — финална проверка
- `npm run check` (typecheck + check:repo + check:atlases + check:doll), `npm run validate`, `npm test`, `npm run build`.
- Ръчен поглед: инвентар/екипировка в града, Gamble меню, Codex, wiki страница на сет, куестовете sq59/62/68 в игра.
- Комит: `chore: gloves removal verification`.

---

## 4. Обхват на файловете

### 4.1 МОИ (мога да пипам без риск)
```
src/sim/item-types.ts, src/sim/data.ts, src/sim/items.ts, src/sim/affixes.ts,
src/sim/sets.ts, src/sim/cube.ts, src/sim/item-catalog.ts, src/sim/hero.ts,
src/save.ts, src/codex.ts, src/hero-figure.ts, src/hero-presentation.ts,
src/sidequests-rewards.ts,
public/data/items.json,
public/data/content/{base-items,crafting-recipes,uniques-2,uniques-3,item-sets,item-sets-2,
  affixes-2,vendor-stock,gear-prices,new-prices,random-events,side-quests-3,npc-dialogues,
  item-flavor,class-progression,monster-codex,npcs,heroes,heroes-8,hero-visuals,uniques}.json,
src/data/text/item-lore.json,
src/data/act2/uniques.json,
tools/build-wiki-data.mjs, tools/validate-all.mjs,
src/wiki/data/*.json (само чрез `npm run wiki:data`),
tests/armour.test.ts, tests/townicons.test.ts, tests/sets.test.ts,
tests/codex-holy-grail.test.ts, tests/generated-item-icons.test.ts,
tests/veterancy-bounties-runewords.test.ts
```

### 4.2 НЕ са мои (арт / Gemini / забранени)
```
src/doll.ts, src/doll-layers.json, src/doll-anchors.json, src/doll-fit-art.json,
src/townui.ts, src/townicons.ts, src/townstyle.css, src/heroui.ts, src/style.css,
src/paperdoll.ts, src/render.ts,
public/doll-test.html, public/townart/** (вкл. doll-new, doll-test/kit.json),
public/itemicons/**,
tools/check-doll-fit.mjs, tools/fit-doll-layers.mjs, tools/migrate-doll-base-layers.mjs,
tools/restore-doll-base-layers.mjs, tools/doll-*.py, tools/gen-art-wave3.py,
tools/gen-item-icons.py,
tests/doll.test.ts, tests/shop-equip-paperdoll.test.ts,
HANDOFF.md
```

> Гранични: `src/townicons.ts` е в „арт“ списъка на задачата, но **не** е в забранения списък на ограниченията. Препоръка: да го пипне Gemini заедно с `doll.ts`/`townui.ts`, за да не си разменяме конфликти; ако той не го направи, аз мога да махна само `'gloves'` от типа/масива/case-а (3 места) като отделен комит.
