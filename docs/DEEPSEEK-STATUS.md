# DEEPSEEK-STATUS

Обновява се след всяка завършена задача и на всеки 2 часа. Времената са Europe/Sofia.

## 2026-12-16 11:05 Sofia

- **Текуща задача:** T-034 — парчета 1–8 готови; T-035 — парчета 1–5 готови (smoke скриптът е готов в temp, чака 12:00); T-042 — парчета 1–8 готови; **T-036 (Skills система) — парчета 1–3 ГОТОВИ**; следва T-036 парче 4 (healing общо слабо / аури в дървото / Warlord наемници / пасивни) → T-036 парчета 5+ → T-037 → T-038 → T-039 → дългата опашка; след 12:00 — build + Playwright smoke на Акт IV.
- **Свършено от последния отчет (10:56):**
  - **T-036 парче 2** (`0e8a73fb`): `SKILL_TIER_LEVEL_GATE = [1, 6, 12, 18, 24]` в `src/skills/engine.ts`, `canAllocateSkill` връща `Requires hero level N.`; `tests/loot-skills.test.ts` на level 12 (availablePoints 11, respec 1200); `tests/t036-skill-level-gate.test.ts`. Пълен `vitest` 288 файла, 2215 passed / 1 skipped; CI `44af5f4b` success.
  - **T-036 парче 3** (`docs/T-036-SKILLS.md`, `tests/spell-rank.test.ts`): `MAX_SPELL_RANK = 5` (беше 10); `SPELL_RANK_LEVEL_GATE = [1, 6, 12, 18, 24]` и `spellRankLevelNeed(h, sid)` в `src/sim/hero.ts`; `op: 'rank'` проверява нивото преди да похарчи точка; `src/spellbookui.ts` — бутонът disabled под гейта с `needs hero level N`; `src/main.ts` — `playtestRankSpell` връща `reason:"level"`, диагностичният `canRank` включва нивото. Тест за max 5 (5 похарчени точки) + гейтове 1/6/12/18/24. Пълен `vitest` **288 файла, 2216 passed / 1 skipped**, 0 failed; typecheck 0; biome 0 грешки.
- **Commit-и:** следващият: T-036 парче 3 (+ `src/sim/hero.ts`, `src/spellbookui.ts`, `src/main.ts`, `tests/spell-rank.test.ts`, `docs/T-036-SKILLS.md`, TASKS, STATUS); предишни: `0e8a73fb` (T-036 парче 2), `44af5f4b` (парче 1), `80b90bee`, `21f1635c` (T-042 парче 8).
- **Проверка (T-036 парче 3):** `npx vitest run tests/spell-rank.test.ts` 4 passed; пълен `npx vitest run` 288 файла, **2216 passed / 1 skipped**, 0 failed; `npm run typecheck` 0; `biome lint` 0 грешки.
- **CI/Deploy:** `44af5f4b` CI `49757498935` success / Deploy `49757498871` cancelled; `0e8a73fb` CI `49758627460` in_progress / Deploy `49758627582` in_progress при пускането (изместени от новия push); новият комит — CI/Deploy в ход.
- **MUSE-CORRECTIONS:** последни секции 07:34 и 08:14; нова няма. Compaction `"50%"` не се пипа.
- **Токени (11:03 Sofia, pill `at=1797411797331`):** период **34.5335%** (3 073 485 768 / 8.9B), седмица **22.0606%** (451 580 020 / 2.047B), днес (16.12) **64.9271%** от 267M = 173 355 277; 5-чов прозорец — невидим. Дневна цел ~316 млн.; следващ контрол при ~195–200 млн. (седмично наближава 23% тавана — без тежки агенти; ние не пускаме агенти).
- **Блокажи:** T-050 код P1–P8, T-008 и нов арт чакат „да“ от Ивайло; „странични 17“ (Акт II) и „странични 14“ (Акт III) чакат списък; „Акт IV карта с бележки от кръга“ — без спецификация; T-042 остатък (99 Hell) чака T-037; T-012 е на Muse; липсващи Necromancer уникати (T-038) — за уточнение.
- **Точна точка за продължаване:** main @ комит T-036 парче 3; 08:00–12:00 пиков прозорец — до 12:00 само лека работа (следва T-036 парче 4: healing общо слабо, аури в дървото, Warlord наемници, пасивни скилове — преглед на числата преди промяна); след 12:00: `SITE_BASE='/' npm run build` + `vite preview` + `node t035-smoke.mjs` за Акт IV (m39/Malrik, m45 recap, 0 грешки) → отчет → T-036 парчета 4+ → T-037 → T-038 → T-039 → дългата опашка.
