# Paket 18 — Claim 2: нощна тъмнина + светлини (hero 120→195, campfire 256, интензитети, топъл tint, таван 18)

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
