# T-044 (парче 2) — прогресивно зареждане на атласи

Дата: 15.12.2026 · Клон: `main` · База: `50332eb`

## Проблем (измерено преди промяната)

Prod build (`SITE_BASE=/`, `vite preview` на `localhost:4173`), `tools/boot-probe.mjs`, 3 пуска на
`/?mission=ford&hero=warrior,m,medium` (desktop 1280×720, Chromium):

| Метрика | run 1 | run 2 | run 3 |
|---|---|---|---|
| `ready` (`__game`) | 8103 ms | 7782 ms | 7938 ms |
| `terrain-art-start` | 456 ms | 338 ms | 319 ms |
| `renderer-ready` | 7035 ms | 7244 ms | 7377 ms |
| `first-frame` | 7885 ms | 7652 ms | 7815 ms |
| long frames (>250 ms) | 10 | 12 | 10 |
| най-дълъг long frame | 2444 ms | 1635 ms | 1794 ms |

`terrain-art-start → renderer-ready` е ~6.8–7.0 s. В този прозорец `Renderer.init` е блокирал
main thread-а със серия long tasks 350–450 ms (10–12 long frames): `UnitAtlas.load` за всички
живи единици (decode + canvas композит + `splitMask`/`solidAlpha` на 2048² листове) и 10-те
extra atlases (`loadAllExtraAtlases`), последвани от `warmupCombatPipeline` и първи кадър.

Dev етикети (`.planning/T-044-boot-attribution.json`; prod измерване в temp `t044-before.json`).

## Промяна

- `src/sprites/units.ts`: нов `splitAndSolidLayersChunked(color, mask, w, h)` — същите пиксели
  като `splitMask()` + `solidAlpha()` (ролеви слоеве по доминантен канал, alpha ramp 24/128),
  но наредени на 2 реда с `yieldToMain()` (scheduler.yield → MessageChannel → setTimeout) на
  всеки ~6 ms. `buildCompositeCanvas` го ползва и връща ръка след всеки от 4-те layer
  `putImageData`/`drawImage`. Така един 2048² лист не е един дълъг task.
- `src/render.ts`:
  - `Renderer.init`: блокиращо се зареждат само **критичните** листове — hero + всички видими
    единици в радиус 20 плочки около стартовата позиция (при `baselineArtOnly`/`?crowd`/`?art=1`/
    `?artstress=1` остава старото поведение: всички `ALL_UNIT_ART` + всички extended семейства).
    Останалите core/extended листове се записват в `deferredCore`/`deferredExtendedFamilies`.
  - `loadAllExtraAtlases` (10-те малки атласа) остава в init — измерени ~80–110 ms общо.
  - Нов `startProgressiveLoading(sim)`: вика се от `main.ts` след `loadingScreen.hide()`.
    Зарежда отложените листове един по един в idle (`requestIdleCallback` timeout 400 ms,
    fallback `setTimeout 120`), с приоритет по близост до центъра на камерата. Щом листът
    пристигне, съществуващият draw loop (`updateUnits`) сам подменя fallback спрайта с
    реалния (`createUnitSprite` → `UnitAtlas`).
  - `shouldLoadAtlasNow`: по време на фоновото зареждане on-demand заявка от draw loop се
    прави само за единици в/до 4 плочки от видимата област, за да не се дублира работа.
  - `destroy()` чисти новите множества/флага.
  - Нови boot маркове: `pixi-init`, `chunk-cache`, `core-atlases`, `core-pool`,
    `extra-atlases`, `extended-atlases`, `sprites-built`, `chunks-baked`, `stage-built`,
    `warmup`.
- `src/main.ts`: `renderer.startProgressiveLoading(sim)` след `loadingScreen.hide()`.

Засегнати само: `src/render.ts`, `src/sprites/units.ts`, `src/main.ts` (+ този доклад и тест
`tests/unit-mask-chunked.test.ts`). `src/doll*`, арт, еталони, `assets.json`, `.planning/**` — не
са пипани.

## Резултат (след промяната)

Същият build/probe, 3 пуска:

| Метрика | run 1 | run 2 | run 3 |
|---|---|---|---|
| `ready` (`__game`) | 2453 ms | 2475 ms | 2210 ms |
| `pixi-init` | 458 | 521 | 450 |
| `chunk-cache` | 482 | 544 | 471 |
| `core-atlases` | 891 | 955 | 841 |
| `extra-atlases` | 989 | 1049 | 925 |
| `stage-built` | 1765 | 1881 | 1671 |
| `renderer-ready` | 1765 | 1882 | 1672 |
| `first-frame` | 2325 | 2319 | 2078 |
| long frames (>250 ms) | 2 (1361, 357) | 2 (1281, 322) | 2 (1164, 302) |

`renderer-ready`: 7035–7377 ms → **1672–1882 ms** (−~5.4 s, ~3.9–4.3× по-бързо).
`ready`: 7782–8103 ms → **2210–2475 ms**.
Long frames: 10–12 → **2**; вторият е ~300–360 ms (фонов лист), след него в 4 s игра няма
рамки >120 ms (smoke: desktop 101 rAF / 1 long frame 1233 ms в init-а; mobile 120 rAF / 1
long frame 917 ms; 0 console/page errors).

Остатъкът от init-а: `sprites-built` 869 → `chunks-baked` 1412 (~543 ms, `updateChunks`),
`first-frame` ~ +515 ms (pixi texture upload / първи кадър). `core-atlases` ~350 ms (hero +
близки врагове) и `extra-atlases` ~80 ms.

## Проверка

- `npx vitest run tests/unit-mask-chunked.test.ts` — 2/2 pass; наличните `boot-timeline`,
  `sprites`, `unit-animation`, `hero-gear-visuals`, `equipment-palette` — 38/38 pass.
- `npm run typecheck` — ok.
- `SITE_BASE='/' npm run build` — ok.
- `node tools/boot-probe.mjs --url "http://localhost:4173/?mission=ford&hero=warrior,m,medium" --runs 3` — таблицата горе.
- Визуален smoke (`%TEMP%/t044-smoke.mjs`): desktop 1280×720 и mobile 390×844; герой, HUD,
  терен, бой, loading screen скрит; 0 console/page errors. Снимки: `D:\downloads\t044-smoke\`.
  `desktop-start.png`, `mobile-portrait-start.png`, `desktop-play-settled.png`,
  `mobile-play-settled.png`.

## Рискове / непроверено

- Hero и близките 20 плочки врагове се чакат в init; далечните се появяват при приближаване
  (fallback спрайт до пристигане на листа). При много бързо телепортиране към далечна зона
  първият кадър там може да ползва fallback за ~0.3–0.6 s.
- `?crowd`/`?art=1`/`?artstress=1` и quality 0 пазят старото поведение (всички листове в init).
- Фоновият товар работи чрез `requestIdleCallback(…, { timeout: 400 })` — при натоварен
  main thread може да отнеме няколко секунди за далечни (неназовани на екрана) листове.
- Втори long frame ~300–360 ms остава при всеки фонов лист (decode + 4 layer canvas
  операции), но не е критичен и не е в init-а.
- Deploy e2e е дълъг (~18+ min) — статусът се проверява отделно след push.
