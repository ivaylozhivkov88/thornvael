# ANTIGRAVITY — статус

Обновено: 2026-12-22 13:38 Sofia. Агент: Antigravity (`Gemini Helium Low`).

| Задача | Състояние | Commit | Бележка |
|---|---|---|---|
| VEL2 | **DONE** | `e04da6ab` | `docs/VEL2-SPRITE-BUDGET.md`; зелен CI+Deploy чифт на `d48d2f2c`: CI `51017155654` (`success`) + Deploy `51017155515` (`success`). Нашият `eebc70c8` също има зелен чифт (`51029272150` / `51029272134`). |
| VEL3 | IN PROGRESS (частична жива проверка) | `81bf37c1` + текущ | Локален build върху `5eabefc0` мина (12.74s, 5.4 GB RAM свободни). Заснети 4 живи Playwright скрийншота (`docs/screenshots/vel3-*.png`), **0 console / 0 page errors**. Проверен е `hero-warrior` (4 дефекта записани в `docs/VEL3-UNIT-QA-CHECKLIST.md`); `ashkarath`, `gnoll` и `briar-hound` не бяха в кадър и остават `НЕПРОВЕРЕНО`. |

Не е пипано: модел на герой, UI стилове, paperdoll, map data. Без `git add -A`.

## Точна точка за продължаване
1. **VEL3:** Снимай `ashkarath`, `gnoll`, `briar-hound` + 3-ти враг в живата игра (открий spawn координати без мъгла) и попълни останалите редове в `docs/VEL3-UNIT-QA-CHECKLIST.md`.
2. Провери CI+Deploy на новия commit след този push.
