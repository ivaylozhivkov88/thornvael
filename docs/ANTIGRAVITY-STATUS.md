# ANTIGRAVITY — статус

Обновено: 2026-12-23 05:52 Sofia. Агент: Antigravity (`Gemini Helium Low`).

## P0 бъгове от `LIVE-PLAYTEST-MUSE-ACT1-FULL.md` (`5aaa92a4`)
- **P0 #1 — WebGL context loss около Thornmaw:** **DONE (`309c8120`)** — `src/render.ts:431-438` сваля `quality` до `0` при `onContextRestored` след `webglcontextlost`, спирайки цикъла от повторни shader/filter сривове. `typecheck` **PASS**.
- **P0 #2 — Reload/save-load нулира Act 1 куестове:** **DONE (`978dcaa9`)** — `clearedZones?: string[]` в `SaveState` (`src/save.ts:44`), записва се и се възстановява в `announcedZones` (`src/main.ts:3355,6545`). **`3/3` файла, `59/59` теста PASS (`1.45s`)**, `typecheck` **PASS**.
- **P0 #3 — Death/Revive екран вместо тих телепорт:** **IN PROGRESS (root cause готов `bfcb56b3`)** — `src/sim/combat.ts:945-952` вика `respawnHero(sim)` (`src/sim/hero.ts:1030-1081`), което емитва `cb.emit(7, rx, ry, cb.hpMax[id], 5)`. Следва UI toast/modal + `renderer.centerOn(...)` в `src/main.ts`.
- **P0 #4 — `RMB Fire Bolt` + клавиш `1` potion:** **DONE (`1087a399`)** — `defaultRmb` проверява `casters(spell).length > 0` (`src/main.ts:1746`); `matchesPotion` разрешава `1–4` за potions във всички режими (`src/input-controller.ts:406-409`). **`2/2` файла, `15/15` теста PASS (`331ms`)**, `typecheck` **PASS**.
- **P0 #5 — Куест предмети (не се продават + видими без `ALT`):** **DONE (`c2e9ed24`)** — `src/townui.ts:684` (`s.item` / `keep: true`) и `src/loot-overlay.ts:217-226`. **`2/2` файла, `17/17` теста PASS (`2.18s`)**, `typecheck` **PASS**.
- **P0 #6 — Баланс *Thornmaw the Ironroot*:** **DONE (`c2e9ed24`)** — `dmgMult: 0.5` в `src/sim/super-uniques.ts:58,139,631`. **`3/3` файла, `14/14` теста PASS (`798ms`)**, `typecheck` **PASS**.

## Следваща стъпка
- **P0 #3:** добави Death/Revive прозорец / центриране на камерата при `cb.emit(7, rx, ry, cb.hpMax[id], 5)` в `src/main.ts`, тестове, commit и push.
