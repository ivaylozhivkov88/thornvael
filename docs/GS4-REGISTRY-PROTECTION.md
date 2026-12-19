# GS4 — Защита на регистъра (handoff / предавателна карта)

- Задача / claim: `GS4` в `docs/AGENT-QUEUE.md`, DeepSeek, 2026-12-19 11:30 Sofia
- Източник: `docs/MUSE-CORRECTIONS.md` 2026-12-18 20:26 + 20:24
- Правило/документация: `docs/QUEUE-REGISTRY.md`
- Скрипт: `tools/check-queue-registry.mjs` (`npm run check:queue`)
- Guard: REPO-09 в `tools/check-repo.mjs` (изисква документа с маркерите и скрипта)
- Тест: `tests/gs4-queue-registry.test.ts` (7 теста)

## Какво е внедрено

1. **Проверка срещу предишна ревизия** — `tools/check-queue-registry.mjs` чете
   секциите „Активни задачи“ и „Готови“ в `docs/AGENT-QUEUE.md` и ги сравнява с
   `git show HEAD~1:docs/AGENT-QUEUE.md` (или `--base <rev>` / `--base-file <path>`).
   Дава предупреждения (report-only, exit 0):
   - `BROKEN-ROW` — ред без 5 клетки / без затварящ `|` / празен ID или статус
     (точно историческият Q52 ред: 2 клетки, без затварящ pipe); старите редове
     в „Готови“ с допълнителна бележна колона се отчитат отделно, не са грешка;
   - `DELETED` — задача изчезна от двете таблици;
   - `RENUMBERED` — същият текст на задачата вече е с друг ID;
   - `REUSED-ID` — същият ID вече носи различен текст на задачата;
   - `DONE-MISSING-EVIDENCE` — нов/променен DONE ред (в активната таблица или
     преместен в „Готови“) няма commit hash (7–40 hex) или няма `CI … success` +
     `Deploy … success` на един HEAD.
   Legacy DONE редовете без CI/Deploy (преди правилото) се броят, но не се
   предупреждават. `--strict` връща exit 1 при предупреждения за локална проверка.

2. **Guard в CI** — REPO-09 в `tools/check-repo.mjs`: `docs/QUEUE-REGISTRY.md`
   съществува и съдържа `DONE-MISSING-EVIDENCE`, `BROKEN-ROW`, `RENUMBERED`,
   `check-queue-registry.mjs`; самият скрипт съществува и (по REPO-06) се парсва.
   Проверката на живия регистър остава report-only, за да не блокира push-ове на
   други агенти при стари редове.

3. **Документация** — `docs/QUEUE-REGISTRY.md` (кодове, DONE правило, употреба,
   защо не блокира по подразбиране) + `npm run check:queue` в `package.json`.

## Доказателство

- `node tools/check-queue-registry.mjs` на живата опашка (код commit `3113372b`,
  база `HEAD~1`): `Rows: 90 (active+done); broken rows: 1`, предупреждение
  `BROKEN-ROW Q52` (реалният счупен ред), 0 предупреждения за нови DONE редове.
  На по-късния `origin/main` `b712d054` скриптът хваща и новодобавените
  `RDY1`–`RDY8` редове, на които липсва 5-тата колона „Източник / бележки“
  (4 клетки вместо 5) — истински счупени редове, не се пипат от GS4.
  `--strict` връща 1 заради тези legacy/чужди редове.
- Негативни проверки: `tests/gs4-queue-registry.test.ts` (7/7 pass) — изтрит ред →
  `DELETED`, преномериран → `RENUMBERED`, преизползван ID → `REUSED-ID`, Q52-стил
  ред → `BROKEN-ROW` (report exit 0, `--strict` exit 1), нов DONE без commit/CI →
  `DONE-MISSING-EVIDENCE`, неизменен legacy DONE не предупреждава, живата опашка
  минава report-only.
- `node tools/check-repo.mjs` → `Repo check passed`; `node tools/check-task-artifacts.mjs`
  вече не брои GS4 като DONE преди да е готов.
- Визуално доказателство: неприложимо (процесен/регистър guard, не игрална
  промяна) — честно отбелязано.

## Предавателна карта — GS4

| Критерий | Статус | Доказателство / бележка |
|---|---|---|
| Предупреждение при изтриване/преномериране на ред | built | `tools/check-queue-registry.mjs` (`DELETED`, `RENUMBERED`, `REUSED-ID`) + тестове в `tests/gs4-queue-registry.test.ts` |
| Предупреждение при счупен ред (като Q52) | built | `BROKEN-ROW Q52` на живата опашка; тест за Q52-стил ред (exit 0 report, exit 1 `--strict`) |
| DONE само със commit + зелен CI+Deploy на един HEAD | built | `DONE-MISSING-EVIDENCE` за нов/променен DONE ред без двете доказателства; legacy редовете са отчетени, не блокирани |
| Guard в CI срещу изтриване на правилото | built | REPO-09 в `tools/check-repo.mjs`; `check:repo` минава |
| Проверено на реален регистър | built | `node tools/check-queue-registry.mjs` на `docs/AGENT-QUEUE.md`: хваща реалния Q52 ред (и новите RDY1–RDY8 без 5-та колона), 0 фалшиви за нови DONE редове |
| Автоматично блокиране на push при предупреждение | missing | report-only по подразбиране, за да не спира други агенти; `--strict` е налична локално/за бъдещ CI job |
| Визуално доказателство | not assessed | неприложимо — процесен/регистър guard, няма игрална/UI промяна |

Not yet played by a person: не — промяната е процесен guard, не игрална промяна; никой човек не е играл нов build (няма нов build за игра).

## Честни остатъци

- Скриптът е report-only в CI (нарочно, за да не блокира паралелни агенти при
  стари redове); задължителен gate би искал `--strict` job, след като старите
  редове (Q52 + legacy DONE без CI) бъдат почистени.
- Сравнението е с `HEAD~1` по подразбиране; при squash/merge или rebase между
  два run-а базата трябва да се подаде изрично (`--base origin/main`).
- Разпознаването на DONE доказателството е текстово (`commit hash` + `CI` +
  `Deploy` + успех) в самия ред, не се сверява с GitHub API за run id-тата.
- Старият Q52 ред и новите RDY1–RDY8 редове без 5-та колона не са поправени тук
  (извън обхвата на GS4) — само се хващат и се отчитат.

## Една конкретна следваща корекция

Да се добави `--strict` CI job или стъпка `npm run check:queue -- --strict` след
почистване на Q52 реда и legacy DONE редовете без CI/Deploy бележка, за да стане
регистърът блокиращ, а не само предупреждаващ.
