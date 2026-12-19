# WIRE1 — Kokoro B.8 radio тригери mid / danger / reinforce

## Предавателна карта — WIRE1: Kokoro B radio тригери

- Задача / claim: WIRE1, DeepSeek, 2026-12-19 12:18 Sofia
- Commit: код+тест `1e6f0c26` + `d722c4c9` (biome формат), доказателство/отчет в следващ docs commit; CI/Deploy run id-тата са в DONE реда в `docs/AGENT-QUEUE.md` (зелен чифт на един HEAD, който съдържа кода).

| Критерий | Статус | Доказателство / бележка |
|---|---|---|
| 138-те B.8 клипа (46 мисии × mid/danger/reinforce) съществуват и се резолвват | built | `tests/wire1-radio-triggers.test.ts`: за всяка от 46-те мисии и трите вида `resolveDialogueVoiceClip('Radio dispatch', text)` → `radio_<m>_<kind>`, id в `VOICE_CLIP_IDS`, `.m4a` на диск >512 B; 138/138 |
| mid — средата на мисията | built | Половината от authored objectives (`obj.N` + `sub[i] === 2`); при единична/без authored цел — първата четвърт от враговете (alive ≤ 75% от старта), преди отделното `half_cleared` (50%); живо: `radio_m01_mid.m4a` + toast „Strongbox is clear of the embers!...“ при 723→533 врага, `docs/screenshots/wire1-radio-mid.png` |
| danger — опасност/врагове около героя | built | 4+ живи активни врага в радиус 6 плочки от живия герой (`DANGER_NEARBY_FOES=4`, `DANGER_RADIUS_TILES=6`); живо: `radio_m01_danger.m4a` + toast „Gnoll pack on the flank!...“, `docs/screenshots/wire1-radio-danger.png` |
| reinforce — подкрепление/нова вълна | built | Активният брой врагове расте след първия кадър (phaseInGroup/outpost групи); живо: `radio_m01_reinforce.m4a` при естественото отваряне на m01 (staged групи) |
| Клипът реално се пуска при събитието | built | `src/mission-radio-triggers.ts` (`MissionRadioTriggers`, веднъж на мисия, без стенен часовник) + викане `missionRadio(contentKey, kind)` → `toast('Radio: ...')` + `playRadioVoice(l)` в `src/main.ts` `updateStats` tick; `tests/wire1-radio-triggers.test.ts` 7/7 (всички 46 мисии × 3 вида, негативни случаи, reset, връзка в main.ts); живо нов build: мрежа `radio_m01_start.m4a`, `radio_m01_reinforce.m4a`, `radio_m01_danger.m4a`, `radio_m01_mid.m4a` и Radio toast в DOM, 0 page errors |
| Честен остатък: телефон | not assessed | Не е тестван на реален телефон — никой човек не е играл новия build (автоматизиран Playwright preview) |

Not yet played by a person: не — никой човек не е играл новия build; живата проверка е автоматизиран Playwright preview срещу локален `vite build` (порт 4187). На телефон не е тествано.

## Промени

- `src/mission-radio-triggers.ts` (нов): `MissionRadioTriggers` — pure tracker, който получава snapshot реално състояние (foesAlive, foesActive, objectivesDone/Total, heroHpPct, nearbyFoes) и връща видовете, които да се пуснат в този кадър; всяко `mid`/`danger`/`reinforce` се пуска най-много веднъж на мисия (fired Set се чисти в `reset()`); `objectiveProgress(text, sub)` брои `obj.N` и `sub[i] === 2`.
- `src/main.ts`: `radioTriggers.reset()` при старт на мисия; в съществуващия mission tick (до `radioHalf`/`radioLow`) се събира snapshot от живия `sim` (team 1, hp > 0, `!hidden`, разстояние до героя) и при върнати видове се вика `missionRadio(contentKey, kind)` → `toast('Radio: ...')` + `playRadioVoice(l)`. Съществуващите start/win/lose/half_cleared/low_hp/boss_spawn/boss_low/victory_flavour потоци не са променени.
- `tests/wire1-radio-triggers.test.ts` (нов): 7 теста — 138 клипа на диск/резолв, за всяка от 46-те мисии реални събития пускат трите клипа точно веднъж, mid по objectives + fallback по врагове, danger изисква жив герой + 4 близки, reinforce само при растеж, `objectiveProgress`, и guard за свързването в `src/main.ts` (вкл. непокътнатите стари видове).
- `assets.json`: записи за двата живи скрийншота.

## Живо доказателство (нов build, Playwright, `http://127.0.0.1:4187/thornvael/`)

Сценарий: `?mission=act1-world&campaign=m01-blood-at-the-ford&hero=warrior,m,medium&session=20261219&playtest=1&quality=low`, свеж `vite build`, chromium, 0 page errors.

1. Отваряне на m01: `radio_m01_start.m4a` + естествено `radio_m01_reinforce.m4a` (staged групи се появяват в първите кадри) и Radio toast.
2. Danger: 4 живи активни врага преместени в радиус 6 плочки от героя → на следващия mission tick `radio_m01_danger.m4a` + toast „Radio: Gnoll pack on the flank! Keep shields locked in the current or the river takes the wounded!“ → `docs/screenshots/wire1-radio-danger.png`.
3. Mid: убити 190 врага (живи 723→533, под 75% прага за single-objective мисия) → `radio_m01_mid.m4a` + toast „Radio: Strongbox is clear of the embers! Reform on the bank; Grok'tar's horn is braying from the eastern bluff.“ → `docs/screenshots/wire1-radio-mid.png`.
4. Нито един от трите вида не се повтаря на следващите кадри.

## Честни остатъци

- Живото доказателство за danger и mid е с манипулация на реалното състояние през debug моста (`window.__game.sim`), не с ръчен пълен боен проход; reinforce е изцяло естествен при отваряне на m01. Осталите 45 мисии минават през същата споделена логика и са покрити от unit теста за всичките 46 × 3 клипа.
- `sim.cb.alive[1]` е броячът, който бойният код поддържа при убийства; в живия тест за mid той е сверен ръчно след нулиране на hp (реален kill path не е пускан 190 пъти).
- Audible playback не е проверено от човек (headless browser); проверено е, че браузърът наистина поиска `.m4a` файловете (HTTP 200 от preview) и toast текстовете са в DOM.
- `boss_spawn` / `boss_low` вече бяха свързани в CB8 и не са част от WIRE1.
- Реален телефон не е тестван (Not yet played by a person).
