# AT1 — Playtest Act 1–4 (smoke проверка)

Дата: 2026-12-22 16:18 Sofia. Агент: Antigravity (`Gemini Helium Low`).
Worktree: `d:\ROM 2 clone\_wt-vel2` (read-only върху кода на играта; без нови скрийншоти без provenance в `assets.json`).

## 1. Проверка на данните (Act 1–4)

### `public/data/campaign.json`
Всички 4 акта са дефинирани и валиден JSON:
- **Act I: The Border Fords** — 11 мисии + 1 град (`town-thornwick`, `m01`–`m11`).
- **Act II: Into the Redmarsh** — 12 мисии + 1 град (`town-redmarsh`, `m12`–`m23`).
- **Act III: The Iron Coast** — 12 мисии + 1 град (`town-oakhaven`, `m24`–`m35`).
- **Act IV: Crown and Ember** — 11 мисии + 1 град (`town-ironcamp`, `m36`–`m46`).

Общо: 46 мисии + 4 града (50 възела в кампанията).

### `src/worlds/act*-world.map.json`
Всички 4 световни карти съществуват и се парсват чисто като JSON:

| Акт | Файл | Размер (tiles) | Regions | Units | Buildings | Triggers |
|---|---|---:|---:|---:|---:|---:|
| 1 | `src/worlds/act1-world.map.json` | 844×650 | 40 | 431 | 0 | 20 |
| 2 | `src/worlds/act2-world.map.json` | 936×695 | 13 | 317 | 0 | 14 |
| 3 | `src/worlds/act3-world.map.json` | 1016×785 | 13 | 276 | 0 | 14 |
| 4 | `src/worlds/act4-world.map.json` | 1136×860 | 12 | 218 | 0 | 13 |

## 2. Жива Playwright smoke проверка (`vite preview --port 4199` върху `dist/`)

Viewport: `1280×720`, Chromium headless, изчакване `domcontentloaded` + `4000ms` на всеки акт.

| Акт | URL | `hasCanvas` | `hasGameHook` | `bodyLen` | `console.error` | `pageerror` | Статус |
|---|---|---:|---:|---:|---:|---:|---|
| 1 | `/thornvael/?mission=act1-world&campaign=town-thornwick&playtest=1` | `true` | `false` | 569 | 0 | 0 | PASS (smoke) |
| 2 | `/thornvael/?mission=act2-world&campaign=town-redmarsh&playtest=1` | `true` | `false` | 551 | 0 | 0 | PASS (smoke) |
| 3 | `/thornvael/?mission=act3-world&campaign=town-oakhaven&playtest=1` | `true` | `false` | 563 | 0 | 0 | PASS (smoke) |
| 4 | `/thornvael/?mission=act4-world&campaign=town-ironcamp&playtest=1` | `true` | `false` | 566 | 0 | 0 | PASS (smoke) |

Бележки:
- `window.__game` е `undefined` в production `dist/` билда (очаквано, debug hook не е изложен в прод).
- 0 `console.error` и 0 `pageerror` за всички 4 акта.
- Няма скрийншоти в този доклад (правило: без untracked PNG без provenance в `assets.json`).

## 3. Предавателна карта (кратко)

- **built / проверено**: данни на Act 1–4 (`campaign.json`: 46 мисии + 4 града; `act1`–`act4-world.map.json`: валиден JSON, зареждащи се размери/региони/юнити/тригери) и Playwright smoke зареждане на 4-те акта с 0 `console.error` и 0 `pageerror`.
- **missing / не е в обхвата**: пълен gameplay playthrough (битки, преходи между мисии, завършване на тригери, мобилен телефон).
- **broken**: няма намерени блокиращи грешки при зареждане.
- **not assessed**: визуален преглед на кадри (скрийншоти не са запазени), баланс (AT2), save/load регресия (AT3), UI припокриване (AT4).
- **Not yet played by a person**: да — автоматизирана smoke проверка, не човешки playtest.
