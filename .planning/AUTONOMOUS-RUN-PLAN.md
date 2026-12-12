# Автономен нощен пробег — план и правила (2026-12-08)

Цел: всяка нощ да се затваря по една–две вълни от `MASTER-QUEUE.md`, без намеса
на собственика и без да се пипат арт файловете на Gemini.

## Правила (твърди)

1. **Една вълна = един агент.** Диагноза първо, после код, зелен чек, комит само на
   своите файлове поименно. Никога `git add -A` / `git add .`.
2. **Никакъв `npm run build`** (генерира `chapter1-manifest.json` с чужди арт промени).
3. **Граници на файловете:** мои са `src/sim/**`, `src/campaign*`, `src/sidequests*`,
   `src/worlds/act{2,3,4}-world.map.json`, `public/data/content/**`, `tests/**`.
   **Чужди (не се пипат изобщо):** `public/townart/**`, `public/itemicons/**`,
   `src/render.ts`, `src/heroui.ts`, `src/style.css`, `src/townstyle.css`,
   `src/paperdoll.ts`, `src/townui.ts`, `src/doll*`, `src/doll-layers.json`,
   `src/doll-anchors.json`, `public/doll-test.html`, `HANDOFF.md`.
4. **Бюджет:** месечният лимит е 100%, 1% ≈ $1. Дневен твърд таван 5%. Партида =
   1–2 вълни. След всяка вълна се записва приносът в дневника по-долу; при 2 вълни
   се спира независимо от всичко. Проверка за темп: ако `M% > ден_от_месеца / 30 × 100`,
   се спира веднага и се пише бележка за собственика.
5. **Ако една вълна блокира** (нужен е забранен файл или решение на собственика) —
   не се заобикаля: записва се в дневника като блокер и се минава на следващата.
6. **Тестовете не се отслабват и не се трият.** При промяна на число в тест
   (напр. брой възли) се казва изрично защо.

## Опашка (по ред)

| № | Вълна | Обхват | Проверка |
|---|---|---|---|
| 1 | **Акт II: босовете на картата** | `src/worlds/act2-world.map.json` — `lady-selene` (m16), `matriarch-voss` (m19), `gorrathul` (m23) като реални юнити с `bossMods`/`vip`; свързване с `bosses.json` (`mission`), победа при убит бос | vitest: `act2-bosses`, `zone-objectives`, `act2-quests`, `monster-tactical-ai`; `tsc --noEmit` |
| 2 | **Акт II: мъртвите cutscene-и** | `cutscene-scripts.json` — m20/m23 и останалите записи без `mission`/`timing` да се закачат или да се махнат | `cutscene-scripts.test.ts` |
| 3 | **Super-Unique без дубликати** | `src/sim/respawn.ts` + `src/sim/super-uniques.ts` — ръчно поставеното SU (като зонова цел) да не влиза в случайния пул; тест | `monster-tactical-ai.test.ts`, `act2-super-uniques` |
| 4 | **Акт III: куестове + град** | 34 куеста (`act: 3`), `id` на Oakhaven NPC, `npc-dialogues.json`, `tests/act3-quests.test.ts` (по образеца на Акт II) | `act3-quests`, `quest-validate`, `act3-large-maps` |
| 5 | **Акт III: зонови цели** | `act3-world.map.json` — по 1 цел на зона, вързана към реален елит | `zone-objectives`, `act3-large-maps` |
| 6 | **Акт III: босове + cutscene** | m28/m32/m33/m35 дефиниции + 6 cutscene-а | `boss-encounters`, `cutscene-scripts`, `campaign-act3` |
| 7 | **Акт IV: куестове, град, цели** | 33 куеста (`act: 4`), Highcrest NPC `id`, 11 цели | `act4-quests`, `zone-objectives`, `act4-large-maps` |
| 8 | **Акт IV: босове, финали, NG+** | m40/m43/m44/m45/m46 + NG+ проверка | `campaign-act4`, `nightmare-hell`, `campaign-balance` |

**Дневен ред (от 2026-12-10):** задачите са разпределени по дати в
`.planning/MONTH-PLAN.md` (10.12.2026 → 08.01.2027, ~2.9%/ден, 19.5 точки буфер).
Всяка нощ в 00:05 се взима **реда за днешната дата** и се работи, докато той не е готов —
това замества правилото „една вълна на нощ“. Опашката по-долу е източникът на задачите.

Ако днешният ред е изчерпан, не се връщай назад да „полираш“ затворено и не започвай
задачи от следващия ден.

**ПРИОРИТЕТ от 2026-12-09 (решение на собственика):** ръкавиците (`gloves`) се махат
напълно от играта — слот, предмети, магазини, дроп, куестове, wiki, тестове. Планът е в
`.planning/GLOVES-REMOVAL-PLAN.md`. Докато той не е затворен, нощната вълна продължава
**от първата незавършена стъпка на този план**, а не от Акт III. Акт III Вълна 4 се връща
на опашката след него. Арт файловете (`src/doll.ts`, `src/doll-layers.json`, `src/townui.ts`,
`src/townicons.ts`, `src/townstyle.css`) остават на Gemini — ако стъпка иска промяна там,
записва се блокер и се минава на следващата стъпка.

**Добавено 2026-12-09 (между 3 и 4):** Вълна 3б — остарелият „Hexer Saelen“ още стои в `mission-texts.json` (m19), `campaign.json` briefing, `achievements-2.json`,
`codex-entries.json`, `lore-books.json`, `loading-tips.json`, `mission-radio*.json`,
докато босът е `matriarch-voss` (m19) и Lady Selene (m16). Само текстови данни, без `src/**`.

**Диагноза за Акт III (09.12, при спряната Вълна 4):** 34 куеста с `act: 3` —
6 в `side-quests.json`, 7 в `side-quests-2.json`, 10 в `side-quests-3.json`, 11 в
`side-quests-4.json` (последните са в стар формат с имена вместо NPC id-та). Campaign
node-и: `m24`–`m35` (12 зони). Фамилиите в зоните са само `hollow-knight`, `dune-lurker`,
`pale-burrower`, `storm-kite`, `lantern-eel`, `rift-moth`, `ironbark`, `spore-matron`,
`ash-weaver`, `basalt-brute`, по 1–4 юнита на фамилия → при 5–7 kill_count ще трябва и
добавяне на юнити в картата.

**Добавено 2026-12-10 (по график, за слота на B-3 / 13.12):** шлемовете вече
имат слой в играта (`src/sprites/helmets.ts`, `public/sprites/helmets/`, три форми
`kettle`/`great`/`horned`), но геометрията им е процедурна от `tools/gen-helmets.py`.
Собственикът даде реални модели: `castle-guard-01\Castle_Guard_01.fbx` и
`castle-guard-02\Castle_Guard_02.fbx` в `D:\thornvael-assets\mixamo\characters\`
(плюс трети Mixamo модел с меч и щит и отделен шлем). Планът е: нов флаг
`--helmet-from <fbx>` в `tools/render-mixamo.py` (рязане по костта Head, мащаб към
главата на героя, закачане на същата кост), рендер на `kettle` от Guard 01 и `great`
от Guard 02, `horned` остава процедурен; контактен лист за преглед преди подмяна;
`src/render.ts` НЕ се пипа — формите и слотовете остават същите.

**2026-12-10, потвърдено от Арт Директора — новият sprite pipeline:** контрактът е
96×96 клетка (416 кадъра в 2048²), anchor `{x: 0.5, y: 0.85}` за всички, единствен
жив пакер `tools/pack-atlas.py`. Път А (3D → Mesh2Motion → Blender 5.2): Warrior и
после 4-те боса на Акт. Път Б (2D листове, 2–4 посоки): първият враг от Акт I
(Briar Hound / Gnoll). Готово днес: `slice_anim.py` вече е с default 96 px / 0.85,
`--frames 4`, `--crunch` (0/255 алфа + подрязване на маските) — `e5e79c6`;
`render-sprites.py` приема FBX и има `--inspect`, който показва кости, екшъни и
липсващи клипове — `46217a3`. Извод от пробата: рендерът НЕ пипа имена на кости
(играе екшъни по име), значи retarget за Mesh2Motion не е нужен — нужно е износът
да носи 6 именувани клипа. Остава: 30-минутният тест с 4×1 лист от лога.

**2026-12-10, 30-минутният тест е изпълнен (Път Б):** листът беше
`assets/sprites/test-unit/walk_045_4x1.png` (4×1, 1344×756, #00FF00). Резултат след
`slice_anim.py test-unit --frames 4 --crunch`: 8 файла 96×96 (dir 02 + огледален 14),
алфа точно {0,255}, долен ръб на всичките 8 кадъра на ред 81 (0 px подскачане),
силуети 36–39 px широки, без опиране в ръба, зеленият ключ и despill чисти. Два бъга
в инструмента, намерени и поправени в самия тест: рампата на `--crunch` оставяше
алфа 4/12/17 (сега е праг 96 → `9d5877f`), и долната半прозрачна линия вдигаше един
кадър с 1 px (сега `snap_baseline` след crunch → `3b22224`).
**Ограничение:** `pack-atlas.py` иска пълния профил (stand4+walk8+attack4+cast4+
hurt2+die4 = 416 кадъра) и по един `*_m.png` маскa на кадър, затова 4-кадров лист
само с walk НЕ може да се пакетира по дизайн — прегледът е контактен лист в `%TEMP%`,
без пипане на `public/sprites/` и `assets.json`.
**Арт присъда:** четимо на 96 и на 64 px, но има реална междукадрова разлика — щитът
в кадър 1 е чист сребърен, а в кадри 2–4 е с дървен кант; вижда се и на 64 px.
Това е известният дрейф на 2D AI между кадрите, не грешка в рязането.

## Дневник на пробезите

| Дата | Вълни | Комити | Забележка |
|---|---|---|---|
| 2026-12-08 | 1–4б (Акт II съдържание) | `7eeb0ea`, `7574ddd`, `f6cab15`, `407d182`, `52636d5`, `3a7fdf0` | на ръка, с потребителя |
| 2026-12-09 | 2 (cutscene-ите) | `2a795cd` | 4 нови intro-та за m20–m23 (quarry culvert, garrison, fleeing column, Gorrathul); 6-те мъртви act-2 записа махнати като дубликати; нов `act2-cutscenes.test.ts` (23 теста). Едно скоупване в `act2-bosses.test.ts` (6 → само m12–m17), защото броят порасна — документирано в комита |
| 2026-12-09 | 3 (SU без дубликати) | `deec8e6` | `respawn.ts` филтрира по авторските `objective.su`, подадени от `mission-runtime.ts`; засяга и Акт I (`bramblefist-oakhulk`, `pyre-chanter-malgath`). `tests/respawn-super-uniques.test.ts` (4 теста, 60 seeds). Забележка: `mission-runtime.ts` е извън списъка ми, но промяната е 24 реда — само подаване на аргумента |
| 2026-12-09 | 1 (босовете на картата) | `36ed006` | 314→317 юнита: Lady Selene (m16, unit 314, witch-doctor), Matriarch Voss (m19, 315, maggot-swarm), Gorrathul (m23, 316, boss-фамилия, целта преместена от 287). Новият `act2-boss-units.test.ts` (13 теста). m16/m19 пазят SU целта (vekor/khepri) — босът е втори VIP юнит; `phases`/`loot_flavor` от `bosses.json` още не се четат от runtime (нужен `src/**`) |
| 2026-12-10 | 1 (зелено дърво) | `787c9cb`, `fbc2809`, `a945383`, `716cdaf` | Норма 2.88% (M≈27%, 25 дни). Двата червени блока от gloves са затворени: affixes 48→43, art-wave3 187→176 (11 glove икони), manifest регенериран, item-card-rb02 беше CRLF, не грешен файл; text-integration 273→255 / 587→569, wiki uniques 136→129. Пълен `vitest`: 252 файла, 2046 паснали, 1 скипнат. `typecheck` зелен. Допълнително: `tools/make-manifest.mjs` вече пуска в манифеста само файлове, които git следи (72 untracked doll файла даваха 404 при офлайн изтегляне). Остава `check:repo` да е червен заради 341 липсващи провенанса в `assets.json` — арт на собственика, не се пипа |
| 2026-12-10 | 2 (свързване на новите слайдове) | `e746cea` (арт, собственик) + този комит | Трите нови кадъра са в `public/art/slides/` (всички 12 слоуда вече 1344×756). Свързване: `a4-2` → `slide_act4_threshold.jpg`, `ea-2` и `cs_act4_end_order-2` → `slide_ending_a_dawn.jpg`; `ending-b`/`cs_act4_end_ember` вече ползват новия `slide_ending_b_sovereign.jpg`. Нов тест в `ending-slides.test.ts` (файловете съществуват, кадрите в една сцена са различни). Зелено: `ending-slides` + `monsters-and-story` (10 теста), `art-wave3` + `offline` (12), `typecheck`, `validate-all` (107 куеста, 322 диалога) |
| 2026-12-10 | 3 (атлас: връщане на рисувания арт) | `3b09d4a` | Регресия от `38f4e57`: регенерацията на атласа беше подменила елите, къщите, руината, водата и камъка с плоските процедурни форми, защото допусканият атлас никога не е бил правен от `tools/make-terrain.py`. Сега всичко извън трева/пръст/блато се взима байт-в-байт от `art-src/terrain-legacy.png`; авторските 8 варианта остават. `make-terrain --check` зелен, `vitest` 252 файла / 2048 паснали / 1 скипнат, `typecheck` зелен, визуална проверка 1280×720 без грешки. Новите 4 пропса са в `public/objects/` с `license: own` |
| 2026-12-10 | 4 (кодекс: Кинематики) | `85dea56` | Нов таб `Cinematics` в кодекса: пълен списък от `ALL_STORY_SEQUENCES`, отметка „гледано“ през `thornvael_story_watched_v1`, повторно пускане през `openStorySlideshowModal`, заключени до прогрес. Нов `tests/codex-cinematics.test.ts` (3 теста). Зелено: 4 файла / 23 теста, `typecheck`, `validate-all` (107 куеста, 322 диалога) |
| 2026-12-10 | 5 (Акт II: phases + loot_flavor) | `b1d4c26` | `bosses.json` вече се чете: `bossPhaseAtHp()` връща пресечения праг, `updateBossRuntime()` дава реплика/taunt, Haste, Shield, телеграф и начален удар при всяка нова фаза; `loot_flavor` влиза в drop лога и тоста при смърт. Нов `tests/boss-content.test.ts` (113 реда). Зелено: 3 файла / 33 теста, `typecheck`, `validate-all`. Остава неконсумиран `special_callouts` |
| 2026-12-10 | 6 (връщане на зеления Deploy) | `49c7c3c`, `ef3653f`, `a93495f` | Сайтът стоеше на билда от 07.12, защото CI и Deploy падаха. Причина 1 (моя, `34e8b26`): изострянето занули алфата под 50, но `*-mask.png` останаха стари → `check:atlases` даваше „mask outside colour silhouette“ за 56 листа. `sharpen-sprites.py` вече подрязва маската до силуета (и при всеки бъдещ пуск), добавен е `--masks-only` за ремонт на съществуващи листове; манифестът е прегенериран. Причина 2: `e2e/savebackup.spec.ts` очакваше `saveVersion` 7, а от 09.12 форматът е 8 → тестът чете константата от `src/save.ts` (без импорт на код, защото JSON модулът чупи Playwright loader-а). Финално: CI и Deploy зелени на `a93495f`, сайтът публикуван (проверени байтове на `objects/oak-a.png` = 61060, `sprites/archer-mask.png` = 89667). Задача 1.2 от `COMPLETION-PLAN` (`assets.json` провенанси) вече не блокира — `check:repo` минава на CI |
| 2026-12-11 | 1 (A-4 smoke, B-7 документ, връщане на зеления гейт) | `f1b5da1`, `d1c757a` + този | Норма 2.84% (M≈28%, 25 дни). **A-4:** всичките 12 слайда + 4 loading екрана са 1344×756 и се четат (контактен лист 4×4); Ken Burns кодът не е пипан, покрит е от `act-transitions`/`monsters-and-story`. **B-7 (RB-08):** нов `docs/GRAPHICS-QUALITY.md` — GPU таблица, тежести, прагове 72/42, slow-network guard, touch fallback, какво сменя всеки tier, `localStorage` override и защо 60-кадровият адаптив е отпаднал. **B-2 (RB-07) и B-5 (Акт II босове) вече бяха готови** (`422576a`, `b1d4c26`) — проверени с `loot-drops`, `loot`, `boss-content` (3 файла / 38 теста). **CI беше червен още от 10.12** заради забранено име в този файл (мой `97dc6bc`) → `f1b5da1`. Зелено: `vitest` 254 файла / 2063 паснали / 1 скипнат, `typecheck`, `validate-all`; `check:repo` локално червен само от арт на собственика. **Част А:** в `assets/sprites/` има нов staging (`male_plate_spear`, `female_plate_mace`, `briar-hound`) — само walk, без маски и провенанс; блокерите са в `HANDOFF.md`, `assets.json` не се пипа |
| 2026-12-11 | 2 (preview пакер + браузърна проба на briar-hound) | `98cb173` | Норма 2.84% (M≈28%, 25 дни). **`pack-atlas.py --preview`**: пакетира само клиповете, които ги има, извежда бяла маска от алфата на кадъра и слага `preview: true`, така че листът не може да мине за готов атлас; `--selftest` вече покрива и walk-only случай (8 кадъра / 8 изведени маски, 256×256). **briar-hound в браузър:** 8 кадъра → атлас 512×512, клетки 96×96, алфа само {0,255}, долен ръб 81 при всичките 8 (0 px подскачане), разлика между съседните кадри 9.6–15.2 (всеки кадър е различен, няма мъртъв кадър), горен ръб варира 3 px (глава/опашка, нормално). **Откритие:** 8-те кадъра са 2 посоки (02 и 14) × 4, а посока 14 е точна огледална копия на 02 (разлика 0.00) — тоест има 1 нарисувана посока, не 8 последователни кадъра; цикъл от 8 би „прескачал“ на 270°. Проверки: `--selftest` 0, `py_compile` 0, `check:atlases` 0. Блокерът е записан в `HANDOFF.md`; `assets.json` и `public/sprites/` не са пипани |
| 2026-12-11 | 3 (Wave 1: нови врагове в игра) | (този комит) | Енергия 2.9%. **`pack-atlas.py --staged`**: от walk-only папка прави контракт-вале�� лист - липсващите посоки се запълват с огледало или най-близкия нарисуван ъгъл, `stand/walk8/attack/cast/hurt/die` се взимат от walk кадрите, маска от алфата, `meta.thornvael.staged = true`, `derivedFrom`, `sourceDirs`, `mirroredDirs`; посока, нарисувана в друг мащаб, се нормализира около стъпалата до медианата, целият лист се побира под тавана на контракта (48..70 px при 96 px клетка) - иначе `check:atlases` пада на `briar-hound` 02 (24.7 логически px). **13 врага** (briar-hound, cinder-shaman, cinderling, fallen-shaman, glasswing, gloom-stag, gnoll, imp, mire-wisp, quill-fiend, rootbound, ruin-mite, thorn-boar) пакетирани и качени в `public/sprites/`: 2048x2048, 416 кадъра, 96x96, anchor 0.5/0.85; PNG общо 17.4 MB -> 13.2 MB. Сравнение старо/ново в браузър: новата графика е по-добра навсякъде, `cinderling` и `gloom-stag` бяха плейсхолдъри (оранжев имп и син елен). **Провенанс:** 39 реда в `assets.json` (само новите unit записи, `license: own`). **Гейтове:** `check:atlases` 0, `typecheck` 0, `vitest` 254 файла / 2062 минати, `npm run manifest` пре-генериран (offline тестът сравнява реални размери). **Staging за преглед** (не в играта): герои `male_plate_spear`/`female_plate_mace`, 30 пропа Wave 2, 12 градски NPC x 4 idle, 4 env-анима (bonfire/cauldron/smoke-column/water-wheel), 7 пропа, 6 декала, 24 плочки + контактни листове в `%TEMP%`. **Забележки за собственика:** `cauldron` има откъснат светъл детайл над казана; `smoke-column` е лилаво-розов; `briar-hound` 02/14 са с друг мащаб (нормализирани от пакера). |
| 2026-12-11 | 4 (по-малко текст на екрана) | (този комит) | Енергия 0.4%. **Имена само около героя:** `refreshMarks()` в `main.ts` вече пуска надпис само за сграда/NPC на <=4 плочки от героя; куест маркерите (`!`/`?`) остават винаги видими. Обновява се само при смяна на плочка (`updateLabelsAndHint` в кадъра), с `save = false`, за да не пише запис при всяка крачка. **Инструкциите се скриват:** `#hint` се изчиства и скрива при първата смяна на плочка или след 15 с. Без пипане на `render.ts` и `style.css`. Проверка в браузър: преди - 6 надписа в центъра на града, след придвижване - само съседните 2; блокът с инструкции изчезва. `typecheck` 0, `vitest` 254 файла / 2063 теста. |
| 2026-12-11 | 5 (Wave 3/4: 30 врага, 4 боса, обекти, телеграфи) | (този комит) | Разход ~1.9%. **`pack-atlas.py --staged`**: stand клипът вече взима само walk кадрите в читавия диапазон 32..47 логически px, вместо клекналите (фикс за lantern-eel 18 px, maggot-swarm/pale-burrower/salt-crab 31.33 px). **34 атласа** в `public/sprites/`: 30 врага Акт II-IV + 4 боса, 2048x2048, 416 кадъра, anchor 0.5/0.85. **`tools/stage-wave3.py`**: 24 обекта (volcanic/rocks/ruins/camp/bones/desert) с unmix на магентата ключ, despill на контура и premultiplied resize в `public/objects/wave3-objects` (2048x2048, anchor 0.5/0.9); 16 бос телеграфа в `public/boss-telegraphs/<boss>/` на 0.5x + `index.json` (additive). Провенанс: 102 реда обновени + 19 нови. **Гейтове:** `check:atlases` 0, `typecheck` 0, `vitest` 254 файла / 2063 теста. **За собственика:** телеграфите от доставката имат изпечатани английски надписи и рамка в самите PNG - при вкарване в играта трябва кроп или чисти файлове. |
| 2026-12-12 | 1 (босови callouts в runtime + преглед на новия арт) | `този комит` | Изхарчено ~0.5%. **T-022 (`special_callouts`):** `bosses.json` има 9 боса с авторски special_callouts (name/telegraph_line/hit_line), които до вчера не се четяха. `missioncontent.ts` вече ги подава в `BossContent`, `bossCalloutAt()` върти списъка по фази, `main.ts` показва telegraph при отваряне на фазата и hit само когато ударът стигне героя; при липса на callout остават taunt_barks. `tests/boss-content.test.ts` +3 теста (въртене, пълнота на данните, подаване през loader-а). **Проверки:** typecheck 0, vitest 254 файла / 2066 теста / 1 скипнат, validate-all OK (107 куеста, 322 диалога). **Нов арт, който чака:** `gemini-delivery/vfx/static` (16), `vfx/anim` (24), `skill-icons` (48) са доставени, но искат провенанс в `assets.json` (собственик) и решение за render pass за VFX — записани в HANDOFF. **Забележка:** m11 има два боса (velen + morvessa) и loader-ът взима първия; затова callout тестът ползва m23. |
| 2026-12-12 | 2 (T-006 магии: три атласа + тест) | `този комит` | Изхарчено ~0.7%. **T-006:** `tools/stage-spells.py` пакова одобрения арт в `public/vfx/spells.{png,json}` (18 магии x 8 кадъра, 128 px клетки, 2048x1152), `public/vfx/static.{png,json}` (16 ефекта x 256 px, 2048x512) и `public/skillicons/skillicons.{png,json}` (4 класа x 12 икони, 64 px, 1024x192). Кадрите се пазят както са доставени (черно = прозрачно при additive), нищо не се пребоядисва; `--check` потвърждава, че staging-ът е актуален. Шест провенанс реда в `assets.json` (само добавени; форматът на файла е запазен). `src/sprites/extra-atlases.ts` вече зарежда трите листа (spellVfx/staticVfx/skillIcons), но нищо не се рисува, защото render pass иска изрично "да". **Проверки:** typecheck 0 (main+sw), vitest 255 файла / 2078 теста / 1 скипнат, `check:atlases` 0, `stage-spells.py --check` 0, визуален преглед на контактен лист (магиите, аурите и иконите изглеждат чисти). `check:repo` локално е червен само от старите арт/planning файлове на собственика, не от новите. **Не е пипано:** skeleton/golem спрайтовете (не са в `gemini-delivery`; `.art-build/golem` е частичен и иска unit договор) — отделна задача. |
