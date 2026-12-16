# DEEPSEEK-STATUS

Обновява се след всяка завършена задача и на всеки 2 часа. Времената са Europe/Sofia.

## 2026-12-16 06:51 Sofia

- **Текуща задача:** T-034 (партида 5, Акт III) — парчета 1–8 **ГОТОВИ**; T-035 (партида 6, Акт IV + лабиринт) — **парчета 1–2 ГОТОВИ**; следва T-035 парче 3, после T-042 → T-012 → T-036 → T-037 → T-038 → T-039 → дългата опашка.
- **Свършено от последния отчет (06:46):**
  - **T-035 парче 1** (комит `185b268`): 11 `ledger_line` за m36–m46, `tests/act4-ledger.test.ts`, manifest/wiki обновени.
  - **Compaction (по изрично искане):** `C:\Users\SD\.config\opencode\opencode.json` — само `compaction.buffer`: стара `"15%"` → нова **`"50%"`**; `auto: true`, `keep.tokens: 15000` непокътнати; потвърдено `{"auto":true,"buffer":"50%","keep":{"tokens":15000}}`.
  - **T-035 парче 2** (`docs/T-035-BATCH-6-ACT4.md`, `tests/act4-real-choices.test.ts`): 5 реални mid-fight избора в Акт IV с 10 нови флага, deed редове, ефекти и епилози:
    - m39 Malrik: A взет жив (`m39-took-malrik-alive` → m40 East Crag група 1006 на 90% живот) / B убит и ограбен (`m39-ran-down-malrik`, +160 злато);
    - m40 два крага: A West Crag grain (`m40-west-crag-stores`, +140 злато) / B East Crag conscripts (`m40-east-crag-conscripts` → m41 +10% макс. живот и пълни редици);
    - m43 три пътя: A staging reserve (`m43-struck-staging-reserve`, +160 злато) / B crossroads (`m43-held-crossroads` → m44 +10% макс. живот и пълни редици);
    - m45 Crown of Order: A счупени котви (`m45-shattered-anchors`, `healed`) / B ограбена петрифицирана хазна (`m45-stripped-vault`, +200 злато);
    - m46 Ember Reckoning: A свалени кондуити (`m46-doused-conduits`, `healed`) / B заграбена Разтопена хазна (`m46-seized-ember-hoard`, +200 злато).
- **Commit-и:** следващият: T-035 парче 2; предишни: `185b268` (T-035 парче 1), `977e223` (wiki staleness fix), `a3df8c5` (T-034 парче 8).
- **Проверка (T-035 парче 2):** target `npx vitest run tests/act4-real-choices.test.ts tests/act4-ledger.test.ts tests/act3-real-choices.test.ts` 9 passed; пълен `npx vitest run` 264 файла, **2171 passed / 1 skipped**, 0 failed; `npm run typecheck` 0; `biome lint` 0 грешки; `npm run validate` OK (103 quests, 337 dialogues); `manifest` 4085 файла; `wiki:data` без промяна.
- **CI/Deploy:** `977e223` CI `49720540771` in_progress / Deploy `49720540788` in_progress при пускането; `185b268` push-нат (CI/Deploy в ход). Няма потвърдено червен нов комит.
- **MUSE-CORRECTIONS:** последна секция 06:41 (дневен режим 320 млн.); нова няма.
- **Токени (06:51 Sofia, pill `at=1797396666687`):** период **33.4452%** (2 976 626 803 / 8.9B), седмица **17.3288%** (354 721 055 / 2.047B), днес (16.12) **28.6503%** от 267M = 76 496 312; 5-чов прозорец — невидим. Дневна цел 16.12 ~316 млн. (3.55%); следващ контрол при ~105–110 млн.
- **Блокажи:** T-050 код P1–P8, T-008 и нов арт чакат „да“ от Ивайло; „странични 17“ в Акт II и „странични 14“ в Акт III чакат списък.
- **Точна точка за продължаване:** main @ комит T-035 парче 2; следва T-035 парче 3 (6-те `cs-act4-*` сцени без mission/timing → вързване към m36/m37/m39/m41/m44/m45 + `tests/act4-cutscenes.test.ts`) → парче 4 (журнали/шаблонни в `src/data/act4/`) → финални парчета (финал изрежда избори, карта с бележки, wiki/manifest, build + Playwright smoke на Акт IV) → T-042 → T-012 → T-036 → T-037 → T-038 → T-039 → дългата опашка. Тежък прозорец до 08:00; 08:00–12:00 пик без тежка работа.
