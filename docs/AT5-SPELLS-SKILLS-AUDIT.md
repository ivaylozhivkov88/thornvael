# AT5 — Spells & Skills Data Audit

**Дата:** 2026-12-22 (Europe/Sofia)  
**Агент:** Antigravity  
**Обхват:** Read-only одит на данните за магии и умения в `public/data/` и съществуващите Vitest тестове (`*spell*`, `*skill*`).

## 1. Резюме

- **Файлове с данни:** 5 JSON файла в `public/data/` (`spells.json`, `content/spells-new.json`, `content/spell-text.json`, `content/skill-data.json`, `content/skill-trees.json`).
- **Общ брой записи:**
  - `public/data/spells.json` (`version=1`): **50** магии
  - `public/data/content/spells-new.json`: **37** магии (`archer: 18`, `necromancer: 19`)
  - `public/data/content/spell-text.json`: **77** текстови записа (`name`, `tooltip`, `flavor`, `cast_line`)
  - `public/data/content/skill-data.json`: **40** умения (`warrior: 10`, `archer: 10`, `mage: 10`, `necromancer: 10`)
  - `public/data/content/skill-trees.json`: **96** възела (`warrior: 24`, `archer: 24`, `mage: 24`, `necromancer: 24`)
- **Дублирани ID/имена вътре във файл:** **0** във всички 5 файла.
- **Кръстосано припокриване:** **1** име — **`Heartseeker`** присъства едновременно в `public/data/spells.json` и `public/data/content/spells-new.json`.
- **Vitest тестове:** **21/21 файла**, **139/139 теста passed** (0 failed, 3.61s).

## 2. Детайли по файлове

| Файл | Брой | Дубликати (вътрешни) | Липсващи имена | Липсващи описания | Проблемни cost/cd |
|---|---:|---:|---:|---:|---:|
| `public/data/spells.json` | 50 | 0 | 0 | n/a | 0 (`Meditation` има `cost === 0`, очаквано) |
| `public/data/content/spells-new.json` | 37 | 0 | 0 | 0 (`desc`, `flavor` налични) | 0 |
| `public/data/content/spell-text.json` | 77 | 0 | 0 | 0 (`tooltip`/`flavor`/`cast_line`; няма поле `desc`) | n/a |
| `public/data/content/skill-data.json` | 40 | 0 | 0 | n/a | 0 |
| `public/data/content/skill-trees.json` | 96 | 0 | 0 | 0 (`desc`, `icon_hint` налични) | n/a (`0` счупени `requires`) |

### Находки
1. **Припокриване на име (`spells.json` × `spells-new.json`):** `Heartseeker` се среща и в двата файла.
2. **Валидация на стойности:** Няма отрицателни или нечислови `cost`/`cd`, няма `cd === 0`, няма `min > max` в `spells.json`.
3. **Skill tree референции:** Всички `requires` в `skill-trees.json` сочат към съществуващи `id` (`0` счупени връзки); всички 96 възела имат `icon_hint`.

## 3. Vitest резултати

Команда (в `_wt-vel2`):
`npx vitest run` върху 21 файла matching `*spell*` / `*skill*`.

- **Test Files:** `21 passed (21)`
- **Tests:** `139 passed (139)`
- **Duration:** `3.61s`

Включени файлове: `class-skills.test.ts` (6), `hero-progression-skills.test.ts` (11), `loot-skills.test.ts` (9), `q10-skill-metadata.test.ts` (1), `q149-skills-by-class.test.ts` (18), `q16-skill-pass.test.ts` (5), `spell-numbers.test.ts` (2), `spell-rank.test.ts` (4), `spell-skill-audit.test.ts` (3), `spell-vfx-atlas.test.ts` (6), `spell-vfx-atlases.test.ts` (12), `spell-vfx.test.ts` (10), `spellbookui.test.ts` (7), `spells.test.ts` (24), `t036-class-spell-rosters.test.ts` (4), `t036-skill-balance.test.ts` (3), `t036-skill-level-gate.test.ts` (3), `t036-skill-tree-ui.test.ts` (2), `t036-skill-trees.test.ts` (4), `t042-class-spells.test.ts` (3), `t042-skill-icons.test.ts` (2).
