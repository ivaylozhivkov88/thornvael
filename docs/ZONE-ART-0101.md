# ZONE-ART-0101 — Връзване на всички готови Muse листове от 01.01.2027 в изометричния слой

Дата: 01.01.2027 (Sofia) · DeepSeek · код commit `a78ed15b` · CI/Deploy: виж края на доклада
По изрично указание на Ивайло: „връзвай всичко готово“ (след одобрение на CAM-1).

## Какво е направено

От `docs/art-sheets-2027-01-01/*.webp.b64` (Muse с Gemini, магента #FF00FF) са декодирани, изрязани и почистени **42 изометрични пропа** и **4 безшевни текстури**:

- **camp-sheet** (9): `campTentLarge`, `campTentSmall`, `campPalisade`, `campFire`, `campBanner`, `campBarricade`, `campWeaponRack`, `campBarrels`, `campCrates`
- **burnt-sheet** (9): `burntHouse`, `burntTreeLarge`, `burntTreeSmall`, `burntBeams`, `burntAshLarge`, `burntAshSmall`, `burntFence`, `burntCart`, `burntBarrels`
- **temple-sheet** (10): `templeSarcophagus`, `templeStatue`, `templeColumn`, `templeBrokenColumn`, `templeArch`, `templeRubble`, `templeBrazier`, `templeTorch`, `templeSlab`, `templeBasin`
- **swamp-sheet** (6): `swampReeds`, `swampWillow`, `swampDock`, `swampLantern`, `swampLilies`, `swampLog`
- **rocky-sheet** (8): `rockyArch`, `rockyPeak`, `rockyRidge`, `rockyBoulderLarge`, `rockyBoulder`, `rockyPine`, `rockyTwistedPine`, `rockyOutcrop`
- **текстури** (4): `ash-seamless.webp`, `swamp-terrain.webp`, `rocky-terrain.webp`, `river-sand.webp`

Триминг: свързани компоненти след ерозия (за да се разделят близките спрайтове), изрязване по alpha bbox, премахване на целия магента ключ (външен и вътрешни дупки в знамена, решетки, арки, хралупи), глобален despill на остатъчния магента оттенък по ръбовете. Файловете са в `public/art/sprites/iso-0101/` (WebP с alpha) и `public/art/sprites/ground-tiles/`.

## Връзване в `src/iso-main.ts`

- `PROP_FILES`, `SPRITE_HEIGHT_H`, `BUILDING_HEIGHT` — новите пропси са добавени с мащаб по стандарта (герой 119px; дървета 3–4H; бъчви 0.35H; ограда 0.6H; скали ≤0.5H; сграда 2H; кула/колони 2–3H).
- `TERRAIN_FILES` + `cellTerrain` — тематични текстури по зони:
  - `m01-willows`, `m02` (Willows/Fen): блато `swampTerrain` + върби, тръстики, лилии, мъхести трупи, фенери, док;
  - `m01-ford`, `m08` (River/Alder Bridge): речен пясък `riverSand` по бреговете + тръстики/върби/док;
  - `m01-granary`, `m11` (Burned Granary/Ashbrook): пепел `ashSeamless` + изгорели къщи (като сграда 2H), изгорели дървета, греди, пепелни купчини, счупени огради, каруци, бъчви;
  - `m01-bluff`, `m05` (Bluff Ridge/Lantern Passage): скалист терен `rockyTerrain` + каменни арки, върхове, хребети, борове, криви борове, валуни; в m05 и фенери;
  - `m01-warcamp`, `m07` (War-Camp/Split Vanguard): шатри (големите сгради в зоната са `campTentLarge` 2.2H), колова ограда, барикади, знамена, огньове (топла светлина), оръжейни стойки, бъчви, щайги;
  - `m04`, `m10` (Sunken Sanctum/Undervault): саркофаг, статуя, колони, счупена колона, арка, руини, бразиери и факли (топла светлина), подови плочи, леген;
  - `m03`, `m06`, `m09` — скалисти борове/криви борове, трупи, барикади/щайги, каменни хребети/валуни.
- Явните `frame` обекти вече ползват новите спрайтове: `camp/palisade`, `camp/banner`, `camp/fire`, `camp/crates`, `camp/tent`, `camp/rack`, `bones/sarcophagus`, `bones/candles`, `bones/skullspike` (в храмови зони → счупена колона), `ruins/wall`, `ruins/arch`, `ruins/column-broken`, `rocks/*`, `highland/log`, `highland/standing-stone`, `highland/pine-a/b`, `highland/gorse`.
- Сградите без прозорци (`burntHouse`, `campTentLarge`, `ruinedHouse`) не получават фалшиви светлини от прозорци; огньовете/бразиерите/факлите/фенерите добавят топли точкови светлини.
- `state().art0101` — read-only брояч за тестове: `{ sprites: 42, textures: 4, props, used[] }`; `state().art` — `{ ready, total }` за живи проверки кога артът е зареден.

## Проверки

- `npx tsc --noEmit` — 0.
- `npx @biomejs/biome@2.6.8 lint src/iso-main.ts e2e/iso-main.spec.ts` — 0 грешки.
- `node tools/check-repo.mjs` — passed (17630 файла).
- `npx vite build` — успешен (manifest reverted).
- `e2e/iso-main.spec.ts` — **4/4 passed** (~58 s, реален Chrome): новият тест „Muse 01.01 sheets wired“ проверява 42 спрайта / 4 текстури и че петте тематични зони (willows/granary/temple/camp/bluff) рисуват своите спрайтове през реалната изо камера.
- `tests/art-packs.test.ts` + `tests/art-wave3.test.ts` — 11/11 passed (assets.json provenance).
- Локални проби в реален Chrome (production build): willows (28 нови пропа в кадър), granary (10), m04 (36), m07 (39), m11 (53), 0 console/page грешки.
- `assets.json`: 46 нови записа (`license: own`, source: Muse with Gemini art sheets 01.01.2027).

## Живи скрийншоти (Deploy)

- `docs/screenshots/2027-01-02-zone2-willows.png` — Willows: върби, тръстики, лилии, мъхест труп, фенер, блатен терен.
- `docs/screenshots/2027-01-02-zone4-burned-granary.png` — Burned Granary: пепел, изгорели дървета и къща.
- `docs/screenshots/2027-01-02-zone9-sunken-sanctum.png` — Sunken Sanctum: колони, арка, статуя, бразиер, саркофаг, плочи.
- `docs/screenshots/2027-01-02-zone12-split-vanguard.png` — Split Vanguard/War-Camp: шатри, колова ограда, барикади, знамена, огньове.
- `docs/screenshots/2027-01-02-zone5-bluff-ridge.png` — Bluff Ridge: скали, каменна арка, борове, криви борове, валуни.

## CI / Deploy

- Код commit: `a78ed15b`
- CI: **53197272838** green (validate)
- Deploy: **53197272817** green (build + e2e) — 01.01.2027 ~23:17 Sofia; живите снимки по-долу са от по-новия Deploy **53217294460** (`d45518d3`), който включва `a78ed15b`
