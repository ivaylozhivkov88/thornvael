# Paket 18 — Claim 1: 20-минутен игрови ден + крива на дневната светлина

**Дата:** 2026-12-24
**Клон:** `feat/paket18-day-clock` (worktree `D:\ROM 2 clone\_wt-p18c1`)
**Обхват:** само Claim 1 (day/night length + daylight curve + phase helpers + smooth vision radius). Без светлини/тъмнина (claim 2), без магазин/хан/сън (claim 3), без сезони.

## 1. Направено спрямо решенията на Ивайло (24.12) и 020 §2/§3.1

| Решение | Как е в кода |
|---|---|
| Игрови ден = **20 реални минути** | `DAY_TICKS = 20 * 60 * 25 = 30 000` (25 тика/сек; 1 игрови час = 50 реални сек = `TICKS_PER_HOUR = 1250`). Цикълът стартира в 06:00 (tick 0 = 06:00), денонощие 24 ч. |
| `dayLight(tick)` по ключовите кадри от 020 §3.1 | Таблица `DAYLIGHT_KEYS` (виж §2), smoothstep 3t²−2t³ между кадрите, цяло число 75..255, никога под 75. |
| Max ≤3 daylight/сек реално | Пиковата производна на smoothstep за 06:00→06:30 (60 ед. за 25 сек) е 3.6/сек, затова за сегментите с пик >2.5/сек се ползва същият C1 smoothstep-семейство с ограничен наклон (квадратичен ramp → линейна среда → огледален ramp; `MAX_DAYLIGHT_PER_SECOND = 2.5`). Тестът обхожда всички 30 000 тика: max `|dayLight(t+25) − dayLight(t)| = 3` ≤ 3. Останалите сегменти са чист smoothstep. |
| `dayPhase(tick)` | `'dawn'` 05:00–07:00, `'day'` 07:00–18:30, `'dusk'` 18:30–20:00, `'night'` 20:00–05:00. Полунощ е момент за събития, не отделна фаза. |
| Помощни функции | `dayHour(tick)` 0..24 дробно; `clockText(tick)` 24-часов `HH:MM` с tick 0 = 06:00; `visionRadiusAt(daylight)` 8/7/6; `dayTimeOffset(raw)` за `?time=` (преместен от `main.ts` в `daynight.ts` за тестваемост). |
| `?time=` hook | `dayTimeOffset` работи с новата дължина: числов час 0..24 (`?time=6|12|21`), имена (`dawn` 05:30, `morning` 09:00, `midday` 12:00, `afternoon` 15:00, `evening` 19:30), `night` = 0.7 × 30 000 = 21 000 (22:48). Невалидно → 0 (06:00). |
| Видимост 8→7→6 (020 §3.1) | `Sim.updateFog()` вече ползва `visionRadiusAt(this.daylight)`: 8 при daylight ≥200 (06:30–18:30), 7 при ≥130 (06:00–06:30 и 19:00–19:30), 6 под 130. Смяната е на праг (еднократна стъпка), без бинарен скок 8→6 при 120. Таблицата `VISION_ROW_HALF` вече поддържа 6..8, не е пипана. |

## 2. Формула / ключови кадри

Ключови кадри (`[час, daylight]`, час в 24-часово време):

`00:00 75 · 04:00 75 · 04:30 75 · 05:00 75 · 05:30 95 · 06:00 140 · 06:30 200 · 07:00 240 · 08:00–17:00 255 · 17:30 245 · 18:30 215 · 19:00 175 · 19:30 130 · 20:00 100 · 21:00 75 · 24:00 75`

- `hour = ((tick mod 30000) / 1250 + 6) mod 24`
- В сегмент `[h0,v0] → [h1,v1]`: `t = (hour − h0) / (h1 − h0)`, `v = round(v0 + (v1−v0) · e(t))`, clamp 75..255.
- `e(t)` = smoothstep `t²(3−2t)`, освен когато `1.5·rate > 2.5`, където `rate = |v1−v0| / ((h1−h0)·50)`; тогава `e` е симетричен C1 ramp с пиков наклон `2.5/rate` и нула наклон в краищата (пикове ≤2.5/сек преди закръгляне, наблюдаван max 3/сек след закръгляне).
- Фази (по целочислени тикове след полунощ): night `<05:00` или `≥20:00`; dawn `05:00–07:00`; day `07:00–18:30`; dusk `18:30–20:00`.

## 3. Променени файлове

- `src/sim/daynight.ts` — нова крива, `DAY_TICKS=30000`, `dayPhase`, `dayHour`, `visionRadiusAt`, `dayTimeOffset`, `clockText` (съвместим формат).
- `src/sim/sim.ts` — `import { dayLight, visionRadiusAt }`; `updateFog()` радиус по `visionRadiusAt(this.daylight)`; `daylight` getter-ът остава `dayLight(this.tick + this.dayOffset)` (без нова система).
- `src/main.ts` — ползва `dayTimeOffset` от `daynight.ts`; добавен `dayNight()` в debug bridge (`{ clock, phase, daylight }`) за live probe. UI/стилове и `#clock` логиката не са пипани.
- `tests/paket18-day-clock.test.ts` — нов (11 теста).
- `tests/movement.test.ts` — обновени очаквания за новата крива + нов тест за стъпаловидна видимост 8/7/6.
- `tests/phase5-npc-routines.test.ts` — midday прозорецът за talk partners е изчислен от `DAY_TICKS` (250–400 сек вместо твърдо 90–135 сек за стария 6-мин ден); без отслабване на проверките.
- `tools/paket18-day-clock-live.mjs` — Playwright probe (пълен Chrome, headless, 1280×720).
- `docs/screenshots/paket18-c1-dawn-0600.png`, `paket18-c1-day-1200.png`, `paket18-c1-night-2100.png`, `paket18-c1-probe.json`.

## 4. Какво НЕ е пипано

- Светлини/тъмнина (claim 2): `LightingPass` hero 195 px, интензитети, таван 18 светлини, топъл tint, campfire, прозорци — нищо.
- Магазин/хан/сън/`dayOffset` в save (claim 3) — нищо.
- Сезони — нищо.
- `assets.json` и `public/chapter1-manifest.json` — НЕ са пипани (provenance за 3-те нови PNG-та остава за основната сесия).
- UI стилове (`#clock` остава `hidden`/`display:none` в `style.css`), paperdoll, map data, `src/sim/path.ts`, `src/terrain.ts`, `src/worlds/act1-world.map.json`, арт файлове, `docs/DEEPSEEK-STATUS.md`, `STATE.md`, `TASKS.md`, `HANDOFF.md`, `tools/HANDNOTE.md`, `docs/MUSE-CORRECTIONS.md`, `docs/CODEX-STATUS.md`, `docs/ivan-paket18/`, `public/art/paket18/` — нищо.

## 5. Проверки (реален изход)

- `npx tsc --noEmit` → exit 0; `npx tsc --noEmit -p tsconfig.sw.json` → exit 0.
- `npx --yes @biomejs/biome@2.6.8 lint --diagnostic-level=error <6 променени ts файла>` → 0 грешки.
- Targeted vitest:
  - `tests/paket18-day-clock.test.ts`, `movement`, `phase5-npc-routines`, `paket17-polish-gates`, `fx-wave2`, `arch-decomposition` → **6 файла, 61/61 теста PASS**.
  - `tests/camera-controls.test.ts`, `tests/controls-digits-groups.test.ts` → **2 файла, 10/10 PASS**.
- `npx vite build` → OK (реален build, preview на порт 5298, спрян след probe).
- `node tools/check-repo.mjs`:
  - **FAIL единствено** за 3-те нови PNG-та: `no provenance entry in assets.json` (изисква се запис в `assets.json`, който по инструкция НЕ се пипа от този claim — основната сесия добавя provenance).
  - С временно преместени 3 PNG-та (после върнати) проверката минава без други нарушения.

## 6. Живи доказателства (Chrome headless, 1280×720, 0 console/page errors)

Probe: `node tools/paket18-day-clock-live.mjs` срещу `vite preview` (`http://localhost:5298/thornvael/?mission=act1-world&campaign=town-thornwick&spawnX=14&spawnY=14&hero=warrior,m,medium&playtest=1&time=…`). За скрийншота `#clock` е временно показан само в страницата (injected style + `hidden=false`), защото в репото `#clock` е `display:none !important` (UI стиловете не са пипани).

| Час (`?time=`) | `sim.dayOffset` | `clockText` / DOM `#clock` | `sim.daylight` | `dayPhase` | Скрийншот |
|---|---|---|---|---|---|
| 06:00 (`time=6`) | 0 (tick 14) | `06:00` | 140 | `dawn` | `docs/screenshots/paket18-c1-dawn-0600.png` |
| 12:00 (`time=12`) | 7500 (tick 15) | `12:00` | 255 | `day` | `docs/screenshots/paket18-c1-day-1200.png` |
| 21:00 (`time=21`) | 18750 (tick 14) | `21:00` | 75 | `night` | `docs/screenshots/paket18-c1-night-2100.png` |

Прегледани с очи: зората е видимо по-тъмна и хладна от пладнето (часовник `06:00` горе вдясно); денят е ярък с пълен ambient (`12:00`); нощта е тъмносиня с ясно изразен топъл кръг на геройската светлина около героя (`21:00`). Разликата в ambient светлината между трите кадъра е ясна; HUD часовникът се вижда и на трите.

## 7. BLOCKED / остава за следващи claim-и

- **Provenance:** 3-те нови PNG-та в `docs/screenshots/` изискват записи в `assets.json` (задача на основната сесия; `check-repo` минава веднага след това).
- **`#clock` видимост:** остава скрит в репото; показване/циферблат/настройки са извън claim 1 (UI стилове не са пипани).
- **Claim 2 (светлини/тъмнина):** hero радиус 120→195 px по фаза/интензитет, таван 18 светлини, топъл зори/залез tint (020 §3.2), `computeAmbientColor` топъл tint, факли/прозорци/campfire, fallback overlay при low качество, `dir.events.step(..., this.daylight < 100)` нощен флаг (оставен както е бил — новият daylight е 100 в 20:00, 75 след това).
- **Claim 3 (магазин/хан/сън/save):** `dayOffset` в `Snapshot`/`hash()`, сън, затваряне на магазин, сезон↔ден — нищо не е пипано.
- Няма друг BLOCKER по claim 1.
