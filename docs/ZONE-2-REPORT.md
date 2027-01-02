# ZONE-2 — The Whispering Willows & Marshes: блата и мъгла

Дата: 02.01.2027 (Sofia) · DeepSeek · код commit `f547f08c` · CI/Deploy: виж края

## Какво е направено (само готови Muse спрайтове, без промяна по карта/куестове/логика/баланс)

- **Блата и вода:** `m01-willows` и `m02` (Fen) вече смесват `swampTerrain` с трева и кал; водните клетки са с меки EDGE-1 брегове, воден нюанс и shimmer.
- **Растителност и блатен декор:** върби (`swampWillow` 3.3–4H), тръстики (`swampReeds`), лилии (`swampLilies`), мъхести трупи (`swampLog`), дървени мостчета/докове (`swampDock` — нов дял ~7%), фенери (`swampLantern` с топла светлина), мъртви дървета, брези, храсти.
- **Мъгла:** нов слой `drawMist` — 16 бавно пълзящи меки мъглени кълба (радиални градиенти, alpha 0.06–0.10, скорост 6–13 px/s), рисувани в екрана над осветлението само когато камерата е в `m01-willows` или `m02`. Не пипа осветлението/логиката, само визуално.
- `state().mist` — read-only флаг; e2e проверява `mist === true` при камера във Willows.

## Променени файлове

- `src/iso-main.ts` — `drawMist`, `mist` в `lastDrawn`/`state()`, разширен willows `treeForZone` (dock, по-гъсти върби/тръстики/лилии/трупи/фенери).
- `e2e/iso-main.spec.ts` — `mist: true` за `m01-willows`.
- `docs/ZONE-2-REPORT.md` — този доклад.

## Проверки

- `npx tsc --noEmit` — 0; `biome` — 0 грешки; `npx vite build` — OK.
- `e2e/iso-main.spec.ts` — 4/4 passed (заедно със ZONE-0 и ZONE-1).
- Локално реален Chrome (production build): Willows върби/тръстики/лилии/док/фенер/мъгла, 0 console/page грешки.

## Живи скрийншоти (Deploy)

- `docs/screenshots/2027-01-02-zone2-willows.png` — Willows: блато, върби, тръстики, мостче, фенер, мъгла.

## CI / Deploy

- Код commit: `f547f08c` (в общия Deploy със ZONE-0 `8d07ce7e` и ZONE-1 `0b03ccb3`)
- CI: **53217294391** green
- Deploy: **53217294460** green (02.01.2027 ~02:12 Sofia)
