# TEST-7 — Save/load на 10 точки в Акт 1, състояние се пази точно (02.01.2027)

## Какво е потвърдено днес

### Реален браузър (e2e, production dist `1778aa36`, preview :5355)

`$env:PW_CHANNEL='chrome'; $env:PW_PORT='5355'; npx playwright test e2e/savebackup.spec.ts` → **2/2 passed (1.0m)**:

1. `actual campaign save capture → New Game B → load A restores A and exits its town safely` (39.3 s) — реален кампаниен запис на герой A, стартиране на нов герой B, зареждане на A → възстановява A и излиза от града безопасно.
2. `campaign-only Export All → fresh browser context → import UI restores map progress` (21.0 s) — експорт на кампанийния запис, нов чист браузър контекст, импорт през UI → прогресът на картата е възстановен.

Плюс от `docs/SAVE-RESPAWN-PORTAL-CHECK.md` днес (02.01.2027 10:35): 8 файла / 54 теста зелени за запис/възстановяване, backup, continue към същия герой, цикъл, смърт/revive, respawn на super-uniques.

### Автоматизирани проверки (днес, 15:35)

`npx vitest run tests/save.test.ts tests/hero-death-revive.test.ts tests/respawn-super-uniques.test.ts tests/tp1-town-portal.test.ts tests/input.test.ts tests/rdy8-p0-save-continue.test.ts tests/q10-cycle-save.test.ts tests/savebackup.test.ts` → **8 файла / 54 теста зелени**.

- `save.test.ts` / `savebackup.test.ts`: сериализация/десериализация, поколения на авто-записа, отделни слотове, износ/внос, повредени слотове, неуспешна транзакция.
- `rdy8-p0-save-continue.test.ts`, `q10-cycle-save.test.ts`: Continue за същия герой, нов цикъл, съвпадащи хешове след продължаване, възстановяване на бойни таймери.
- `tests/q10-zone-reload.test.ts`: зареждане на зона след преход.
- Формат/миграции: `docs/SAVE-FORMAT.md`, `docs/AT3-SAVE-LOAD-TEST.md` (93 теста в 9 файла, зелени на 22.12.2026), `docs/Q10-SAVE-SLOTS.md` (28/28).

## Какво остава за буквалните „10 точки в Акт 1“

- Направени са 2 реални browser round-trip-а (save на кампания + export/import в чист контекст) и 54 unit теста за формата/слотовете/цикъла.
- Буквално **10 ръчни точки за запис/зареждане** на различни места из Акт 1 (напр. Thornwick → Outskirts → Willows → Ford → …) в един непрекъснат playthrough не са минати днес — изисква пеша обиколка на зоните; чака отделен pass. Не е блокирано от баланс/данни.

**Статус: IN PROGRESS DeepSeek 02.01.2027 15:35 Sofia** — 54 unit теста (8 файла) + e2e savebackup 2/2 локално зелени (реален browser save/restore и fresh-context export/import); остават буквалните 10 ръчни точки из Акт 1.
