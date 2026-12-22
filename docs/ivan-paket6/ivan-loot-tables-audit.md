# Thornvael — одит loot таблици (пакет 6, задача 86): drop шансове, рядкост, празни таблици, дубли, P0 gear пул изтичане

- Дата: 2026-12-22
- HEAD: `9d1896a` (проверено с `git rev-parse --short HEAD` в лекото копие `~/workspace/thornvael-q52/thornvael`). Файлове са изваждани само с `git show HEAD:<path>`. Не е клонирано, не е push-вано, нищо не е публикувано, нищо не е вкарано в играта. Всичко по-долу е доклад и предложение за одобрение.
- Проверено: предишният одит `ivan-loot-audit.md` (пакет 5, задача 30) е прочетен цял; код на HEAD — `src/sim/data.ts` (`installData`), `src/sim/items.ts` (`setItems`, `rollLoot`, `rollLootTier`, `LOOT_RULES`, `lootTierRange`), `src/sim/hero.ts` (`evaluateQualityHierarchy`, `dropLoot`, `QUALITY_BASE_DIVISORS/BIAS/FACTORS`), `src/sim/affixes.ts` (43 built-in uniques, JSON конверсия), `src/sim/sets.ts` (27 core части, JSON сетове), `src/sim/town.ts` (`isUniqueItem`, `isSetPiece`, gamble, `rollStock`), `src/sim/item-types.ts` (`Ik`, `wearMaskForCls`, `ItemDef`), `src/sidequests-rewards.ts`; данни — `public/data/items.json` (176), `public/data/content/uniques.json` + `uniques-2.json` + `uniques-3.json` (129), `uniques-act1-chronicle.json` (5), `item-sets.json` + `item-sets-2.json` (20 сета, 74 части), четирите `side-quests*.json` (103 куеста). Бройките са преизчислени програмно от тези файлове и сверени с предишния одит — съвпадат.
- Не проверено: не е играно. Тестове са четени през предишния одит, не са пускани. Шансовете са изчислени от формулите, не измерени в жива игра. Не е проверено кои monster tier-ове реално стоят на всяка карта (затова „акт" по-долу е през monsterTier правилата, не по карти), дали има други извиквания на `setItems` извън `installData`, и дали огледалните куест награди се дават веднъж или два пъти на живо.

## Структура

Направено (потвърждение на P0 от кода + нови разрези) → липсва (празни/тънки клетки, дубли, act gate дупки) → чака решение (конкретен план за поправка на P0 с числа преди/след, само предложение).

---

## 1. Направено

### 1.1 Вече установено в пакет 5 — не е правено втори път

От `ivan-loot-audit.md` (задача 30) се приема за установено и тук само се сверява, не се преоткрива:

- **P0**: `rollLoot` пуловете се пълнят без филтър по рядкост; gear пулът съдържа core сет частите и built-in uniques. Tier 4: 38.1% unique като база, tier 3: 31.1% set, tier 5: 36.0% unique + 16.0% set.
- Истинските шансове от йерархията при MF 0, monster tier = item tier, Normal: unique 0.250%, set 0.623%, rare 0.991%, magic 2.886%, normal 95.249% на gear pick (делители 400/160/100/34).
- Tier таваните по вид враг не растат с акта (Warrior/Gnoll до tier 2, Archer/Imp до 3, Mage до 4, Golem до 5); расте само подът.
- Празни клетки: potion tier 2 и 5, learn tier 1; fallback-ът събира всички tier-и 1..hi равномерно.
- `uniq-sera-bone-saw` е награда в два куеста; 8 куеста с огледални `reward`/`steps` записи; `uniq-watchmans-arming-sword` не е награда никъде и не е в drop пула.
- Мъртви данни: `vendor-stock.json` (264 записа, изрично не се зарежда), `base-items.json` (150, почти не се ползва), `item-flavor.json` (238, не се чете от runtime); flavor/inspect на uniques-2/3 не стига до runtime.
- Tier 5 значи „unique" за цена и магазин (`isUniqueItem` по tier), обикновен tier 5 се продава за 3187 gold, повече от tier 5 set част (1875).
- 172 uniques в drop пула (43 built-in + 129 JSON), 101 set части (27 core + 74 JSON); коментарите в кода казват 180/112 и са грешни. Ефективният tier на JSON unique е `act`, 9 предмета декларират tier 5 при act 4.
- `tests/loot-audit.test.ts` мери измислен модел (зонови 35/42/48/55%), не `LOOT_RULES`; числата му не описват играта.

### 1.2 P0 потвърден директно от кода на HEAD, ред по ред

Веригата е три стъпки, всяка без филтър по рядкост:

1. **Регистърът смесва бази и артефакти** — `src/sim/data.ts:206`, в `installData`:
   `setItems([...parsed, ...ALL_SET_ITEMS, ...UNIQUE_ARTIFACTS])` — 176 предмета от `items.json` + 27 core set части + 43 built-in uniques = 246 в `ITEMS`. JSON uniques (129) и JSON set части (74) не влизат в регистъра.
2. **Пуловете се пълнят от целия регистър** — `src/sim/items.ts:760–770`, `setItems`: `POOL[d.kind][d.tier].push(id)` за всеки от 246-те, само по `kind` и `tier`. Няма проверка на `rarity`, `set`, име или произход. Същата нефилтрирана логика се повтаря и в защитния rebuild в `rollLoot` (`items.ts:796–803`).
3. **`rollLoot` избира равномерно от клетката** — `items.ts:792–819`: категория 55% gear / 25% potion / 20% learn (ред 794), tier с линейни тежести (ред 795, `rollLootTier` 777–786), после `pool[rnd(pool.length)]` (ред 818). Единственият филтър е class маската за gear (редове 804–809) — тя стеснява клетката, но не маха артефактите от нея.

После `dropLoot` (`src/sim/hero.ts:2180–2195`) подава избрания `baseItemId` на `evaluateQualityHierarchy` (`hero.ts:1860–2042`). Ако йерархията не даде unique/set (при MF 0 това е 99.13% от gear pick-овете), предметът в торбата е самата база: при quality normal директно id-то на unique/set предмета (редове 2296–2325: instance се създава само за magic/rare/unique/set, normal минава като сурово id), при magic/rare — instance върху unique/set дефиницията с добавени affix-и. Тоест изтичането не е само „име и цена": играчът получава статистиките на артефакта, а при magic/rare рол — артефакт плюс affix-и отгоре.

**Ново уточнение спрямо пакет 5, важно за поправката:** 43-те built-in uniques нямат поле `rarity` (0 срещания в `UNIQUE_ARTIFACTS`, `affixes.ts:341–575`) и нямат `act`; 27-те core set части нямат нито `rarity`, нито `set` (0 срещания в core частта на `sets.ts`). Полета `rarity: 'unique'`/`rarity: 'set'` имат само JSON артефактите (`affixes.ts:834`, `sets.ts:1111–1112`) — точно тези, които не са в регистъра и не изтичат. Затова предложението от пакет 5 „пуловете да се пълнят само от предмети без изрична рядкост unique/set" само по себе си **няма да спре нищо**: филтърът ще пропусне всички 70 изтичащи предмета, защото те нямат какво да се филтрира. Магазинът и gamble-ът се справят по друг начин — по име: `UNIQUE_NAMES` в `town.ts:230`, `isUniqueItem` на `town.ts:232–234`, `isSetPiece`/`isSetItem` на `town.ts:237`. Планът в раздел 3 е съобразен с това.

### 1.3 Преизчислена на ръка клетка: warrior, gear tier 4

Клетката gear/tier 4 без class филтър: 24 обикновени + 2 core set + 16 built-in unique = 42 (38.1% unique, 4.8% set — съвпада с пакет 5). С warrior маска (`wearMaskForCls(0) = 1`, `item-types.ts:38`) клетката е 31 предмета: 19 обикновени, 1 set, 11 unique.

- P(базата е unique) = 11/31 = **35.5%** на gear pick tier 4 за warrior.
- Йерархията заменя базата само при unique (0.250%) или set (0.623%) рол. В останалите 99.127% базата остава.
- P(крайният предмет носи unique дефиниция) ≈ 35.5% × 99.127% + 0.250% ≈ **35.4%**.
- След изчистване на пула: **0.250%**. Съотношението е около **142 пъти**.
- Set страната на същата клетка: 1/31 = 3.2% база, крайно ≈ 3.8% с йерархията, след поправка 0.623% (около 6 пъти).

Същата сметка по tier (без class филтър, MF 0, monster tier = item tier; „преди" = краен предмет с unique/set дефиниция, „след" = само йерархията):

| Gear tier | Unique преди | Unique след | Set преди | Set след |
|---:|---:|---:|---:|---:|
| 1 | 0.25% | 0.250% | 10.06% | 0.623% |
| 2 | 13.47% | 0.250% | 3.93% | 0.623% |
| 3 | 11.26% | 0.250% | 31.46% | 0.623% |
| 4 | 38.01% | 0.250% | 5.34% | 0.623% |
| 5 | 35.94% | 0.250% | 16.48% | 0.623% |

По клас (class маската не спасява никого; archer = warrior маска, necromancer = mage маска, защото built-in/core нямат archer/necro битове):

| Герой | Tier 1 U/S | Tier 2 U/S | Tier 3 U/S | Tier 4 U/S | Tier 5 U/S |
|---|---|---|---|---|---|
| warrior / archer | 0% / 12.5% (n=16) | 13.0% / 4.3% (n=23) | 12.1% / 24.2% (n=33) | 35.5% / 3.2% (n=31) | 39.4% / 12.1% (n=33) |
| mage / necromancer | 0% / 12.5% (n=16) | 13.6% / 4.5% (n=22) | 11.1% / 29.6% (n=27) | 36.0% / 4.0% (n=25) | 37.9% / 13.8% (n=29) |

Превод на убийство, Act 1: Gnoll (22% drop, tier 1–2 с тежести 2:1, gear 55%) дава gear pick на 12.1% от убийствата. Unique дефиниция от изтичането: 12.1% × (⅔×0% + ⅓×13.3%) ≈ **0.54% на убийство, около 1 на 186 Gnoll-а при MF 0**, без нито един успешен unique рол. Set дефиниция: 12.1% × (⅔×9.5% + ⅓×3.3%) ≈ **0.90% на убийство, 1 на 111**. След поправка: unique 12.1% × 0.250% ≈ 0.030% (1 на ~3300), set 0.075% (1 на ~1330).

Golem (64% drop, tier 3–5 тежести 3:2:1): unique дефиниция от пула ≈ 64% × 55% × (½×11.1% + ⅓×38.1% + ⅙×36.0%) ≈ **8.5% на убийство** — всеки дванайсети golem носи unique, преди йерархията изобщо да се търкаля.

### 1.4 Втори канал, който пакет 5 не е разгледал: `fallbackBuiltin` в йерархията

Дори след изчистване на пула йерархията има собствено изтичане на tier/акт, в `evaluateQualityHierarchy`:

- Unique страната (`hero.ts:1917–1927`): ако точната slot+tier клетка е непразна, но в нея няма built-in unique, кодът **добавя първия built-in unique от същия слот, без значение от tier**, начело на списъка. Act проверка има (`a.act === undefined || a.act <= monsterTier`, ред 1921), но built-in нямат `act`, така че винаги минават. Изборът после е равномерен (ред 1933): вмъкнатият предмет се пада с вероятност 1/(n+1), където n е размерът на точната клетка.
  - Конкретен пример: amulet tier 1 има точно 1 unique в цялата игра — `Widow's Loom-Weight` (`uniq-morvessa-spindle`, act 1). Първият built-in amulet в реда на `UNIQUE_ARTIFACTS` е `Talisman of the Prismatic Loom`, **tier 5**. Успешен unique рол върху amulet tier 1 база в Act 1 дава 50% tier 5 артефакт и 50% предвидения act 1 предмет.
- Set страната (`hero.ts:1969–1977`): същото, без дори act проверка (сетовете нямат act изобщо). Ring tier 1 точната клетка е 1 JSON част (`Unpaid-Lien Knuckle Band`); първият core ring е `Boreal Frost-Weaver's Band`, tier 3 — 50% tier 3 set част от tier 1 база.
- Ако точната клетка е празна, fallback-ът е всички uniques/set части от слота, от всеки tier (`hero.ts:1928–1930`, `1965–1968`) — за JSON uniques act gate-ът важи, за built-in и за всички сетове не.

Това е отделен дефект от P0: той не заобикаля рядкостта (unique ролът трябва да успее), но заобикаля tier и акт прогресията и изкривява разпределението към първия built-in/core предмет от всеки слот. `usedFallback` телеметрията (E4, редове 1912–1914) го маркира, но не го спира.

---

## 2. Липсва

### 2.1 Празни и почти празни таблици, систематично

**Категория × tier (runtime пулът `POOL[cat][tier]`, това е, което `rollLoot` реално вижда):**

| Категория | Tier 1 | Tier 2 | Tier 3 | Tier 4 | Tier 5 |
|---|---:|---:|---:|---:|---:|
| gear (0) | 21 | 30 | 45 | 42 | 50 |
| potion (1) | 2 | **0** | 2 | 4 | **0** |
| learn (2) | **0** | 11 | 18 | 15 | 6 |

Gear клетките изглеждат пълни само заради изтичането: обикновените бази са 19/25/26/24/24. Potion и learn са само от `items.json` и дупките са истински: potion tier 2 и 5 са празни, learn tier 1 е празна, potion tier 1 и 3 имат по 2 предмета (Healing/Mana Draught и Greater вариантите им), potion tier 4 има 4 — и четирите са еликсири за атрибут (Elixir of Body/Agility/Mind/Spirit, постоянен +1).

**Какво прави fallback-ът** (`items.ts:810–817`): при празна клетка събира всички предмети от категорията с tier 1..hi **равномерно по предмет**, без tier тежестите; ако и това е празно — potion tier 1; ако и то е празно — id 0. Последици с числа:

- **Еликсири от trash**: potion категорията е 25% от всеки pick. При диапазон tier 2–4 (Mage) еликсирът е 41.7% от potion категорията (tier 4 директно ⅙ + tier 2 fallback ½ × 4/8), тоест 10.4% от всеки pick и **2.7% на Mage убийство** (26% drop). При Golem (tier 3–5) пак 41.7% от potion категорията, **6.7% на убийство** (64% drop). При act boss втория pick (tier 4–5, без forceGear) еликсирът е 83.3% от potion категорията, 20.8% от pick-а. Постоянен +1 атрибут не бива да е най-честият „potion" в късната игра.
- **Learn нагоре**: learn рол tier 1 при hi=2 дава равномерно един от 11-те tier 2 scroll-а; при hi=3 — един от 29 предмета tier 2–3, включително tier 3 scroll от tier 1 рол. При hi=1 (само Hero правилото, 0% drop, и теоретично tier заключен диапазон) learn категорията пада чак до Healing/Mana Draught — категорията 55/25/20 се чупи тихо.
- **Potion надолу**: potion рол tier 5 при hi=5 дава равномерно един от 8-те отвари tier 1–4, включително tier 1 Healing Draught с 12.5% от potion категорията в най-късната зона.

**Gear слот × tier (runtime / само обикновени бази):** нито една клетка не е празна, но тънките обикновени клетки се прикриват от артефактите:

| Слот | T1 | T2 | T3 | T4 | T5 |
|---|---|---|---|---|---|
| weapon | 8 (8) | 10 (8) | 12 (8) | 11 (9) | 16 (8) |
| shield | 2 (2) | 2 (2) | 7 (4) | 4 (2) | 3 (2) |
| helm | 3 (2) | 3 (2) | 7 (3) | 5 (2) | 7 (3) |
| armor | 2 (2) | 4 (3) | 6 (3) | 8 (3) | 7 (3) |
| boots | 2 (1) | 2 (2) | 4 (2) | 4 (2) | 7 (3) |
| ring | 2 (2) | 5 (4) | 3 (2) | 6 (4) | 5 (3) |
| amulet | 2 (2) | 4 (4) | 6 (4) | 4 (2) | 5 (2) |

След изчистване на пула shield/helm/armor/boots/amulet на повечето tier-и ще са клетки от 2–3 бази, а boots tier 1 е 1 предмет (Sandals) за всички класове. По слот×tier×клас (warrior/mage маска) 51 от 70 клетки имат ≤2 обикновени предмета; shield е най-тънък: всеки tier има точно 1 warrior и 1 mage база (Wooden Buckler/Novice Glass Focus на tier 1 до Aegis of the Citadel/Eye of the Cosmos на tier 5). Това не е бъг, но означава силно повторение на едни и същи бази след поправката на P0 — добре е да се знае предварително, не да се открие като „играта стана еднообразна".

**Unique слот × tier (всички 172, ефективен tier = act за JSON):** празни клетки няма, клетки с 1 предмет са четири, поименно: shield tier 5 — `Bastion of the Sunlit Oath`; boots tier 3 — `Reef-Walker Boots` (`uniq-salt-spray-striders`, act 3); ring tier 2 — `Band of the Frugal Hermit`; amulet tier 1 — `Widow's Loom-Weight`. При тънка клетка същият предмет пада при всеки успешен рол за този слот+tier, а `fallbackBuiltin` (1.4) добавя втори, чужд по tier кандидат.

**Set слот × tier (всички 101 части):** празни клетки — shield tier 1, ring tier 4, ring tier 5, amulet tier 2, amulet tier 4. Клетки с 1 част: shield tier 4 (`Smoked-Brass Censer Focus`), boots tier 1 (`Alder Vanguard's Striders`), boots tier 2 (`Gravel-Bar Waders`), boots tier 4 (`Salt-Pitted War Greaves`), ring tier 1 (`Unpaid-Lien Knuckle Band`), ring tier 2 (`Corroded Galley-Master Signet`), ring tier 3 (`Boreal Frost-Weaver's Band`), amulet tier 3 (`Heart of Cinders`). Ring сет части са 3 общо за цялата игра, amulet 6; set рол върху ring/amulet tier 4–5 база винаги отива на fallback от друг tier.

### 2.2 Дубли — поименно

**Един и същи предмет като награда в два различни куеста (1):**
- `uniq-sera-bone-saw` („Healer Sera's Amputation Saw", act 3) — `sq13-the-triage-wagon` и `sq72-chapel-linen-bales`, и двата act 3. Допълнително предметът е и в drop пула (`uniques.json`, act 3), тоест има три канала, а `drop_from: 'quest'` никога не съвпада с monster family, така че targeted farm логиката го игнорира. Играч с двата куеста получава два пъти същия „уникален" предмет, плюс може да му падне трети от дроп.

**Огледални записи в един куест (8)** — същата награда в `reward.item` и в последната стъпка `steps[].reward.item`; дали runtime дава веднъж или два пъти не е проверено на живо:
`sq07-the-canyon-audit` → `uniq-bram-axle-shield`; `sq08-rubbings-in-blood` → `uniq-wardstone-shard-focus`; `sq09-the-bitter-well` → `uniq-alkali-canteen-amulet`; `sq11-canopic-tar` → `uniq-embalmer-linen-robe`; `sq50-peat-spade-salvage` → `uniq-alder-flatbow`; `sq51-cellar-tally-books` → `uniq-leaden-parish-amulet`; `sq54-sleet-cairn-oil` → `uniq-copper-grounding-ring`; `sq60-iron-for-the-muster` → `uniq-flintbound-cuirass`.

**Куест награди, които са и в drop пула (15 от 19 различни):** всички освен четирите chronicle (`uniq-alder-flatbow`, `uniq-leaden-parish-amulet`, `uniq-copper-grounding-ring`, `uniq-flintbound-cuirass`, които са quest-only по дизайн). Останалите 15 — bram-axle-shield, wardstone-shard-focus, alkali-canteen-amulet, embalmer-linen-robe, sera-bone-saw, riverlock-sluice-crank, drowned-choir-bell, baron-embezzled-signet, rowan-siege-helm, anvilmaw-slag-maul, threshold-scales-ring, vesperion-organ-pipe, granary-tithe-seal, malrik-unforgiven-tome, first-watch-archon — могат да паднат и от йерархията, така че куестът не е единственият им източник. Това може да е приемливо, но „quest unique" в момента значи само chronicle четворката.

**Предмети в няколко пула едновременно (структурният дубъл зад P0):**
- 43 built-in uniques: gear пул (изтичане) + йерархия unique + gamble unique (0.2%, `town.ts:664–677`). Магазинът ги изключва по име. Пълен списък по tier в приложението.
- 27 core set части: gear пул (изтичане) + йерархия set + gamble set (0.8%, `town.ts:679–692`) + магазин — `rollStock` ги включва в `byTier` пула на рафта (`town.ts:1098–1104`), така че core set част може да се купи като обикновена стока извън 1% set слота на Hard (`town.ts:1123–1124`), и дори да получи magic/rare affix-и на рафта (редове 1140–1149). Пълен списък в приложението.
- 129 JSON uniques и 74 JSON set части: само йерархията (+ куест за 15-те по-горе). Нямат id в регистъра, затова gamble/магазин/пул не ги виждат. Асиметрията от пакет 5 остава: 70 артефакта имат 3–4 канала, 203 имат 1.

**Дубли, които ги няма (проверено програмно):** няма сблъсъци на имена между обикновени бази, built-in uniques, core set части, JSON uniques и JSON set части (важно, защото `itemId` търси по име); няма дублирани id-та в JSON uniques; няма дублирани имена на set части. Преизползване на база е често, но не е дубъл на предмет: 41 бази носят по 2–4 JSON uniques (най-много `Chiseled Quartz Focus` ×4; `Willow Wand`, `Ash Shortbow`, `Spiked Cudgel`, `Heavy Morningstar`, `Tracker Treads`, `Recurve Bow`, `Flamberge`, `Hardened Brigandine`, `Eye of the Cosmos`, `Windpiercer Greatbow` по ×3), а 14 бази носят по 2–3 JSON set части (`Hardened Brigandine`, `Star Robe`, `Weaver Robe` по ×3). Следствие: uniques от една база споделят слот/tier/клас и се различават само по mods — при тънките клетки това усилва усещането за повторение.

### 2.3 Рядкост по tier/акт и къде act gate липсва

Разпределение на артефактите: JSON uniques по act — act 1: 28, act 2: 30, act 3: 30, act 4: 41 (ефективен tier = act, така че JSON няма tier 5); built-in по tier — tier 2: 4, tier 3: 5, tier 4: 16, tier 5: 18, без act. Set части по tier — 1: 11, 2: 20, 3: 32, 4: 17, 5: 21, без act. Тоест късната рядкост е концентрирана: всички 18 tier 5 uniques са built-in без act, а act 4 JSON пулът (41) е най-големият.

Act gate по канали:

| Канал | Unique gate | Set gate |
|---|---|---|
| Gear пул (P0 изтичане) | няма — tier 5 unique пада от tier 5 клетка, която Golem отваря във всяка зона с golem-и, а tier 4 от Mage навсякъде | няма — tier 3 клетката е 31.1% set още в Act 1–2 зони с Archer/Imp |
| Йерархия, точна клетка | JSON: `act <= monsterTier` (`hero.ts:1903`); built-in: няма act, винаги минава | няма изобщо (`hero.ts:1961` филтрира само по клас) |
| Йерархия, `fallbackBuiltin` | няма tier ограничение, act проверка е празна за built-in (`hero.ts:1920–1924`) | няма (`hero.ts:1973–1976`) |
| Йерархия, празна клетка → слот fallback | JSON gate важи, built-in не; tier може да е нагоре | няма |
| Act boss гаранция | `tier >= 4` + същия половинчат act gate (`hero.ts:2205–2207`); built-in tier 5 може да е наградата на act 1 бос Morvessa | — |
| Gamble | няма act/tier ограничение, само клас и по избор слот (`town.ts:667–671`); tier 5 unique се печели в Act 1 град | няма (`town.ts:682–686`) |
| Магазин | uniques изключени по име и по tier 5 етикет | core части на рафта по tier на града, без act понятие |
| Куест награди | фиксирани по act на куеста — единственият чист канал | — |

Обобщение: act gate съществува само за 129-те JSON uniques и само вътре в йерархията. Всичко останало — 43 built-in uniques, 101 set части, gamble, пулът — няма акт ограничение. Tier диапазонът на вида враг е единствената спирачка, а той не расте с акта (пакет 5, находка 3), така че спирачката е една и съща в Act 1 и Act 4.

---

## 3. Чака решение — конкретен план за поправка на P0 (само предложение)

### 3.1 Самата поправка: две части, и двете нужни

**Част А — пулът се пълни само от обикновени бази.** Най-чистият вариант е регистърът и пулът да се разделят в `installData`/`setItems`: `ITEMS` остава 246 (нужен е за `itemId` по име, магазин, gamble, куест награди), но `POOL` се пълни само от 176-те предмета от `items.json`. Практически: `setItems(defs, poolDefs = defs)` и извикване `setItems([...parsed, ...ALL_SET_ITEMS, ...UNIQUE_ARTIFACTS], parsed)` в `data.ts:206`, плюс същата логика в защитния rebuild в `rollLoot` (`items.ts:796–803`) — или rebuild-ът да се махне, ако пулът винаги се строи в `setItems`. Алтернативата „филтър по `rarity`" работи само заедно с част Б и е по-крехка (нов артефакт без `rarity` поле пак ще изтече); разделението по произход не зависи от полета.

**Част Б — артефактите получават честни метаданни.** 43-те built-in uniques да получат `rarity: 'unique'` и `act` (предложение: act = min(tier, 4), тоест tier 5 → act 4, tier 4 → act 4 или 3 по преценка на екипа), 27-те core set части — `rarity: 'set'`, `set: <id на сета>` и act по tier на частта. Това не е нужно за част А, но е нужно за: act gate в йерархията и gamble да спре да е половинчат, `itemRarity`/`isUniqueItem` да не разчитат на tier 5 етикета и списък с имена, и бъдещи филтри да работят. Без част Б `fallbackBuiltin` (1.4) остава отворен.

**Част В — `fallbackBuiltin` да се ограничи или махне.** Ако целта му е built-in uniques да не изчезнат от дропа, когато точната клетка е само JSON, ограничението трябва да е: същия слот, tier в [baseTier−1, baseTier+1] и act ≤ monsterTier. Иначе amulet tier 1 → 50% tier 5 остава и след поправката на P0. Същото за set страната. Това е отделно решение от P0, но е в същите редове код.

**Регресионен тест (предложение):** тест, който след `installData` проверява, че нито един предмет от `UNIQUE_ARTIFACTS`/`ALL_SET_ITEMS` не се връща от `rollLoot` при много seeded рола за всеки диапазон tier 1–5 и всеки клас, и че gear клетките са 19/25/26/24/24. Плюс поправка на `tests/loot-audit.test.ts` да ползва `LOOT_RULES` (пакет 5, предложение 2), иначе тестът пак няма да хване регресия.

### 3.2 Очакван ефект върху шансовете, числа преди/след

Само част А, без промяна на делителите, MF 0, Normal, monster tier = item tier:

| Показател | Преди (сега) | След част А |
|---|---:|---:|
| Unique дефиниция на gear pick tier 4 | 38.01% | 0.250% |
| Unique дефиниция на gear pick tier 5 | 35.94% | 0.250% |
| Set дефиниция на gear pick tier 3 | 31.46% | 0.623% |
| Set дефиниция на gear pick tier 1 | 10.06% | 0.623% |
| Unique на Gnoll убийство, Act 1 | ~0.54% (1/186) | ~0.030% (1/3300) |
| Set на Gnoll убийство, Act 1 | ~0.90% (1/111) | ~0.075% (1/1330) |
| Unique на Golem убийство | ~8.5% (1/12) | ~0.09% (1/1140, при същите допускания) |
| Очаквана продажна стойност на gear pick tier 3 / tier 4 | ~478 / ~1314 gold (пакет 5) | 243 / 840 gold |

Тоест поправката сама по себе си прави играта драстично по-стисната: unique от обикновен враг става събитие на хиляди убийства. Това е честната цена на сегашните делители и трябва да е съзнателно решение, не страничен ефект.

### 3.3 Ако екипът иска unique да се вижда — примерна рекалибрация (за симулация, не за вкарване)

Цел: normal gear pick при MF 0 — unique 0.5%, set 1.0%, rare 2.0%, magic ~6.9%. Това е делители **200/100/50/14** вместо 400/160/100/34. Точни вероятности: unique 0.500%, set 0.995%, rare 1.970%, magic 6.895%, normal 89.640%. На Gnoll убийство това е unique ~0.061% (1/1650), set ~0.12% (1/830) — все още рядко, но видимо при фарм.

Внимание: bias-ът по ранг е абсолютен (`hero.ts:1739–1742`: boss −160/−100/−60/−20) и при новите делители boss делителите стават 40/0/−10/−6, тоест set е гарантиран след неуспешен unique рол (делител се реже до 1, `hero.ts:1771–1774`). Bias-ът трябва да се преизчисли заедно с делителите — примерно наполовина (champion 30/20/12/4, elite 50/35/20/6, superUnique 60/40/25/8, boss 80/50/30/10), което дава boss gear pick: unique 0.833%, set 1.983%, rare 4.859%, magic 23.081% при MF 0, преди quality floor-а. Числата са отправна точка за симулация от екипа, не готова рецепта.

### 3.4 Ред на работа и решения, които чакат екипа

1. **Решение:** приема ли се, че P0 е пропуск и пулът се изчиства (част А), въпреки че unique става ~100 пъти по-рядък от trash?
2. **Решение:** целеви шансове след изчистването — сегашните делители (unique 1/3300 Gnoll убийства) или рекалибрация като 3.3?
3. **Решение:** act за built-in uniques и сетове (част Б) и съдбата на `fallbackBuiltin` (част В).
4. После, извън P0: празните potion/learn клетки и еликсирите в potion категорията (2.1); `uniq-sera-bone-saw` замяна в единия куест и тест за огледалните награди (2.2); tier 5 ≠ unique етикет; коментарите 180/112 → 172/101.

Нищо от това не е вкарано. Числата и текстовете влизат само след одобрение, от екипа.

---

## Приложение: 70-те предмета, които изтичат в gear пула, поименно

**Built-in uniques (43)** — gear пул + йерархия + gamble:
- Tier 2 (4): Cleaver of the Bog Troll (Weapon), Pyre-Branch of the Ash-Witch (Weapon), Hood of the Raven Scout (Helm), Band of the Frugal Hermit (Ring).
- Tier 3 (5): Spiked Targe of Redmarsh (Shield), Juggernaut's Ribcage (Armor), Mirror of the Astral Veil (Shield), Whispering Dirk of the Fen-Strider (Weapon), Amulet of the Blood Altar (Amulet).
- Tier 4 (16): Signet of the Astral Well (Ring), Cowl of the Pale Stalker (Helm), Dune-Strider's Treads (Boots), Glacial Shard of the First Frost (Weapon), Blood-Drinker's Crescent (Weapon), Aegis of the Sunken Citadel (Shield), Girdle of Giants (Armor), Visor of the Ashen Vanguard (Helm), Tower of the Iron Line (Shield), Greaves of the Mountain Ram (Boots), Band of the Bloodbound Berserker (Ring), Diadem of the Tempest Eye (Helm), Shroud of the Glacial Hermit (Armor), Spark-Catcher's Pendant (Amulet), Eye of the Obsidian Wyrm (Amulet), Jerkin of the Weeping Willow (Armor).
- Tier 5 (18): Sovereign's Gilded Crest (Helm), Bastion of the Sunlit Oath (Shield), Zephyr-Bough of the Tempest (Weapon), Colossus of the Fallen Dynasty (Weapon), Mantle of the Storm-Caller (Armor), Caduceus of the Dawn-Bearer (Weapon), Talisman of the Prismatic Loom (Amulet), Crown of the Primordial Ages (Helm), Hammer of the Earth-Breaker (Weapon), Boots of the Shadow-Dancer (Boots), Obsidian Doom-Maul (Weapon), Bulwark of the Unbroken Realm (Armor), Heart of the Ironhide Warlord (Amulet), Scepter of the Howling Void (Weapon), Signet of the Astral Singularity (Ring), Slippers of the Spring Rain (Boots), Ghost-Strider's Treads (Boots), Loop of the Prismatic Spiral (Ring).

**Core set части (27)** — gear пул + йерархия + gamble + магазин:
- Tier 1 (2): Alder Vanguard's Sallet (Helm), Alder Vanguard's Striders (Boots).
- Tier 2 (1): Alder Vanguard's Brigandine (Armor).
- Tier 3 (14): Iron Warden's Visor (Helm), Iron Warden's Tower (Shield), Iron Warden's Hauberk (Armor), Iron Warden's Greaves (Boots), Ember-Weaver's Focus (Weapon), Robe of the Blazing Core (Armor), Heart of Cinders (Amulet), Shadow-Stalker's Cowl (Helm), Boots of the Mist-Strider (Boots), Redmarsh Reaver's Cleaver (Weapon), Redmarsh Reaver's Visage (Helm), Boreal Frost-Weaver's Wand (Weapon), Boreal Frost-Weaver's Circlet (Helm), Boreal Frost-Weaver's Band (Ring).
- Tier 4 (2): Redmarsh Reaver's Hauberk (Armor), Boreal Frost-Weaver's Robe (Armor).
- Tier 5 (8): Crown-Forged Greatmaul (Weapon), Crown-Forged Great-Helm (Helm), Crown-Forged Full Plate (Armor), Crown-Forged Greaves (Boots), Astral Sovereign's Spire (Weapon), Astral Sovereign's Diadem (Helm), Astral Sovereign's Robes (Armor), Astral Sovereign's Eye (Amulet).
