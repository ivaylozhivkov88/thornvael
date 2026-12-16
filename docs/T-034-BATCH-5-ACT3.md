# T-034 — Act III batch 5 (daily pieces)

Implements the 12.12 decisions from `QUESTS.md` (row 5) in daily pieces: manifest theme, arrival truth/lie, Vane baron m33, Vesperion second boss before m35, 6 scenes attached to missions, 26 template quests cleaned, 14 playable side quests, m30 "feed our own", m34 banner, harbor quay manifest finale; Disco dialogue + THE LEDGER.

## Piece 1 — THE LEDGER lines for all twelve Act III missions (16.12 06:08)

- `public/data/content/missions.json`: `m24-pledge-at-oakhaven` … `m35-burning-harbor` each gained an authored `ledger_line` placed before `codex_note` (oakhaven pledge in pine sap and salt spray; cinder wards; renegade war-golem; infirmary stretchers entered as profit; sunken citadel; hourglass beaten by a minute; Highgate grain; riverlocks; Elder Juggernaut; reliquary keep; two banners; Harborwatch pier "dawn owed").
- New `tests/act3-ledger.test.ts` (3 tests): exact 12 Act III mission ids; every mission has a >40-char ledger line without raw ids, ordered before `codex_note`; intro scenes name at least two speakers.
- `TASKS.md` row "В ход" updated: T-013 done (pieces 1–4), T-034 piece 1 in progress.

### Verification (piece 1)

- `npx vitest run tests/act3-ledger.test.ts` — 3 passed (full run below).
- `npm run typecheck` 0; `npx vitest run` 262 files, **2147 passed / 1 skipped**, 0 failed; `biome lint` 0 errors; `wiki:data` + `manifest` regenerated.

## Piece 2 — real choices for the Act III climax missions m33/m34/m35 (16.12 06:13)

- `public/data/content/missions.json`: `m33-high-stakes-gambit`, `m34-clashing-banners`, `m35-burning-harbor` gained full `optional_choice` objects (`when: 'mid'`, `flag_a/flag_b`, `effect_a/b` matching real mechanics, `epilogue_a/b`).
- `src/campaign-flags.ts`: 6 new Act III flags + 6 deed lines (`m33-cracked-crypts`, `m33-bypassed-crypts`, `m34-broke-ashen`, `m34-quartered-survivors`, `m35-held-gangplank`, `m35-salvaged-powder`).
- `src/mission-choice.ts`:
  - `applyChoiceEffect` — gold: m33 A +200 (crypt bullion), m34 A +150 (Ashen pay chest), m35 B +180 (powder salvage); full heal (`healed`): m35 A (gangplank held).
  - `applyMissionStartEffects` — m34 with `m33-bypassed-crypts`: +10% max health and full ranks (rested after the early break); m35 with `m34-quartered-survivors`: 2 reserve archers (quartered mercenaries).
- `src/main.ts`: confirmation toasts for the three choices and start-effect toasts for m34/m35.
- Tests: `tests/act3-real-choices.test.ts` (3 tests: flags/deeds/epilogues/mid/ledger, gold + heal, rested company at m34 and quartered archers at m35).

### Verification (piece 2)

- `npx vitest run tests/act3-real-choices.test.ts tests/act3-ledger.test.ts tests/mission-choice.test.ts` — 24 passed.
- `npm run typecheck` 0; full `npx vitest run` 262 files, **2150 passed / 1 skipped**, 0 failed; `biome lint` 0 errors; `wiki:data` + `manifest` regenerated; `SITE_BASE='/'; npm run build` ok.

## Piece 3 — six orphaned Act III scripted scenes bound to missions (16.12 06:18)

- `public/data/content/cutscene-scripts.json`: the six `cs-act3-*` scenes had no `mission`/`timing`, so `normalizeCutsceneScripts` dropped every one of them. Bound now (timing `intro`):
  - `cs-act3-drydock-liberation` → `m24-pledge-at-oakhaven`
  - `cs-act3-field-hospital-vigil` → `m27-field-infirmary`
  - `cs-act3-sunken-citadel-tide` → `m28-sunken-citadel`
  - `cs-act3-vane-vault-breach` → `m33-high-stakes-gambit`
  - `cs-act3-vesperion-wreck-shrine` → `m34-clashing-banners`
  - `cs-act3-harborwatch-boarding` → `m35-burning-harbor`
- New `tests/act3-cutscenes.test.ts` (3 tests): all six survive normalization, each binds to an Act III mission with timing `intro` and ≥4 lines, `scriptedScenesFor` resolves each for its mission, and no Act III record lacks mission/timing.

### Verification (piece 3)

- `npx vitest run tests/act3-cutscenes.test.ts tests/cutscene-scripts.test.ts tests/act3-ledger.test.ts` — 14 passed.
- `npm run typecheck` 0; full `npx vitest run` 262 files, **2153 passed / 1 skipped**, 0 failed; `biome lint` 0 errors; `wiki:data` + `manifest` regenerated.

## Piece 4 — Act III template quest journals rewritten (16.12 06:22)

- `src/data/act3/quests.json`: the 26 Act III quests (8 mq3 + 6 sq3 + 12 ct3; 104 steps) still carried template journals with raw ids (`Spoke with npc-velen-commander regarding … in z3-oakhaven-wards.`, `Completed field objective…`, `Reported back…`) in 78 of 104 steps. All 104 step journals are now first-person ledger prose without raw ids or template filler: opening step names the quest and its place (`I took up <title>. The work lies in <zone>…`), middle steps follow the step kind (kill / fetch / escort / choice / talk), closing step closes the quest (`I returned, closed <title>, and saw the entry settled; no name is left owed.`).
- New `tests/act3-quests-ledger.test.ts` (3 tests): 26 quests / 104 steps; no raw ids or template phrases (`npc-`, `z3-`, `regarding`, `Completed field objective`, `Reported back`), first-person voice, opening names the quest and closing settles it.
- Note: the Act III quest list still uses template givers/zones (e.g. `z3-*` zone keys, legacy giver ids) — the remaining Act III decisions (arrival truth/lie scene, Vane baron m33, Vesperion second boss before m35, m30 feed our own, m34 banner, quay manifest finale, side quests 14) are still open for the next pieces.

### Verification (piece 4)

- `npx vitest run tests/act3-quests-ledger.test.ts tests/hub-evolution.test.ts` — 10 passed.
- `npm run validate` OK (103 quests, 337 dialogues, all maps/wiki/act2/act3 valid); `npm run typecheck` 0; full `npx vitest run` 262 files, **2156 passed / 1 skipped**, 0 failed; `biome lint` 0 errors.

## Piece 5 — Act III story beats: m30 "feed our own" and m34 banner (16.12 06:26)

- **m30 Starved Bastion:** intro gains the hero's order to open the company's own salt packs and feed Highgate's garrison before touching enemy grain ("We feed our own first—a starving ally is a gate left open."); a `low_morale` milestone has Corin reporting that Highgate's people are eating from our packs; the victory epilogue closes with the hero: "We emptied our own packs into Highgate's kitchens before the wagons rolled. Let the ledger show who we fed first."
- **m34 Clashing Banners:** intro adds the hero's banner line (both rival standards go in the mud, the company's own colours go up over the valley); a `last_stand` milestone from Veyra orders the standards torn down and our colours raised; the victory epilogue adds Veyra: "Our banner flies over the valley where theirs used to stand. Let the road to Harborwatch remember whose colours it saw last."
- New `tests/act3-story-beats.test.ts` (2 tests); `TASKS.md` row updated (T-034 pieces 1–5 done, piece 6 next).

### Verification (piece 5)

- `npx vitest run tests/act3-story-beats.test.ts` (with the other Act III suites) — 14 passed.
- `npm run typecheck` 0; full `npx vitest run` 262 files, **2158 passed / 1 skipped**, 0 failed; `biome lint` 0 errors; `wiki:data` + `manifest` regenerated.

## Piece 6 — Vesperion bound as the Act III second boss before m35 (16.12 06:32)

- `public/data/content/bosses.json`: `vesperion.mission` changed from the retired map key `drowned-choir` to the real Act III mission `m34-clashing-banners` (his wreck-shrine scene `cs-act3-vesperion-wreck-shrine` is already bound there from piece 3), so `loadMissionContent` attaches his pre-fight, phases, death scene and loot flavor to m34 — the second Act III boss before Lord-Captain Korvus at m35.
- `public/data/content/mission-rosters.json`: m34 boss `null` → `vesperion`.
- New `tests/act3-vesperion-boss.test.ts` (2 tests): Vesperion is bound to an actual Act III mission with >=2 pre-fight/phases/death entries; m34 roster names Vesperion and m35 keeps Korvus.
- Still open for later pieces: Baron Vane as m33 boss (m33 roster still `captain-draven`), arrival truth/lie scene, quay manifest finale, Act III playable side quests 14, template givers/zones in `src/data/act3/quests.json`.

### Verification (piece 6)

- `npx vitest run tests/act3-vesperion-boss.test.ts` with the other Act III + act2-bosses suites — 29 passed.
- `npm run validate` OK; `npm run typecheck` 0; full `npx vitest run` 262 files, **2160 passed / 1 skipped**, 0 failed; `biome lint` 0 errors; `wiki:data` + `manifest` regenerated.

## Piece 7 — Baron Vane becomes the m33 boss (16.12 06:34)

- `public/data/content/bosses.json`: new `baron-vane` entry — title "Baron of the Hollow Treasury", `mission: "m33-high-stakes-gambit"`, 6-line pre-fight (narrator, Vane, Orson, Vane, hero, Vane), 4 HP phases with taunt barks, 3 special callouts (Silver Weight, Vault Chorus, Foreclosure), 4-line death scene, `hero_reaction` and `loot_flavor`.
- `public/data/content/mission-rosters.json`: m33 boss `captain-draven` → `baron-vane` (the old name had no bosses.json entry).
- `public/data/content/missions.json`: m33 field intro gains Orson's line naming Baron Vane and his sold vaults.
- New `tests/act3-vane-boss.test.ts` (3 tests): Vane bound to the real Act III mission m33 with all blocks present; m33 roster names Vane and `captain-draven` is gone; m33 intro names Baron Vane and keeps the real `m33-cracked-crypts` choice.

### Verification (piece 7)

- `npx vitest run tests/act3-vane-boss.test.ts tests/act3-vesperion-boss.test.ts tests/act3-ledger.test.ts tests/act3-real-choices.test.ts tests/act2-bosses.test.ts` — 29 passed.
- `npm run validate` OK (103 quests, 337 dialogues, all maps/wiki/act2/act3 valid).
- `npm run typecheck` 0; `biome lint` 0 errors (385 pre-existing warnings); `wiki:data` 20 files / 2369 entries; `manifest` 4085 files; full `npx vitest run` 262 files, **2163 passed / 1 skipped**, 0 failed.

## Piece 8 — arrival truth (m24) and quay manifest finale (m35) + Act III smoke (16.12 06:42)

- `public/data/content/missions.json`:
  - `m24-pledge-at-oakhaven` intro: Aldric asks the commander straight whether the company came to hold the pass until every hull clears the slipway or only to spend Oakhaven's lives buying a road east; the hero answers plainly ("Hold the pass with you until the last hull clears. That is the truth of it, and I will not dress it in promises."); Kors reacts.
  - `m35-burning-harbor` victory epilogue: Orson reads the tallied quay manifest (children, seed-grain, histories, the names of those who stayed) and the narrator sets the manifest board down as the column marches east.
- New `tests/act3-arrival-manifest.test.ts` (2 tests).
- Fresh build (`SITE_BASE='/'; npm run build`) + Playwright smoke on `act3-world` (`D:/downloads/t034-smoke/report.json`, 3 screenshots): m33 mid-fight choice modal visible → side A sets `m33-cracked-crypts`, gold +200, 0 page/console errors; m24 loads and plays briefing in the zone, 0 errors.

### Verification (piece 8)

- `npx vitest run` targeted (`act3-arrival-manifest`) — 2 passed; full `npx vitest run` 262 files, **2165 passed / 1 skipped**, 0 failed; `npm run typecheck` 0; `biome lint` 0 errors; `wiki:data` + `manifest` regenerated; Playwright smoke 0 errors.
- Still open for later T-034 pieces: Act III template givers/zones in `src/data/act3/quests.json` (10 givers not placed in the world) and the "playable side quests 14" decision (Act III currently carries 34 stepped side quests in `side-quests*.json`).
