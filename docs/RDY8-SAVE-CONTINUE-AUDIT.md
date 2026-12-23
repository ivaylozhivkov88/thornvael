# RDY8 — Save / Continue / Select Hero одит и поправки

Дата: 23.12.2026 ~00:10–01:15 Sofia. Източник: `docs/RDY8-IVAN-REPORT.md`, `FULL-ORDER-2112.md` STEP 2.

## 1. Диагноза (преди фикса)

| # | Какво се виждаше | Причина в кода |
|---|---|---|
| 1 | Select A → Continue зарежда B; списъкът показва Level 1 вместо реалното ниво | Един глобален autosave слот `auto` без `characterId`; `src/shell.ts` менюто правеше `go('./?load=auto')` независимо от избрания герой. `src/shell.ts` `deleteSave(AUTO)` търкаше общия слот. `CampaignRecord` нямаше собственик. |
| 2 | Level 1 в списъка (RDY8A) | `saveCharacter`/`persistChar` се вика само при изход/край на възел; `autosave` не обновяваше `characters` кеша. `applyCharacterUpdate` правеше `level: h.level ?? 1` (липсващо ниво връща 1). |
| 3 | `The database connection is closing`; Saves списък празен при налични слотове | `src/savedb.ts` кешираше `opening` promise завинаги — нямаше `onclose`/`onversionchange` и `opening` не се чистеше; нямаше reopen+retry при closing грешка. `SaveUi.render` при грешка на `listSaves()` пак стигаше до `S.save.empty` („No saves yet.“). |
| 4 | Autosave тихо губи прогрес | `SaveUi.autosave()` правеше само един опит със стария capture. |
| 5 | Saves диалогът не паузира симулацията | Главният цикъл в `src/main.ts` проверяваше само `hidden`/`userPause`; `saveUi.open` не влизаше в условието за стъпване на симулацията. |
| 6 | „A Moment on the Road“ пак се показва; +300 злато при Continue/resume | `shownZoneEvents` беше само в паметта на страницата; нямаше персистентен флаг в campaign progress и нямаше claim guard при избор на ефект → след reload/Continue събитието се предлагаше и плащаше отново. |
| 7 | Heating Draught променя Greater на hotbar 3 | `getBeltPotions` деляше „Greater“ по `def.heal > 60`, а Healing Draught е `heal: 65` → влизаше в Greater слота; после `greaterId < 0 → greaterId = healId` огледално копираше броя. `drinkBelt(3)` също fallback-ваше към Healing Draught. |
| 8 | HUD „Hero“ / „Lvl 1“ по време на интро диалога | `hud-hero-name`/`hud-hero-lvl` се обновяваха само при `sim.hero` (създаден след briefing-а). |
| 9 | Manual save toast | Вече съществуваше `S.save.saved` + `sfx_game_save`; добавена е явна проверка в P0 теста. |

## 2. Промени по точки

1. **Идентичност (1)** — `src/save.ts`: `SaveState.characterId?` + валидация в `migrateSave`; `src/flow.ts`: `CampaignRecord.characterId?` (+ валидация в `campaignSnapshot`). `src/savedb.ts`: `autoSlotFor(id)` → `auto:<characterId>` (без id остава legacy `auto`), `autoPrevSlotFor`, `isAutoSlot`, `isAutoPrevSlot`, `deleteAutoSave`, ротация на `auto-prev:<id>`, `listSaves` маркира `auto`/`legacy`/`characterId`. `src/saveui.ts`: `characterId` в capture/слота. `src/continue-flow.ts`: чист `decideContinue(...)` — за избран герой зарежда само неговия `auto:<id>` слот; чужд/нечий autosave или legacy `auto` без `characterId` се **отказва с ясно съобщение** (`S.save.legacyAuto` / `S.save.otherHero` / `S.save.legacyRecord`), не се зарежда тихомълком; legacy слотът остава видим в Saves за явно Load. `src/shell.ts`: per-hero auto refresh, notice при отказ, записва `rec.characterId`, трие само своя auto слот; `src/campaign-lifecycle.ts`: `autoSlot()` за изтриване на правилния слот; `src/main.ts`: `activeChar` се резолвва от `save.state.characterId` при `?load=`, тагва записи, подава `characterId` към SaveUi.
2. **Level cache (2)** — `src/characters.ts`: `validCharacterLevel`, `characterLevel`, `nextCachedLevel`, `refreshCharacterLevel`; `listCharacters` нормализира нивото от `hero.level`/кеша; `applyCharacterUpdate` при липсващо ниво пази предишния кеш вместо 1. `src/main.ts` `SaveUi.onSaved` вика `refreshCharacterLevel` при всеки успешен autosave/manual save.
3. **IndexedDB (3)** — `src/savedb.ts`: `onclose`/`onversionchange` чистят кеширания `opening`; `withDb()` при `The database connection is closing`/`InvalidStateError`/transaction грешка чисти кеша и прави **един** reopen+retry; всички операции (`run`, `putAutoSave`, `exportAllSaves`, `importSaveText`, `listSaves`) минават през него. `src/saveui.ts`: при грешка в `listSaves` се показва съобщение + „Try again“ и **никога** `S.save.empty`; редовете за автослотове са с ясен етикет (legacy — „older save, no hero tag“).
4. **Autosave retry с FRESH capture (4)** — `SaveUi.write` прави нов `capture()` при всеки опит; `SaveUi.autosave()` прави до 2 опита; при окончателен провал уведомява веднъж (`S.save.autoFailed`), при успех нулира флага. Manual save: успех → `S.save.saved` + звук; неуспех → грешката.
5. **Пауза при Saves (5)** — `simulationPaused({hidden,userPause,savesOpen})` в `src/saveui.ts`; `src/main.ts` я ползва за стъпване на симулацията, auto-potion, стъпки/музика и рендер fraction; autosave интервалът не пипа при отворен Saves.
6. **Resume идемпотентност (6)** — нов `src/zone-events.ts`: `zoneEventFlag`, `isZoneEventShown`, `claimZoneEvent`, `applyZoneEventChoiceOnce` (идемпотентен claim guard); `src/main.ts` пази `zone-event-shown:evt-...` в `crec.progress.flags` при показване и `zone-event-claimed:evt-...` при избор; при Continue/load флагът идва от campaign snapshot и попъпът не се показва, ефектът не се плаща втори път.
7. **Малки (7–9)** — `src/hud-controller.ts`: Greater се класифицира по име (`/greater|rejuv/i`), махнат огледалният `greaterId = healId`, `drinkBelt(3)` не пие Healing Draught; `src/main.ts`: рано записва HUD име/ниво от `activeChar` + `crec.carry`/save hero; toast за manual save потвърден в тест. Нови низове в `src/strings.ts`.

## 3. Тестове (red before → green after)

Нов файл `tests/rdy8-p0-save-continue.test.ts` — 7 теста: 1) continue identity + legacy отказ; 2) level cache + refresh + missing level; 3) IDB closing reconnect + список никога не е „No saves yet“; 4) autosave retry fresh capture + тост веднъж; 5) `simulationPaused`; 6) resume idempotence (един envelope два пъти, claim guard); 7) Healing Draught не променя Greater броя. Тест 2 проверява и success toast `S.save.saved`.

**Red преди фикса** (`rdy8-red.txt`, реален изход): `Test Files 1 failed (1); Tests 7 failed (7)` — липсващи `continue-flow`/`zone-events`/`simulationPaused`/`autoSlotFor`/`refreshCharacterLevel`, autosave retry `expected false to be true`, pause `undefined`, Greater `expected 3 to be 0`.

**Green след фикса** (`rdy8-green.txt`, реален изход):

```text
node node_modules/vitest/vitest.mjs run tests/rdy8-p0-save-continue.test.ts tests/save.test.ts tests/savebackup.test.ts tests/q10-save-messages.test.ts tests/characters.test.ts tests/flow.test.ts tests/save-exit-confirm.test.ts tests/d2-loop.test.ts tests/arch-decomposition.test.ts tests/hero-presentation.test.ts tests/q10-cycle-save.test.ts
Test Files  11 passed (11)
     Tests  78 passed (78)
```

Допълнително (реални изходи): `node node_modules/typescript/bin/tsc --noEmit` → 0 грешки; `tsc --noEmit -p tsconfig.sw.json` → 0; `node tools/check-repo.mjs` → `Repo check passed (15473 files).`; `node tools/check-atlases.mjs` → `Atlas contract, PNG pixels and provenance passed.`; `node tools/make-manifest.mjs` → `chapter1-manifest.json: 7129 files, 524010623 bytes` (без промяна); `vite build` успешен (изходът е на D: заради запълнен C: temp диск); biome не е инсталиран локално (`node_modules/@biomejs` липсва) — не е пускан.

## 4. Живи доказателства (реален production build, пълен Chromium, Playwright)

Инструменти: `tools/rdy8-live-probe.mjs` (before/after, preview :5270, 1280×720) и `tools/rdy8-event-probe.mjs` (preview :5271). Пълни JSON изходи: `rdy8-live-before.json`, `rdy8-live-after.json`, `rdy8-event-after.json` (temp копия; ключовете са долу).

### Before (dist от `origin/main` преди промените)
- HUD по време на интро диалога: `name: "Hero"`, `level: "Lvl 1"`.
- След два autosave (Aveline Lv2/gold111, Bram Lv3/gold222) в IndexedDB има само един ключ `auto`; `characters` кеш: Aveline Level 1, Bram Level 1.
- Select Hero списък: `Bram Level 1`, `Aveline Level 1`; меню `Hero: Aveline · Level 1`.
- Select Aveline → Continue: URL `?load=auto`, зареден **Bram Lv3 gold222** (грешният герой).
- Saves диалог: 1 слот (Autosave), симулацията **продължава** — tick 75 → 113 за 1.5 s.
- След tab close + Continue (active Aveline): отново зареден **Bram** (Lv4, gold448).
- Скрийншоти: `rdy8-before-intro-dialogue.png`, `rdy8-before-select-a-menu.png`, `rdy8-before-hero-select-list.png`, `rdy8-before-continue-a.png`, `rdy8-before-continue-b.png`, `rdy8-before-saves-dialog.png`, `rdy8-before-reopened-continue.png`, `rdy8-before-game-a.png`.

### After (с фиксовете)
- HUD по време на интро диалога: `name: "Aveline"`, `level: "Lvl 1"` (нов герой е Lv1; правилното име от първи кадър).
- IndexedDB ключове: `auto:<Aveline>`, `auto:<Bram>`, `campaign`, `characters`; кеш: Aveline **Level 2**, Bram **Level 3**.
- Select Hero списък: `Bram Level 3`, `Aveline Level 2`; меню `Hero: Aveline · Level 2`.
- Select Aveline → Continue: URL `?load=auto%3A<Aveline>`, зареден **Aveline Lv2 gold111**, HUD `Aveline Lvl 2`.
- Saves диалог: **2 слота** (двата autosave), без „No saves yet“; отворен диалог: tick 118 → 118 (пауза), след затваряне tick → 150 (продължава).
- След промяна gold 448 / level 4 + autosave + tab close + Continue: зареден **Aveline Lv4 gold448** (`?load=auto%3A<Aveline>`).
- Select Bram → Continue: URL `?load=auto%3A<Bram>`, зареден **Bram Lv3 gold222**, HUD `Bram Lvl 3`.
- 0 console/page errors (`errors: []`); `abortedRequests: []`.
- Скрийншоти: `rdy8-after-intro-dialogue.png`, `rdy8-after-select-a-menu.png`, `rdy8-after-hero-select-list.png`, `rdy8-after-continue-a.png`, `rdy8-after-continue-b.png`, `rdy8-after-saves-dialog.png`, `rdy8-after-reopened-continue.png`, `rdy8-after-game-a.png`. В `rdy8-after-continue-a.png` се виждат и hotbar 1 = 3 (Healing Draught) и hotbar 3 = 0 (Greater), т.е. домейн бъгът не се проявява.

### Попъп „A Moment on the Road“ + resume идемпотентност (after, реален build)
- Телепорт в зона `m01-outskirts`: попъп `A Moment on the Road: outskirts-kiln-row` се показва; избор 1 → gold 260 → 295.
- Autosave: в `state.campaign.progress.flags` има `zone-event-shown:evt-outskirts-kiln-row: true` и `zone-event-claimed:evt-outskirts-kiln-row: true`, gold 295.
- Reload `?load=auto` (същият envelope): gold 295; повторен телепорт в зоната за 2.6 s → панелът остава скрит (няма повторен попъп).
- Втори reload: gold 295 (не 295+35). `resumeIdempotent: true`, 0 errors.
- Скрийншот: `rdy8-after-event-popup.png`.

## 4b. CI / Deploy и e2e итерации
- Първи push (`11010073` + docs `55809fb9`): CI `51195079455` failure — 2 стари теста проверяваха стар код: `tests/d2-ui-layout.test.ts` (regex `if (!hidden && !userPause) {`) и `tests/q170-audio-wiring.test.ts` (`play('sfx_game_save'` вътре в стария `save()`). Поправени в `bd3549cf` да проверяват новата `simulationPaused(...)` врата и новия manual-save път (autosave без звук).
- Втори push (`bd3549cf`): CI `51196534864` success, но Deploy `51196534956` failure в e2e `e2e/savebackup.spec.ts` „campaign-only Export All → fresh browser context → import UI restores map progress“ (timeout): след импорт на bundle с тагнат campaign запис, shell пазеше старите `chars=[]`/`active=null` → `decideContinue` отказваше като чужд герой и Continue не навигираше. Поправено в `398073bb` (`src/shell.ts`: import handler презарежда `chars`/`active` от storage, `setActiveId`); локално `e2e/savebackup.spec.ts` 2/2 passed (също и двата теста поотделно).
- Трети push (`398073bb`): **CI `51203768624` success + Deploy `51203768630` success на един HEAD `398073bb`** (02:28:32 Sofia; CI пълен suite ~404 файла, Deploy e2e 87/87).

## 5. Честни BLOCKED / ограничения
- **IDB „connection is closing“ на живо**: в реален Chromium не се форсира надеждно затваряне на връзката по средата на транзакция; затова е доказано с unit double в P0 тест 3 (първата връзка хвърля `The database connection is closing.` → reopen+retry връща слотовете; `onclose` чисти кеша) + на живо е потвърдено, че Saves списъкът показва всички слотове (2) и никога не пише „No saves yet“ при налични такива.
- **Autosave retry с FRESH capture**: доказано в P0 тест 4 (първият write хвърля, вторият записва второто capture с gold 200, не stale 100). На живо autosave след прогрес + tab close + Continue е потвърден; изкуствен transient fail на IDB на живо не е инжектиран.
- **Autosave след смърт/възкресение**: на живо е повторено autosave + tab close + Continue със запазен прогрес (gold 448, Lv4), но точният UI път „умря → възкръсна в Thornwick“ не е преиграван отделно; логиката за autosave/rotate/retry и персистентност е покрита от P0 тестовете и живия tab-close тест.
- **HUD ниво при интро**: живият интро кадър е с нов герой (Lv1), затова нивото е Lv1; коректното ниво на героя е доказано в списъка (2/3), в HUD след Continue (Lv2/Lv3) и при tab-close (Lv4). Кодът в `main.ts` взима нивото от запазения hero/carry и за интро кадъра.
- **Biome lint**: локалният `node_modules` няма `@biomejs/biome`, затова не е пускан локално; CI ще го провери.
- `docs/MUSE-CORRECTIONS.md`, `docs/CODEX-STATUS.md`, `HANDOFF.md`, `tools/HANDNOTE.md`, рендер/арт/карти не са пипани.
