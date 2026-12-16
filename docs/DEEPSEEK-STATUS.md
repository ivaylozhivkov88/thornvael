# DEEPSEEK-STATUS

Обновява се след всяка завършена задача и на всеки 2 часа. Времената са Europe/Sofia.

## 2026-12-16 09:57 Sofia

- **Текуща задача:** T-034 (Акт III) — парчета 1–8 готови; T-035 (Акт IV + лабиринт) — парчета 1–5 готови (чака build + Playwright smoke след 12:00); **T-042 (wiki свързване) — парчета 1–4 ГОТОВИ** (лек пиков прозорец); после T-042 парчета 5+ → T-012 → T-036 → T-037 → T-038 → T-039 → дългата опашка.
- **Свършено от последния отчет (09:51):**
  - **T-042 парче 4** (`docs/T-042-WIKI-AUDIT.md`, `tests/t042-props-story.test.ts`): `tools/build-wiki-data.mjs` — 15 нови lore страници `lore/prop-*` от `public/props-story/props-story.json` (cairn, bone-totem, vault, ledger, granary, kiln, weir, tithe-vault, boundary-obelisk, portcullis, well, strongbox, beacon, lantern, mill) с `img` от атласа (`props-story/props-story.png`, точни координати от кадрите, meta 488×468), описание, инфобокс и връзка към картата на акта. `wiki:data`: **2384 записа** (беше 2369), 20 файла, 0 placeholders; `index.json` съдържа 15-те `lore/prop-*`.
- **Commit-и:** следващият: T-042 парче 4; предишни: `a9a1adba` (T-042 парче 3), `44b2afa5` (T-042 парче 2), `2c3d081b` (T-042 парче 1), `a122353f` (T-035 парче 5), `ad8445da`.
- **Проверка (T-042 парче 4):** `npx vitest run tests/t042-props-story.test.ts tests/wiki-data.test.ts` 11 passed; `npm run typecheck` 0; `biome lint` 0 грешки; `npm run validate` OK; пълен `npx vitest run`: **281 файла passed, 2197 passed / 1 skipped**, 1 нестабилен `tests/sprites.test.ts` (atlas CLI timeout под паралелен товар; самостоятелен rerun 20/20 passed; CI пуска `--maxWorkers=1`).
- **CI/Deploy:** `44b2afa5` CI `49746280876` success / Deploy `49746280878` cancelled (изместен от следващия push); `a9a1adba` CI `49747609110` in_progress / Deploy `49747609103` in_progress (изместен от новия push); новият комит — CI/Deploy в ход.
- **MUSE-CORRECTIONS:** последни секции 07:34 и 08:14; нова няма. Compaction `"50%"` не се пипа.
- **Токени (09:56 Sofia, pill `at=1797407802364`):** период **33.8689%** (3 014 331 715 / 8.9B), седмица **19.1708%** (392 425 967 / 2.047B), днес (16.12) **42.7720%** от 267M = 114 201 224; 5-чов прозорец — невидим. Дневна цел ~316 млн.; следващ контрол при ~150–155 млн.
- **Блокажи:** T-050 код P1–P8, T-008 и нов арт чакат „да“ от Ивайло; „странични 17“ (Акт II) и „странични 14“ (Акт III) чакат списък; „Акт IV карта с бележки от кръга“ — без спецификация; трудности 99 Hell и spell rank 5 tier gates в wiki чакат T-036/T-037 да ги реализират (иначе биха били непотвърдени твърдения).
- **Точна точка за продължаване:** main @ комит T-042 парче 4; 08:00–12:00 пиков прозорец — до 12:00 само лека работа (следващи леки парчета T-042: бройки/статус, rarity tint на предметните икони, gated текстове); след 12:00: build + Playwright smoke на Акт IV (m39 избор Malrik, m45/m46 финален recap, 0 page/console грешки) → T-042 парчета 5+ → T-012 → T-036 → T-037 → T-038 → T-039 → дългата опашка.
