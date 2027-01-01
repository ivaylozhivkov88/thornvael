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

### BUG-3 (поправен, тестов драйвер) — задържан WASD отменя click-pickup на торба под краката → 10 мин стоене на място

- **Възпроизвеждане:** `node-drive m03` (директен старт на m03, после кампанията отвежда в m01-outskirts): quill-fiend (unit 36) умира на (189.96,86.19), Ford Ledger пада там; героят застава на 0.0t от торбата (190.0,86.2), `goal_slow ... (0.0t to goal); bag 0t` на всеки ~45 s, `stuck` ×5, после `nav_failed:objective:m01-outskirts:loot`. Същото и в `m04` пробег (190.9,84.9, bag 0t) и в първия `bughunt1` пробег (193.1,87.8, bag 0t).
- **Причина:** драйверът вика `pickupLoot` (ред за вдигане), но ако в `botInput` има задържана WASD клавишна посока (мозъкът още натиска към леко разминаваща се цел), играта всяки тик пуска move ордер, който презаписва `Ord.Pickup` преди `pickBag` да се изпълни. Диагностиката с временен PICKDBG лог потвърди: когато `pickBag` се извика, `addItem` връща 0 (не е Full/Heavy); в заседналите пробеги `pickBag` изобщо не се извиква.
- **Поправка:** преди `pickupLoot` драйверът пуска `setKeys({})` + 140 ms пауза, а след нареждането — 160 ms, за да обработи симулацията вдигането, преди да прати ново движение.
- **Файл:** `tools/playtest-drive.mjs` (pickup блок).
- **Резултат след поправката:** `m03` и `m04` пробези (6 мин): `stalls 0`, Ford Ledger вдигнат и `objective done (take)`; после m05..m11 пробези: `stalls 0` навсякъде.

### Наблюдения без промяна (не са бъгове в играта)

- `quest blocked: sq59-two-pence-short` — страничната куест иска повече злато; нормално.
- `shop panel did not open` — опит за пазар извън работно време (нощни часове, магазинът е затворен до 07:00); нормално.
- `escort_failed: sq50-peat-spade-salvage (field-willow-deserter)` — ескортният NPC е умрял в бой; нормална механика.
- `m01-bluff`: Thornmaw the Ironroot (SU tier 5, HP 788 Normal) не е ангажиран от бота за 18.8 мин — същият проблем като Q8-5 (баланс/ниво, отделно от BUG-HUNT-1).
- `fps_stall` в лога — само headless SwiftShader; на реален GPU играта държи 60 fps (PERF-1).

## Проверка

- `npx tsc --noEmit` 0; `npx biome check tools/playtest-drive.mjs` чисто; `node tools/check-repo.mjs` минава.
- **Жива проверка на BUG-1/BUG-2 (Deploy 53063649099 green, commit 511bf2b8, CI 53063649069 green):** официалният драйвер срещу live build, реален Chrome, Normal, 8 мин — 29 kills, 0 deaths, Lv 4; `m01-outskirts`: `objective item picked` → `objective done (take)` → `m01-outskirts taken after 13 kills` (3.6 мин); m01-willows взета за 2.4 мин; m01-ford започнат. Жива снимка: `docs/screenshots/2027-01-01-bughunt-outskirts-clear.png` + `assets.json`.
- **BUG-3 проверка (локален production build, реален Chrome, GPU):** m03 (fix1): 21 kills, 0 deaths, **0 stalls**, m01-outskirts `done+picked`; m04 (fix1): 18 kills, 0 deaths, **0 stalls**, m04 `done+picked` + m01-outskirts `done+picked`.
- **Deploy на BUG-3:** commit `068d852b` — CI **53093261463** green, Deploy **53093261549** green. Промяната е само в тестовия драйвер + документация (без промяна в играта), затова live-проверка на gameplay не е приложима; локалната проверка е върху същия production build (`npx vite build`).

## Zone sweep m02..m11 (реален Chrome, production build, 01.01.2027 06:05–07:14 Sofia)

Директен старт на всеки mission node (`?mission=act1-world&campaign=<node>&hero=warrior,m,medium&char=<fresh>&playtest=1`), зареждане, dismiss на интро/Field Decision, snapshot + 6-минутен пробег с официалния драйвер (директно стартиране на node; кампанията след ~0.3–0.5 мин пренасочва към началото m01, затова дълбокото игране на m02..m11 иска отключен прогрес).

| Node | Zone | Hero spawn | Цел (objective) | Pop (living/total) | 6-мин пробег | Грешки |
|---|---|---|---|---|---|---|
| m02-whispers-in-the-fen | m02 | 349.5,424.5 | fetch Take the Fen Lantern (320,401) | 20/20 | 27 kills, 0 deaths, 0 stalls; m02 obj done+picked | 0 |
| m03-nightfall-at-ravenwatch | m03 | 257.4,425.2 | take Slay Bell-Warden + Ravenwatch Key (unit 165) | 25/25 | 16–21 kills, 0 deaths; m01-outskirts obj done+picked (след BUG-3: 0 stalls) | 0 |
| m04-the-sunken-sanctum | m04 | 157.5,425.5 | fetch Take the Sunken Signet (140,430) | 15/15 | 17–18 kills, 0 deaths, 0 stalls; m04 obj done+picked | 0 |
| m05-lantern-passage | m05 | 86.4,415.4 | fetch Take the Lantern Passage Scroll (58,437) | 12/12 | 21 kills, 0 deaths, 0 stalls | 0 |
| m06-greywood-supply | m06 | 71.5,557.5 | su Slay Malgath, Chanter of the Pyre (unit 205) | 15/15 | 19 kills, 0 deaths, 0 stalls; engaged | 0 |
| m07-split-vanguard | m07 | 114.5,585.5 | take Slay Vanguard Captain + Split Orders (unit 218) | 14/14 | 22 kills, 0 deaths, 0 stalls; engaged | 0 |
| m08-alder-bridge | m08 | 188.5,585.5 | fetch Take the Alder Bridge Ward (228,583) | 34/34 | 18 kills, 0 deaths, 0 stalls; m08 obj done+picked | 0 |
| m09-ironhide-hunt | m09 | 262.5,585.5 | boss Slay Krag Ironhide (unit 237) | 61/61 | 22 kills, 0 deaths, 0 stalls | 0 |
| m10-undervault-links | m10 | 340.5,585.5 | fetch Take the Undervault Seal (357,582) | 24/24 | 21 kills, 0 deaths, 0 stalls; m10 obj done+picked | 0 |
| m11-ashbrook-retreat | m11 | 414.5,585.5 | boss Slay Morvessa, Widow of Ashbrook (unit 286) | 36/36 | 24 kills, 0 deaths, 0 stalls | 0 |

- Общо 16 пробега: 0 page/console errors (stderr празен), 0 смърти; всички зони зареждат с реални обекти, популация и цели; m04 стартира с Field Decision (2 избора) — нормално.
- Странични наблюдения: `escort_failed: sq50-peat-spade-salvage` (NPC умира при ескорт — нормална механика), `quest blocked` за sq51/sq59/sq62 (липсващи условия/злато), `shop panel did not open` при нощни часове (магазинът е затворен до 07:00) — не са бъгове.
- **Забележка за директния старт:** при `campaign=<m02..m11>` героят се появява в този node, но след интрото кампанията го пренасочва към town-thornwick → m01; това е поведение на URL параметъра, не на нормален играч (отключване става последователно).

## Остава

- **Q8-5 / Thornmaw (m01-bluff):** на Normal Lv 4 ботът не ангажира/не убива SU tier 5 (HP 788 Normal / 591 Easy); нужно е решение от Ивайло (Lv 5–6 преди Bluff / по-нисък Easy HP / по-мек stone_skin) преди Quest 5 и цялата последователна кампания m01-bluff → m01-warcamp → m02..m11.
- **BUG-HUNT-1** остава IN PROGRESS: дълбок проход на m01-bluff/m01-warcamp и на m02..m11 в реална последователна игра (след Q8-5); нови бъгове се добавят тук и се поправят един по един.
