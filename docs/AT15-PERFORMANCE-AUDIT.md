# AT15 — Performance, Memory & Budget Audit

Дата: 2026-12-22  
Worktree: `d:\ROM 2 clone\_wt-vel2`  
Обхват: read-only одит на game code (`src/`, `public/`, map data, hero model, UI styles, paperdoll не са пипани).

## 1. Vitest Performance / Budget тестове

Търсене в `tests/` по `*perf*`, `*bench*`, `*fps*`, `*mem*`, `*vram*`, `*budget*` намери 2 файла:
- `tests/perf-300.test.ts`
- `tests/q19-perf.test.ts`

Команда:
```powershell
npx vitest run tests/perf-300.test.ts tests/q19-perf.test.ts
```

Резултат:
- **Test Files:** `2 passed (2)`
- **Tests:** `10 passed (10)` (`0 failed`, `0 skipped`)
- **Duration:** `2.54s` (`tests 48%, transform 24%, import 17%, setup 10%, worker 1%`)
  - `tests/perf-300.test.ts`: `6 tests`, `432ms`
  - `tests/q19-perf.test.ts`: `4 tests`, `1081ms` (най-бавен тест: `largest maps (1136x860) load fast enough` — `511ms`)

### Измерени стойности от `q19-perf.test.ts`
| Сцена | `loadMs` | `stepMs` | `count` (единици) |
|---|---:|---:|---:|
| `largest m36-256` (1136×860) | 246.6 | 0.050 | 218 |
| `battle skirmish-citadel-crown` | 8.6 | 0.365 | 186 |
| `ford` (campaign mission) | 167.3 | 0.128 | 116 |
| `market` (busiest town) | 5.1 | 0.011 | 34 |

## 2. Top 10 `dist/assets` chunks

Команда:
```powershell
Get-ChildItem dist/assets -File | Sort-Object Length -Descending | Select-Object -First 10 Name,Length
```

| # | Файл | Размер (bytes) | Прибл. KiB |
|---:|---|---:|---:|
| 1 | `heroui-guaVmb6z.js` | 931,233 | 909.4 KiB |
| 2 | `_wt-vel2-CmSQtlfJ.js` | 792,777 | 774.2 KiB |
| 3 | `index-DNzmYqEF.json` | 741,524 | 724.1 KiB |
| 4 | `missions-skirmish-Cysu0rR_.js` | 525,884 | 513.6 KiB |
| 5 | `lore-DgZ_de9Y.js` | 454,613 | 444.0 KiB |
| 6 | `items-BbDn4xpb.js` | 448,183 | 437.7 KiB |
| 7 | `world-act3-DQ939Nrc.js` | 378,305 | 369.4 KiB |
| 8 | `missions-act1-C94APImq.js` | 374,135 | 365.4 KiB |
| 9 | `world-act4-e0M51m3U.js` | 360,892 | 352.4 KiB |
| 10 | `world-act2-CTyNo82a.js` | 322,454 | 314.9 KiB |

## 3. Заключение

- Всички намерени performance/budget тестове (`perf-300`, `q19-perf`) са зелени: **10/10 passed** за **2.54s**.
- Времето за един сим-тик (`stepMs`) в най-натоварената битка (`skirmish-citadel-crown`, 186 единици) е `0.365 ms`, далеч под 1 ms бюджета.
- Най-големият `dist/assets` chunk е `heroui-guaVmb6z.js` (`931,233` bytes / `909.4 KiB`), следван от `_wt-vel2-CmSQtlfJ.js` (`792,777` bytes / `774.2 KiB`) и `index-DNzmYqEF.json` (`741,524` bytes / `724.1 KiB`).
