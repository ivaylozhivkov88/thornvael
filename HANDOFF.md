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
