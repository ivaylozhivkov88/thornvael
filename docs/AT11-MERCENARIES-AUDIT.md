# AT11 — Одит на наемниците (данни, слотове и AI тестове)

Дата: 2026-12-22 Sofia
Агент: Antigravity
Обхват: read-only върху игралния код; не са пипани `src/`, `public/`, hero model, UI стилове, paperdoll, map data, `Q10`/`RDY8`/`TP1`.

## 1. Изпълнени Vitest тестове

Команда: `npx vitest run tests/merc-follow.test.ts tests/party-squad.test.ts tests/squad-bar.test.ts tests/t036-warlord-mercs.test.ts`

- **Test Files:** 4 passed (4)
- **Tests:** 17 passed (17), 0 failed, 0 skipped
- **Duration:** 3.25s (tests 36%, transform 32%, setup 18%, import 14%, worker 1%)

| Файл | Резултат | Брой тестове | Време |
|---|---:|---:|---:|
| `tests/t036-warlord-mercs.test.ts` | PASS | 2 | 8ms |
| `tests/merc-follow.test.ts` | PASS | 3 | 58ms |
| `tests/squad-bar.test.ts` | PASS | 8 | 234ms |
| `tests/party-squad.test.ts` | PASS | 4 | 1440ms |

## 2. Бележки

- В `tests/party-squad.test.ts` тестът `does not hire a second mercenary while a carried mercenary holds the slot` мина за 1215ms (лимитът от един наемник в таверната е покрит и зелен).
- Няма паднали или пропуснати тестове.

## 3. Handoff Card

- **built:** пълен Vitest пробег на 4-те mercenary/squad тестови файла (17/17 passed, 0 failed, 0 skipped, 3.25s).
- **missing:** няма.
- **broken:** няма.
- **not assessed:** живо визуално поведение в браузър / мобилен вход (извън обхвата на този unit-test одит).
- **Not yet played by a person.**
