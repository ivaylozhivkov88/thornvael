# A-06 + A-07 — Акт I се затваря зона по зона (2026-12-05)

Гейтове: G3, G7 · Статус: **код + тестове готови** · Не са пипани `tools/playtest-*.mjs`,
`src/playtest/bridge.ts`, `.planning/MASTER-QUEUE.md`.

## Проблемът

`act1-world` е един свят с 17 зони. Победата идваше само от два източника:

1. `sim.cb.alive[1] === 0` в `main.ts` — живи врагове в **целия свят** (441 юнита);
2. скрипт-тригер `act1-cleared` в картата — `groupSize 1017 == 0` + `variable 900` (влизане в m11).

`syncClearedZones()` вече имаше зонален път, но броеше само `zone.group` и **завършваше node
при първата изчистена зона**: m01 има 6 зони (`m01-outskirts` … `m01-warcamp`), така че
изчистването на една зона маркираше цяла m01 и отключваше m02 преждевременно. Нямаше и
съобщение/telemetry за отделна зона. `progress.node` стоеше на launch node-а (m01) завинаги.

## Какво е сменено

### `src/world-zones.ts` (нови чисти helper-и)

- `ZoneFoe` — `{ x, y, team, alive, hidden }`: `x/y` са **spawn** координатите (врагът остава
  към зоната, в която е поставен, дори да подгони героя през граница), `hidden` = dormant
  (фазиран) юнит, който още не е част от живия гарнизон.
- `tileInZone(zone, x, y)`.
- `zoneGarrison(zone, foes)` — видимите hostile юнити (team 1), чийто spawn е в зоната; мъртвите
  също се връщат, за да се чете „изчистена“.
- `clearedZoneIds(zones, foes)` — зона е изчистена, само ако **е имала** видим гарнизон и
  всичките му юнити са мъртви. Неизследвана зона (всичко още dormant) или градът не се броят.
- `clearedNodeIds(campaign, zones, cleared)` — mission node е готов само когато **всяка** негова
  зона в света е изчистена (m01 → 6 зони; m02–m11 → по 1). Връща ги в campaign ред, за да
  работи `completeClearedZones` веригата (m01 → m02 → …).

### `src/main.ts`

- `worldFoes()` — snapshot на `doc.units` + `sim.cb.hp`/`sim.hidden` (юнит извън `sim.count` се
  третира като hidden, за да не „изчисти“ зона преждевременно).
- `syncClearedZones()` пренаписана:
  - всяка новоизчистена зона дава `toast("Zone cleared: …")` + telemetry `zone_clear`
    (веднъж на сесия, `announcedZones`);
  - node се complete-ва само през `clearedNodeIds` (последната зона на мисията), после старият
    toast `Zone secured: <title> (n/11)` + `zone_clear` с прогреса + `saveRecord()`;
  - `completeClearedZones` пази заключените node-ове за по-късен pass — извънредно изчистена
    зона не чупи веригата.
- Hook за `progress.node` (в 500 ms зоналния блок, до `announceZone`): когато героят влезе в
  зона, чийто mission node е отключен, `crec.progress.node` (и `crec.carry.progress`) се
  премества на него и се записва. Така Save & Exit, hub-ът и result екранът виждат правилния
  node, а не launch m01.
- `victoryCtx().resolvedNodeId` — подава зоната под героя към victory екрана.

### `src/victory-screen.ts`

- Нов optional `resolvedNodeId` в `VictoryScreenContext`; копито, `endingForCompletedNode` и
  `canReturnToTown` гледат него вместо launch `campaignId` (m01). За m11 → „Ashbrook Retreat“
  copy, без фалшив ending.

### `src/campaign-lifecycle.ts` (`endNode`)

- `act1Finale` = победа, `finishedNodeId` е m11, `act1-cleared` е вдигнат → след записа
  `location.assign('./?menu=hub')` вместо зареждане на Thornwick. Hub-ът отваря Акт II
  (`hubActForRecord`: 11/11 + m12 отключен) и показва прогреса (G7).
- Останалите победи и целият m01 път са непокътнати; fallback-ът „0 врагове в целия свят“ и
  скрипт-тригерът на m11 остават.

## Къде е hook-ът

- Зонален win: `src/main.ts` → `questKills()` → `syncClearedZones()` (вика се на всеки
  `updateStats`, ~125 ms, извън град и извън `outcome`).
- Текущ node: `src/main.ts`, 500 ms зоналният блок (`announceZone`), преди quest goal.
- Финал/Акт II: `src/campaign-lifecycle.ts` `endNode()`; флагът `act1-cleared` идва от
  `completeNode` в `src/campaign.ts` (всичките 11 mission node-а completed), не от нов код.

## Тестове

Нов `tests/act1-zone-clear.test.ts` (реален `campaign.json` + реален `act1-world.map.json`):

1. изчистена една зона → `clearedZoneIds` съдържа само нея, `clearedNodeIds` е празно,
   `completed`/`actProgress` не мърдат, m02 остава заключен;
2. неизследвана зона (dormant гарнизон) не се брои за изчистена; градът също;
3. m01 се complete-ва само след 6-ата зона → m02 се отключва; m02 → m03 веднага;
4. изчистена m05 при заключен node се пази, без да се маркира;
5. m11: всички мъртви без Morvessa → няма `act1-cleared`, няма m12/town-redmarsh;
6. Morvessa мъртва → m11 completed, `act1-cleared`, m12 + town-redmarsh отключени;
7. победата минава и през `afterMission` (idempotent, без дублиран m11);
8. преждевременна смърт (`afterMission(false)`) и `saveAndExitRecord` **не** вдигат флага.

Пуснато:

- `npx vitest run` на `act1-*`, `campaign*`, `act-transitions`, `flow`, `act-worlds`,
  `ending-slides`, `act2-unlock`, `world-zones`, `one-map-per-act` → **31 файла / 338 теста**;
- `npx tsc --noEmit` → чисто;
- `npm run validate` → OK (103 куеста, 236 диалога, всички карти).

## Какво остава

- **Живият run (G2/G3)**: кодът е готов, но трябва playtest до m11, за да се види, че 17-те зони
  се затварят и че victory екранът на m11 води до hub с Акт II. Playtest инструментите
  (`tools/playtest-*.mjs`, `src/playtest/bridge.ts`) са на другия агент — ако трябва нов
  snapshot-поле (напр. `completedZones`), той се добавя там, не тук.
- **Act II intro cutscene**: `endNode` връща директно в hub и `last` остава `null`, така че
  result-екранът/преходната сцена не се показват след финала. Ако искаме `act-2` cutscene,
  решението е в `shell.ts` (показване при влизане в m12 — `sequenceForNode('m12-…')` вече
  съществува), извън обхвата на A-06/A-07.
- **Per-zone journal ред**: journal-ът ползва `zoneHunt` и сам превключва на следващата зона с
  живи врагове; отделен „cleared zones“ списък в journal-а не е добавян.
