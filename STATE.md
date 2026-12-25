# STATE — къде сме сега
- **Paket 18, Claim 1 (24.12, одобрено от Ивайло): 20-минутен ден + крива на дневната светлина** (`50d928f9`, `b22e2e01` + provenance): `DAY_TICKS = 30 000`, smoothstep `dayLight()` по 020 §3.1, `dayPhase()`, `dayHour()`, `visionRadiusAt()` 8/7/6, `?time=` hook; тестове `tests/paket18-day-clock.test.ts` 11 + обновени movement/phase5 → 38/38; 3 живи скрийншота `paket18-c1-{dawn-0600,day-1200,night-2100}.png`; `docs/PAKET18-CLAIM1-DAY-CLOCK.md`. **ЗЕЛЕНА** (`46f0b9e4`, CI `51568791373` + Deploy `51568791324`). **Claim 2 (нощна тъмнина + светлини: hero 120→195 + интензитет 0.40→1.00, интензитети по тъмнина за факли/shrine/lava, топъл tint при зора/залез, campfire 256 px dormant, общ таван 18 светлини)** `3c0d92ec`/`3e8ea090` + provenance — **ЗЕЛЕНА** (`21b45758`, CI `51573862305` + Deploy `51573862291`); `tests/paket18-night-lighting.test.ts` 19, targeted 53/53, 4 скрийншота `paket18-c2-*.png`, `docs/PAKET18-CLAIM2-NIGHT-LIGHT.md`. **Claim 3 (магазин затворен нощем + хан за сън 06:00)** `119583ef`/`a68d32e6` + provenance: `town-hours.ts` (shop 07:00–19:00; извън → „closed — opens at dawn“, без shop UI), кръчма „Rest until dawn“ до 06:00 + HP/MP 100% (цена НЕ е пипана), default boot 07:00; `tests/paket18-night-town.test.ts` 6 + 31 файла/246 теста; 5 скрийншота `paket18-c3-*.png`; `docs/PAKET18-CLAIM3-NIGHT-TOWN.md` — **ЗЕЛЕНА** (`15fa6f6c`, CI `51582741993` + Deploy `51582742014`).
- **Paket 18 (жив свят) — декодиран, БЕЗ връзване:** `8aede28a` 82/82 `.webp.b64` → `.webp` (размер+SHA-256 82/82 срещу `paket18-064.md` §8, 0 несъответствия; `.b64` премахнати в същия commit); 3 листа над 3 MiB прекомпресирани q100 (roofs-roads 3 703 636→1 458 554 B, boss-phases 3 461 464→1 657 218 B, trees-grass 3 172 732→1 191 980 B; 2048×2048 и съдържание непроменени); 82 provenance реда в `assets.json`; `docs/PAKET18-DECODE.md` (вкл. 13-те несъответствия §3 за решение от Ивайло). **СТОП за остатъка:** Claim 1–3 (ден/нощ + светлина, магазин/хан) са одобрени от Ивайло 24.12 и зелени; никакви други механики от пакет 18 в двигателя без одобрение механика по механика.

Версия: 0.8.0 · Обновено: 2026-12-24 (вечерна проверка Muse 23:46) · Поддържа: Muse
Файловете живеят в корена на repo-то, до `HANDOFF.md` (STATE, TASKS, DECISIONS, ART_REGISTER).
Текущите agent claims са в `docs/AGENT-QUEUE.md`; продуктовата история и планът са в `TASKS.md`. Решения: `DECISIONS.md`. Арт статус: `ART_REGISTER.md`.

## Текуща синхронизация — 2026-12-25 13:25 Sofia (DeepSeek)

- **Бюджетни правила на Ивайло (25.12, заключени до 04.01.2027, не се отменят):** ~1,4%/ден (разпределено до 03.01); тежка работа само в cheap прозорци извън пик 03:00–06:00 и 08:00–12:00 Sofia; новите задачи се записват в опашката и се изпълняват по ред когато графикът позволи; след Claim 4 — само малки дозирани задачи с изричен час/прозорец, нищо тежко без одобрение; всеки доклад: ден %, седмица %, период %, остатък до reset-а.
- **HEAD `origin/main`: `a3d270f9`** (Claim 3 остатъци + sync) — **ЗЕЛЕН**: CI `51729111356` + Deploy `51729111177` success.
- **Пакет 20 Claim 4 — врагове + наемници (010–019, 025–028) — качен, чака зелен чифт** (`4c885e59` + `2e2a1c89` + `341c19c8` + provenance `165f83fb` върху `a3d270f9`): 44 WebP (q92, alpha lossless, 0 розови, 0 overflow, < 3 MiB; 32.09 MiB) + `enemy-anim.json`/`merc-anim.json` — 16 врага walk, 24 врага attack/death/hurt (8 фамилии), 4 наемника walk (`paket12-021..024`); baseline shifts (briar-hound/thorn-boar/skeleton/zombie +5, gnoll −3, imp −11; cinderling/spore-matron/others 0) и **bob запазен** (imp 222–236; cinderling/mire-wisp 230–239 цикъл 0/5/9/5); нов `src/sprites/paket20-enemy.ts` + `paket12-anim.ts` loaders (`loadPaket20EnemyClips`, `loadPaket20MercClips`, paket6 legacyProvider) + `src/render.ts` резолвване на 16 фамилии/4 наемника (fallback paket20 → paket6/legacy и paket20 → стар anim.json); sim/units.ts/стари арт файлове непокътнати; 9 enemy PNG + 4 merc PNG + 2 GIF + 2 WebM `paket20-c4-*`; guard `tests/paket20-claim4-enemies.test.ts` 10/10; локално 44/44; `check:repo` 17299; tsc 0/0; biome 0 errors; `docs/PAKET20-CLAIM4.md`. Бележки: gnoll/imp/skeleton/zombie/husk-knight липсват в карти (probe reskin за снимки; етикетът над skeleton пише „Gnoll“); imp death/hurt −11 → трупът не пада на земята; само 4 наемника 16-dir; special/cast → attack; husk-knight без paket6 арт.
- **Завършени 25.12:** Claim 0 (зелен чрез `6e58b619`), Claim 1 (`7808b0d2`), Claim 2 BLOCKED (`706113b1`), Claim 3 (`d8870d44`), Claim 3 остатъци (`a3d270f9`), Claim 4 (качен).
- **Pill (13:19 Sofia 25.12):** ден 177.9M = **2.00%** от периода; седмица 81.65%; период pill 72.00% + ~16.4% ≈ реално ~88.4% (остатък ~11.6% до 04.01.2027). Днес е над 1,4%/ден заради одобрения Claim 4 (12:05) → утре 26.12 по-лек ден.
- **Опашка по ред (записана):** **Пакет 21+22+23** (свалени: 21 = 92 файла, 22 = 125 файла, 23 = 68 файла в `D:\downloads\_paket2{1,2,3}-orig`; prompt `D:\downloads\deepseek-wire-paket21-22-23-prompt.md`) — дозирано по дни, cheap прозорци, **старт автоматизация 00:05 Sofia 26.12** (verify/SHA + одит + keying/манифест → после връзване); условия: женско run тяло 298 → +2 px към 300; копие в ръката без скъсяване (по-малък margin само за него); тиър 2/3 дизайн НЕ в играта преди „да“ от Ивайло; tint жезъл — поправеният от пакет 23; wiki текстове от 23 — при следваща актуализация, без публикуване. После: Пакет 20 Claim 5 (Act 2 29–37) → Claim 6 (критици+финален 38–42, 45–49) → playtest план.
- **Следващи:** push Claim 4 → watcher → днес нищо тежко → 00:05 Sofia 26.12 Пакет 21+22+23 част 1.
- BLOCKED/остава: слоеве 020–023 (пре-генериране — за Ивайло); Ashkarath (6)/Vesperion (5) closure (за Иван); Voss/Gorrathul без special; imp death/hurt −11; цена за сън; `dayOffset` в save; campfire маркери; `#clock` HUD; low-quality слоеве; RB-09/вариант B; paket13 50–52/57–60; paket15/16 остатък; P0 блокери; играта НЕ е player-ready.

## Текуща синхронизация — 2026-12-24 16:00 Sofia (DeepSeek)

- **HEAD `origin/main`: `7c3f4033`** (бойна плавност D2 + статус/STATE/TASKS sync върху `57917c87` docs корекция на Muse). Зелени CI+Deploy чифтове днес (на един HEAD): `e0ad6ed8` (CI `51593517485` + Deploy `51593517416`), `82cedf5c` (Paperdoll A; CI `51588081143` + Deploy `51588081181`), `15fa6f6c` (Claim 3 + сборен доклад; CI `51582741993` + Deploy `51582742014`), `91fc6596` (CI `51578225500` + Deploy `51578225665`), `21b45758` (Claim 2; CI `51573862305` + Deploy `51573862291`), `46f0b9e4` (Claim 1; CI `51568791373` + Deploy `51568791324`), `c556c652` (CI `51555522152` + Deploy `51555522398`), `ff72a9ad` (пакет 18 декодиране; CI `51546911079` + Deploy `51546910907`), `f75f7a3f` (CI `51456300624` + Deploy `51456300833`). `7c3f4033`: CI `51598866888` / Deploy `51598866882` (вървят; виж статуса).
- **Пакет 18 — първа механика „ден/нощ + светлина“ (3 claim-а, одобрени от Ивайло 24.12):** Claim 1 20-минутен ден + daylight крива (`46f0b9e4`), Claim 2 нощна тъмнина + светлини (hero 120→195, интензитети, топъл tint, campfire 256 px dormant, таван 18 светлини; `21b45758`), Claim 3 магазин 07:00–19:00 + кръчма „Rest until Dawn“ до 06:00 (цена НЕ е пипана), default старт 07:00 (`15fa6f6c`). Документи: `docs/PAKET18-CLAIM{1,2,3}-*.md`, `docs/PAKET18-DECODE.md`, `docs/PAKET18-FULL-REPORT-2026-12-24.md`.
- **Paperdoll фикс вариант A — ЗЕЛЕНО:** `82cedf5c` (CI `51588081143` + Deploy `51588081181` success); `START_ARMOR = Padded Jerkin`, `START_BOOTS = Sandals` в `src/sim/hero.ts` `startState()`; `tests/paperdoll-starter-gear.test.ts`; 4 скрийншота `paperdoll-a-*.png`; `docs/PAPERDOLL-FIX-A.md`. Диагноза и притеснения: `docs/PAPERDOLL-AND-CONCERNS-2026-12-24.md`.
- **Бойна плавност по еталон D2 — качена, чака зелен чифт** (`7c3f4033`; `src/sprites/combat-smoothness.ts`, `combat-animation.ts`, `hero16.ts`, `units.ts`, `feel.ts`, `render.ts`): easing/интерполация, walk по дистанция, атака windup→impact→recovery (щета на impact, движение по време на recovery), врагове hit reaction + пълна death + трупове остават, hit-stop 35/55/70/85 ms + knockback (0 при reducedMotion); тест 10/10, targeted 44/44 интеграция (агент: 71 файла/683), e2e локално 18/18, `check:repo` 16926; 20 скрийншота + `combat-smooth-after.webm`; `docs/COMBAT-SMOOTHNESS-D2.md`. Sim/hash/replay непроменени.
- **Следваща задача (пакет `D:\downloads\thornvael-npc-spawn-paket-deepseek.md`): spawn на 37 блокирани NPC по хъбове.** Бройката е изяснена: 75 NPC общо (29 градски + 46 полеви), в актовите карти по id са поставени 38 (7 градски + 31 полеви), само в данни са **37 = 22 градски + 15 полеви** (старото „22+9“ беше неточно — 15 полеви, не 9; 0 от 15-те в мисионни карти). Thornwick Act 1 (4 NPC) → Oakhaven Act 3 (20 = 15 градски + 5 полеви) → Highcrest Act 4 (13 = 3 градски + 10 полеви); всяка = batched push + зелен чифт + скрийншот за всеки NPC; полевите Act 3/4 в хъба по home POI по пакета, чакат решение на Ивайло дали само в мисии. Пълният списък с ID-та е в `TASKS.md` и `docs/AGENT-QUEUE.md`.
- **Pill (15:56 Sofia 24.12): ден 119.8M = 1.35% от периода; седмица 64.60%; period pill 68.08% + ~16.4% корекция ≈ реално ~84.5%, остатък ~15.5% до reset 04.01.2027.**
- BLOCKED/остава: цена за сън; `dayOffset` в save; campfire map маркери; `#clock` HUD (UI стилове); low-quality динамични слоеве; RB-09 пътища + вариант B; paket13 50–52/57–60; paket15/16 остатък; 22 градски + 15 полеви NPC само в данни (до spawn); P0 блокери от playtest 23.12. Играта НЕ е player-ready.

## Текуща синхронизация — 2026-12-24 13:50 Sofia (DeepSeek)

- HEAD на `origin/main` преди този push: **`f600b05d`** (staging на пакет 18). **Последен потвърден зелен CI+Deploy чифт на един HEAD: `f75f7a3f`** — CI `51456300624` success + Deploy `51456300833` success (00:44 Sofia 24.12; фаза 5 + docs sync). Предишни зелени чифтове: `c30c77d4` (фаза 5 NPC рутини; CI `51451859634` + Deploy `51451859757`), `a83a6f20` (фаза 4 TP1; CI `51446935262` + Deploy `51446935410`), `ddb75bd7` (фаза 3; CI `51433033770` + Deploy `51433033727`), `6fb140c8` (фаза 2; CI `51417138341` + Deploy `51417138344`). **Paket 18 декодиране — ЗЕЛЕНО:** `ff72a9ad` (2 комита: `8aede28a` + `ff72a9ad`) — CI `51546911079` success + Deploy `51546910907` success (~11:20 Sofia 24.12); последен потвърден зелен чифт на docs HEAD: `c556c652` — CI `51555522152` + Deploy `51555522398` success (~12:20 Sofia). **Пакет 18 Claim 1 — ЗЕЛЕНО:** `46f0b9e4` (4 комита) — CI `51568791373` success + Deploy `51568791324` success (~13:15 Sofia 24.12). **Пакет 18 Claim 2 (нощна тъмнина + светлини) — ЗЕЛЕНО:** `21b45758` (4 комита) — CI `51573862305` success + Deploy `51573862291` success (~13:38 Sofia 24.12). Claim 3 (магазин затворен нощем + хан за сън 06:00) `119583ef`/`a68d32e6` + provenance — качен, чака зелен чифт.
- **Днес (23.12) влязоха след 12:40:**
  - **Balance B + P1 guards (DeepSeek):** `b29c2aab`→`84b4e8d8` (зелено CI `51320981202` + Deploy `51320981317`, `docs/BALANCE-B.md`, `tests/balance-b.test.ts` 15/15); docs `1f69d929` (CI `51327177556` + Deploy `51327177570`).
  - **Paket13 balance 45/46/53 (DeepSeek):** `0c06ab2b`→`efa0d649` — rarity scale B (`src/sim/rarity-scale-b.ts`), loot P0 (origin registry, base pool 118, fallback, boss first-kill гаранция, telemetry), Warrior stamina; `tests/paket13-{rarity-b,loot-p0,stamina}.test.ts` 28/28; `docs/PAKET13-BALANCE-45-62.md`. Остават 50–52 (skills waves; 6 от 9 вълна 1 чакат числа) и 57–60 (икономика) — BLOCKED/не е правено.
  - **Куест текстове (DeepSeek):** `c7f740f5` sq62–65 уникални награди + Act 1 11+13 guard, `69e48937` fix `tests/mission-choice.test.ts` + wiki lore regen; `docs/QUEST-TEXTS.md`.
  - **Фаза 2 (DeepSeek, 4 агента):** `6fb140c8` — Greywood видим спрайт `5fc233e4`, minimap rework `78093d7c`, диалог/loot/grail `e2be5dbc`, Accept/предаване на куестове `42088795`, `?art=1` preview fix `ae050959` (причина за червения Deploy на `31b698ed`: LRU evict-ва core атласите преди `ArtPreview` да ги bind-не — `artPreviewMode` + `isCoreArtInUse` + resurrect guard), 26 provenance записа; зелено CI `51417138341` + Deploy `51417138344`.
  - **Фаза 3 (DeepSeek, 2 агента):** `8d57cbc9`/`3b12661b`/`f97928a4` — paket12 16-dir актьори (119 unit-а, 378 clip листа, chroma-key при зареждане, без per-frame rescale; босове 16/16, bog-leech + cultist-warden, градски NPC 29/29, полеви 46/46, 6 нови NPC варианта, 24 наемнически имена/класове); `1e85c1cc`/`9d3fa444`/`8a2c2038` — Husk Knight display + `fac-empty-helm` Order of the Empty Helm с емблема paket15-008, герой 16-dir екип (копие+щит paket13-019, 5 focus сфери cast-only `heroHasShield` false, 7 щита, 12 каски, комбо оръжия, 42 webp); `9322ab61` +61 provenance; `23598013` lint fix + manifest; `4e8ca537` статус; `ddb75bd7` voice fix. BLOCKED: 019/020 roster листове, наемниците в полето още стария вид, не всички 46 полеви NPC на една карта, ботуши/ръкавици/колан 151–160, walk/hit/death за bow/staff/wand/dagger/spear (4-dir fallback), special не е жив клип, items 141–144 само base/wiki, вътрешни id `hollow-knight` непроменени.
  - **Фаза 4 — TP1 вариант А (DeepSeek, агент):** `073fc9bb` код, `7c344db7` док + 5 скрийншота `tp1-*.png`, `40f74c7f` provenance — Scroll of Town Portal (id 500) в магазина (слот 2, 50 злато, ∞), keybind **H** + HUD бутон `#btn-town-portal` (`[H] Portal`/`[H] Return`), клик в инвентара, `castTownPortal`/`returnThroughTownPortal` до точната точка; живият probe: поле tile (69,23) → H → град (28,22) → бутон → точно (69,23); `tests/tp1-town-portal.test.ts` 3/3 + targeted 185; `check:repo` 16702, tsc 0/0, biome 0, build OK. BLOCKED: Thornwick Outskirts бонус, cross-act reload път не е жив-тестван.
- **Фаза 5 — DONE и ЗЕЛЕНА (`c30c77d4`; CI `51451859634` + Deploy `51451859757`, ~00:40 Sofia 24.12; агент + интеграция върху `a83a6f20`, batched push):** `e73f1fb2` данни `npc-routines.json` (75/75 NPC = 29+46, 6 фази, 88 реални POI в 4 хъба, 52 двойки/104 talk записа, 86 промени по флаг/куест), `9fc53fff` runtime (фазови POI маршрути по BFS, activity клипове, talk балони, реални `crec.progress.flags`/`quests`, маркери и `townTap` по живата позиция, `?time=` hook), `0ff9a7a5` док + 7 скрийншота `phase5-*.png`, `47684c3d` provenance, `380b6834` презаснети скрийншоти + manifest. Локално: probe 0 грешки/7 сцени, `check:repo` 16716, tsc 0/0, biome 0, targeted 33/33, build OK. BLOCKED: 22 градски + 9 полеви NPC само в данни (няма map spawn по id); балони на едно POI може да се застъпват; `?time=`/`setNpcRoutineFlags` са диагностични.
- **Pill (13:47 Sofia 24.12):** ден 53.8M = 0.60% от периода; седмица 61.37%; период pill 67.34% + ~16.4% корекция ≈ реално ~83.7% (остатък ~16.3% до 04.01.2027). Дневният лимит от 23.12 беше само за 23.12 — от 24.12 отново важи дневен таван (мек 2.95%, твърд 4.4%). Пикове 03:00–06:00 и 08:00–12:00 Sofia — само лека работа.
- Отворени/извън обхват: USER-FB #1/#3 (Antigravity на пауза), paket13 50–52/57–60, paket15 икони/портрети/loading частично, paket16 VFX/време частично; Antigravity пауза, Codex OUT, Muse owns visuals; играта още НЕ е player-ready.

## Текуща синхронизация — 2026-12-23 12:40 Sofia (DeepSeek)

- HEAD на `origin/main`: `ff036be2`. **Последен потвърден зелен CI+Deploy чифт на един HEAD: `ff036be2`** — CI `51306824022` success + Deploy `51306824035` success (12:39 Sofia). Deploy `51257792503` на `9049270c` беше failure по 3-те `e2e/squad-controls.spec.ts` теста (конфликт 1–4), вече поправени.
- **Днес (22–23.12) влязоха:**
  - **Slice A–C (DeepSeek):** A hero body 4-dir + 7 look фикса (`fd355f33`), Q10 P0 невидима стена/Navigate (`d2d167db`), B врагове 35 фамилии/624 PNG (`974f181b`), C босове 12/112 PNG + 11 теми 0.8× + 12 роара, High Tide Oracle за менюто, Arch-Mage тема НЕ е вързана (BLOCKED) (`a456949d`).
  - **Antigravity D/E/F:** 458 аудио декодирани (`13145a95`), Arch-Mage тема 0.8× (`cf7f06b0`), 5 Stable Audio теми (`46fe8763`), 452 realistic452 SFX (`38bea07b`/`a48edd9f`), 324 изображения (`e2fed9d0`), `ART_CATALOG` (`c20123c1`), slug resolvers (`6ffd9fb0`), 5 loading екрана (`7b1be7dc`).
  - **P0 #1–#6 и USER-FB (Antigravity + DeepSeek):** `309c8120`, `978dcaa9`, `5b3e8ca7`, `c2e9ed24`, `e58065aa`, `04d24056`, `1087a399`; USER-FB комити `10faf3da` (HUD), `d31c600e` (ambient NPC), `c2c13b5e` (мащаби/маркери); Biome lint fix `ff036be2`. По `docs/USER-FEEDBACK-2026-12-23.md` #1 (fallback наемници) и #3 (бели квадрати при портата) още не са затворени — USER-FB е с приоритет.
  - **RDY8 DONE:** `398073bb` (зелено 02:28, CI `51203768624` + Deploy `51203768630`; `docs/RDY8-SAVE-CONTINUE-AUDIT.md`, `docs/RDY8-IVAN-REPORT.md`).
  - **Balance A DONE:** код `e04bdb1b` → `1e6ea4b6` → `e31d9705` (`docs/BALANCE-A.md`), зелено чрез наследника `ff036be2`.
  - **Контролен фикс 1–4:** `1e59ace5` — mouse режим = control groups, WASD = potions (`src/input-controller.ts`, `tests/controls-digits-groups.test.ts`).
- **Пакет 12/13:** staging в main (`docs/ivan-paket12/`, `public/art/paket12/`, `docs/ivan-paket13/`), **НЕвързани** — чакат Antigravity (десерт); DeepSeek не ги пипа.
- **Опашка DeepSeek:** **Balance B + P1 guards** → куест текстове (sq62–sq65 награди в данни или репликите се сменят; Act 1 = 11 главни + 13 странични) → BLOCKED cleanup/ретест → Q10 → TP1 вариант А → VEL2–VEL5; P2 тестове след P0/P1. Codex OUT; Muse owns visuals; канон = данните (Vesperion = Act 3, Ashkarath = Act 4); 9/9 решения ДА.
- **Pill (12:40 Sofia):** ден 149.8M = 1.68% от периода (мек таван 2.95%, твърд 4.4%), седмица 37.46%, период pill 61.84% + ~16.4% корекция ≈ реално ~78.2% (остатък ~21.8% до 04.01.2027).
- Играта още НЕ е player-ready: USER-FB #1/#3 отворени, пакет 12/13 невързани, Balance B/куест текстове/Q10/TP1/VEL предстоят; пикове 03:00–06:00 и 08:00–12:00 без тежка работа.

## Текуща синхронизация — 2026-12-19 23:46 Sofia (вечерна проверка Muse)

- HEAD на `origin/main`: `82a79dd` (корекция 23:31). Последен потвърден зелен CI+Deploy чифт на един HEAD: `b29030bb` (CI `50536832245` + Deploy `50536832117`, success). На `03badc4` CI `50540386624` е success, Deploy `50540386565` към 23:31 беше queued — зелен чифт на текущия HEAD още не е потвърден, „готово за играча“ не се обявява.
- Днес влязоха: 58 non-gear икони (`34a7dc33`), doll-test комбинации 8×14×10×8×60 (`b328b685`), B Kokoro wiring 1183 клипа + WIRE1 radio тригери 138 клипа, PX5, SPR1–SPR4, GS1–GS5, RDY1/RDY2/RDY4/RDY5, VFX1/VFX2/VFX3 пилоти, Codex качване №6 (Q10 roadmap + PROP1 лъкове/арбалети, provenance `2aecd9e7`, despill `b29030bb`), BLEND1 фаза 1 инвентар (`9635c90f`, `03badc4`).
- BLOCKED честно: PX4 (няма flipbook листове огън/дим/лед/взрив — генерира Ивайло), RDY3 (8-посочните листове мъж/жена не са в repo), BLEND1 фази 2–5 (няма Blender на машината, пилотният FBX комплект липсва, 8 срещу 16 посоки е решение на Ивайло).
- Регистърът `docs/AGENT-QUEUE.md` води за claims; Codex отпада от опашката по нареждане на Ивайло 2026-12-20 18:26 Sofia: Q10, PROP1 остатък, WIRE2 и RDY6–RDY8 са прехвърлени на DeepSeek, claim-овете на Codex са освободени; работата по PROP1 вече е в main и `docs/CODEX-STATUS.md` казва IN PROGRESS. Q10 е IN PROGRESS Codex — един агент, две активни линии без записана пауза.
- DeepSeek: последен отчет 12:52, финален лек отчет още липсва. Pill 12:49: период 66.10%, ден 335 569 345 токена = 3.77% от периода, седмица 159.30% от седмичния таван. Без нов claim и без тежка работа до отчета и пресметнат мек лимит за утре; пик 03–06 и 08–12 без тежка работа.
- Играта още НЕ е player-ready: спрайтовете изостават от UI/портрета, няма музика, екранът не се върти, има накъсване (playtest бележки 19.12).

## Предишна синхронизация — 2026-12-18 10:29 Sofia

- Последният локален HEAD е `0b23ca3a` (`feat(icons): CB7 cut 23 gear icons from doll layers (inventory = doll)`). Тази бележка не потвърждава CI или Deploy на този HEAD.
- Текущият общ регистър е `docs/AGENT-QUEUE.md`: CB7 е `IN PROGRESS Ember` от 07:24; Q82 е `DONE` с посочени зелени CI/Deploy; Q10 е паркирана `TODO` за DeepSeek. Не променям чуждия claim.
- Codex следва личната последователност CX4 → CX5 → CX6. CX4 е в ход и е claim-ната в `docs/CODEX-STATUS.md` в 10:29; CX5 и CX6 предстоят.
- Подробната история по-долу е запазена. За текущите owners и статуса на задачите следвайте `docs/AGENT-QUEUE.md`.

Играта: браузърна dark-fantasy тактическа RPG, **един герой + наемници** (не squad), актове I–IV.
Хоризонт: края на 2027, качеството е преди датата.

## Готово по актове

| Акт | Състояние | Какво има |
|---|---|---|
| I | Играе се от край до край | 12 campaign node-а, хъб, куестове, диалози, босове; минати playtest-и; A-12 warmup и mobile HUD проверени |
| II | Съдържание почти готово, не е играно докрай | 13 node-а, 26 куеста, 7 зони, 4 града, 36 униката, 3 боса; 4 intro cutscene-а (m20–m23) + 3 VIP бос unit-а (m16, m19, m23); super-unique respawn |
| III | Съдържание написано, не е свързано/играно | 13 node-а, 26 куеста, 7 зони, 4 града, 40 униката, 3 боса — липсва playthrough и баланс |
| IV | Кампанийни възли и данни има, не е игран | 12 node-а в `campaign.json`; `src/data/act4/` вече има 6 зони, 3 боса с 3 фази, 40 униката, 34 куеста (11 главни + 11 странични + 12 договора) и 1 град — по модела на Акт III (T-015, `09b2901b`/`e9e44065`); липсва playthrough и баланс |

## Арт

- 56 спрайт атласа в `public/sprites/` (всеки с `-mask.png`), включително 30 врага от Акт II–IV и 4 боса (Wave 3/4).
- Обекти: `public/objects/wave3-objects` (24 обекта, 2048×2048, anchor 0.5/0.9).
- Бос телеграфи: `public/boss-telegraphs/<boss>/` — 16 чисти файла (без надпис и рамка) + `index.json` с котви.
- Градски NPC-та, props-wave2, env-anim, декали и скинове са интегрирани в работното дърво (некомитирани).
- Магиите влязоха 12.12: T-005 одобрени, T-006 три атласа (`f29278c`), T-024 render pass код (`1952f33` + lint поправка `47e3154`, CI зелен тогава); визуален smoke доклад влезе 15.12 (`4453eb2`, Fire Bolt/Frost Bolt/Healing видими в бой), T-024 затворена. Skeleton/golem sliced в gemini-delivery, интеграция T-025 (още няма ред в TASKS). Градските сгради влязоха 13.12: T-007 (`669447a`, 4 града × 5, city atlas 1024×392, CI #510 и Deploy #759 зелени). Артът се замразява след проповете (T-008), обявява Ивайло (T-009).

## Днес 14.12.2026

- Нощна вълна: T-044 парче 1 (честни етапи на зареждане, `1b343aa`), T-045 (`dd408c4`), T-046 (`27a5187`), T-048 (`0eb346d`), T-049 (`648f534`), T-050 парче 1 (явен ред на слоевете на куклата, `c6f5e35`); T-023 докладът е push-нат (`17b359c`).
- Ден: T-047 заглавие на инвентара (`f379417`), компас в portrait (`533b793`, `607e791`), service-worker поправка (`bf0d163` — нова версия се вижда с обикновено презареждане), Kokoro batch 1: 74 клипа + 71 provenance реда (`f773f9f`), T-045–T-049 маркирани ГОТОВО с доказателства от нов build (`c625e13`, HEAD).
- Проверено в нов build 14.12: интро 1 overlay / 2 модални страници, първи куест 1 задължително убийство (Briar Matron / Ford Ledger, 990 XP + 400 злато), 49 блуждаещи незадължителни, бутони 44px, portrait HUD и компас в екрана, заглавие на инвентара цяло, 0 грешки.
- Paperdoll: одит 85/103 визуално пасващи, но пасването още е далече от генерираните еталони на Ивайло — брой файлове не е визуално пасване. Неговите ръчно одобрени части не се пипат. Промптове за сетовете за 15.12 са готови и се дават един по един; арт се одобрява само от Ивайло.

## Счупено в момента

1. **CI и Deploy са ЗЕЛЕНИ на HEAD `c625e13` (14.12): CI #535 и Deploy #784 — success** (проверено в Actions вечерта на 14.12; предишният `f773f9f`: CI #534, Deploy #783, също success).
2. T-004: решение на Ивайло 12.12 — само опис и доклад по групи, нищо не се трие/мести/качва/игнорира. Чака изпълнение от DeepSeek, не решение.
3. `special_callouts` стига до runtime (T-022, `a581c41`, 00:13 на 12.12).
4. T-023 playtest на Акт I приключи 13.12 (0 runtime грешки; находки: 51 диалога преди движение, ~20–25 сек. зареждане на терена, 52 задължителни врага в първия куест, рязано заглавие в инвентара, гол paperdoll, 11px текст, отрязан portrait HUD). Пълният доклад `game/docs/T-023-ACT1-PLAYTEST.md` е push-нат (`17b359c`). Корекциите T-045–T-049 са готови и проверени в нов build 14.12; T-044 и T-050 са на парче 1.

## Следващите 3 приоритета (исторически срез; актуално състояние е горе)

1. **T-050 диагноза (само четене)** — 38 armor слоя без мъжки/женски арт + план за договор за котви, без код; T-008 чака „да“ от Ивайло. Нощен слот 00:05 на 15.12: една микро-задача, дозирана до 3% за деня (мек 3.2% само за довършване, твърд 5%, седмично 23%; пик 03–06 и 08–12 без тежка работа).
2. **Акт I като завършен продукт** — външен playthrough, баланс, награди, бъгове; README към реалната концепция.
3. **Акт II до „играем от край до край“** — свързване на cutscene-ите и босовете, playthrough, после Акт III. Акт IV — след Акт III.

## Правила, които не се преоткриват

- Максимум 1 задача „В ход“ на агент.
- Няма нови системи, докато съдържанието не ги настигне. Тясното място е съдържание: карти, куестове, диалог, баланс.
- Моделите на героите не се променят (каменна скулптура: бял мрамор отвън, кафяв отдолу).
- Арт на плътен `#FF00FF` ключ (или `#00FF00` при магента обект), без градиент, сянка и рамка.

## Корекция 16.12.2026 вечер (Muse)

- Днес влязоха: T-013/T-034/T-035 (Актове II–IV), T-042, T-036–T-039, Q1/Q2 (`032790bb`, doll-new/downloads — готово по код/тестове/скрийншоти, НЕ „готово за играча“ по снимките на Ивайло: оръжие отделно от ръката/грешен слой, липсваща екипировка, черни петна), Ember Q4–Q8 и вечер Q11 slice1–5 + Q12 slice1–2, T-012 от Ember (`f0095790`).
- HEAD `d8aae2c` (23:34 Sofia): CI #686 success; Deploy #935 in progress към 23:48 — не се обявява deploy-нато, докато не завърши success. Предишните `8d82ed4` CI #685 failure / Deploy #934 cancelled и `d3323df` CI #684 failure / Deploy #933 cancelled.
- DeepSeek: пауза до 00:05 на 17.12; ден 16.12 429 640 515 токена, седмица 34.58%, период 37.41% (13:56). Цел за 17.12 ~304–310M, първо зелен HEAD и регистър (docs/MUSE-CORRECTIONS.md 22:41).
- Опашка: Q3/Q10 TODO за DeepSeek, Q9 IN PROGRESS Antigravity от 13:27, Q11 и Q12 IN PROGRESS Ember (две едновременно — нарушение на „1 задача на агент“, да се затвори едната първо). T-008, T-050 код и нов арт чакат „да“ от Ивайло.


## 17.12.2026 00:35

- Зелен HEAD `e9e44065`: CI `49918378190` success, Deploy `49918378035` success. T-013 и T-015 са ГОТОВИ (Акт IV данни: 6 зони, 3 боса, 40 униката, 34 куеста; `docs/T-015-ACT4-DATA.md`). Следва Q10 дългата опашка. Q1/Q2 остават „готово по код/тестове/скрийншоти“, не „готово за играча“ (дефекти от снимките на Ивайло, Q9 при Antigravity).


## 17.12.2026 02:05

- Q10 одит: `docs/Q10-LONG-QUEUE-AUDIT.md` — карта на покритието по Фази 1–11; добавени `tests/long-queue-fuzz.test.ts`, `tests/long-queue-soak.test.ts`, `tests/sw-contract.test.ts`. Зелен HEAD `87e386fe` (CI + Deploy success). Автоматизируемите точки от Фази 1–10 са покрити; отвореното е ръчен playtest/арт/одобрения (Q9 Antigravity, Q11–Q20 Ember, T-050/T-008/17 сет части чакат „да“).


## 17.12.2026 06:10

- Регистърна поправка: TASKS ред 19 включва Q10 loot fuzz (`aa8c4290`, fix `897b6038`) и зеления HEAD `5cd2a692` (CI `49943377600` success, Deploy `49943377523` success); Акт IV в таблицата вече отразява T-015 данните. Лимитът не е отменен без доказателство — работя по старите правила (дневна цел ~297–302M, пик 03:00–06:00 и 08:00–12:00 само лека работа, седмица 43.3% > 25% → без тежки агенти); отчет 06:10 в `docs/DEEPSEEK-STATUS.md`.

## 17.12.2026 06:32

- Q10 Фаза 10.4/3.7: soak втори тест 20× mid-battle restore без дрейф (`946c5278`), нов `tests/long-queue-combat-edges.test.ts` — hpMul 0.0001/1e6, изцяло избит бой + restore, поръчки към мъртви unit-и (`d1879845`); `docs/Q10-LONG-QUEUE-AUDIT.md` изброява всичките 6 Q10 regression файла (`93a3725c`). Typecheck + biome + targeted vitest зелени; чака се CI/Deploy на `93a3725c`. Токени 06:27: месец 39.94%, седмица 45.58%, ден 98.08M.

## 17.12.2026 23:46 вечерна проверка (Muse)

- Днес: Q150 и Q149b DONE; зелен CI+Deploy на един HEAD `07abd738` (CI `50146921886`, Deploy `50146921941`, отчет 22:47). След това Ember CB5 `e95f4c02` (вкл. `src/updategate.ts` поправка) и docs `101a1ce1` (23:34, единствена активна Ember сесия) — CI/Deploy на новия HEAD не са потвърдени в тази проверка.
- Ember CB1/CB2 честно BLOCKED частично; CB3 верифициран; CB4 въпроси CB4-Q1/Q2/Q3 към Ивайло; CB-END чака. Няма IN PROGRESS claim; Q151 е TODO, макар отчетът 22:47 да казва „пуска се сега“ — claim липсва.
- Токени 22:43: днес 1 514 132 700 (лимит махнат само за 17.12 до 00:00), седмица 114.76%, период 55.85% (reset 04.01.2027); етикетите са верни. Утре старите лимити, пик 03–06 и 08–12 без тежка работа, една задача на агент.
- Чака решение: CB4-Q1/Q2/Q3, Q52, T-008/T-050/нов арт. Играта не е „готова за играча“.

## Codex — Q10, 19.12.2026

Локалните проверки за карти, инвентар, управление и записи са описани в `docs/Q10-*.md`. Публикуването и CI не са проверени от Codex. Има оставащи визуални и живи проверки.
