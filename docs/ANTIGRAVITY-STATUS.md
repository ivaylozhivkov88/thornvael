# ANTIGRAVITY — статус

Обновено: 2026-12-23 05:54 Sofia. Агент: Antigravity (`Gemini Helium Low`).

## P0 бъгове от `LIVE-PLAYTEST-MUSE-ACT1-FULL.md` (`5aaa92a4`) — **6/6 DONE**
- **P0 #1 — WebGL context loss около Thornmaw:** **DONE (`309c8120`)** — `src/render.ts:431-438` сваля `quality` до `0` при `onContextRestored` след `webglcontextlost`. `typecheck` **PASS**.
- **P0 #2 — Reload/save-load нулира Act 1 куестове:** **DONE (`978dcaa9`)** — `clearedZones?: string[]` в `SaveState` (`src/save.ts:44`), възстановява се в `announcedZones` (`src/main.ts:3355,6545`). **`59/59` PASS**, `typecheck` **PASS**.
- **P0 #3 — Death/Revive вместо тих телепорт:** **DONE (текущ commit)** — `src/main.ts:4283` при `e.type === 7 && e.el === 5` показва revive toast + `renderer.centerOn(e.x / FP, e.y / FP)`. `typecheck` **PASS**.
- **P0 #4 — `RMB Fire Bolt` + клавиш `1` potion:** **DONE (`1087a399`)** — `defaultRmb` проверява `casters(spell).length > 0` (`src/main.ts:1746`); `1–4` пият potions във всички режими (`src/input-controller.ts:406-409`). **`15/15` PASS**, `typecheck` **PASS**.
- **P0 #5 — Куест предмети (не се продават + видими без `ALT`):** **DONE (`c2e9ed24`)** — `src/townui.ts:684` (`s.item` / `keep: true`) и `src/loot-overlay.ts:217-226`. **`17/17` PASS**, `typecheck` **PASS**.
- **P0 #6 — Баланс *Thornmaw the Ironroot*:** **DONE (`c2e9ed24`)** — `dmgMult: 0.5` в `src/sim/super-uniques.ts`. **`14/14` PASS**, `typecheck` **PASS**.


## Стоп по квота 2026-12-23 06:20 (429, ресет ~4ч13м) — HEAD a8a0ecd0, tree чист

**Готово и пушнато:** P1-E badge, P1-D Lore modal ARIA, P0 #1 root cause (enemy/boss atlases в LRU VRAM + air filters off при quality 0), P0 #3 Death/Revive модал + killer/deaths (`hero-death-revive.test.ts`), P1 модали паузират sim, HUD z-index (`a8a0ecd0`).

**Недовършено (агентите паднаха преди да започнат/комитнат; продължи по ред след ресета):**
1. Fallback синьо рицарче: наети наемници (team 0) падат на `fallbackUnitTex` + 2 бели полупрозрачни квадрата на портата на Thornwick (`src/render.ts`).
2. UI подредба без застъпване: компас-капсулата `➤ ... · Nm` дублира `#objectives` (да стане малък бадж при тракера, z под всички панели, скрита при отворен панел/`#panel`); `#toast`, `#mission-dispatch` в отделни слотове; `#panel` z-index ~65; забит tooltip "Allocate Stat Point" след затваряне на sheet; zone banner vs Regroup; Grok Tar реплика от 143m.
3. Нова идея на Ивайло: mana буркан до life буркана; освободеното долу-дясно място за tooltips/toast елементите (чист екран).
4. Мащаби: къщи/кули/дървета по-малки от хората; героят гигант до NPC (питай/реши: NPC+сгради нагоре или героят ~75-80%); `!` над главата, не на лицето.
5. NPC рутини: ~35-50% ambient жители патрулират (детерминирано в renderer, пауза 5-10 с), квест-NPC остават на място + idle дишане.
6. Живият re-playtest (Quest 5 → Morvessa → Act 2-4) не е направен: build на 4206 (task-3429), нужен е нов browser агент.
7. Накрая: зелен CI+Deploy на един HEAD след качването на пакет 12.

## Нова задача (Muse, 2026-12-23 06:24): пакет 12 е качен цял — фази 41–44 от docs/ANTIGRAVITY-FINAL-QUEUE.md
Реда след ресета на квотата (след USER-FB от docs/USER-FEEDBACK-2026-12-23.md, които са приоритет):
1. git pull --rebase; провери docs/ivan-paket12/ (185 доклада) и public/art/paket12/*.webp.b64 (482 листа, 16 посоки). Muse: 462/462 magenta #FF00FF, 0/7392 празни клетки, SHA-256 съвпадат.
2. Декодирай .b64 -> .webp и ИЗТРИЙ b64 в СЪЩИЯ commit (иначе repo носи ~748 MB). Реж клетките, вържи 16 посоки: врагове/NPC/наемници/босове + герой каски/щитове.
3. Една група = един commit; скрийншоти на живо за всяка група; зелен CI+Deploy чифт на един HEAD.
4. Отбележи, НЕ финализирай: женски листове 143,144,158,159,160 и Matriarch Voss (чакат сверка с модела от Ивайло). Имената-чернови от задача 162 не са финални. Липси + 30 точки за пакет 13: доклад 164. Super-uniques само walk; elite афикси 16/40.
5. Не пипай арт моделите/paperdoll. Спри при ~3% лимит и запиши точката тук.

