# T-027 — Партида 1: m01, Thornwick, m02

Дата: 15.12.2026 · Реализира избора на Ивайло от `QUESTS.md` (партида 1) и `DECISIONS.md`.
Без нови системи: изборът на мисията е `optional_choice` в `missions.json`, записва флаг в `campaign-flags.ts`, дава еднократен ефект и сменя debrief-а + градските диалози.

## Какво влезе

| Парче | Къде |
|---|---|
| m01 избор: извади watchman (A) или strongbox (B) | `missions.json` `m01-blood-at-the-ford.optional_choice` (`when: start`), ефекти в `src/mission-choice.ts` |
| m01 последици | A: −40 злато (не под 0), ветеран копиеносец от резерва; B: +120 злато. Флагове `m01-rescued-watchman` / `m01-took-strongbox` |
| m01 debrief | `ledger_line` → първи ред на победата като `THE LEDGER`; branch epilogue редове A/B |
| m01 briefing | `mission-texts.json` + `campaign.json` — само реални цели; strongbox е избор, не обещана цел; forged Border Mint orders канон |
| Thornwick arrival | `campaign.json` `town-thornwick.arrival_scene` (Fenwick, Garrick, hero), играе се веднъж след m01 (`town-thornwick-arrival`) |
| Garrick/Fenwick | entry избори в първо лице + flag-gated възли за m01 изхода; Garrick дава m02 (`dlg-garrick-ford-orders`) |
| m02 избор: antitoxin (A) или форсмарш (B) | `m02-whispers-in-the-fen.optional_choice` (`when: mid`, при `half_cleared`); флагове `m02-treated-bren` / `m02-forced-march`; branch epilogue |
| Marta | entry избори в първо лице + flag-gated възли за m02 изхода |
| Радио | m01 half_cleared с Garrick, m02 half_cleared с Bren (говори по време на ескорта) |

## Проверка

- `npx tsc --noEmit` — 0 грешки.
- `npx vitest run` — 262 files, 2113 passed + 1 skipped; нов `tests/mission-choice.test.ts` (6 теста) + `town-dialogue-nodes.test.ts` (330 възела).
- `SITE_BASE=/ npm run build` — успешен.
- Playwright smoke на новия build (`D:/downloads/t027-smoke`): модалът на m01 избора се показва на desktop и mobile, A записва `m01-rescued-watchman`, маха 40 злато (300 → 260) и отваря 1 ветеран копиеносец от резерва (10 → 9 скрити), без page/console грешки.

## Рискове / непроверено

- Пълният win flow на m01 (THE LEDGER ред + branch epilogue в victory екрана) е проверен на ниво данни/`resultText`; не е изигран до победа в smoke.
- m02 mid-изборът е закачен на `radioHalf` (същата точка, в която пада half_cleared радиото); не е изигран до там в smoke.
- `Rare Antitoxin` не съществува като предмет в `items.json` — m02 A не маха предмет; последствието е само флаг + епилог/диалог.
