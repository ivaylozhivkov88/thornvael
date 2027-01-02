# CAM-1 — Изометрична камера в главната игра за всички Акт 1 зони

Дата: 01.01.2027 (Sofia) · DeepSeek · код commit `0e472228` (върху `1d82d028`) · CI/Deploy: виж края на доклада
Статус: **DONE** (чака одобрение от Ивайло; СТОП след CAM-1)

## Подход

- Нов canvas-2D изометричен слой `src/iso-main.ts` (`IsoMainRenderer`) се рисува над работния Pixi canvas на главната игра (`#iso-world`, `position: fixed; inset: 0; z-index: 1; pointer-events: none`), така че HUD, въвеждане, звук и логика остават непроменени и продължават да работят върху живия `Sim` + `GameMap` + `loadedMission.doc`.
- Слоят чете само данни в реално време: `sim.units`, `sim.towns[].def.npcs`, `sim.map.objects[].destroyed`, `doc.objects[].frame`, `map.terrain`, `sim.questGoal`, `sim.loot`. Никакви промени по куестове, логика, баланс или карта-данни.
- Активен е само за зашития Акт 1 свят (зоните в `doc` съдържат `m01-outskirts`). Други карти/скирмиши остават в стария top-down Pixi изглед.
- `src/render.ts`: добавен `RenderViewAdapter` + `setViewAdapter`; публичните `pointScreen`, `pointScreenInto`, `toTile`, `viewTiles`, `unitScreen` делегират към iso слоя, добавен `tileScreen(tx, ty)`; `clamp()` се пропуска, докато iso адаптерът е активен (2:1 камерата вижда много по-малко плочки и центрира върху героя и до ръба на картата).
- `src/main.ts`: `syncIsoWorld()` + `drawIsoWorld(alpha)` в главния frame loop и preload draw; debug мостът `__game.tile` вече ползва `renderer.tileScreen`; `window.__isoMain.state()` е read-only hook за тестове/проверки.
- Математиката и арт константите са вградени локално в `src/iso-main.ts` (без внос от `iso-projection.ts`), защото общ chunk `assets/iso-*.js` се игнорира от service worker-а и чупеше офлайн презареждането на главната игра. След вграждането офлайн тестовете (`smoke` и `big-pass-journey` offline reload) минават.

## Проекция, мащаб, дълбочина, осветление

- **2:1 ромбове:** `CELL = 7` логически плочки на ромб 640×320 (`ISO_TILE_W=640`, `ISO_TILE_H=320`), `gridToIso(wx/7, wy/7)`; `isoZoom = clamp(renderer.zoom, 0.7, 2.4)`.
- **Стандарт за мащаб** (`HERO_FIGURE_PX = 276 * 0.432 = 119.23 px`): герой 119 px (1H), врата 1H, къща 2H = 238 px, кула 3H = 358 px, дърво 3–4H = 358–477 px, ограда 0.6H = 72 px, бъчва/варел 0.35H = 42 px.
- **Y-sort:** всички обекти (плочки, сгради, природа, NPC, врагове, герой, плячка, маркер) се сортират по дълбочина `gx + gy`.
- **Сенки:** меки елипсови сенки под героя, NPC, враговете, дърветата, сградите и предметите.
- **E5 осветление:** multiply винетка, центрирана на героя с радиус 2.5H = 298 px; адитивни топли точкови светлини от прозорци на сгради (мащабирани от 238 px референтни отмествания), лагерни огньове и фенери (броят им влиза в `state().lighting.warmLights`); топъл rim tint върху героя.
- **Терен:** на клетка от 7×7 проби се взема мнозинството от `map.terrain`; тематични текстури по зона (градски паваж, пепел около granary/ashbrook, потънали плочи, трева/камъни за bluff и т.н.), воден слой с трептене, нюанс за скала/блато.
- **Обекти:** от `doc.objects` (запазен `frame`, съобразен `map.objects[idx].destroyed`): дървета (дъб/бор/мъртво/бреза/храсти/папрат), сгради по зона; градските къщи са вързани по сортиран (y,x) ред към `TOWN_ROLES` (хан 2.4H, магазин 2H, параклис 2.6H, кула 3H, ковачница 2.2H, конюшня 1.8H, пекарна 2H, къща 2H и др.); `camp/palisade` → ограда 0.6H, `camp/banner` → табела 1H, `camp/fire` → фенер 0.8H + топла светлина, `camp/crates` → щайги, скали → mossyRock 0.5H, `highland/log` → паднало дърво и др.
- **Врагове:** готовите Muse спрайтове от `public/art/sprites/enemies-act1/b64/<name>-trimmed.png.b64` (16 семейства), лениво зареждани като data URL; непознати семейства през `FAMILY_ALIAS` или hash fallback; босове 1.75H, елитни 1.28H, нормални 1.04H; HP ленти за ранени/босове.
- **NPC:** от `sim.towns[].def.npcs` с `public/art/sprites/townsfolk-npcs/<role>-trimmed.webp` по име/ключова дума; имената се показват в радиус 7 плочки от героя.
- **Плячка и цел:** торби → `art/iso-p0/chest-trimmed.webp`, злато → процедурна точка; куест маркер пулсиращ пръстен + лъч от `questGoal`.

## Герой — важно уточнение

Единственият готов Muse изометричен герой е `archer-f` (`public/art/hero-classes/archer-f-idle.webp` + `-walk.webp`, 16 посоки, 8 walk кадъра, клетка 320, мащаб 0.432, baseline 306). За CAM-1 той е използван като placeholder за всички класове (скрийншотите и проверките са с `hero=archer%2Cf%2Ceasy`). Другите класове и зоновите сгради/пропси (палатки, докове, овъглени греди, олтари, колони, капани и т.н.) чакат готови Muse изо файлове за ZONE-0..ZONE-16.

## Променени файлове

- `src/iso-main.ts` (нов) — `IsoMainRenderer`, адаптер, `state()`, `window.__isoMain`.
- `src/render.ts` — `RenderViewAdapter`, `setViewAdapter`, делегиране на view математиката + `tileScreen`, пропускане на top-down `clamp()` при активен iso адаптер.
- `src/main.ts` — `syncIsoWorld()` / `drawIsoWorld()`, hook в frame loop и preload draw, `__game.tile` → `renderer.tileScreen`.
- `e2e/iso-main.spec.ts` (нов) — 3 теста: Thornwick (проекция/мащаб/състояние/view math), класически Mouse режим (реално нареждане за движение с десен клик върху изометричния под), Outskirts (врагове/пропси, 0 грешки).
- `docs/CAM-1-REPORT.md` — този доклад.

## Проверки (локално, production build)

- `npx tsc --noEmit` — 0 грешки.
- `npx biome check src/iso-main.ts src/render.ts src/main.ts e2e/iso-main.spec.ts` — чисто.
- `node tools/check-repo.mjs` — passed.
- `npx vite build` — успешен (с revert на `public/chapter1-manifest.json`).
- `e2e/iso-main.spec.ts` — 3/3 passed (~43 s, реален Chrome, `PW_CHANNEL=chrome`).
- Регресии: `e2e/smoke.spec.ts` offline reload — pass; `e2e/big-pass-journey.spec.ts` offline reload — pass; `e2e/savebackup.spec.ts` — 2/2 pass; широк локален пакет (briefing-intro, campaign-shell, hud-layout, smoke, big-pass-journey, combat-animation, keyboard, town-fidelity, savebackup, gs2-seeded-regression) — 44 passed, след поправката на офлайн chunk-а и трите паднали теста (offline reload ×2, savebackup timeout) минаха отделно.
- `npx vitest run` — 440 passed test files / 3365 passed теста; 20 failed са само timeout-и на тежки арт/manifest тестове в паралелния локален run (paket19/20/21, q151, sprites, hero-motion, offline manifest) — несвързани с CAM-1 и не пипат променените файлове; CI е зелен.
- Локално в реален Chrome (1280×720, GPU): град Thornwick — 0 console/page грешки, ~20 топли светлини, 23 NPC, 36 плочки, 57 пропса; Outskirts — 0 грешки, 12 врага, 49 плочки, 26 пропса.

## Живи скрийншоти (Deploy)

- `docs/screenshots/2027-01-02-cam1-town.png` — Thornwick в главната игра (изометричен град: параклис, паваж, NPC, фенери, щайги).
- `docs/screenshots/2027-01-02-cam1-outskirts.png` — Thornwick Outskirts в главната игра (изометрична гора/път, врагове, герой).

## CI / Deploy

- Код commit: `0e472228` (върху `0a094575`, rebased върху `origin/main` `1d82d028`, който включва новия Muse арт `55893294`: camp/burnt/temple/swamp/rocky листове + ash/swamp/rocky/sand текстури за ZONE задачите; `0e472228` маха само неизползван `MapDoc` import, който CI Biome 2.6.8 хвана)
- CI: **53170119832** green (validate)
- Deploy: **53170119896** green (build + e2e) — 01.01.2027 ~19:36 Sofia
- Живи снимки: от `https://ivaylozhivkov88.github.io/thornvael/` (Deploy **53217294460**, commit `d45518d3`, 02.01.2027 ~02:15 Sofia; виж `assets.json`). След `a78ed15b` листовете от 01.01 са вързани и се виждат в зоните си (снимки в `docs/ZONE-ART-0101.md` / `docs/ZONES-3-16-REPORT.md`).
