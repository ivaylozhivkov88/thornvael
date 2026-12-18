# CB7 — Икони на gear = модел на куклата (18.12.2026)

Статус: **DONE** — commit `0b23ca3a`, CI `50253324935` success + Deploy
`50253324972` success на същия HEAD (потвърдени с gh). След това Ember
качи проверените локални Codex комитове `e17bb556`+`fdea32b4` (CI
`50258626551` + Deploy `50258626455` success на `fdea32b4`); записът е в
реда CB7 на `docs/AGENT-QUEUE.md`. —
23 gear предмета вече показват собствена икона, изрязана от същия doll слой,
който куклата рисува; никой doll слой/paperdoll файл не е пипан (източниците
са READ-ONLY, hash-ове в `tests/cb7-icon-doll-wiring.fixture.json`).
Основание: решение на Ивайло 2026-12-18 (без нови gear икони; реже се от
doll слоеве; рисковите generic — само маркиране missing-model).

## Одит (runtime, преверифициран — числата на заданието бяха грешни)

188 gear предмета (`iconForItemDef` × точни ключове в `src/doll-layers.json`):
- преди CB7: 49 със собствен slug икона, 33 с alias (21 единствен потребител),
  106 на споделена генерирана икона; 39 с точен doll слой.
- съобщените 26/29/38/86 не се възпроизведоха; реалните след CB7:
  72 собствен slug + 21 alias-единствен = **93** със собствена рисунка;
  **32** rings/amulets без dedicated (за генериране, с 58-те non-gear = **90**);
  **60** missing-model без точен слой и без собствена икона;
  3 с точен слой без собствен slug (Swift Boots + Windrunner Striders вече
  ползват `boots-ranger.png` = същото изкуство като слоя; Willow Wand —
  изрязването без ръка уврежда дървото, оставена на споделената икона).

## Промени (само в обхвата на claim-а)

- 23 нови 128×128 икони в `public/itemicons/<slug>.png`, изрязани от doll
  слоеве (копия; източниците непокътнати):
  - оръжия 9 (`staff-*.png`/`wand-*.png` от `doll-anchored/m`, skin-mask
    махане на ръката + alpha bbox кроп): Oak/Ash/Rune/Star/Thorn Staff,
    Yew Wand, Amber Focus Wand, Crystal Siphon Wand, Astral Archon Wand;
  - брони 7 (alpha bbox кроп на cutout слоя): Padded Jerkin, Chain Mail,
    Plate Armor, Interlocking Ring Mail, Gothic Full Plate,
    Studded Leather Armor, Hardened Brigandine;
  - ботуши 1: Juggernaut War Greaves (`boots-plate-gold`);
  - helm 6 (през съществуващия helm alias слой): Scholar Hat,
    Apprentice Circlet, Archmage Diadem, Sage Cowl, Stalker Hood, Shadow Mask.
- Wiring: 23 slug-а добавени в `src/own-item-icons.json` (244→267),
  махнати от `src/data/bad-itemicons.json` (353→330) — старите 64×64
  placeholder файлове са заменени на място; махнат alias на Juggernaut War
  Greaves към `tvitem-iron-wardens-greaves`.
- `assets.json`: provenance на 23-те заменени PNG актуализиран (source =
  doll слой източник, CB7 note) — в `assets[]` и в `provenance{}`.
- `public/chapter1-manifest.json`: размери на 23-те файла + `total`
  (+172251 байта) — хирургично, само тези редове.
- Wiki: `npm run wiki:data` — 4 файла (index/items/sets/uniques), записите
  за CB7 предметите вече сочат към собствените им икони.
- Тестове: нов guard `tests/cb7-icon-doll-wiring.test.ts` +
  `tests/cb7-icon-doll-wiring.fixture.json` (23 записа: item, slug, icon,
  източник, sha256 на източника, метод); обновени Q98 фикстура
  (gearMissing 197→174) и Q150 очаквания за Chain/Interlocking Ring Mail.
- `docs/MISSING-TO-GENERATE.md`: §1.2 пренаписана след CB7 — генериране
  само non-gear (58) + rings/amulets (32); missing-model списък (60) по
  generic слой; CB7 навързаните (23) извадени от списъците за генериране.

## Проверки (локално)

- `npm run typecheck` — чист.
- vitest: cb7-icon-doll-wiring + q98 + q150 + wiki-data +
  generated-item-icons — **37/37**.
- `tests/offline.test.ts` локално пада само на 32 чужди мръсни
  `doll-probe-limbs/.../robe-*.png` (размери извън CB7; itemicons всички
  съвпадат с манифеста) — в чист CI checkout тези файлове са комитнатите
  версии, тестът трябва да е зелен; не е пипан чужд повърхностен файл.

## Живо доказателство (свеж build, Playwright)

Свеж `vite build` (главен чънк `main-DKvcn2e1.js`; в него присъства
`oak-staff`; `dist/itemicons/oak-staff.png` = 6650 байта = новият файл),
собствен preview (127.0.0.1:4187): `?hero=mage,m,medium`, пауза, в
инвентара Chain Mail / Juggernaut War Greaves / Yew Wand / Rune Staff,
екипирани Oak Staff + Scholar Hat + Plate Armor + Juggernaut War Greaves.
Измерено живо в DOM:
- doll слоеве: `staff-book.png` (Oak Staff), `helm--witchhat-rope.png`
  (Scholar Hat), `armor--test-plate.png` (Plate Armor),
  `boots-plate-gold.png` (Juggernaut War Greaves);
- икони на слотове/инвентар: `oak-staff.png`, `scholar-hat.png`,
  `plate-armor.png`, `juggernaut-war-greaves.png`, `chain-mail.png`,
  `yew-wand.png`, `rune-staff.png` — същите предмети, изрязани от тези слоеве;
- 0 console/page грешки.
Снимка: `docs/screenshots/cb7-inventory-doll.png`.

## Непроверено / честно остава

- Willow Wand: има точен doll слой, но иконата му остава споделената
  `tvitem-boreal-frost-weavers-wand.png` — skin-mask реже и дървото на
  wand-wood; чака одобрено решение (нов чист icon източник или приемане
  на ръката в иконата). Не е генерирана нова икона.
- 60-те missing-model предмета: иконата им е споделена, моделът на куклата
  е generic — чака одобрение за модели (Q81/Q82 зона; не е пипано).
- Rings/amulets (32) + non-gear (58): в списъка за генериране от Ивайло;
  Ember не генерира.
- Реален телефон — не е тестван за CB7.
