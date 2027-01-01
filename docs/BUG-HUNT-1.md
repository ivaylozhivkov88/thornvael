# BUG-HUNT-1 — проход на Акт 1 в реален браузър (01.01.2027)

Метод: официален драйвер `tools/playtest-drive.mjs` (реален Chrome, production build през preview `http://127.0.0.1:5341/thornvael`, Normal, 50 мин., 39 убийства, 0 смърти, 4 нива) + преглед на `events.json`, `run.json`, `stdout.log` и 24 скрийншота; последващ 8-минутен debug пробег за потвърждение. Целта е само бъгове (без куест цели).

## Намерени бъгове

### BUG-1 (поправен) — предметът от `take` цел пада на авторската позиция на елита, не където е умрял

- **Възпроизвеждане:** `m01-outskirts`, маркиран юнит 36 (quill-fiend, „Briar Matron“) е на авторска позиция (191,85), но умира на (192.2,82.1) след бой. `stepZoneObjectives()` в `src/main.ts` спаунва торбата с Ford Ledger на `unit.x, unit.y` (191,85) — коментарът отгоре казва „Drop a `take` elite's quest item where it fell“. В живия пробег маркерът/етикетът „Ford Ledger“ остава на 3.5 плочки от трупа; играчът може да не намери предмета до маркера, а ботът, който търси торбата при трупа, увисва.
- **Причина:** `src/main.ts` `stepZoneObjectives()` използва `unit.x, unit.y` (авторски данни), а не позицията на умрелия юнит.
- **Поправка:** `takeUnitLastPos` карта по зона помни последната жива позиция на маркирания юнит (`sim.x[o.unit]/FP`, `sim.y[o.unit]/FP`) всеки quest tick; при смърт торбата пада там. При зареден save, в който юнитът вече е мъртъв (няма запазена позиция), остава авторският фолбек `unit.x, unit.y`.
- **Файл:** `src/main.ts` (само `stepZoneObjectives`).

### BUG-2 (поправен, тестов драйвер) — ботът блокира 10 минути на невзета торба и пропуска зоната

- **Възпроизвеждане:** `bughunt1` лог: `t=172971 objective_drop m01-outskirts`; след това `goal_slow ... at 193.1,87.8 (0.0t to goal) ... bag 0t` на всеки ~45 s от 231 s до 786 s, `stuck` ×13, после `zone_skipped: no progress for 10 min (clear)` и `zone_clear` за зоната липсва (4 от 5 зони).
- **Причина:** в `tools/playtest-drive.mjs` целта за `take` след смърт (`objective:<zone>:loot`) избира винаги най-близката до героя торба от `snapshot.loot`, без да изключва `skippedBags`; щом една торба не може да бъде вдигната (вдигната е 10 пъти безуспешно и е маркирана като пропусната), целта пак сочи нея и героят стои на място до 10-минутния guard.
- **Поправка:** целта избира не-пропусната торба, най-близка до позицията на умрелия юнит (`unitX/unitY`, с фолбек към маркера), а не до героя.
- **Файл:** `tools/playtest-drive.mjs` (блок за `objectiveGoal` при `dead && :loot`).

### Наблюдения без промяна (не са бъгове в играта)

- `quest blocked: sq59-two-pence-short` — страничната куест иска повече злато; нормално.
- `shop panel did not open` — опит за пазар извън работно време (нощни часове, магазинът е затворен до 07:00); нормално.
- `escort_failed: sq50-peat-spade-salvage (field-willow-deserter)` — ескортният NPC е умрял в бой; нормална механика.
- `m01-bluff`: Thornmaw the Ironroot (SU tier 5, HP 788 Normal) не е ангажиран от бота за 18.8 мин — същият проблем като Q8-5 (баланс/ниво, отделно от BUG-HUNT-1).
- `fps_stall` в лога — само headless SwiftShader; на реален GPU играта държи 60 fps (PERF-1).

## Проверка

- `npx tsc --noEmit` 0; `npx biome check src/main.ts tools/playtest-drive.mjs` чисто; `npx vitest run tests/hero.test.ts tests/loot.test.ts tests/zone-objectives.test.ts` 65/65; `node tools/check-repo.mjs` минава (17552 файла).
- **Жива проверка (Deploy 53063649099 green, commit 511bf2b8, CI 53063649069 green):** официалният драйвер срещу live build, реален Chrome, Normal, 8 мин — 29 kills, 0 deaths, Lv 4; `m01-outskirts`: `objective item picked (Slay Briar Matron and take the Ford Ledger)` → `objective done (take)` → `m01-outskirts taken after 13 kills` (3.6 мин, без 10-мин stuck/skip); след това m01-willows `taken (fetch objective)` за 2.4 мин; m01-ford започнат. Жива снимка: `docs/screenshots/2027-01-01-bughunt-outskirts-clear.png` + `assets.json`.
- **Забележка:** живият пробег срещна само визуален бъг в самия временен драйвер (твърде кратък timeout за първо зареждане на live build), не в играта; поправен само в локалното копие за проверка.

## Остава

- Продължаване на прохода в реалния браузър към следващите зони (m01-bluff → m01-warcamp → m02..m11) — след като Q8-5/Thornmaw бъде решен (баланс/ниво) или с отделни пробези по зони; нови бъгове се добавят тук и се поправят един по един.
