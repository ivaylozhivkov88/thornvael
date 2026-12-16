# T-042 — Wiki свързване: одит и план (16.12, лек прозорец)

Само четене върху `src/wiki/`, `tools/build-wiki-data.mjs`, `src/wiki/data/*.json`, `public/*icons`.
Целта е парчетата да са малки и проверими, всяко с `wiki:data`, `typecheck`, `vitest` (вкл. `tests/wiki-data.test.ts`).

## Текущо състояние

- 20 wiki data файла, `wiki:data` регенерира 2369 записа, 0 placeholders.
- Записи: classes 8, skills 96, spells 86, mercs 24, tips 242, achievements 353, sets 28, uniques 129,
  items 454, glossary 58, lore 427.
- Имена на класове в wiki: Warrior, Archer, Mage, Necromancer + 4 наемника (Dain, Selena, Valerius, Morrigan).
- Класови тагове при магиите: `''`, `archer`, `necromancer` (има и общи).
- Икони: `public/itemicons` 695 файла, `public/wiki/icons` 169, `public/spellicons` 40, `public/skillicons` 2.
- `skills.json`: 96 записа, но всичките `img` сочат fallback `itemicons/sh-material.png` (реални skill икони липсват).
- „squad“ език: 20 срещания в `tools/build-wiki-data.mjs` (напр. редове ~2649, 2656, 2678, 2903, 2914, 2935–2947,
  2995–2998 + `Squad Stances`), плюс `src/wiki/sections.ts` („squad guides“).
- `public/props-story/props-story.json` — 15 кадъра (T-033/T-041), без wiki страници за тях.
- `gate` полета има при mercs, uniques, части от бестиария/предметите; текстове за мотивация/баланс/THE LEDGER/
  лабиринт още не са gated.

## Парчета за изпълнение (след 12:00, извън пиковите прозорци)

1. **Squad език:** в `tools/build-wiki-data.mjs` и `src/wiki/sections.ts` „squad“ → терминология на играта
   (компания/отряд/наемници), без промяна на смисъла; `wiki:data` + тест за липса на „squad“ в генерираните данни.
2. **Класови магии:** свързване на `classes` страниците към списъците с класови магии (archer/necromancer/общи),
   проверка на `tags.cls`.
3. **Трудности 99 Hell:** текстове/таблица за отключване поред (easy → normal → hard → hell) и капа 99;
   `spell rank max 5` + tier gates в skills/spells страниците.
4. **Икони:** 48 skill икони (реален файл/източник или изрично документирано колко има), VFX свързване
   (виж T-036/T-039), tint на предметни икони по рядкост (CSS клас/цвят по `tags.rarity`).
5. **Gated текстове:** мотивация/баланс/THE LEDGER/лабиринт — `spoilers.ts`/`gate`; проверка с тест.
6. **props-story страници:** 15 записа от `public/props-story/props-story.json` като wiki статии с картинка
   от атласа (по модела на itemicons) + бройки.
7. **Бройки/статус:** „вътрешно, статус не готова“ (вътрешен бадж), числа по категории, финален `wiki:data` +
   `manifest` (manifest чете git index) + `tests/wiki-data.test.ts`.

## Бележки

- Всяко парче: `git add` на пипнатите JSON/TS преди `npm run wiki:data`, после `git add src/wiki/data/*.json`
  (иначе CI пада на staleness guard).
- Никакви забранени оригинални заглавия в текстовете (check:repo).

## Парче 1 — „squad“ език в авторските wiki текстове (16.12 09:11, лек прозорец)

- `tools/build-wiki-data.mjs`: 20 срещания на „squad“ → терминология на играта (company/mercenaries/companies);
  glossary слагът `squad-stances` → `company-stances`, заглавие `Company Stances (H / G / A)`, всичките 8
  вътрешни препратки обновени (`related`), плюс подсказки/термини (Auto-Cast 65% company HP, Auto-Go,
  Auto-Fight, Heal, Regroup, Veterancy, Bounty, High Ground weakness).
- `src/wiki/sections.ts`: „squad guides“ → „company guides“.
- `src/wiki/data/*.json` регенерирани (`wiki:data`: 20 файла, 2369 записа); `tests/wiki-data.test.ts`
  required glossary id → `company-stances`; нов `tests/t042-wiki-language.test.ts` (2 теста).
- Остава за следващи парчета: „squad“ в източниковите content JSON (bestiary, tips, achievements, skills,
  spells, lore, items, missions, affixes, gems, help-pages, tips-2) — одитът по-горе показва, че езикът идва
  от там и ще се чисти партида по партида заедно с проверките.

## Парче 2 — „squad“ език в content/text JSON (16.12 09:33, лек прозорец)

- 31 файла в `public/data/content/` и `public/data/text/` — 163 текстови срещания на „squad“ → терминология
  на играта: `company`/`companies`, `scout parties`, `scouting parties`, `company member/fatalities/casualty`,
  `company banner/formations/deployment`, `Company Stances/Movement/vision` и др.
- Запазени умишлено структурни ключове/идентификатори: `"id": "full-squad-hired"` (2×), `"category": "squad"`
  (10× в `loading-tips.json`), `"hint_key": "squad"` (tutorial) — не са игрателски текст.
- `src/tips.ts` (4 fallback текста) и `src/codex.ts` (1 fallback lore) синхронизирани с променените
  `public/data/text/loading-tips-50.json` и `bestiary-52.json` (иначе `tests/text-integration.test.ts` пада).
- `tests/t042-wiki-language.test.ts` разширен с проверка на всички content/text JSON (с изключение на
  структурните ключове) — 3 теста. `wiki:data` регенерирани (20 файла/2369 записа), `manifest` 4085 файла.

### Проверка (парче 2)

- `npx vitest run tests/t042-wiki-language.test.ts tests/wiki-data.test.ts` — 12 passed.
- `npx vitest run tests/text-integration.test.ts` — 5 passed.
- `npm run typecheck` 0; `biome lint` 0 грешки; `npm run validate` OK.
- Пълен `npx vitest run`: първи опит откри `text-integration` (fallback синхронизация — поправено в `src/tips.ts`/`src/codex.ts`);
  втори опит: 279 файла passed, 1 нестабилен `tests/sprites.test.ts` (timeout под паралелен товар), който при
  самостоятелен rerun минава 20/20. CI-ът пуска `--maxWorkers=1` — там няма паралелен товар.

## Парче 3 — класови магии на страниците на класовете (16.12 09:47, лек прозорец)

- `tools/build-wiki-data.mjs`:
  - `out.spells`: всеки spell носи `tags.cls` — `archer` (17), `necromancer` (19) или `common` (50 базови);
  - страниците на 4-те класа (warrior, archer, mage, necromancer) получават секция `Class Spells`
    (archer/necromancer — списък с всичките си вързани магии; warrior/mage — изрично, че нямат ексклузивни
    магии и ползват общите школи) и секция `Common Spell Schools` (Fire 9, Water 9, Air 7, Earth 16, Astral 9);
  - `related`: archer/necromancer — до 8 `spell/...` връзки; warrior/mage — 5 `glossary/school-...` връзки.
- `wiki:data` регенерирани (20 файла, 2369 записа). Нов `tests/t042-class-spells.test.ts` (3 теста).

### Проверка (парче 3)

- `npx vitest run tests/t042-class-spells.test.ts tests/wiki-data.test.ts tests/t042-wiki-language.test.ts` — 15 passed.
- `npm run typecheck` 0; `biome lint` 0 грешки; `npm run validate` OK.
- Пълен `npx vitest run` — 281 файла, **2196 passed / 1 skipped**, 0 failed.

## Парче 4 — props-story страници в wiki (16.12 10:05, лек прозорец)

- `tools/build-wiki-data.mjs`: 15 нови lore страници `lore/prop-*` от `public/props-story/props-story.json`
  (`cairn`, `bone-totem`, `vault`, `ledger`, `granary`, `kiln`, `weir`, `tithe-vault`, `boundary-obelisk`,
  `portcullis`, `well`, `strongbox`, `beacon`, `lantern`, `mill`) — всяка с `img` от атласа
  (`props-story/props-story.png`, координати от `frames['story/<key>']`, `sw/sh` от meta), описание,
  инфобокс (Kind: Story prop, Act, Atlas frame) и връзка към картата на акта.
- `wiki:data`: **2384 записа** (беше 2369), 20 файла, 0 placeholders; `index.json` съдържа 15-те `lore/prop-*`.
- Нов `tests/t042-props-story.test.ts` (2 теста: 15 страници в индекса; координатите съвпадат с кадрите и са в границите на атласа).

### Проверка (парче 4)

- `npx vitest run tests/t042-props-story.test.ts tests/wiki-data.test.ts` — 11 passed.
- `npm run typecheck` 0; `biome lint` 0 грешки; `npm run validate` OK.
- Пълен `npx vitest run`: 281 файла passed, **2197 passed / 1 skipped**, 1 нестабилен
  `tests/sprites.test.ts` (atlas CLI timeout под паралелен товар; при самостоятелен rerun 20/20 passed; CI пуска с `--maxWorkers=1`).

## Парче 5 — tint на предметните икони по рядкост (16.12 10:00, лек прозорец)

- `src/wiki/wiki.css`: добавени rarity класове за всички срещани в данните рядкости (`base`, `normal`, `magic`,
  `socket`, `runeword`; `unique`/`set` вече имаха; `common` е неутрален) — рамка/фон/заглавие на картата и
  инфобокса + `filter: drop-shadow(...)` върху самата икона (`.wiki-card-media .wiki-img`,
  `.wiki-infobox .wiki-img.is-hires-icon/.is-item-icon`) в цвета на рядкостта:
  magic синьо, base/normal стомана, socket кехлибар, runeword виолет.
- Нов `tests/t042-rarity-tint.test.ts` (2 теста: точното множество рядкости в данните; CSS класовете и glow
  за всяка рядкост).

### Проверка (парче 5)

- `npx vitest run tests/t042-rarity-tint.test.ts` — 2 passed.
- `npm run typecheck` 0; `biome lint` 0 грешки; пълен vitest в CI (`--maxWorkers=1`).

## Парче 6 — вътрешен статус „not ready“ и бройки по категории (16.12 10:02, лек прозорец)

- `src/wiki/App.tsx`: в страничната лента под hero статуса — бадж `Internal wiki · Status: not ready`
  (`role="note"`, клас `wiki-internal-status`).
- `src/wiki/HomePage.tsx`: нова секция `Entries by Category` с бележка `Internal build · Status: not ready ·
  {total} entries across {N} categories, regenerated by npm run wiki:data.` и чипове за всички 19 категории
  от `WIKI_INDEX.counts` (линк към съответния раздел).
- `src/wiki/wiki.css`: стилове `.wiki-internal-status`, `.wiki-counts-home`, `.wiki-counts-grid`, `.wiki-count-chip`.
- Нов `tests/t042-wiki-status-counts.test.ts` (2 теста: наличие на статуса и бройките в UI/CSS; сборът на
  `counts` = 2384 = `entries.length` и всяка от 19-те категории е покрита).

### Проверка (парче 6)

- `npx vitest run tests/t042-wiki-status-counts.test.ts` — 2 passed.
- `npm run typecheck` 0; `biome lint` 0 грешки; пълен vitest в CI (`--maxWorkers=1`).

## Парче 7 — gated текстове: мотивация, баланс, THE LEDGER, лабиринт (16.12 10:04, лек прозорец)

- `tools/build-wiki-data.mjs`: 4 нови glossary бележки с `gate: { a: 4 }` (скрити при Hide spoilers преди Акт IV):
  - `cycle-motivation` — „Why the March Repeats“ (мотивация на цикъла: крайят на Акт IV се връзва с началото на Акт I,
    само паметта и отключените трудности минават прага);
  - `balance-philosophy` — „Balance: Every Gain Costs Something“ (всяка печалба струва нещо, без морални етикети);
  - `the-ledger` — „THE LEDGER“ (ledger_line на всяка мисия, deed редове при избори, финален recap без дубликат);
  - `labyrinth-cycle` — „The Labyrinth & Difficulty Cycle“ (край = начало, отключване поред, таван 99 на Hell,
    собствена памет/записи/игра на играча).
- `wiki:data`: **2388 записа** (беше 2384), 20 файла, 0 placeholders.
- Нов `tests/t042-gated-texts.test.ts` (2 теста: 4-те записа съществуват, индексирани, с gate `{a:4}`, текст >120 знака,
  икона съществува; взаимни връзки и ключови думи).

### Проверка (парче 7)

- `npx vitest run tests/t042-gated-texts.test.ts tests/wiki-data.test.ts tests/wiki-spoilers.test.ts` — 16 passed.
- `npm run typecheck` 0; `biome lint` 0 грешки; пълен vitest в CI (`--maxWorkers=1`).

## Парче 8 — 48-те skill икони от `skillicons` атласа (16.12 10:25, лек прозорец)

- `tools/build-wiki-data.mjs`: `out.skills` (96 записа) вече ползват реалния атлас `public/skillicons/skillicons.png`
  (48 кадъра: 4 класа × 3 дървета × 4 тира; meta 1024×192) вместо fallback `itemicons/sh-material.png`:
  frame key = `${cls}/${treeIdx*4 + (tier-1)}` (treeIdx по реда на дърветата в `skill-trees.json`), `img.atlas`
  с точни координати и `label` = името на умението. Всичките 48 кадъра се ползват.
- `wiki:data`: 20 файла, 2388 записа; `skills.json` — 96/96 с `src: "skillicons/skillicons.png"`.
- Нов `tests/t042-skill-icons.test.ts` (2 теста: 48 кадъра 4×12 + PNG; всички 96 умения сочат атласа,
  координатите съвпадат с кадър от същия клас, 48-те кадъра са покрити).

### Проверка (парче 8)

- `npx vitest run tests/t042-skill-icons.test.ts tests/wiki-data.test.ts` — 11 passed.
- `npm run typecheck` 0; `biome lint` 0 грешки; `npm run validate` OK; пълен vitest в CI (`--maxWorkers=1`).
