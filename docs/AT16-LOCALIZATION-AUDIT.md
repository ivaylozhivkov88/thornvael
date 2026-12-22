# AT16 — Localization BG/EN Audit

Дата: 2026-12-22 (Europe/Sofia)  
Агент: Antigravity  
Режим: Read-only върху кода на играта (`src/`, `public/`, map data, hero model, UI styles, paperdoll не са пипани).

## 1. Vitest localization / text test suite

Търсене в `tests/` по шаблон `*i18n*`, `*loc*`, `*lang*`, `*text*`, `*bg*` намери 6 файла (изключени 2 несвързани с локализация: `act2-unlock.test.ts`, `render-webgl-context.test.ts`).

Изпълнена команда:
```bash
npx vitest run tests/lore-text.test.ts tests/t042-gated-texts.test.ts tests/t042-wiki-language.test.ts tests/text-integration.test.ts
```

Резултат (`vitest v5.0.5`):
- **Test Files:** 4 passed (4)
- **Tests:** 15 passed (15), 0 failed, 0 skipped
- **Duration:** 928ms (transform 36%, setup 34%, tests 23%, import 5%, worker 2%)

По файлове:
| Файл | Тестове | Време |
|---|---:|---:|
| `tests/t042-gated-texts.test.ts` | 2 passed | 11ms |
| `tests/lore-text.test.ts` | 5 passed | 13ms |
| `tests/text-integration.test.ts` | 5 passed | 192ms |
| `tests/t042-wiki-language.test.ts` | 3 passed | 292ms |

## 2. Проверка за буквален превод `"семе"` / `"семена"` (Seed) в `public/data/`

Търсене в `public/data/` (рекурсивно, case-insensitive) за шаблон `семе|семена`:
- **Находки:** `0` файла, `0` реда.

## 3. Заключение

- Всички 4/4 локализационни/текстови vitest файла минават (15/15 passed, 0 failed, 0 skipped, 928ms).
- В `public/data/` няма буквален превод `"семе"` / `"семена"` за `Seed` (0 находки).
