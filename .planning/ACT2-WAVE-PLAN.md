# Act II–IV — инвентаризация и вълни (преди старт на Акт II)

> Дата: 2026-12-08 · Само анализ, нула код · Източници: `public/data/**`, `src/worlds/*.map.json`, `src/*.ts`, `tests/*.test.ts`
> Свързани стари документи: `.planning/PLAN-ACTS-2-3-4.md`, `.planning/act2/ACT2-DESIGN.md`, `.planning/act3/ACT3-DESIGN.md`.
> **Внимание:** числата в старите планове са остарели (напр. „22/22 Act 1 куеста“ — реално са **17**; „90 куеста без стъпки“ — вярно, но не „с `steps: []`“, а **без поле `steps` изобщо**). Тук числата са премерени на 2026-12-08.

## Резюме

- **Скелетът на Акт II–IV е готов и играе**: 46 мисии (`m01`–`m46`), 3 stitching карти (`act2/3/4-world.map.json`) с 12/12/11 зони + град, 50 campaign възела, 46 roster-а, 46 mission-texts, 46 radio записа, 290 achievement-а, 24 мерка (6/акт), 4 супер-юника на акт, NG+ работещ в код.
- **Липсва дълбочината**: 90 NPC куеста за Акт II–IV нямат `steps` (не се зареждат въобще), 35 зони нямат `objective`, 9 боса нямат дефиниция в `bosses.json`, 11 мисии нямат награден тригер, а в градовете на Акт II–IV **нито един** NPC няма `id` — значи нито един stepped куест не може да бъде предложен.
- Картите на Акт II–IV са с много тънък набор от семейства (5 / 10 / 6 при 36 в ростерите), което прави част от kill-куестовете и старите `quest-specs` неизпълними.
- Обемът е ~**90 куеста + 35 зони + 23 бос-слота + 46 giver-диалога + 11 награди + 3 градски NPC roster-а**; реалистично **8–9 вълни по ~1 агент-ден**.
- Първа вълна е вертикален срез: **m12 Redmarsh Border + 2 куеста**, напълно играеми от влизане до награда.
- Две паралелни данни съществуват и не се ползват: `src/data/act2/quests.json` (26 куеста със стъпки) и `src/data/act3/quests.json` (26) — шаблонни, с несъществуващи giver id-та; `src/data/act4/` ги няма.

## Блокери

| # | Блокер | Файл(ове) | Какво точно липсва |
|---|---|---|---|
| B1 | Градските NPC на Акт II–IV нямат `id` | `src/worlds/act2-world.map.json`, `act3-…`, `act4-…` → `towns[0].npcs[]` | 12/12/12 NPC-та с име и `text` ключ, но **0 с `id`**. `SteppedQuestAdapter.offer()` търси giver по `id` (Act1: 17 от 31 имат `id`) → в Акт II–IV не се предлага нито един куест. |
| B2 | 90 куеста без `steps` | `public/data/content/side-quests.json`, `-2`, `-3`, `-4` | Act2 23, Act3 34, Act4 33 куеста **нямат поле `steps`**. `main.ts` филтрира `Array.isArray(d.steps)` → те изобщо не влизат в runtime. Act1: 17/17 със стъпки. |
| B3 | Няма зонови цели | `src/worlds/act2/3/4-world.map.json` → `zones[].objective` | Act1: 17/17 зони с `objective` (`take`/`fetch`/`su`/`boss`). Act2–IV: **0/35**. `clearedZoneIds` пада на „избий всички“ — работи, но без цел, без маркер и без `su`/`boss` край. |
| B4 | Липсващи бос дефиниции и конфликтни имена | `public/data/content/bosses.json`, `mission-rosters.json` | `bosses.json` = 13 записа. Ростерите сочат 16 боса; **9** нямат дефиниция (фази, `pre_fight`, `death_scene`): `lady-selene`, `matriarch-voss`, `malakor-the-drowned`, `the-peat-monolith`, `captain-draven`, `pyre-marshal-kael`, `high-tide-oracle`, `ironclad-leviathan`, `inquisitor-varro`. Плюс разминаване кой е финален: m35 (`pyre-marshal-kael` vs `lord-captain-korvus`), m45 (`vesperion` vs `arch-warden-korrath`), m46 (`ashkarath` vs `ember-overlord-vorak`), m32 (`the-peat-monolith` vs `elder-juggernaut`). |
| B5 | 11 мисии без награден тригер | `src/worlds/act3-world.map.json`, `act4-world.map.json` | `enter-<zone>` тригерите с `giveMoney`/`giveXp`/`dropGold`/`addItem`: Act2 12/12, Act3 10/12 (липсват **m27, m29**), Act4 **2/11** (липсват m37–m46 без m36/m41). Тестът `mission-rewards.test.ts` ги държи в allowlist. |
| B6 | Картите не отразяват ростерите | `src/worlds/*-world.map.json` → `units[].family` | Act2 карта: 5 семейства, ростери: 36; Act3: 10; Act4: 6. 29–36 от 40 `quest-specs` семейства нямат spawn в съответния акт → kill-целите са неизпълними. |
| B7 | Giver-и без диалог/място | `npc-dialogues.json`, `field-npcs.json`, world maps | 46 куеста сочат giver без `npc-dialogues` запис (Act2 9, Act3 18, Act4 19). Още 22 giver-а в Акт III/IV са **имена** (`"Well-Wright Maren"`, `"Captain Mara"`), не id-та. `field-npcs.json` (46 записа) се ползва само от тестове/wiki — не се спаунва в картите. |

## Инвентар

| Компонент | Файл(ове) | Има/Няма | Брой |
|---|---|---|---|
| Мисии (текст/сцени) | `public/data/content/missions.json` | има | 46 (11/12/12/11 по акт) |
| Mission brief/debrief | `mission-texts.json` | има | 46 |
| Mission radio | `mission-radio.json` (+`-extra`) | има | 46 |
| Mission ростери | `mission-rosters.json` | има | 46 (3 семейства всеки; бос на 16) |
| Campaign възли | `public/data/campaign.json` | има | 50 (12/13/13/12 с градовете) |
| Stitched карти | `src/worlds/act{1..4}-world.map.json` | има | 17/13/13/12 зони, 1 град всяка |
| Зонови цели | `zones[].objective` | **липсва за II–IV** | Act1 17, Act2–IV 0 |
| Бос дефиниции | `bosses.json` | частично | 13 (от 16 roster боса; Act2 само 1) |
| Бос диалози | `boss-dialogue.json` | има | 25 (всички 16 roster + финални) |
| Бос barks | `boss-extra.json` | има | 19 |
| Cutscenes | `cutscenes.json` | има | 8 (start/end на акт) |
| Mission cutscene скриптове | `cutscene-scripts.json` | частично | 24 (6/акт при 12/12/11 мисии) |
| Act endings/epilogues | `act-endings.json`, `act-epilogues.json` | има | 4 + 4 |
| Stepped куестове Act1 | `side-quests-3.json` | готови | 17 (3–6 стъпки, всички trigger типове) |
| Stepped куестове Act2–IV | `side-quests*.json` | **без `steps`** | 90 (23/34/33) |
| Quest specs (стар tracker) | `quest-specs.json` | има | 103 (`m01`–`m46` + `any`) |
| Готови, но неизползвани куестове | `src/data/act2/quests.json`, `act3/quests.json` | неизползвани | 26+26 (шаблонни журнали, невалидни giver id) |
| Градски NPC (данни) | `npcs.json` | има | 18 (Thornwick 8, Redmarsh 3, Oakhaven 4, Ironcamp 3) |
| Field NPC (данни) | `field-npcs.json` | има, не се спаунва | 46 (13/11/11/11) |
| NPC диалози | `npc-dialogues.json` | частично | 248 реда за 31 NPC (почти само Act1 + градове) |
| Super-uniques | `src/sim/super-uniques.ts` | има | 20 (8/4/4/4), 0 закачени като зонови цели в II–IV |
| Mercenaries | `mercenaries.json` | има | 24 (6/акт) |
| Uniques | `uniques.json`, `-2`, `-3` | има | 38/48/50 |
| Item sets | `item-sets.json`, `-2` | има | 10/10 |
| Affixes | `affixes.json`, `-2` | има | 48/60 |
| Achievements | `achievements.json`, `-2/-3/-4`, triggers | има | 50/60/60/120 (+ тригери) |
| Codex | `codex-entries.json`, `-2` | има | 60 (акт-тагнати 17/14/15/14) + 22 (11/11 Act3/4) |
| Map locations | `map-locations.json`, `-2`, `-3` | има | 50/44/40 |
| Economy | `xp-curve.json` (80 lvl), `difficulty-curve.json`, `new-prices.json` (112), `gear-prices.json` (129), `vendor-stock.json` (12) | има | — |
| NG+ | `flow.ts`, `campaign.ts`, `characters.ts`, `mission-runtime.ts` | има | тирове 0–2, тестове |

## Вълни (8–9 × ~1 агент-ден)

Правило за всяка вълна: **една тема**, зелен чек преди комит, никакъв рефакторинг извън обхвата.

### Вълна 1 — Вертикален срез: m12 + 2 куеста (пилот)
- **Цел:** от влизане в Redmarsh до награда за куест, без ръчни хакове.
- **Файлове:**
  - `src/worlds/act2-world.map.json` — `id` на 3-та градски NPC (bram/tull/zahra) + `objective` на зона `m12` (напр. `take` на elite с item).
  - `public/data/content/side-quests.json` — `steps` за **2** куеста с налични giver-и и диалози: `sq07-the-canyon-audit` (npc-bram-quartermaster) и `sq09-the-bitter-well` (npc-tull-water-seller), gate `unlocks_after: "m12-redmarsh-border"`.
  - `public/data/content/npc-dialogues.json` — `quest_id` връзки за двата giver-а (accept/turn-in).
  - `tests/act2-quest-offers.test.ts` (нов) — offer mark, accept, kill/collect, turn-in.
- **Проверка:** `npx vitest run tests/act2-quest-offers.test.ts tests/sidequests-adapter.test.ts tests/act2-large-maps.test.ts`; `npx tsc --noEmit`.
- **НЕ влиза:** останалите 21 куеста, босове, cutscene, баланс на Акт II.

### Вълна 2 — Акт II: останалите куестове + giver-и
- **Цел:** 23/23 куеста в Акт II със стъпки и реален giver.
- **Файлове:** `side-quests.json`, `side-quests-2.json`, `side-quests-3.json` (само `act:2` редове), `npc-dialogues.json`, `src/worlds/act2-world.map.json` (5 field NPC като градски/порта NPC с `id`: `field-warden-hale`, `field-miner-tomas`, `field-alkali-drover`, `field-wardstone-surveyor`, `field-cistern-guard`), `tests/act2-quests.test.ts` (нов, по образец на `act1-quests.test.ts`).
- **Проверка:** `npx vitest run tests/act2-quests.test.ts tests/quest-validate.test.ts tests/quest-chains.test.ts`; `npx tsc --noEmit`.
- **НЕ влиза:** Акт III/IV, зонови цели, босове.

### Вълна 3 — Акт II: зонови цели, семейства, награди
- **Цел:** всяка от 12-те зони има цел; картите носят семействата от ростерите.
- **Файлове:** `src/worlds/act2-world.map.json` (`zones[].objective`, `units[].family`, `su` маркери), `tests/zone-objectives.test.ts` (разширение за Акт II), `tests/act2-large-maps.test.ts`.
- **Проверка:** `npx vitest run tests/zone-objectives.test.ts tests/act2-large-maps.test.ts tests/mission-rewards.test.ts`.
- **НЕ влиза:** бос дефиниции, cutscene, Акт III.

### Вълна 4 — Акт II: босове, SU, cutscene-и
- **Цел:** 3-те бос слота на Акт II (m16/m19/m23) с пълни дефиниции; 4-те SU закачени като цели.
- **Файлове:** `bosses.json` (3 нови/попълнени), `mission-rosters.json` (сверка), `boss-dialogue.json`/`boss-extra.json` (само липсващи), `cutscene-scripts.json` (още 6 за m12–m23), `src/worlds/act2-world.map.json` (SU units).
- **Проверка:** `npx vitest run tests/boss-encounters.test.ts tests/p2-boss-encounters.test.ts tests/cutscene-scripts.test.ts tests/mission-content.test.ts` (ако няма такъв — `tests/content-extras.test.ts`).
- **НЕ влиза:** Акт III/IV.

### Вълна 5 — Акт III: куестове + град + giver-и
- **Цел:** 34/34 куеста; Oakhaven NPC с `id`; 18-те липсващи giver-а.
- **Файлове:** `side-quests.json`, `-2`, `-3`, `-4` (`act:3`), `npc-dialogues.json`, `src/worlds/act3-world.map.json`; `tests/act3-quests.test.ts` (нов).
- **Проверка:** `npx vitest run tests/act3-quests.test.ts tests/quest-validate.test.ts tests/act3-large-maps.test.ts`.
- **НЕ влиза:** зонови цели, босове, Акт IV.

### Вълна 6 — Акт III: зонови цели, награди, семейства
- **Цел:** 12 зони с цел; m27/m29 наградени; семейства по ростери.
- **Файлове:** `src/worlds/act3-world.map.json`, `tests/mission-rewards.test.ts` (allowlist се свива с 2).
- **Проверка:** `npx vitest run tests/zone-objectives.test.ts tests/act3-large-maps.test.ts tests/mission-rewards.test.ts`.
- **НЕ влиза:** босове, cutscene, Акт IV.

### Вълна 7 — Акт III: босове + cutscene
- **Цел:** бос слотове m28/m32/m33/m35 с дефиниции и сверка на имената; 6 cutscene-а.
- **Файлове:** `bosses.json`, `mission-rosters.json`, `boss-dialogue.json`, `cutscene-scripts.json`, `src/worlds/act3-world.map.json`.
- **Проверка:** `npx vitest run tests/boss-encounters.test.ts tests/cutscene-scripts.test.ts tests/campaign-act3.test.ts`.
- **НЕ влиза:** Акт IV.

### Вълна 8 — Акт IV: куестове, град, цели, награди
- **Цел:** 33/33 куеста; Highcrest NPC с `id`; 11 зонови цели; 9 липсващи награди.
- **Файлове:** `side-quests.json`, `-2`, `-3`, `-4` (`act:4`), `npc-dialogues.json`, `src/worlds/act4-world.map.json`, `tests/mission-rewards.test.ts` (allowlist → празен), `tests/act4-quests.test.ts` (нов).
- **Проверка:** `npx vitest run tests/act4-quests.test.ts tests/zone-objectives.test.ts tests/act4-large-maps.test.ts tests/mission-rewards.test.ts`.
- **НЕ влиза:** финални босове, NG+ баланс.

### Вълна 9 — Акт IV: босове, финали, NG+, икономика
- **Цел:** m40/m43/m44/m45/m46 бос дефиниции + канон; NG+1/NG+2 преминат; цени/тиъри на късните актове.
- **Файлове:** `bosses.json`, `mission-rosters.json`, `boss-dialogue.json`, `cutscene-scripts.json` (act4), `src/worlds/act4-world.map.json`, `src/data/new-prices.json`/`gear-prices.json` само ако тестът иска.
- **Проверка:** `npx vitest run tests/campaign-act4.test.ts tests/nightmare-hell.test.ts tests/act4-large-maps.test.ts tests/campaign-balance.test.ts`; `npx tsc --noEmit`; `node tools/validate-all.mjs`.
- **НЕ влиза:** нови системи, UI редизайн, арт.

### (по избор) Вълна 10 — Кръстосана полировка
- **Цел:** codex/achievements/map-locations тагове за Акт II–IV, wiki, дребни текстови дупки.
- **Файлове:** `codex-entries-2.json`, `achievements-*`, `map-locations-*`, `tests/wiki-spoilers.test.ts`.
- **Проверка:** `npx vitest run tests/wiki-spoilers.test.ts tests/achievement-triggers.test.ts`.

## Какво не знам / за решение от собственика

1. **Кои куестове да са канон за Акт II–IV?** Предложение по подразбиране: ползваме 90-те в `side-quests*.json` (имат briefing/reward/unlocks_after), а `src/data/act2|act3/quests.json` (26+26 шаблонни) се оставят неизползвани и се архивират.
2. **Зонови цели за всяка зона или само за финалните?** По подразбиране: 1 цел на зона, точно като Акт I (`take`/`fetch`/`su`/`boss`), за да работи `clearedZoneIds` по дизайн C.
3. **Кой е канон за босовете — ростерите или `bosses.json`?** По подразбиране: `bosses.json` е канон (той дава фази и сцени), ростерите се пренаписват към него; m35 = `lord-captain-korvus`, m45 = `arch-warden-korrath`, m46 = `ember-overlord-vorak`.
4. **Къде да стоят field NPC-ите на Акт II–IV?** По подразбиране: в града до портите (както `field-cairn-pilgrim` в Thornwick), а не като units в пустошта — по-евтино и по-стабилно за куест оферти.
5. **Колко голям е срезът за Вълна 1?** По подразбиране: m12 + 2 куеста + 1 зонова цел, **без** cutscene и без бос — за да се докаже веригата „оферта → приемане → прогрес → награда“ за 1 ден.
