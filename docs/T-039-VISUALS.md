# T-039 — Визуални: проверка и тестове (16.12 12:45)

- **V-05 мъгла/лъчи:** `src/atmosphere-layers.ts` (`AtmosphereLayers`) — паралакс мъгла + additive лъчи при зора/залез; `tests/t039-visuals.test.ts` инстанцира и обновява слоя за quality 0/1/2 без грешка. `src/render.ts` не е пипан.
- **V-01 трева / RB-08:** `src/grass-layer.ts` (`GrassLayer`) — back/front слоеве, вятър и отблъскване от героя, gated от quality/reducedMotion; тест за update при трите quality нива.
- **V-04 зима кръгове:** `src/atmosphere.ts` — `normalizeAtmosphereBiome('snow') === 'highlands'`, highlands конфигурация съдържа `snow` слоеве; `resolveRegionAtmosphere({weather:'fog'}, 'forest')` → `marsh`; тест.
- **Вода навсякъде:** `src/water-layer.ts` (`WaterLayer`) — shimmer/ripple за всяка `Terrain.Water` клетка в изгледа; тест с водна карта при quality 0/1/2.
- **S-03 светът помни / винетка/сенки:** флаговете и start-ефектите са налични от T-035 (`docs/T-035-*`), винетката и сенките са вградени в рендера; нови асети не са добавяни.
- **Скрийншоти:** локални кадри от 12:00 в `docs/screenshots/2026-12-16/` (01-hero, 02-doll-equipped, 03-town, 04-battle, 05-inventory; `report.json` — 0 page/console грешки). Папката е само локално доказателство (`.gitignore`).
- **Проверка:** `npx vitest run tests/t039-visuals.test.ts` — 2 passed; `npm run typecheck` 0; `biome` 0.
