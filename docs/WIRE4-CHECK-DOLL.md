# WIRE4 — `check:doll` грешки в `src/doll-layers.json`

Дата: 2026-12-20 06:40 Sofia. Изходна точка: `origin/main` @ `504333e6` (WIRE3).
Инструмент: `npm run check:doll` (`node tools/check-doll-fit.mjs`) + `node tools/audit-doll-layer-files.mjs`.

## Числа преди → след

| Момент | Проверени item слоя | Провалени слоя | Провалени правила (rule1..9) | Pass |
|---|---:|---:|---:|---:|
| Преди (HEAD `504333e6`) | 2360 | **440** | **574** (r2 64, r3 112, r4 200, r5 88, r6 20, r7 90) | 1920 / 2360 (81.4%) |
| След партида 1 — staff pivot (ox/oy) | 2360 | 248 | 382 | 2112 / 2360 |
| След партида 2 — премахнати остарели записи | 2224 | 124 | 254 | 2100 / 2224 |
| След партида 3 — boots на ground line | 2224 | 110 | 150 | 2114 / 2224 |
| **След партида 4 — boots геометрия (38 клетки)** | **2224** | **72** | **112** (r5 80, r6 20, r7 12) | **2152 / 2224 (96.8%)** |

- Забележка: бележката на Muse от 19.12 12:13 сочи 698 pre-existing failure-а; на текущия `origin/main` след WIRE3/PROP1 броячът е **440 слоя / 574 правила** (всяко отчитане е с `--` без изключване на правила).
- `audit-doll-layer-files.mjs`: 3638 файлови референции, **0** липсващи файла / невалидни граници (преди и след).
- `layer order`: 8/8 фигури валидни, 0 key-level order failure (преди и след).

## Класификация на 440-те failure-а (преди)

| Категория | Слоя | Ключове | Причина | Действие |
|---|---:|---:|---|---|
| Staff `ox/oy` не сочи захвата | 192 | 24 (`staff-*.png`) | Q82 scaled implement: pivot (50,50) е центърът на кутията, не ръката → rule 4 | **Поправено**: `ox/oy` изчислени от box + `doll-anchors.json` grip hand за всяко тяло; `rot=0`, визуално 0 px промяна |
| Остарели/дублирани записи | 136 записа (124 от тях failure-и) | 17 | 14 unique glove слоя (`gloves-l/r:*`, слот 7 не е част от 7-слотовия модел), `weapon:Saelen's Marrow-Needle` (преименуван на `Voss's Marrow-Needle`), 2 offhand дубликата на wand-имена (`Fossilized Lien Wand`, `Leviathan-Rib Focus`) | **Премахнати от таблицата** (само JSON записи; PNG-тата не са трити) |
| Legacy unique boots извън ground line | 64 | 8 | `doll-new/boots--*` pct-box (`y 70.5, h 27.5`, sole 783 срещу ground 765/766/774/776), rule 2/7 | **52 поправени** (64 на ground line + top band; 38 клетки с coverage-пасваща ширина/позиция); **12 остават** (високи boot спрайтове 512x411+ — виж остатък) |
| Legacy female-mage robes | 20 | 10 | `armor:*` на mage-f/necro-f сочи `--warrior-f.png`; runtime ползва общ `warrior-f-base.png`, но `doll-anchors.json` mage-f head box е от стара база → rule 6 face samples | **Не е пипано** (фалшив позитив на checker-а/стария anchor) |
| Unique shields/offhands на mage-f/necro-f | 44 (4 стари + 40 живи) | 22 | rule 5: `gripHand='right'` за mage-f/necro-f се мапва към грешния hand anchor (Q151 naming mismatch); визуално стоят на свободната ръка | 4 стари **премахнати**; **40 остават** (фалшив позитив на checker-а) |
| Липсващ файл / грешен път / невалидни координати / дубликат на JSON ключ | **0** | 0 | — | — |
| **Общо** | **440** | | | **368 поправени · 72 остатък** |

## Остатък (72 слоя, 112 правила) — поименно/по числа

1. **12 слоя boots (rule 7 coverage, 3 ключа)** — `boots:Cliff-Runner Striders` (warrior-m, archer-m), `boots:Coal-Walker's Sabatons` (warrior-m, warrior-f, mage-m, archer-m, archer-f, necromancer-m), `boots:Sedge-Walker Treads` (warrior-m, mage-m, archer-m, necromancer-m). Причина: високите boot спрайтове (512x411/412/413) с еднакъв aspect ratio не покриват едновременно knee-to-floor и стъпалото без хоризонтално разтягане до ~66% ширина, което слага ботушите извън краката (прегледано визуално). Нужно е решение/нов спрайт от Ивайло (не се генерира/пипа арт). Всички те са на ground line и в knee band.
2. **20 слоя armor (rule 6, 10 ключа × mage-f/necro-f)** — `armor:Apothecary's Oilcloth`, `Arbiter's Velvet Mantle`, `Bitumen-Sealed Habit`, `Deep-Current Mantle`, `Grounded Clerk's Habit`, `Lime-Ditch Cassock`, `Pauper-Roll Cassock`, `pitch-steeped Winding Sheet`, `Shroud of Unpaid Vows`, `Vestments of the Last Pyre`. Причина: фалшив позитив — mage-f/necro-f ползват `doll-new/warrior-f-base.png`, арморът е идентичен с warrior-f (който минава), а `doll-anchors.json` mage-f head box е от стара база. Иска решение за anchor/checker, не за арта.
3. **40 слоя shield/offhand (rule 5, 20 ключа × mage-f/necro-f)** — 8 shield (`Boardwalk Pavise`, `Breakwater Kite Shield`, `Cinder-Crown Bulwark`, `Garrick's Sluice-Lid`, `Iron Wheel of Wagon Four`, `Portcullis of the First Checkpoint`, `Ravenwatch Bailey Pavise`, `Splinter of the Bailey`) + 12 offhand (`Black-Blockade Astrolabe`, `Bog-Crystal Lens`, `Brass Probate Scales`, `Ditch-Chapel Prism`, `Harbor-Burner's Astrolabe`, `Malrik's Margin-Notes`, `Molten-Bell Astrolabe`, `Ruptured Spire Lens`, `Splinter of the Third Monolith`, `Threshold Keystone Eye`, `Tide-Scryer's Sphere`, `Tide-Witness Mirror`). Причина: Q151 false positive при `gripHand='right'` на mage-f/necro-f; визуално стоят на свободната ръка (виж `docs/screenshots/q151-mage-f-robe.png`).

## Guard тест

`tests/wire4-check-doll.test.ts` (5 теста):
- 17-те остарели ключа остават премахнати и не се появяват нови `gloves-[lr]:*` unique слоеве;
- всички 3638 референции съществуват, bounds/rot/pivot са валидни;
- всеки `staff-*` слой сочи с pivot-а си към grip hand anchor (≤0.25 px) за всяко от 8-те тела;
- всеки non-full `boots:` слой е на ground line (±2.5 px) и в knee band;
- замразен allowlist от 33-те остатъчни ключа (12 boots слоя + 20 armor + 40 shield/offhand) присъства във всички таблици.

`tests/doll.test.ts`: тестовите фикстури за gloves минават на generic `gloves-l/gloves-r` (unique glove слоевете са премахнати); тестът за ротация вече намира който и да е слой с `rot`.

## Проверки

- `npx vitest run tests/doll.test.ts tests/q151-seamless-paperdoll.test.ts tests/q151-doll-test-approved.test.ts tests/q29-doll-fit.test.ts tests/q82-shield-edge-clean.test.ts tests/wire4-check-doll.test.ts` → 6 файла / **49 passed**.
- `npx tsc --noEmit` → 0; `npm run validate` → OK; `node tools/check-repo.mjs` → passed (8904 файла); biome lint на пипнатите тестове → 0 грешки.
- `npm run check:doll` → **440 → 72** failure слоя (574 → 112 правила).
- Арт PNG-та: 0 променени/изтрити; `public/**` не е пипан → manifest не е нужен.
