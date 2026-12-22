# AT12 — Factions Data, Reputation & Tests Audit

Дата: 2026-12-22  
Агент: Antigravity (`Gemini Helium Low`)  
Worktree: `d:\ROM 2 clone\_wt-vel2`  
Обхват: Read-only одит на faction/reputation Vitest тестовете (`*faction*`, `*reputation*`, `*rep*`). Без промени по `src/`, `public/`, hero model, UI стилове, paperdoll, map data или DeepSeek `Q10`/`RDY8`/`TP1`.

## Открити тестови файлове

Търсенето в `tests/` по `faction|reputation|rep` върна **2 файла**:
1. `tests/h3-save-reputation.test.ts` — реален reputation тест (2 теста).
2. `tests/playtest-report.test.ts` — съвпадение по подниз `rep` в `report` (5 теста).

Няма отделни `*faction*.test.ts` файлове в `tests/`.

## Резултат от `npx vitest run`

Команда:
```bash
npx vitest run tests/h3-save-reputation.test.ts tests/playtest-report.test.ts
```

Изход (Vitest v5.0.5):
| Тестов файл | Тестове | Passed | Failed | Skipped | Време |
|---|---:|---:|---:|---:|---:|
| `tests/h3-save-reputation.test.ts` | 2 | 2 | 0 | 0 | 8ms |
| `tests/playtest-report.test.ts` | 5 | 5 | 0 | 0 | 357ms |
| **Общо** | **7** | **7** | **0** | **0** | **896ms** |

- Test Files: **2 passed (2)**
- Tests: **7 passed (7)**
- Failed: **0**
- Skipped: **0**
- Duration: **896ms** (transform 36%, tests 33%, setup 25%, import 5%, worker 1%)

## Бележки
- Всички съвпадащи тестове са зелени.
- `tests/playtest-report.test.ts` е хванат от `*rep*` шаблона; единственият директен reputation тест е `tests/h3-save-reputation.test.ts`.
