# ZONE-1 — Thornwick Outskirts: ферми

Дата: 02.01.2027 (Sofia) · DeepSeek · код commit `0b03ccb3` · CI/Deploy: виж края

## Какво е направено (само готови Muse спрайтове, без промяна по карта/куестове/логика/баланс)

- **Ферми:** двете сгради в `m01-outskirts` (129,68 и 129,98) вече са фермерски къщи/конюшня (`timberHouse` / `cottage` / `stable`), не руини.
- **Ниви:** около всяка ферма се рисуват 2 полета (западно и източно) с готовата `straw-floor` текстура, смесена с кал/чакъл (`cellTerrain` → `strawFloor` / `dirtMuddy` / `gravel`), с меките EDGE-1 преходи.
- **Кал и чакъл:** в Outskirts при `dirt` фракция ≥0.2 се добавят кални/чакълести петна, а пътните клетки смесват `dirtRoad` / `dirtMuddy` / `gravel`.
- **Огради, кладенци, каруци:** 30 декоративни пропа (визуални, `mapIndex: -1`):
  - до ферма (129,68): кладенец, каруца със сено, чували, бъчва, 5 огради отпред + 3 отстрани;
  - до ферма (129,98): кладенец, каруца, чували, щайга, 4 + 3 огради;
  - край входа на зоната (до спавна): кладенец, каруца, чували, бъчва, 3 огради.
- **Разпръснати фермерски детайли:** `treeForZone` за Outskirts добавя огради, каруци, чували и тръстика към дърветата (дъб/бор/бреза/мъртво дърво/храсти).
- `state().outskirts = { fields: 4 }` + e2e проверка.

## Променени файлове

- `src/iso-main.ts` — `strawFloor` в `TERRAIN_FILES`, `farmFields`, фермерски пропси в `buildProps`, `buildingForZone`/`treeForZone`/`cellTerrain` за `m01-outskirts`, `outskirts` в `state()`.
- `e2e/iso-main.spec.ts` — `outskirts.fields >= 4`.
- `docs/ZONE-1-REPORT.md` — този доклад.

## Проверки

- `npx tsc --noEmit` — 0; `biome` — 0 грешки; `npx vite build` — OK; `node tools/check-repo.mjs` — passed (в общия ZONE-0..2 пакет).
- `e2e/iso-main.spec.ts` — 4/4 passed (заедно със ZONE-0 и ZONE-2).
- Локално реален Chrome (production build): Outskirts ферми + полета, 0 console/page грешки.

## Живи скрийншоти (Deploy)

- `docs/screenshots/2027-01-02-zone1-outskirts.png` — Outskirts: ферми, ниви, огради, кладенец, каруца.

## CI / Deploy

- Код commit: `0b03ccb3` (в общия Deploy със ZONE-0 `8d07ce7e` и ZONE-2 `f547f08c`)
- CI: **53217294391** green
- Deploy: **53217294460** green (02.01.2027 ~02:12 Sofia)
