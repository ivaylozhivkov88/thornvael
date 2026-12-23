# Phase 2 — Greywood видим спрайт (2026-12-23)

## Диагноза
- „Greywood“ в играта е наемникът **Greywood Timber-Feller** (`merc-greywood-chopper`, act 1, Warrior).
  В града той е unit 1 в списъка на кръчмата (Thornwick / Thornwick Market), а след наемане се появява като
  спътник до героя; в squad бара се показва като `Greywood Timber-Feller`.
- В `market` и `act1-world` всички наемници в кръчмата са `hidden` team-0 unit-и. При init
  `resolveCoreArtId` им дава core атласи `warrior` / `archer` / `mage`, които се зареждат преди
  края на loading screen-а (`finishProgressiveLoading`) и временно се pin-ват.
- След 6 s `releasePreloadPins()` ги отpin-ва. `isCoreArtInUse()` гледаше само **нескрити** team-0
  unit-и, затова „чакащите в кръчмата“ атласи се смятаха за неизползвани и LRU VRAM мениджърът ги
  евиктваше. При наемане на Greywood `atlasByArt` вече нямаше `warrior` и sprite-ът оставаше
  `fallbackUnitTex` (синьото процедурно рицарче), докато атласът се сваля/композира отново на поискване.

## Поправка
- `src/render.ts` — `isCoreArtInUse()` вече пази core атласа и на скрити team-0 unit-и с `hp > 0`
  (наемници в кръчмата и резервни рекрути). Така `core:warrior` / `core:mage` остават резидентни и
  наемането ъпгрейдва sprite-а от fallback към реален `UnitSprite` още в първия draw, без презареждане.
- `tests/merc-atlas-vram.test.ts` — нов регресионен тест: preload + `releasePreloadPins()` при
  наситен VRAM бюджет със скрит наемник Warrior; атласът трябва да остане и наемането да не прави
  нов `UnitAtlas.load`. Тестът **пада** без поправката (атласът е евиктнат) и минава с нея.

## Живо доказателство (production build, Chrome headless, 1280×720, 0 console/page errors)
- Преди (без поправката): `docs/screenshots/phase2-greywood-before-fallback.png` — син fallback до героя,
  squad барът показва `Greywood Timber-F...`.
- След (с поправката):
  - `docs/screenshots/phase2-greywood-tavern.png` — кръчмата в Thornwick Market; Greywood е оферта #0.
  - `docs/screenshots/phase2-greywood-after-hire.png` — веднага след излизане от кръчмата: Greywood е
    реален `warrior` UnitSprite до героя (0 fallback).
  - `docs/screenshots/phase2-greywood-live.png` — в квадрата след движение.
- Проверка в браузъра: `unitArt(1)` = `{ unit: "warrior", fallback: false }` на 250 ms след излизане;
  `artMetrics().families.warrior === 1`; преди наемане (след 7 s) `warrior` и `mage` са в `loadedFamilies`.

## Проверки
- `npx vitest run tests/merc-atlas-vram.test.ts` → 3 passed.
- Целеви стари тестове (merc-follow, party-squad, sprites, unit-animation, unit-mask-chunked,
  render-warmup, render-webgl-context, thornwick-town, town, q17-town-pass, t036-warlord-mercs) →
  66 passed; `tests/sprites.test.ts` мина отделно 20/20 (60 s timeout флейк в общия run).
- `npx tsc --noEmit` → 0; `npx tsc --noEmit -p tsconfig.sw.json` → 0.
- `npx biome lint src/render.ts tests/merc-atlas-vram.test.ts` → 0 грешки.
- `npx vite build` → exit 0.
- `node tools/check-repo.mjs` → единствено 4-те нови PNG нямат provenance запис в `assets.json`
  (по указание `assets.json` / `chapter1-manifest.json` се пипат централно при интеграцията).

## Остава / за централната сесия
- Добави 4-те PNG в `assets.json` (и `public/chapter1-manifest.json` при нужда):
  `docs/screenshots/phase2-greywood-before-fallback.png`, `phase2-greywood-tavern.png`,
  `phase2-greywood-after-hire.png`, `phase2-greywood-live.png`.
- Commit само в клона `fix/phase2-greywood-sprite` (без push).
