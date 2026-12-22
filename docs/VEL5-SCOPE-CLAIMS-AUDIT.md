# VEL5 — Одит на публичните твърдения за обхвата на Thornvael

- **Дата:** 2026-12-22
- **Агент:** Antigravity
- **Обхват на проверката:** `README.md`, `index.html`, `docs/ivan-paket9/paket9-096.md` (чернова за store описание).
- **Статус:** `DRAFT READY — чака одобрение от Ивайло`. Нищо публично не е променено и не е публикувано. Без нови обещания.

## Обобщение на вердиктите

| Вердикт | Брой | Значение |
|---|---:|---|
| **ДОКАЗАНО** | 12 | Потвърдено в репото / данните / съществуващите одити и медии. |
| **В РАБОТА** | 9 | Частично готово, в активен playtest или отбелязано като `[ДИЗАЙН]`. |
| **МАХНИ** | 4 | Подвеждащо или надхвърля текущата играема реалност; да се махне/смекчи при публична употреба. |

**Общо проверени твърдения:** 25

## Таблица на твърденията

| # | Твърдение | Източник (`file:line`) | Вердикт | Доказателство / Честна бележка |
|---:|---|---|---|---|
| 1 | „In development — not yet ready to play.“ | `README.md:26`, `README.md:99` | **ДОКАЗАНО** | Честен етикет; няма обещана дата за излизане. |
| 2 | „No release date is promised here.“ | `README.md:99` | **ДОКАЗАНО** | Съответства на реалния статус и политиката в `paket9-096.md:5`. |
| 3 | Реален геймплей запис (`gameplay.gif`) и 3 скрийншота (`shot-town.png`, `shot-shop.png`, `shot-combat.png`) | `README.md:33-42` | **ДОКАЗАНО** | Файловете съществуват в `docs/media/` (`gameplay.gif`, `shot-combat.png`, `shot-shop.png`, `shot-town.png`, `social-preview.png`). |
| 4 | Един герой, наемници („you hire mercenaries, pay them, command them in battle“) | `README.md:13-14`, `README.md:51` | **В РАБОТА** | В данните и `paket9-096.md:13,176` реалният лимит е **1 наемник наведнъж**; „a company of hired swords“ и „wages/debts“ звучат като по-голям отряд/система за заплати от доказаното. |
| 5 | „Thornvael gives you a ledger — contracts, wages, debts“ | `README.md:48`, `README.md:60` | **МАХНИ** | Според `paket9-096.md:131` системата **Ledger (дълг/колектори)** е `[ДИЗАЙН]` (не е имплементирана). Да се остави само като тема/атмосфера или да се махне като механика. |
| 6 | „bounty contracts“ в хъба | `README.md:60` | **МАХНИ** | Според `paket9-096.md:134` bounty контрактите са `[ДИЗАЙН]` (пакет9-014, не са имплементирани). |
| 7 | „One continuous act map“ | `README.md:53-54` | **В РАБОТА** | Акт I е свързан и се playtest-ва end-to-end (`README.md:93`, `docs/GS2-SEEDED-REGRESSION.md`). Актове II–IV са в разработка. |
| 8 | „Paperdoll heroes“ — екипировката се вижда на портрета и спрайта | `README.md:55-56` | **В РАБОТА** | Портретната кукла и частични слоеве съществуват (`docs/Q151-SEAMLESS-PAPERDOLL.md`, `docs/VEL1-BOSS-UNIT-PIPELINE-AUDIT.md`), но не всички предмети/посоки са завършени. |
| 9 | „The four acts“ — Акт I готов/свързан; Актове II–IV „in development“ | `README.md:62-73` | **ДОКАЗАНО** | Честно е отбелязано в `README.md:67-73`, че Актове II–IV са `in development`. |
| 10 | „Act I currently holds 11 main quests and 13 side quests“ | `README.md:71`, `paket9-096.md:13,149` | **ДОКАЗАНО** | Потвърдено в данните и в `paket9-096.md:149`. |
| 11 | Четири класа: Warrior, Mage, Archer, Necromancer (мъжки и женски герой) | `README.md:75-84`, `paket9-096.md:13,150` | **ДОКАЗАНО** | Потвърдено в данните и `paket9-096.md:150`. |
| 12 | „The spellbook holds 50 spells“ | `README.md:84`, `paket9-096.md:13,152` | **ДОКАЗАНО** | Потвърдено в `paket9-096.md:152`. |
| 13 | „the skill trees hold 61 nodes … not every active node is castable yet“ | `README.md:85-87`, `paket9-096.md:13,153` | **ДОКАЗАНО** | Честна бележка (26/38 active node-ове не са castable според `paket9-096.md:153`). |
| 14 | „hero sprites in 16 directions, enemies, bosses, townsfolk, props, icons, portraits… being wired slice by slice“ | `README.md:94-96` | **В РАБОТА** | Потвърдено от `docs/VEL1-BOSS-UNIT-PIPELINE-AUDIT.md` (56 атласа в 16 посоки; 4/16 боса със собствен арт). |
| 15 | Технически стек: TypeScript, `src/sim/`, PixiJS v8, Preact, Vite, `vite-plugin-pwa`, Vitest, Playwright, GitHub Pages | `README.md:106-137` | **ДОКАЗАНО** | Съответства на конфигурацията и скриптовете в репото. |
| 16 | „Gamepads are supported. On touch devices a joystick appears“ | `README.md:128-129` | **В РАБОТА** | Кодът има touch UI (`index.html:152-157`), но липсва свежа проверка на реални телефони и gamepad в скорошните QA доклади. |
| 17 | „a four-act campaign … multi-phase bosses“ в meta description | `index.html:10` | **МАХНИ** | В `<meta name="description">` звучи като завършена 4-актова кампания. Да се уточни на `Act I in active playtesting; Acts II–IV in development` и да се махне `multi-phase bosses`, докато не се докаже за всички босове. |
| 18 | „deep loot“ в meta description и README | `index.html:10`, `README.md:57-58` | **В РАБОТА** | Има affixes/rare/unique/sets/runes/gems в данните, но част от `crafting`/алхимия системите са само данни (`docs/PROP7-ALCHEMY-AUDIT.md`: 20 alchemy рецепти не се четат от `src/`). |
| 19 | „crafting and salvage“ като готова функция | `README.md:58` | **В РАБОТА** | `docs/PROP7-ALCHEMY-AUDIT.md` показва, че crafting/transmute UI пътят не е напълно достъпен за играча; да се отбележи като в разработка. |
| 20 | „including the name of whoever killed you“ в store чернова Вариант A | `docs/ivan-paket9/paket9-096.md:42` | **МАХНИ** | Самият документ (`paket9-096.md:64`) признава, че това е `[ДИЗАЙН]`, а не проверена имплементация. Задължително се маха от Вариант A. |
| 21 | „Retreat is a strategy: flee stronger enemies, return to town, gear up…“ | `docs/ivan-paket9/paket9-096.md:44,73` | **ДОКАЗАНО** | Наблюдаван базов loop в текущия билд (`paket9-096.md:123`). |
| 22 | „one hero, one mercenary“ (Вариант A) | `docs/ivan-paket9/paket9-096.md:44,69` | **ДОКАЗАНО** | Съответства на реалния лимит от 1 наемник наведнъж. |
| 23 | Store Вариант B: Ledger, loyalty, faction war, bounty, arena, crafting, runes, alchemy, fishing/hunting, home, pet, transmog, corruption, seasons, day/night, caravans, random encounters, secret bosses, NG+, fragments, seed, Hardcore/Solo/Speedrun | `docs/ivan-paket9/paket9-096.md:79-143` | **В РАБОТА** | Правилно маркирани като `[ДИЗАЙН]` и gated. Не бива да се публикуват като обещания преди имплементация и playtest. |
| 24 | „No multiplayer / leaderboard / online promises“ | `docs/ivan-paket9/paket9-096.md:165,173` | **ДОКАЗАНО** | В `README.md` и `index.html` също няма обещания за мултиплейър. |
| 25 | „No promised play hours“ (часове геймплей) | `README.md`, `index.html`, `paket9-096.md` | **ДОКАЗАНО** | Нито един от проверените текстове не обещава конкретен брой часове геймплей. |

## Предложен честен текст (чернова за одобрение от Ивайло)

> **Не е публикувано.** Без нови обещания, без дата, без цена, без мултиплейър, без брой часове.

### EN (кратко)

> **Thornvael** is a dark-fantasy tactical RPG in active development for the browser. Lead one hero (Warrior, Mage, Archer or Necromancer) with one hired mercenary at a time through **Act I**: 11 main quests and 13 side quests in connected regions around Thornwick. Fight real-time tactical encounters, retreat to town to re-equip and restock, and build across 50 spells and 61 skill nodes (some active nodes are still being wired up). Acts II–IV and additional systems are in development. No release date is promised.

### BG (кратко)

> **Thornvael** е dark-fantasy тактическо RPG в активна разработка за браузър. Водиш един герой (Warrior, Mage, Archer или Necromancer) с един нает наемник наведнъж през **Акт I**: 11 главни и 13 странични куеста в свързани зони около Thornwick. Водиш тактически битки в реално време, отстъпваш до града за по-добра екипировка и провизии, и развиваш героя през 50 заклинания и 61 умения (част от активните умения все още се свързват). Актове II–IV и допълнителните системи са в разработка. Няма обещана дата за излизане.

### Препоръка за `index.html:10` (само след „да“ от Ивайло)

```html
<meta name="description" content="Thornvael — a dark-fantasy tactical RPG in the browser: four classes, Act I in playtesting (Acts II–IV in development), one hired mercenary at a time, and deep itemisation. In development.">
```

## Следващи стъпки (след одобрение от Ивайло)

1. Ивайло одобрява или коригира таблицата и краткия текст.
2. По решение на Ивайло: махане на „ledger/wages/debts“ и „bounty contracts“ като механики от `README.md:48,60`, корекция на `index.html:10`, и махане на „including the name of whoever killed you“ от Вариант A в `paket9-096.md:42`.
