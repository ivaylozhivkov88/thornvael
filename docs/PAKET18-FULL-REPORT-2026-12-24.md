# Thornvael — Пакет 18 (жив свят): пълен сборен доклад (2026-12-24)

Този файл събира на едно място всички документи от днешната вълна: декодиране на пакет 18, трите claim-а на първата одобрена механика (ден/нощ + светлина) и документа за paperdoll проблема и притесненията. Часовете са Europe/Sofia.

## Съдържание

1. 1. Декодиране на пакет 18 (декодиране, SHA-256, 3 прекомпресирани листа, provenance, §3 несъответствия)
2. 2. Claim 1 — 20-минутен игрови ден + крива на дневната светлина
3. 3. Claim 2 — нощна тъмнина + светлини
4. 4. Claim 3 — магазин затворен нощем + хан „Rest until dawn“ до 06:00
5. 5. Paperdoll на героя („гол герой“) и други притеснения
6. Текущо състояние (извадка от docs/DEEPSEEK-STATUS.md)

---

# 1. Декодиране на пакет 18 (декодиране, SHA-256, 3 прекомпресирани листа, provenance, §3 несъответствия)

_Източник: `docs/PAKET18-DECODE.md`_

Дата: 2026-12-24 (Sofia) · DeepSeek · база `origin/main` @ `f600b05d` (staging на пакет 18 от Muse) · клон `feat/paket18-decode`.

## 1. Декодиране и SHA-256 сверка

- **Източник:** `public/art/paket18/*.webp.b64` (82 файла, staging от Muse).
- **Декодирани:** **82/82** `.webp` в `public/art/paket18/` (същото име без `.b64`), в commit **`8aede28a`**; 82-та `.b64` са премахнати в същия commit.
- **Сверка срещу манифеста** `docs/ivan-paket18/paket18-064.md` §8 (145 реда: 64 `.md` отчета + 82 `.webp` листа; самият `paket18-064.md` не е в списъка):
  - размери (байтове): **82/82 съвпадат**;
  - SHA-256: **82/82 съвпадат**;
  - несъответствия: **0**; манифест webp без b64: **0**; b64 без запис в манифеста: **0**.
- 79 от 82 листа са декодирани 1:1 без промяна; 3 са прекомпресирани под 3 MiB лимита на `check:repo` (виж §2).

## 2. Три листа над 3 MiB — прекомпресия под лимита

Лимит `tools/check-repo.mjs`: `MAX_BINARY = 3 * 1024 * 1024` = **3 145 728 B**. Трите листа са 2048×2048, RGB (без alpha), 4×4 грид, модален `#FF00FF` — като останалите арт листове. Прекомпресията е **само нов WebP encode при quality 100, effort 6** (sharp) върху оригиналните декодирани байтове: **без resize, без crop, без промяна на съдържание, модели, грид или размери** (2048×2048).

| Файл | Преди (B) | След (B) | Quality | Размери | PSNR vs ориг. | Нов SHA-256 |
|---|---:|---:|---:|---|---:|---|
| `paket18-016-act1-roofs-roads.webp` | 3 703 636 | **1 458 554** | 100 | 2048×2048 | 38.32 dB | `ab9824659d9a57967f7c1d1bc4e1adadf9f29574c98a9596783e2dd1f8229ff4` |
| `paket18-047-1-act-boss-phases.webp` | 3 461 464 | **1 657 218** | 100 | 2048×2048 | 33.26 dB | `d9ad8e03344f4983ad9365e6729fe8e0e47be629aa6217d8cfa4681ee47f36e1` |
| `paket18-016-act1-trees-grass.webp` | 3 172 732 | **1 191 980** | 100 | 2048×2048 | 33.72 dB | `6428a73d07102a7c3b48d4213dedd06cc107bd82ae1ca97ff72d6aa09bbaac7c` |

Оригиналните SHA-256 на тези 3 файла от манифеста (преди прекомпресията) съвпаднаха при декодиране; новите SHA-256 са записани в `assets.json` note за всеки от тях. PSNR е срещу оригиналния декодиран пикселbuffер (lossy WebP пре-encode, без геометрична промяна).

## 3. Provenance (`assets.json`)

- **82 нови реда** по модела на пакети 16/17: `license: "own"`, `source: "Ivan/Muse 24.12.2026 (paket 18 living world sheets)"`, `note: "Decoded from .webp.b64 (paket18); b64 removed"`; за 3-те прекомпресирани — note с новия SHA-256 и размерите преди→след.
- `public/chapter1-manifest.json` е регенериран (`npm run manifest`).

## 4. Проверки

- `node tools/check-repo.mjs`: виж §5 (очаква се pass; 0 файла > 3 MiB).
- `npm run manifest`: регенериран след stage.
- Не са пипани: `src/` (никаква механика), UI стилове, paperdoll, map data, личен арт, `public/art/paket12..17/`.
- **СТОП след декодирането:** нищо от пакет 18 не е вързано в двигателя (NPC рутини, време/сезони, ден/нощ, живи градове, случайни срещи, бос фази, скрити места) — чака одобрение от Ивайло механика по механика.

## 5. CI / Deploy

- **`ff72a9ad`** (2 комита: `8aede28a` декодиране + provenance + manifest, `ff72a9ad` доклад/статус/STATE/TASKS): **CI `51546911079` success + Deploy `51546910907` success** (24.12 ~11:20 Sofia).
- Предишен зелен чифт: **`f75f7a3f`** — CI `51456300624` success + Deploy `51456300833` success (00:44 Sofia 24.12).

## 6. Несъответствия между блоковете (paket18-064 §3) — за решение от Ивайло, НЕ са решавани

1. **Дължина на игровия ден:** код/013 ~6 реални минути срещу препоръка 20 мин в 020; мести сезона 12 дни, нощта, cooldown-ите на срещите, горенето на факла (059 И-1, 060 Н-13, 063 Р-9: 9000 срещу 30 000 тика).
2. **Светлина Н1–Н21 (026):** hero радиус 120→195 срещу фиксиран 195 px; под 110 срещу 96 px; campfire 150 срещу 256 px; таван светлини 18+12 срещу 18 общо; два модела гасене за Grave Moth и Lanternless King; Night brightness 0/+1/+2 (020) срещу 0–100% (024).
3. **Магазин нощем и сън:** денонощно (020) срещу затворен нощем (025); събуждане 05:00 срещу 06:00; цени за сън 25/60/120/200 срещу стая 25 злато (029).
4. **Ценови множители от 4 блока без общ ред:** буря +5% (017), сезон/нощ ×1,20 таван ×0,75–×1,50 (027), fence +15%/спешни ×2/×3 (025), репутация −15%…+10% (029).
5. **Слухове три пула:** съществуващи 40 (029) срещу нови 128 (032+033) срещу 7 нощни (025); 2 измислени скрити места в 032 срещу списъка на 053; фалшиви 4/32 срещу таван 2/10.
6. **Босове:** три HP системи (460–980 / 1450–4200 / формула ~227–505); Gorrathul 720/1450/~2610 (канон ~2610); Vorak отделен бос 4200 HP в данните срещу канон „фаза на Ashkarath“; Vesperion/Ashkarath липсват от act3/act4 JSON, там Saelen/Khepri/Vargash/Iron Juggernaut извън 16-те; Lady Selene и Baron Vane липсват; Malrik дубъл Act 3/4; 16 боса по задание срещу 15 поименно в 051 и гарантиран unique/set само акт бос срещу всеки бос в B-12.
7. **Телеграфи:** 045 ≥0,9/1,4/1,8 с срещу 046 ≥0,8/1,5 с срещу 051 ≥0,8/0,5 с — 0,5 с е под минимумите; скорост на героя 4,2 срещу 3,2 тайла/с.
8. **Performance цели:** град p95 ≤16,7 срещу ≤22 ms; буря ≥55 срещу ≥50 avg; quality под 0,70 срещу FAIL под 0,85×; частици време 019 (дъжд ≤800) срещу пул 160 в кода — 060 отхвърля числата на 019; NPC сбор 54–63 срещу таван 24 пълни рутини, решено с опростено ниво и таван видими 40/48.
9. **Reduced-motion:** частици −70% (013) / −50% (015) / ≥−80% (019) / ×0,25 (пакет 17); мълния 0 срещу 1 на 2 с; гасене стъпка срещу fade ≥800 ms — 061 дава едно правило и таван ≤3 проблясъка/с.
10. **NPC бройки:** 75×5+6 (002) срещу 81 (008/012); Pip двоен (нов вариант срещу Mudlark Pip), общо 81 или 80; рутини 29 градски в 4 града срещу магазин в 10 града (036).
11. **Скрити места:** 48 по 053/054, 46 реда в матрицата, минимум 42 в 058; само 16 карти за типове, не за конкретни места (057); маркери „без маркер без изключения“ срещу кръг 30 м срещу Off/Area/Exact.
12. **Срещи:** очаквани 6–10/час срещу PASS таван 8/час; 042 дублира 038–040, в данните трябва един източник; нощен ростер по-голям от арта — листове имат само Dusk Hound, Mire Lantern Wisp, Starless Stalker, Lanternless King.
13. **Save полета от 7 блока** без обща схема с версия; `towns.json` срещу `npcs.json` за keeper-и/градове; Act 3/4 теми и звук чакат решение/прослушване.

## 7. Какво чака решение на Ивайло (paket18-064 §5)

Дължина на деня (6 срещу 20 мин); светлина Н1–Н21 едно число всяко; магазин нощем и цени за сън; общ ред на ценовите множители; пул слухове и фалшиви; бос HP системи и Vorak/Ashkarath в данните, липсващите Selene/Vane; телеграфни минимуми; quality под; reduced-motion числа; Pip 80 или 81 NPC; маркери за скрити места Off/Area/Exact; нов spellbook клавиш след S конфликта; assist настройки; Act 3/4 теми; звук да/не. Всяка механика се одобрява една по една преди връзване в живия build; dual wield не сега. Ред за фази 0–9: paket18-064 §6 (задача 059).

---

# 2. Claim 1 — 20-минутен игрови ден + крива на дневната светлина

_Източник: `docs/PAKET18-CLAIM1-DAY-CLOCK.md`_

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

---

# 3. Claim 2 — нощна тъмнина + светлини

_Източник: `docs/PAKET18-CLAIM2-NIGHT-LIGHT.md`_

**Дата:** 2026-12-24
**Клон:** `feat/paket18-night-light` (worktree `D:\ROM 2 clone\_wt-p18c2`, база `origin/main` @ `46f0b9e4`)
**Обхват:** само Claim 2. Claim 1 (`daynight.ts` крива) вече е в `origin/main`; Claim 3 (магазин/хан/сън/save) НЕ е пипан.

## 1. Какво е направено

| # | Решение (Ивайло 24.12 / 020 §3 / 024 §2) | Код |
|---|---|---|
| 1 | Hero светлина **120 px ден → 195 px нощ**, smooth по daylight, никога <96 | `src/sim/daynight.ts`: `heroLightRadius(daylight)`, `HERO_LIGHT_RADIUS_KEYS`, `HERO_LIGHT_MIN_RADIUS = 96`. `LightingPass.gatherDynamicLights` подава `heroLightRadius(sim.daylight)` и `heroLightIntensity(sim.daylight)` в `dl.setHeroLight(...)`. Радиусът е чиста функция на `sim.daylight` (без тиково трептене; flicker 0.05 остава както преди и е 0 при reducedMotion). |
| 2 | Hero интензитет **0.40 ден → 1.00 нощ** | `heroLightIntensity(daylight)`, `HERO_LIGHT_INTENSITY_KEYS`; `setHeroLight` вече приема `intensity` (има и default по кривата, ако не е подаден). |
| 3 | **Campfire 256 px**, цвят `0xff7018`, интензитет 0.30/0.85/1.00, flicker 0.09, baseAdd 0.22 | `src/render/lighting-pass.ts`: `CAMPFIRE_LIGHT_RADIUS = 256`, `CAMPFIRE_LIGHT_COLOR = 0xff7018`, `collectCampfireMarkers(map)` + добавяне в `gatherDynamicLights`. **Dormant**: нито една карта в репото няма campfire маркер; чете `(map as { campfires?: {x,y}[] }).campfires` и `map.objects` с `campfire: true` (без `destroyed`). Няма нови полета в `GameMap`/`MapObject` и map данните не са пипани. |
| 4 | Интензитети на изкуствените светлини по тъмнина: градска факла 0.25/0.75/1.00, shrine 0.60/0.85/1.00, lava 0.80/0.95/1.10, campfire 0.30/0.85/1.00; spell без промяна 0.95 | `src/fx/dynamic-lighting.ts`: `ARTIFICIAL_LIGHT_INTENSITY`, `artificialLightIntensity(kind, daylight)`, `defaultLightIntensity(kind, daylight)`. `resolveVisibleLights(..., daylight)` вече взима daylight (по подразбиране 255 за старите извиквания) и прилага кривата, когато източникът не е подал изричен intensity. `renderToCanvases` подава `daylight`. `carveAlpha = min(1, 0.85 × intensity)`, `additiveAlpha = min(0.65, baseAdd × intensity × additiveBoost)`, baseAdd spell 0.34 / lava 0.24 / campfire 0.22 / други 0.17 (запазени). |
| 5 | Топъл tint при зора/залез (020 §3.2) | `computeAmbientColor(daylight)` в `dynamic-lighting.ts`: при daylight 130–215, тегло = триъгълник с пик 175, `R+18, G+4, B−22` (clamp 0..255), в crypt/caldera наполовина (`+9,+2,−11`). Helper: `warmTintWeight(daylight, biome)`. Извън прозореца (ден/нощ) цветът е точно старият профил. |
| 6 | **Таван 18 светлини ОБЩО** (вкл. hero и transient spell, spell ≤12) | `MAX_LIGHTS_TOTAL = 18 = MAX_MOBILE_LIGHTS_HIGH`, `MAX_TRANSIENT_SPELL_LIGHTS = 12`. Конструкторът clamp-ва `maxLightsHigh` до 18; `resolveVisibleLights` брои hero + spell pool (≤12) + frame lights в общ candidates списък и рендира ≤18; spell проверка е изрична и в цикъла; hero кандидатът е с най-висок приоритет и никога не пада (дори при дневен intensity 0.40 срещу 12 spell + lava). |
| 7 | `renderAmbientFallback` с новия daylight 75..255 | clamp `daylight` в [75,255], `t = (255−d)/180`, цвят `255+(n−255)·t` от `NIGHT_RGB = [90,106,166]` (бяло при 255, тъмносиньо при 75); memo ключът е запазен. |
| 8 | Debug bridge за live probe | `src/main.ts`: `window.__game.nightLighting()` → `{ daylight, heroRadius, heroIntensity, ambient, biome, maxLights, lightingEnabled }` (до съществуващия `dayNight()`). |

### Формули / ключови кадри

`heroLightRadius` / `heroLightIntensity` са smoothstep (`t²(3−2t)`) интерполация по daylight между ключове (clamp 75..255; под 75 → нощно плато, над 255 → ден):

| daylight | 75 | 100 | 130 | 140 | 175 | 200 | 215 | 240 | 245 | 255 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| radius px | 195 | 195 | 190 | 185 | 175 | 160 | 155 | 140 | 130 | 120 |
| intensity | 1.00 | 1.00 | 0.90 | 0.85 | 0.80 | 0.70 | 0.65 | 0.55 | 0.50 | 0.40 |

- Монотонно намаляващи по daylight; радиус никога < 96 (min 120); max стъпка между съседни daylight стойности: радиус ≤3 px, интензитет ≤0.02.
- Съзнателно приближение: една daylight ос не различава зора от залез. Затова 06:00 (daylight 140) дава 185 px вместо 180 px от таблицата (разлика 5 px), а 05:30 (daylight 95) дава intensity 1.00 вместо 0.95 (защото 20:00 при daylight 100 е 1.00). Останалите кадри (07:00/08:00–17:00/17:30/18:30/19:00/19:30/20:00/21:00) съвпадат точно.

`artificialLightIntensity(kind, daylight)` — [ден, здрач, нощ] по daylight: ден ≥200, здрач 165 (пик на плавния преход), нощ ≤130; smoothstep между:

| Източник | Радиус | Ден (≥200) | Здрач (165) | Нощ (≤130) |
|---|---:|---:|---:|---:|
| torch (градска факла) | 130 | 0.25 | 0.75 | 1.00 |
| shrine | 90 | 0.60 | 0.85 | 1.00 |
| lava | 78 | 0.80 | 0.95 | 1.10 |
| campfire | 256 | 0.30 | 0.85 | 1.00 |
| spell (transient) | 48→112 | 0.95 | 0.95 | 0.95 |
| hero | 120→195 | 0.40 | 0.80 (при daylight 175) | 1.00 |

## 2. Променени / нови файлове

- `src/sim/daynight.ts` — `heroLightRadius`, `heroLightIntensity`, ключове и `HERO_LIGHT_MIN_RADIUS`.
- `src/fx/dynamic-lighting.ts` — `MAX_LIGHTS_TOTAL`, export на `MAX_MOBILE_LIGHTS_HIGH`/`MAX_TRANSIENT_SPELL_LIGHTS`, криви на интензитета, топъл tint, default intensity по kind/daylight, hero-защита и общ таван 18, `resolveVisibleLights(..., daylight)`.
- `src/render/lighting-pass.ts` — hero радиус/интензитет от `sim.daylight`, campfire събиране 256 px (`collectCampfireMarkers`, dormant), `renderAmbientFallback` clamp 75..255.
- `src/main.ts` — `nightLighting()` в debug bridge (само за probe; UI/стилове не са пипани).
- `tests/paket18-night-lighting.test.ts` — **нов, 19 теста**.
- `tools/paket18-night-lighting-live.mjs` — Playwright probe + 4 скрийншота.
- `docs/screenshots/paket18-c2-{dawn-0600,day-1200,dusk-1900,night-2100}.png` + `paket18-c2-probe.json`.
- `docs/PAKET18-CLAIM2-NIGHT-LIGHT.md` — този документ.

Старите тестове (`arch-decomposition`, `fx-wave2`, `paket17-polish-gates`, `movement`, `paket18-day-clock`, `render-warmup`, `render-webgl-context`) не се наложи да се променят — всичките им твърдения за hero/shrine/torch/lava вид, ambient тъмнина и fallback мемоизация остават валидни и минават (55/55) с новия код; новите твърдения за промененото поведение са в новия тест файл без отслабване на стари проверки.

## 3. Проверки (реален изход)

- `npx tsc --noEmit` → exit 0; `npx tsc --noEmit -p tsconfig.sw.json` → exit 0.
- `npx --yes @biomejs/biome@2.6.8 lint --diagnostic-level=error src/sim/daynight.ts src/fx/dynamic-lighting.ts src/render/lighting-pass.ts src/main.ts tests/paket18-night-lighting.test.ts` → 0 грешки.
- Targeted vitest: **8 файла, 74/74 теста PASS**:
  - `tests/paket18-night-lighting.test.ts` — 19/19 (hero радиус/интензитет/монотонност/плавност/под 96; gather от `sim.daylight` за 12/19/21; интензитети + carve/additive alpha; spell 0.95; campfire dormant/маркери/256 px/цвят/интензитет; таван 18 общо с 12 spell + hero + 30 world и hero никога не пада; топъл tint 175 и половина в crypt/caldera; нощен ambient forest [56,66,106]; fallback 75..255).
  - `arch-decomposition`, `fx-wave2`, `paket17-polish-gates`, `movement`, `paket18-day-clock`, `render-warmup`, `render-webgl-context` — 55/55.
- `npx vite build` → OK (реален build, preview на порт 5299, спрян след probe).
- `node tools/check-repo.mjs` → **FAIL единствено** за 4-те нови PNG-та: `no provenance entry in assets.json` (по инструкция `assets.json`/`public/chapter1-manifest.json` НЕ се пипат — основната сесия добавя provenance). С временно преместени 4 PNG-та (после върнати) → `Repo check passed (16874 files)`.

## 4. Живи доказателства (Chrome headless, 1280×720, 0 console/page errors)

Probe: `node tools/paket18-night-lighting-live.mjs` срещу `vite preview` на `http://localhost:5299/thornvael/?mission=act1-world&campaign=town-thornwick&spawnX=14&spawnY=14&hero=warrior,m,medium&playtest=1&time=…`; `#clock` е временно показан само в страницата (както в claim 1, стиловете в репото не са пипани). `VALIDATION OK`, `errors: []` за всички 9 часа.

| Час (`?time=`) | Фаза | daylight | hero radius | hero intensity | ambient (forest) |
|---|---|---:|---:|---:|---|
| 06:00 (`6`) | dawn | 141 | 185 | 0.85 | [125,129,146] |
| 07:00 (`7`) | day | 240 | 140 | 0.55 | [217,222,218] |
| 12:00 (`12`) | day | 255 | 120 | 0.40 | [232,236,228] |
| 17:30 (`17.5`) | day | 245 | 130 | 0.50 | [222,227,221] |
| 18:30 (`18.5`) | dusk | 215 | 155 | 0.65 | [193,198,201] |
| 19:00 (`19`) | dusk | 175 | 175 | 0.80 | [172,164,152] |
| 19:30 (`19.5`) | dusk | 130 | 190 | 0.90 | [110,118,143] |
| 20:00 (`20`) | night | 100 | 195 | 1.00 | [80,90,123] |
| 21:00 (`21`) | night | 75 | 195 | 1.00 | [56,66,106] |

Скрийншоти (прегледани с очи):

- `docs/screenshots/paket18-c2-day-1200.png` — ярък ден, малък топъл кръг на героя (120 px), факлите в града едва светят (0.25).
- `docs/screenshots/paket18-c2-dusk-1900.png` — залез 19:00: видимо по-топъл/кафеникав tint на сцената (ambient [172,164,152]), среден кръг на героя (175 px), факлите по-ярки от деня.
- `docs/screenshots/paket18-c2-night-2100.png` — тъмносиня нощ (ambient [56,66,106]), широк топъл кръг на героя (195 px), градските факли и shrine светят силно (1.00).
- `docs/screenshots/paket18-c2-dawn-0600.png` — хладна зора 06:00, среден кръг (185 px), факлите още светят.

## 5. Какво НЕ е пипано

Claim 3 (магазин/хан/сън/`dayOffset` в save/`hash()`/затваряне на магазин), сезони, map данни (`src/missions/*.map.json`, `src/worlds/*`), `src/sim/path.ts`, `src/terrain.ts`, `src/minimap.ts`, `src/render.ts`, UI стилове/`#clock` видимост, paperdoll, арт файлове, `assets.json`, `public/chapter1-manifest.json`, `docs/DEEPSEEK-STATUS.md`, `STATE.md`, `TASKS.md`, `HANDOFF.md`, `tools/HANDNOTE.md`, `docs/MUSE-CORRECTIONS.md`, `docs/CODEX-STATUS.md`, `docs/ivan-paket18/`, `public/art/paket18/`. Без push (само локални комити).

## 6. BLOCKED / остава

- **Provenance на 4-те нови PNG-та** в `assets.json` — задача на основната сесия; след това `check-repo` минава.
- **Campfire е dormant** до добавяне на `campfire: true` обект или `map.campfires` маркер в map данните (в нито една карта няма такъв); кодът и тестът са готови и чакат данни.
- **Low качество в реален браузър**: `renderAmbientFallback` е поправен/тестван за 75..255, но при `quality === 0` `LightingPass.render` продължава да крие динамичните слоеве (както досега) — в browser low няма отделен multiply overlay, освен ако не се добави слой в отделна задача (не е пипан stage layout).
- **Claim 3** (магазин/хан/сън) остава за следващия агент.

---

# 4. Claim 3 — магазин затворен нощем + хан „Rest until dawn“ до 06:00

_Източник: `docs/PAKET18-CLAIM3-NIGHT-TOWN.md`_

**Дата:** 24.12.2026 · клон `feat/paket18-night-town` (локални комити, БЕЗ push)
**База:** `origin/main` @ `21b45758` (claim 1 + claim 2 вече са в main)
**Статус:** ГОТОВО за ревю; единствен остатък — provenance за новите PNG в `assets.json` (основната сесия) и решение за цената на съня.

## 1. Часове (чисти helper-и)

Нов модул `src/sim/town-hours.ts` (без UI/стилове, без циклични зависимости):

| Константа / функция | Стойност / формула |
|---|---|
| `SHOP_OPEN_HOUR` / `SHOP_CLOSE_HOUR` | `7` / `19` (07:00–19:00, зора → залез) |
| `SHOP_OPEN_OFFSET` / `SHOP_CLOSE_OFFSET` | `1250` (07:00) / `16250` (19:00) тика от tick 0 = 06:00 |
| `isShopOpen(clockTick)` | `clockTick = sim.tick + sim.dayOffset`; отворено при `1250 <= pos < 16250`, `pos = ((floor(tick) % 30000) + 30000) % 30000` — точно на границата: 06:59 затворено, 07:00 отворено, 18:59 отворено, 19:00 затворено |
| `nextDawnOffset(tick, dayOffset)` | `now = modDay(tick + dayOffset)`; `now === 0 ? DAY_TICKS : DAY_TICKS - now` — 20:00 → 12 500 тика (10 h), 03:00 → 3 750 (3 h), 06:00 → 30 000 (следващ ден) |
| `SHOP_CLOSED_TEXT` | `The shop is closed. It opens at dawn (07:00).` |
| `TAVERN_REST_LABEL` / `TAVERN_REST_TOAST` | `Rest until dawn` / `You wake at dawn.` |

`DEFAULT_DAY_OFFSET = TICKS_PER_HOUR = 1250` (07:00) в `src/sim/daynight.ts` (paket18-020 §2.1).

## 2. Стартов час 07:00 — ДА, default е 07:00

- `src/main.ts`: `const dayOffset = params.has("time") ? dayTimeOffset(params.get("time")) : DEFAULT_DAY_OFFSET;`
  → нов boot без `?time=` е 07:00 (`clockText` показва `07:00`), магазинът работи веднага; `?time=` запазва приоритет и стария mapping (`?time=21` → 21:00, `?time=12` → 12:00, `night` → 22:48).
- `src/mission-runtime.ts`: `dayOffset: options?.dayOffset ?? doc.day ?? DEFAULT_DAY_OFFSET` — в реалната игра `main.ts` винаги подава `dayOffset` (07:00 по подразбиране), така че всички нови мисии/градове стартират 07:00. Авторските `doc.day` стойности в map файловете не са пипани (map data).
- `dayTimeOffset(null)` остава `0` (hook-ът не е променян; `paket18-day-clock` тестът е зелен).
- Обновени тестове заради новия стартов час (без отслабване, само подават `{ dayOffset: DEFAULT_DAY_OFFSET }`, където тестват дневния магазин): `tests/town.test.ts`, `tests/town-economy.test.ts`, `tests/tp1-town-portal.test.ts`, `tests/shop-enchant.test.ts`, `tests/q150-item-icons-shop-doll.test.ts`, `tests/q17-town-pass.test.ts`, `tests/phase4-5-regressions.test.ts`.

## 3. Магазин затворен нощем

- **Симулация** (`src/sim/town.ts`): `enter` за `Role.Shop` при `!isShopOpen(sim.tick + sim.dayOffset)` → `refuse(sim, Why.Closed)`; нов `Why.Closed = 14` с текст `The shop is closed. It opens at dawn (07:00).` във `WHY_TEXT` (`src/sim/hero.ts`). `st.inside` не се променя, стока не се зарежда; `buy/sell/deal/gamble/transmute` и без това изискват `inside === shop`, така че при затворен магазин не купуват.
- **UI** (`src/main.ts`): и двата входа към магазина проверяват `isShopOpen`:
  - `arrive()` при tap на сградата Shop през нощта → toast `SHOP_CLOSED_TEXT`, `return true` (без town panel, без спам на всяко тик);
  - `appendMerchantTradeButton` (бутонът „Trade“ при търговеца) → същият toast вместо отваряне.
  - През деня (07:00–19:00) магазинът се отваря както досега.
- Кръчмата (`Role.Tavern`) не е засегната — отваря се и нощем.

## 4. Хан — „Rest until dawn“ (сън до 06:00)

- **Команда** `TownCommand` op `'rest'` (роля `Role.Tavern`, значи работи само когато героят е вътре в кръчмата; извън нея се игнорира).
- В `townCommand` (`src/sim/town.ts`): `delta = nextDawnOffset(sim.tick - 1, sim.dayOffset)` (компенсира `sim.now()`, който вдига `tick++` за командата и го връща след нея, за да чете часовникът точно 06:00 веднага след командата); `sim.dayOffset = ((dayOffset + delta) % DAY_TICKS + DAY_TICKS) % DAY_TICKS`. **Не се въртят междинни тикове** — `sim.tick` не мърда, само `dayOffset`.
- **Възстановяване:** всички живи юнити от отбора на героя (герой + жив наемник, `team === 0 && hidden === 0 && hp > 0`) → `hp = hpMax`, `mana = manaMax`.
- **Без цена:** злато не се пипа (`gold` непроменен), няма нова икономика/цени — цената за сън **чака отделно решение на Ивайло** (пакет 18-020 §6.1 я оставя `[потвърди след одит]`).
- `sim.dayOffset` вече не е `readonly` (`src/sim/sim.ts`); `Tfx.Rested = 24` (`src/sim/town.ts`); `main.ts` на `Tfx.Rested` пуска toast `TAVERN_REST_TOAST` и `updateStats()`.
- **UI** (`src/townui.ts`, без пипане на CSS): в `renderTavern`, когато `!isShopOpen(sim.tick + sim.dayOffset)` (извън 07:00–19:00, т.е. вечер/нощ/ранна зора), до бутоните на наемниците се добавя бутон `Rest until dawn` (`data-testid="tavern-rest"`, existing `button()` клас). През деня (07:00–19:00) бутонът е скрит. След сън tavern UI се рендерира отново; при 06:00 бутонът още е наличен (извън 07:00–19:00), което позволява и повторен сън (следващ ден) — описано честно.
- Save схема: НЕ е пипана (`Snapshot` не пази `dayOffset`, както и преди; възстановяването при зареждане идва от `main.ts` default/`?time=`). Наемникът е покрит от цикъла в командата; отделен тест за наемник не е писан (няма свободен наемник в базовия market setup без hire).

## 5. Тестове (реален изход)

- Нов: `tests/paket18-night-town.test.ts` — 6 теста: `isShopOpen` на 06:59/07:00/12:00/18:59/19:00/20:00/23:00/00:00/05:59 + wrap през дни + точни граници; `nextDawnOffset` от 20:00/03:00/06:00/05:59/21:00 + произволен (tick, dayOffset); default boot 07:00 (`DEFAULT_DAY_OFFSET=1250`, `?time=` приоритет, 21:00 boot); sim отказва shop enter/buy нощем и пуска tavern; tavern rest от 21:00 → 06:00 без междинни тикове, HP/MP 100%, злато непроменено, от 03:00 → 06:00, от 06:00 → следващ ден, rest извън кръчмата се игнорира; текстове.
- Целенасочен набор (31 файла, 246 теста): **31 passed / 246 passed (246)** — `paket18-night-town`, `town-economy`, `town`, `tp1-town-portal`, `paket18-day-clock`, `paket18-night-lighting`, `phase5-npc-routines`, `movement`, `shop-enchant`, `q150-item-icons-shop-doll`, `q17-town-pass`, `t036-respec-town`, `campaign-holdings-integration`, `chapter1`, `veterancy-bounties-runewords`, `twin-furies`, `blackwater-reach`, `ashen-tier`, `bracken-glade`, `crossroads-of-ash`, `tidebreak-cove`, `inward-march`, `kids-paradise-opening`, `phase4-5-regressions`, `arpg-drag-tooltip-shop`, `identify-all`, `hub-evolution`, `prop5-shop-trainer`, `shop-equip-paperdoll`, `save`, `campaign`, `campaign-lifecycle`.
- `npx tsc --noEmit` → **0**; `npx tsc -p tsconfig.sw.json --noEmit` → **0**.
- `npx --yes @biomejs/biome@2.6.8 lint --diagnostic-level=error` по 17 променени/нови файла → **0** (No fixes applied).
- `npx vite build` → **OK** (exit 0).
- E2E локално: `PW_CHANNEL=chrome PW_PORT=5301 npx playwright test e2e/q149b-no-scroll.spec.ts e2e/squad-controls.spec.ts --reporter=line` → **18 passed (3.2m)** (shop/tavern q149b тестовете минават при новия default 07:00 boot).
- `node tools/check-repo.mjs` → **FAIL само** за 5-те нови PNG в `docs/screenshots/paket18-c3-*.png` без provenance в `assets.json` (очаквано; `assets.json`/`public/chapter1-manifest.json` НЕ са пипани — основната сесия добавя provenance).

## 6. Живи доказателства (реален build, Playwright Chrome headless, 1280×720, 0 console/page errors)

Probe: `tools/paket18-night-town-live.mjs` → report `docs/screenshots/paket18-c3-probe.json` (VALIDATION OK, exit 0). Preview на порт 5300, спрян накрая. Boot: `?mission=market&campaign=town-thornwick&hero=warrior,m,medium&playtest=1&time=…`.

| Скрийншот | Какво се вижда |
|---|---|
| `docs/screenshots/paket18-c3-shop-closed-night.png` | `?time=21`, clock **21:00**, нощен град; tap на магазина → toast **„The shop is closed. It opens at dawn (07:00).“**, shop UI НЕ се отваря (`townUi.open=false`), Tavern `Rest` бутон няма |
| `docs/screenshots/paket18-c3-shop-open-day.png` | `?time=12`, clock **12:00**; магазинът се отваря нормално (Thornwick Market: Shop, щанд, злато 300) |
| `docs/screenshots/paket18-c3-tavern-rest-night.png` | `?time=21`, кръчмата се отваря нощем; вдясно бутон **„Rest until dawn“** (HP 30/120, MP 0/31 преди съня) |
| `docs/screenshots/paket18-c3-after-rest-0600.png` | след клик на „Rest until dawn“ (кръчмата още отворена): bridge `clock=06:00, phase=dawn, daylight=140`, `dayOffset=29981`, HP 120/120, MP 31/31, gold 300 (непроменен), toast „You wake at dawn.“ |
| `docs/screenshots/paket18-c3-after-rest-0600-town.png` | кръчмата затворена: HUD с clock **06:00**, зора над Thornwick, HP/MP пълни, toast „You wake at dawn.“ |

Probe JSON обобщение: всички 5 записа с `errors=[]`, `closedToast`/`toast` съвпадат, `gold` 300 преди и след съня.

## 7. Променени файлове

- `src/sim/town-hours.ts` (нов) — часове, `isShopOpen`, `nextDawnOffset`, текстове.
- `src/sim/daynight.ts` — `DEFAULT_DAY_OFFSET = 1250`.
- `src/sim/town.ts` — `enter` Shop проверка (`Why.Closed`), `'rest'` op/роля Tavern, възстановяване HP/MP, `Tfx.Rested`.
- `src/sim/hero.ts` — `Why.Closed = 14` + `WHY_TEXT[14]`.
- `src/sim/sim.ts` — `dayOffset` вече е mutable.
- `src/mission-runtime.ts` — default `dayOffset` fallback `DEFAULT_DAY_OFFSET`.
- `src/main.ts` — default 07:00 + `?time=` приоритет, closed guard в `arrive`/`appendMerchantTradeButton`, `Tfx.Rested` toast + `updateStats`.
- `src/townui.ts` — бутон `Rest until dawn` (`tavern-rest`) извън 07:00–19:00.
- `tests/paket18-night-town.test.ts` (нов) + обновени 7 стари теста (dayOffset 07:00).
- `tools/paket18-night-town-live.mjs` (нов), `docs/screenshots/paket18-c3-*.png` (5), `docs/screenshots/paket18-c3-probe.json`.
- `docs/PAKET18-CLAIM3-NIGHT-TOWN.md` (този документ).

## 8. BLOCKED / остава

- **Цена за сън:** НЕ е пипана (без злато) — чака отделно решение на Ивайло (020 §6.1: Act 1/2/3/4 цени, първи сън безплатен и т.н.).
- **Provenance:** `assets.json` запис за 5-те нови PNG — основната сесия (не е пипан, `check-repo` пада само за тях).
- **Извън обхвата на claim 3 (не е пипано):** нощни слухове по фази, fence нощен магазин +15%, училище/ковач/алхимик часове, save `dayOffset`/`dayCount` в `Snapshot`, `hash()` с `dayOffset`, предупреждение 15 мин преди затваряне, затваряне на отворен shop UI (не се затваря насила — при отворен през деня UI работи; при затваряне играчът излиза нормално).

---

# 5. Paperdoll на героя („гол герой“) и други притеснения

_Източник: `docs/PAPERDOLL-AND-CONCERNS-2026-12-24.md`_

По повод на скрийншотите от Claim 3 (`docs/screenshots/paket18-c3-tavern-rest-night.png`, `paket18-c3-shop-open-day.png`, `paket18-c3-after-rest-0600.png`) Ивайло попита „какво по дяволите е това“ за фигурата на героя. Този документ описва проблема подробно и изрежда останалите неща, които ме притесняват в текущия build.

## 1. Проблемът: героят се показва като гол мъж по долни дрехи

### Какво се вижда
- В панела на магазина (дясната колона), в кръчмата (миниатюрата горе вдясно), в инвентара/листа на героя и навсякъде, където се рисува **paperdoll**-ът, новият герой е **гол до кръста мъж по тъмни долни дрехи (шорти) с боздуган в ръка**.
- На скрийншотите от Claim 3 това е точно `warrior,m` от boot-а на играта (`?hero=warrior,m,medium` / default start): `paket18-c3-shop-open-day.png` (дясната колона на магазина) и `paket18-c3-tavern-rest-night.png` (малката фигура горе вдясно в кръчмата).

### Причината (потвърдена в кода)
1. **Новият герой започва само с оръжие и 0 злато, без никаква броня/дрехи** — `src/sim/hero.ts`, `startState()`:
   - `// New heroes start with a weapon only: no armour, 0 gold, and the same belt on every difficulty.`
   - `h.eq = Array<number>(SLOT_COUNT).fill(-1)`; после само `h.eq[Slot.Weapon] = itemId(pool[pick])`. Слотове armor/boots/gloves/helm/shield остават `-1`.
2. **Базовото тяло на paperdoll-а е нарисувано голо (със шорти)** — `src/doll.ts`:
   - `base: 'doll-new/warrior-m-base.png'` (и `warrior-f-base.png`, `mage-m/f-base.png`), файловете са в `public/townart/doll-new/`.
   - `wornDoll(set, defAt, base)` рисува базата и наслагва слоеве само за заетите слотове. При герой без броня няма нито един armor/boots/gloves/helm слой → остава само базата (голо тяло) + оръжието.
3. Paperdoll-ът се рисува от `src/doll.ts` (`buildDoll`/`wornDoll`) и се влага в:
   - `src/townui.ts` → `portrait()` (магазин и кръчма — `figure.hero-portrait`, `img` база + слоеве);
   - инвентар/character sheet (`src/heroui.ts`/`src/paperdoll.ts`) и други места, които ползват `buildDoll`/`wornDoll`.
4. Отделно, одитът **RB-09** (`docs/RB-09-EQUIPMENT-SPRITE-ART.md`) вече е отбелязал, че част от пътищата за броня в paperdoll са остарели („76 paperdoll armor paths stale“) — тоест дори при екипирана броня е възможно някои предмети да не намерят своя слой и да паднат към базата/друг вид.

### Какво НЕ е причината
- **Не е от пакет 18 / Claim 3.** В claim-овете на пакет 18 (24.12) са пипани само `src/sim/daynight.ts`, `src/sim/town-hours.ts`, `src/sim/town.ts`, `src/sim/hero.ts` (само `Why.Closed` + `WHY_TEXT[14]` — код за съобщение, не екипировка), `src/sim/sim.ts` (`dayOffset` mutable), `src/mission-runtime.ts`, `src/main.ts` (часове/портал/сън/debug bridge), `src/townui.ts` (само бутон `Rest until dawn`), `src/fx/dynamic-lighting.ts`, `src/render/lighting-pass.ts`. **Не са пипани** paperdoll (`src/doll.ts`, `src/paperdoll.ts`, `src/heroui.ts`), `startState()` екипировка, арт файлове, UI стилове.
- Предишната Фаза 4 (TP1) показва същия герой в магазина — `docs/screenshots/tp1-shop-bought.png` (герой без броня).
- Това е стайна състояние на играта отпреди 24.12: играчът започва без броня и базата е голо тяло. Playtest T-023 го е записал като „гол paperdoll в инвентара“.

### Възможни посоки за поправка (чака решение на Ивайло; нищо не е правено)
| Вариант | Какво включва | Файлове | Риск/цена |
|---|---|---|---|
| **A. Стартова екипировка (най-евтино)** | Новият герой да получава стартова риза/туника или кожена броня + ботуши (напр. `eq[Slot.Armor]`/`Slot.Boots` с tier 1 предмет от `items.json`) — paperdoll-ът веднага показва слоевете | `src/sim/hero.ts` `startState()`, евентуално тестове за стартов инвентар/баланс | Малък; променя startState (баланс/икономика — иска „да“) |
| **B. Облечено базово тяло (арт)** | Нов арт за `public/townart/doll-new/*-base.png`: героят да е с риза/туника/панталон по подразбиране (Muse/Ивайло рисува; ние не пипаме личен арт) | 4–8 PNG бази | Среден; иска нов арт; покрива и женските/магьоснически бази |
| **C. Скриване на paperdoll** | Да не се показва paperdoll, докато героят е без броня (или placeholder портрет) | `src/townui.ts`, `src/heroui.ts` | Козметично, не решава проблема в инвентара |

Препоръка: **A + B** — A дава незабавен визуален ефект (героят не е гол), B е правилното дългосрочно решение (базата да не е по долни дрехи). И двете искат изрично „да“ от Ивайло (A пипа баланс/стартов инвентар; B е личен арт).

## 2. Други неща, които ме притесняват (честно, неподредени)

### Пакет 18 — първа механика (ден/нощ + светлина), claim 1–3
1. **`#clock` в HUD е `display:none !important`** в репото — часът не се вижда в реалната игра; на скрийншотите от claim 1–3 е показван временно от probe-а. Спец 020 §4 иска мини-циферблат до миникартата / „Dial / Dial + time / Off“ — това е UI задача (UI стиловете са забранени за пипане без „да“). Без видим час играчът не разбира защо магазинът е затворен нощем.
2. **Low качество (quality === 0) крие динамичните слоеве** в `LightingPass.render` — няма отделен multiply overlay в браузър low, така че **нощното затъмняване може да не се вижда** на слаби устройства/телефони (само `renderAmbientFallback` е поправен/тестван, но се ползва само когато offscreen canvas липсва). Риск: механиката „нощна тъмнина“ е невидима точно там, където е най-нужна грижа за производителност.
3. **Campfire 256 px е dormant** — в нито една карта (`src/missions/*.map.json`, `src/worlds/*`) няма `campfire: true` маркер, а карт данните са забранени за пипане. Светлината е готова в `gatherDynamicLights`/`collectCampfireMarkers`, но не се вижда на живо; тествана е само синтетично. За да работи, трябва отделна задача с „да“ за map данни (маркери в лагерите).
4. **`dayOffset` (часът) НЕ е в save/`hash()`** — след save/load и продължаване часът се връща на default 07:00, а сънят/прескоченото време не се запазва. Спец 020 §7 иска save полета + версия (решение 11 на Ивайло: „save с версия“ — още не е пипано).
5. **Сънят е безплатен** — Ивайло не е одобрил цена; сега `Rest until dawn` лекува герой + жив наемник до 100% без злато, всеки път когато е извън 07:00–19:00 (вкл. 06:00–07:00). Това е безплатен пълен heal на всеки ~12 игрови часа — потенциален икономически/балансов експлойт; цената (25/60/120/200 или др.) чака решение. Бутонът е наличен и в 06:00–07:00, където „Rest until dawn“ скача до следващия ден 06:00 (24 ч).
6. **Default старт стана 07:00** (по 020 §2.1) — промяна спрямо стария tick 0 = 06:00; 7 стари тестови файла са обновени с `DEFAULT_DAY_OFFSET`. Ако някой стар save/документ приема 06:00 за старт, има разминаване.
7. **Общ таван 18 светлини** — при натоварени сцени (много факли + лава + spell) `resolveVisibleLights` ще реже най-нископриоритетните (lava, town) — възможно е нощем да изчезват факли; трябва наблюдение на живо в град/калдера.
8. **Топъл tint при зора/залез** е наполовина в crypt/caldera (умишлено по 024 §6) — ако Ивайло иска еднакво навсякъде, една константа.
9. **15-мин предупреждение преди затваряне на магазина, часове на школа/ковач/алхимик, fence +15% нощем, нощни слухове** — извън claim 3, не са правени (спец 025).
10. **Claim 3 скрийншотите са с временно показан `#clock`** (виж т. 1) — часът на тях е верен (06:00/12:00/21:00 от probe-а), но в реалния HUD не се вижда, докато не се одобри UI задача.

### Извън пакет 18 (съществуващи)
11. **Paperdoll броня — остарели пътища (RB-09)**: 76 пътя за armor спрайтове са остарели; при екипиране на такива предмети бронята може да не се покаже (пада към базата). Не е проверявано на живо след последните промени; иска отделен одит/поправка.
12. **Пазар/магазин нощем — soft-lock риск**: ако играчът има нужда от предмет за главен куест нощем (затворен магазин), сега няма fence/кръчма заместител — спец 025 §4 иска гаранция; не е правено.
13. **Играта още НЕ е player-ready** — P0 блокерите от playtest 23.12 (Thornmaw невидима стена 315 m, неотваряем магазин и първи куест, auto-march в невидими щети, quality auto-drop сива празнина, Archer стрели невидими) стоят извън пакет 18; нищо от тях не е пипано в тези claim-ове.
14. **22 градски + 9 полеви NPC само в данни** (Фаза 5) — няма map spawn по id, не се виждат в света.
15. **Paket 13 50–52/57–60, paket15/16 остатък, USER-FB #1/#3** — чакат ред/решение.
16. **Дълъг списък отворени решения по пакет 18** (пак 18-064 §5): дължина на деня вече решена (20 мин), но светлина Н1–Н21 числа, цени за сън, общ ред на множителите, пул слухове/фалшиви, бос HP системи/Vorak/Selene/Vane/Malrik, телеграфи, quality под, reduced-motion числа, Pip 80/81, маркери Off/Area/Exact, нов spellbook клавиш, assist настройки, Act 3/4 теми, звук — всяко чака „да“ поотделно.

_Този документ е само описание и списък с рискове; нищо в него не е „поправено“ без изрично решение на Ивайло._

---

# 6. Текущо състояние (извадка от docs/DEEPSEEK-STATUS.md)

_Пълен лог: `docs/DEEPSEEK-STATUS.md` (най-новите записи отгоре)_


