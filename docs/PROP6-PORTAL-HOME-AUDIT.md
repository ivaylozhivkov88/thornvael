# PROP6 — Portal home одит (Prophecia урок 6)

Дата: 2026-12-20 (Sofia) · Одитна задача без нова система, без нов UI и без нов арт.
Въпрос: има ли бърз път град ↔ поле и **обратно до точната точка** (waypoint/scroll)?

## Извод накратко

| Път | Статус | До колко точно |
|---|---|---|
| Waypoint fast travel (безплатен, от бутон `Waypoints`/`#btn-missions`) | **РАБОТИ на живо** в Акт 1 (stitched world) | До **waypoint точката** `(wp.x, wp.y)` или до spawn tile на мисията — не до точната последна позиция |
| Briefing/карта „Fast Travel via Waypoint“ | работи (код) | Страница/възел, не точна позиция |
| Town Portal (Scroll of Town Portal): поле → град → **точното място** обратно | **ЛИПСВА в реална игра** (кодът съществува, но е недостижим) | Логиката пази `(x, y)` и връща точно там, но няма как да се задейства |

Заключение: **има бърз път град ↔ поле (waypoint), но НЯМА работещ път „обратно до точната точка“**. Класическият D2-стил Town Portal цикъл е написан частично в `campaign-lifecycle.ts`, но е мъртъв за играча: свитъкът е неполучаем, а клавишната връзка липсва/противоречи на тоста.

## Доказателство от код

### 1) Какво работи — Waypoint fast travel
- `src/connected-world.ts:168-330` — `WaypointTravelModal` („Waypoint Network“): списък с unlock-нати world waypoints + град + отключени мисии за акта; без цена/злато.
- `src/campaign-lifecycle.ts:235-315` — `triggerWaypointTravel`:
  - world waypoint → `sim.place(hero, wp.x, wp.y)` + компанията около него, камера, fog, запис на `progress.node`, `syncNodeUrl` (`250-278`) — **in-place, без reload** в рамките на Акт 1;
  - campaign node в същия свят → `warpHeroTo(spawnTileForNode(...))` (`291-300`) — **spawn tile на мисията**, не последната позиция;
  - друг акт → page navigation с carryover (`302-308`).
- `src/worlds/act1-world.map.json` — 17 зони, 17 waypoints; при старт е активиран само `wp-town` (Thornwick, 28,22). Акт 1 кампания: 12 възела (11 мисии + 1 град).
- `src/shell/modals.ts:345-360` + `src/shell.ts:752-759` — „Fast Travel via Waypoint“ в briefing/картата за град или отключен waypoint (навигация до възела).
- Дребен бъг в `src/connected-world.ts:233-236`: `isTown = wp.id === "wp-town" || wp.name.toLowerCase().includes("thornwick")` прави `wp-m01-outskirts` („Thornwick Outskirts“, `activated: false`) винаги отключен и го показва като „(Town Hub)“ от първата минута (вижда се на скрийншота).

### 2) Какво липсва — Town Portal до точната точка
Логиката съществува:
- `src/campaign-lifecycle.ts:164-218` `castTownPortal`: иска `Scroll of Town Portal` в инвентара (`172-173`), харчи го (`184`), пази `crec.progress.townPortal = { zoneNodeId, map, x, y }` (`194-199`), праща в града (`205-216`).
- `src/campaign-lifecycle.ts:129-162` `returnThroughTownPortal`: в същия свят връща точно на `(tp.x, tp.y)` през `warpHeroTo` (`145-150`); при друг акт reload със `spawnX/spawnY` (`155-161`).
- `src/campaign.ts:32-37, 50, 76` — `townPortal` е част от `CampaignProgress` (default `null`), т.е. save съвместимостта е налице.

Но е недостижимо за играча:
1. **Няма източник на свитъка.** `Scroll of Town Portal` е само в `SPECIAL_ITEMS` (`src/sim/items.ts:57-83`, id 500 през `SPECIAL_ITEM_OFFSET` `:387`, `itemId` `:746-750`).
   - Магазините не го продават: `rollStock` (`src/sim/town.ts:1058-1087`) взима само `ITEMS` (items.json) + фиксирани Healing/Mana Draught; `SPECIAL_ITEMS` не се пускат.
   - Loot не го дава: от `SPECIAL_ITEMS` в loot влизат само Runes & Gems (`src/sim/hero.ts:2238`).
   - Начален инвентар: само оръжие + Healing/Mana Draught (`src/sim/hero.ts:713-715`).
   - Буквално търсене `Town Portal` в `public/data` и `src/data` → 0 попадения (няма куест/награда).
   - Единствената употреба е като консуматив в cube рецепта за un-socket (`src/sim/cube.ts:240-249`) — само sink, без source.
2. **Няма клавиш/бутон за играча.** `castTownPortal` се вика само от gamepad действие `town_portal` (`src/main.ts:3636-3637`; default в `src/gamepad.ts:103`, индекс 6 = L2+…). В `src/keybinds.ts` няма binding за портал; `T` отваря skills/spellbook (`src/input-controller.ts:483-486`), а тостът в града казва „Press [T] to return to the wilderness“ (`src/main.ts:7346-7349`) — противоречие. `returnThroughTownPortal` дори не е деструктуриран в `src/main.ts:1279-1286`.
3. **Клик върху свитък в инвентара не телепортира.** `useItem` за `Ik.Portal` само пуска event (`src/sim/hero.ts:904-905`) и харчи предмета (`takeItem`, `:935`); реалният cast е само в `castTownPortal`.
4. **Мъртъв legacy код.** `openTownPortal`/`useTownPortal` в `src/sim/script.ts:704-741` имат само тестове (`tests/arpg-act-systems.test.ts:113-158`), без live извикване. Sim registry `WaypointNode`/`canFastTravel` (`src/sim/ai/shrines-events.ts:67-95, 237-260`) също не е вързан към кампанийния UI.
5. **Точната позиция при waypoint липсва.** Waypoint връща на фиксирана точка/spawn tile; единственото пазене на точни `(x, y)` е мъртвият `townPortal` запис.

Бележка: `docs/ARPG-IMPROVEMENTS-QUEUE.md:11` вече има отворен ред `ARPG-P1-1 Town Portal поле -> град -> обратно на същото място` — одитът потвърждава, че той е реален и непокътнат.

## Жив тест (Playwright, vite dev :5183 от worktree, 1280×720, 0 console/page errors)

URL: `?mission=market&campaign=town-thornwick&hero=warrior,m,medium` (Акт 1 stitched world, град Thornwick).
- Старт: герой на tile `[28, 22]` (28.5, 22.5); инвентар ids `[44, 46]` = само Healing/Mana Draught (без свитък 500).
- Клик `Waypoints` (`#btn-missions`) → модал „Waypoint Network“, текст „Select an unlocked Waypoint to warp your company across Act 1:“, бутони:
  - `Thornwick (Town Hub) — Fast-Travel (28, 22)`
  - `Thornwick Outskirts (Town Hub) — Fast-Travel (66, 16)` (бъгът от `connected-world.ts:233-236`)
  - `Blood at the Ford — Travel to mission`
- Клик `Blood at the Ford` → герой на tile `[66, 21]`, URL `campaign=m01-blood-at-the-ford`, тост „Travelled to Blood at the Ford“.
- Отново `Waypoints` → клик `Thornwick (Town Hub)` → герой обратно на tile `[28, 22]`, URL `campaign=town-thornwick`, тост „Warped to Thornwick“.
- Доказателство: `docs/screenshots/prop6-waypoints.png` (прегледан; в `assets.json`), `node tools/make-manifest.mjs` (docs/screenshots не влиза в manifest).

## Вариант за Ивайло (без нова система, само да се съживи съществуващото)

**Вариант A (препоръчан, минимален): „Town Portal MVP върху готовия код“**
- Обхват: (1) източник на свитъка — фиксиран слот в градския магазин (напр. 80–150 злато, като potions в `rollStock`, `town.ts:1075-1078`) + по избор 1 стартов свитък; (2) клавиш/бутон за града — `T` в град при наличен `townPortal` **или** ясен HUD бутон „Return through Town Portal“ + да се поправи тостът да пише реалния клавиш; (3) клик върху свитък в инвентара да води към `castTownPortal` вместо VFX-only клона в `hero.ts:904`; (4) бонус 2 реда: `Thornwick Outskirts` да не се води „Town Hub“/отключен по подразбиране.
- Цена: ~30–60 мин агентска работа, 1 малък PR (3–5 файла: `town.ts`, `campaign-lifecycle.ts`/`main.ts`, `input-controller.ts`/`hero.ts`, `connected-world.ts`, тест). Зелен CI+Deploy като всеки друг.
- Рискове: пипа се вход/магазин/икономика; при cross-act reload пътят `spawnX/spawnY` трябва да се провери жив; да не се дублира с безплатния waypoint (свитъкът е консуматив, waypoint си остава безплатен); save compatibility е ОК (`townPortal` вече е в записа).

**Вариант B (само UX, ~15 мин):** бутон „Return through Town Portal“ в града при наличен `townPortal` + поправка на тоста `[T]`. Без източник на свитък обаче цикълът пак не може да стартира — сам по себе си не е пълен път.

**Вариант C (без свитъци):** waypoint да пази последната позиция в полето и да предлага „Return to last camp“. По-скъпо (пипа `CampaignProgress`, save/load, cross-act), по-рисково от A и не преизползва готовия `townPortal` код. Не се препоръчва.

**Препоръка:** пусни A като отделна задача (след „да“) — преизползва целия готов `castTownPortal`/`returnThroughTownPortal` код, най-малко нови редове и затваря `ARPG-P1-1`.
