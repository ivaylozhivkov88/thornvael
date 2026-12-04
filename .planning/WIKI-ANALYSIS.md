# WIKI-ANALYSIS — Thornvael Compendium (read-only одит)

Дата: 2026-12-04. Обхват: `src/wiki/**`, `src/wiki/data/*.json`, `tools/build-wiki-data.mjs`,
`public/wiki/**`, тестовете и живият билд. Всичко е измерено с Node/PowerShell върху текущото
дърво; не са пускани build/test команди и не е променян код.

Ограничения:
- Живата страница беше проверена и интерактивно в браузър (browse MCP се върна online по време
  на одита): home, search, article, route-ове, Lighthouse. Инструментите обаче не предлагат
  device emulation, така че мобилният layout не е тестван визуално при ~390 px.
- „Stats блок“ по-долу означава поне 2 числови gameplay полета в `infobox` или таблица в
  `sections`; изключени са identity полета като `Grail Tome`, `Drop Clue`, `Code`, `Map`, `Mood`.
- Всички числа са точни, освен където е написано „приблизително“.

---

## 1. Какво представлява wiki-то

- Това е отделна Vite entry точка `wiki.html` (`vite.config.ts:12`), монтирана в `#wiki-root`
  (`wiki.html:11`), а не част от играта.
- **Не е React 19.** Използва **Preact 11** (`package.json` → `"preact": "^11.2.0"`;
  `src/wiki/main.tsx:1-5` импортва `preact` и `preact/hooks`). JSX-ът е Preact JSX.
- Boot: `main.tsx:13-14` чака `loadWikiIndex()` и едва тогава рендерира `<App>`
  (`main.tsx:30-31`); дотогава показва само текст „Loading Compendium…“.
- Маршрутизация: hash router без библиотека (`router.ts:33-62`), 4 вида route:
  `home`, `search?q=`, `category`, `article` (`router.ts:4-8`). `App` слуша `hashchange`
  (`App.tsx:39-47`) и избира страница (`App.tsx:138-148`):
  `HomePage`, `SearchPage`, `CategoryPage`, `ArticleView`.
- Категориите/секциите са дефинирани в `sections.ts:13-127`: 12 секции, 19 типа статии
  (`types.ts:1-20`), табове за Items (5) и Regions & Maps (4).
- Данните **не са същите live обекти като в играта**. Това е генериран snapshot:
  `tools/build-wiki-data.mjs` импортва `src/sim/*.ts` и чете `public/data/content/*.json`,
  `src/data/text/*`, после записва `src/wiki/data/*.json` (`build-wiki-data.mjs:38-49, 374,
  3363-3373`). Играта по време на runtime чете `public/data/*` и собствените си модули; wiki-то
  чете собствените JSON-и през `dataLoader.ts`.
- Зареждане на данни: `index.json` се fetch-ва веднъж при старт (`dataLoader.ts:1, 15-39`);
  категорийните JSON-и са lazy `import()` чанкове (`dataLoader.ts:45-78`); статия се намира
  чрез зареждане на цялата ѝ категория и `.find()` (`dataLoader.ts:80-85`).
- Публикува се заедно с играта на GitHub Pages под `/thornvael/wiki.html`
  (`vite.config.ts:5, 12`; `deploy.yml` качва `dist`).

---

## 2. Обхват на съдържанието

Източник: `src/wiki/data/index.json` (`entries.length = 2378`, `counts`), сверено с всеки
категориен JSON. Броят в index и в категорийния файл съвпада навсякъде.

| Категория | Статии | С картинка | С описание (summary ≥40) | Със stats блок | Какво липсва |
|---|---:|---:|---:|---:|---|
| bestiary | 133 | 133 | 133 | 67 | 66 без бойни числа (само Kind/Weakness/Found in); 7 без related |
| items | 464 | 464 | 464 | 304 | 160 base/supply без damage/defense; 414 без related |
| uniques | 132 | 132 | 132 | 132 | **54 gameplay uniques изобщо липсват** (48 вградени + 6 quest-only, вж. §3); 102 без related |
| sets | 28 | 28 | 28 | 0 | няма per-piece stats в infobox; бонусите са само bullet list; 28 без related |
| affixes | 146 | 146 | 146 | 143 | 12 дублирани заглавия в типа; 146 без related |
| gems | 92 | 92 | 92 | 67 | 25 runeword-а без числови редове; 37 без related |
| spells | 86 | 86 | 86 | 86 | — (секцията твърди 81, вж. §3) |
| skills | 96 | 96 | 96 | 96 | — |
| classes | 8 | 8 | 4 | 4 | 4 named hero-а са с 1 секция и без stats; 4 playable класа са пълни |
| mercs | 24 | 24 | 0 | 24 | всички summary-та са <40 символа (само „Class · role · Act“) |
| cities | 4 | 4 | 4 | 4 | — |
| maps | 4 | 4 | 4 | 4 | — |
| regions | 28 | 28 | 28 | 28 | само bounds/music, без encounter таблици |
| biomes | 7 | 7 | 4 | 0 | 3 къси summary; няма gameplay modifiers/density |
| missions | 46 | 46 | 46 | 0 | няма objectives, rewards, level, enemy roster (само Act/Code/Map/Mood) |
| lore | 427 | 427 | 407 | 191 | 20 къси NPC summary; 22 с 1 секция; 10 без gate |
| achievements | 353 | 353 | 336 | 170 | 303 с 1 секция; 183 само „Category“; 17 къси summary; 353 без related |
| tips | 242 | 242 | 242 | 0 | всички са 1 секция, infobox само „Category“; 230 без related |
| glossary | 58 | 58 | 54 | 11 | 41 с 1 секция; 4 къси summary |
| **Общо** | **2378** | **2378** | **2341** | **~1299** | |

Допълнителни измервания:
- 0 статии без `infobox` или без `sections`; най-дългата статия е `lore/timeline`
  (2 секции, ~6.4 KB JSON), следвана от `lore/tavern-rumors`.
- 12 заглавия се дублират в рамките на един тип, напр. `item/scroll-of-iron-skin` +
  `item/base-scroll-of-iron-skin`, `affix/pref-stout` + `affix/sim-prefix-stout`,
  `lore/cdx-crown-of-order` + `lore/cdx-m45`. Това са реални дубликати, не различни варианти.
- „С картинка“ е 100%, но виж §6 — това е подвеждащо, защото 1948 статии ползват чужд/споделен
  арт.

---

## 3. Данни срещу играта

Генераторът не е „копие на `src/data/**`“. Той комбинира:
- `src/sim/combat.ts`, `super-uniques.ts`, `runes.ts`, `sets.ts`, `item-catalog.ts`,
  `affixes.ts`, `items.ts`, `map-generator.ts`, `story.ts` (`build-wiki-data.mjs:38-49`);
- `public/data/content/*.json` (missions, uniques, affixes, sets, gems, classes, mercs,
  achievements, tips, lore и т.н.);
- `src/data/text/*` и `src/data/achievements.json`.

Следователно числата съвпадат само ако генераторът е пуснат след промяна в тези източници.
`tests/wiki-data.test.ts:42-49` пази точно това: сравнява on-disk JSON с `buildWikiData()` и
пада с „stale – run npm run wiki:data“. Този тест е част от `npm test` и CI.

Проверени съответствия и разминавания:

- **Items**: wiki 464. Играта има 187 gear дефиниции в `public/data/items.json` + 160
  `base-items` + 72 `SPECIAL_ITEMS` + 48 sim base; всичките 187 gear имена присъстват в wiki.
  Покритието е пълно (свръхмножество).
- **Uniques**: wiki 132 = `uniques.json` 36 + `uniques-2` 48 + `uniques-3` 48
  (`build-wiki-data.mjs:413`). Но играта ползва `ALL_UNIQUE_ARTIFACTS` = 48 вградени в
  `src/sim/affixes.ts:313` + 132 JSON (`affixes.ts:805`), т.е. **180**, плюс 6
  `ACT1_CHRONICLE_UNIQUES` (quest-only, `affixes.ts:800-802`). Нито едно от 48-те вградени
  имена не е в wiki (проверено по име), а те участват в loot (`hero.ts:1503-1507, 1667`) и
  sidequest rewards (`sidequests-rewards.ts:2, 41-42`). `uniques-act1-chronicle.json` има 6
  quest-only записа (`affixes.ts:5, 801-802`); и шестте липсват от index-а. Общо **54 липсващи**
  uniques спрямо играта (48 вградени + 6 chronicle), проверено по име срещу index-а.
- **Sets**: wiki 28 = `COMBINED_SETS` 28 (`sets.ts:1146-1294`) — съвпада.
- **Gems**: wiki 92 = 24 JSON gems + 10 `CATALOG_GEMS` + 33 `ALL_RUNES` + 25 `RUNEWORDS`
  (`build-wiki-data.mjs:1443-1570`) — съвпада с модулите.
- **Affixes**: wiki 146 = 48 + 60 content + 38 sim (20 prefixes + 18 suffixes,
  `build-wiki-data.mjs:1358-1400`). Тук има припокриване: 12 дублирани заглавия в типа.
- **Spells**: wiki 86; `sections.ts:66` твърди „81“. Skills 96 = `skill-trees` 96 — ок.
- **Bestiary**: 133 = 52 core + 16 super-unique + 60 field + 5 ally (по `tags.family`/
  `tags.core`). `sections.ts:27` твърди 52+16+60 = 128 — подценява с 5.
- **Missions**: 46 = `campaign.nodes` с `kind:"mission"` (`build-wiki-data.mjs:387`); броят
  съвпада с `sections.ts:86`. Съдържанието обаче е непълно: няма objectives/rewards/level,
  макар `mission-rosters.json`, `quest-specs.json`, `objective-hints*.json` да съществуват.
- **Achievements**: 353 в wiki (след `uniqBy`), сглобени от `achievements-60.json` (60) +
  content `achievements`, `achievements-2`, `achievements-3`, `achievements-4`,
  `kill-achievements`, `achievement-triggers-2` (`build-wiki-data.mjs:2580-2630`).
  `sections.ts:108` твърди „230“ — копитото е старо, данните изглеждат правилни.
- **Mercs/Cities/Maps/Regions/Biomes**: 24/4/4/28/7 съвпадат с content файловете.
- **`tools/WIKI-MISSING-IMAGES.md`**: файлът е само 4 реда (header + празна таблица), защото
  `pic()` винаги връща shared fallback преди да запише missing (`build-wiki-data.mjs:374-382`).
  Т.е. файлът не може да отчете липсващ арт и не е полезен като QA отчет.
- **Staleness**: не мога да докажа, че текущите JSON-и са прясно генерирани без да пусна
  генератора (забранено); разчитам на теста. Няма друга проверка в `check:repo`/`validate`
  (grep не намира „wiki“ в `tools/check-repo.mjs`/`validate-all.mjs`).

---

## 4. UX

### Навигация и routes
- Home → секция → категория → статия работи през `#/...`; breadcrumb има само в статия
  (`ArticleView.tsx:125-137`), не в категория.
- Back/forward работят през `hashchange` (`App.tsx:39-47`); `go()` пуши hash и при еднакъв
  hash ръчно dispatch-ва event (`router.ts:65-71`).
- Deep links работят за повечето типове, но **не и за `item`** (вж. §10, W-01). Проверено
  живо: `#/item/iron-sword` рендерира Home, а `#/items/iron-sword` — статията.
- Sidebar е drawer под 960 px (`wiki.css:259-277, 1136-1160`), sticky от 960 px нагоре.
- Mobile layout: само **един** media query в целия CSS — `@media (min-width: 960px)`
  (`wiki.css:1136`). Под 960 px всичко е едноколонно, infobox-ът е преди текста
  (`wiki.css:699-704`), което на телефон избутва съдържанието надолу. Живата страница беше
  отворена успешно, но инструментите за браузър не предлагат device emulation/resize, затова
  мобилният layout не е тестван визуално при 390 px — само от CSS.

### Търсене
- Алгоритъм (`SearchBar.tsx:12-37`): чист substring/prefix scoring по title/id/tags/summary
  (100/80/60/45/30/15). Substring работи и в двете посоки, така че „gnol“ **намери** „Gnoll“
  (проверено живо: 7 резултата). Липсват обаче fuzzy/typo tolerance, token-и и диакритика:
  „gnolll“ или „gnol l“ не намират нищо, „fire ball“ не намира „Fireball“, а българска
  транслитерация не работи.
- Няма минимална дължина: `a` връща 2377 от 2378, `the` — 899, `act` — 1233.
- Autocomplete: max 10 (`SearchBar.tsx:59`), стрелки/Enter/Escape (`:74-88`), без Ctrl+K /
  `/` shortcut и без история.
- Пълна страница: `SearchPage.tsx:20` връща всички hits, но `:67` рендерира само първите 100,
  а `:36` пише „{allHits.length} matching entries“. Няма „Show more“/pagination — при
  `a`/`the` потребителят вижда 100 от 2377 и не може да стигне до останалите.
- Филтър по тип в резултатите (`SearchPage.tsx:39-59`) работи, но е само в паметта (не в URL).

### Категория
- Филтри: текстов филтър по title+summary+group+attr (`CategoryPage.tsx:80-100`), select за
  family/type, act/tier, rarity, class; bestiary scope All/Core/Super/Field
  (`:149-169`); card/table view; сортиране по title/group/level/attr (`:102-121`).
- Няма URL state, няма pagination/virtualization; `#/items` рендерира 464 карти наведнъж
  (`:325-346`).
- Броячът „Showing X of Y“ е коректен (`:268-270`).

### Достъпност
- Lighthouse на живо: Accessibility **0.94**, Best Practices **1.0**, SEO **0.75**.
  Пропуски: `aria-allowed-attr` (autocomplete listbox) и липсващ meta description.
- Има aria-label/aria-current/focus-visible (`App.tsx:112-134`, `wiki.css:53-58`), но
  autocomplete-ът няма `aria-activedescendant`/`aria-controls` (`SearchBar.tsx:98-117`),
  няма skip-link, а infobox таблицата е с `th scope="row"` — ок.
- Всички изображения в статия са `loading="lazy"`, включително портретът над сгъвката
  (`WikiPicture.tsx:106`; никъде не се подава `eager` — grep в `src/wiki` намира само
  дефиницията).

---

## 5. Спойлъри

- `spoilers.ts:14-21`: предпочитанието е в `localStorage` (`thornvael.wiki.hideSpoilers`) и
  по подразбиране е **ON**.
- Гейтинг работи само при намерен save: `computeSpoilerProgress` връща `hasSave:false` и
  `maxAct:4`, ако няма герой/възли (`spoilers.ts:81-89`), и тогава `isGateSpoiled` винаги е
  false (`:125`). Демек на чист браузър wiki-то показва всичко.
- Четенето е read-only от IndexedDB `thornvael` / store `saves` (`:145-227`); при липсваща
  база `onupgradeneeded` abort-ва, за да не създаде storage (`:179-187`).
- Гейтнати са **781 / 2378 (32.8%)** статии: 655 по act и 126 по mission. По тип:
  bestiary 126, unique 132, merc 24, city 4, map 4, region 28, mission 46, lore 417.
  **Items, sets, affixes, gems, spells, skills, achievements, tips, glossary са с 0 gate-а** —
  т.е. целият endgame gear (сетове, runewords, item-и) не е защитен.
- Логика: `isGateSpoiled` (`spoilers.ts:119-139`). При mission gate, ако има поне една
  отключена мисия, всеки mission, който не е в `unlockedMissions`, се маркира като spoiler
  независимо от act (`:128-132`); вторият член `!has(mKey)` е винаги true в този клон, а
  `mAct > maxAct` е мъртъв израз. Поведението е „всичко след първата отключена мисия е скрито“,
  което е по-агресивно от act-базираното.
- Има тривиален bypass: бутонът „Reveal this article“ разкрива статията с един клик без
  потвърждение (`ArticleView.tsx:149-167`), глобалният toggle също е един клик
  (`App.tsx:92-100`), а `index.json` съдържа всички заглавия и summary-та и се сваля
  безусловно (`dataLoader.ts:15-22`). Категорийната таблица показва Act/family/rarity и за
  гейтнати редове (`CategoryPage.tsx:310-318`), а броячите в sidebar/home не са гейтнати.
  Изводът: това е UX защита от случайни спойлери, не граница за сигурност.
- Тестове: само pure функциите `computeSpoilerProgress`/`isGateSpoiled`
  (`tests/wiki-spoilers.test.ts:14-38`). Няма тест за IndexedDB четенето, за reveal бутона,
  за скриване в CategoryPage/SearchPage, нито за горния mission-edge-case.

---

## 6. Арт

- `WikiPicture` (`WikiPicture.tsx:70-109`):
  - при липсващ/счупен `img` връща SVG silhouette по тип + „No art yet“ (`:73-87`);
  - при `img.atlas` рендерира `<div>` с `background-image` и отрицателен `background-position`
    (`:37-67, 92-94`) — това е CSS sprite, не `<img>`;
  - иначе `<img>` с `loading="lazy"` (`:99-108`).
- URL: `${BASE_URL}${img.src}` (`:89-90`), т.е. `/thornvael/townart/...` и т.н.
- Оптимизация: **няма** `<picture>`, `srcset`, WebP/AVIF, responsive размери или
  content-hash. 676 уникални реферирани файла (img+sprite) = **109.0 MB**; 138 JPG + 538 PNG.
  Най-големите са sprite atlases: `sprites/salt-crab.png` 2.75 MB, `dune-scarab` 2.47 MB,
  `maggot-swarm` 2.45 MB; 53 файла са >1 MB, 67 са >200 KB.
- 55 уникални atlas файла = **87.9 MB**; 165 статии имат `turnaround` (4 кадъра). Всяка
  статия с in-game figure тегли целия atlas (до 2.8 MB), за да покаже 96 px кадър.
- Index portraits: 622 уникални файла = 21.1 MB (townart 135/11.4 MB, itemicons 188/4.7 MB,
  wiki 250/2.4 MB). Най-голям portrait 900 KB.
- 2378 статии, но само **622 уникални index изображения**; **1948 статии (82%)** споделят
  картинка с друга. Най-често ползвани: `itemicons/sh-material.png` (83 статии),
  `wiki/icons/achievement-campaign-bronze.png` (76), `itemicons/tvitem-grip-of-the-night-hunter.png`
  (73), `itemicons/tvitem-heart-of-cinders.png` (69), `spellicons/spellicons.png` (61).
  Т.е. „100% art“ е постигнато с fallback/преизползване, не с уникален арт.
- `tools/gen-wiki-art.py` генерира deterministic икони (runeword plates, affix seals,
  achievement crests, faction banners, tip/glossary plates); `make-wiki-minimaps.mjs` —
  minimaps за 7 biomes, 28 regions, 46 missions. Тези са собствени и малки.
- Offline: service worker-ът cache-ва media при посещение (`src/sw.ts:27-49`). Категорийните
  чънкове (`items-*`, `lore-*`, `bestiary-*`, `missions-*`) **са** в precache (проверено в
  `dist/sw.js`), но `wiki.html`, shell JS/CSS (`assets/wiki*`) и `index.json` **не са**
  (`vite.config.ts:72-100`; `sw.ts:21-24` изрично отказва navigation fallback към
  `wiki.html`). Затова offline reload на wiki-то не може да стартира, дори когато данните са
  кеширани — и обратно, всичките ~1.6 MB wiki чънкове се теглят дори за потребители, които
  никога не отварят wiki-то.

---

## 7. Производителност

- Стартовият JSON `index.json` е **732,836 B** (715.7 KiB; 131.3 KiB gzip; 107.7 KiB brotli)
  и се чака преди първия render (`main.tsx:13-14`). Средно 308 B/статия, защото носи
  `summary`, `img` и tags за всички 2378.
- Стартов трансфер (gzip): wiki JS 14.5 + vendor-preact 5.7 + runtime/helper ~1.7 + index
  131.3 + CSS 4.6 ≈ **158 KB**. Старият единичен bundle `.publish-wt/dist/assets/wiki-C12PDFRz.js`
  е 695,289 B (144.5 KiB gzip) + CSS 4.6 ≈ 149 KB. Т.е. **кодът е 14.7× по-малък
  (679→46.3 KiB), но началният трансфер е с ~6% по-голям** заради отделния index. Печалбата е
  в cache-ваемостта и lazy категориите, не в първоначалните байтове.
- Категорийните данни са отделни чанкове и се зареждат при отваряне на категория/статия
  (`dataLoader.ts:45-78`). Цена за една статия = цялата ѝ категория:
  `lore` 429 KiB raw / 119 KiB gzip, `items` 455/95, `bestiary` 245/53, `uniques` 164/38.
  Отваряне на една lore статия тегли 119 KiB gzip данни + index 131 KiB gzip.
- Няма virtualization: `#/items` създава 464 card+img възела, `#/lore` — 427.
- Медията е тежката част: 109 MB реферирани; една bestiary статия може да дръпне ~0.9 MB
  портрет + ~2.8 MB atlas. Bestiary grid-ът (133 карти) реферира 66 уникални портрета =
  3.5 MB, всички lazy. Живо измерено за `bestiary/salt-crab`: 47 заявки, `salt-crab.png`
  = 2,882,562 B decoded, общ transfer ~253 KB след cache; статията дърпа и чънковете
  `items`, `bestiary`, `uniques`, защото See-also/related резолвват през index.
- Положително: index е отделен `.json` asset, не е в JS bundle; няма огромен JSON в самия
  `wiki-*.js` (46.3 KiB). JSON-ите са чанкове, но не са компресирани предварително на диска
  (GitHub Pages ги сервира с gzip/brotli при транспорт).

---

## 8. Тестове и CI

- `tests/wiki-data.test.ts` (9 теста):
  - staleness guard срещу `buildWikiData()` (`:42-49`) — хваща нерегенерирани JSON-и;
  - нула duplicate IDs/routes (`:51-72`);
  - core coverage 52/4/7/4/132 (`:73-82`);
  - „100% art“ + файлове съществуват + забранени placeholder-и (`:83-149`);
  - Grail/assists/high-ground/veterancy/bounty статии + Tome/Drop Clue полета (`:150-213`);
  - нула banned reference имена (`:214-259`);
  - Grail storage/v2/pins/legacy fallback (`:260-342`);
  - сериализирани GrailEntry масиви за 5-те тома (`:343-...`).
- `tests/wiki-spoilers.test.ts` (5 теста): no-save/gating spoiler логика + `parseHash` за 4
  route-а + `articleHash` за singular типове + search smoke (`:14-60`). Има тест за
  `articleHash`, но **не** за суровите `r` от index-а, затова W-01 не се хваща.
- `tests/act1-wiki.test.ts`: Act 1 NPC/location/unique cross-links (`:42-75`).
- `tests/wiki-smoke.spec.ts`: най-пълният E2E — home, search, 12 route-а, portrait+turnaround,
  снимки, offline reload. **Но не се изпълнява никъде в CI**:
  - `playwright.smoke.config.ts:8` има `testMatch: /pwa-smoke\.spec\.ts/` (само PWA smoke);
  - `playwright.config.ts:6` има `testDir: 'e2e'` (само `e2e/*`);
  - `package.json` няма скрипт за `wiki-smoke`, а `npm run e2e` пуска само `e2e/`.
  Файлът е orphaned.
- `e2e/wiki-navigation.spec.ts` се пуска в deploy `e2e` job, но проверява само „клик върху
  първи item card отваря статия“.
- CI (`ci.yml`): `npm test -- --maxWorkers=1` включва трите vitest файла; `build` чупи при
  typecheck. `check:repo`/`validate` **не** проверяват wiki (grep: 0 попадения).
- Не е покрито: item route-ът (`item/x`), mobile layout, spoiler UI/IndexedDB, теглото на
  арта, дублираните заглавия, липсващите 54 uniques, offline wiki, SearchPage 100-cap,
  реалният брой уникален арт.

---

## 9. Състояние на живото wiki (проверено в браузър)

Живата страница беше отворена и тествана интерактивно (browse MCP се върна online по време
на одита), не само с HTTP.

- `https://ivaylozhivkov88.github.io/thornvael/wiki.html` връща 200 и HTML shell с
  `/thornvael/assets/wiki-C-aCEvR3.js` и `wiki-En-bl-cX.css` — **същите хешове като локалния
  `dist/`**. Деплойът е същият билд като локалния.
- Live `index-BxhKBQ9q.json` връща 200, `application/json`, 2378 entries и същите counts
  (`bestiary:133, items:464, uniques:132, ..., glossary:58`). Данните на живо = локалните.
- **Рендерира се коректно.** Home показва 2378 entries, 133 creatures, 624 items/uniques/sets,
  182 spells+skills, 46 missions, Grail progress с 5 тома; 0 console errors при зареждане.
- **Потвърдени дефекти на живо:**
  - `#/item/iron-sword` (линкът, който всяко търсене и See-also генерират) рендерира **Home**,
    докато `#/items/iron-sword` отваря статията. Това е W-01 и засяга всички 464 item линка.
  - Търсене `a` показва „2377 matching entries“, но DOM-ът съдържа точно **100 карти** —
    W-06, потвърдено.
  - Началната страница показва старите числа: „81 elemental and arcane spells“, „353
    Achievements 230 campaign…“ — W-09, видимо на живо.
  - Autocomplete за „salt“ връща два еднакви записа „Salt Crab“ (Bestiary и Lore) — W-10.
  - `#/unique/uniq-hollow-monarch-blade` работи, но breadcrumb-ът е „Home › Items › Unique“
    (уникалните са под „Items“), което е объркващо, макар да не е счупен линк.
- **Тегло на една статия на живо** (`#/bestiary/salt-crab`, 47 resource заявки):
  `salt-crab.png` се тегли със 2,882,562 B decoded (atlas + портрет), `index` 732,836 B
  decoded / 139,048 B transfer, плюс `items` 465,747 B, `bestiary` 251,005 B и `uniques`
  168,296 B чънкове (See-also/related ги дърпа). Общ transfer за статията ~253 KB (повечето
  медия идва от cache). Потвърждава W-04.
- **Lighthouse** на Home: Accessibility **0.94**, Best Practices **1.0**, SEO **0.75**.
  Единствени failures: `aria-allowed-attr` и липсващ `<meta name="description">`.
- SPA-то няма SSR, така че `webfetch` вижда само „Loading Compendium…“; всичко горе е от
  реален браузър, не от HTML.

---

## 10. Топ 10 дупки/проблеми (по важност)

1. **W-01 · Счупени линкове към всички item статии (S).**
   `index.json` дава route `item/iron-sword`, но `ALIAS_CAT` в `router.ts:14-31` няма
   `item` (има само `items`), затова `parseHash('#/item/iron-sword')` връща `{kind:'home'}`
   (`router.ts:62`). Засегнати: клик върху който и да е от 464 item резултата в
   `SearchBar.tsx:66`/`SearchPage.tsx:70` и „See also“ линковете към item
   (`ArticleView.tsx:337`). **Потвърдено на живо**: `#/item/iron-sword` → Home,
   `#/items/iron-sword` → статия. Поправка: добави `item: 'items'` в `ALIAS_CAT` + регресионен
   тест, който пуска всеки `r` от index през `parseHash` и очаква `kind:'article'`.
2. **W-02 · Wiki-то не работи офлайн и блокира при грешка (S/M).**
   `wiki.html`, `assets/wiki*` и `index.json` са изключени от precache
   (`vite.config.ts:72-100`), а `index.html` fallback-ът изрично отказва `wiki.html`
   (`sw.ts:21-24`). Категорийните чънкове обаче са в precache, т.е. потребителят тегли ~1.6 MB
   wiki данни, които не може да използва офлайн. При offline reload `main.tsx:14` хвърля
   необработена грешка и страницата остава на „Loading Compendium…“ без retry/error UI.
   Поправка: отделен wiki precache (shell+index при първо отваряне, не глобално) или offline
   fallback, `.catch()` с error state и бутон „Retry“.
3. **W-03 · 54 uniques липсват от wiki-то (M).**
   Wiki взима само content JSON (`build-wiki-data.mjs:413`), а играта ползва
   `ALL_UNIQUE_ARTIFACTS` = 180 (`affixes.ts:805`) + 6 chronicle. Всичките 48 вградени имена
   и 6-те quest-only имена не съществуват в index-а, но участват в loot/sidequests.
   Поправка: включи `UNIQUE_ARTIFACTS` и `ACT1_CHRONICLE_UNIQUES` в генератора, обнови
   counts/tests.
4. **W-04 · Артът е 109 MB и тегли цели atlas-и (L).**
   55 sprite atlas файла = 87.9 MB; един 96 px кадър дърпа до 2.8 MB PNG
   (`WikiPicture.tsx:92-94`), без WebP/resize/srcset. Поправка: генерирай per-frame WebP
   thumbnails (96/180 px) или истински sprite sheet с малки кадри; конвертирай portraits;
   добави `width/height` и `srcset`.
5. **W-05 · „100% art“ е фиктивно (M/L).**
   2378 статии → 622 уникални изображения, 1948 споделят арт; 73 uniques ползват един и същ
   icon. `WIKI-MISSING-IMAGES.md` е винаги празен, защото `pic()` връща shared fallback преди
   `missing.push` (`build-wiki-data.mjs:374-382`). Поправка: отдели „resolved“ от „shared“,
   отчитай shared в missing отчета, приоритизирай топ 100 най-важни статии за уникален арт.
6. **W-06 · Търсенето е substring-only и Page реже на 100 (S/M).**
   `SearchBar.tsx:12-37` няма fuzzy/typo; `SearchPage.tsx:67` рендерира `slice(0,100)`, но
   показва общия брой (`:36`); `a` дава 2377 hits. Няма `/`/Ctrl+K, няма история.
   **Потвърдено на живо**: `#/search?q=a` пише 2377, а DOM-ът има точно 100 карти.
   Поправка: token + prefix + Levenshtein-1 fallback, min 2 символа, pagination/„Show more“,
   keyboard shortcut.
7. **W-07 · Най-пълният wiki E2E тест не се пуска (S).**
   `tests/wiki-smoke.spec.ts` не пасва на нито един Playwright config
   (`playwright.smoke.config.ts:8` — само `pwa-smoke`; `playwright.config.ts:6` — само `e2e`)
   и няма npm script. Поправка: добави `wiki-smoke` проект/script в CI и разшири с
   item-route, mobile viewport, spoiler toggle.
8. **W-08 · Спойлър защитата е частична и обходима (M).**
   0 gate-а за items/sets/affixes/gems (781/2378 общо), `spoilers.ts:131` прави mission
   logic-а act-независим, таблицата показва Act/family на скрити редове
   (`CategoryPage.tsx:310-318`), а „Reveal“ е един клик (`ArticleView.tsx:158-160`).
   Поправка: gate за sets/items по act, поправи mission edge-case, скрий метаданни в таблицата,
   реши дали reveal-ът иска потвърждение.
9. **W-09 · Статичните текстове в `sections.ts` са с грешни числа (S).**
   `sections.ts:66` „81 spells“ (реално 86), `:108` „230 achievements“ (353), `:27`
   „52+16+60“ (133), `:51` „132 uniques“ (играта има 180). **Видимо на живо** на Home:
   „81 elemental and arcane spells“ и „353 Achievements 230 campaign…“. Поправка: генерирай текстовете от
   `counts` или ги махни; добави тест, който сравнява числата в `desc` с данните.
10. **W-10 · Дублирани статии и два паралелни affix/unique свята (M).**
    12 дублирани заглавия в един тип (`pref-stout`/`sim-prefix-stout`, `scroll-of-iron-skin`/
    `base-scroll-of-iron-skin` и др.), защото генераторът слива content JSON и sim модули без
    dedupe по смисъл (`build-wiki-data.mjs:1358-1400`). **Потвърдено на живо**: търсене
    „salt“ показва два пъти „Salt Crab“ в autocomplete. Поправка: canonical mapping content↔sim,
    `uniqBy` по нормализирано заглавие с report, а не тихо сливане.

---

## Приложение — измерени числа (за сверка)

```
src/wiki/data/*.json            20 файла, 2.82 MB
index.json                      732,836 B / 715.7 KiB / 131.3 KiB gzip / 107.7 KiB br
dist/assets/wiki-*.js           47,382 B (46.3 KiB, 14.5 KiB gzip)
dist/assets/wiki-*.css          20,925 B (20.4 KiB, 4.6 KiB gzip)
.publish-wt wiki-*.js           695,289 B (679.0 KiB, 144.5 KiB gzip)
index entries                   2378 (19 категории)
gated entries                   781 (32.8%): 655 by act, 126 by mission
unique referenced images        676 (img+sprite) = 109.0 MB (138 jpg / 538 png)
unique index portraits          622 = 21.1 MB
sprite atlases                  55 files = 87.9 MB; 53 files >1 MB
shared-art entries              1948 / 2378 (82%)
duplicate titles within type    12
public/wiki                     250 files, 2.38 MB (icons 169 / minimaps 81)
--- live (браузър) ---
article bestiary/salt-crab      47 заявки, ~253 KB transfer, salt-crab.png 2,882,562 B decoded
search q=a                      2377 declared hits → 100 rendered cards
#/item/iron-sword               рендерира Home; #/items/iron-sword работи
lighthouse home                 a11y 0.94 / best-practices 1.0 / seo 0.75
console errors                  0
```
