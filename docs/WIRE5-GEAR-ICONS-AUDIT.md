# WIRE5 — Gear икони (НЕ се връзват): инвентар и потвърждение

Дата: 20.12.2026, 07:37–07:45 Sofia (DeepSeek). Източник: `docs/MUSE-CORRECTIONS.md` 2026-12-19 12:13 Sofia, точка WIRE5.
Обхват: само одит/документация + guard тест. Без нов арт, без генериране, без промяна на mapping за gear, без пипане на `public/**`.

## Числа (потвърдени на `origin/main` @ `5304c747`)

| Група | Брой | Състояние |
|---|---:|---|
| Листове 1–5, non-gear клетки | **58** | Свързани в git/играта: 8 отвари/еликсира + 10 тома + 40 свитъка (всичките 50 spell item-а) |
| Листове 4–5, gear клетки | **22** | Нарязани **само в temp** (`icons-cut5`), НЕ са свързани (gear икона = кукла) |
| Листове 6–12 | **99** | НЕ са генерирани/добавени; чакат арт от Ивайло |

Общо листове 1–5: 80 клетки = 58 wired + 22 gear kept. PDF-ът `D:\downloads\gemini-promptove-ikoni-16-na-list.pdf` описва 12 листа / 179 клетки; 179 − 80 = 99 за листове 6–12.

## (а) 58-те non-gear икони — вързани и налични

- Commit `34a7dc33` (`feat(icons): cut 58 non-gear icons from Gemini sheets 1-5`) променя **точно 58** `public/itemicons/*.png` — всички са от fixture `wired`; нула gear slug-а в комита.
- `src/own-item-icons.json`: 262 → **320** (+58 wired; всичките 58 присъстват); `src/data/bad-itemicons.json`: 330 → **272** (−58 wired; нито един wired slug не е в BAD).
- Всичките 58 PNG съществуват в `public/itemicons/`, 128×128 RGBA, с прозрачни ъгли и без key fringe (покрито от теста).
- `assets.json`: **58** записа с note `Gemini sheet <1–4> cell <n>: <Name>` (sheet 1: 16, sheet 2: 16, sheet 3: 16, sheet 4: 10; sheet 5 е изцяло gear — 0 wired); source сочи `Gemini_Generated_Image (37)–(40).jpeg`.
- Ползват се от `iconForItemDef` (inventory/shop/tooltips/codex) и от wiki (`src/wiki/data/index.json`, `items.json`) — всичките 58 резолвват към `itemicons/<slug>.png`; потвърдено и от `tests/icons-gemini-sheets-1-5.test.ts`, `generated-item-icons.test.ts`, `q98-item-icons-wiring.test.ts`, `q150-item-icons-shop-doll.test.ts`, `cb7-icon-doll-wiring.test.ts`.

## (б) 22-те gear клетки — НЕ са вързани като отделни икони

Проверки на 22-те slug-а от fixture `gearKept`:

- **Aliases:** `src/data/item-icon-aliases.json` (33 записа) — нито един ключ не е gear клетка и нито една стойност не сочи към gear slug. Gear клетките не са влизали в alias таблицата.
- **own-item-icons:** 22-те gear slug-а НЕ са добавени от листовете. Единствените 5, които съвпадат със slug в `own-item-icons.json`, са предходните **CB7 doll-cut пръчки** (`oak-staff`, `thorn-staff`, `ash-staff`, `rune-staff`, `star-staff`) — provenance е `CB7: … icon cut from doll layer …`, не Gemini.
- **bad-itemicons:** 16 от 22-те gear slug-а стоят в BAD като стари rejected placeholders (не са пипани); `astral-sovereigns-spire` не е в own/BAD.
- **PNG в git:** 21 от 22-те gear slug-а имат предходни tracked legacy PNG-та в `public/itemicons/` (5 CB7 + 16 стари placeholder-а). Те не са пипани: нито един не е в `34a7dc33`, а SHA-256 на всеки от 21 се различава от нарязания в temp файл (0 съвпадения). `astral-sovereigns-spire` няма собствен PNG в `public/itemicons/` — резолвва се към одобрения `tvitem-astral-sovereigns-spire.png`.
- **Runtime (gear път):** `iconForItemDef` за gear предмет: alias → `OWN_ICONS` (одобрен собствен/doll-cut арт) → `generatedItemIcon` (одобрен `tvitem-*`/`sh-*` pool). Всичките 22 gear предмета резолвват към legacy/одобрен арт; нула към Gemini provenance. 5-те пръчки пазят CB7 иконите си; `Rusty Sword`, `Adamantium Needle`, `Woodcutter Handaxe`, `Whispering Dirk of the Fen-Strider` и др. пазят одобрените икони.
- **Provenance:** нула asset записа в `assets.json` за gear клетките сочат Gemini sheet; Gemini sheet записите са точно 58-те wired non-gear.

### 22-те gear клетки (листове 4–5), поименно

| # | Лист/клетка | Item | Slug | Тип | Стар статус (не е пипан) |
|---:|---|---|---|---|---|
| 1 | s4 c11 | Rusty Sword | `rusty-sword` | gear | BAD; стар legacy PNG |
| 2 | s4 c12 | Iron Sword | `iron-sword` | gear | BAD; стар legacy PNG |
| 3 | s4 c13 | Steel Sword | `steel-sword` | gear | BAD; стар legacy PNG |
| 4 | s4 c14 | Knight Sword | `knight-sword` | gear | BAD; стар legacy PNG |
| 5 | s4 c15 | Thorn Blade | `thorn-blade` | gear | BAD; стар legacy PNG |
| 6 | s4 c16 | Oak Staff | `oak-staff` | gear | own CB7 doll-cut; legacy PNG |
| 7 | s5 c1 | Thorn Staff | `thorn-staff` | gear | own CB7 doll-cut; legacy PNG |
| 8 | s5 c2 | Ash Staff | `ash-staff` | gear | own CB7 doll-cut; legacy PNG |
| 9 | s5 c3 | Rune Staff | `rune-staff` | gear | own CB7 doll-cut; legacy PNG |
| 10 | s5 c4 | Star Staff | `star-staff` | gear | own CB7 doll-cut; legacy PNG |
| 11 | s5 c5 | Astral Sovereign's Spire | `astral-sovereigns-spire` | set-piece | не е в own/BAD; без собствен PNG → одобрен `tvitem-*` |
| 12 | s5 c6 | Adamantium Needle | `adamantium-needle` | gear | BAD; стар legacy PNG |
| 13 | s5 c7 | Flint Stiletto | `flint-stiletto` | gear | BAD; стар legacy PNG |
| 14 | s5 c8 | Steel Rondel | `steel-rondel` | gear | BAD; стар legacy PNG |
| 15 | s5 c9 | Duelist Poignard | `duelist-poignard` | gear | BAD; стар legacy PNG |
| 16 | s5 c10 | Main-Gauche | `main-gauche` | gear | BAD; стар legacy PNG |
| 17 | s5 c11 | Shadow Dirk | `shadow-dirk` | gear | BAD; стар legacy PNG |
| 18 | s5 c12 | Whispering Dirk of the Fen-Strider | `whispering-dirk-of-the-fen-strider` | set-piece | BAD; стар legacy PNG |
| 19 | s5 c13 | Woodcutter Handaxe | `woodcutter-handaxe` | gear | BAD; стар legacy PNG |
| 20 | s5 c14 | Bearded Battleaxe | `bearded-battleaxe` | gear | BAD; стар legacy PNG |
| 21 | s5 c15 | Tempered War Axe | `tempered-war-axe` | gear | BAD; стар legacy PNG |
| 22 | s5 c16 | Crescent Broadaxe | `crescent-broadaxe` | gear | BAD; стар legacy PNG |

### Temp staging (само в temp, не в git)

- `C:\Users\SD\AppData\Local\Temp\opencode\icons-cut5\`: **80** нарязани PNG (58 wired + 22 gear) + `meta.json` (80 клетки). Всичките 22 gear slug-а са налични там; 0 извън fixture-а.
- `C:\Users\SD\AppData\Local\Temp\opencode\icons-src\`: 81 PNG (80 клетки + `_probe.png`), вкл. всичките 22 gear.
- Не са местени/качвани в repo; остават в temp.

## (в) Листове 6–12 (99 икони) — чакат арт от Ивайло

- Записано в `docs/MUSE-CORRECTIONS.md` (2026-12-19 12:13, т. 5) и `docs/DEEPSEEK-STATUS.md` (2026-12-19 01:15): PDF-ът описва 12 листа / 179 клетки; доставени са само листове 1–5 (80 клетки) чрез `D:\downloads\Gemini_Generated_Image (37)–(41).jpeg`; листове 6–12 = **99 икони** още не са генерирани/дадени.
- `docs/MISSING-TO-GENERATE.md` и `docs/GENERATE-MYSELF.md` (18.12) предхождат 12-листовия PDF план — те описват стария списък (58 non-gear + rings/amulets/unique и т.н.) и не съдържат листове 6–12; препратката за чакащия арт е PDF-ът + MUSE/STATUS записите.
- Проверка на диска: `D:\downloads` няма `Gemini_Generated_Image` с номер > (41) (55 jpeg файла, max 41); в `assets.json` няма записи с note за sheet 6–12. Нищо от листове 6–12 не е в repo.
- Артът е само от Ивайло (Canva/Gemini по `docs/GENERATE-MYSELF.md`); агентите не генерират. Когато ги даде — нарязване и свързване тогава.

## Guard тест и проверки

- Разширен `tests/icons-gemini-sheets-1-5.test.ts` с пети тест **WIRE5**: 22-те gear клетки не са в alias таблицата (ключ/стойност); own-item-icons съдържа само 5-те pre-existing CB7 пръчки с CB7 provenance; всички 22 gear предмета резолвват към не-Gemini арт; Gemini sheet записите в `assets.json` са точно 58-те wired non-gear от листове 1–5 (нула gear клетки, нула листове 6–12).
- Targeted: 5 файла / **33 passed** (`icons-gemini-sheets-1-5`, `generated-item-icons`, `q98-item-icons-wiring`, `q150-item-icons-shop-doll`, `cb7-icon-doll-wiring`); `tsc --noEmit` 0; `node tools/check-repo.mjs` passed.
- Пипнати файлове: `tests/icons-gemini-sheets-1-5.test.ts`, `docs/WIRE5-GEAR-ICONS-AUDIT.md`, `docs/AGENT-QUEUE.md`, `docs/DEEPSEEK-STATUS.md`. Нула промени по арт/`public/**`/mapping за gear.

## Остатък (честно)

- 99 икони от листове 6–12 чакат арт от Ивайло — не се генерират от агенти.
- 22-те gear клетки остават само в temp и не се връзват (решение: gear икона = кукла).
- Реален дефект в mapping/provenance не е намерен; поправки по mapping не са нужни.
