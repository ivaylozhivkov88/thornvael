# THORNVAEL: LIVE CONTINUOUS HANDOFF & CAMPAIGN HARMONIZATION
**Updated At:** 2026-11-22T17:35:00+02:00  
**Status:** In active development (Act I–IV Narrative Harmonization & Full Voice Overhaul)  
**Git Branch:** `main` (game repo) / `codex/release-plan` (planning repo)  
**Live Application URL:** https://ivaylozhivkov88.github.io/thornvael/

---

## 1. Quick Start for Resumption
```bash
# Verify local baseline:
cd "d:\ROM 2 clone\game"
git status
npm run typecheck
npx biome check src/
npm run check:atlases
node tools/check-repo.mjs
npm run build
```

---

## 2. Latest Committed Milestones (Hard Numbers, No Estimates)
- **Commit `39478a9` (Audio & Voices Overhaul)**:
  * Removed typewriter `blip()` sound from `src/missionui.ts` and `src/townui.ts`.
  * Boosted dialogue music ducking from -4 dB to **-14 dB** (`DIALOGUE_SHOP_DUCK_DB = -14`, multiplier ~0.20) in `src/audio.ts`.
  * Boosted active voice gain to **1.6x** (`activeVoiceGain.gain.value = 1.6`).
  * Synthesized **1,138** neural voice clips (`.m4a` AAC-LC) via `tools/generate-all-voices.py` covering all 79 mission map texts, 264 mercenary barks, cutscenes, and town dialogues.
  * 54/54 Vitest audio & UI tests PASSED.
- **Commit `577c4fc` (Wiki Visual & Sprite Harmonization)**:
  * Updated `tools/build-wiki-data.mjs`, `ArticleView.tsx`, `WikiPicture.tsx`, `types.ts`, and `wiki.css`.
  * Harmonized dual visual representation (painted oil portrait + 16-direction animated sprite figure) across all 128 Bestiary creatures, 24 Mercenaries, and 8 Classes.
  * Added 28 new painted townart portraits in `public/townart/mon/*.jpg`.
  * Passed `check:atlases`, `tests/wiki-data.test.ts` (9/9 passed), and `check-repo.mjs` (3,148 files checked).
- **Commit `07e5800` (Planning Repo)**:
  * Created all four canonical narrative chronicles:
    - [ACT-1-COMPLETE-CHRONICLE.md](file:///d:/ROM%202%20clone/ACT-1-COMPLETE-CHRONICLE.md) (*"The Ledger of Salt and Ash"*)
    - [ACT-2-COMPLETE-CHRONICLE.md](file:///d:/ROM%202%20clone/ACT-2-COMPLETE-CHRONICLE.md) (*"The Mirage of the Silted Well"*)
    - [ACT-3-COMPLETE-CHRONICLE.md](file:///d:/ROM%202%20clone/ACT-3-COMPLETE-CHRONICLE.md) (*"The Iron Coast & The Drowned Citadel"*)
    - [ACT-4-COMPLETE-CHRONICLE.md](file:///d:/ROM%202%20clone/ACT-4-COMPLETE-CHRONICLE.md) (*"Gates of the Infernal Sanctuary"*)

---

## 3. Active Background Subagents
- **Subagent `f4da5afb-e01f-4129-9bf8-e1ae7a6b0a9f`**:
  * **Role:** *Act 3 & 4 Overhaul & Audio Lead* (Model: `flash`)
  * **Scope:**
    1. Overhauling all 12 mission map JSON files in Act III (`m24` to `m35`).
    2. Overhauling all 11 mission map JSON files in Act IV (`m36` to `m46`).
    3. Weaving the 7 persistent campaign threads (Morvessa's Signet Ring, Ravenwatch traitor, Deep Quarry miners, Thornwick refugees, Zahra's harmonics, Marshal Veyra's rearguard, Threshold Choice).
    4. Regenerating neural voice clips via `tools/generate-all-voices.py` for updated lines.
    5. Story slides in `src/story.ts` for Act 3, Act 4, and the dual endings (Ending A: The Purging vs Ending B: Dark Sovereign).

---

## 4. Master Harmonization Plan Checklist
Detailed in [.planning/MASTER-CAMPAIGN-ACTS-HARMONIZATION-PLAN.md](file:///d:/ROM%202%20clone/.planning/MASTER-CAMPAIGN-ACTS-HARMONIZATION-PLAN.md):
- [x] Canonical Acts I, II, III, IV written and saved.
- [x] Audio engine silenced typewriter blip, adjusted -14 dB ducking and 1.6x voice volume.
- [x] Wiki dual presentation (portrait + 16-direction animated figure) deployed.
- [ ] Act III missions m24–m35 dialogue and objectives aligned with chronicle.
- [ ] Act IV missions m36–m46 dialogue, Threshold Choice, and dual endings aligned.
- [ ] Cross-act thread verification (items, dialogue flags, characters).
- [ ] Full voice generation for all newly scripted dialogues.
- [ ] Vitest test suite 100% green & production build verified.
- [ ] Git commit and push to `main` for automatic GitHub Pages deployment.

---

## 5. Strict Guardrails & Safety Policy
- **Forbidden Files**: Never touch `src/sim/path.ts`, `tests/movement.test.ts`, `models/`, `tools/render-unit.py`, `src/terrain.ts`.
- **Subagent Model Policy**: All subagents must run on `Model: "flash"`.
- **UI Containment**: Strict `100dvh` containment without unwanted scrollbars on 720p/1080p and mobile landscape.
- **Git Protocol**: Clean commits, rebase before push, no `git add -A`.

## Incoming Tasks
- [x] 2026-12-07 · **Портрет: екипировката на всички 8 фигури** — 1064/1064 слоя минават 8 правила (`npm run check`), шлем по вид, броня врат→ханш, ботуши коляно→земя без междина, ръкавици по пръсти, оръжие по хват + връх над главата, щит на свободната ръка; изрязани са ръкавите-тубуси на всички тела; 0 ръчни изключения. Слято в main (`fd52ae3`), e2e 75/75, vitest 1896.
- [ ] 2026-12-07 · **Куест предмет съвпада със зонална цел** — side quest `sq62-kiln-row-reliquary` (Brother Aldous) дава item 573 „Drowned Reliquary“, същият id като fetch целта на `m01-willows`; героят взима квест предмета и зоната се отчита, без да е стигнал до целта. Трябва отделен id или проверка по произход. · medium
- [ ] 2026-12-07 · **`m01-bluff` Super-Unique е на ръба** — ботът стига до unit 88 (1010 HP) и сваля 776 dmg за 30.8 s с 11/11 потчета, край на 12% HP; ~9 s повече почивка/потчета го довършват. Или малко по-малко HP, или по-дълга почивка между пулове в стратегията. · medium
- [x] 2026-12-07 · **Бот: фалшиво „всички цели са уредени“** — `zone_clear` за цял node се разгръщаше върху всички зони на m01; сега completion чете само per-zone `objectiveState.done/skipped`; `fetch` предметът също се разпознава като цел (run 9 стоеше върху него). 12-мин run: outskirts 91 s, willows 72 s, ford 86 s, 0 застоя, 0 смърти (`e6cc951`).
- [ ] 2026-12-06 · **Цел до 05:00: Акт I напълно готов и тестван** (потребителят го тества утре от работа). Пълният план точка по точка, с времена и къде действа той: `.planning/MASTER-PLAN-EXPLAINED.md`. Дневният бюджет е отменен до 05:00 — работя с неограничени агенти. Вечерта: 0.1 панел, 0.2 Lvl, 0.3 босове, 0.4 тагове, 0.5 куестове, 0.6 D4, 0.7 зелен e2e, 0.8 пълен playtest, 0.9 Deploy, 0.10 A-08/A-09 чеклист за сутринта. · high
- [ ] 2026-12-06 · **Act I end-to-end до финалния бос (120-минутен run)** — ботът играе m01→m11 (16 зони / 381 авторски защитника / 12 боса); статус и числа в `.planning/ACT1-RUN7-FIXES.md` §6. Първи блокер при първите опити не беше играта, а driver-ът: mission брифинг с избори (Warden Hale) не се приемаше, а 5 „слепи“ тика (3.5 s) обявяваха презареждане на страница за мъртва. Двете са поправени (`act1-progress`, `tools/playtest-drive.mjs`). · high
- [ ] 2026-12-06 · **Riteborn — представянето на наградата (4 клипа)** — системите ги имаме (рядкости, афикси, сетове, лъчове A10, hit-stop A1, школи A4); липсва представянето: картата на предмета с pixel типография и афикси-изречения, compare tooltip, лог на дропа, струпани надписи на щетите, разпознаваем силует на всяко умение, auto graphics профил. Задачи RB-01…RB-09 в `MASTER-QUEUE.md` §5 (≈39 ч), анализ по кадри в `.planning/RITEBORN-REFERENCE.md`, измерени стойности в `.planning/RITEBORN-SPEC.md`. **Потребителят избра първите три (2026-12-06): RB-04 лог на дропа, RB-06 силуети на уменията, RB-09 екипировка по спрайта — с нашата палитра.** · high
- [ ] 2026-12-05 · **Пълният e2e suite е червен на CI и блокира Deploy** — `Deploy` върви `npm run e2e` (75 теста, Playwright, софтуерен рендер). Зелено е било на `ce32c93` (10:42, e2e 15.5 мин); вече `abfc0e7` дава 25 паднали за 50 мин, а на `0ed7b7b` — 18 за 34 мин. Падат основно чакащи видимост (напр. `hud-layout 900x450`: `.squad-bar .squad-member.is-hero` «element is not visible» след 120 с; `art.spec` чака `unitArt(0)`), тоест при забавени кадри HUD-ът/зареждането не стигат до видимо състояние. `CI` (validate + smoke) е зелен. Да се измери локално с Playwright chromium + `--use-angle=swiftshader` и да се види дали е реален HUD бъг (сгънат squad bar на 900x450) или само скорост на runner-а; едва тогава да се пипа тестът. · high
- [ ] 2026-12-05 · **Светът от Salt and Soil (видео `8mw3Yfpy45A`)** — не FX, а светостроене: климатът на регион управлява спавн/флора; NPC-та облечени по регион и епоха; светът се променя между актовете (нови сгради/пътища/POI през `hub-evolution`); POI по референтен план с разпознаваем силует. Задачи S-01…S-04 в `MASTER-QUEUE.md` §4 (16 ч, за по-късно). · low
- [ ] 2026-12-05 · **Визуални техники от Nostra (5 видеа)** — трева, която се разтваря под героя (един mesh, ленти, вятър, press с пружина, цели пиксели); вода-огледало (обърнат втори render, отслабване с разстояние, вълни с цели пиксели, ripple от дъжд/риба); истински сенки (2000+ невидими „тела“ с височина → height buffer, 5 стъпки към слънцето, час/луна); процедурна зима (сняг по горни ръбове/етажи, един параметър дълбочина, пътеки-улеи); мъгла+лъчи призори. План и ред: `.planning/VISUAL-FX-PLAN.md` + X-08 в `MASTER-QUEUE.md` (V-01 → V-05 → V-02 → V-04 → V-03, ~2 седмици). Иска `src/render.ts` → отделно одобрение. · medium
- [ ] 2026-12-05 · **ПЪРВА задача след Акт I: картата е „постна“** — празни площи, малко декор/POI по пътя. Да се напълни светът (декор, руини, лагери, пещери, трупове, огньове, знаци, пътеки), без да се пипа навигацията и без да пада FPS. · high
- [ ] 2026-12-05 · **Спрайтове и модели** — сега героите/враговете са „дървени“. Цел: обемни фигури като в класическите ARPG от 2000-те (предварително рендирани 3D модели → 2D атласи с 16 посоки), не истинско 3D в движение. **Решение на потребителя:** в света остават само мъжки фигури (4 класа), женският вид се носи от портретите; женски 3D модели — по-късно, само ако потрябват. Асети на диска (CC0, Quaternius): `D:\thornvael-assets\quaternius\{rpg-characters,animated-knight,bestiary,medieval-village}`; Blender 5.2 на `C:\Program Files\Blender Foundation\Blender 5.2\blender.exe`. Започнато: `tools/render-sprites.py` + `tools/pack-atlas.mjs` + един герой (клон `feat/render-sprites`). · high
  - 2026-12-05 · Mixamo герой (Knight D Pelegrini + Idle/Walking/Sword And Shield Slash/Standing 2H Magic Attack 04/Standing React Small From Front/Falling Forward Death) в `D:\thornvael-assets\mixamo\`; рендер с поправки (мащаб по тяло, rim light, меч в ръката, без root motion) — клон `feat/render-mixamo`.
  - **Следващ етап (одобрен от потребителя):** outfit-и върху същия Mixamo скелет — `--outfit`/`--tint` в рендера; 3 силуета (гол, желязна броня, роба), после тинтовете на 6-те степени броня, после оръжията като отделни малки атласи; накрая женско тяло (същите анимации, нов базов меш). Всеки outfit ≈ 6 мин рендер + ~1.3 MB — зареждане лениво, не в precache. · high
  - 2026-12-05 · **Слято в `main` (`3f34f55`):** warrior класът вече ползва `hero-warrior-mixamo` (`resolveHeroArtId`); геройските листове се пазят в 96 px клетки на десктоп (4096 композит), вместо да се смаляват до 48 px → фигурата вече не изглежда прозрачна/размита; `solidAlpha` прави ядрото непрозрачно и маха мъглявия ръб. Женският сет (Ch22) е готов в `D:\thornvael-assets\mixamo\anim-v2\` (idle/walk/attack/cast/bow/hurt/die).
- [ ] 2026-12-05 · **Run 7 playtest** — след сливането на A-10/A-11 и A-13: трябва да минат G1 (куестове) и G2 (зони) с новите фиксове; G3 = m11/Morvessa. · high
- [ ] 2026-12-05 · **A-12 `fps_stall`** — run 6: 36 замръзвания, макс 567 ms (`.planning/PLAYTEST-RUN6.md` D9). · high
- [ ] 2026-12-05 · **D4/D5/D6 от run 6** — сляпо петно в `m01-ford` (~9 мин), наемане (`merc_hired` = 0) и продажба (`shop_sell` = 0) в бота. · medium
- [ ] 2026-12-04 · **Стартов комплект (ново правило от потребителя):** при нов герой винаги 0 злато, само оръжие (обикновено, произволно за класа), 3 Health + 3 Mana отвари, без други предмети — за всеки клас и пол, независимо от трудността. Днес `src/sim/hero.ts:466-492` дава фиксирано оръжие + броня + отвари според трудността. Задача B1-10 в `.planning/ATOMIC-TASKS.md`. · high
- [x] 2026-11-25 · Minimap showed sleeping (hidden) enemies; zones wake dynamically (tested: tsc clean, act1-world wake test). · high
- [x] 2026-11-25 · Hero/mage/archer sprites face movement direction (verified atlas directions, check:atlases; unpublished). · high
- [ ] 2026-11-25 · Classic ARPG quest loop: town start, quest pickup from NPC `!`, journal shows accepted quests only, return for reward, next act unlock. Act I ready in feat/act1-quests (e505d6e; merged PR #3, 73fdd3b); item rewards uniq-* published (PR #9). Remaining: quests for Acts II–IV. · high
- [ ] 2026-11-25 · Paperdoll: front-view armor layers (.planning/gemini/BRIEF-DOLL-ARMOR-FRONT.md); weapons/gloves/helms/jewelry aligned in gemini/item-images branch. · high
- [ ] 2026-11-24 · Paperdoll bases: unclothed/underlayer bases (warrior/mage m/f) with per-slot anchor alignment. · high
- [ ] 2026-11-24 · In-world sprites reflecting equipped gear variants (armor tint/silhouette, helm, weapon). · high
- [ ] 2026-11-24 · CI 45485808559 (gemini/maps-chunked): Chromium failing on pwa-smoke.spec.ts:199 (status 1 instead of 0, Act 1 E2E); WebKit incomplete. · high

- [~] 2026-12-01 · UI overhaul: shop, inventory/paperdoll, tavern. Desktop (1530x800) done and verified, uncommitted; mobile landscape (812x375) still scrolls inside sheets by design (e2e requires reachability). · high

## UI overhaul handoff 2026-12-01

Spec: `.planning/UI-OVERHAUL-SHOP-INVENTORY.md`. Nothing committed or pushed; commit/push only after the user says yes.

**Uncommitted edits** (`tsc --noEmit` passes; Vitest, `check:repo`, e2e and visual check NOT run):
- `src/heroui.ts`, `src/paperdoll.ts`, `src/townstyle.css`: equip/unequip directly on the portrait, drag onto the doll, shop with full-height portrait column and animated keeper, inventory without scroll, 6x4 pack, dark doll background. These were already in the tree; never seen running.
- `src/strings.ts` (`hero.classNames`), `src/heroui.ts`, `src/main.ts`, `src/townui.ts`: fixes the `undefined` class name for Archer/Necromancer.

**Update 2026-12-01 (agent run):** desktop 1530x800 verified by screenshots: shop one-screen with right-third doll (dark vignette, no grey oval), tavern no scrollbar, inventory zero scroll (6x4 pack, large doll), headers on one line, quest tracker offset right of stats, stats/inventory narrowed (map visible), Archer/Necromancer labels fixed (squad-bar.ts, nameplate.ts). Edits in `src/townstyle.css`, `src/style.css`, `src/ui/squad-bar.ts`, `src/nameplate.ts`. tsc clean, vitest 1294 pass, check-repo pass, e2e town-fidelity/hero-equipment/hero-presentation/hud-layout 19/19 pass. Still open: mobile landscape compact layouts (sheets scroll), joystick overlap not checked on touch screenshot (stick is CSS-hidden while a sheet is open).

**Update 2026-12-01 (phone landscape agent):** checked at 812x375, 667x375, 740x360 (Playwright touch). Inventory (<=500px tall): 100dvh, zero body scroll, equipment board left + 6x4 pack right, cells >=44px, doll still equippable (townstyle.css). Shop and tavern (<=430px tall): 100dvh with safe-area insets, no sheet scroll; keeper art and paperdoll dropped, shelf/pack/merc/quest lists scroll inside their own panel, buttons >=44px. Joystick on short landscape: 64px stick (style.css) with thumb radius derived from base size (virtualstick.ts); no overlap with squad bar, portrait or orbs. Stats sheet open on phone landscape hides tracker/squad bar/minimap/ALT (no overlap). Evidence: test-results/m-inv-*.png, m-shop-*.png, m-tavern-*.png, m-hud2-*.png. Known failures not from this change: town-fidelity "shop lists the whole stock" (1366x900, scene 4:3 assertion vs desktop one-screen stretch) and big-pass-journey offline reload (needs a built SW, fails on dev server).

**Update 2026-12-05 (phone-landscape HUD audit, branch `feat/mobile-hud` `2a48528`):** portrait pinned top-left with `+2px` offset and 44px frame; squad chip moved beside it (44px toggle/members); quest tracker anchored under the minimap with its real width and an expanded height cap; floating HUD + toast hidden while any sheet is open; belt/skills/`...`/bar hit areas 44px; compact HUD now gated on `(pointer: coarse)` so narrow desktop windows keep the full HUD (fixes the two `hud-layout` failures at 900x450 and 844x390); joystick parked under the portrait rotate hint. Verified: hud-layout 3/3, town-fidelity 8/8, hero-presentation 2/2, keyboard 12/12, tsc clean, biome 0 errors, check:repo pass. Details: `.planning/MOBILE-HUD-RESULT.md` "Pass 3". Not pushed.

**Original remaining list (historical):**
1. Visual check at about 1530x800 and mobile landscape: dev server `thornvael-dev` (port 5199), URL `/?hero=necromancer,f,medium&gold=5000`, key `i` for inventory. In the browser pane the map rendered white (probably hidden pane; unverified).
2. Quest tracker and joystick button overlap the stats panel; stats + inventory together cover the map.
3. Grey oval behind the portrait (shop, tavern), portrait small; tavern has a vertical scrollbar; shop sheet must fill the screen.
4. `src/ui/squad-bar.ts:138-143` (and `src/main.ts` hero HUD) treats any non-zero class as Mage: Archer/Necromancer show as "Mage" in the squad bar.
5. Run Vitest, `check:repo`, relevant e2e; show screenshots; ask before commit/push.

**Next after this:** plan item 1.1 (quest template + validator), order in `.planning/plan-14/PROJECT.md`.

## Open Tasks
- [ ] 2026-11-25 · Seamless stitched regional worlds: simulate active sectors around the squad with zone banners; caves and upper/lower vaults as separate transition levels to keep runtime light, profiled under WebKit. · high
- [ ] 2026-11-25 · Per-act sub-level transitions (2–3 caves/crypts/vaults per Act 1–4) loaded on transition to reduce open-world footprint. · high
- [ ] 2026-11-25 · Act I visual and gameplay polish (quiet town, quest tracker, right-click move, pack spacing, Save & Exit quest persistence, first objective proximity, zone lore banners, elite affixes wired, quest item rewards, town villagers/buildings, doll weapon/material display) recorded in docs/ACT-POLISH-PLAYBOOK.md (PRs #4–#11). Remaining: mobile verification, remaining item icons and armor layers, distinct villager appearances. · high

---

## Plan-14 foundation items (agent run 2026-12-01)
Order from `.planning/plan-14/PROJECT.md`. `npx tsc --noEmit` clean; full `npx vitest run` 183 files / 1292 tests passed.
- [x] **1.1 Quest template + validator**: `src/quest-validate.ts` (`questTemplate`, `validateQuest`: steps 3-6, no cycles/dead steps, terminal reward, kinds/triggers, optional NPC check). Test `tests/quest-validate.test.ts` (catches quest without steps; all stepped quests pass). Acts II-IV still have 0 stepped quests (content work, not done).
- [x] **11 Rewards**: `tests/mission-rewards.test.ts`. Validator over m01-m46 maps (reward actions giveMoney/giveXp/addItem/giveItem/dropGold). Measured 16 missions with no scripted reward (not 22): m03, 04, 07, 08, 10, 27, 29, 37, 38, 39, 40, 42, 43, 44, 45, 46. They are in `KNOWN_REWARD_GAPS`; the test fails on any new gap and when a listed one is fixed (shrink the list). `uniques-2/3` were already loaded by `src/sim/affixes.ts`; `src/sidequests-rewards.ts` now resolves ids via `jsonUnique` (all 3 files, was uniques.json only). Test confirms every `uniq-*` in side-quests*.json resolves.
- [x] **4.2 `giveXp`**: action already exists (`src/sim/script.ts`) and is covered by `tests/macro-engine-gaps.test.ts` (GAP-03), 6/6 pass. No code change. 4.1 (CSV curve) not in this run.
- [x] **3 Campaign flag registry**: `src/campaign-flags.ts` (`FLAG_REGISTRY`, `setFlag/getFlag/hasFlag/mergeQuestFlags/migrateFlags`); `CampaignProgress.flags` + `flagsV` in `src/campaign.ts` (`completeNode` mirrors storyFlags into it); `parseRecord` in `src/flow.ts` migrates old saves from `storyFlags` + stepped-quest save flags. Test `tests/campaign-flags.test.ts` (Act I flag readable after Act IV m44). NOT wired: runtime call of `mergeQuestFlags` when the stepped-quest save is written (that happens in `src/main.ts`, off-limits this run).
- [~] **12.1 townui from data (data side only)**: `src/town-npcs.ts` (`townNpcsFor`, `townRoleNpc(hubId, role)`, `npcVoiceStem`) + `tests/town-npcs.test.ts` for all 4 hub towns (data has 4 towns, not 5). SKIPPED: switching `src/townui.ts` off its hard-coded Hobb/blacksmith greeting (lines ~199-203) to `townRoleNpc`; file is owned by another agent. Also, 4 Thornwick NPCs (reeve, miller, innkeeper, arcanist) have no `greeting/lines`, only `quirk`; townui needs a fallback.

## Plan-14 Act I run (agent, 2026-12-01)
`tsc --noEmit` clean; full vitest 184 files / 1294 tests (one timing-sensitive test failed once, passed on rerun); `check:repo` passed (4399 files). Nothing committed/pushed.
- [x] **11 Act I rewards**: added `giveMoney` to the win triggers of m03 (350), m04 (450), m07 (400), m08 (400), m10 (500). `KNOWN_REWARD_GAPS` in `tests/mission-rewards.test.ts` shrunk to Acts III-IV only (27, 29, 37-40, 42-46). m01-m11 all have a scripted reward. XP/item rewards not added (hero unit id for `giveXp` is not fixed in map data).
- [x] **4.1 curve CSV**: `tools/mission-curve.mjs` (`npm run curve`) -> `.planning/plan-14/act1-curve.csv` (gold 150-600 per mission, enemies 12-25 except m01).
- [x] **6 lore check**: `tools/check-lore.mjs` (`npm run check:lore`, `--strict` exits 1). 38 chronicle names, 12 not in data: Siege Commander Vaelen (m11 uses no such name), Vaelen Twins, Mercenary Camp, Garrison Bounty Board, Mint Toll Ledger, Sealed Courier Tube (partly in wiki), Customs Warden's Seal, Copper Grounding Ring, Alder Flatbow, Watchman's Arming Sword, Flintbound Cuirass, Leaden Parish Amulet. Open: add these items/names (needs item art) or fix the chronicle.
- [x] **3.1 choice effect test**: `tests/act1-choice-effects.test.ts` (2 pass): Ravenwatch spare/execute changes Act II dialogue via `requiresFlag`; registry flag survives migration.
- [x] **13.1 check:repo** green. wiki-data / pwa-smoke not run (build-wiki-data.mjs off-limits; e2e not run).
- [ ] **13.3 thornwick-market `team: 1`**: SKIPPED. 11 Wilds units are the map's win condition (`cleared` trigger on group 2); removing them auto-wins the map on turn 1. Needs a decision on how the town map ends (act1-world already has 0 enemies in town, tested).
- [ ] **8.2 voices**: Kokoro run was blocked by the auto-mode permission classifier (writes into public/audio/voices). Missing Act I clips: 16 `map__thornwick_market__*` (no other Act I clip is missing; 264 more are Acts II-IV). Command: run `generate_audio_kokoro` for those ids, then `python tools/generate-all-voices.py --skip-tts`.
- [ ] **9 art (Canva)**: not attempted (the generation approval arrived only via an agent message, not from the user). Missing art list: 6 distinct villager sprites, doll armor front-view layers, icons for the 8 chronicle items above.
- [ ] Not done (larger): 5.1 headless bot runner, 2.2 render hit-stop (render files shared), 7 sub-levels, 12/14 UI items (UI files off-limits), 1.1/2.1/12 playtests, 10 listening session, 12.2 phone check (human).
- Human checklists open: playtest per `.planning/PLAYTEST-PLAN-ACT1.md`; listen to town + fen music, rate 1-5; Android + iPhone pass per `docs/DEVICE-CHECKLIST.md`.

## Plan-14 asset run (agent, 2026-12-01; user approved Kokoro + Canva in chat)
- [x] **8.2 voices**: 16 `map__thornwick_market__npc_*` clips generated with Kokoro (via tools/generate-all-voices.py `generate_audio_kokoro`, filtered to those ids). Added to `src/data/voice-clips.json` (ids, map index, text index) and `assets.json` by a targeted merge. WARNING: `python tools/generate-all-voices.py --skip-tts` is stale (writes the old TS list and rewrites assets.json, dropping hero-voice entries and listing 92 missing Act II-IV clips) - do not run it; I reverted its output. audio tests + `check:repo` pass. Acts II-IV clips (264) still missing.
- [x] **9 art (Canva)**: 8 chronicle item icons (128x128) in `public/itemicons/` (mint-toll-ledger, sealed-courier-tube, customs-wardens-seal, copper-grounding-ring, alder-flatbow, watchmans-arming-sword, flintbound-cuirass, leaden-parish-amulet), registered in assets.json, prompts in `public/itemicons/PROVENANCE-act1-chronicle.md`. Items NOT added to game data (no simple tested path; needs stats/ids). Opaque dark backgrounds, not alpha-cut.
- [ ] 6 villager sprites/portraits and Vaelen portrait: not made (sprite atlas pipeline needs 16-direction sheets; Canva stills would break check:atlases). Still open.

## Plan-14 art/content fill (agent, 2026-12-01)
Gap list: `.planning/plan-14/art-gaps.md`. Nothing pushed.
- [x] 6 chronicle gear items as quest-only uniques: `public/data/content/uniques-act1-chronicle.json`, exported `ACT1_CHRONICLE_UNIQUES` and resolved by `jsonUnique(id)` in `src/sim/affixes.ts` (kept out of ALL_UNIQUE_ARTIFACTS so pool counts 180/132 stay). Ledger and courier tube are lore entries (`item.quest.*` in `act1-chronicle-names.json`). Reward wiring into quests not done.
- [x] 4 Thornwick NPCs got greeting + lines (`public/data/content/npcs.json`); `npm run wiki:data` rerun (cities.json). No voice clips yet.
- [x] `public/data/content/act1-chronicle-names.json` (Vaelen commander, Twins, Mercenary Camp, Bounty Board). `check:lore` 0 missing.
- [x] 6 villager variants in `public/townnpcs/` atlas (tools/gen-new-art-packs.py `build_townnpcs` only; other packs untouched), atlas fallback wired in `src/render/atlas-overlays.ts`.
- [x] Portraits `public/townart/portraits/npc-vaelen-arcanist.jpg`, `npc-vaelen-siege-commander.jpg` (Canva, soft: 150x199 source upscaled). assets.json updated by targeted merge.
- [ ] Open: Marlow/Edda/Dunstan portraits, 16-dir villager unit art (Blender off-limits), doll layers for new items, voice clips for new NPC lines, hi-res Vaelen portraits.

## Входящи задачи
- [ ] 2026-12-14 · **`check:doll` е счупен на чист клон** — 38 armor слоя в `src/doll-layers.json` сочат `public/townart/doll/male/…` и `…/female/…`, а тези файлове не са в git (има само плоските `helm--…`/`armor--…`). CI не пуска `check:doll`, затова е зелен, но локално проверката пада, преди да стигне до правилата. Чака решение: арт файловете да влязат в git или пътищата да се пренасочат към плоските · висок
- [ ] 2026-12-14 · **T-044 парче 2 иска разрешение за забранени файлове** — измерено е (`.planning/T-044-boot-attribution.json`): от ~4 s до играем старт на dev сървъра 2.9–4.4 s са в `renderer.init`, като ~15 long task-а по 130–200 ms (теренни/атлас текстури). Реалното намаляване на 20–25 s от плейтеста иска пипане на `src/render.ts` (init/edit) и/или `src/terrain.ts` (`loadTerrainArt`), които са забранени този месец. Чака решение: (а) изключение за T-044, (б) отлагане до A-12 (27.12), или (в) само това, което е извън тях (етикети, паралелни заявки, бадж за прогресия) · висок
- [ ] 2026-12-06 · Шлемове по tier (`.planning/MASTER-QUEUE.md` RB-09) — стъпка 1 готова в клон `helmet-models`: `tools/gen-helmets.py` строи 3 процедурни шлема (kettle / great / horned) върху `mixamorig:Head`; остава стъпка 2 — слой в атласа + `artbudget` + избор на форма по item · висок
- [ ] 2026-12-06 · Зона се отчита като „изчистена“, докато част от гарнизона ѝ още спи (скрит). Пример от дългия тест: `m01-outskirts` даде „taken after 15 kills“ при живи 3 хрътки (група 1002, 189/81, 193/83, 191/85), а после те се събудиха и пак се показват като живи в изчистена зона. Играчът вижда „зоната е чиста“ и после врагове зад гърба си. Решение: или спящите единици от авторския гарнизон да броят за изчистването, или да не се събуждат след него · среден
- [ ] 2026-12-05 · **Единна опашка** за всички планове → `.planning/MASTER-QUEUE.md` (блокери → Акт I → останалото); изпълнява се оттам, старите планове са само детайл · висок
- [ ] 2026-12-05 · Run 5: ботът зацикли в `travel` след 13-ата мин (0 нови зони, 0 куеста) — U-01/U-02 в `MASTER-QUEUE.md` · висок
- [ ] 2026-12-02 · Rendering upgrade (.planning/RENDER-UPGRADE-PLAN.md): стъпка 1 (vignette + гладък fog) готова в render.ts; следват 2 сенки/AO, 3 преходи, 4 декали+клътър, 5 Y-sort (high/medium) · висок
- [ ] 2026-12-04 · Реален playthrough на Акт 1 по `.planning/ACT1-PLAYTHROUGH-PLAN.md` (герой → NPC → куести → финал → Акт 2) · висок
- [ ] 2026-12-04 · C-25: `src/story-complete.ts` е мъртъв код (696 реда) — да се свърже или изтрие · среден
- [ ] 2026-12-04 · Етапи C (wiki W-01…W-10) и D (performance F-01…F-09) от `.planning/ATOMIC-TASKS.md` · среден
- [ ] 2026-12-05 · Run 2 (45 мин, `2f3795c`): 0 смъртни случая, но пак **1/11 зони и 0/2 куеста**. Две решения за дизайн, чакат „да“: (а) `m01-warcamp` е 35 юнита, 17 от които gloom-stag в 4×4 плочки до пътя — L4 герой губи 75 HP за под минута (и в двата run-а, на едно и също място); (б) ботът прави 12 restock-а = ~13 мин ходене до града и обратно. Пълни числа: `.planning/PLAYTEST-DEFECTS-2026-12-05.md` · висок
- [x] 2026-12-04 · Playtest bot: `m01-outskirts` не се чисти — 3-те guard юнита (group 1002, dormant, 189/81, 193/83, 191/85) никога не се появяват в `__playtest.snapshot()`, макар зоната да дава XP+80 при влизане; да се провери дали `phaseInGroup`/`enter-m01-outskirts` реално ги отключва в билда · висок — **проверено: играта е наред** (временен harness: при влизане тригерът пуска 3-те юнита, `hidden = 0`, +80 XP). Проблемът беше в бота: при враг на 10–12 плочки `decide()` стоеше в `idle`, а `inFight` (≤12) блокираше и stall детекцията → 12 от 15 мин неподвижен. Оправено в `e2a5bab` (sweep цел до 16 плочки, `IDLE_HUNT_RANGE`, `probe()` с `hidden`), smoke след fix: 62 убийства, 5 зони, `zone_clear` Blood at the Ford, 0 stall

- [ ] 2026-12-05 · Обогатяване: mid-fight barks — half_enemies_dead покрива 2/46 мисии, low_morale 19/46 · P2
- [ ] 2026-12-05 · Обогатяване: по 1 signature куест + 1 random event + 1 elite + 1 lore find на регион в Акт I · P2
- [ ] 2026-12-05 · Обогатяване: 96/134 униката без поле act; нужни са 30–40 act-1 униката по клас · P2
- [ ] 2026-12-05 · Обогатяване: 7 NPC с по 1 диалогов ред (Aldric, Elowen, Toren, Vance, Veyra, Elda, Orla) · P3
- [ ] 2026-12-05 · Обогатяване: актове II–IV нямат steps в куестовете (само objectives) — унифицирай схемата · P3

## Handoff 2026-12-03 — BAD икони + wiki deploy
**Свършено (комити в `codex/release-plan`, пушнати в main):** `f13788f` BAD икони скрити в играта и wiki, одобрени `sh-*` икони като резерва · `2eb68a4` assets.json provenance за 796 Kokoro клипа + `sh-*` · `7cc0364` wiki: пропуснати безименни achievements (0 placeholders, 2378 записа) · `b4f3f32` `chapter1-manifest.json` размери = комитнатите портрети · `29f7b59` terrain: scenery scaled + тест.
**Deploy:** `build` (check:repo + unit тестове) ЗЕЛЕН. Run `46920917541` първоначално имаше 44 e2e failures и пропуснат deploy; първопричината е описана и поправена в handoff секцията по-долу. Живият wiki не е обновен от този run. CI Biome има 2× `useButtonType` в `tools/review-act1.html` (не е причина за e2e провала).
**Следва:** 1) прегледай описаната поправка и пусни пълната E2E suite; 2) изолирай/поправи други останали failures без да отслабваш тестовете; 3) след зелена suite остави GitHub Actions Deploy да мине и чак тогава провери живото wiki; 4) поправи `type="button"` в `tools/review-act1.html` отделно.
**Некомитнато (чужда работа, не комитвай без „да“):** `.gitignore`, `public/townart/portrait-{archer,necromancer}-{f,m}.png`, `src/render.ts`, `tools/review-act1.html`, `HANDOFF.md`, много untracked. `.planning/review-act1/*-sheet.png` НЕ комитвай (чупят check:repo).
**Още BAD категории, нерешени (само по искане):** 196 SFX, 11 спрайта, 9 boss-intro гласа, музика/ambience, 2 necromancer портрета, 1 town NPC sheet.
**Стоящи:** render-upgrade стъпки 2-5 (`.planning/RENDER-UPGRADE-PLAN.md`; въпроси: светлина NW, Y-sort само desktop?), paperdoll преглед, невалиден `gemini-code-1794990382554.json`, спри preview сървър `7a9328fa-0548-41f0-b34f-9f0d535ca459`.

## E2E runtime грешка — root cause, fix и handoff за Claude Code (2026-12-03)
> Историческият checkpoint от първоначалното разследване; текущите проверки и deploy статус са в последната секция на този файл.
- Източник: `C:\Users\SD\Downloads\e2e-full.log`, GitHub Actions run `46920917541`, job `143603631271`: 44 failed / 30 passed.
- Потвърдена грешка: `TypeError: Cannot read properties of undefined (reading 'n')`. Source map преведе minified stack до `src/achievements.ts:74` (`t.args.n`), извикано от `achLevel()` при `updateStats()` в `src/main.ts`.
- Точна причина: loader-ът на achievements приемаше всеки запис с `id` от `achievement-triggers-2.json` като trigger. Този файл съдържа и несвързани codex/side-quest записи (например `cdx-m25`, `sq-m07-frozen-survey`) без `type`/`args`. `check()` стигаше до такъв запис и хвърляше при `t.args.n`; последвалите липсващи UI/tick и town failures бяха каскада от runtime exception-а.
- Поправка в `src/achievements.ts`: добавен е `isSupportedAchievementTrigger()`; primary и secondary batch-ууд приемат само известни runtime trigger types с валиден `args` object. Неподходящите content записи се пропускат.
- Регресия: `tests/achievement-triggers.test.ts` проверява валиден trigger и отхвърля реалните codex/quest записи. `e2e/android-install.spec.ts` и mission smoke tests пазят stack trace за бъдещи browser errors.
- Проверено след поправката: `npm run typecheck` успешно; `npx vitest run tests/achievement-triggers.test.ts` — 2/2; `npm run build` успешно; mission Ford — 1/1; всички mission smoke — 5/5; install/audio (`--grep=one-shot`) — 3/3; преди това падналият town test — 1/1.
- Към момента на този checkpoint ПЪЛНАТА 74-test E2E suite и новият GitHub Actions run още не бяха проверени. Актуалните резултати са записани в секцията по-долу.
- Windows Playwright: browser-ът е инсталиран в `%LOCALAPPDATA%\ms-playwright`, затова преди E2E задай `$env:PLAYWRIGHT_BROWSERS_PATH="$env:LOCALAPPDATA\ms-playwright"`. В Codex sandbox може да е нужно E2E да работи извън sandbox, защото loopback връзката Playwright ↔ Vite preview се блокира.

### Готов prompt за Claude Code
```text
Продължи работата по e2e deploy failure в game/. Прочети HANDOFF.md, секцията “E2E runtime грешка — root cause, fix и handoff за Claude Code”.

Установената първопричина вече е поправена: achievement-triggers-2.json съдържа несвързани codex/side-quest записи; src/achievements.ts ги приемаше за achievement triggers само по id и после check() хвърляше при t.args.n. Loader-ът вече валидира известни trigger types и args; tests/achievement-triggers.test.ts покрива дефекта.

Задача:
1. Прегледай текущия diff преди редакции. Работното дърво има други незакомитнати промени и нови item icon assets; запази ги и не ги включвай в този фикс.
2. Провери точково src/achievements.ts, tests/achievement-triggers.test.ts и променените pageerror listeners.
3. Пусни typecheck, targeted unit test, build и пълната e2e suite последователно. В PowerShell за Playwright задай: $env:PLAYWRIGHT_BROWSERS_PATH="$env:LOCALAPPDATA\ms-playwright". Ако sandbox блокира localhost preview, изпълни E2E с разрешен local loopback.
4. Не премахвай assertions, retries, error listeners или failing tests, за да направиш suite зелена. Ако други тестове паднат, запази първия error.stack, изолирай причината и поправи кода.
5. Не пиши, че Deploy/wiki са готови преди новия GitHub Actions run да покаже e2e и deploy зелени.
6. Не stage-вай, commit-вай или push-вай несвързани промени. Преди commit/push провери branch и staged diff, stage-вай само файловете от този fix, после докладвай commit SHA и CI run.
```

## РЕШЕНО: червен Deploy e2e (2026-12-03, commit 33cb50c)
Причини: (1) `achievement-triggers-2.json` съдържа записи без type/args, loader-ът ги приемаше по id → TypeError в check() → 44 паднали e2e; (2) desktop override в `townstyle.css` разваляше 4:3 на сцената в магазина.
Проверка: локален пълен E2E 74/74. CI/Deploy run 47068412786: build, e2e и deploy зелени (2026-12-03).

### Правила (за всеки AI/сесия по проекта)
- [ ] **Акт 1 е ЕДНА непрекъсната карта** `src/worlds/act1-world.map.json` с региони и преходи между тях. Градът е регион в нея, не отделна карта. `thornwick-market.map.json` и `m01…m11` картите НЕ се зареждат по време на игра; те са само източник на данни. Всяка промяна, която връща малка карта в runtime (напр. `worldMapOf` → `thornwick-market`), е дефект.
- [ ] При червен тест/CI: първо вземи първия `error.stack` от лога; без предположения. `pageerror` listener-ите записват stack.
- [ ] Loader на JSON данни валидира формата (type, args), не само id; нов data файл = тест за невалиден запис.
- [ ] Преди push: `npm run typecheck`, unit тестове и ПЪЛЕН `npm run e2e`; не само „свързаните“.
- [ ] Проверявай в чист worktree (HEAD + само своите файлове), за да съвпада с CI.
- [ ] CSS промени по градските екрани → задължително town e2e.
- [ ] Не махай/отслабвай assertions, retries или тестове за зелен резултат.
- [ ] „Готово/качено“ се казва само след зелен GitHub Actions run (e2e + deploy). В handoff отделяй проверено от непроверено.

## Предаване към Codex (2026-12-03)
- `main` = origin/main = `33cb50c`; Deploy зелен; live: https://ivaylozhivkov88.github.io/thornvael/wiki.html (секциите/иконите не са прегледани ръчно).
- Незакомитнати (не са live): .gitignore, HANDOFF.md, assets.json, public/chapter1-manifest.json, portraits, src/codex.ts, src/render.ts, src/townicons.ts, src/wiki/data/*, tools/build-wiki-data.mjs, tools/review-act1.html + нови item икони. Прегледай diff-а преди commit; `.planning/review-act1/*-sheet.png` не се комитват.
- Отворено: останалите BAD категории, render-upgrade стъпки 2-5, paperdoll преглед, невалиден gemini-code-1794990382554.json, 2 Biome useButtonType грешки в tools/review-act1.html (CI workflow).
- Правилата в секция „РЕШЕНО: червен Deploy e2e“ важат.

## Проверка на wiki и генерираните item икони (2026-12-03)
- Оригиналните 62 генерирани PNG са преместени от `D:\downloads\tvitems-1125` в `tools/source-item-icons/tvitems-1125`; `assets.json` регистрира оригиналите и обработаните копия. Повторната обработка: 36.9 MiB → 2.9 MiB; source set и `generated-item-icons.json` съвпадат точно (62/62, без липсващи/излишни). Контактният лист е визуално прегледан.
- Локални проверки на тази ревизия: build PASS (3717 precache files, 292,086,150 bytes), typecheck PASS, validate PASS (112 quests / 219 dialogues), check:repo PASS (4873 files), check:atlases PASS, check:lore PASS, generated-item-icon tests PASS (4/4), unit PASS (187 files; 1305 passed, 1 skipped), full E2E PASS (75/75, 10.9m), Chromium smoke PASS (13/13), WebKit smoke при `CI=true` PASS (9 passed, 4 skipped).
- Ограничение на локалния WebKit: извън CI iPhone offline smoke понякога/повторно хвърля access-control грешка при offline fetch на JSON. Същото се възпроизвежда на чист `HEAD` (`33cb50c`), с различни data JSON файлове; в GitHub CI тази проверка е умишлено skip-ната от съществуващия `process.env.CI` guard. Не е променян test assertion или service worker.
- Тестът item-card → article е включен в пълната E2E и мина. Това още не доказва GitHub deploy: commit/push и новият Actions run остават непотвърдени.

## Handoff 2026-12-04 (десета част) — ранен grace в Act I и твърд старт след 00:05
- **Ранен grace** (по искане на потребителя, по модела на D2): нов `src/sim/early-grace.ts`, викан от `createMission` преди директорите да снесат HP. Първите две зони на Act I (`m01-outskirts`, `m01-willows`) са с **0.65× HP и 0.75× щети**, после `m01-ford` 0.8/0.88, `m01-granary` 0.9/0.95 и от `m01-bluff` нататък — пълни стойности. Пипа се само team 1 и само при `act === 1`; градът и героите не се докосват. Скалира се реалният damage roll (`DEFS.min/max + mod`), за да не се губи при elite/aura/champion/boss модификатори.
- Пример: Gnoll 45 → 29 HP и 4–8 → 3–6 щети; един пак от 3 гнола вече пада за ~9 удара вместо ~12, а не убива героя на ниво 1.
- Нови тестове `tests/early-grace.test.ts` (5): мекота в ранните зони, непокътнати град/герой/късни зони, скалиран damage roll, ramp към пълна сила, никаква намеса в Акт II.
- **Твърда долна граница за playtest-а:** не стартира преди **00:05 Europe/Sofia на 2026-12-05**, дори всичко да е готово. Readiness gate `aut_2425545a2001qE7lGEowKB4z35` (на всеки 30 мин) пуска PLAYER+SCRIBE в първия цикъл след 00:05, когато CI+Deploy са зелени, preview на 4175 отговаря и ботът е слят.
- Локално: `typecheck` зелен; пълният vitest е 213 файла / 1601 теста, като 3 теста (`art-wave3`, `offline`, `sprites`) падат само по таймаут под load (ботът върти headless Chrome) и минават чисто сами/по двойки — не са отслабвани.

## Handoff 2026-12-04 (девета част) — бюджетът за нощния пробег
- Потребителят изрично освободи **5 декември** от дневния таван (5%/ден), за да не спре нощният playtest по средата. 7-дневният таван (23%) и месечният кумулатив остават ориентир; очакван разход на нощта ~$3–6.

## Handoff 2026-12-04 (осма част) — смъртта вече не струва нищо освен пътя
- `e822f46` **Правило за смъртта** (по изрично искане на потребителя): махната е 15%-ната загуба на злато и corpse sack-ът от `respawnHero` (`src/sim/hero.ts`). Героят се връща жив при вратата на таверната в града (картите с град — целият Act I–IV свят), а на карти без град пада към най-близкия shrine, после към spawn точката. Злато, екипировка и раница остават непокътнати — губи се само времето за връщане.
- Тестът в `tests/hero-progression-skills.test.ts` е пренаписан честно: „Death costs only the walk back“ с два случая (град → town door; карта без град → nearest shrine), проверява злато, раница и липса на sack. Пълен suite: **212 файла / 1595 теста** (+1 skip), typecheck/build зелени.

## Handoff 2026-12-04 (седма част) — named босове, семейства и зелени e2e
- `198d743` (merge) **P2-6**: Grok'tar (`m01-warcamp`), Mordred the Ashen (`m04`), Krag Ironhide (`m09`), Velen (`m11`) вече са истински boss юнити с `boss` ранг (1.8× HP, +damage/def/abs), име през nameplate пътя, 3 реда pre-fight + death сцена, class taunts, roster записи и собствени уникати (`uniq-groktar-warhorn`, `uniq-velen-siege-hammer`; Mordred/Krag пренасочени). `encounterOnly` ги държи извън случайния respawn пул. 60-те юнита в m02/m03/m04 получиха валидни `family`; `boss_killed` вече стига до achievement тригерите. Kill XP непроменен → Act I пак завършва на ниво 8.
- `92dbf18` **e2e след P2 промените**: HUD layout тестът затваря новия hero sheet след клик на портрета (иначе чипът е „covered“), а магазинът вече има 7 tray действия (refresh от P1-1). Deploy падаше точно на тези два спека.
- Пълен suite след merge: **212 файла / 1594 теста** (+1 skip). validate + check:repo + build зелени.
**Следва:** реален playtest (PLAYER + SCRIBE по `.planning/PLAYTEST-PROTOCOL.md`) — **без фиксиран час, но не преди 00:05 Europe/Sofia** (твърда долна граница по изрично искане на потребителя). Readiness gate на всеки 30 мин (`aut_2425545a2001qE7lGEowKB4z35`): пуска се в първия момент след 00:05, в който CI+Deploy са зелени, preview на 4175 отговаря и ботът е слят; иначе следващият цикъл продължава. Целта е Act I изигран до 09:00. Пълният e2e пакет мина 75/75 локално. Забележка: browse MCP беше офлайн, затова PLAYER-ът трябва да кара Chrome през Playwright с реални клавиши/кликове.

## Handoff 2026-12-04 (шеста част) — P2-1 затворен, XP на ниво 8
- `a1958f6` (merge) **Пълен clear на Act I вече спира на ниво 8**: kill XP 7440 + mission XP 1300 + quest XP **5840 → 5480** = **14 220** при праг за L9 **14 250** (margin 30). Без квести: 8740 → ниво 7.
- Рязано е само `xp` по квестите (всичко кратно на 5): 35 от sq03, по 20 от sq58/sq02/sq57/sq56/sq28/sq55/sq01/sq54, по 15 от sq27/sq53/sq05/sq52/sq26/sq51/sq04, по 10 от sq50/sq25/sq49/sq-m10/sq06/sq-m07. Злато, предмети, цени, unit counts — недокоснати.
- `tests/act1-xp.test.ts` вече смята реалните правила (kill XP по `cb.tier`/rank multiplier, quest XP по `steps[].reward.xp` max-choice, само `giveXp` към героя) и има guard total ≤ L9 − 20. Забележка: прагът е 14 250, не 14 253 (одитът е закръглял).
- `acb350b` e2e savebackup: сравнява всичко освен квести/waypoints (градът легитимно открива waypoint) и потвърждава Save & Exit през новия диалог.
- Пълен suite: **211 файла / 1577 теста** (+1 skip).
**Следва:** P2-6 (named босове + семейства в m02/m03/m04) — в ход; после реален playtest.

## Handoff 2026-12-04 (пета част) — P2 партида: UI, икономика, XP
- `c56730e` **Act I → Act II преходът** вече смята завършения възел от `progress.completed`, не launch id-а от URL-а; m11 дава `act-2`, m01 не дава.
- `66d41df` **Портрет → екипировка**: единичен клик на hero чипа отваря paperdoll-а (`heroUi.open("pack")`), двоен клик центрира камерата; наемниците остават само селекция.
- `88ec58f` **Save & Exit пита** (gothic диалог, Enter потвърждава, Escape/backdrop/Cancel отменят, не стаква при двоен клик). Един guard за HUD, пауза и мобилно.
- `545edab` **Икономиката на Act I** върната от 3965 на **1010** злато от квести (+300 стартови): финалът `sq-m10` плаща най-много (145), дългите вериги > късите, всичко кратно на 5. Нов data-driven таван тест `tests/act1-economy.test.ts` (950–1150). Tier-4 предметите (1680) остават недостижими в Act I — по дизайн.
- `338a495` Biome формат на `tests/pwa-smoke.spec.ts` (CI падаше точно на него).
- **Отворено P2-1:** коригираният XP guard показа, че пълен clear със всички квести дава **14580 XP** при праг за L9 **14253** → герой влиза в Act II на **ниво 9** вместо на 8 (+327). Причина: `67649b7` добави 25 юнита за ловните семейства. Решение (махане на ~330 XP или вдигане на L9 прага) е за потребителя — тестът не е пипан.
- Пълен suite след merge: **211 файла / 1575 теста** (+1 skip).
**Следва:** решение по P2-1 → named босове → реален playtest.

## Handoff 2026-12-04 (четвърта част) — една карта на акт + playtest харнес
- `d30334b` (merge) **Всяка карта е една огромна карта**: Act II–IV вече играят на `act2/3/4-world`; изтрити са 35 per-mission карти (~290 MB JSON). `worldMapOf` връща `act<n>-world` за всеки възел; `town-thornwick` също е в `act1-world`.
- `9e48fc9` **Waypoint мрежата** вече предлага и всички отключени мисии на акта, не само физически откритите точки; диалогът има стилове и е над HUD. След връщане в града следващата мисия е на един клик.
- `b79e8e5` lint поправка в `tools/playtest-report.mjs`.
- **Playtest харнес** (merge от `feat/playtest-harness`): opt-in телеметрия `?playtest=1`, `snapshot()`/`act()` мост, `tools/playtest-drive.mjs` (Playwright играч), `tools/playtest-report.mjs` (дневник/таймлайн), `.planning/playtest/map.html` (инфографика). Пълен suite 209 файла / 1561 теста.
- **Известни P2 (в ход):** Save & Exit без потвърждение, портретът не отваря екипировка, Act II преходът тръгва от грешен node, икономиката е ~4× по-богата от плана, XP gate мери грешни числа. Named босове (Grok'tar и др.) още липсват като юнити.
**Следва:** двата P2 агента (UI + баланс) → merge → named босове → реален playtest.

## Handoff 2026-12-04 (трета част) — P1 поправки приложени
Всички четири P1 от одита + P1-5 са поправени с отделни комити (push-нати в `main`):
- `c0693cc` P1-3: 13-те `field-*` давача вече са в `act1-world`; gate + BFS тест.
- `67649b7` P1-4: ловните семейства са в ≥2 зони (+25 unit-а); XP остава L7/L8.
- `9408670` P1-1: нова стока при всяко влизане + до 3 reroll-а, детерминирана по seed.
- `5bce06d` P1-5: `town-thornwick` и всички Act I възли → `act1-world`; спаун в града; `act1-single-map` тест.
- `56de651` P1-2: mission content по campaign node id; 6-те Act I cutscene-а играят в общия свят.
- `88fe725` e2e: изчакването на първия tick е по време, не 40 клика (интрото е 20 страници).
Проверки: 203 файла / 1415 теста (+1 skip), typecheck, validate, check:repo — зелени. Deploy за `9b45985` падна само на `smoke` ford (фиксирано в `88fe725`).
**Следва:** merge на `feat/one-map-per-act` (Акт II–IV на огромните карти) и реален playtest след 00:00.

## Handoff 2026-12-04 (втора част) — одит на готовността + P1 поправки
- Одит: `.planning/ACT1-READINESS-2026-12-04.md` — 0 P0, 4 P1, 7 P2 (комит `bb1875c`).
- Грешка, която се повтаря: Act I се играе на една карта `act1-world`, но `worldMapOf` в `src/flow.ts` връща `thornwick-market` за `town-thornwick`, а mission content се търси по `n.map` → малките карти се връщат в runtime. Правилото е записано в „Правила“ по-горе.
- В ход: поправки на P1-1 (refresh на стока), P1-2 (mission content на света), P1-3 (дарители в `act1-world`), P1-4 (неизтребими семейства), P1-5 (градът като регион, без `thornwick-market` в runtime).
- Playtest: `.planning/PLAYTEST-PROTOCOL.md` (телеметрия, дневник, таймлайн, инфографика, дефекти); старт след 00:00.

## Handoff 2026-12-04 — Акт 1 одит: етапи A и B завършени
**Проверено (локално + CI/Deploy зелени):** 26 от 163 задачи по `.planning/ATOMIC-TASKS.md`; етап A 7/7 и етап B 16/16. Пълен suite 201 файла / 1398 теста (+1 skip), `typecheck`, `validate` (112 quests, 219 dialogues), `check:repo` — чисти.
**Комити (2026-12-04, main):** `617cad9`…`fc8b266` P0 блокери + куести · `dafcf64` C-13 entry приоритет · `216fd63` C-14 полеви NPC-та · `90620be` C-15 музикални cue-та · `0474762` C-16 мъртъв crossfade · `aa7adef` C-17 глас на Hobb · `0ad3456` + `ef4050e` C-19 XP · `a46b95c` C-09 escort · `670cd57` B1-04 прогрес по зона · `3318d1e` B1-03 Акт II · `cfee0b1` C-11 флагове · `a05945d` C-23 Redmarsh · `6ab667b` B1-09 последователно отключване · `7403d7b` C-22 един финал · `dfbeb03` C-24 cutscene-scripts · `540f491` C-12 диалогови възли · `9fc825d` ред на финалните блокове.
**Нови gate тестове:** `quest-content-gate` (demand ≤ supply), `audio-cues`, `voice-coverage`, `act1-xp`, `act1-progress`, `act2-unlock`, `campaign-deeds`, `cutscene-scripts`, `town-dialogue-nodes`, `act1-epilogue`, `redmarsh-town-npcs`.
**Забележка:** при паралелни пълни suite-ове тежките map тестове понякога таймаутват (натоварване, не дефект) — пускай ги сами за потвърждение.
**Следва:** реален playthrough на Акт 1, после C-25 и етапи C/D. `src/render.ts` (сенки стъпка 2) остава с изрично одобрение.

## Handoff 2026-12-05 — Акт I затваряне, ден 2 (mobile HUD + run 6 + 6 задачи)
**Днес в `main`:** U-01…U-04 (ботът вече не зацикля в `travel`, връща се в изчистени зони за брой), A-01/A-02/A-05/A-06/A-07 (кампания), бот с пълния kit (`ce32c93`), отряд max **1** наемник + self-heal на стари сейвове (`0499443`), телефонен HUD по модела на Wild Rift (`a5f931d`, `0b0eb25`, `9e54596` — покритие на екрана 68% → 17.6%), куест вериги `unlocks_after` + градски флагове в m03 barks (`8680e28`), ескорт с 12 плочки / 8 s грация и пълна телеметрия (`b100b7e`), Run 6 P0 фиксове (`4fc4268`).
**Run 6 (45 мин, скриптов playtest):** G5 транзит PASS (10%), 0 смъртни случая, 0 конзолни грешки, 48 умения; G1/G2/G3 FAIL — причината бяха три дефекта, сега поправени в играта: убийства отпреди приемане се броят в куеста; `zone_clear` не горя, защото гарнизонът на зоната включваше чужди юнити; шоп панелът не се затваряше (54% от run-а замразен).
**Документи:** `.planning/PLAYTEST-RUN6.md`, `.planning/RUN6-FIXES.md`, `.planning/A03-A14-RESULT.md`, `.planning/A04-U03-RESULT.md`, `.planning/A10-A11-RESULT.md`, `.planning/A13-RESULT.md`, редът в `.planning/MASTER-QUEUE.md`.
**Капан:** агент, който инсталира липсващи пакети в споделения `node_modules`, трие `.bin` шимовете → `npx vitest` не се намира; лек фикс е `npm rebuild`.
