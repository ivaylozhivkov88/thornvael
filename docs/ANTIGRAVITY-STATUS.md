# ANTIGRAVITY — статус

Обновено: 2026-12-22 11:48 Sofia. Агент: Antigravity (`Gemini Helium Low`).

| Задача | Състояние | Commit | Бележка |
|---|---|---|---|
| VEL2 | **DONE** | `e04da6ab` | `docs/VEL2-SPRITE-BUDGET.md`; зелен CI+Deploy чифт на `d48d2f2c`: CI `51017155654` (`success`) + Deploy `51017155515` (`success`). Draw calls и overdraw остават честно отбелязани като неизмерени (§5). |
| VEL3 | IN PROGRESS (claim 09:15) | `81bf37c1` | `docs/VEL3-UNIT-QA-CHECKLIST.md` е написан. Живата QA проверка и скрийншотите още не са направени (локално `npm run build` в `_wt-vel2` падна 2× с `memory allocation failed` при ~1 GB свободна виртуална памет). |

Не е пипано: модел на герой, UI стилове, paperdoll, map data. Без `git add -A`.

## Точна точка за продължаване
1. **VEL3:** Направи жива QA проверка и скрийншоти по `docs/VEL3-UNIT-QA-CHECKLIST.md` върху зелен build (`hero-warrior`, `ashkarath`, `gnoll`, `briar-hound` + 3-ти враг), след като се освободи памет за `vite build` (или използвай зелен deployed build / CI артефакт).
2. Не claim-вай трета задача преди да затвориш `VEL3`.
3. Бележка от Muse (`26fc203b`): Deploy артефактът на `d48d2f2c` е 1.28 GB (>1 GB лимит) — DeepSeek ще маха декодираните b64 копия при резени C–F.
