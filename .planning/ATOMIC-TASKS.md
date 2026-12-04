# ATOMIC-TASKS — оставаща работа по Thornvael

Планов файл. Не променя код; всяка задача се изпълнява отделно.

## Актуален статус (2026-12-04)

Целта е една: **красиво + бързо + леко**. Затова планът има две равностойни писти — визия (R/P/Q) и производителност (F), а не „първо всичко красиво, после оптимизация“.

| Вече в `main` | Комит | Бележка |
|---|---|---|
| Render стъпка 1 (fog + vignette) | `617cad9` | затваря част от R-08…R-12 визуалния обхват |
| Render стъпка 2а (bake сенки + AO на сгради) | `ea8397f` | **R-07 е реално готов** (AO при bake, не в `render.ts`); R-04…R-06 остават за юнитите |
| Auto-quality по устройство/мрежа | `af50846` | M-01, M-02 покрити; M-03…M-06 остават като измерване |
| CI/Deploy зелени | 47304321339 / 47304321295 | |

Промени в подредбата спрямо първоначалния план:
- **R-07** се отбелязва като готов (направен в `src/terrain.ts` вместо отделен модул); R-04…R-06 (сенки на юнитите) остават и изискват `src/render.ts` + одобрение.
- **Вълна 1 (CI 45485808559)** е историческа — run-ът е стар; C-02…C-07 се изпълняват само ако се появи нов провал. C-08 остава финален gate.
- **Вълна 15 (F)** е нова — идва от `.planning/APP-ANALYSIS.md` и се изпълнява паралелно с визуалните вълни, защото печалбите са в същите файлове (`main.ts`, `render.ts`).

## Как се изпълнява

1. Прочети „Вълна 0“ и вземи 8-те решения с потребителя — без тях не се започва.
2. Изпълнявай задачите по ID и вълни; една задача = един worktree, един commit, един PR.
3. Всяка задача има изрична `Проверка`; ако тя не е зелена, задачата не е готова.
4. След зелена проверка: commit, PR, зелен CI; едва тогава следващата задача.
5. Не обединявай задачи и не добавяй функции извън описаните; при ново решение — първо решителна задача.

## Твърди ограничения (важат за всяка задача)

- `src/render.ts` се пипа само от задачите с „Одобрение: да“; commit само след преглед от потребителя.
- `src/terrain.ts` е забранен от HANDOFF §5, докато R-02 не го отвори изрично и писмено.
- Не се пипат untracked `.planning/*`, `debug.log`, `tools/fit-champion.py`.
- Render задачите не променят `src/sim`, размери на карта, collision, spawns, quests или saves.
- Не се отслабват тестове, skip-ове, retries или assertions. Нов skip — само с решение по C-01.
- „Готово“ = зелен `validate` job + зелен `Deploy` (e2e), не само локален build.
- Всяка задача се проверява в чист worktree: HEAD + само нейните файлове.
- Никакви нови функции; липсващо решение се изважда в отделна решителна задача.

## Покритие на изискванията

- Render стъпка 2 (сенки) и 2b (фундаментно AO): R-04…R-07.
- Render стъпка 3 (ъгли → шум → варианти): R-08…R-12.
- Render стъпка 4 (петна/листа/пукнатини/коловози + плътност): R-13…R-16.
- Render стъпка 5 (split → scaffold → zIndex → culling → `?crowd` perf → mobile fallback): R-17…R-24.
- Device/network auto-quality — само проверка: M-01…M-05.
- Paperdoll (бази, слоеве, котви, подравняване, in-world gear): P-02…P-13.
- Квестове Актове II–IV (данни → NPC hooks → journal → rewards → тестове): Q-02…Q-34.
- Cross-act проверка на нишки: Q-34.
- Арт активи: P-06…P-17.
- Гласове 264 (Актове II–IV), разбити по акт: A-01…A-05. Проверено на 2026-12-04: 245 mission ids и 1127 map/bark ids имат файлове, затова вълната е проверка, а не генерация; при липси A-01 ги групира по акт и се добавят A-0x задачи.
- CI `45485808559` (reproduce → diagnose → fix → verify): C-02…C-08.
- Други отворени HANDOFF точки: D-01, D-05, D-02, M-06, P-14…P-17.
- Почистване и документация: D-02…D-04.
- Производителност и лекота (от `APP-ANALYSIS.md`): F-01…F-09 — fog, DOM churn, precache, draw loop, течове, първи модул от `main.ts`.
- Wiki (от `WIKI-ANALYSIS.md`): W-01…W-10 — 464 счупени item линка, офлайн, 54 липсващи uniques, 109 MB арт, търсене, orphaned E2E, спойлъри, грешни числа, дубликати.

## Вълни

| Вълна | ID | Задача | Файлове | Риск |
|---|---|---|---|---|
| 0 | R-01 | Решение: обхват на стъпка 2 | `.planning/DECISIONS.md` | нисък |
| 0 | R-02 | Решение: отваряне на `terrain.ts` | `.planning/DECISIONS.md` | среден |
| 0 | R-03 | Решение: обхват на Y-sort | `.planning/DECISIONS.md` | висок |
| 0 | P-01 | Решение: обхват на paperdoll арта | `.planning/DECISIONS.md` | нисък |
| 0 | Q-01 | Решение: темп и схема на квестовете | `.planning/DECISIONS.md` | нисък |
| 0 | C-01 | Решение: CI gate и WebKit | `.planning/DECISIONS.md` | нисък |
| 0 | D-01 | Решение: sub-levels или seamless свят | `.planning/DECISIONS.md` | среден |
| 0 | D-05 | Решение: край на thornwick-market | `.planning/DECISIONS.md` | среден |
| 1 | C-02 | Възпроизведи CI 45485808559 | `docs/ci-45485808559.md` | нисък |
| 1 | C-03 | Диагноза + stack при провал | `tests/pwa-smoke.spec.ts` | нисък |
| 1 | C-04 | Поправи root cause | `pwa-smoke` или `main.ts` | среден |
| 1 | C-05 | Пълен локален validate | `docs/ci-45485808559.md` | нисък |
| 1 | C-06 | Пълен Chromium e2e | `docs/ci-45485808559.md` | среден |
| 1 | C-07 | WebKit skip review | `docs/ci-45485808559.md` | нисък |
| 2 | R-04 | Помощник за сенки | `src/render/shadows.ts` + тест | нисък |
| 2 | R-05 | Сенки на единиците | `src/render.ts` | среден |
| 2 | R-06 | Сенки според quality | `src/render.ts` | нисък |
| 2 | R-07 | Фундаментно AO на сградите | `src/terrain.ts` | среден |
| 3 | R-08 | Одит на ъглите + тест | `tests/terrain.test.ts` | нисък |
| 3 | R-09 | Ъглови рамки в terrain.json | `public/terrain/terrain.json` | среден |
| 3 | R-10 | Рисуване на ъглите | `src/terrain.ts` | среден |
| 3 | R-11 | Шум по ръбовете | `src/terrain.ts` | нисък |
| 3 | R-12 | Варианти на ръбовете | `src/terrain.ts` | нисък |
| 4 | R-13 | Декали: петна + листа | `src/terrain.ts` | нисък |
| 4 | R-14 | Декали: пукнатини + коловози | `src/terrain.ts` | нисък |
| 4 | R-15 | Плътност на декалите | `src/terrain.ts` | нисък |
| 4 | R-16 | Тест за декали | `tests/terrain-decals.test.ts` | нисък |
| 5 | P-02 | Одит на бази и слоеве | `tests/doll.test.ts` | нисък |
| 5 | P-03 | Инструмент за контактен лист | `tools/doll-contact-sheet.mjs` | нисък |
| 5 | P-04 | Котви: warrior m/f | `src/doll-layers.json` | среден |
| 5 | P-05 | Котви: mage m/f | `src/doll-layers.json` | среден |
| 5 | P-06 | Брони 1–3 | `public/townart/doll/*.png` | среден |
| 5 | P-07 | Брони 4–6 | `public/townart/doll/*.png` | среден |
| 5 | P-08 | Брони 7–9 | `public/townart/doll/*.png` | среден |
| 5 | P-09 | Брони 10–12 | `public/townart/doll/*.png` | среден |
| 5 | P-10 | Брони 13–15 | `public/townart/doll/*.png` | среден |
| 5 | P-11 | Брони 16–18 | `public/townart/doll/*.png` | среден |
| 6 | Q-02 | Валидатор на квестове | `tools/check-quests.mjs` | нисък |
| 6 | Q-03 | Giver-и Акт II | `public/data/content/npcs.json` | нисък |
| 6 | Q-04 | NPC hooks Акт II | `src/missions/redmarsh-outpost.map.json` | среден |
| 6 | Q-05 | Данни: sq07–sq09 | `public/data/content/side-quests.json` | нисък |
| 6 | Q-06 | Данни: sq10–sq12 | `public/data/content/side-quests.json` | нисък |
| 6 | Q-07 | Данни: sq29–sq32 | `public/data/content/side-quests-2.json` | нисък |
| 6 | Q-08 | Данни: sq33–sq35, sq59 | два quest JSON файла | нисък |
| 6 | Q-09 | Данни: sq60–sq63 | `public/data/content/side-quests-3.json` | нисък |
| 6 | Q-10 | Данни: sq64–sq68 | `public/data/content/side-quests-3.json` | нисък |
| 7 | Q-11 | Giver-и Акт III (1/2) | `public/data/content/npcs.json` | нисък |
| 7 | Q-12 | Giver-и Акт III (2/2) | `public/data/content/npcs.json` | нисък |
| 7 | Q-13 | NPC hooks Акт III | `src/missions/oakhaven-bastion.map.json` | среден |
| 7 | Q-14 | Данни: sq13–sq16 | `public/data/content/side-quests.json` | нисък |
| 7 | Q-15 | Данни: sq17, sq18, sq36, sq37 | два quest JSON файла | нисък |
| 7 | Q-16 | Данни: sq38–sq41 | `public/data/content/side-quests-2.json` | нисък |
| 7 | Q-17 | Данни: sq42, sq69–sq71 | два quest JSON файла | нисък |
| 7 | Q-18 | Данни: sq72–sq75 | `public/data/content/side-quests-3.json` | нисък |
| 7 | Q-19 | Данни: sq76–sq78, sq-m25 | два quest JSON файла | нисък |
| 7 | Q-20 | Данни: sq-m26–sq-m30 | `public/data/content/side-quests-4.json` | нисък |
| 7 | Q-21 | Данни: sq-m31–sq-m35 | `public/data/content/side-quests-4.json` | нисък |
| 8 | Q-22 | Giver-и Акт IV (1/2) | `public/data/content/npcs.json` | нисък |
| 8 | Q-23 | Giver-и Акт IV (2/2) | `public/data/content/npcs.json` | нисък |
| 8 | Q-24 | NPC hooks Акт IV | `src/missions/highcrest-citadel.map.json` | среден |
| 8 | Q-25 | Данни: sq19–sq22 | `public/data/content/side-quests.json` | нисък |
| 8 | Q-26 | Данни: sq23, sq24, sq43, sq44 | два quest JSON файла | нисък |
| 8 | Q-27 | Данни: sq45–sq48 | `public/data/content/side-quests-2.json` | нисък |
| 8 | Q-28 | Данни: sq79–sq82 | `public/data/content/side-quests-3.json` | нисък |
| 8 | Q-29 | Данни: sq83–sq86 | `public/data/content/side-quests-3.json` | нисък |
| 8 | Q-30 | Данни: sq87, sq88, sq-m36, sq-m37 | два quest JSON файла | нисък |
| 8 | Q-31 | Данни: sq-m38–sq-m42 | `public/data/content/side-quests-4.json` | нисък |
| 8 | Q-32 | Данни: sq-m43–sq-m46 | `public/data/content/side-quests-4.json` | нисък |
| 9 | R-17 | Раздели scenery от chunk | `src/render/chunk-cache.ts` + `src/terrain.ts` | висок |
| 9 | R-18 | Модул за дълбочина | `src/render/depth.ts` | нисък |
| 9 | R-19 | Спрайтове за scenery | `src/render.ts` + `src/render/chunk-cache.ts` | висок |
| 9 | R-20 | zIndex + culling | `src/render.ts` | висок |
| 9 | R-21 | `?crowd` perf 300 | `docs/perf.md` | среден |
| 9 | R-22 | Мобилен fallback | `src/render.ts` | среден |
| 9 | R-23 | Тест за сортиране | `tests/render-depth.test.ts` | нисък |
| 9 | R-24 | Визуално одобрение Y-sort | `docs/render-y-sort.md` | среден |
| 10 | P-12 | In-world gear overlays | `src/render.ts` | среден |
| 10 | P-13 | Тест за пълнота на doll | `tests/doll.test.ts` | нисък |
| 10 | P-14 | Портрет: Marlow | портрет + `assets.json` | нисък |
| 10 | P-15 | Портрет: Edda | портрет + `assets.json` | нисък |
| 10 | P-16 | Портрет: Dunstan | портрет + `assets.json` | нисък |
| 10 | P-17 | Hi-res: Vaelen | два портрета | нисък |
| 11 | A-01 | Скрипт за гласове | `tools/check-voices.mjs` | нисък |
| 11 | A-02 | Гласове Акт II | `docs/voices.md` | нисък |
| 11 | A-03 | Гласове Акт III | `docs/voices.md` | нисък |
| 11 | A-04 | Гласове Акт IV | `docs/voices.md` | нисък |
| 11 | A-05 | Слушателски чеклист | `docs/voices.md` | нисък |
| 12 | M-01 | Auto-quality матрица | `docs/device-matrix.md` | нисък |
| 12 | M-02 | Override персистентност | `docs/device-matrix.md` | нисък |
| 12 | M-03 | Мобилен `?crowd` perf | `docs/device-matrix.md` | среден |
| 12 | M-04 | Quality 0 fallback | `docs/device-matrix.md` | нисък |
| 12 | M-05 | PWA mobile smoke | `tools/pwa-mobile-check.mjs` | среден |
| 12 | M-06 | Device checklist | `docs/DEVICE-CHECKLIST.md` | нисък |
| 13 | Q-33 | Липсващи reward items | `public/data/content/uniques.json` | нисък |
| 13 | Q-34 | Strict quest тест | `tests/sidequests-acts.test.ts` + validator | среден |
| 14 | D-02 | HANDOFF статуси | `HANDOFF.md` | нисък |
| 14 | D-03 | docs/perf update | `docs/perf.md` | нисък |
| 14 | D-04 | Финален одит на плана | `.planning/ATOMIC-TASKS.md` | нисък |
| 14 | C-08 | Зелен CI + Deploy | `docs/ci-45485808559.md` | среден |
| 15 | F-01 | Базова линия на производителността | `docs/perf-baseline.md` | нисък |
| 15 | F-02 | Fog само върху видимото | `src/render.ts` | среден |
| 15 | F-03 | HUD референции без per-frame заявки | `src/main.ts`, `src/ui/hud-refs.ts` | нисък |
| 15 | F-04 | `updateStats()` на 250 ms + dirty | `src/main.ts` | нисък |
| 15 | F-05 | Precache и lazy за тежките актове | `vite.config.ts` | среден |
| 15 | F-06 | `draw()` без линейно обхождане | `src/render.ts` | среден |
| 15 | F-07 | Тестове за helper-ите от `main.ts` | `src/app/helpers.ts` + тест | нисък |
| 15 | F-08 | Първи модул `src/app/session.ts` | `src/main.ts` | среден |
| 15 | F-09 | Одит на течове | `docs/perf-leaks.md` | нисък |
| 16 | W-01 | Счупени линкове към item статии | `src/wiki/router.ts` | нисък |
| 16 | W-02 | Wiki офлайн + error state | `vite.config.ts`, `src/sw.ts` | среден |
| 16 | W-03 | 54 липсващи uniques | `tools/build-wiki-data.mjs` | нисък |
| 16 | W-04 | Арт: thumbnails вместо atlas-и | `tools/gen-wiki-art.py` | среден |
| 16 | W-05 | „100% art“ е фиктивно | `tools/build-wiki-data.mjs` | нисък |
| 16 | W-06 | Търсене: fuzzy + пагинация | `src/wiki/SearchBar.tsx` | нисък |
| 16 | W-07 | Пусни wiki E2E | `playwright.smoke.config.ts` | нисък |
| 16 | W-08 | Спойлъри: плътни гейтове | `src/wiki/spoilers.ts` | нисък |
| 16 | W-09 | Числата в `sections.ts` | `src/wiki/sections.ts` | нисък |
| 16 | W-10 | Дублирани статии | `tools/build-wiki-data.mjs` | нисък |
| 17 | B1-01 | Изборът на клас стига до играта | `src/shell.ts` | нисък |
| 17 | B1-02 | Hell не става Normal | `src/shell.ts` | нисък |
| 17 | B1-03 | Act II (m12) се отключва | `src/flow.ts`, `src/campaign-lifecycle.ts` | висок |
| 17 | B1-04 | Завършване по зона | `src/campaign-lifecycle.ts` | висок |
| 17 | B1-05 | Victory екранът показва мисията | victory modal | нисък |
| 17 | B1-06 | sq06 става изпълним | `public/data/sidequests*.json` | нисък |
| 17 | B1-07 | Fetch брои реалното количество | `src/sidequests-adapter.ts` | нисък |
| 17 | B1-08 | Escort не се брои от града | escort логика | нисък |
| 17 | B1-09 | Квестове се отключват последователно | quest данни | среден |
| 17 | B1-10 | Стартов комплект: 0 злато, оръжие, 3+3 отвари | `src/sim/hero.ts` | нисък |
| 19 | C-01 | 11 врага в град Thornwick | `thornwick-market.map.json` | нисък |
| 19 | C-02 | Недостижими врагове m01/m02 | `blood-at-the-ford.map.json` | нисък |
| 19 | C-04 | 7 куеста с непоставен задавач | `field-npcs.json`, карти | нисък |
| 19 | C-05 | 14 от 22 куеста незавършими | куест данни, карти | среден |
| 19 | C-06 | `offer()` заключва веригата | `src/sidequests-adapter.ts` | нисък |
| 19 | C-07 | 21 fetch-цели не са предмети | `src/sidequests-adapter.ts` | среден |
| 19 | C-08 | 2 награди с невалиден id | куест данни, `src/main.ts` | нисък |
| 19 | C-09 | Escort стъпките са фиктивни | `src/sidequests-adapter.ts` | среден |
| 19 | C-10 | 112 спека не стартират | `src/sidequests.ts` | среден |
| 19 | C-11 | 4 от 5 флага не се вдигат | `src/campaign-flags.ts` | среден |
| 19 | C-12 | 219 диалога не се рендерират | `src/townui.ts` | висок |
| 19 | C-13 | 70 възела недостижими | `src/dialogue.ts` | нисък |
| 19 | C-14 | 46 полеви NPC неми | `field-npcs.json` | среден |
| 19 | C-15 | 7 липсващи cue id | регионални данни | нисък |
| 19 | C-16 | Регионална музика не се пуска | `src/main.ts` | среден |
| 19 | C-17 | 2 реда без глас | cutscene данни | нисък |
| 19 | C-19 | Няма XP от мисии | карти, `src/script.ts` | нисък |
| 19 | C-22 | Краят е 3 слепени блока | `src/missioncontent.ts` | нисък |
| 19 | C-23 | Redmarsh без куестове | `redmarsh-outpost.map.json` | нисък |
| 19 | C-24 | 24 cutscene скрипта не се зареждат | `src/main.ts` | среден |
| 19 | C-25 | `story-complete.ts` е мъртъв | `src/story-complete.ts` | среден |
| 19 | C-26 | Ростерите не отговарят на картите | `mission-rosters.json` | висок |
| 19 | C-27 | Босовете са грешни единици | 4 карти | среден |
| 19 | C-28 | Валидаторите не хващат дефектите | `tools/validate-all.mjs` | нисък |

## Вълна 0 — Решения

### R-01 · Решение: обхват на стъпка 2
- **Файлове:** `.planning/DECISIONS.md` (нов)
- **Промяна:** запиши 3 опции — (A) само unit contact shadows; (B) A + building foundation AO; (C) B + hero/monster tuning. Препоръка B, quality ≥ 1.
- **Проверка:** файлът съдържа дата, избрана опция, 1 ред обосновка и подпис „одобрено от потребителя“.
- **Зависи от:** няма
- **Риск:** нисък — само документ.
- **Одобрение:** да — потребителят избира опция преди R-04.

### R-02 · Решение: отваряне на `terrain.ts`
- **Файлове:** `.planning/DECISIONS.md`
- **Промяна:** HANDOFF §5 забранява `src/terrain.ts`, а стъпки 3–4 го изискват. Опции: (A) отваряме файла само за R-07…R-17 с review; (B) изнасяме нов модул и не пипаме файла; (C) отказваме стъпки 3–4. Препоръка A, ако B надхвърли 80 реда.
- **Проверка:** решението изброява точните функции/редове, които се отварят, и кой прави review.
- **Зависи от:** няма
- **Риск:** среден — guardrail.
- **Одобрение:** да — потребителят изрично отваря файла.

### R-03 · Решение: обхват на Y-sort
- **Файлове:** `.planning/DECISIONS.md`
- **Промяна:** опции — (A) само актьори по Y, scenery остава в chunk; (B) пълно разделяне scenery + актьори; (C) само desktop quality 2. Препоръка B с fallback при quality 0.
- **Проверка:** решението посочва засегнатите функции и условието за връщане назад.
- **Зависи от:** R-02
- **Риск:** висок — сменя реда на рисуване.
- **Одобрение:** да.

### P-01 · Решение: обхват на paperdoll арта
- **Файлове:** `.planning/DECISIONS.md`
- **Промяна:** 18 брони × 4 варианта front-view. Опции: всички сега; само warrior m/f първо; чакаме нови генерации. Препоръка: всички, партиди по 3, започвайки warrior m/f.
- **Проверка:** решение с брой файлове, партиди и критерий за приемане на арт.
- **Зависи от:** няма
- **Риск:** нисък.
- **Одобрение:** да — потребителят потвърждава арт посоката.

### Q-01 · Решение: темп и схема на квестовете
- **Файлове:** `.planning/DECISIONS.md`
- **Промяна:** партида 3–5 квеста; компактни step обекти (един ред), за да се спази лимитът; giver винаги в `npcs.json` преди данните; `field-*` giver-и стоят в hub картата на акта.
- **Проверка:** решение + готов шаблон за quest блок (talk → objective → turn-in/choice).
- **Зависи от:** няма
- **Риск:** нисък.
- **Одобрение:** да — потребителят приема схемата и темпа.

### C-01 · Решение: CI gate и WebKit
- **Файлове:** `.planning/DECISIONS.md`
- **Промяна:** опции — (A) първо reproduce на `45485808559` на HEAD; (B) направо fix; (C) оставяме WebKit skip. Препоръка A + C, с доказателство за WebKit.
- **Проверка:** решението казва кой run е база и какво се счита за успех.
- **Зависи от:** няма
- **Риск:** нисък.
- **Одобрение:** да.

### D-01 · Решение: sub-levels или seamless свят
- **Файлове:** `.planning/DECISIONS.md`
- **Промяна:** опции — (A) seamless sectors; (B) 2–3 отделни sub-level на акт; (C) отлагаме. Препоръка B, пилот Акт II, извън този план до решение.
- **Проверка:** решение + обхват на пилота и какво НЕ се пипа (map dims, collision).
- **Зависи от:** няма
- **Риск:** среден — голяма промяна.
- **Одобрение:** да.

### D-05 · Решение: край на thornwick-market
- **Файлове:** `.planning/DECISIONS.md`
- **Промяна:** 11 Wilds единици са win condition (`cleared` на група 2); премахването им печели картата на turn 1. Опции: (A) градската карта приключва при влизане, без бой; (B) запазваме единиците, но с trigger „стигни изхода“; (C) оставяме както е. Препоръка A, както `act1-world` (0 врагове в града).
- **Проверка:** решение + кой тест се променя (`tests/thornwick-town.test.ts`) и какво НЕ се пипа (spawns, collision).
- **Зависи от:** няма
- **Риск:** среден — map trigger.
- **Одобрение:** да.

## Вълна 1 — CI: възпроизвеждане и поправка

### C-02 · Възпроизведи CI 45485808559
- **Файлове:** `docs/ci-45485808559.md` (нов)
- **Промяна:** на текущия HEAD пусни `npx playwright test -c playwright.smoke.config.ts --project=chromium -g "Act 1 Campaign Flow"` три пъти; запиши HEAD, команда, резултат и време.
- **Проверка:** докладът съдържа 3 резултата; ако 3/3 са зелени — C-03/C-04 се затварят с доказателство.
- **Зависи от:** C-01
- **Риск:** нисък — само пускане.
- **Одобрение:** не.

### C-03 · Диагноза + stack при провал
- **Файлове:** `tests/pwa-smoke.spec.ts`
- **Промяна:** при `pageerror` добави `error.stack` и последните 10 console реда към failure message; не променяй assertions.
- **Проверка:** при червено — докладът съдържа stack; при зелено — `git diff` показва само диагностика.
- **Зависи от:** C-02
- **Риск:** нисък.
- **Одобрение:** не.

### C-04 · Поправи root cause
- **Файлове:** `tests/pwa-smoke.spec.ts` или `src/main.ts` (само един файл)
- **Промяна:** поправи причината за `status 1` вместо `0`; без нов retry, skip или отслабен assertion.
- **Проверка:** `npx playwright test -c playwright.smoke.config.ts --project=chromium -g "Act 1 Campaign Flow"` → 3/3 зелени.
- **Зависи от:** C-03
- **Риск:** среден — пипа app код.
- **Одобрение:** не.

### C-05 · Пълен локален validate
- **Файлове:** `docs/ci-45485808559.md`
- **Промяна:** пусни `npm run check:repo`, `npm run typecheck`, `npm run validate`, `npm run check:atlases`, `npx biome check .`, `npm test -- --maxWorkers=1`, `npm run build`; запиши резултати и времена.
- **Проверка:** всички команди завършват с 0.
- **Зависи от:** C-04
- **Риск:** нисък.
- **Одобрение:** не.

### C-06 · Пълен Chromium e2e
- **Файлове:** `docs/ci-45485808559.md`
- **Промяна:** пусни `npx playwright test -c playwright.smoke.config.ts --project=chromium`; запиши броя тестове и failures.
- **Проверка:** 0 failures; при failure — нова C-задача, не skip.
- **Зависи от:** C-05
- **Риск:** среден.
- **Одобрение:** не.

### C-07 · WebKit skip review
- **Файлове:** `docs/ci-45485808559.md`
- **Промяна:** пусни WebKit локално и запиши време/резултат; предложи премахване на skip само ако минава под 60 s.
- **Проверка:** доклад с резултат; skip остава, докато C-01 не реши друго.
- **Зависи от:** C-06
- **Риск:** нисък.
- **Одобрение:** не.

## Вълна 2 — Render стъпка 2: сенки и AO

### R-04 · Помощник за сенки
- **Файлове:** `src/render/shadows.ts` (нов), `tests/render-shadows.test.ts` (нов)
- **Промяна:** `createShadowTexture(scene, w, h)` и чиста `shadowTransform(unit, kindScale)`; без връзка към `render.ts`.
- **Проверка:** `npm run typecheck` и `npm test -- render-shadows` зелени.
- **Зависи от:** R-01
- **Риск:** нисък — нов модул.
- **Одобрение:** не.

### R-05 · Сенки на единиците
- **Файлове:** `src/render.ts`
- **Промяна:** създай сянка при `createUnitSprite` и я движи с единицата; герой с по-голяма/по-мека сянка; без промяна на sim.
- **Проверка:** `npm run typecheck`; screenshot на `?mission=m01-blood-at-the-ford` — сянката е под краката, без z-fighting.
- **Зависи от:** R-04
- **Риск:** среден — `render.ts`.
- **Одобрение:** да — преглед на diff преди commit.

### R-06 · Сенки според quality
- **Файлове:** `src/render.ts`
- **Промяна:** quality 0 скрива сенките; quality 1 — по-малка/по-слаба; quality 2 — пълна; без ефект върху логиката.
- **Проверка:** превключи quality 0/1/2 от менюто и сравни screenshot; `?diag=1` без нови warnings.
- **Зависи от:** R-05
- **Риск:** нисък.
- **Одобрение:** да.

### R-07 · Фундаментно AO на сградите
- **Файлове:** `src/terrain.ts` (ако R-02 = A) или `src/render/foundation-ao.ts`
- **Промяна:** мека елипса/правоъгълник под anchor-а на всяка сграда; без промяна на карти, collision или spawns.
- **Проверка:** `npm test -- terrain`; screenshot на градска карта; `git diff --stat` показва само визуалния файл.
- **Зависи от:** R-02, R-04
- **Риск:** среден — guardrail файл.
- **Одобрение:** да — R-02 трябва да е отворил файла.

## Вълна 3 — Render стъпка 3: ъгли → шум → варианти

### R-08 · Одит на ъглите + тест
- **Файлове:** `tests/terrain.test.ts`
- **Промяна:** тестове за `terrainEdge` по четирите посоки и за липсващите диагонални комбинации; документирай кои двойки територии нямат рамка.
- **Проверка:** `npm test -- terrain` зелен; тестът изброява липсите в имената.
- **Зависи от:** R-02
- **Риск:** нисък.
- **Одобрение:** не.

### R-09 · Ъглови рамки в terrain.json
- **Файлове:** `public/terrain/terrain.json`
- **Промяна:** добави `edge-corner/<kind>/<mask>` рамки, изрязани от съществуващия атлас; без нов binary и без промяна на `assets.json`.
- **Проверка:** `npm run check:atlases` и `npm run validate` зелени.
- **Зависи от:** R-08
- **Риск:** среден — координати на рамки.
- **Одобрение:** не.

### R-10 · Рисуване на ъглите
- **Файлове:** `src/terrain.ts`
- **Промяна:** диагонална проверка на съседите и рисуване на ъглова рамка в `paintTerrainChunk`; без шевове между chunk-ове.
- **Проверка:** `npm test -- terrain`; screenshot на 4-посочен възел; няма тъмни/липсващи ъгли.
- **Зависи от:** R-09
- **Риск:** среден.
- **Одобрение:** да — `terrain.ts`.

### R-11 · Шум по ръбовете
- **Файлове:** `src/terrain.ts`
- **Промяна:** 2–3 px детерминиран dither по ръба; таблица за сила по биом (marsh/ash по-силно); без нови цветове извън палитрата.
- **Проверка:** `npm test -- terrain`; screenshot grass↔dirt; `?diag=1` bake времето не се влошава с >10%.
- **Зависи от:** R-10
- **Риск:** нисък.
- **Одобрение:** да.

### R-12 · Варианти на ръбовете
- **Файлове:** `src/terrain.ts`
- **Промяна:** избор между 3 варианта през `terrainVariant`; редувай flip/rotate само ако рамката го позволява.
- **Проверка:** тест за детерминизъм; две презареждания дават еднакъв screenshot.
- **Зависи от:** R-11
- **Риск:** нисък.
- **Одобрение:** да.

## Вълна 4 — Render стъпка 4: декали и плътност

### R-13 · Декали: петна + листа
- **Файлове:** `src/terrain.ts`
- **Промяна:** wet stain за marsh/dirt и leaf litter за grass/forest edge; 2–4 слоя, детерминиран hash, без вода.
- **Проверка:** `npm test -- terrain`; screenshot на marsh и горски ръб; петната не покриват път/сграда.
- **Зависи от:** R-12
- **Риск:** нисък.
- **Одобрение:** да.

### R-14 · Декали: пукнатини + коловози
- **Файлове:** `src/terrain.ts`
- **Промяна:** crack за rock/dirt и wheel rut за dirt road; ориентация по пътя, без застъпване на зони.
- **Проверка:** `npm test -- terrain`; screenshot на rock и път; `?diag=1` без нови warnings.
- **Зависи от:** R-13
- **Риск:** нисък.
- **Одобрение:** да.

### R-15 · Плътност на декалите
- **Файлове:** `src/terrain.ts`
- **Промяна:** замени фиксираните 34% с таблица по терен; максимум един тип на клетка; без декали върху зони/сгради.
- **Проверка:** тест брои декали на 100 клетки и сравнява с таблицата; screenshot не е претрупан.
- **Зависи от:** R-14
- **Риск:** нисък.
- **Одобрение:** да.

### R-16 · Тест за декали
- **Файлове:** `tests/terrain-decals.test.ts` (нов)
- **Промяна:** тест за детерминизъм, за липса на вода/зони и за разпределение по тип.
- **Проверка:** `npm test -- terrain-decals` зелен; тестът fails при изключен decal слой.
- **Зависи от:** R-15
- **Риск:** нисък.
- **Одобрение:** не.

## Вълна 5 — Paperdoll: бази, котви, брони

### P-02 · Одит на бази и слоеве
- **Файлове:** `tests/doll.test.ts` (нов)
- **Промяна:** тест, че 4-те base JPG съществуват, всеки сет има 135 слоя и всеки `file` съществува в `public/townart/doll`.
- **Проверка:** `npm test -- doll` зелен; при липса тестът показва името на файла.
- **Зависи от:** P-01
- **Риск:** нисък.
- **Одобрение:** не.

### P-03 · Инструмент за контактен лист
- **Файлове:** `tools/doll-contact-sheet.mjs` (нов)
- **Промяна:** композира base + всички слоеве за избран сет и пише PNG в temp директория, не в repo.
- **Проверка:** `node tools/doll-contact-sheet.mjs --base warrior-m` създава файл в temp; `git status` показва само новия скрипт.
- **Зависи от:** P-02
- **Риск:** нисък.
- **Одобрение:** не.

### P-04 · Котви: warrior m/f
- **Файлове:** `src/doll-layers.json`
- **Промяна:** коригирай x/y/w/h за armor/helm/weapon слоевете на `warrior-m` и `warrior-f`; само сменените записи.
- **Проверка:** контактният лист показва симетрични рамене без черни отвори; `npm test -- doll`.
- **Зависи от:** P-03
- **Риск:** среден — 135 записа.
- **Одобрение:** не.

### P-05 · Котви: mage m/f
- **Файлове:** `src/doll-layers.json`
- **Промяна:** същото за `mage-m` и `mage-f`; дългите роби да стигат до глезените.
- **Проверка:** контактният лист за двата сета; `npm test -- doll`.
- **Зависи от:** P-04
- **Риск:** среден.
- **Одобрение:** не.

### P-06 · Брони 1–3
- **Файлове:** `public/townart/doll/armor--*` (12 PNG)
- **Промяна:** front-view redraw за Apothecary's Oilcloth, Arbiter's Velvet Mantle, Ashen Citadel Cuirass — всички 4 варианта; прозрачен фон, без тяло.
- **Проверка:** контактният лист за 4-те бази; `npm run check:repo`; файловете <3 MB.
- **Зависи от:** P-05
- **Риск:** среден — арт.
- **Одобрение:** да — потребителят одобрява арта.

### P-07 · Брони 4–6
- **Файлове:** `public/townart/doll/armor--*` (12 PNG)
- **Промяна:** Barnacle-Crusted Brigandine, Bitumen-Sealed Habit, Cinder-Wing Mantle.
- **Проверка:** контактен лист + `npm run check:repo`.
- **Зависи от:** P-06
- **Риск:** среден.
- **Одобрение:** да.

### P-08 · Брони 7–9
- **Файлове:** `public/townart/doll/armor--*` (12 PNG)
- **Промяна:** Deep Current Mantle, Horse-Thorn Brigandine, Grounded Clerk's Habit.
- **Проверка:** контактен лист + `npm run check:repo`.
- **Зависи от:** P-07
- **Риск:** среден.
- **Одобрение:** да.

### P-09 · Брони 10–12
- **Файлове:** `public/townart/doll/armor--*` (12 PNG)
- **Промяна:** Lime-Ditch Cassock, Pauper-Roll Cassock, Pitch-Steeped Winding Sheet.
- **Проверка:** контактен лист + `npm run check:repo`.
- **Зависи от:** P-08
- **Риск:** среден.
- **Одобрение:** да.

### P-10 · Брони 13–15
- **Файлове:** `public/townart/doll/armor--*` (12 PNG)
- **Промяна:** Salt-Scoured Brigandine, Salt-Viper Jerkin, Shroud of Unpaid Vows.
- **Проверка:** контактен лист + `npm run check:repo`.
- **Зависи от:** P-09
- **Риск:** среден.
- **Одобрение:** да.

### P-11 · Брони 16–18
- **Файлове:** `public/townart/doll/armor--*` (12 PNG)
- **Промяна:** Sovereign Wyrmscale, Vestments of the Last Pyre, Vok's Fissure Plate.
- **Проверка:** контактен лист + `npm run check:repo`; всички 18 брони вече са front-view.
- **Зависи от:** P-10
- **Риск:** среден.
- **Одобрение:** да.

## Вълна 6 — Квестове Акт II

### Q-02 · Валидатор на квестове
- **Файлове:** `tools/check-quests.mjs` (нов)
- **Промяна:** проверява уникални id, `town`, giver в `npcs.json`, верига стъпки и reward item в `uniques.json`; `--strict` връща 1 при липса.
- **Проверка:** `node tools/check-quests.mjs` отпечатва 90 квеста без стъпки и 0 невалидни id; `--strict` е червен (очаквано).
- **Зависи от:** Q-01
- **Риск:** нисък.
- **Одобрение:** не.

### Q-03 · Giver-и Акт II
- **Файлове:** `public/data/content/npcs.json`
- **Промяна:** добави 5 липсващи giver-а (`field-warden-hale`, `field-miner-tomas`, `field-alkali-drover`, `field-wardstone-surveyor`, `field-cistern-guard`) с `town: town-redmarsh`, role, greeting и 2 lines.
- **Проверка:** `node tools/check-quests.mjs` не отчита липсващ giver за Акт II; `npm run validate`.
- **Зависи от:** Q-01
- **Риск:** нисък.
- **Одобрение:** не.

### Q-04 · NPC hooks Акт II
- **Файлове:** `src/missions/redmarsh-outpost.map.json`
- **Промяна:** постави 5-те giver-а на свободни плочки в town NPC секцията, с `id`, `name`, `x`, `y`, `text`; без промяна на terrain/units.
- **Проверка:** `npm run validate`; броят на NPC обектите е +5; всеки giver се вижда в града.
- **Зависи от:** Q-03
- **Риск:** среден — карта.
- **Одобрение:** не.

### Q-05 · Данни: sq07–sq09
- **Файлове:** `public/data/content/side-quests.json`
- **Промяна:** за `sq07-the-canyon-audit`, `sq08-rubbings-in-blood`, `sq09-the-bitter-well` добави компактни `steps` (talk → objective → turn-in/choice), journal и краен reward; запази briefing/title.
- **Проверка:** `node tools/check-quests.mjs` показва 3-те квеста със стъпки; `npm run validate`.
- **Зависи от:** Q-04
- **Риск:** нисък.
- **Одобрение:** не.

### Q-06 · Данни: sq10–sq12
- **Файлове:** `public/data/content/side-quests.json`
- **Промяна:** същото за `sq10-granary-smokers`, `sq11-canopic-tar`, `sq12-empty-waterskins`.
- **Проверка:** валидаторът ги отчита; `npm run validate`.
- **Зависи от:** Q-05
- **Риск:** нисък.
- **Одобрение:** не.

### Q-07 · Данни: sq29–sq32
- **Файлове:** `public/data/content/side-quests-2.json`
- **Промяна:** стъпки за `sq29-salt-crust-beacons`, `sq30-jawbone-wind-chimes`, `sq31-brine-barrel-reckoning`, `sq32-vinegar-for-highgate`; задай `town: town-redmarsh`, ако липсва.
- **Проверка:** валидаторът ги отчита; `npm run validate`.
- **Зависи от:** Q-06
- **Риск:** нисък.
- **Одобрение:** не.

### Q-08 · Данни: sq33–sq35, sq59
- **Файлове:** `public/data/content/side-quests-2.json`, `public/data/content/side-quests-3.json`
- **Промяна:** `sq33-quartz-splinter-harvest`, `sq34-pit-prop-timbers`, `sq35-milestone-dispatch`, `sq59-whale-rib-rawhide`; за sq59 задай `town: town-redmarsh`.
- **Проверка:** валидаторът ги отчита; `npm run validate`.
- **Зависи от:** Q-07
- **Риск:** нисък.
- **Одобрение:** не.

### Q-09 · Данни: sq60–sq63
- **Файлове:** `public/data/content/side-quests-3.json`
- **Промяна:** `sq60`…`sq63`; задай `town: town-redmarsh` и giver id, ако е име.
- **Проверка:** валидаторът ги отчита; `npm run validate`.
- **Зависи от:** Q-08
- **Риск:** нисък.
- **Одобрение:** не.

### Q-10 · Данни: sq64–sq68
- **Файлове:** `public/data/content/side-quests-3.json`
- **Промяна:** `sq64`…`sq68`; същите правила.
- **Проверка:** валидаторът отчита 0 квеста без стъпки за Акт II; `npm run validate`.
- **Зависи от:** Q-09
- **Риск:** нисък.
- **Одобрение:** не.

## Вълна 7 — Квестове Акт III

### Q-11 · Giver-и Акт III (1/2)
- **Файлове:** `public/data/content/npcs.json`
- **Промяна:** добави `field-harbor-pilot`, `field-oakhaven-surgeon`, `field-salt-corporal`, `field-riverlock-keeper`, `field-harbor-firewarden`, `Well-Wright Maren`, `Scout Captain Corin`, `Surgeon Sera` с id по конвенцията `npc-<slug>`.
- **Проверка:** `node tools/check-quests.mjs` не отчита липсващ giver за тези 8; `npm run validate`.
- **Зависи от:** Q-10
- **Риск:** нисък.
- **Одобрение:** не.

### Q-12 · Giver-и Акт III (2/2)
- **Файлове:** `public/data/content/npcs.json`
- **Промяна:** `Harbor Pilot Venn`, `Gate Warden Lyra`, `Sapper Tobb`, `Quartermaster Bram`, `Arcanist Orin`, `Captain Mara`, `Master Gunner Rolf`, `Shipwright Odo`.
- **Проверка:** валидаторът не отчита липси за Акт III; `npm run validate`.
- **Зависи от:** Q-11
- **Риск:** нисък.
- **Одобрение:** не.

### Q-13 · NPC hooks Акт III
- **Файлове:** `src/missions/oakhaven-bastion.map.json`
- **Промяна:** постави 16-те giver-а на свободни плочки; без промяна на terrain/units.
- **Проверка:** `npm run validate`; NPC обектите са +16; няма застъпени плочки.
- **Зависи от:** Q-12
- **Риск:** среден.
- **Одобрение:** не.

### Q-14 · Данни: sq13–sq16
- **Файлове:** `public/data/content/side-quests.json`
- **Промяна:** `sq13-the-triage-wagon`, `sq14-the-mountain-convoy`, `sq15-the-bell-tower-picket`, `sq16-low-tide-salvage`.
- **Проверка:** валидаторът ги отчита; `npm run validate`.
- **Зависи от:** Q-13
- **Риск:** нисък.
- **Одобрение:** не.

### Q-15 · Данни: sq17, sq18, sq36, sq37
- **Файлове:** `public/data/content/side-quests.json`, `public/data/content/side-quests-2.json`
- **Промяна:** стъпки и journal за четирите; запази twist изборите като `choice` стъпка.
- **Проверка:** валидаторът ги отчита; `npm run validate`.
- **Зависи от:** Q-14
- **Риск:** нисък.
- **Одобрение:** не.

### Q-16 · Данни: sq38–sq41
- **Файлове:** `public/data/content/side-quests-2.json`
- **Промяна:** `sq38`…`sq41`.
- **Проверка:** валидаторът ги отчита; `npm run validate`.
- **Зависи от:** Q-15
- **Риск:** нисък.
- **Одобрение:** не.

### Q-17 · Данни: sq42, sq69–sq71
- **Файлове:** `public/data/content/side-quests-2.json`, `public/data/content/side-quests-3.json`
- **Промяна:** `sq42`, `sq69`, `sq70`, `sq71`; задай `town: town-oakhaven`.
- **Проверка:** валидаторът ги отчита; `npm run validate`.
- **Зависи от:** Q-16
- **Риск:** нисък.
- **Одобрение:** не.

### Q-18 · Данни: sq72–sq75
- **Файлове:** `public/data/content/side-quests-3.json`
- **Промяна:** `sq72`…`sq75`.
- **Проверка:** валидаторът ги отчита; `npm run validate`.
- **Зависи от:** Q-17
- **Риск:** нисък.
- **Одобрение:** не.

### Q-19 · Данни: sq76–sq78, sq-m25
- **Файлове:** `public/data/content/side-quests-3.json`, `public/data/content/side-quests-4.json`
- **Промяна:** `sq76`…`sq78`; `sq-m25-aquifer-valves` конвертирай от `summary/objectives` към `steps`, задай `town: town-oakhaven` и giver id.
- **Проверка:** валидаторът ги отчита; `npm run validate`.
- **Зависи от:** Q-18
- **Риск:** нисък.
- **Одобрение:** не.

### Q-20 · Данни: sq-m26–sq-m30
- **Файлове:** `public/data/content/side-quests-4.json`
- **Промяна:** конвертирай 5-те `sq-m*` към стъпки, town и giver id.
- **Проверка:** валидаторът ги отчита; `npm run validate`.
- **Зависи от:** Q-19
- **Риск:** нисък.
- **Одобрение:** не.

### Q-21 · Данни: sq-m31–sq-m35
- **Файлове:** `public/data/content/side-quests-4.json`
- **Промяна:** конвертирай последните 5; завърши Акт III с 0 квеста без стъпки.
- **Проверка:** `node tools/check-quests.mjs --act=3` → 0 липси; `npm run validate`.
- **Зависи от:** Q-20
- **Риск:** нисък.
- **Одобрение:** не.

## Вълна 8 — Квестове Акт IV

### Q-22 · Giver-и Акт IV (1/2)
- **Файлове:** `public/data/content/npcs.json`
- **Промяна:** `field-ash-scout`, `field-siege-sapper`, `field-greystone-sentry`, `field-foundry-stoker`, `field-threshold-penitent`, `Pathfinder Joren`, `Artificer Kel`.
- **Проверка:** валидаторът не отчита липси за тези 7; `npm run validate`.
- **Зависи от:** Q-21
- **Риск:** нисък.
- **Одобрение:** не.

### Q-23 · Giver-и Акт IV (2/2)
- **Файлове:** `public/data/content/npcs.json`
- **Промяна:** `Mason-Sergeant Vane`, `Archivist Selene`, `Sapper Captain Dax`, `Smith-Master Tor`, `Engineer Hollis`, `Captain Mara`, `Arcanist Orin`.
- **Проверка:** валидаторът не отчита липси за Акт IV; `npm run validate`.
- **Зависи от:** Q-22
- **Риск:** нисък.
- **Одобрение:** не.

### Q-24 · NPC hooks Акт IV
- **Файлове:** `src/missions/highcrest-citadel.map.json`
- **Промяна:** постави 14-те giver-а на свободни плочки; без промяна на terrain/units.
- **Проверка:** `npm run validate`; NPC обектите са +14; няма застъпване.
- **Зависи от:** Q-23
- **Риск:** среден.
- **Одобрение:** не.

### Q-25 · Данни: sq19–sq22
- **Файлове:** `public/data/content/side-quests.json`
- **Промяна:** `sq19-iron-on-the-wall`, `sq20-the-unquenched-jaw`, `sq21-the-burnt-syllabus`, `sq22-thunder-on-the-glacis`.
- **Проверка:** валидаторът ги отчита; `npm run validate`.
- **Зависи от:** Q-24
- **Риск:** нисък.
- **Одобрение:** не.

### Q-26 · Данни: sq23, sq24, sq43, sq44
- **Файлове:** `public/data/content/side-quests.json`, `public/data/content/side-quests-2.json`
- **Промяна:** стъпки за четирите; запази изборите като `choice`.
- **Проверка:** валидаторът ги отчита; `npm run validate`.
- **Зависи от:** Q-25
- **Риск:** нисък.
- **Одобрение:** не.

### Q-27 · Данни: sq45–sq48
- **Файлове:** `public/data/content/side-quests-2.json`
- **Промяна:** `sq45`…`sq48`.
- **Проверка:** валидаторът ги отчита; `npm run validate`.
- **Зависи от:** Q-26
- **Риск:** нисък.
- **Одобрение:** не.

### Q-28 · Данни: sq79–sq82
- **Файлове:** `public/data/content/side-quests-3.json`
- **Промяна:** `sq79`…`sq82`; задай `town: town-ironcamp`.
- **Проверка:** валидаторът ги отчита; `npm run validate`.
- **Зависи от:** Q-27
- **Риск:** нисък.
- **Одобрение:** не.

### Q-29 · Данни: sq83–sq86
- **Файлове:** `public/data/content/side-quests-3.json`
- **Промяна:** `sq83`…`sq86`.
- **Проверка:** валидаторът ги отчита; `npm run validate`.
- **Зависи от:** Q-28
- **Риск:** нисък.
- **Одобрение:** не.

### Q-30 · Данни: sq87, sq88, sq-m36, sq-m37
- **Файлове:** `public/data/content/side-quests-3.json`, `public/data/content/side-quests-4.json`
- **Промяна:** `sq87`, `sq88` + конвертирай `sq-m36`, `sq-m37`.
- **Проверка:** валидаторът ги отчита; `npm run validate`.
- **Зависи от:** Q-29
- **Риск:** нисък.
- **Одобрение:** не.

### Q-31 · Данни: sq-m38–sq-m42
- **Файлове:** `public/data/content/side-quests-4.json`
- **Промяна:** конвертирай 5-те към стъпки, town и giver id.
- **Проверка:** валидаторът ги отчита; `npm run validate`.
- **Зависи от:** Q-30
- **Риск:** нисък.
- **Одобрение:** не.

### Q-32 · Данни: sq-m43–sq-m46
- **Файлове:** `public/data/content/side-quests-4.json`
- **Промяна:** последните 4; завърши Акт IV.
- **Проверка:** `node tools/check-quests.mjs --act=4` → 0 липси; `npm run validate`.
- **Зависи от:** Q-31
- **Риск:** нисък.
- **Одобрение:** не.

## Вълна 9 — Render стъпка 5: Y-sort

### R-17 · Раздели scenery от chunk
- **Файлове:** `src/render/chunk-cache.ts`, `src/terrain.ts`
- **Промяна:** добави опция `splitScenery` (по подразбиране `false`), при която `paintTerrainChunk` не рисува scenery, а placements се връщат към renderer; без промяна на картата.
- **Проверка:** `npm test -- terrain`; със `splitScenery=false` screenshot-ът е идентичен с HEAD.
- **Зависи от:** R-03, R-16
- **Риск:** висок — пипа два слоя.
- **Одобрение:** да — R-02 и R-03 решения.

### R-18 · Модул за дълбочина
- **Файлове:** `src/render/depth.ts` (нов)
- **Промяна:** чисти функции `depthKey(y, h)`, `sortByDepth`, `visibleDepthRange`; без Phaser.
- **Проверка:** `npm run typecheck`; функциите са покрити от R-23.
- **Зависи от:** R-17
- **Риск:** нисък.
- **Одобрение:** не.

### R-19 · Спрайтове за scenery
- **Файлове:** `src/render.ts`, `src/render/chunk-cache.ts`
- **Промяна:** включи `splitScenery`, създай слой от спрайтове за дървета/къщи и ги добави към сортируемия контейнер; без промяна на позиции.
- **Проверка:** screenshot на град и гора — дърветата/къщите са на същите места; `?diag=1` без warnings.
- **Зависи от:** R-18
- **Риск:** висок.
- **Одобрение:** да — `render.ts`.

### R-20 · zIndex + culling
- **Файлове:** `src/render.ts`
- **Промяна:** сортирай видимите актьори и scenery по `depthKey` всеки кадър; извън екрана не влизат в сортирането.
- **Проверка:** юнитът зад дърво се скрива, пред дърво — не; `window.__game` без нови warnings; `?diag=1` step ms стабилен.
- **Зависи от:** R-19
- **Риск:** висок.
- **Одобрение:** да — `render.ts`.

### R-21 · `?crowd` perf 300
- **Файлове:** `docs/perf.md`
- **Промяна:** пусни `tools/perf-profile-300.mjs` и `?crowd` на HEAD и на R-20; запиши fps, draw calls и sort ms.
- **Проверка:** няма регресия >10% спрямо HEAD; числата са в docs/perf.md.
- **Зависи от:** R-20
- **Риск:** среден.
- **Одобрение:** не.

### R-22 · Мобилен fallback
- **Файлове:** `src/render.ts`
- **Промяна:** при quality 0 изключи Y-sort и ползвай стария ред; при quality 1 — само актьори; quality 2 — пълен sort.
- **Проверка:** quality 0/1/2 дават три различни поведения; `git diff` само в render.ts.
- **Зависи от:** R-21
- **Риск:** среден.
- **Одобрение:** да.

### R-23 · Тест за сортиране
- **Файлове:** `tests/render-depth.test.ts` (нов)
- **Промяна:** тестове за `depthKey`, стабилен ред при еднакъв y, culling range и fallback.
- **Проверка:** `npm test -- render-depth` зелен.
- **Зависи от:** R-22
- **Риск:** нисък.
- **Одобрение:** не.

### R-24 · Визуално одобрение Y-sort
- **Файлове:** `docs/render-y-sort.md` (нов)
- **Промяна:** screenshot-и на 3 сцени (град, гора, 300 units), quality 0/2; потребителят приема или връща R-19…R-22.
- **Проверка:** документът има 6 screenshot-а и подпис „одобрено“; иначе задачите се връщат.
- **Зависи от:** R-23
- **Риск:** среден.
- **Одобрение:** да — потребителят решава.

## Вълна 10 — Paperdoll: in-world и портрети

### P-12 · In-world gear overlays
- **Файлове:** `src/render.ts`
- **Промяна:** `drawHeroGearOverlays` ползва `materialFilter`, tier tint и `classifyHeroWeapon`, за да отразява екипираната броня/оръжие; без промяна на stats.
- **Проверка:** screenshot с 3 различни брони и 3 оръжия; `npm run typecheck`; `git diff` <80 реда.
- **Зависи от:** P-11
- **Риск:** среден — `render.ts`.
- **Одобрение:** да.

### P-13 · Тест за пълнота на doll
- **Файлове:** `tests/doll.test.ts`
- **Промяна:** разшири теста: всяка от 18-те брони има 4 варианта, `lookFor` връща слой за всяка, fallback не хвърля.
- **Проверка:** `npm test -- doll` зелен.
- **Зависи от:** P-12
- **Риск:** нисък.
- **Одобрение:** не.

### P-14 · Портрет: Marlow
- **Файлове:** `public/townart/portraits/npc-marlow-reeve.jpg`, `assets.json`
- **Промяна:** front-facing портрет 384×512, <3 MB; добави provenance запис.
- **Проверка:** `npm run check:repo`; `paintedPortrait('portraits/npc-marlow-reeve')` зарежда файла.
- **Зависи от:** P-13
- **Риск:** нисък.
- **Одобрение:** да — арт.

### P-15 · Портрет: Edda
- **Файлове:** `public/townart/portraits/npc-edda-miller.jpg`, `assets.json`
- **Промяна:** същият формат и стил.
- **Проверка:** `npm run check:repo`; файлът се зарежда.
- **Зависи от:** P-14
- **Риск:** нисък.
- **Одобрение:** да.

### P-16 · Портрет: Dunstan
- **Файлове:** `public/townart/portraits/npc-dunstan-innkeeper.jpg`, `assets.json`
- **Промяна:** същият формат и стил.
- **Проверка:** `npm run check:repo`; файлът се зарежда.
- **Зависи от:** P-15
- **Риск:** нисък.
- **Одобрение:** да.

### P-17 · Hi-res: Vaelen
- **Файлове:** `public/townart/portraits/npc-vaelen-arcanist.jpg`, `npc-vaelen-siege-commander.jpg`
- **Промяна:** замени двата с по-висока резолюция (≥768×1024), същите имена; без нови assets записи.
- **Проверка:** `npm run check:repo`; и двата файла <3 MB; визуално без размазване.
- **Зависи от:** P-16
- **Риск:** нисък.
- **Одобрение:** да.

## Вълна 11 — Гласове: проверка по актове

### A-01 · Скрипт за гласове
- **Файлове:** `tools/check-voices.mjs` (нов)
- **Промяна:** събира ids от `src/voice-clips.ts` и `src/data/voice-clips.json`, проверява файл във `public/audio/voices`, групира липси по акт/мисия; `--strict` връща 1.
- **Проверка:** `node tools/check-voices.mjs` → 0 липси; `--strict` → exit 0.
- **Зависи от:** Q-32
- **Риск:** нисък.
- **Одобрение:** не.

### A-02 · Гласове Акт II
- **Файлове:** `docs/voices.md` (нов)
- **Промяна:** пусни `node tools/check-voices.mjs --act=2`; провери 5 произволни clips с `ffprobe` (duration >1 s); запиши резултата.
- **Проверка:** 0 липси за Акт II; 5/5 валидни; ако има липси — спри и предложи A-06 задача по акт.
- **Зависи от:** A-01
- **Риск:** нисък.
- **Одобрение:** не.

### A-03 · Гласове Акт III
- **Файлове:** `docs/voices.md`
- **Промяна:** същото за Акт III.
- **Проверка:** 0 липси; 5/5 валидни.
- **Зависи от:** A-02
- **Риск:** нисък.
- **Одобрение:** не.

### A-04 · Гласове Акт IV
- **Файлове:** `docs/voices.md`
- **Промяна:** същото за Акт IV.
- **Проверка:** 0 липси; 5/5 валидни; обобщена таблица по акт.
- **Зависи от:** A-03
- **Риск:** нисък.
- **Одобрение:** не.

### A-05 · Слушателски чеклист
- **Файлове:** `docs/voices.md`
- **Промяна:** списък от 20 clips (по 5 на акт + 5 barks) за човешко слушане с оценка 1–5; място за резултат.
- **Проверка:** потребителят попълва 20/20; при оценка ≤2 се отваря fix задача.
- **Зависи от:** A-04
- **Риск:** нисък.
- **Одобрение:** да — човешко слушане.

## Вълна 12 — Мобилни/auto-quality проверки

### M-01 · Auto-quality матрица
- **Файлове:** `docs/device-matrix.md` (нов)
- **Промяна:** с Playwright emulation провери desktop high (2), Poco F1 mid (1), iPhone high (2), saveData/2G low (0); чети `[quality]` лога.
- **Проверка:** 4/4 реда съвпадат с `pickInitialQuality`; при разлика — bug, без промяна на код.
- **Зависи от:** R-22
- **Риск:** нисък.
- **Одобрение:** не.

### M-02 · Override персистентност
- **Файлове:** `docs/device-matrix.md`
- **Промяна:** задай quality от менюто, презареди, провери `localStorage['thornvael.quality']` и че auto-ът не го презаписва.
- **Проверка:** override оцелява reload; „Auto“ го изчиства; 2/2.
- **Зависи от:** M-01
- **Риск:** нисък.
- **Одобрение:** не.

### M-03 · Мобилен `?crowd` perf
- **Файлове:** `docs/device-matrix.md`
- **Промяна:** пусни `?crowd` на emulated Pixel/iPhone при quality 0 и 2; запиши fps, step ms, брой спрайтове.
- **Проверка:** няма регресия >10% спрямо HEAD; при регресия — отвори bug, не променяй кода.
- **Зависи от:** R-22
- **Риск:** среден.
- **Одобрение:** не.

### M-04 · Quality 0 fallback
- **Файлове:** `docs/device-matrix.md`
- **Промяна:** визуална проверка при quality 0: без сенки/винетка, намален fog и декали; Y-sort изключен.
- **Проверка:** 5/5 точки са изключени/намалени; `?diag=1` без warnings.
- **Зависи от:** R-22, R-16
- **Риск:** нисък.
- **Одобрение:** не.

### M-05 · PWA mobile smoke
- **Файлове:** `tools/pwa-mobile-check.mjs` (нов)
- **Промяна:** стартира preview, проверява manifest, service worker, offline reload и console errors на mobile viewport.
- **Проверка:** `node tools/pwa-mobile-check.mjs` → 4/4 pass; няма console errors.
- **Зависи от:** M-04
- **Риск:** среден.
- **Одобрение:** не.

### M-06 · Device checklist
- **Файлове:** `docs/DEVICE-CHECKLIST.md`
- **Промяна:** добави редове за auto-quality, Y-sort, quality 0 и PWA offline; оформи лист за Android + iPhone.
- **Проверка:** документът има новите редове и място за резултат; `git diff` само този файл.
- **Зависи от:** M-05
- **Риск:** нисък.
- **Одобрение:** не.

## Вълна 13 — Квестове: награди и финален тест

### Q-33 · Липсващи reward items
- **Файлове:** `public/data/content/uniques.json`
- **Промяна:** добави 8-те липсващи items (`item-iron-buckler`, `item-alchemist-mortar`, `item-naphtha-flask`, `item-quarry-pickaxe`, `item-surgeon-satchel`, `item-warden-signet`, `item-ashveil-codex`, `item-first-watch-relic`) със stats и flavor.
- **Проверка:** `node tools/check-quests.mjs --rewards` → 0 липси; `npm run validate`.
- **Зависи от:** Q-32
- **Риск:** нисък.
- **Одобрение:** не.

### Q-34 · Strict quest тест
- **Файлове:** `tools/check-quests.mjs`, `tests/sidequests-acts.test.ts` (нов)
- **Промяна:** направи `--strict` задължителен и добави тест за всички 90 квеста (вариант на веригата, talk→objective→turn-in, reward); плюс един пълен цикъл през адаптера.
- **Проверка:** `node tools/check-quests.mjs --strict` и `npm test -- sidequests-acts` зелени; cross-act флаговете се четат.
- **Зависи от:** Q-33
- **Риск:** среден.
- **Одобрение:** не.

## Вълна 14 — Документация и финален gate

### D-02 · HANDOFF статуси
- **Файлове:** `HANDOFF.md`
- **Промяна:** маркирай вече готовите: 16 thornwick clips, 8 chronicle icons, 6 villager variants, render step 1, hit-stop, 75/75 e2e; обнови гласовете според A-05; добави връзка към този план. CI статусът се записва в C-08.
- **Проверка:** `git diff HANDOFF.md` съдържа само статуси/дати; `npm run check:repo`.
- **Зависи от:** A-05
- **Риск:** нисък.
- **Одобрение:** не.

### D-03 · docs/perf update
- **Файлове:** `docs/perf.md`
- **Промяна:** добави секция „Render upgrade“ с измерените bake/sort/Y-sort разходи от R-21 и M-03; без нови обещания.
- **Проверка:** числата съвпадат с докладите; `npm run check:repo`.
- **Зависи от:** M-03, R-21
- **Риск:** нисък.
- **Одобрение:** не.

### D-04 · Финален одит на плана
- **Файлове:** `.planning/ATOMIC-TASKS.md`
- **Промяна:** добави статус на всяка вълна (готово/блокирано), изброй остатъка (sub-levels, UI 14, headless bot, playtests) и неотметнатите задачи.
- **Проверка:** всяка вълна има статус; няма задача без `Проверка`; файлът е валиден Markdown.
- **Зависи от:** D-03
- **Риск:** нисък.
- **Одобрение:** не.

### C-08 · Зелен CI + Deploy
- **Файлове:** `docs/ci-45485808559.md`
- **Промяна:** push към `main`, изчакай `validate` и `Deploy`; запиши run id, e2e резултат и live URL.
- **Проверка:** двата job-а зелени; live URL отваря се; едва тогава „готово“.
- **Зависи от:** D-02
- **Риск:** среден.
- **Одобрение:** да — push/deploy.

## Извън плана (съзнателно)

- **5.1 headless bot runner** — няма одобрен runner/модел; отделен план.
- **UI plan-14** — UI файловете се държат от друг агент; не се пипат.
- **Човешки playtest, слушане и device pass** — A-05 и M-06 подготвят чеклисти; изпълнението е на потребителя.
- **Sub-levels и seamless свят** — само решение D-01; имплементацията е отделен план.
- **Blender/16-dir villager art, wiki data build** — off-limits по HANDOFF.

## Вълна 15 — Perf и лекота (от `.planning/APP-ANALYSIS.md`)

Правило за вълната: **нито една задача тук не променя визията**. Ако се наложи визуална промяна — отделя се в R/P задача с преглед.

### F-01 · Базова линия на производителността
- **Файлове:** `docs/perf-baseline.md` (нов)
- **Промяна:** измерй на `?mission=m01-blood-at-the-ford` (quality 2, Chromium, 4x CPU throttle + 812x375) — frame time p50/p95, брой `draw()` обекти, брой DOM заявки/сек, размер на precache. Без промяна в код.
- **Проверка:** таблица с числа и точна команда/условия за повторение; `npm run check:repo`.
- **Зависи от:** —
- **Риск:** нисък.
- **Одобрение:** не.

### F-02 · Fog само върху видимия правоъгълник
- **Файлове:** `src/render.ts` (или нов `src/render/fog.ts` + `render.ts`)
- **Промяна:** цикълът по `fog` да минава само видимите клетки (camera bounds + 1 ред) и да не вика `fogTex.update()`, когато няма промяна в плътността/позицията.
- **Проверка:** F-01 числата преди/след (fog време и p95 frame time); screenshot на същата сцена — визуално идентичен (допустимо ≤2/255 средна разлика); `npm test -- render`.
- **Зависи от:** F-01
- **Риск:** среден.
- **Одобрение:** да — `src/render.ts`.

### F-03 · HUD референции без per-frame заявки
- **Файлове:** `src/main.ts`, нов `src/ui/hud-refs.ts`
- **Промяна:** кеширай `#quest-compass` и останалите per-frame `getElementById`/`querySelector`; `getBoundingClientRect` да не се вика всеки кадър, а при resize/layout промяна.
- **Проверка:** F-01 DOM заявки/сек (цел: 0 в steady state); визуално компастът не мърда; `npm run typecheck` + пълният `npm test`.
- **Зависи от:** F-01
- **Риск:** нисък.
- **Одобрение:** не.

### F-04 · `updateStats()` на 250 ms + dirty flag
- **Файлове:** `src/main.ts`
- **Промяна:** смени 125 ms с 250–500 ms и пропускай изцяло, когато няма промяна в данните (hp/mana/xp/inventory version).
- **Проверка:** числата в HUD се обновяват без видимо закъснение при бой; F-01 измерване; `npm test`.
- **Зависи от:** F-03
- **Риск:** нисък.
- **Одобрение:** не.

### F-05 · Преглед на precache и lazy за тежките актове
- **Файлове:** `vite.config.ts`, `src/main.ts` (lazy import на акт-данните)
- **Промяна:** махни от precache това, което не е нужно за първия екран (акт II–IV карти/аудио, wiki данни); аудиото на актовете да се тегли при нужда; не пипай `sw` стратегията за код.
- **Проверка:** precache списък и общ MB преди/след; офлайн първи екран работи; `npm run build` + `tests/pwa-*`.
- **Зависи от:** F-01
- **Риск:** среден — офлайн поведение.
- **Одобрение:** да — precache.

### F-06 · `draw()` без линейно обхождане на всички единици
- **Файлове:** `src/render.ts` (или `src/render/units.ts`)
- **Промяна:** рисувай само единиците в camera bounds (+margin) чрез y-bucket/индекс, обновяван при spawn/death; без промяна на сортирането.
- **Проверка:** `?crowd` и `?battle` — еднакъв брой видими единици, по-малко итерации; F-01 числа; screenshot идентичен.
- **Зависи от:** F-01
- **Риск:** среден.
- **Одобрение:** да — `src/render.ts`.

### F-07 · Тестове за чистите helper-и от `main.ts`
- **Файлове:** нов `src/app/helpers.ts` + `tests/app-helpers.test.ts`, `src/main.ts`
- **Промяна:** извади чистите функции (валидация на слотове, избор на цел на spell, default quick slots) без промяна на поведение; `main.ts` ги вика.
- **Проверка:** новите тестове минават; `git diff` в `main.ts` е само подмяна на извиквания.
- **Зависи от:** —
- **Риск:** нисък.
- **Одобрение:** не.

### F-08 · Първи модул от `main.ts` → `src/app/`
- **Файлове:** нов `src/app/session.ts`, `src/main.ts`
- **Промяна:** изнеси само setup на сесията (нова игра/load/save hooks) — най-малкият свързан блок; никаква промяна в поведение или ред на инициализация.
- **Проверка:** пълният `npm test` + e2e smoke; `main.ts` LOC намалява с реалния размер на блока.
- **Зависи от:** F-07
- **Риск:** среден.
- **Одобрение:** да — преглед на diff.

### F-09 · Одит на течове
- **Файлове:** `docs/perf-leaks.md` (нов), точечни поправки само с отделна задача
- **Промяна:** изброй всички `addEventListener`, `setInterval`/`setTimeout`, `Map`/`Set` кешове без лимит и места, където се създават текстури в цикъл.
- **Проверка:** списък с `path:line` и собственик; нула промени в код в тази задача.
- **Зависи от:** F-01
- **Риск:** нисък.
- **Одобрение:** не.

## Вълна 16 — Wiki (от `.planning/WIKI-ANALYSIS.md`, 2026-12-04)

Проверено на живо: 2378 статии, 0 console errors, но 32.8% са спойлър-гейтнати, артът е 109 MB, а търсенето е substring-only.

### W-01 · Счупени линкове към item статии
- **Файлове:** `src/wiki/router.ts`, нов тест в `tests/wiki-data.test.ts`
- **Промяна:** `item: 'items'` в `ALIAS_CAT` (`router.ts:14-31`); без други промени.
- **Проверка:** всеки `r` от `index.json` минава `parseHash` → `kind:'article'`; на живо `#/item/iron-sword` отваря статия.
- **Зависи от:** —
- **Риск:** нисък. **Одобрение:** не.

### W-02 · Wiki офлайн + error state
- **Файлове:** `vite.config.ts`, `src/sw.ts`, `src/wiki/main.tsx`
- **Промяна:** отделен wiki precache (shell + `index.json` при първо отваряне) и `.catch()` с error UI + „Retry“ вместо вечно „Loading…“.
- **Проверка:** offline reload на `wiki.html` показва съдържание или ясна грешка; `npm run build`; `tests/pwa-*`.
- **Зависи от:** —
- **Риск:** среден. **Одобрение:** да — `sw.ts`/precache.

### W-03 · 54 липсващи uniques
- **Файлове:** `tools/build-wiki-data.mjs`, `tests/wiki-data.test.ts`
- **Промяна:** включи `UNIQUE_ARTIFACTS` (48 вградени) + 6 quest-only в генератора; обнови counts.
- **Проверка:** брой uniques в index = 180 + 6; тестът за брой минава; нито един `uniq-*` от loot не липсва.
- **Зависи от:** —
- **Риск:** нисък. **Одобрение:** не.

### W-04 · Арт: thumbnails вместо atlas-и
- **Файлове:** `tools/gen-wiki-art.py`, `src/wiki/WikiPicture.tsx`, `public/wiki/**`
- **Промяна:** per-frame WebP 96/180 px + `srcset`/`width`/`height`; portrait-ите също.
- **Проверка:** тегленият обем за статия пада от ~2.8 MB до <100 KB; визуално същото; `check:atlases`.
- **Зависи от:** W-05
- **Риск:** среден. **Одобрение:** да — нови файлове.

### W-05 · „100% art“ е фиктивно
- **Файлове:** `tools/build-wiki-data.mjs`
- **Промяна:** раздели `resolved` от `shared`; shared влиза в `WIKI-MISSING-IMAGES.md`; топ 100 статии с уникален арт.
- **Проверка:** отчетът показва реалните липси (1948 статии споделят арт); тестът не е „винаги зелен“.
- **Зависи от:** —
- **Риск:** нисък. **Одобрение:** не.

### W-06 · Търсене: fuzzy + пагинация + Ctrl+K
- **Файлове:** `src/wiki/SearchBar.tsx`, `src/wiki/SearchPage.tsx`
- **Промяна:** token/prefix + Levenshtein-1, минимум 2 символа, „Show more“ вместо `slice(0,100)`, Ctrl+K.
- **Проверка:** `a` вече не дава 2377 без пагинация; „irn swrod“ намира iron sword; тест за броя резултати.
- **Зависи от:** W-01
- **Риск:** нисък. **Одобрение:** не.

### W-07 · Пусни wiki E2E
- **Файлове:** `playwright.smoke.config.ts`, `package.json`, `tests/wiki-smoke.spec.ts`
- **Промяна:** добави `wiki-smoke` проект/script; разшири с item route, mobile viewport, spoiler toggle.
- **Проверка:** `npm run test:wiki-smoke` зелен локално и в CI.
- **Зависи от:** W-01
- **Риск:** нисък. **Одобрение:** не.

### W-08 · Спойлъри: плътни гейтове
- **Файлове:** `src/wiki/spoilers.ts`, `src/wiki/CategoryPage.tsx`, `src/wiki/ArticleView.tsx`
- **Промяна:** гейт за sets/items по act, поправка на mission edge case (`spoilers.ts:131`), скрий Act/family на скрити редове, решение за reveal.
- **Проверка:** `tests/wiki-spoilers.test.ts` + нови случаи; на живо скрит ред не показва метаданни.
- **Зависи от:** —
- **Риск:** нисък. **Одобрение:** не.

### W-09 · Числата в `sections.ts`
- **Файлове:** `src/wiki/sections.ts`, `tests/wiki-data.test.ts`
- **Промяна:** текстовете от `counts` (сега „81 spells“ при 86, „230 achievements“ при 353, „132 uniques“ при 180).
- **Проверка:** тест сравнява всяко число в `desc` с данните; Home показва верните.
- **Зависи от:** W-03
- **Риск:** нисък. **Одобрение:** не.

### W-10 · Дублирани статии (два свята)
- **Файлове:** `tools/build-wiki-data.mjs`, `src/wiki/router.ts`
- **Промяна:** 12 дублирани заглавия (`pref-stout`/`sim-prefix-stout`, …) — обедини или дай приоритет на един източник; без загуба на данни.
- **Проверка:** тест за уникални заглавия в тип; старите линкове редиректват.
- **Зависи от:** W-01
- **Риск:** нисък. **Одобрение:** не.

## Вълна 17 — Act I P0: блокери пред „готов за игра“

Източници: `.planning/ACT1-PLAYTHROUGH-PLAN.md` (A1-xx), `.planning/ACT1-SYSTEMS-AUDIT.md` (A1S-xx). Без тези задачи Act I не може да се изиграе докрай, независимо от визията.

### B1-01 · Изборът на клас стига до играта
- **Файлове:** `src/shell.ts:466`, тест
- **Промяна:** Archer и Necromancer трябва да стартират своя клас, не Warrior (`pick.cls === 1 ? 'mage' : 'warrior'`).
- **Проверка:** за всеки от 4-те класа URL-ът и `sim.hero.cls` съвпадат; тест за всички комбинации клас × пол.
- **Зависи от:** — **Риск:** нисък. **Одобрение:** не.

### B1-02 · Hell не става Normal
- **Файлове:** `src/shell.ts:465`
- **Промяна:** `diff` се мапва коректно; непозната стойност не пада тихо в Normal.
- **Проверка:** Easy/Medium/Hard/Hell дават 4-те `FOE_PCT`; тест на мапинга.
- **Зависи от:** — **Риск:** нисък. **Одобрение:** не.

### B1-03 · Act II (m12) се отключва
- **Файлове:** `src/flow.ts:73-77`, `src/campaign-lifecycle.ts:256`
- **Промяна:** победата се записва към **текущия node**, не към `campaignId=m01`; `m12-redmarsh-border` става достъпен след `m11`.
- **Проверка:** изчисти m11 → hub показва Act II; `act1-cleared`; тест за `completeNode` веригата.
- **Зависи от:** B1-04 — **Риск:** висок. **Одобрение:** да.

### B1-04 · Завършване по зона, не „само m01“
- **Файлове:** `src/campaign-lifecycle.ts`, `src/flow.ts`
- **Промяна:** всяка изчистена зона маркира своя node; hub-ът показва реалния прогрес (X/11).
- **Проверка:** след m01 → 1/11; след m05 → 5/11; тест с фалшив `endNode` за всяка зона.
- **Зависи от:** — **Риск:** висок. **Одобрение:** да.

### B1-05 · Victory екранът показва истинската мисия
- **Файлове:** victory modal (търси „Grok'tar“ в `src/`)
- **Промяна:** заглавие/глава/бос от данните на мисията, не hardcoded „Chapter 1 / Grok'tar“.
- **Проверка:** победа на m02, m05, m09 → различен текст; тест за 11-те мисии.
- **Зависи от:** — **Риск:** нисък. **Одобрение:** не.

### B1-06 · sq06 става изпълним
- **Файлове:** `public/data/sidequests*.json` (sq06)
- **Промяна:** иска 3+5 cinderling, а в картата има 5 → намали изискването или вдигни spawn-а (решава се по данни, не по код).
- **Проверка:** sq06 се затваря при реално изиграване; тест, че всяко изискване ≤ наличните юнити в зоната.
- **Зависи от:** — **Риск:** нисък. **Одобрение:** не.

### B1-07 · Fetch стъпка брои реалното количество
- **Файлове:** `src/sidequests-adapter.ts:128`
- **Промяна:** едно убийство не трябва да затваря стъпка „събери 5“.
- **Проверка:** тест: 1 kill → 1/5; 5 kills → завършена.
- **Зависи от:** — **Риск:** нисък. **Одобрение:** не.

### B1-08 · Escort не се брои от града
- **Файлове:** escort логика (`src/sidequests*`)
- **Промяна:** успехът се зачита само при стигане на runner-а до waypoint, не при влизане в града; runner се спаунва.
- **Проверка:** sq03: влизане в града без runner → не е успех; с runner → успех.
- **Зависи от:** — **Риск:** нисък. **Одобрение:** не.

### B1-09 · Квестове се отключват последователно
- **Файлове:** quest данни + `src/sidequests*`
- **Промяна:** `unlocks_after` gating — 6-те квеста не се предлагат наведнъж от първата минута.
- **Проверка:** в началото се виждат само началните; след sq01 се появява следващият.
- **Зависи от:** — **Риск:** среден. **Одобрение:** не.

### B1-10 · Стартов комплект: 0 злато, само оръжие, 3+3 отвари
- **Файлове:** `src/sim/hero.ts:466-492`, тест `tests/hero*.test.ts`
- **Промяна:** при нов герой (всеки клас, всеки пол): **0 злато**, **само оръжие** (без броня/шлем/ботуши/пръстен/амулет), **3 Health + 3 Mana** отвари, без значение от трудността. Оръжието е **обикновено (common) и произволно** от подходящите за класа (Warrior — мечове/брадви, Archer — лъкове, Mage/Necromancer — тояги/жезли).
- **Проверка:** `startState` тест за 4 класа × 2 пола: `gold === 0`, `eq` има само `Slot.Weapon`, инвентарът е точно 3+3, оръжието е от common списъка на класа; 10 стартирания дават различни оръжия.
- **Зависи от:** — **Риск:** нисък. **Одобрение:** не.

## Вълна 18 — Прогресия между трудности (New Game+)

Правило от потребителя (2026-12-04): изиграл си цялата игра на трудност X → следващата трудност се отключва и я започваш **с всичко, което имаш** (умения, злато, предмети). „Save & Exit“ е позволен и служи за смяна на трудността. **Всяка трудност има собствен прогрес** — карта, квести, отключвания.

Това е промяна по схемата на save-а (`SAVE_VERSION = 7`, `src/save.ts:19`) → всички задачи изискват преглед.

### B2-01 · Решение: модел на профилите
- **Файлове:** `.planning/DECISIONS.md`
- **Промяна:** реши дали профилът е „по трудност“ (4 отделни свята) или „по герой“ (герой × трудност); какво точно се пренася (skills/gold/items/level, не карта/квести); какво става с герой, създаден на Easy, който мине на Hard.
- **Проверка:** решение с 1 параграф + схема на ключовете; без код.
- **Зависи от:** — **Риск:** нисък. **Одобрение:** да — преди B2-02.

### B2-02 · Отделен прогрес за всяка трудност
- **Файлове:** `src/save.ts`, `src/savedb.ts`, `src/campaign-lifecycle.ts`
- **Промяна:** ключът/записът включва трудност; `campaign.unlocked/completed` се пази отделно за всяка; смяната на трудност не пипа другите профили.
- **Проверка:** тест: прогрес на Easy не се вижда на Hard и обратно; `SAVE_VERSION` вдигнат с миграция.
- **Зависи от:** B2-01 **Риск:** висок. **Одобрение:** да.

### B2-03 · Пренасяне на героя при нова трудност
- **Файлове:** `src/save.ts`, `src/sim/hero.ts`, `src/shell.ts`
- **Промяна:** при отключена трудност новият профил стартира с ниво, умения, злато и предмети от завършения; картата и квестите започват отначало.
- **Проверка:** тест: завърши Easy → Hard стартира с инвентара и златото, но с празен quest log и m01.
- **Зависи от:** B2-02 **Риск:** висок. **Одобрение:** да.

### B2-04 · Трудностите се отключват последователно
- **Файлове:** difficulty UI + `src/sim/difficulty.ts`
- **Промяна:** Hard е заключен, докато не завършиш Medium; Hell — след Hard; заключените показват условията.
- **Проверка:** нов играч вижда само Easy (или Easy+Medium според решението); след победа се появява следващата.
- **Зависи от:** B2-02 **Риск:** среден. **Одобрение:** не.

### B2-05 · Save & Exit → избор на трудност
- **Файлове:** `src/saveui.ts`, `src/shell.ts`
- **Промяна:** екранът показва профилите по трудност с прогреса (X/11, Act I/II…), позволява продължаване на друг профил или нова трудност.
- **Проверка:** изход от Hard → вход в Easy връща точно състоянието на Easy.
- **Зависи от:** B2-02 **Риск:** среден. **Одобрение:** не.

### B2-06 · Миграция на стари saves
- **Файлове:** `src/save.ts` (migrate), `tests/save.test.ts`
- **Промяна:** v7 запис без трудност става профил на трудността от `hero.diff`; нищо не се губи.
- **Проверка:** тест с реален v7 fixture; всички полета запазени.
- **Зависи от:** B2-02 **Риск:** среден. **Одобрение:** не.

### B2-07 · Тестове за New Game+
- **Файлове:** `tests/newgame-plus.test.ts` (нов)
- **Промяна:** изолация между профили, carry-over, gating, миграция, двойно преминаване Easy→Hard→Insane.
- **Проверка:** `npm test -- newgame-plus` зелен; пълният suite без промени.
- **Зависи от:** B2-03…B2-06 **Риск:** нисък. **Одобрение:** не.

## Вълна 19 — Act I съдържание (от `ACT1-CONTENT-AUDIT.md`, 2026-12-04)

Измерено: 12/12 карти валидни; 22 куеста, реално завършими 8; 219 диалогови възела, 149 достижими; 1127 гласа с 0 липсващи файла; 6250 злато; преходът към Акт 2 работи от данни.
Задачите следват номерацията на находките: `C-NN` = `A1-NN`.

### C-01 · 11 враждебни единици в град Thornwick
- **Файлове:** `src/missions/thornwick-market.map.json`, `tests/act1-quests-integration.test.ts`
- **Промяна:** премахни `team:1` юнитите от градската карта (Imp, Gnoll и др.); градът не е бойна карта.
- **Проверка:** тестът да проверява `thornwick-market`, не `act1-world`; 0 врагове в града.
- **Риск:** нисък. **Одобрение:** не.

### C-02 · Недостижими врагове в m01/m02
- **Файлове:** `src/missions/blood-at-the-ford.map.json`, `whispers-in-the-fen.map.json`
- **Промяна:** премести 8-те единици от 3-те затворени джоба (m01) и 4-те при (50,12) (m02) в достъпна зона.
- **Проверка:** BFS тест „всеки враг е достижим“; win условията не се променят.
- **Риск:** нисък. **Одобрение:** не.

### C-03 · Целите са коректно свързани
- **Присъда:** проверено — няма дефект; пази се като регресия.

### C-04 · 7 куеста с непоставен задавач
- **Файлове:** `src/missions/*.map.json`, `public/data/content/field-npcs.json`
- **Промяна:** постави 7 NPC-та (`sq49, sq50, sq52, sq53, sq54, sq-m07, sq-m10`) на карта или смени задавача на съществуващ.
- **Проверка:** тест: всеки `giver` от куест съществува като `id` в карта.
- **Риск:** нисък. **Одобрение:** не.

### C-05 · 14 от 22 куеста са незавършими
- **Файлове:** `public/data/*side-quests*.json`, `src/sidequests-adapter.ts`, карти
- **Промяна:** 7 kill-цели сочат липсващи семейства — добави семействата в картите или смени целта; 4 fetch без kill стъпка — добави kill или реален drop.
- **Проверка:** тест: всяка цел резолвва до семейство/предмет, което съществува в картата.
- **Риск:** среден. **Одобрение:** не.

### C-06 · `offer()` заключва веригата на задавача
- **Файлове:** `src/sidequests-adapter.ts:192-201`
- **Промяна:** връщай първия **незавършен и незает** куест, не първия в масива; блокиран куест не трябва да спира следващите.
- **Проверка:** тест: при блокиран sq01 Garrick предлага sq03.
- **Риск:** нисък. **Одобрение:** не.

### C-07 · 21 fetch-цели не са имена на предмети
- **Файлове:** `src/sidequests-adapter.ts:119-134`, куест данни
- **Промяна:** или добави предметите в `items.json`, или смени fetch-а с реално съществуващ предмет/семейство.
- **Проверка:** тест: всяка fetch референция резолвва през `itemId()`.
- **Риск:** среден. **Одобрение:** не.

### C-08 · 2 награди с невалиден item id
- **Файлове:** куест данни (`sq51`, `sq56`), `src/main.ts:1912`
- **Промяна:** смени `item-iron-buckler` и `item-alchemist-mortar` с реални id; логвай предупреждение при нерезолвната награда.
- **Проверка:** тест: всяка item награда резолвва; нищо не се губи тихо.
- **Риск:** нисък. **Одобрение:** не.

### C-09 · Escort стъпките са фиктивни
- **Файлове:** `src/sidequests-adapter.ts:54-66`, `src/main.ts:3315-3330`
- **Промяна:** спаунвай ескортвания NPC и зачитай успех само при достигане до целта.
- **Проверка:** тест: влизане в град без ескорт не отмята стъпка.
- **Риск:** среден. **Одобрение:** не.

### C-10 · 112 спека от `quest-specs.json` не стартират
- **Файлове:** `src/sidequests.ts:16`, `src/main.ts:2746`
- **Промяна:** или свържи `startSideQuests`, или изтрий мъртвата система (решение преди код).
- **Проверка:** тест: при старт има активни спецове; бонус златото е достъпно.
- **Риск:** среден. **Одобрение:** да.

### C-11 · 4 от 5 флага за Акт 1 никога не се вдигат
- **Файлове:** `src/campaign-flags.ts:13-16`, `src/campaign.ts`
- **Промяна:** добави сетери при съответните избори и ги използвай в геймплей.
- **Проверка:** тест: флагът се вдига при избор и променя следствие.
- **Риск:** среден. **Одобрение:** не.

### C-12 · 219 диалогови възела не се рендерират
- **Файлове:** `src/townui.ts:1157-1166`, `src/dialogue.ts`
- **Промяна:** рендерирай `choices` и `quest_*` възлите; реши какво става със старото hardcoded съдържание.
- **Проверка:** разговор с Garrick показва възлите от `npc-dialogues.json`.
- **Риск:** висок. **Одобрение:** да.

### C-13 · 70 от 219 възела са недостижими
- **Файлове:** `src/dialogue.ts:55-59`
- **Промяна:** `entry_*` да има приоритет пред `greeting_neutral` при първо влизане.
- **Проверка:** тест: всеки `entry_act_*` достига до наследниците си.
- **Риск:** нисък. **Одобрение:** не.

### C-14 · 46 полеви NPC-та са неми и невидими
- **Файлове:** `public/data/content/field-npcs.json`, карти
- **Промяна:** постави ги на картите и им дай `id` (вързано с C-04).
- **Проверка:** тест: всеки `field-npcs` запис е поставен.
- **Риск:** среден. **Одобрение:** не.

### C-15 · 7 липсващи музикални cue id
- **Файлове:** регионални данни на 12-те карти
- **Промяна:** смени имената с реални (`setRegionMusicIndex` стил) или добави файловете.
- **Проверка:** тест: всеки `music`/`ambient` id съществува в `public/audio`.
- **Риск:** нисък. **Одобрение:** не.

### C-16 · Регионалната музика не се пуска по име
- **Файлове:** `src/main.ts:3341-3345`, `src/region-audio.ts`
- **Промяна:** използвай резултата от `computeAudioCrossfade`; сега се изхвърля.
- **Проверка:** влизане в регион сменя музиката.
- **Риск:** среден. **Одобрение:** не.

### C-17 · 2 реда в интрото без глас
- **Файлове:** `src/cutscene*`, `TEXT_VOICE_INDEX`
- **Промяна:** добави глас за Garrick и Hobb от `cs-act1-start`.
- **Проверка:** 64/64 реда резолвват.
- **Риск:** нисък. **Одобрение:** не.

### C-18 · `obj.N` не е озвучен
- **Присъда:** осъзнат компромис — не се прави в Акт 1.

### C-19 · Акт 1 не дава XP от мисии
- **Файлове:** карти (`giveXp`), `src/script.ts`
- **Промяна:** дай XP на ключови мисии — целта е L8 при пълно изчистване (сега L7).
- **Проверка:** тест: пълен Акт 1 → ниво 8; без куести → 7.
- **Риск:** нисък. **Одобрение:** не.

### C-20 · Златото е достатъчно
- **Присъда:** проверено — 6250 срещу 8355 заложени; няма дефицит. Проблемът е в C-04/C-05.

### C-21 · Преходът към Акт 2 работи от данни
- **Присъда:** проверено — m11 отключва `town-redmarsh` + `m12`; блокерът е само записването на победата (B1-03/B1-04).

### C-22 · Краят на Акта е 3 слепени блока
- **Файлове:** `src/missioncontent.ts:73,78,88`
- **Промяна:** един финал — избери ford/Ashbrook или ги раздели на два етапа.
- **Проверка:** епилогът е ≤250 думи и говори за едно място.
- **Риск:** нисък. **Одобрение:** не.

### C-23 · Redmarsh е град без куестове
- **Файлове:** `src/missions/redmarsh-outpost.map.json`
- **Промяна:** дай `id` на 12-те NPC-та (това е Акт 2, но е входът).
- **Проверка:** поне един NPC с `id` и един куест.
- **Риск:** нисък. **Одобрение:** не.

### C-24 · `cutscene-scripts.json` (24 сцени) не се зарежда
- **Файлове:** `src/content-extras.ts:8`, `src/main.ts:3234`
- **Промяна:** добави файла в списъка за зареждане и го свържи с cutscene player-а.
- **Проверка:** 6-те Акт 1 сцени се пускат.
- **Риск:** среден. **Одобрение:** да.

### C-25 · `story-complete.ts` (696 реда) е мъртъв
- **Файлове:** `src/story-complete.ts:117,247,632`
- **Промяна:** свържи `STORY_SLIDES`/`MISSION_DIALOGUES`/`BOSS_COMBAT_BARKS` или ги изтрий.
- **Проверка:** решение + тест, че съдържанието се ползва.
- **Риск:** среден. **Одобрение:** да.

### C-26 · Ростерите не отговарят на картите
- **Файлове:** `public/data/mission-rosters.json`, карти
- **Промяна:** генерирай картите по ростер; 14 липсващи семейства, m02–m04 с 0 family.
- **Проверка:** тест: всяко семейство от ростера присъства в картата.
- **Риск:** висок. **Одобрение:** да.

### C-27 · Именуваните босове са грешни единици
- **Файлове:** `blood-at-the-ford.map.json`, `m04`, `m09`, `m11`
- **Промяна:** Grok'tar, Mordred, Krag, Tarn, Velen да са собствени семейства/VIP с портрет и nameplate.
- **Проверка:** `feel.ts` ги разпознава като бос; портретът се задейства.
- **Риск:** среден. **Одобрение:** не.

### C-28 · Валидаторите не хващат тези дефекти
- **Файлове:** `tools/validate-all.mjs`, `src/quest-validate.ts:4,25-46`, тестове
- **Промяна:** валидаторът да проверява: задавач на карта, fetch предмет, семейство в карта, 0 врагове в град.
- **Проверка:** `npm run validate` пада на текущите 14 куеста, преди поправките.
- **Риск:** нисък. **Одобрение:** не.

## Правила за изпълнение

### Чист worktree
```powershell
git worktree add ..\wt-R-05 HEAD
cd ..\wt-R-05
npm ci --prefer-offline
# само файловете на задачата
git status --short
```
Накрая: `git worktree remove ..\wt-R-05 --force`.

### Commit формат
`type(scope): summary (ID)` — напр. `feat(render): contact shadows for units (R-05)`, `fix(ci): reproduce Act 1 status (C-04)`, `test(quests): strict chain validation (Q-34)`.

### Червен CI
1. Спри; запиши run id и точния failing project/test.
2. Възпроизведи локално със същата команда.
3. Поправи или върни най-малкия commit; не добавяй skip/retry и не отслабвай assertion.
4. При съмнение за flake — един повторен run с доказателство; при повторение се третира като реален провал.
5. HANDOFF се обновява само след зелен run.

### Блокирани/забранени
- `src/sim/path.ts`, `tests/movement.test.ts`, `models/`, `tools/render-unit.py` — не се пипат.
- `src/terrain.ts` — само след R-02; `src/render.ts` — само със задачите с „Одобрение: да“.
- `src/main.ts` quest-save wiring, UI plan-14 файлове, `tools/build-wiki-data.mjs` — извън плана.
- untracked `.planning/*`, `debug.log`, `tools/fit-champion.py` — не се пипат.
- `.planning/review-act1/*-sheet.png` — никога в repo (чупи `check:repo`).
- Sub-levels, seamless свят, headless bot, playtests — само след D-01 и отделен план.

### Дефиниция за готово
Зелена `Проверка` на задачата, зелен `validate`, зелен `Deploy` (e2e), чист worktree и commit с ID. Без green Deploy думата „готово“ не се използва.
