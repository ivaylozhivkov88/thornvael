# Act I — готовност за пълно изиграване (2026-12-04)

> Read-only одит. Нищо в `src/`, данните или тестовете не е променяно; единственият нов файл е този.
> Всички числа са измерени на `HEAD 64a3dc0`, не преписвани от старите одити.

## 1. Присъда

**УСЛОВНО ГОТОВ.** Act I може да се изиграе от създаване на герой до победа и отключен Act II, но **не по документацията**:
правила 1, 2 и 5 минават, правило 3 се проваля (стоката на магазина не се сменя в света), а правило 4 е частично
(7 от 22 квеста нямат дарител в играния град, 2 квеста стават невъзможни при пълно изчистване и нито един от
6-те написани Act I cutscene-а не се зарежда). Няма P0 блокер — актът се довършва.

- **P0: 0**
- **P1: 4**
- **P2: 7**

## 2. Правила

### Правило 1 — Нов герой: 0 злато, само обикновено оръжие за класа, 3 Health + 3 Mana — **PASS**
- `startState` дава точно едно нещо в екипировката — оръжие от `START_WEAPONS` — и две стекове отвари:
  `src/sim/hero.ts:474-502`, `START_WEAPONS` `:26-31`, `START_DRAUGHTS=3` `:33`.
- Измерено за **4 класа × 2 пола × 4 трудности = 32 комбинации**: инвентарът е точно 2 стека (Healing ×3,
  Mana ×3), `eq` има точно 1 незаета клетка и тя е `Slot.Weapon`, предметът е tier 1. Няма броня, шлем, пръстен,
  амулет, ботуши, ръкавици.
- Всички 8 стартови оръжия съществуват в `public/data/items.json`, всички са `tier 1`, `slot: weapon`;
  warrior-ските са `cls: warrior`, mage/necromancer — `cls: mage`, archer — `cls: both`
  (`src/sim/item-types.ts:18-20`, `kitCls`: 2→Warrior, 3→Mage).
- Златото е 0 при създаване (`combat.ts:137,197` — `Int32Array(4)`), трудността не пипа комплекта
  (`hero.ts:506-515` променя само foe HP: `FOE_PCT=[75,100,150,220]`).
- Уточнение: при **първото влизане в Thornwick** trigger-ът `purse` дава еднократно 300 злато
  (`act1-world.map.json`, trigger `purse`; `carryover.ts:67-76` го гаси при следващи посещения). Това е
  градската награда, не начален комплект — съответства на A1-07, но не е „0 злато“ след първата крачка.

### Правило 2 — Трудност X отключва X+1, носи skills/gold/items, прогрес по трудност, Save & Exit — **PASS (с уговорки)**
- Веригата: `nextDifficultyAfterVictory` (`src/flow.ts:120`) → `startNewGamePlusRecord` (`:123-145`) се вика само
  при победа на финал на кампания (`src/shell.ts:752-778`, `endingForCompletedNode`). При завършен Act I (m11)
  **не** се предлага NG+ — това е кампанийно, не Act I свойство.
- Носи се: `extractCarryover` пази целия `HeroState` (ниво, skill/use, spells, pack, eq), злато и item instances
  (`src/carryover.ts:29-58`); `startNewGamePlusRecord` сменя само `progress` и `hero.diff` (`flow.ts:126-144`).
- Прогрес по трудност: `Character.clearedDifficulties[]` и `ngPlusTier` (`src/characters.ts:30-31,145-152`).
  Уговорка: самият campaign прогрес е **един глобален запис** `RECORD_KEY='campaign'` (`flow.ts:29`,
  `campaignstore.ts`), т.е. няма паралелни сейва за Easy/Hard/Hell — NG+ рестартира прогресa на същия запис.
- Save & Exit: вързан е на паузата (`src/main.ts:2763-2766`) → `saveAndExit` (`src/campaign-lifecycle.ts:236-254`)
  → `saveAndExitRecord` мести node в градския hub, вдига `townVisits`, ротира `sessionSeed`
  (`src/flow.ts:157-202`) и пуска `./?menu=hub`. Герой, злато, предмети и quest state се записват.
- Трудността реално влиза в URL и в симулацията (`heroParam` `flow.ts:51-55`; `DIFFICULTY_KEYS`;
  `main.ts:5107` подава `crec.progress.difficulty`), т.е. старият дефект „Hell се губи“ е затворен.

### Правило 3 — Пазаруване при всяко връщане: сравнение, покупка само ако е по-добро, екипиране, 2–3 refresh-а — **FAIL**
- Сравнението с екипираното го има: `computeItemComparison` (`src/town.ts:84-...`) се рендира в магазина
  (`src/townui.ts:816-818`) и в геройския лист (`src/heroui.ts:259,508-560`). Покупка/продажба минават през
  `deal` и проверяват злато/място (`inv.length >= INV_MAX`).
- Екипирането работи: paperdoll с drag/drop и визуални слоеве (`src/paperdoll.ts:49+`, `heroui.ts:657-705`).
- **Refresh липсва.** `stockRolled[town]` се вдига при първото влизане и никога не се сваля
  (`src/sim/town.ts:111,503-508`); `TownOp` няма `refresh`/`restock`; `rollStock` се вика само оттам.
  Измерено: след `enter → leave → enter` стоката е **байт-идентична** (28 слота, вкл. след покупка).
- Съществуващият тест е вакуумен: `tests/town-economy.test.ts:46-75` твърди „refreshes on enter and on leave“,
  но проверява само че слот 0 (безкрайната отвара) е ≥ 0, което е вярно и без refresh.
- Стоката се сменя само при **ново влизане през hub-а** (нов `sim`, seed от `townSeed(1, townVisits)`), не при
  излизане/връщане в града на `act1-world`. По плана A1-68 („излез от града и влез отново“) това е същият sim →
  стоката е същата. Магазинът „умира“ след първото пазаруване за целия акт.

### Правило 4 — Hero → NPC → quests → rewards → цялата Act I линия → Act II — **FAIL (частично)**
Работещото: 22 квеста с по 3–6 стъпки; дарителите се проверяват по `unlocks_after` срещу реално завършени
nodes (`src/main.ts:4538-4542`); talk/turn-in/choice/fetch/escort минават през `SteppedQuestAdapter`
(`src/sidequests-adapter.ts:110-140,255-270,307-335`); наградите се дават през `reward` команда
(`src/sim/sim.ts:770-774`) и `grantSteppedQuestRewards`; зоните се броят по реално избити групи
(`src/main.ts:4448-4478`), `act1-cleared` иска 1017=0 и var 900=1; m11 отключва `town-redmarsh` и
`m12-redmarsh-border` (`public/data/campaign.json`), hub-ът сам превключва на Act II (`flow.ts` `hubActForRecord`);
`act-2` intro е вързан за m12 (`src/story.ts:62-69`). Act II се отключва — потвърдено и от `tests/act2-unlock.test.ts`.

Провалите:
1. **7 от 22 квеста нямат дарител в играния град.** `act1-world` town има 18 NPC записа, но само 4 с `id`
   (`npc-garrick-captain`, `npc-marta-alchemist`, `npc-hobb-smith`, `npc-fenwick-ferryman`); `field-*` няма нито
   един (grep в целия `act1-world.map.json`). `thornwick-market.map.json` има 31 NPC, 17 с `id`, вкл. всичките 13
   `field-*`. Засегнати: `sq49, sq50, sq52, sq53, sq54, sq-m07-frozen-survey, sq-m10-dwarven-paychest`
   (1510 XP, 875 злато). Те са достъпни само ако играчът влезе в града през hub node-а (`mission=thornwick-market`),
   не и в реалния playthrough, който започва и живее в `act1-world`.
2. **sq06 и sq26 стават невъзможни при пълно изчистване.** И двата искат cinderling убийства
   (`sq06: 3 + 5 fetch = 8`; `sq26: 4 + 4 = 8`), а всичките 18 cinderling са само в `m01-bluff` (група 1006).
   `sq06` се отключва след `m09`, `sq26` — след `m03`; по плана m01-bluff се чисти в A1-25, преди m02. След това
   семейството е изтребено и двата квеста остават висящи (не могат и да се изоставят).
   Същият капан заплашва `sq52` (cinder-shaman ×2, само в m01-bluff) и `sq54` (glasswing 6 от 8, само там),
   но те и без това са от липсващите дарители.
3. **Цялото Act I mission content е мъртво.** Runtime картата е `act1-world` (`flow.ts:43-45`), а
   `loadMissionContent` търси node по `n.map === map` (`src/missioncontent.ts:150-151`); нито един node няма
   `map: "act1-world"` (m01=ford, m04=sanctum, m11=m11). Измерено: `loadMissionContent("m11")` връща
   victory_epilogue, а `loadMissionContent("act1-world")` връща **null**. Следствиe: не се зареждат 6-те
   авторски cutscene-а (`cs-act1-sunken-ford-breach`, `-sanctum-reliquary`, `-alder-bridge-stand`,
   `-greywood-poacher-camp`, `-ashbrook-parley`, `-boundary-obelisk`), boss dialogue, mission texts и
   act-endings в самия акт. Intro-то `act-1` все пак се показва от shell-а при старт (`shell.ts:460-462`).

### Правило 5 — Level 8 при пълен clear с всички квестове, level 7 без — **PASS (много крехко)**
- Крива: `100 * level^1.8` (`src/sim/hero.ts:715-717`); L8 се достига при 10028 XP, L9 — при 14250.
- Измерено от картата и данните:
  - kill XP = **7065** (392 team-1 юнита; 15×tier×rank, `src/sim/combat.ts:1021-1027`; 12 boss-юнита с ×2/×4;
    morvessa tier 5). Без 11-те dormant в група 2: 6900.
  - mission `giveXp` = **1300** (11 зони).
  - max quest XP = **5840** (по едната страна на всеки choice; сумата на всички step rewards е 6680, но
    3 квеста имат по 2 взаимно изключващи се награди: sq01/sq02/sq25).
  - Общо **14205** → level 8 с **45 XP под level 9**; без квестове **8365** → level 7 (1663 XP под L8).
- Дефект в guard теста: `tests/act1-xp.test.ts:34-36` брои 15 XP на всеки team-1 юнит и `:76` сумира
  **top-level** `reward.xp`, който runtime-ът не дава. Тестът вижда 13020 XP, реалността е 14205 — разлика 1185.
  Заключението „level 8“ случайно съвпада, но тестът не може да хване overshoot към level 9.

## 3. Блокери

### P1

**P1-1 · Стоката на магазина не се сменя никога в рамките на Act I.**
- Симптом: след първото влизане в Shop стоката е същата до края на акта; „2–3 refresh-а“ от A1-68 не работи.
- Къде: `src/sim/town.ts:111` (`stockRolled`), `:503-508` (вдига се при enter, никога не се сваля), `:975`
  (`rollStock`), `TownOp` без refresh; `tests/town-economy.test.ts:46-75` (вакуумен тест).
- Доказателство: измерено — `enter → leave → enter` връща идентични 28 слота (вкл. след покупка).
- Минимална поправка: при `op:'leave'` на Shop слагай `stockRolled[town]=false` (или нов `refresh` op,
  осеян с `townSeed(1, townVisits + refreshes)`), плюс реален тест, който сравнява ≥ 3 не-отварни слота.

**P1-2 · Act I mission content не се зарежда: `act1-world` не е campaign map.**
- Симптом: няма mission intro/epilogue, нито един от 6-те Act I cutscene-а, boss dialogue и mission texts;
  победата разчита само на victory modal.
- Къде: `src/missioncontent.ts:150-151` (`nodes.find(n => n.map === map)`), `src/flow.ts:43-45`
  (`worldMapOf` връща `act1-world`), `src/main.ts:2460-2462`.
- Доказателство: `loadMissionContent('act1-world') === null`, `loadMissionContent('m11')` → epilogue;
  `campaign.json` няма node с `map: "act1-world"`.
- Минимална поправка: `loadMissionContent(map, nodeId?)` — при `act1-world` подай `campaignId` от URL-а
  (или зоната, в която е героят) и търси по `n.id`; за постоянно решение — един pseudo-node за света.

**P1-3 · 7 квеста са без дарител в играния свят.**
- Симптом: `sq49, sq50, sq52, sq53, sq54, sq-m07-frozen-survey, sq-m10-dwarven-paychest` не могат да се
  вземат в Thornwick на `act1-world` (1510 XP, 875 злато); виждат се само през `thornwick-market`.
- Къде: `src/worlds/act1-world.map.json` `towns[0].npcs` (18 записа, 4 `id`) срещу
  `src/missions/thornwick-market.map.json` `towns[0].npcs` (31 записа, 17 `id`); офертите са само по
  `n.id` (`src/main.ts:2631`), няма quest board.
- Доказателство: grep за `field-` в `act1-world.map.json` → 0 попадения; 7-те quest `giver` стойности са
  точно липсващите 7 `field-*`.
- Минимална поправка: копирай 13-те `field-*` записа (id/name/x/y/text) в `act1-world` town NPC списъка —
  координатите вече съществуват в market картата и градът е същият.

**P1-4 · sq06 и sq26 изискват изтребено семейство.**
- Симптом: и двата висят завинаги след пълно изчистване; играчът не може да ги завърши или изостави.
- Къде: `public/data/content/side-quests*.json` (`sq06` unlock `m09`, `sq26` unlock `m03`, и двата искат
  cinderling 8); `act1-world.map.json` група 1006 `m01-bluff` държи всичките 18 cinderling.
- Доказателство: разпределение по семейства — `cinderling` присъства само в m01-bluff; по плана A1-25
  зоната се чисти преди m02.
- Минимална поправка: смени целта на `sq26`/`sq06` на семейство с късни зони (напр. `bog-leech`/`ruin-mite`)
  или добави 8–10 cinderling в m08/m09 и ги обвържи с нов `enter` trigger.

### P2

**P2-1 · XP guard тестът мери грешни данни.** `tests/act1-xp.test.ts:34-36,76` — 15 XP/юнит и top-level
`reward.xp`; реалният бюджет е 14205, тестът вижда 13020. Минимално: ползвай `cb.tier`/`bossMods` и
`steps[].reward.xp` (max по choice), за да пази 45-те XP разлика до L9.

**P2-2 · Няма прогрес по трудност.** Един глобален `campaign` запис (`flow.ts:29`); `clearedDifficulties` е
само на героя (`characters.ts:30`). Ако се иска паралелен прогрес, ключът трябва да е `campaign:<diff>`.

**P2-3 · Act I → Act II transition слайдшоуто не тръгва от m11.** `last.node` е `campaignId` от URL-а
(обикновено m01), а `actTransitionForCompletedNode` гледа само това id (`shell.ts:787-799`). `act-2` intro
все пак се показва при влизане в m12 (`sequenceForNode`), т.е. разказът не се губи, но редът е сменен.

**P2-4 · Портретът не отваря екипировка.** Клик на squad портрет само селектира, двоен — центрира камерата
(`src/ui/squad-bar.ts:583,657-669`); екипирането е през HUD бутона „Hero“ → `heroUi` paperdoll
(`main.ts:2804`, `heroui.ts:657-705`). A1-70 очаква „върху портрета“ — или се сменя текстът, или се добавя
`onOpen` на портрета.

**P2-5 · Save & Exit без потвърждение.** Бутонът в паузата вика `saveAndExit` директно
(`main.ts:2763-2766`); системният одит вече го е маркирал. Един погрешен клик изхвърля от зоната.

**P2-6 · m02/m03/m04 са без family и без именовани босове.** Групи 1008/1009/1010 (60 юнита) нямат `family`;
Грок'тар, Мордред, Краг и Велен съществуват само в `doc.text` на зоните, не като юнити. Няма как да участват
в kill/fetch квестове и не могат да носят boss dialogue.

**P2-7 · Икономиката е много по-богата от плана.** Max quest злато = **3965** (+300 purse), а A1-51/A1-73
очакват ~1015 от квестове. Ъпгрейдите ще са лесни; кривата на трудността ще изглежда по-плоска от планираната.

## 4. Пропуски спрямо playthrough плана

1. **A1-11…A1-14 (първи quest оферти).** Планът очаква sq01 от Garrick веднага. Реално `sq01` има
   `unlocks_after: m01-blood-at-the-ford`; при първото влизане Garrick дава `sq51/s55`, Marta — `sq56`,
   Hobb — `sq57/s58` (5 квеста), Fenwick — нищо (sq04 чака m05, sq25 — m02). Т.е. първият разговор не води
   до sq01 и „6 quest-а от начало“ е заменено с 5 + верига.
2. **A1-25 (m01-bluff преди m02).** Точно това прави sq26/sq06 невъзможни (P1-4). Планът и данните си
   противоречат.
3. **A1-26/31/41/45 (именовани босове).** Grok'tar/Mordred/Krag/Velen нямат юнити; зоните са elite packs.
   Планът ги описва като реални срещи.
4. **A1-07/A1-16 (град).** Планът описва Thornwick с 4 NPC-та; реалният `act1-world` град има 18 NPC, но само
   4 с quest id, а A1-B2 разчита на пазаруване и ъпгрейди, които не се случват (P1-1).
5. **A1-51/A1-73 (икономика).** 300 + ~1015 очаквани срещу 300 + до 3965 реални (P2-7).
6. **A1-55/A1-56 (victory modal).** Victory copy-то вече е per-node (`tests/victory-copy.test.ts`), но
   mission epilogue-ът не се зарежда в света (P1-2), т.е. „NARRATIVE AFTERMATH“ идва само от victory modal.
7. **A1-65 (производителност при 284 врага).** Реалният свят е 416 юнита / 392 hostile — завишен обем спрямо
   плана; не е проверено на браузър (виж §7).

## 5. Проверено здраво

- **Стартов комплект**: 32/32 комбинации клас×пол×трудност — само tier-1 оръжие за класа, 3+3 отвари, 0 злато.
- **Кампанийна верига**: `campaign.json` 50 node-а, m01→m11, m11 отключва `town-redmarsh` + `m12`;
  `completeClearedZones` + `nodeForZone` картографират всяка зона към node; `act1-cleared` иска 1017=0 и var 900=1.
- **Quest runtime**: 22 playable Act I квеста, 3–6 стъпки, всички `giver`/talk/escort целти съществуват в
  `npcs.json`; 8-те референции към reward items се резолвват срещу 138-те unique-а; fetch брои по 1 на kill (не цялото число).
- **Escort**: `armedEscorts` изисква реален изход от safe zone; `field-ravenwatch-runner` вече е в
  `thornwick-market` (но не и в `act1-world`, виж P1-3).
- **Прогрес**: `completeClearedZones` не кредитира заключени node-ове и ги поема при следващо изчистване;
  `act1-cleared` се вдига само при 11/11; повторно завършване не дублира node.
- **Диалози**: `npc-dialogues.json` (219 записа) се рендира през `buildTownDialogue`/`openNodeDialogue`
  (`townui.ts:1176-1413`), с quest before/during/after и flag-ове; `tests/town-dialogue-nodes.test.ts` минава.
- **Cutscene данни**: 6 Act I скрипта са коректно оформени (m01/m04/m06/m08/m11×2) — проблемът е само
  зареждането им (P1-2).
- **Сейв**: формат 7, `towns`/`campaign`/`steppedQuests` се пазят; Save & Exit връща в hub с пълни HP/мана.
- **Автоматични проверки**: `npm run validate` → OK (112 квеста, 219 диалога, всички карти/wiki/act2/act3);
  `npx vitest run tests/act1` → 10 файла / 38 теста PASS; `tests/town-economy.test.ts` → 9 PASS (но вж. P1-1).

## 6. Метод

- Ръчно четене на `flow.ts`, `campaign.ts`, `campaign-lifecycle.ts`, `characters.ts`, `carryover.ts`,
  `missioncontent.ts`, `mission.ts`, `sim/town.ts`, `sim/hero.ts`, `sim/combat.ts`, `townui.ts`, `heroui.ts`,
  `paperdoll.ts`, `ui/squad-bar.ts`, `main.ts`, `shell.ts`, `story.ts`, `save.ts`.
- Измервания с Node върху JSON: `act1-world.map.json` (844×650, 17 зони, 416 юнита, 392 hostile, 20 тригера),
  `campaign.json`, `items.json`, `side-quests*.json`, `cutscene-scripts.json`.
- Изчисления: XP по `15×tier×rank`, max quest XP по choice, точни прагове `100*level^1.8`.
- 3 временни теста за измерване (стартов комплект; идентичност на стоката; `loadMissionContent`), изтрити след
  прогона; `git status` е чист освен предварително наличните `debug.log` и `tools/fit-champion.py`.
- Ограничение: без браузър не са проверени визуалните и входните слоеве (виж §7); всички твърдения за UI са
  от код + unit тестове, не от реален клик.

## 7. Изисква браузър (непроверено тук)

- Реален рендер на Shop comparison панела и на paperdoll слоевете след екипиране (A1-69/A1-70).
- Victory modal текст и ред на Act II transition слайдшоуто (P2-3).
- Реакция на 416 юнита / 17 зони на живо (FPS, phaseInGroup, звук) — старият план е калибриран за 284.
- Touch/mobile HUD, скрол на модалите, tooltips при задържане.
- Дали NPC-тата в `act1-world` града са визуално на същите места като в `thornwick-market` (координатите съвпадат
  в данните, но не и подредбата на 13-те липсващи `field-*`).
