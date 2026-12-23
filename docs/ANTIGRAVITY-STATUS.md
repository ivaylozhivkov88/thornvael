# ANTIGRAVITY — статус

Обновено: 2026-12-23 05:54 Sofia. Агент: Antigravity (`Gemini Helium Low`).

## P0 бъгове от `LIVE-PLAYTEST-MUSE-ACT1-FULL.md` (`5aaa92a4`) — **6/6 DONE**
- **P0 #1 — WebGL context loss около Thornmaw:** **DONE (`309c8120`)** — `src/render.ts:431-438` сваля `quality` до `0` при `onContextRestored` след `webglcontextlost`. `typecheck` **PASS**.
- **P0 #2 — Reload/save-load нулира Act 1 куестове:** **DONE (`978dcaa9`)** — `clearedZones?: string[]` в `SaveState` (`src/save.ts:44`), възстановява се в `announcedZones` (`src/main.ts:3355,6545`). **`59/59` PASS**, `typecheck` **PASS**.
- **P0 #3 — Death/Revive вместо тих телепорт:** **DONE (текущ commit)** — `src/main.ts:4283` при `e.type === 7 && e.el === 5` показва revive toast + `renderer.centerOn(e.x / FP, e.y / FP)`. `typecheck` **PASS**.
- **P0 #4 — `RMB Fire Bolt` + клавиш `1` potion:** **DONE (`1087a399`)** — `defaultRmb` проверява `casters(spell).length > 0` (`src/main.ts:1746`); `1–4` пият potions във всички режими (`src/input-controller.ts:406-409`). **`15/15` PASS**, `typecheck` **PASS**.
- **P0 #5 — Куест предмети (не се продават + видими без `ALT`):** **DONE (`c2e9ed24`)** — `src/townui.ts:684` (`s.item` / `keep: true`) и `src/loot-overlay.ts:217-226`. **`17/17` PASS**, `typecheck` **PASS**.
- **P0 #6 — Баланс *Thornmaw the Ironroot*:** **DONE (`c2e9ed24`)** — `dmgMult: 0.5` в `src/sim/super-uniques.ts`. **`14/14` PASS**, `typecheck` **PASS**.
