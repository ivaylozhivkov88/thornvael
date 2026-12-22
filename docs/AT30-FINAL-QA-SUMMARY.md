# AT30 — Финален сборен QA отчет (`AT1`–`AT29`)

**Дата:** 2026-12-22 Sofia  
**Агент:** Antigravity (`Gemini Helium Low`)  
**Обхват:** Само тестове и одити (read-only върху `src/`, `public/`, модел на герой, UI стилове, paperdoll, map data; DeepSeek `Q10`/`RDY8`/`TP1` не са пипани).

## Сборна таблица (`AT1`–`AT29`)

| Задача | Тема | Vitest / Smoke | Ключова находка |
|---|---|---|---|
| AT1 | Playtest Act 1–4 | 4/4 акта, 0 errors | 46 мисии + 4 града зареждат чисто |
| AT2 | Баланс Act 1–4 | data audit | `gorrathul` (720 HP) > `vesperion` (580 HP); 46/46 мисии без reward в `campaign.json` |
| AT3 | Save/Load тест | 9/9, 93/93 PASS | `SAVE_VERSION = 8` (v1→v8); липсва отделен тест за `migrateQuestSave` |
| AT4 | UI припокриване | Playwright, 0 errors | `LIFE`/`MANA` `bottom=722`; `belt-slot-1` × `dialogue-queue-count` (`51 px²`) |
| AT5 | Магии и умения | 21/21, 139/139 PASS | `Heartseeker` е и в `spells.json`, и в `spells-new.json` |
| AT6 | Предмети/Loot | 26/26, 166/166 PASS | 176 предмета, 134 униката; 4 `unsourced` тома (`q15`) |
| AT7 | Аудио/Asset manifest | manifest audit | `assets.json` 10,177/0 dup; **2,399 `.b64` файла (679.66 MiB)** |
| AT8 | Sim детерминизъм | 11/11, 73/73 PASS | 300 units `<0.5ms/step`, детерминизъм зелен |
| AT9 | Куестове | 28/28, 209/209 PASS | 56/103 side-quests без `steps`; `sq62`–`sq65` липсват в `quest-specs.json` |
| AT10 | Икономика | 10/10, 83/83 PASS | Няма infinite-gold грешки |
| AT11 | Наемници | 4/4, 17/17 PASS | 1-mercenary cap зелен |
| AT12 | Фракции | 2/2, 7/7 PASS | Няма отделни `*faction*.test.ts` тестове |
| AT13 | Карта/пътища | 27/27, 289/289 PASS | `arrived=30 diedEnRoute=0` |
| AT14 | Достъпност | 3/3, 56/56 PASS (1 skip) | Няма отделни `*a11y*`/`*contrast*` тестове |
| AT15 | Производителност | 2/2, 10/10 PASS | Top chunk `heroui` (`909.4 KiB`) |
| AT16 | Локализация BG/EN | 4/4, 15/15 PASS | 0 съвпадения за „семе/семена“ в `public/data/` |
| AT17 | Patreon/Store честност | docs audit | 0 измамни твърдения; self-flagged `paket9-096.md:42` |
| AT18 | Сигурност save | code audit | Риск `LOW–MEDIUM` (FNV-1a optional checksum, reviver/bounds) |
| AT19 | Мобилен UI | 3/3, 20/20 PASS | 4 CSS празнини (safe-area/touch-action/orientation) |
| AT20 | Клавиатура/мишка | 3/3, 23/23 PASS | Всички контроли зелени |
| AT21 | Босове фази | 12/12, 98/98 PASS | 16/16 фази; `special_callouts` 10/16; `mods` 3/16 |
| AT22 | Elite врагове | 11/11, 51/51 PASS | 20 `SUPER_UNIQUES`, 12 модификатора |
| AT23 | Капани | 2/2, 23/23 PASS | `setTrap` + `TelegraphedHazard`; липсват disarm/detection/шипове |
| AT24 | Време/сезони | 3/3, 15/15 PASS | 7 биома, 7 ефекта, 7 `WeatherKind` |
| AT25 | Ден/нощ | 3/3, 32/32 PASS | Реален цикъл (`DAY_TICKS = 9000`, vision `8→6`) |
| AT26 | Инвентар filter/sort | 2/2, 11/11 PASS | Няма filter/sort в `src/heroui.ts` |
| AT27 | Hardcore / NG+ | 7/7, 39/39 PASS | NG+ вързан (`save.ts` cap `<=2` vs `flow.ts`); Hardcore/Solo/Speedrun не са вързани |
| AT28 | Постижения | 2/2, 6/6 PASS | **120/120 дубликати** в `achievements-4.json` |
| AT29 | Аудио регресия | 13/13, 105/105 PASS | Всички аудио/гласови тестове зелени |

## Топ приоритети за следващо почистване (за решение от Ивайло)
1. **Висок:** Премахване на 2,399 `.b64` файла (**679.66 MiB**) след wiring (`AT7`) — за да падне Deploy артефактът под 1 GB.
2. **Висок:** Почистване на 120-те дублирани ID-та в `achievements-4.json` (`AT28`).
3. **Среден:** Фикс на `LIFE`/`MANA` `bottom=722` и `belt-slot-1` × `dialogue-queue-count` overlap (`AT4`).
4. **Среден:** Проверка на `gorrathul` vs `vesperion` HP (`AT2`) и `ngPlusTier <= 2` cap в `src/save.ts` (`AT27`).
5. **Среден:** Реализация на инвентар filter/sort (`AT26`) и Hardcore/Solo/Speedrun режими (`AT27`).
