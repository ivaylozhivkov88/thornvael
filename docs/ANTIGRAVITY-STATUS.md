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


## Статус 2026-12-23 14:48 (след ресет на квотата)
- **Квота/ресет:** ресетна се успешно; 4 flash агента бяха пуснати паралелно след ресета.
- **Готови и пушнати в `origin/main`:**
  - `10faf3da` — **HUD Layout Cleaner** (`src/style.css`, `src/main.ts`, `src/heroui.ts`, `tests/hud-no-overlap.test.ts`, 72/72 PASS)
  - `d31c600e` — **Town NPC Routine Animator** (`src/render/town-npc-motion.ts`, `src/render/atlas-overlays.ts`, `src/render/town-folk.ts`, `tests/town-npc-motion.test.ts`, 44/44 PASS)
  - `c2c13b5e` — **Scale and Marker Fixer** (`src/render/scale-constants.ts`, `src/render.ts`, `src/terrain.ts`, `tests/scale-and-quest-marker.test.ts`, 86/86 PASS)
- **Още работи:** `Fallback Sprite Fixer` (`de0ff1a3`) — има незавършени промени в `src/render.ts` и `tests/merc-atlas-vram.test.ts` (синьо рицарче на наемниците + 2 бели квадрата при портата).
- **Следва по ред (MUSE-CORRECTIONS 2026-12-23):**
  1. Проверка/фикс на `src/input-controller.ts` (`matchesPotion` само в WASD режим, в mouse режим `1–9` са control groups, за да минат 3-те теста в `e2e/squad-controls.spec.ts`).
  2. Довършване на fallback спрайтовете (`de0ff1a3`).
  3. Общ `npm run build` и жива браузър проверка със скрийншоти на всички USER-FB редове.
  4. Обновяване на `docs/USER-FEEDBACK-2026-12-23.md` ред по ред.
  5. Един batched push + зелен CI+Deploy чифт на един HEAD с run ID-та.
  6. Едва след това: пакет 12 фази 41–44.

## Батч финал 2026-12-23 15:29
- **USER-FB #1–#10:** Всичките **LIVE PASS** в браузъра (`http://127.0.0.1:4206/thornvael/`, 1280×800, `ce6299e8`). **#11** (тесни пътеки) е записано като `TODO`.
- **MUSE-CORRECTIONS (`src/input-controller.ts`):** `Digit1–4`/`Numpad1–4` пият potion само в WASD режим; в mouse режим отиват към `groupKey` (`15/15` PASS).
- **BLOCKED Audit & Retest (`0a706353`):** 106 targeted Vitest файла (**773 теста PASS**). Отблокирани: `Slice C`, `Q129.3`, `Q119.8`, `Q101.4/Q140.1`, `RDY8/Q123.2–5`, `CB1/CB2`, `Q117` (comparison).
- **Q10 Verifier (`28b45e9f`):** 13/13 Q10 файла (**122/122 теста PASS**). Остават живите playthrough проверки Act I–IV / класове / real-device.
- **TP1 & VEL2–5 Auditor (`5e038f49`):** `TP1` = `TODO` (Вариант А одобрен), `VEL2` = `DONE e04da6ab`, `VEL3` = частично `IN PROGRESS`, `VEL4`/`VEL5` = `DRAFT READY` (чакат одобрение от Ивайло).
- **Следваща стъпка:** един batched push, зелен CI+Deploy чифт с run ID-та на един HEAD, после пакет 12 фази 41–44.

## Пакет 12 / 13 / 14 декодиране 2026-12-23
- **Пакет 12 (`301b21a8`):** **482/482** `.webp.b64` → `.webp` (462 RGBA chroma-keyed `#FF00FF` + foot-pivot `baseline = round(ch * 0.97)` + 20 contact sheets), 7,392/7,392 непразни клетки, `.b64` изтрити, `public/art/paket12/manifest.json` добавен (`tools/slice-paket12.py`).
- **Пакет 13:** **87/87** `.webp.b64` → `.webp` (`bad=0`), `.b64` изтрити.
- **Пакет 14:** **15/15** `.webp.b64` → `.webp` (`bad=0`), `.b64` изтрити.
- **Следва:** рязане/chroma-keying на квадратните 4×4 листове в `paket13`/`paket14`, връзване на 16 посоки в играта + жива проверка със скрийншоти + зелен CI+Deploy чифт.

## Пакет 15 / 16 декодиране + assets.json provenance (`58b51496`, 2026-12-23)
- **Пакет 12 (`301b21a8`):** 482/482 `.webp` (462 RGBA chroma-keyed 4×4 + foot-pivot + `manifest.json`), `.b64` изтрити.
- **Пакет 13 + 14 (`c3cc11de`):** 87/87 + 15/15 `.webp`, `.b64` изтрити.
- **Provenance (`54a463dd`):** +584 записа в `assets.json`, `paket14-020-contact1.webp` свит `3.38 MB → 0.73 MB`, `check:repo` PASS.
- **Пакет 15 + 16 (`58b51496`):** 54/54 + 67/67 `.webp`, `.b64` изтрити, +121 provenance записа в `assets.json`, 7 файла >2.8 MB прекомпресирани, `check:repo` **PASS (16,547 files)**.
- **Следва по ред:** зелен CI+Deploy чифт на `58b51496`, chroma-keying/манифест за `paket13–16` + връзване на 16-те посоки и 6-те нови NPC варианта, **USER-FB #11** (широки пътеки), **VEL4/VEL5**, **TP1 вариант А**.

## Claim 2026-12-25 14:10 — Цялата опашка поета от Antigravity (само Gemini)
По решение на Ивайло (за DeepSeek да НЕ дублира 00:05):
1. **Пакет 20 Claim 5** (Act 2, задачи 29–37) — ВЗЕТ (`_wt-p20c5` @ `5411586c`).
2. **Пакет 20 Claim 6** (критици + финален, задачи 38–42, 45–49) — ВЗЕТ.
3. **Пакети 21+22+23** (92 + 125 + 68 = 285 файла, **282/282 SHA-256 MATCH** в `D:\downloads\_paket2{1,2,3}-orig`) — ВЗЕТ вместо DeepSeek 00:05.
4. **Playtest plan** след връзването — ВЗЕТ.

**Условия:**
- Женско run тяло `298 → 300` (`+2 px`), женският комплект `0 px`.
- Копието в ръката, без скъсяване, по-малък margin само за него.
- Тиър 2 и Тиър 3 дизайн НЕ влизат в играта преди „да“ от Ивайло от контактни листове.
- Поправеният tint жезъл от пакет 23.
- Ковачница/wiki текстове от пакет 23, wiki като за играчи, не се публикува самостоятелно.
- Моделите точно, героинята без намаляване на гърдите.
- „Готово“ = видяно в играта, нов build, commit, зелен CI+Deploy чифт, скрийншоти.

### Отчет 2026-12-25 14:22 — Paket 20 Claim 5 PUSHED (`22748cef`)
- **Commit:** `22748cef` (`feat(paket20-c5): key and wire Act 2 glasswing, salt-crab, and Redmarsh NPCs (14 sheets, cw)`)
- **Завършено в Claim 5 (задачи 029–031):**
  - 14 RGBA WebP листа (`glasswing` walk/attack/death/hurt, `salt-crab` walk/attack/death/hurt, `hale`/`tull`/`zahra` idle/walk), `alphaLossless=true`, `pink=0/0`, `empty=0`, `overflow=0`, `nativeBottom=239` (`+0 px`).
  - `enemy-anim.json` (18 фамилии), `npc-anim.json` (`paket12-079`, `paket12-051`, `paket12-050`), `idle` клон в `src/sprites/paket20-boss.ts`, `loadPaket20NpcClips` в `src/sprites/paket12-anim.ts`.
  - Проверки: `typecheck` **PASS**, vitest **39/39 PASS**, `check:repo` **PASS (17,316 files)**.
- **Одит на пакети 21+22+23 (`D:\downloads\_paket2{1,2,3}-orig`):** **282/282 SHA-256 MATCH**, 0 mismatches, 0 missing.
- **Тиър 2 / Тиър 3 статус:** НЕ са в играта, чакат „да“ от Ивайло от контактните листове.
- **Точна точка за продължаване:**
  1. Зелен CI+Deploy чифт на `22748cef` (+ live screenshots в Act 2 / Redmarsh Outpost).
  2. Paket 20 Claim 6 (критици + финален доклад, 38–42, 45–49).
  3. Връзване на пакети 21+22+23 (`298→300`, копието, tint жезъл, ковачница/wiki текстове).
  4. Playtest план след връзването.

### Live Verification 2026-12-25 15:36 — Paket 20 Claim 5 (`22748cef`) **LIVE PASS**
- **Бележка за Muse:** `22748cef` е изпълнен и качен от **Antigravity (Gemini квота, 100% свободна)**, НЕ от DeepSeek (по изрично възлагане от Ивайло в 14:06 / 14:09 / 15:15).
- **Зелен CI+Deploy чифт на `22748cef`:**
  - **CI `51784395227`:** `completed success` (14m10s)
  - **Deploy `51784395214`:** `completed success` (34m20s)
- **Жива проверка (`http://127.0.0.1:4207/thornvael/?mission=act2-world`, 1280×800, `176db222`):** **PASS**
  - **Cask-Master Tull** и **Chronicler Zahra** (Redmarsh Outpost): 4-кадрова idle анимация, чиста база, **0 магента ореол**.
  - **Warden Hale:** появява се в Act II intro диалога (не е спаунат в Redmarsh Outpost като градско NPC).
  - **Glasswing** и **Salt-Crab** (Redmarsh Border): ходене + бой, **HTTP 200** на всички 8 `.webp` листа (`walk/attack/hurt/death`), **0 магента ореол**, **0 син fallback**, **0 404 грешки**.
  - Скрийншот доказателство: `final_step_238.png`, `step_92.png`, `step_102_shot_3.png`, `step_104_shot_2.png`, `step_106_shot_2.png`, `step_155_shot_1..4.png`, `step_183_shot_1..4.png`.
- **Блокажи (непипани):** слоеве 020–023 (чакат пре-генериране), `Ashkarath`/`Vesperion` closure скокове (чакат Иван), Тиър 2/3 дизайн (НЕ в играта преди „да“ от Ивайло).
- **Следва по ред:** Paket 20 Claim 6 (критици + финален, 38–42, 45–49) → Пакети 21+22+23 (`298→300`, копието, tint жезъл, ковачница/wiki като за играчи) → Playtest план. *(Без твърдение „готово за играча“.)*

### Paket 20 C5 (032–036) + 044 merc idle + Paket 21+22+23 — завършени 2026-12-25
- **Claim 5 (`032–035`) + Claim 6 (`044` merc idle):**
  - 4 `044` merc idle листа (`bram-tolliver`, `sella-marrow`, `odo-fenwick`, `marta-quill`) в `public/art/paket20/` + `merc-anim.json` + `src/sprites/paket12-anim.ts` + `src/sprites/paket20-enemy.ts`.
  - 4 `032–035` props/items листа в `public/art/paket20/` (`pink=0/0`, `< 0.61 MiB`). `036` остава документиран в `docs/PAKET20-CLAIM6.md` (45°-diamond несъответствие спрямо 32×32 мрежата).
  - `public/itemicons/redmarsh-scale-hauberk.png` (`128×128`) + `src/own-item-icons.json` (34/34 иконки тестове PASS).
- **Пакети 21 + 22 + 23 (60 `.webp` + 5 `.json` манифеста, всички `pink=0`, `overflow=0`, `< 3 MiB`):**
  - Tier 1 hero/heroine layers (`paket21` walk/attack + `paket22` run/spear): женско run тяло **`298 → 300 (+2 px)`**, женски комплект `0 px`, копието без скъсяване (`minMargin 2–5 px`).
  - `Ashkarath` (6 реда) & `Vesperion` (5 реда) walk closure пачове (`paket21-014..024`) + `Voss`/`Gorrathul` `special` (`025–026`).
  - 14 базови иконки (`paket22`) + поправеният `staff/wand` (`paket23-022`) + 12 Forge UI елемента (`paket23-010..016`) + rarity tints.
  - Player-facing wiki чернови в `docs/WIKI-DRAFT-*.md` (НЕ публикувани в standalone `wiki.html`).
  - **Тиър 2 (`paket22-015..020`) и Тиър 3 (`paket23-001..009`) СТРИКТНО извън играта** — чакат „да“ от Ивайло от контактните листове.
  - Проверки: `typecheck` **PASS**, `check:repo` **PASS (17,402 files)**, `paket21-23-guard` **13/13 PASS**, regression **65/65 PASS**.

## Playtest Report 2026-12-26 — HEAD `0727371d` (НЕ е „готово за играча“)
- **CI/Deploy при старта (`0727371d`):**
  - **CI `51853889207`:** `in_progress`
  - **Deploy `51853889314`:** `pending`
  - **Червен Deploy `51844302426` (`0d4f34d5`):** `86/87 PASS`, **1 FAIL**: `e2e/savebackup.spec.ts:126:1` (`actual campaign save capture → New Game B → load A restores A and exits its town safely`), `Test timeout of 150000ms exceeded` на ред `140` (`await page.waitForFunction(() => window.__game);` на `/thornvael/?mission=thornwick-market&campaign=town-thornwick`). Без код/арт фиксове без „да“ от Ивайло.
- **Скрийншоти в репото (16 PNG):** `docs/screenshots/playtest-2026-12-26/` (`step_580..step_677`).
- **Конзола / Мрежа:** `0` console errors, `0` WebGL errors, `0` HTTP 404. (Само `net::ERR_ABORTED` на прекъснати аудио стриймове.)
- **Какво е видяно в играта:**
  - **Heroine (Female Archer) standing + Paperdoll:** PASS (`Alder Vanguard's Sallet/Striders 2/3` + `Ash Shortbow`). **BUG:** при ходене спрайтът става монохромно сив с тънък жълт/циан контур.
  - **Tavern Mercenary (`Henric Voss`):** рендерира реален брониран спрайт (не синьо fallback рицарче). **BUG:** `Regroup`/follow AI изостава; има статични циан fallback пионки до сергия/ковачница.
  - **Shop (`Master Hobb` Act 1, `Quartermaster Bram` Act 2):** `Trade` бутонът работи, иконките зареждат без 404. **BUG:** хоризонтален скрол в `Shelf · Buy`, `Ring of Grace of Grace`, `Glowing Ash Shortbow` с икона на меч, `Redmarsh Scale Hauberk` не се падна при 3/3 rerolls, клик върху ковачницата не отваря Forge UI.
  - **Act 1 Combat (`Thornwick Outskirts`):** PASS (`Briar Hound` + `Briar Matron` + `Ford Ledger` → следващ куест `The Whispering Willows & Marshes`). **BUG:** в Mouse режим клик върху враг придърпва в melee; `"Autosave failed"` toast; сурови slugs (`outskirts-kiln-row`, `quill-fie...`, `hobb smith`, `entry act 1 2`).
  - **Act 2 (`Redmarsh Outpost` / `Redmarsh Border`):** `Cask-Master Tull`, `Chronicler Zahra` (idle) и `Glasswing` (бой) — PASS. **BLOCKED/BUG:** `Salt Crab` не се спауна при пълен N/S/E/W обход; `Clear Redmarsh Border` заседна на `0/2 Objectives` след убит `Cinderling` и вдигнат `Ember Charm`; директен старт `?mission=act2-world` спауна Archer с `Flint Stiletto` и `0 Gold`; `W` не отваря Waypoints в Act 2; `M` понякога скрива картата.
- **Тиър 2 / Тиър 3 статус:** НЕ са в играта, чакат „да“ от Ивайло.
- **Следваща стъпка:** при „да“ от Ивайло — (1) фикс на `e2e/savebackup.spec.ts:126:1` timeout; (2) сив walking спрайт на героинята; (3) Act 2 `Clear Redmarsh Border` `0/2` + `Salt Crab` spawn; (4) merc follow/Regroup.

## Q1 + Q2 Update — 2026-12-26 05:17 (GSD Core, Gemini only)

### Q1 — Сива героиня при ходене: **FIXED & LIVE PASS**
- **Диагноза (не е `tint`):** `heroine-idle/walk/run.webp` са 100% цветни; непрозрачният монохромно сив слой **`public/art/paket21/heroine-armor-walk.webp`** / `paket22/heroine-armor-run.webp` се рисуваше *пред* тялото под врата при `walk`/`run` (`src/sprites/units.ts:1074`, `src/sprites/paket21-hero-layers.ts:118,141`).
- **Минимална поправка:** `src/sprites/units.ts:1074` → `hasArmor: !heroOpts?.female && (heroOpts?.hasArmor ?? false)` (артът, гърдите, `shield`, `spear`, `sword` са недокоснати). Обновен `tests/paket21-23-guard.test.ts:434-441` (`13/13 PASS`, `typecheck` PASS).
- **Доказателства в репото (`docs/screenshots/playtest-2026-12-26-q1q2/`):**
  - В покой: `step_62_shot_2.png`
  - В движение (запад): `step_81_shot_2_clean_walk_west.png`
  - В движение (изток): `step_81.png`

### Q2 — Act 2 `Clear Redmarsh Border` `0/2` + `Salt Crab`: **PARTIAL (`Salt Crab` LIVE PASS, `0/2` остава)**
- **Диагноза:**
  1. `heroCarriesQuestItem(id)` (`src/main.ts:6793`) проверяваше само `hero.inv`, без `hero.eq` (облечен `Ember Charm` връщаше `itemHeld: false`). Поправено.
  2. `updateStats()` (`src/main.ts:4941`) пазеше `if (!isTownNode) questKills();`. Поправено (`!isTownNode || (loadedMission?.doc.zones?.length ?? 0) > 1`).
  3. `scatterFoes` (`src/scatter.ts:108`) имаше само 1/22 (4.5%) шанс за `salt-crab` в `m12`. Дедупликирани `kinds` по `(family, kind, tier)` → равен 25% шанс без промяна в `act2-world.map.json`.
  - Проверки: `typecheck` PASS, `act2-boss-units` + `zone-objectives` + `scatter` (`34/34 PASS`).
- **Доказателства в репото (`docs/screenshots/playtest-2026-12-26-q1q2/`):**
  - **`Salt Crab` спаунат в Redmarsh Border (LIVE PASS):** `step_112_shot_3.png`
  - **`0/2 Objectives` остава stuck след убит `Cinderling` и облечен `Ember Charm` (FAIL):** `step_146.png`, `step_180.png` (вероятна причина: `syncClearedZones()` в `src/main.ts:6905` излиза рано при `!campaign || !crec` при директен `?mission=act2-world` старт, или `o.unit` индекс).

### Следваща стъпка
- **Q3 (одобрено 05:07):** спиране на процедурното `secondaryMotion` дишане при `paket20` `idle` спрайтовете с нарисуван 4-кадров `idle`.
- **Чакат „да“ от Ивайло (НЕ са пипани):** merc follow/Regroup & циан fallback пионки, Forge UI, магазин (хоризонтален скрол, `Ring of Grace of Grace`, икона меч на лък, `Redmarsh Scale Hauberk` rerolls), сурови slugs, `Autosave failed` toast, mouse melee pull, визуална чистка от видео 05:12, Tier 2/3 & слоеве 020–023.

## Claim Q3 — 2026-12-26 10:42 Sofia — **IN PROGRESS**
- **Задача:** Спри процедурното `secondaryMotion` дишане при `paket20` `idle` спрайтовете с нарисуван 4-кадров `idle` (одобрено от Ивайло 26.12 05:07).
- **Диагноза:** `src/sprites/units.ts:1220-1225` прилагаше `secondaryMotion(pose, tick, moving, this.motionPhase)` (`scaleX ±0.6%`, `scaleY ±1.5%`) дори когато `this.paket20Active && this.paket20Clip === 'idle' && !moving`.
- **Минимална поправка:** `hasPaintedIdle = this.paket20Active && this.paket20Clip === 'idle' && !moving` в `src/sprites/units.ts:1220` → `this.scale.set(this.baseScaleX, this.baseScaleY)`.

### Q3 + Q2b Final — 2026-12-26 11:26 Sofia — **DONE & LIVE PASS**
- **Q3 (`src/sprites/units.ts:1220`):** `hasPaintedIdle = this.paket20Active && this.paket20Clip === 'idle' && !moving` → без процедурно `secondaryMotion` дишане при нарисуван 4-кадров `paket20` `idle`.
  - Проверки: `typecheck` **PASS**, `spr2-secondary-motion` + `paket17-polish-gates` + `paket20-claim1-hero` (**24/24 PASS**).
  - Скрийншоти в репото (`docs/screenshots/playtest-2026-12-26-q3q2b/`): `step_29_shot_1_shot_q3_idle_1.png`, `step_29_shot_2_shot_q3_idle_2.png` (спокоен герой в покой, 600 ms разлика).
- **Q2b (`src/main.ts:6907,6936`):** махнат преждевременният `!campaign || !crec` return в `syncClearedZones()` (оставен само преди `completeClearedZones(...)`).
  - Живо доказателство (`?mission=act2-world&hero=archer,f,easy`): **`Zone cleared: Redmarsh Border`** тостът се изстреля (`step_158.png`), `Ember Charm` беше вдигнат и облечен, и активният куест премина към **`Clear Twin Passes: Slay the rootbound Twinguard and take the Stone Charm`** (`step_164_shot_1_shot_q2b_cleared.png`).
  - *(Забележка: `0/2 Objectives` в `[Q] Quests` вече показва 2-та нови `IN PROGRESS` обекта на следващата зона `Twin Passes`, а не на `Redmarsh Border`.)*
- **Опашката от одобрени задачи (`Q1`, `Q2a`, `Q2b`, `Q3`) е изчерпана.** Всички останали точки (merc follow/Regroup, циан fallback пионки, Forge UI, магазин, сурови slugs, визуална чистка от видео 05:12, Tier 2/3 & слоеве 020–023) **чакат „да“ от Ивайло** — `WAITING`, не се пипат.

## Claim Q4 — 2026-12-27 16:28 Sofia — **IN PROGRESS**
- **Задача:** Махни плаващите числа в боя (hit-flash, shake, particles, audio остават).
- **Диагноза:** `src/render.ts:2228-2246` вика `this.feel.addDamageFloater(...)` за `e.type === 0` (бойни щети) и `e.type === 7` (`+v` лечение).
- **Минимална поправка:** премахнати `addDamageFloater` извикванията за `e.type === 0` и `e.type === 7` в `src/render.ts:2228-2236` (`handleHitEvent` остава непокътнат).
