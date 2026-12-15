# DEEPSEEK-STATUS

Обновява се след всяка завършена задача и на всеки 2 часа. Времената са Europe/Sofia.

## 2026-12-15 20:13 Sofia

- **Текуща задача:** T-032 (партида 4, Акт II) — парче 1 и парче 2 **ГОТОВИ**; следва парче 3 (14 дубликата / mq2 сцени в мисиите / журнал счетоводна книга първо лице).
- **Свършено от последния отчет (20:08):**
  - **T-032 парче 2** (`docs/T-032-BATCH-4-ACT2.md`):
    - m18 Granary Raid: одобреният избор „зърно/огън“ е реален (`when: 'mid'`, флагове `m18-burned-grain` / `m18-saved-grain`, deed редове, epilogue_a/b): A — запалваш хамбарите и вземаш +150 злато от ковчежетата на рейдерите; B — товариш зърното за бежанските лагери и в началото на m20 (Deep Quarry) двама благодарни земеделци се присъединяват като резервни копиеносци. Обновени `ledger_line`, интро/milestones/epilogue, radio `half_cleared`, mission-texts briefing/debrief_win и campaign sync.
    - m19 Hexer's Hollow: Matriarch Voss вече говори в полевата intro сцена („Come closer—the ring is already drinking your names.“), добавен `ledger_line`; поправени два рода (Bram „End her.“, Zahra „She wore a ring stamped with Gorrathul's iron crown.“).
    - `src/main.ts`: toast за m18 избора и за началото на m20.
    - Тест: нов T-032 piece 2 блок в `tests/mission-choice.test.ts`.
- **Commit-и:** този отчет + T-032 парче 2 (виж `git log -1`); предишни: `b92afad` (T-032 парче 1), `fc9aecf` (T-041), `bbaa111` (MUSE-CORRECTIONS), `393cab8` (T-033), `e3e859f` (T-029).
- **Проверка (парче 2):** `npm run typecheck` 0; `npx vitest run` пълен — зелен (виж числото в CI/доклада); `biome lint` 0 грешки; `npm run wiki:data` и `npm run manifest` обновени.
- **CI/Deploy:** `fc9aecf` — CI `49607394047` (attempt 2) **success**, Deploy `49607394122` **success**. `b92afad`: CI `49611209108` и Deploy `49611209369` in_progress при пускането на този отчет.
- **MUSE-CORRECTIONS:** 19:32 (стари лимити; compaction check изпълнен: `compaction.buffer` "15%" → "15%", без промяна).
- **Токени (20:13 Sofia, pill `at=1797358383338`):** период **32.1325%** (2 859 789 322 / 8.9B), седмица **11.6211%** (237 883 574 / 2.047B), днес **52.7552%** от 267M = 140 856 486 (цел ~320M/ден; остават ~179M); 5-чов прозорец — невидим. Днес +4.7M за парче 2 (≈ +0.05 п.п. от периода).
- **Блокажи:** T-050 код P1–P8, T-008 и нов арт чакат „да“ от Ивайло.
- **Следваща стъпка:** T-032 парче 3 (14 дубликата / mq2 сцени в мисиите / журнал счетоводна книга първо лице / странични 17 / Probate-Sluice сцени / финал истина-лъжа / Vorn m22), после T-013, T-034, T-035, T-042, T-012, T-036–T-039 и `docs/DEEPSEEK-LONG-QUEUE.md`.
