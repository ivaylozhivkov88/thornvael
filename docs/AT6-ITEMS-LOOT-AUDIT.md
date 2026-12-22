# AT6 — Items / Affixes / Loot Audit

Дата: 2026-12-22  
Агент: Antigravity  
Worktree: `d:\ROM 2 clone\_wt-vel2` (read-only върху кода на играта)

## 1. Vitest тестове (`*item*`, `*loot*`, `*affix*`, `*unique*`, `*drop*`, `*set*`)

Команда: `npx vitest run <26 files>` (Vitest v5.0.5)

- **Test Files:** `26 passed (26)`
- **Tests:** `166 passed (166)`
- **Failed:** `0`
- **Skipped:** `0`
- **Duration:** `11.73s` (`tests 36%, transform 31%, import 17%, setup 15%, worker 1%`)

Покрити файлове (26):
`act2-super-uniques.test.ts` (4), `affix-instance.test.ts` (8), `affixes.test.ts` (4), `drop-calculator.test.ts` (5), `drop-log.test.ts` (7), `e8-elite-affixes.test.ts` (7), `generated-item-icons.test.ts` (4), `h1-collect-item.test.ts` (1), `item-card-rb02.test.ts` (9), `item-serial.test.ts` (2), `long-queue-loot-fuzz.test.ts` (5), `loot-audit.test.ts` (10), `loot-drops.test.ts` (4), `loot-sim.test.ts` (1), `loot-skills.test.ts` (9), `loot.test.ts` (22), `q15-item-pass.test.ts` (7), `q150-item-icons-shop-doll.test.ts` (15), `q21-rare-affixes.test.ts` (3), `q57-loot-codex.test.ts` (3), `q98-item-icons-wiring.test.ts` (5), `quest-item-reward.test.ts` (6), `respawn-super-uniques.test.ts` (4), `sets.test.ts` (11), `t038-items.test.ts` (7), `uniques-act.test.ts` (3).

Изключени от пускането (не са test suites): `tests/setup.ts`, `tests/q98-item-icons-wiring.fixture.json`.

## 2. Проверка за консистентност на JSON данните

| Файл | Записи | Дублирани ID | Липсващи имена |
|---|---:|---:|---:|
| `public/data/items.json` | 176 | 0 | 0 |
| `public/data/content/uniques.json` | 38 | 0 | 0 |
| `public/data/content/uniques-2.json` | 45 | 0 | 0 |
| `public/data/content/uniques-3.json` | 46 | 0 | 0 |
| `public/data/content/uniques-act1-chronicle.json` | 5 | 0 | 0 |

- **Общо uniques в 4 файла:** 134
- **Cross-file дублирани unique ID-та:** 0

## 3. Забележителни находки от stdout на тестовете

- `tests/q15-item-pass.test.ts`:
  - `Q15 inventory: 246 builtin items`
  - `Q15 sources: shop=121 questRewards=19 recipes=134`
  - **4 unsourced предмета:** `Tome of Meteor`, `Tome of Blizzard`, `Tome of Thunderstorm`, `Tome of Time Warp` (нямат източник в shop/quest/recipe/drop pool).
- `tests/q21-rare-affixes.test.ts`:
  - `Q21 pool exceptions (<3 affixes possible): []` — всички `(slot, tier)` слотове гарантират 3+ афикса за rare.
- `tests/loot-audit.test.ts` (100,000 drops/zone, seeded):
  - Act 1 (Thornwick & Sunken Ford): `nodrop=65.09%`, `unique=0.060%`, `goldPerHr=1386`
  - Act 2 (Redmarsh & Salt-Vaults): `nodrop=58.09%`, `unique=0.085%`, `goldPerHr=2324`
  - Act 3 (Burning Harbor & Rampart): `nodrop=52.01%`, `unique=0.067%`, `goldPerHr=2922`
  - Act 4 (Ember Threshold & Caldera): `nodrop=45.16%`, `unique=0.089%`, `goldPerHr=3199`

## 4. Обобщение

- Всички 26 item/loot/affix/unique/drop/set тестови файла (166 теста) минават без грешки.
- `public/data/items.json` (176) и 4-те `uniques*.json` файла (134 общо) нямат дублирани ID-та (нито вътрешно, нито между файловете) и нямат липсващи имена.
- Единствена забележка за проследяване: 4 high-tier tome-а (`Tome of Meteor`, `Tome of Blizzard`, `Tome of Thunderstorm`, `Tome of Time Warp`) са отчетени като `unsourced` от `q15-item-pass.test.ts`.
