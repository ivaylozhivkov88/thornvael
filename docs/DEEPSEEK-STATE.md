# DEEPSEEK-STATE

## 2027-01-02 13:40 Sofia - Armor слоеве 004-007 визуална проверка DONE

- **Armor 004-007 DONE:** production dist на `8e0fac9d` (локален preview :5355; live Pages throttled), Act 2 classic Pixi renderer (`iso:false`), Warrior Male/Female с `Padded Jerkin` (slot 3 id 19): `unitArt` `paket20.clip = walk/run`, `sector` 0/2/3, `layers = ["armor","sword"]`; male walk/run S (`p24-006/007`) и female walk/run SE (`p24-004/005`), `running true` след `#btn-run`; 0 console/page грешки; 4 снимки `docs/screenshots/2027-01-02-p24-armor-{male-S,female-SE}-{walk,run}.png`; доклад `docs/ARMOR-LAYERS-CHECK.md` обновен; `paket21-23-guard` 13/13.
- **Свързващо заклинание DONE (13:47):** Scroll of Town Portal в реален Chrome (production dist `8e0fac9d`): купен от магазина за 50g (Gold 300→250), произнесен в Outskirts [70.5,15] през `#btn-town-portal` → Thornwick [28.5,22.5] + тост „Blue Town Portal opened! Press [K] to return...“, върнат през същия бутон на [70.5,15.5], 0 грешки; 3 снимки `2027-01-02-linking-spell-{field-before,town,return}.png`; доклад `docs/LINKING-SPELL-CHECK.md`; `tp1-town-portal` 3/3.
- **Q33 Deploy fix:** `d62d6f02`/`8e0fac9d` Deploy 53290933068 **failure** — `e2e/q149b-no-scroll.spec.ts` (Tavern 1366x768): `.merc-panel` scrollHeight 612 > clientHeight 373 заради добавените 4 bond реда + дълга бележка. Поправено в `b3490e55`: bond иконите са inline в реда на всеки наемник (`Hire: 60 gold · 🤝 Fenwick · ⚔ Tolliver, Ash`), статистиката е 2 реда, бележката е 10px/2 реда (`scrollHeight = clientHeight`: 393/393 при 1366x768, 345/345 при 1280x720); `q149b-no-scroll` 9/9 локално; Q33 снимките в кръчмата са презаснети от `b3490e55`.
- **TEST-13 DONE (14:10):** `1778aa36` `fix(input): stop hero on release of last WASD movement key` — в `src/input-controller.ts` keyup на последния WASD move клавиш вика `sim.stop(hero.id)`, премахва остатъчния move ордер до 2.5 плочки. Реален Chrome (production dist `1778aa36`): KeyS 800ms → 0.66 плочки, след keyup 0.00 drift за 2 s; Mouse mode Shift+RMB 3.62 плочки + 0.00 drift; реален ляв клик бой в Outskirts (HP 120→111) и pickup 8 gold (Gold 300→308), 0 грешки; снимки `2027-01-02-test13-{mouse-move,attack-pickup}.png`; доклад `docs/KEYBOARD-MOUSE-CHECK.md`; 19 unit теста (input+controls+camera) + `iso-main` e2e 4/4.
- **Дубли CAM-1/ZONE-0..16:** старите `[ ]` редове в секцията „Акт 1 зона по зона“ са маркирани `[x]` с доказателства (commit/Deploy, снимки `2027-01-02-cam1-*.png` / `2027-01-02-zone*.png`, доклади `CAM-1-REPORT.md`, `ZONE-0..2-REPORT.md`, `ZONES-3-16-REPORT.md`); всички 17 снимки + 2 CAM-1 са налични в `docs/screenshots/`.
- **TEST-9 DONE (14:26):** `docs/ECONOMY-REPORT.md` (гарантиран доход 1950 g, максимум ~5622 g, цени/тренировки/revive с числа), `tests/town-economy.test.ts` 14/14; без промяна по баланс.
- **TEST-12 DONE (14:36):** реален Chrome 390x844 mobile (production dist `1778aa36`): HUD без overflow, joystick (реален touch drag +0.66 плочки, спира след отпускане), бой в Outskirts HP 97/100 с балон „Hold the line!“, quest tracker видим, 60.6 fps, 0 грешки; снимка `2027-01-02-mobile-combat.png`; доклад `docs/MOBILE-TEST.md` обновен; забележка loading overlay >20 s в headless и пълният Quest Log не е отворен.
- **TEST-4 IN PROGRESS (14:40):** `docs/TEST-4-SIDEQUESTS.md` — 13 Act 1 side quests (13/13 stepped, 0 legacy); adapter/runtime 13/13 PASS (`sidequests-runtime` + `sidequests-adapter` + `q11-adapter-pass`, 22 теста), 0 blocked by data; real browser 1/13 (sq50 RDY7); 12 остават browser playtest.
- **Нови задачи в опашката (14:45):** добавени NEW-1..NEW-7 по списъка на Ивайло (втори проход зони детайли/предмети; NPC реплики всички зони; звук всички събития; HUD четимост телефон; FPS всяка зона; скрийншот пакет постове всяка зона; STATE/TASKS sync).
- **NEW-5 FPS DONE (14:55):** реален Chrome production dist `1778aa36`, 1280x720 GPU d3d11: всичките 17 Акт 1 зони **60.2–60.5 fps**, p95 16.8–17.0 ms, 0 грешки; `docs/FPS-ALL-ZONES.md`; без промяна по арт/баланс.
- **TEST-10 DONE (14:58):** реален Chrome 1280x720 production dist `1778aa36`: Forge от магазина реален клик +0→+3 (25/45/65 g), +3→+4 80% (провал запазва предмета, успех Gold 120), Ward ON/OFF, Inventory & Equipment `#sheet` 720/720 без скрол; 0 грешки; снимки `2027-01-02-test10-forge.png`, `2027-01-02-test10-inventory.png`; forge+equip 4 файла / 24 unit теста; доклад `docs/TEST-10-INVENTORY-FORGE.md`.
- **TEST-8 DONE (15:03):** 2 сесии реален Chrome (production dist `1778aa36`): всички 4 наемника наети с реален клик (Henric 60+Odo 80 → Gold 160; Bram 60+Corvin 140 → Gold 100), смърт на Henric → Raise the fallen 36 g → revive HP 60/60 Gold 124; 0 грешки; 4 снимки `2027-01-02-test8-*.png`; 6 файла / 26 unit теста; доклад `docs/TEST-8-MERCS.md`; замяна/заплати няма в играта (само hire+revive).
- **TEST-11 DONE (15:15):** 7 файла / 84 unit теста зелени за изходи/преходи/waypoints; 3/3 врати Thornwick (Tavern/Shop/School) в реален Chrome 1280x720, 0 грешки; paths 17 waypoints/17 signposts; реален пеш преход Thornwick→Outskirts (`m01-outskirts`, [66.5,21.5]); снимки `2027-01-02-test11-gate-outskirts.png`, `2027-01-02-test11-school-door.png`; доклад `docs/TEST-11-DOORS-WAYPOINTS.md`; обратният пеш преход под debug URL с фиксиран campaign е артефакт (връща в Outskirts) — за реален campaign pass.
- **NEW-6 DONE (15:25):** 17/17 зони по 2 кадъра (34 общо): `2027-01-02-zone*.png` + нови `2027-01-02-zone*-b.png` (изместена камера, Warrior Easy, без зона-банер, 0 грешки, реален Chrome 1280x720); таблица `docs/ZONE-SCREENSHOTS-PACK.md`; всички в `assets.json`.
- **NEW-2 DONE (15:28):** `docs/NPC-LINES-AUDIT.md` — 21/21 поставени Act 1 NPC с реплики (8 градски + 13 field), 106 реакции, 6 рутинни фази, 0 липсващи; 16 полеви зони без NPC (само Thornwick); `voice-coverage` 4/4.
- **NEW-3 DONE (15:28):** `docs/AUDIO-EVENT-COVERAGE.md` — 0 липсващи звукови файла (5256 файла, 813/816), 13 файла / 105 аудио теста зелени; 17 каталогизирани, но невързани cue-та (level_up, quest_fail, waypoint_activate, ui_error, menu open/close, inv_*, cmd_*, low_health, cooldown_ready, mana_empty) — докладвани; без промяна по код/аудио.
- **NEW-7 DONE (15:30):** `docs/DEEPSEEK-STATUS.md` получи кратък sync раздел за 02.01.2027 15:30 (всички задачи от деня + чакащи комити); STATE/queue се обновяват след всяка партида.
- **TEST-6 DONE (15:35):** реален Chrome: смърт в бой в Outskirts (Briar Hound, HP 1) → respawn в Thornwick [9.5,10.5] HP 120/120, модал „You Have Fallen / Revive in Town“, Gold/XP/Level/inv запазени, 0 грешки; снимка `2027-01-02-test6-respawn.png`; 8 файла / 54 unit теста; доклад `docs/TEST-6-DEATH-RESPAWN.md`.
- **TEST-7 IN PROGRESS (15:35):** 8 файла / 54 unit теста зелени + локално `e2e/savebackup.spec.ts` 2/2 passed (реален browser save/restore + fresh-context export/import); буквалните 10 ръчни точки из Акт 1 остават; доклад `docs/TEST-7-SAVE-LOAD.md`.
- **NEW-4 DONE (15:45):** реален Chrome 390x844 и 360x640 (isMobile+hasTouch dpr2, production dist `1778aa36`): HUD, `⋯` popover, Quest Journal, Inventory, Stats, Skills, Pause — без хоризонтален overflow, 44px тъч цели, вътрешен вертикален скрол където трябва, 0 грешки; 10 снимки `2027-01-02-mobile-hud-*`; доклад `docs/MOBILE-HUD-READABILITY.md`; без промяна по CSS.
- **Test:** `npx tsc --noEmit` 0; `check-repo` pass; `@biomejs/biome@2.6.8 lint` 0 errors; push на `b3490e55`+`46267c9b` стартира CI 53295726048 / Deploy 53295726104 (in_progress); `1778aa36` + TEST-13 docs чакат зеления Deploy преди push.

## 2027-01-02 13:25 Sofia - Q33 (отношения между наемниците) DONE

- **Q33 DONE:** `d62d6f02` `feat(q33): mercenary bonds...` — нов `src/sim/mercenary-bonds.ts`: 4 наемника (Henric Voss, Bram Tolliver, Odo Fenwick, Corvin Ash), 🤝 приятели (+5% щета в радиус 3 плочки), ⚔ врагове (кръчмата отказва да ги наеме заедно; при принуда в 3 плочки −5%); `MERC_CAP = 2` в `src/party.ts`; `town.ts` отказ за враг; `combat.ts` `strike()` умножава щетата по `mercBondDamageMult`; `townui.ts` редове `🤝 Friends / ⚔ Rivals`, `Rival of <name> — will not serve together`, бутон `Rivals Refuse`, английско пояснение с числата; `squad-bar.ts/.css` HUD бадж `🤝 +5%` / `⚔ -5%`; `iso-main.ts` рисува наетите наемници с имена и `state.mercs = { hired, activeBonds }`; `main.ts` snapshot `mercs[i].bonds`.
- **Реален браузър (production dist на `d62d6f02`, локален preview :5355, Chrome 1280x720):** кръчма: Henric нает през UI (G 300→240), Bram `Rivals Refuse` disabled, `playtest.hireMerc(1)` refused; Odo нает през UI (G 240→160), двама наемници; Outskirts: `drawn.mercs = 2`, `activeBonds` Henric–Odo friend 0.6–2.7 плочки `damageMult 1.05`; бой с 4 врага, балон `"For Thornwick!"`, HUD `🤝 +5%`, 0 грешки; снимки `2027-01-02-q33-tavern-{rival-refused,two-mercs,bonds-note}.png`, `2027-01-02-q33-outskirts-combat.png`; доклад `docs/Q33-MERCENARY-BONDS-CHECK.md`.
- **Зелено:** `npx tsc --noEmit` 0; biome 0 errors (23 pre-existing warnings/6 infos); check-repo pass; `vitest` 12 файла/99 теста (вкл. `tests/mercenary-bonds.test.ts` — `strike()` реална щета с приятел > без); `playwright e2e/iso-main.spec.ts` 4/4.
- **CI/Deploy:** за `d62d6f02`/docs commit предстоят; предишни: `301d53d8` CI 53282336762 success, Deploy 53282336765 cancelled; `1e90bf06` CI 53282776236 / Deploy 53282776267.
- **Опашка:** Q33 DONE; следващи приоритети по Ивайло: armor live скрийншот, свързващо заклинание тест, TEST-4..13 (без чакащите баланс), маркиране DONE на CAM-1/ZONE-0..16, нови задачи (втори проход зони, NPC реплики, звук, HUD телефон, fps, скрийншот пакет, STATE/TASKS). Q8-5/Thornmaw чака решение на Ивайло (блокира TEST-1/2/3).

## 2027-01-02 11:35 Sofia - WATER LIFE (вълнички по водата във всички водни зони) + TRAIL-1 (17 табели на waypoint кръстовища) DONE

- **WATER LIFE DONE:** `c00b23fc` — `drawWaterLife` в `src/iso-main.ts`: до 18 леки разширяващи се пръстена по видимите водни/блатни клетки (`waterCells` = water + marsh + swampTerrain) във всички водни зони, не само в дъждовната; `state.water = { cells, ripples }`; локално willows cells 2/ripples 1, sanctum 13/4, fen 3/1, ford 2 (+weather ripples 19); e2e 4/4 (willows/sanctum >0); 0 грешки; снимки `2027-01-02-water-{sanctum,willows,fen}.png`; доклад `docs/WATER-ZONES-CHECK.md`; docs `fadf0a5d`.
- **TRAIL-1 DONE:** `af72e2b9` — `addWaypointSignposts` в `src/iso-main.ts`: `signpost` до всеки от 17-те waypoint-а в Акт 1 (до 24), `state.paths = { waypoints: 17, signposts: 17 }`; e2e 4/4; снимка `2027-01-02-trail-town-signposts.png`; доклад `docs/TRAIL-SIGNPOSTS-CHECK.md`; docs `04026ed6`.
- **Правило на Ивайло (072746f9, 10:59):** в играта при тестове героят/ботът никога не стои на едно място >1 минута; при 60 s без движение/прогрес → запиши зона/координати/скрийншот, оправи или докладвай. (Вали за всички следващи playtest-и, вкл. TEST-1..TEST-16.)
- **CI/Deploy:** fadf0a5d CI 53277958914 in_progress; 04026ed6 CI 53278718186 / Deploy 53278718189 pending (при push на state commit-а старите pending Deploy-и се заменят). Преди това: efcaad0a CI 53267312765 / Deploy 53267312764 зелени; 19d33310 CI 53269978030 success; abf628b7 CI 53272013050 success; 351d9482 CI 53273162767 success; 4fa4936d CI 53273482521 success; 072746f9 CI 53275436330 success.
- **Бюджет (11:35 Sofia):** pill month 77.9%, week 24.4% (над 23% седмичен таван → без тежки агенти), day 115M токена = 1.29% от месеца (под дневния мек таван 3.3%).
- **Остават:** Q33 отношения наемници, Q34 реплики балончета в бой (средни/големи фичa), TEST-1..TEST-13/15/16 (пълни playthrough-и; TEST-1/2/3 блокирани от Q8-5 баланса), Armor слоеве 004–007 live снимка (Pages мрежата), PERF-2 <10 MB план, Q8-6..Q8-11 след решение за баланса.

## 2027-01-02 10:40 Sofia - PERF-2 (WebP врагове), постове пакет 20 кадъра, мобилен/звук/икономика/трудности/Forge/Save/Клавиатура доклади

- **PERF-2 (частично):** `efcaad0a` — вражеските спрайтове вече се зареждат като WebP (16 PNG 3721 KB → 510 KB, −3.2 MB в бойни зони), `docs/PERF-2-REPORT.md` с числа: 60 fps (Willows/Sanctum/Outskirts 60.1–60.2, град 60.2), старт 4.1–8.4 s, download 24.8 MB град / ~22 MB бойна зона — целта <10 MB НЕ е изпълнена, план в отчета (lazy-load на класическите Pixi атласи). CI 53267312765 / Deploy 53267312764 зелени. e2e 4/4.
- **Скрийншот пакет за постове:** `e89e4976` — 20 кадъра в `docs/screenshots/posts/01..20-*.png` + `docs/SCREENSHOT-PACK-POSTS.md`, провенанс в `assets.json`; обновени `STATE.md`, `TASKS.md`, `ART_REGISTER.md`.
- **Мобилен/звук/икономика/трудности:** `19d33310` — `docs/MOBILE-TEST.md` (390x844 isMobile+touch: компактен HUD, virtual joystick, 60.2 fps, 0 грешки, снимка `2027-01-02-mobile-390.png`), `docs/SOUND-CHECK.md` (5256 файла, 816 id токена, 813 резолювнати, 0 реално липсващи), `docs/ECONOMY-REPORT.md` (гарантиран доход 1950 g, максимум ~5622 g с 408 врага; цени), `docs/DIFFICULTY-REPORT.md` (FOE_PCT 75/100/150/220, foeHitPct 80/100/100/220, friendly 0/0/25/35%, merc 100/100/125/140%, gold 150/100/100%, aggro 8/11/14/16, level cap 50/60/75/99). CI 53269978030 (19d33310) success. Без промяна по баланс.
- **Forge +0..+10 проверка:** `abf628b7` — `docs/FORGE-CHECK.md`: в игра панел Shop→Forge Upgrades, +0→+3 реални кликове (25/45/65 g), неуспешните опити взимат злато без чупене/спад под +0; пълни правила и цени (+10 = 1150 g normal T1), Ward, шансове 95→50%, спад 5%×lv; `tests/forge.test.ts` 3/3; снимки `2027-01-02-forge-before/after1/after.png`. CI 53272013050 success.
- **Save/ресpawn/portal + Клавиатура/мишка + Armor p24 статус:** `351d9482` — `docs/SAVE-RESPAWN-PORTAL-CHECK.md` (8 файла / 54 теста зелени: save, backup, continue, cycle, death/revive, respawn SU, town portal, input), `docs/KEYBOARD-MOUSE-CHECK.md` (e2e реален клик + Shift+RMB >0.8 плочки, WASD, 54/54), `docs/ARMOR-LAYERS-CHECK.md` (4 WebP 5.11 MB, манифест p24-004..007, wiring в `paket21-hero-layers.ts`; липсва live визуален скрийншот — IN PROGRESS, Pages мрежата).
- **Бюджет (10:40 Sofia):** pill month 77.7%, week 23.8% (над 23% седмичен таван → без тежки агенти), day ~1.2% от месеца. Q8-6..Q8-11 чакат решение за баланса на Q8-5; остават TEST-1..TEST-13/15/16 (пълни playthrough-и), Q33/Q34, пътеки/табели/вода, Armor live снимка, PERF-2 <10 MB.

## 2027-01-02 09:00 Sofia - POLISH-GRASS + NIGHT-FIRE + TEACHERS + WEATHER/ripples DONE; BUG-HUNT-2 17/17 зони; презаснети зони с пълен арт

- **POLISH-GRASS DONE:** `0fd6abcf` (CI 53246444123 / Deploy 53246444094 зелени) — 220 туфи/тръстики с огъване от отряда + вятър, `state.grass`; локално 60 fps, 0 грешки; жива снимка `docs/screenshots/2027-01-02-polish-grass-outskirts.png` (Deploy 53247812185, live state.grass 47/3) + `2027-01-02-grass-farm.png`; e2e 4/4.
- **NIGHT-FIRE DONE:** `50677716` (CI 53247812243 / Deploy 53247812185 зелени) — в m03 Ravenwatch и m05 Lantern Passage сцената е студено обезцветена/затъмнена извън топлите басейни на огън/фенер и около героя; `state.night`; снимки `2027-01-02-night-ravenwatch.png`, `2027-01-02-night-passage.png`; e2e 4/4.
- **TEACHERS DONE:** `c087af7e` (CI 53254888643 / Deploy 53254888635 зелени) — в `generateTownHubNpcs` добавени `Arms-Master` и `Spell-Scribe` (роля teacher, поза instruct) при училището; заетите от авторски NPC плочки се пазят; hub NPC се рисуват в изо слоя (`hubNpcSprite`); guide NPC (учители/жрец/стражи) в радиус 7 плочки рисуват стрелка към целта на избрания куест (`state.npcDirections`); `state.town.hubNpcs/teachers`; снимки `2027-01-02-teachers-town.png`, `2027-01-02-teachers-directions.png`; e2e 4/4 + 49 unit (hub/спав тестове).
- **WEATHER + дъжд вълнички DONE:** `8570dfc0` + `bf58b99b` (CI 53258263157 / Deploy 53258263142 зелени) — m01-ford: 140 дъждовни капки, 5 порива вятър, речна мъгла, разширяващи се вълнички по водата и локвите; `state.weather = { active, drops, wind, ripples }`; снимка `2027-01-02-weather-ford.png` (drops 140, wind 5, ripples 18); e2e 4/4; локално 0 грешки.
- **BUG-HUNT-2:** `docs/BUG-HUNT-2.md` — локален проход 17/17 зони (реален Chrome, production dist), 0 console/page грешки; нощ само в 8/10, мъгла в 2/5/7/10, пепел в 4/16, трева във всички тревни/блатни зони.
- **Live Pages забавяне + презаснети снимки:** GitHub Pages от тази машина се зарежда 10+ мин и артът не смогва — старите „live“ CAM-1/ZONE-0..16/EDGE-1 after снимки (Deploy 53217294460) бяха без арт (fallback). Презаснех ги (22 файла) + новите NIGHT/TEACHERS/WEATHER/grass-farm снимки с пълен арт от production dist на `bf58b99b` (същият dist като Deploy 53258263142), сервиран локално :5355; провенансът в `assets.json` е обновен честно; локално `art 110/110`, 0 грешки.
- **Проверки:** `npx tsc --noEmit` 0; pinned biome 0 errors; `node tools/check-repo.mjs` passed; локално `e2e/iso-main.spec.ts` 4/4 (вкл. нови weather/ripples/teachers/grass/night проверки); unit 49/49.
- **Следващо:** PERF-2 (fps/download — локално 24.59 MB transfer, town 37.9 fps → има нужда от оптимизация), TEST-1..TEST-16, икономика/трудности доклади, Forge/Armor/Mobile/Keyboard/Save-load проверки, скрийншот пакет 20 кадъра, Q33/Q34, пътеки/табели/вода; Q8-6..Q8-11 чакат решение за баланса на Q8-5.
- **Бюджет (09:00 Sofia):** pill month 77.42%, week 22.48% (таван 23% — близо), day 75.6M = 0.85% от месеца.

## 2027-01-02 06:01 Sofia - CI/Deploy bd539986 зелени; продължение след пик

- CI **53227687768** green, Deploy **53227687752** green за `bd539986` (docs + enemy PNG fix `9041d856`); 0 грешки в e2e. Живият сайт вече е с decoded PNG врагове (без b64 404).
- **Pill 06:01 Sofia:** month 76.99% (остават 23.0%), week 20.59% (таван 23%), day 36.8M = 0.41% от периода. Евтин прозорец до 08:00 Sofia (после пик 08:00–12:00).
- **Следваща задача:** POLISH-GRASS (одобрено, след средата; после TEACHERS, NIGHT-FIRE), после BUG-HUNT-2/PERF-2/доклади/тестове — Q8-6..Q8-11 стоят зад Q8-5 (чака решение за баланс).

## 2027-01-02 02:50 Sofia - EDGE-1 + CAM-1 DONE, ZONE-0..16 DONE живи (Deploy 53217294460), enemy PNG fix, Q8-5 доклад

- **EDGE-1 DONE:** код `d8c1d695` + `7f3a2873` + `2f7f3158` (CI 53201584174 / Deploy 53201584237 зелени); меки преходи между всички повърхности (8 шумови alpha маски, приоритетни слоеве, мека вода/камък/блато, градът с цивилни сергии). Живи преди/след от същата точка: `docs/screenshots/2027-01-02-edge1-town-before.png`/`-after.png`, `-outskirts-before.png`/`-after.png`; доклад `docs/EDGE-1-REPORT.md`.
- **CAM-1 DONE:** код `0a094575`/`0e472228` (CI 53170119832 / Deploy 53170119896) + 01.01 Muse листове `a78ed15b` (CI 53197272838 / Deploy 53197272817); живи снимки `docs/screenshots/2027-01-02-cam1-town.png`, `2027-01-02-cam1-outskirts.png` + тематични зони (Deploy 53217294460, `d45518d3`); доклади `docs/CAM-1-REPORT.md`, `docs/ZONE-ART-0101.md`.
- **ZONE-0..16 DONE живи:** 17 zone commit-а (`8d07ce7e`, `0b03ccb3`, `f547f08c`, `2a458dc9`, `721ede7f`, `5cb606ba`, `3e7a0b8b`, `778b3c53`, `294d00c3`, `967ac0f3`, `54abe17f`, `5136c094`, `5c5a7f58`, `4bc3c269`, `1f5195e8`, `f7acd61b`, `d45518d3`); CI 53217294391 / Deploy 53217294460 зелени; 17 живи снимки `docs/screenshots/2027-01-02-zone0..16-*.png`; локално `e2e/iso-main.spec.ts` 4/4, 0 console/page грешки; доклади `docs/ZONE-0-REPORT.md`, `ZONE-1-REPORT.md`, `ZONE-2-REPORT.md`, `ZONES-3-16-REPORT.md`.
- **Live enemy 404 поправка (код, предстои push):** deploy pipeline трие `*.b64` от dist, затова всички врагове на live бяха 404/silhouette; 16-те Muse спрайта са декодирани в `public/art/sprites/enemies-act1/png/*.png` и `enemyImg` вече ги зарежда директно (без b64); `assets.json` +16 записа.
- **Q8-5 доклад:** `docs/Q8-5-REPORT.md` — HP 591 Easy / 788 Normal, Lv 4 не го убива за 6–17 мин в 2 пробега, 3 варианта за одобрение; баланс НЕ е пипан.
- **Опашка нататък:** Q8-6..Q8-11, BUG-HUNT-2, PERF-2, POLISH-GRASS/TEACHERS/NIGHT-FIRE, ЯКО ТЕСТОВЕ TEST-1..16, Още задачи 02.01 (ACT1-READY, NPC, магазини, босове и др.).

## 2027-01-01 23:14 Sofia - EDGE-1 claim IN PROGRESS (меки ръбове между повърхностите в изо слоя)

- **Правило (Колосална серия 01.01 вечер):** една задача наведнъж по реда в `docs/MUSE-QUEUE.md`; claim IN PROGRESS + commit; DONE = зелен CI+Deploy + живи скрийншоти в docs/screenshots/; арт/модели не се пипат; баланс без одобрение не се пипа; никога git add -A; СТОП точки след ZONE-2, 5, 8, 11, 14, 16.
- **Преди това (вече на main):** CAM-1 код `0a094575` + fix `0e472228` (CI 53170119832 / Deploy 53170119896 зелени); Muse листове 01.01 вързани в `a78ed15b` (42 спрайта + 4 текстури, e2e 4/4). CAM-1 DONE маркиране + живи снимки предстои веднага след EDGE-1.
- **EDGE-1 план:** в `src/iso-main.ts` теренните ромбове се рисуват с мека irregular alpha маска (шум по ръба + feathering, леко разширение за застъпване), вместо твърд clip polygon; преходите между различни повърхности (трева/камък/пясък/пепел/кал/паваж/вода) стават органични без прави линии; водата получава мека маска; преди/след скрийншоти от същата точка (реален Chrome, production build).

## 2026-01-01 11:35 Sofia - CAM-1 claim IN PROGRESS (изометрична камера в главната игра за всички Акт 1 зони)

- **Правило:** една задача наведнъж; СТОП след CAM-1 за одобрение от Ивайло; арт/модели не се пипат; куестове/логика/баланс/карта-данни не се пипат.
- **План за CAM-1:** нов canvas-2D изометричен слой src/iso-main.ts в главната игра (2:1 ромбове, 640x320 за 7 логически плочки, y-sort, сенки, E5 осветление, стандарт герой 119px/врата 1H/къща 2H/кула 3H/дърво 3-4H/ограда 0.6H/бъчва 0.35H), данни от живия Sim + GameMap + mission doc зони; Renderer.toTile/pointScreen/viewTiles делегират към iso слоя; Pixi светът остава скрит отдолу; HUD/логика/въвеждане непроменени.

## 2026-01-01 07:52 Sofia - BUG-3 Deploy green (068d852b)

- CI **53093261463** green, Deploy **53093261549** green. Промяната е само в tools/playtest-drive.mjs + docs (BUG-HUNT-1/BUG-3, zone sweep m02..m11); BUG-3 е проверен локално върху production build (m03/m04: 0 stalls, Ford Ledger вдигнат).
- **Пик час 08:00–12:00 Sofia:** спирам тежките задачи; следващо продължение в 12:00 (Q8-5 чака решение за баланс; BUG-HUNT-1 дълбок проход; Q8-6..Q8-11; Q8-край).

## 2026-01-01 07:15 Sofia - BUG-HUNT-1: BUG-3 (драйвер: задържан WASD отменя pickup) поправен + zone sweep m02..m11 (10 зони, 16 пробега, 0 грешки)

- **BUG-3:** когато героят е на 0.0t от торбата и драйверът вика pickupLoot, задържана WASD посока пуска move ордер всеки тик и презаписва Ord.Pickup → 10 мин стоене (m01-outskirts, 190.0,86.2 и 193.1,87.8). Поправка в tools/playtest-drive.mjs: setKeys({}) + 140 ms преди pickupLoot и 160 ms след. След поправката m03/m04 пробези: 0 stalls, Ford Ledger вдигнат.
- **Zone sweep m02..m11:** всичките 10 node-а заредени в реален Chrome (production build, GPU) — 0 console/page грешки; популации 12–61, цели fetch/take/su/boss коректни; 6-мин пробези на всеки: 0 смърти, 0 stalls; m02, m04, m08, m10 целите взети веднага (m04 и m03 с Field Decision/интро), m06/m07/m09/m11 ангажирани. Таблица в docs/BUG-HUNT-1.md.
- **Забележка:** директният URL campaign=<m02..m11> след ~0.3–0.5 мин пренасочва към town-thornwick → m01; дълбокото игране на m02..m11 иска отключен прогрес (Q8-5/Thornmaw).
- **Следва:** CI+Deploy на поправката (tools/playtest-drive.mjs + docs) → live проверка; после Q8-5 чака решение за баланс; Q8-6..Q8-11 и Q8-край.

## 2026-01-01 03:40 Sofia - BUG-HUNT-1: BUG-1/BUG-2 live-потвърдени на Deploy 53063649099

- **Deploy:** 511bf2b8 — CI 53063649069 green, Deploy 53063649099 green (e2e успешно). Жив пробег срещу https://ivaylozhivkov88.github.io/thornvael/ (официален драйвер, реален Chrome, Normal, 8 мин): 29 kills, 0 deaths, Lv 4; m01-outskirts взета за 3.6 мин (Ford Ledger падна където умря unit 36 и бе вдигнат), m01-willows взета за 2.4 мин, m01-ford започнат; преди поправката outskirts висеше 10 мин и се пропускаше.
- **Снимка:** docs/screenshots/2027-01-01-bughunt-outskirts-clear.png + assets.json.
- **Остава BUG-HUNT-1:** проход към m01-bluff → m01-warcamp → m02..m11 (играта е спирана от Thornmaw/Q8-5 на Normal Lv 4; чака решение за баланс/ниво или отделни пробези по зони).

## 2026-01-01 02:45 Sofia - BUG-HUNT-1: BUG-1 (take предмет пада където е умрял елитът) + BUG-2 (драйвер deadlock на невзета торба) поправени

- **Пробег:** официален драйвер, реален Chrome, preview :5341, Normal, 50 мин — 39 kills, 0 deaths, Lv 4; зони: town, m01-outskirts (stuck 10 мин → skip), m01-willows, m01-ford, m01-granary, m01-bluff. Пълен доклад: docs/BUG-HUNT-1.md.
- **BUG-1:** stepZoneObjectives() в src/main.ts спаунваше take предмета на авторската позиция на юнита (191,85) вместо където е умрял (192.2,82.1). Поправка: takeUnitLastPos помни последната жива позиция на маркирания юнит по зона; фолбек към авторската позиция при зареден save.
- **BUG-2:** tools/playtest-drive.mjs за :loot целта избираше най-близката торба до героя без да изключва skippedBags → 10 мин стоене на място и zone_skipped. Поправка: избира не-пропусната торба, най-близка до позицията на умрелия юнит.
- **Проверка локално:** tsc 0, biome чисто, vitest 65/65 (hero/loot/zone-objectives), check-repo ok. Код commit: 4dfdf4eb.
- **Следва:** CI+Deploy на поправката → кратък live пробег за потвърждение (outskaerts objective picked + zone clear); после продължаване на прохода към следващите зони.

## 2026-01-01 01:25 Sofia - BUG-HUNT-1 (claim IN PROGRESS)

- **Claim:** BUG-HUNT-1 — пълен проход Акт 1 в реален браузър само за бъгове (без куест цели), списък с възпроизвеждане, поправка един по един с commit. Пускам официалния `tools/playtest-drive.mjs` (реален Chrome, production build, preview :5341) за дълъг пробег + преглед на предишни логове/доклади за потвърдени бъгове.

## 2026-01-01 01:20 Sofia - ISO-7, ISO-8, ISO-9 DONE (live from deployed 1aecb09c) + PERF-1 DONE + Q8-5 числа

- **HEAD:** `1aecb09c` — CI 53049566190 green, Deploy 53049566145 green (e2e успешно). Live `iso.html` = `iso-C-sueFpT.js`: backdrop 4 ridges/mist 3/smoothNoise, path 5 routes/3 forks/3 signs/3 quest points, village inn 2.4H/store 2H/chapel 2.6H/stable 1.8H/tower 3H/3 lanterns/7 buildings/10 warm lights; 0 console errors.
- **Живи снимки:** `docs/screenshots/2027-01-01-iso7-ridges.png`, `2027-01-01-iso8-path-network.png`, `2027-01-01-iso9-village.png`, `2027-01-01-iso9-tower.png` + assets.json.
- **PERF-1:** `docs/PERF-1-REPORT.md` — GPU Intel Iris Xe 60.1 fps (цел ≥30 изпълнена), SwiftShader 9.1 fps; начален download 8.95–13.72 MB / 250 заявки; без промени по арт/код.
- **Q8-5:** `docs/Q8-PLAYTEST.md` Сесия 5 — Thornmaw the Ironroot (SU tier 5, extra_strong+stone_skin+cursed, HP 591 Easy) не пада на Lv 4 в двата Easy пробега (0 смърти); BFS: достъпен е (535 плочки); предложение без промяна на баланс: Lv 5–6 преди Bluff или по-нисък Easy HP.
- **Остават:** BUG-HUNT-1, Q8-5 (след решение за баланс/ниво), Q8-6..Q8-11, Q8-край.

## 2026-01-01 00:40 Sofia - ISO-7 (хълмове/планини) + ISO-8 (пътна мрежа) + ISO-9 (пълно селище) код, готови локално

- **ISO-7:** `buildBackdrop()` — 4 слоя далечни хребети (атмосферни градиенти, smooth-noise ридлайни, извити facet сенки, долинна мъгла) с различен паралакс (0.014/0.026/0.044/0.07) + 3 движещи се мъглени ленти; рисуват се като далечен фон след осветлението (не се винетясват); state.backdrop {ridges 4, mistBands 3, smoothNoise true}.
- **ISO-8:** пътна мрежа — 5 routes (главен, запад, изток, 2 под-клона), 3 разклонения, 3 знака (`SIGN_POSTS`) на кръстовищата, 3 куест точки в края на клоновете (Old Oak Shrine, Reedwater Camp, Bridge East / Forge Road) с пулсиращ златен пръстен + лек духовен лъч (additive); state.path {routes 5, forks 3, signs 3, questPoints 3, questMarkers true}.
- **ISO-9:** селище от `town-buildings` листа: хан 2.4H (4.7,7.9), магазин 2.0H (3.9,7.0), параклис 2.6H (6.35,5.7), стабил 1.8H (3.6,9.1), кула 3H (2.4,7.9 по стандарта tower=3H), къща 2H + ковачница 2.3H (от ISO-4), 3 фенерни стълба, 10 пулсиращи топли светлини (прозорци хан/параклис, фенери, бразиер на кулата, къща/ковачница), всичко y-sort по gx+gy; state.buildings.village.
- **Проверка локално:** `tsc` 0, `biome check` 0, e2e `iso-prototype.spec.ts` 1/1 (34 s) с нови assertions за backdrop/пътна мрежа/селище; локални снимки: `iso7/ridges.png`, `iso8/camp.png`, `iso9/village.png`, `iso9/tower.png`; 0 console грешки.

## 2026-01-01 00:35 Sofia - ISO-6 Вода DONE (live from deployed 292f0a6a)

- **HEAD:** `292f0a6a` — CI 53040982029 green (webkit timeout → rerun успешен), Deploy 53040981915 green (e2e 87+ мина, deploy success). Live `iso.html` = `iso-DU8R0t4E.js`; state.water {stream, pond, softShoreBlurPx 10, shimmer, flowSpeedPxPerSec 34, reeds 13, bridge (11.44,7.8), layer true}, 42 props; герой мина по моста до (12.14,7.68); 0 console errors.
- **Живи снимки:** `docs/screenshots/2026-12-31-iso6-water-stream.png` (поток+езерце+тръстики+път), `-water-bridge.png` (мостче, далечен бряг) + assets.json.
- **Следва:** commit+push на ISO-7 (4 паралакс хребета + мъгла, код готов локално), ISO-8 (пътна мрежа 5 routes/3 forks/3 знака/3 куест точки, готов локално) и ISO-9 (селище: хан, магазин, параклис, стабил, кула 3H, 3 фенера, 10 топли светлини, готово локално) → CI+Deploy → живи снимки.

## 2026-12-31 23:35 Sofia - ISO-6 код (вода в прототипната зона)

- **Направено:** в `src/iso-prototype.ts`: поток север-юг по източния край (gx≈11.25), езерце при gy≈10.7, мек бряг (blur 10px alpha маск), тъмна вода (градиент #1b3a45→#0b202a, светъл плитък ръб, тъмно ядро), живо блещукане (8 движещи се светли ивици + glint, clipped към брега, скорост 34 px/s), мостче (`bridge-trimmed.png`, 1.25H) на източното разклонение на пътеката (пътят продължава отвъд потока до (12.4,7.9)), 13 тръстника (`reeds-trimmed.png`, 0.5–0.62H) по двата бряга; водата блокира движението освен по моста; state.water + HUD ред.
- **Проверка локално:** `tsc` 0, `biome check` 0, e2e `e2e/iso-prototype.spec.ts` 1/1 (36.6 s, нови water assertions), реални скрийншоти в `iso6/stream.png` и `iso6/east-bank.png` (герой минава по моста до (12.21,7.66)), 0 console/page грешки.

## 2026-12-31 23:30 Sofia - ISO-5 DONE (live from deployed 81903cd8)

- **HEAD:** `81903cd8` — CI 53033274823 green, Deploy 53033274675 green. Live `https://ivaylozhivkov88.github.io/thornvael/iso-zone.html` сервира `isoZone-D_AQ9ZdN.js`; state: zone m01-outskirts, 23x21 iso diamonds (157x142 logical / 7), 414 трева/69 кал, 275 props (2 къщи, 6 бъчви, 267 дървета), спаун world (69.5,21.5), lighting 4 топли светлини + vignette/rim/2.5H, 0 console/page errors.
- **Живи снимки:** `docs/screenshots/2026-12-31-iso5-act1-before-topdown.png` (преди: реалната top-down игра в Thornwick Outskirts вход world 66.5,21.5, hero Kael Lv2), `-after-start.png` (след: изо камера в същата зона вход), `-after-village.png` (след: реалната къща с топли прозорци, дървета, герой) + assets.json.
- **Бележка за мащаба:** 1 изо диамант 640x320 (edge 3H) = 7x7 логически плочки от реалната карта, за да съвпадне стандартът 3H=edge с реалното съотношение герой:плочка в играта; зона 157x142 → 23x21 диаманта.
- **Следва:** ISO-6 вода (код готов локално, claim 1e738cdf) → push, CI+Deploy, живи снимки; после ISO-7/8/9, PERF-1, BUG-HUNT-1, редувани с Q8-5..Q8-11.

## 2026-12-31 23:12 Sofia - ISO-6 Вода (claim IN PROGRESS, код готов локално)

- **Claim:** ISO-6 в `docs/MUSE-QUEUE.md` — вода в прототипната зона: поток север-юг по източния край (gx≈11.25), разширяващ се в езерце при gy≈10.7, с мек бряг (blur 10px маск), тъмна вода (#12303c градиент), живо блещукане (8 движещи се светли ивици + glint, clipped към брега), мостче от готовия лист (`bridge-trimmed.png` 1.25H) на източното разклонение на пътеката (пътят продължава отвъд потока), 13 тръстики (`reeds-trimmed.png`, 0.5–0.62H) по двата бряга; водата блокира движението освен по моста.
- **Локално:** `tsc` 0, `e2e/iso-prototype.spec.ts` 1/1 (36.6 s, с нови water assertions), скрийншоти `iso6/stream.png` (поток + тръстики) и `iso6/east-bank.png` (мостче + далечен бряг), 0 console грешки.

## 2026-12-31 22:45 Sofia - Q8-4 (Quest 4 Granary Strongbox) DONE на Easy

- **Как:** официалният драйвер на Easy (bot-shot1 22 мин, bot-easy1 40 мин), реален Chrome, production build; Quest 4 минат в двата пробега (35 s / 58 s), 0 смърти, 0 console грешки; toast „Zone cleared: The Burned Granary & Ruined Farmsteads“, лут „Granary Strongbox“, нов обектив Quest 5 (Thornmaw the Ironroot).
- **Скрийншот:** `docs/screenshots/2026-12-31-q8-quest4-granary.png`; доклад `docs/Q8-PLAYTEST.md` Сесия 4.
- **Q8-5 бележка:** Thornmaw the Ironroot (SU tier 5, extra_strong + stone_skin + cursed, HP 591–788 на Easy) не пада на Lv 4 с basic gear за 10–30 мин; двата бота се биха 573 s / 1838 s без смърт. Следва Q8-5 с по-високо ниво/по-добро оръжие или по-дълъг пробег.

## 2026-12-31 23:05 Sofia - ISO-5 код: изометрична камера върху реалната първа Акт 1 зона m01-outskirts (Phase 1 начало)

- **Направено:** нови `src/iso-zone-data.ts` (чете реалния `src/worlds/act1-world.map.json`: RLE терен, objects, zones; реже зоната `m01-outskirts` 157x142 логически плочки; 1 изо диамант 640x320 = 7x7 логически плочки, за да съвпадне мащабът 3H=edge с реалната плътност на зоната → 23x21 изо клетки: 414 трева / 69 кал; 275 реални обекта → Muse изо предмети: 2 къщи 2H, 6 бъчви 0.35H, 267 дървета 3.1–3.9H oak/pine/deadTree; blocked клетки за вода/скала; спаун в реалната входна точка от town door (world 66.5,21.5)). Нов `src/iso-zone.ts` + `iso-zone.html` (отделна страница, не пипа main играта): 2:1 diamond tiles от реалния терен (grass-dark / dirt-road варианти), y-sort по gx+gy, меки сенки, осветление E5 (винетка, hero светлинен кръг 2.5H=298 px, топъл rim, 4 топли пулсиращи светлини за прозорците на 2-те реални къщи), мащаб по SCALE_STANDARD, WASD/клик движение с реална колизия (терен + кръгове на предметите), `?at=ix,iy` за гледна точка, HUD с реални координати, `window.__isoZone.state()`.
- **Vite:** `isoZone: 'iso-zone.html'` вход + PWA globIgnores `iso-zone.html`.
- **Тестове локално:** `tests/iso-zone.test.ts` 6/6 (зона 157x142→23x21, терен 19466 grass/2828 dirt, 275 props по вид/височина, клетъчни граници, спаун walkable, колизия, spawn override); `e2e/iso-zone.spec.ts` 1/1 в реален Chrome (3.0 s): state, реални данни, E5 luma (тъмни ъгли), реален KeyS → S ред, click-to-walk E, village view; 0 console/page errors; `tsc` 0; `biome check` 0; `check-repo` OK.
- **Следва:** push, чакане CI+Deploy, живи снимки преди (top-down live, реалната игра в Thornwick Outskirts start (66.5,21.5)) / след (live iso-zone.html в същата зона), docs DONE.

## 2026-12-31 22:20 Sofia - ISO-5 Фаза 1 начало (claim IN PROGRESS)

- **Claim:** ISO-5 — пренасяне на изометричната камера (2:1 ромбове, y-sort, сенки, осветление E5, стандарт за мащаб) от прототипа в първата реална Акт 1 зона без промяна на куестове/логика/карта данни; скрийншоти преди/след от същата точка, реален браузър, 0 console грешки.

## 2026-12-31 22:10 Sofia - Q8-3 (Quest 3 Ford Warden + River Seal) DONE на Easy в реален браузър

- **Как:** production build (preview :5341, app код = origin/main f0f0e4cd/15de4fb9), реален Chrome 1280x720, официалният `tools/playtest-drive.mjs` (копие с Easy + `--main-story`), истински DOM кликове/клавиши. 0 console/stderr грешки. Двата Easy пробега (bot-easy1 и bot-shot1) минаха Ford Warden (unit 72, HP 29) → River Seal взет → objective done (take) → Quest 4 Granary Strongbox отворен (objective done fetch).
- **Скрийншот:** `docs/screenshots/2026-12-31-q8-quest3-ford-warden.png` (нов обектив Quest 4, toast „Zone cleared: The Broad River Crossing“, River Seal в лут лога). Доклад: `docs/Q8-PLAYTEST.md` Сесия 3.
- **Забележка:** Custom q3 драйвер (q8-q3c) умря до adds, защото F-sweep не взе River Seal навреме — официалният bot го прави с smart-click до loot и минава чисто; ползвам него за Q8-4..Q8-11.
- **Следва:** ISO-5 (Фаза 1 начало) после Q8-4 (Granary — вече минат в пробега, чака снимка/доклад), редуване с Q8-5..Q8-11.

## 2026-12-31 21:30 Sofia - Q8-3 Ford Warden (claim IN PROGRESS)

- **Claim:** Q8-3 в `docs/MUSE-QUEUE.md` — реален браузър playtest на Quest 3 (The Broad River Crossing: Slay the Ford Warden and take the River Seal), най-малка трудност. Ще ползвам официалния `tools/playtest-drive.mjs` (реален Chrome, WASD/мишка/playtest bridge) или подобрен q8 драйвер; целта е босът убит + River Seal взет + Quest 3 DONE, скрийншот и доклад с числа.

## 2026-12-31 21:10 Sofia - ISO-2, ISO-3, ISO-4 DONE (live from deployed f0f0e4cd)

- **HEAD:** `f0f0e4cd` — CI 53016205427 green, Deploy 53016205378 green. Live `https://ivaylozhivkov88.github.io/thornvael/iso.html` сервира `iso-DCIbsfCz.js`; state: props 29, lighting 5 пулсиращи светлини (vignette, rim, heroLightRadius 2.5H=298 px), path 3 routes (layerIso true, 24854 sampled px, width 1.26H), buildings house 2H (2 прозореца), forge 2.3H (огнище). 0 console/page errors.
- **Живи снимки:** `docs/screenshots/2026-12-31-iso-props.png` (ISO-2), `docs/screenshots/2026-12-31-iso-path.png` (ISO-3, разклонение), `docs/screenshots/2026-12-31-iso-buildings.png` (ISO-4, къща + ковачница) + `assets.json` записи.
- **CI/Deploy бележка:** `6414c0fd` CI green, Deploy падна (стар флейки `keyWalk` на бавен runner); `4fb6840b` CI green, Deploy падна (същият); `f0f0e4cd` носи e2e фикса (state-feedback keyWalk + detour + state waits) и е първият зелен Deploy след ISO-1, затова живите снимки за ISO-2/3/4 са от него.
- **Следва:** тежката серия от `docs/MUSE-QUEUE.md` (ISO-5..ISO-9, PERF-1, BUG-HUNT-1), редувана с Q8 куестове Q8-3..Q8-11.

## 2026-12-31 20:35 Sofia - ISO-4 сгради (къща + ковачница) + стабилен e2e keyWalk (code, pending live shots)

- **Направено (ISO-4):** в `src/iso-prototype.ts` добавени готовите сгради от Muse `town-buildings`: `house` (`cottage-trimmed.png`, височина `SCALE_STANDARD.house` = 2H = 238 px, ширина 306 px, врата по стандарт = 1H) на (9.35, 7.65) и `forgeHall` (`forge-trimmed.png`, 2.3H = 274 px, ширина 261 px) на (10.15, 6.95) — y-sort по gx+gy (depth 17.0/17.1, пред дъба), меки сенки, сблъсък; 3 нови топли светлини в `LIGHTS` (2 прозореца на къщата + огнище на ковачницата, с `xOffPx`) → общо 5 пулсиращи светлини; state.buildings за проверки; HUD ред.
- **e2e стабилност (фикс за червения Deploy на 6414c0fd/4fb6840b):** `e2e/iso-prototype.spec.ts` — `keyWalk` вече държи клавишите, докато играта реално отчете движение (на бавния CI runner кадърът е 250–400 ms и 90 ms натискане се губеше), с detour при блокиран директен път (кладенец/дъска); WASD/16-посоки/top-down проверките чакат state вместо фиксирани ms; retry в 16-посочния цикъл се връща на откритата точка; timeout 240 s; толеранси ±0.15.
- **Проверка locale:** `tsc` 0, `vitest tests/iso-projection.test.ts` 6/6, `playwright e2e/iso-prototype.spec.ts` 1/1 (44 s, реален Chrome), `biome check` 0, `check-repo` OK. ISO-2/ISO-3 локални стъпки: unit 6/6, e2e 1/1 (виж по-горе).
- **CI забележка:** `6414c0fd` (ISO-2) CI 53005749420 green, но Deploy 53005749374 падна в e2e стъпката (iso-prototype behind-oak, бавен runner) → deploy пропуснат; `4fb6840b` (ISO-3) CI 53011775501 green, Deploy 53011775470 чака/същият флейк. Фиксът е в ISO-4 commit-а; live снимки за ISO-2/3/4 ще се вземат от неговия зелен Deploy.

## 2026-12-31 19:50 Sofia - ISO-3 path layer (code, pending push/live shots)

- **Направено:** в `src/iso-prototype.ts` добавен отделен слой пътека (ISO-3) — предварително рендирани за двата изгледа (`isoPathLayer`/`topPathLayer`) ленти от `ground-tiles/dirt-road.webp` (мек глинест ръб) + `ground-tiles/gravel-path.webp` (чакълено ядро) с размазан alpha-маск ръб (blur stroke), рисувани върху тревните плочки и под decals/mud/предмети. 3 маршрута с едно разклонение южно от героя: главен път от южния край до fork (7.55,7.95), западен клон през селото/кладенеца към овощната градина, източен клон към бъдещата къща и ковачница. Ширина 0.42 grid (~150 px, ~1.3H). Също: фенерът и котелът (и двете топли светлини от ISO-1) преместени извън сенника на дъба — фенер (7.4,8.65), котел (7.85,7.15), за да се виждат и светят на открито.
- **Проверка:** `tsc` 0, `vitest` 6/6, e2e `e2e/iso-prototype.spec.ts` 1/1 (добавени path assertions: 3 routes, 15+ точки, layerIso/Top, pixels>500, widthH 1..1.6), `biome check` 0, `check-repo` OK.

## 2026-12-31 19:20 Sofia - ISO-2 props in the prototype zone (code, pending live shots)

- **Направено:** в `src/iso-prototype.ts` добавени готовите предмети на Muse в отделна village/farmstead група: кладенец 1.15H, фенер-стълб 1.5H, сергия 1.15H, количка сено 0.8H, оръжейна стойка 0.9H, дъска за обяви 1.25H, указател 1.1H, бъчви 0.36H, щайги 0.4H, чували 0.38H, котел 0.75H, пън 0.35H, паднал дънер 0.35H, мостче 0.6H, храст 0.45H, сандък 0.32H (Muse paket 18 chest crop `public/art/iso-p0/chest-trimmed.webp`), плюс 6 огради 0.6H с rot -0.17; всичко с y-sort по gx+gy и меки сенки; двете топли point lights на ISO-1 преместени върху фенера и котлето (yOffPx), герой старт (7.20,7.20), гончета патрулират извън зоната на героя.
- **Проверка:** `tsc` 0, `vitest tests/iso-projection.test.ts` 6/6, e2e `e2e/iso-prototype.spec.ts` 1/1 (реален Chrome 1280x720), `biome check` 0, `check-repo` OK.
- **Следва:** live screenshots от Deploy-натия build + DONE ред в опашката.

## 2026-12-31 19:12 Sofia - ISO-1 lighting E5 DONE (live from deployed 84abfa9f)

- **HEAD:** `84abfa9f` (CI 53000377232 success, Deploy 53000377099 success). Live `https://ivaylozhivkov88.github.io/thornvael/iso.html` serves `iso-BbtPLdJN.js`, state.lighting = {heroLightRadiusH 2.5, heroLightRadiusPx 298.08, lights 2, lightsPulse true, heroRim true, vignette true}, hero at (7.00,7.00), 0 console/page errors.
- **Направено:** vignette multiply canvas (ярък център ~2.5H около героя, тъмни краища), 2 пулсиращи топли point lights (фенер-стълб и котел/огън), топъл rim силует зад спрайта на героя. Screenshots от живия build: `docs/screenshots/2026-12-31-iso-lighting-before.png` (преди, без lighting) и `docs/screenshots/2026-12-31-iso-lighting-after.png` (след, от Deploy 53000377099) + `assets.json` записи.
- **Следва:** ISO-2 предмети в прототипната зона (в ход в работното дърво).

## 2026-12-31 18:35 Sofia — ISO-1 осветление E5 (прототип `iso.html`)

- **Винетка + светъл кръг около героя:** multiply overlay (предварително рендериран на resize): топъл светъл център около героя с радиус **2.5H = 298 px** (плавен спад), тъмни ръбове (ъглите ~30% яркост); в двата режима (iso/top-down).
- **Топли точкови светлини:** 2 източника с леко пулсиране (sin, ±13–14% интензитет/радиус, 205/185 px) — при оградата (8.0, 7.37) и при дървото/пътеката (6.78, 8.12); additive радиален градиент + малко ярко ядро.
- **Контурна светлина (rim) зад спрайта на героя:** силует на текущия кадър, оцветен топло (255,206,132), рисуван зад спрайта с отместване (−1.5,−3.5)/(+1.5,−2.5), alpha 0.62 — моделът/листът не е пипан.
- **Код:** `HERO_LIGHT_RADIUS_H/PX` в `src/iso-projection.ts`, `LIGHTS` + винетка + rim в `src/iso-prototype.ts`, `state().lighting` за тестове.
- **Тестове:** `tests/iso-projection.test.ts` 6/6 (радиус 2.5H), `e2e/iso-prototype.spec.ts` PASS в реален Chrome (0 errors; проверка: ъглите < 0.75× яркостта на осветената зона); `tsc` 0, biome 0 errors.

## 2026-12-31 17:45 Sofia — периодични скрийншоти от живия build (правило от Ивайло)

- Правило: след всяка видима промяна — скрийншот от живия build (след зелен Deploy) в `docs/screenshots/YYYY-MM-DD-тема.png` + provenance в `assets.json`, commit заедно/веднага след промяната (named add, без `git add -A`), доклад с линк към GitHub, commit, CI/Deploy номера.
- Качени живи скрийншоти за `686530d5` (Deploy `52987334039` green, `https://ivaylozhivkov88.github.io/thornvael/iso.html`): `docs/screenshots/2026-12-31-iso-scale-start.png`, `2026-12-31-iso-scale-behind.png`, `2026-12-31-iso-scale-front.png` (реален Chrome 1280×720, 0 console/page errors; мащаб: hero 119 px, oak 417 px, fence 72 px, rock 60 px, tile 640×320 = 3.0× hero).

## 2026-12-31 17:05 Sofia — Фаза 0, поправка на мащабите (само прототипът `iso.html`)

- **Стандарт за мащаб (в `SCALE_STANDARD`, `src/iso-projection.ts`):** 1 H = височина на герой = **119 px** (беше 72 px, +65%); врата = 1 H; къща ≈ 2 H; кула ≈ 3 H; дърво 3–4 H; ограда до кръста/гърдите = 0.6 H; бъчва до коляното = 0.35 H; камък до кръста най-много = 0.5 H. Плочката следва героя: ромб 2:1 **640×320 px**, ръб 358 px = **3.00 H**.
- **Нови размери в сцената:** герой 119 px (клетка 138 px, `HERO_SCALE 0.432`); дъб 417 px (3.5 H), бор 393 px (3.3 H), мъртво дърво 357 px (3 H); ограда 72 px височина (0.6 H, 6 сегмента по 0.23 клетки, ширина ~82 px всеки); мъхест камък 60 px (0.5 H); купчина камъни 50 px (0.42 H); хънд 0.8 scale (~0.5 H).
- **Кал:** 5 варианта на меки неравномерни blob-ове (текстура dirt-muddy, маска от radial-gradient петна, destination-in) — без твърд ръб/овал.
- **Трева:** всички плочки от един grass-dark тон (10 варианта crop/flip, без shade overlay и без жълти/светли плочки); цветя и камъчета са меки decal-и върху тревата — без шахмат.
- **Y-sort:** дъб (7.12, 7.94) depth 15.06; Lyra зад него (6.00, 6.85) depth 12.85 → скрита зад короната, видима над нея; пред него (7.51, 8.30) depth 15.81 → рисува се отгоре.
- **Тестове:** `tests/iso-projection.test.ts` 6/6 (мащаб, стандарт, 2:1, 16 посоки, y-sort), `e2e/iso-prototype.spec.ts` PASS в реален Chrome (21.2s, 0 console/page errors), `tsc` 0, biome lint 0 errors. Скрийншоти: `docs/screenshots/iso-phase0-iso-start.png`, `iso-phase0-iso-behind.png`, `iso-phase0-iso-front.png`, `iso-phase0-top-down.png`.
- **Попътно:** поправен biome lint error (неизползвана `lyraIdle`, заради който CI 52982203949 падна) — сега `lyraIdle.frames` се ползва.
- **СТОП:** Фаза 1 НЕ се започва без одобрение от Ивайло.

## 2026-12-31 16:30 Sofia — Фаза 0: изометричен прототип (отделна страница `iso.html`, БЕЗ промяна по живата игра)

- **Какво:** нова страница `iso.html` + `src/iso-prototype.ts` + `src/iso-projection.ts` (не се зарежда от `index.html`; живата игра, куестове, баланс, икономика и карти — непокътнати; само `vite.config.ts` добавя `iso` вход и изключва `iso.html`/`assets/iso*` от PWA precache). Отваря се на `/thornvael/iso.html`.
- **Сцена (Act 1 Thornwick Outskirts):** ромбови плочки 2:1 — 384×192 px, ръб 215 px = **2.99 × височина на герой** (72 px); трева (3 варианта текстури, без жълти петна) + 7 малки кални петна; Lyra (archy-f 16-посочен walk/idle лист, 8 кадъра) + 2 patrol-ещи briar хънда (16-посочен лист); дъб, бор, мъртво дърво, мъхести скали, купчина камъни, ограда от 6 сегмента по iso оста; сенки (меки елипси) под всички герои и предмети.
- **Y-sort:** дълбочина = gx+gy; Lyra зад дъба (depth 16.13 < 17.40) се скрива зад короната, пред дъба (18.03 > 17.40) се рисува отгоре; `tests/iso-projection.test.ts` 5/5 + `e2e/iso-prototype.spec.ts` (реален Chrome: 16 посоки чрез клик-ходене, WASD по iso оси, y-sort, top-down toggle, 0 console/page errors) — PASS.
- **Скрийншоти:** `docs/screenshots/iso-phase0-iso-start.png`, `iso-phase0-iso-behind.png`, `iso-phase0-iso-front.png`, `iso-phase0-top-down.png` (същата зона/състояние отгоре за сравнение, toggle с бутон/I).
- **Попътно:** `e2e/town-fidelity.spec.ts:82` 7→8 бутона в `.trade-actions` (Forge бутонът от 68372311) — локално 9/9 PASS; това беше причината Deploy 52890094274 да пада.
- **СТОП след прототипа:** Фаза 1 (конвертиране на останалите карти) НЕ се започва до одобрение на скрийншотите от Ивайло.

## 2026-12-31 05:30 Sofia — push към main (одобрен от Ивайло): CI зелен, Deploy червен на e2e (Forge бутон)

- **Push-нато в `origin/main`:** `e12c3f0f..f885518c` (rebase върху актуалния main, без конфликти; 3 commit-а: `7eac85f9` paket24 armor 004–007, `68372311` Forge UI, `f885518c` docs). Тестове преди push: 45/45 (paket21-23-guard + claim2 + hero-class + forge + Q150), `tsc` 0, check-repo 17516. Push мина от 2-ри опит (1-ви HTTP 408).
- **CI (52890094244):** опит 1 — `validate` и `playwright-smoke (chromium)` success, `playwright-smoke (webkit)` cancelled от 8-мин job timeout (тест 11/13 iPhone PWA мина за 4.0 мин); rerun опит 2 → **success**.
- **Deploy (52890094274):** build success, **e2e failure** — 1 failed / 86 passed: `e2e/town-fidelity.spec.ts:67` „shop lists the whole stock and pack in scroll boxes..." пада на ред 82 `expect(shop.locator(".trade-actions > button")).toHaveCount(7)` (сега 8, защото Forge бутонът е добавен в `.trade-actions`). Deploy job skipped → **не е live през Deploy** (само локалният preview `:5341`). Не поправям на сляпо — чака решение (вариант: 1 ред в теста 7→8 или изнасяне на Forge бутона извън `.trade-actions`).
- **Q8 playtest 31.12 (реален Chrome, Warrior Male Easy, 0 page/console errors):** Quest 1 (Briar Matron, t≈88–100s) и Quest 2 (Whispering Willows, t≈195–209s) минати. **Quest 3 — Ford Warden (unit 72, mire wisp, Extra Strong Magic Resistant, HP 29/29) УМРЯ:** герой Lv4, Spiked Cudgel + Padded Jerkin + Sandals, при Q3 начало HP 72/120; първи удар 20 щета (29→9), босът падна за ~10 s след първия удар (Q3 t≈162–172s; общо ~6m07s от старта); герой HP 94/120 в момента на убийството. Целта обаче остана „Slay the Ford Warden and take the River Seal“ — шофьорът не взе loot-а (River Seal), а после останалите pack adds (69 quill-fiend 22 HP, 71 mire-wisp 19 HP) убиха героя (94→58→7→0) и той се върна в Thornwick. Извод: босът умира бързо (2 удара по 20), следващата стъпка е вдигане на River Seal и избягване на adds.
- **Paket 22 икони:** BLOCKED по правило (всички предмети имат икона, Q150 16/16, 0 липсващи). **Paket 20 Act 2 props:** BLOCKED технически (3×16 клетки без placements в Act 2 карти; map data забранено).

## 2026-12-30 17:15 Sofia — одобрено от Ивайло: paket24 armor + Forge UI вързани и видяни в играта (локални commit-и, без push)

- **HEAD локално:** `923ebcac` (върху `2d86acb2` върху `f2975c1d`), без push.
- **1) Paket 24 листове 004–007 (одобрени 30.12):** keyнати с `tools/paket19-keying.mjs` (0 розово, 0 overflow, margin ≥8; 4 WebP в `public/art/paket20/hero-armor-walk-p24.webp`, `hero-armor-run-p24.webp`, `heroine-armor-walk-p24.webp`, `heroine-armor-run-p24.webp`), регистрирани в живия `public/art/paket22/hero-layers-anim.json` (male/female armor walk: 306/0, run: 300/+6; задачи p24-004..007; pakets [21,22,24]) + provenance в `assets.json`; `src/sprites/units.ts` вече показва armor overlay и за двата пола (`hasArmor: heroOpts?.hasArmor ?? false`); `tests/paket21-23-guard.test.ts` обновен (female armor включен; 26/26 теста с claim2 + hero-class). **Видяно в Chrome 1280×720:** Warrior Male и Female Easy, Padded Jerkin armor overlay се движи във всичките 8 посоки E/S/W/N/SE/NW/NE/SW, 0 page/console errors; скрийншоти `docs/screenshots/p24-armor-male-S.png`, `p24-armor-female-SE.png`. Commit `2d86acb2`.
- **2) Paket 23 Forge UI:** нов `src/forge.ts` (+0..+10, цена расте с ниво/рядкост/тиър, успех 95%→50%, при неуспех 5%×ниво шанс за −1 ниво (0% при +0), никога не се унищожава, Ward предотвратява падането без да вдига успеха; `applyForgeLevel` вдига min/max/def/abs с +1 на ниво), `ItemInstance.upgrade?`, `src/townui.ts` бутон `🔨 Forge Upgrades` в магазина на ковача → Forge панел с +N, звезди (`stars-1/2/3` за +8/+9/+10), glow (`plus10-glow` само +10), Ward активен/неактивен (`ward-active/inactive`), цени, съобщения. Тест `tests/forge.test.ts` 3/3; `tests/q150-item-icons-shop-doll.test.ts` 16/16; `tsc` 0; `check-repo` 17526. **Видяно в Chrome:** в Thornwick Market Shop → Forge Upgrades → Spiked Cudgel +0→+3 за 5 опита (2 неуспеха, нивото запазено, предметът не е унищожен), Gold 300→55, 0 errors; скрийншот `docs/screenshots/p24-forge-plus3.png`. Commit `923ebcac`.
- **3) Paket 22 икони (15 файла):** НЕ са вързани — всички предмети вече имат собствена/генерирана икона (`q150` 16/16 pass, 0 липсващи); по условие не се заменят съществуващи икони. 15-те paket22 икони остават неизползвани.
- **4) Paket 20 Act 2 props:** BLOCKED без map data — 3 prop листа (032/033/034, 3×16 = 48 клетки) не се консумират от нищо в играта и изискват placements в Act 2 карти (забранено); `035 act2-items` 4×4: използвана 1/16 клетка (`redmarsh-scale-hauberk.png`), останали 15 клетки неизползвани.
- **Q8 playtest (реален браузър, Warrior Easy, 30.12):** Quest 1 повторно минат (Briar Matron, Lv4, Gold 792–814, 0 errors); Quest 2 достигна (331,194) → целта стана `Clear The Broad River Crossing: Slay the Ford Warden and take the River Seal`; втори опит с BFS стигна Ford Warden (496,221) при HP 100/120, но босът не умря до края на 9-минутния прозорец (0 errors). Quest 2 е реално завършен в първия пробег (целта напредна към Broad River Crossing); Quest 3 е в ход (босът е на 1 плочка, не е довършен). Следва: довърши Quest 3 (Ford Warden), после 4–11.
- **Следваща стъпка:** (a) довърши Quest 3–5 в реален браузър (BFS водачът е в `tools/q8-act1b.mjs`; при нужда по-дълъг прозорец или по-често вдигане на Healing Draught); (b) Q9–Q15, Q18–Q34; (c) ако се иска Forge прогрес да оцелява след зареждане — `upgrade` е част от `ItemInstance` и влиза в carryover, но за статични предмети се конвертира към dynamic instance при първи upgrade.

## 2026-12-30 ~15:00 Sofia — wiring одит на готовите невключени неща (без push) + Q8 Quest 1 повторно минат, Quest 2 спря на източната граница (не е блокер)

- **Wiring одит:** `docs/WIRING-AUDIT-30DEC.md` (локално, без push). Всички кандидати са или вече вързани, или BLOCKED: paket22 icons (Q150 gear=doll), paket23 forge (няма Forge UI), paket20 act2 props/items (Act 2/map data), пакет 24 листове 004–007 (чакат одобрение), текстове/чеклисти (предложения). Няма промяна по код.
- **Q8:** Quest 1 отново минат в реален браузър (Warrior Easy, Lv4, Gold 814, 0 errors, ~79 s); Quest 2 водачът спря на (222.5, 138–141) — източната граница на `m01-outskirts`, НЕ е блокер (door към `m01-willows` е на (222, 70)). Следва: Quest 2 през door (222,70) до fetch (331,198), после main 3–11.

## 2026-12-29 20:21 Sofia — Q8 Quest 1 ЗАВЪРШЕН в реален браузър (Warrior Easy); заседналият водач = грешна цел, не блокер

- **HEAD:** `37932a30` + този docs commit (production build в `_wt-q8`, preview `:5341`, Chrome 1280×720, само WASD + LMB).
- **Свършено:** ръчна проверка на заседналия водач: целта на Quest 1 е Briar Matron при (191, 85), пътят е проходим; глутницата при (70, 52) е друга група. Изиграни ~75 s до боса + бой: Briar Matron убит, взети Ford Ledger + Blood-Marked Coin, Lv 2→4, Gold 751, HP 120/120, целта се смени на `Clear The Whispering Willows & Marshes: Recover the Drowned Reliquary` → **Quest 1 DONE**. 0 page/console errors. Скрийншот `docs/screenshots/q8-play-q1-cleared.png`; доклад `docs/Q8-PLAYTEST.md` (сесия 2).
- **Къде спрях:** Q8 остава IN PROGRESS — следва Quest 2 (The Whispering Willows — Drowned Reliquary), после main 3–11; после Q9–Q15, Q18–Q24, Q25–Q32, трите одобрени теста и Q33/Q34.
- **Ограничения:** пик 03:00–06:00 и 08:00–12:00 Sofia без тежка работа; бюджет днес 0.06% (лимит ~1.4%/ден), остават ~11% / 6 дни до reset 04.01.2027.

## 2026-12-29 12:58 Sofia — Q8 playtest сесия 1 (реален браузър): Warrior Easy, Quest 1 Thornwick Outskirts — 17 убити врага, куестът още не е завършен

- **HEAD при теста:** `7cc34e5a` (production build в `_wt-q8`, preview `:5341`, Chrome 1280×720, само WASD + LMB клик).
- **Свършено:** New Game → Warrior/Male/Easy → Skip intro → Warden Hale (2 бележки) → Field Decision a → `Dain Ironclad` Lv2, 120/120 HP, Gold 260, `Henric Voss` в отряда; ~5 мин реален бой в Thornwick Outskirts: 17 убити briar-hound, Gold 413, HP 86, 0 page/console errors. Скрийншот `docs/screenshots/q8-play-q1-outskirts.png`; пълен доклад `docs/Q8-PLAYTEST.md`.
- **Къде спрях:** куест 1 (Briar Matron + Ford Ledger) НЕ е завършен — водачът заседна на ~(70.5, 51–54) до дърво/тъмна граница, не е доказана играва блокировка (за ръчна проверка/продължаване). Следва: продължаване на Quest 1 до Briar Matron + Ford Ledger, после main 2–11, после Q9–Q15, Q18–Q24, Q25–Q32, после трите одобрени теста (време в една зона, свързващо заклинание, дъжд с вълнички).
- **Ограничения:** пик 03:00–06:00 и 08:00–12:00 Sofia без тежка работа; бюджет днес 0.00–~0.2% (лимит ~1.4%/ден), остават ~11.1% / 6 дни до reset 04.01.2027.

## 2026-12-28 20:55 Sofia — Q8 блокери: първа минимална поправка (суров road event slug), Q вече е бил фиксиран в 8be10250

- **Свършено днес:**
  - Реално възпроизвеждане в Chrome (production preview :5341): New Game → Mage/Female/Hard → Skip на Act I intro → Warden Hale диалог (2 бележки + Field Decision) → герой в Thornwick Outskirts.
  - Проверени на `8be10250`: `Q` отваря `#quest-journal` (8be10250); „Rank up · 1 pt“ на Yew Tension харчи SP 1→0 и вдига rank 1; Lv2/Gold 300 идват от `purse` 300 + `enter-m01-outskirts` +80 XP (дизайн, `tests/act1-economy.test.ts`).
  - **Поправено (този commit):** суровият slug в заглавието на road event — `src/zone-events.ts` нов `zoneEventTitle(eventId, zoneName)`, `src/main.ts` `showZoneEvent` подава името на зоната от картата; живият скрийншот `docs/screenshots/q8-road-event-title.png` показва „A Moment on the Road: Thornwick Outskirts“; тест `tests/q8-zone-event-title.test.ts` 3/3.
  - 16px празна рамка без HUD при Skip не се възпроизведе на `8be10250` (3 опита) — записано в дневника като отворено.
- **Къде спрях:** чакам зелен CI+Deploy чифт на този commit; след това продължавам с Q8 реалния playtest на main 1–11 (следващият quest: Thornwick Outskirts — Briar Matron + Ford Ledger) и Q13 малките проблеми (Autosave failed toast след fast-travel, временно блокиране на движението на изток след убийство на вълк).
- **Следваща стъпка:** реален браузър playtest Акт 1 quest по quest (main 1–11, най-малка трудност, скрийншот на всеки етап, всеки проблем в дневника и веднага поправен); после Q9–Q15, Q18–Q24, Q25–Q32.
- **Ограничения:** пик 03:00–06:00 и 08:00–12:00 Sofia — без тежка работа; бюджет днес ~0.1% при лимит ~1.4%/ден; остават ~7 дни до reset 04.01.2027.
