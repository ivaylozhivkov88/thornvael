# DEEPSEEK-STATUS

Обновява се след всяка завършена задача и на всеки 2 часа. Времената са Europe/Sofia.

## 2026-12-16 09:40 Sofia

- **Текуща задача:** T-034 (Акт III) — парчета 1–8 готови; T-035 (Акт IV + лабиринт) — парчета 1–5 готови (чака build + Playwright smoke след 12:00); **T-042 (wiki свързване) — парчета 1–2 ГОТОВИ** (лек пиков прозорец); после T-042 парчета 3+ → T-012 → T-036 → T-037 → T-038 → T-039 → дългата опашка.
- **Свършено от последния отчет (09:18):**
  - **T-042 парче 2** (`docs/T-042-WIKI-AUDIT.md`, `tests/t042-wiki-language.test.ts`): 31 файла в `public/data/content/` и `public/data/text/` — 163 текстови срещания на „squad“ → терминология на играта (`company`/`companies`, `scout parties`, `company member/fatalities/casualty`, `company banner/formations/deployment`, `Company Movement/vision` и др.). Запазени структурни ключове: `"id": "full-squad-hired"` (2×), `"category": "squad"` (10×), `"hint_key": "squad"` (tutorial). `src/tips.ts` (4 fallback) и `src/codex.ts` (1 fallback) синхронизирани с новите `loading-tips-50.json`/`bestiary-52.json` (иначе `text-integration` падаше). `wiki:data` регенерирани, `manifest` 4085 файла.
- **Commit-и:** следващият: T-042 парче 2 (+ 31 content/text JSON, `src/tips.ts`, `src/codex.ts`, `src/wiki/data/*.json`, manifest, doc, TASKS, STATUS); предишни: `2c3d081b` (T-042 парче 1), `a122353f` (T-035 парче 5), `ad8445da`, `2091c882`, `84b11634`.
- **Проверка (T-042 парче 2):** `npx vitest run tests/t042-wiki-language.test.ts tests/wiki-data.test.ts` 12 passed; `tests/text-integration.test.ts` 5 passed; `npm run typecheck` 0; `biome lint` 0 грешки; `npm run validate` OK; пълен `npx vitest run`: 279 файла passed, 1 нестабилен `tests/sprites.test.ts` под паралелен товар (самостоятелен rerun 20/20 passed); CI пуска с `--maxWorkers=1`.
- **CI/Deploy:** `2c3d081b` CI `49743251410` **success** / Deploy `49743251413` in_progress (изместен от новия push); `a122353f` CI `49740112385` success / Deploy `49740112314` success; новият комит — CI/Deploy в ход.
- **MUSE-CORRECTIONS:** последни секции 07:34 и 08:14; нова няма. Compaction `"50%"` не се пипа.
- **Токени (09:38 Sofia, pill `at=1797406735633`):** период **33.7532%** (3 004 032 722 / 8.9B), седмица **18.6677%** (382 126 974 / 2.047B), днес (16.12) **38.9147%** от 267M = 103 902 231; 5-чов прозорец — невидим. Дневна цел ~316 млн.; следващ контрол при ~140–145 млн.
- **Блокажи:** T-050 код P1–P8, T-008 и нов арт чакат „да“ от Ивайло; „странични 17“ (Акт II) и „странични 14“ (Акт III) чакат списък; „Акт IV карта с бележки от кръга“ — без спецификация.
- **Точна точка за продължаване:** main @ комит T-042 парче 2; 08:00–12:00 пиков прозорец — до 12:00 само лека работа; след 12:00: build + Playwright smoke на Акт IV (m39 избор Malrik, m45/m46 финален recap, 0 page/console грешки) → T-042 парчета 3+ (класови магии, трудности 99 Hell, spell rank 5 + tier gates, икони/VFX/tint, gated текстове, props-story страници, бройки/статус) → T-012 → T-036 → T-037 → T-038 → T-039 → дългата опашка.
