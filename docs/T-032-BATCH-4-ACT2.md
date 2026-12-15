# T-032 — Act II batch 4 (daily pieces)

Implements the 12.12 decisions from `QUESTS.md` (row 4) and `DECISIONS.md` (line 156) in daily pieces.

## Piece 1 — Morvessa's signet recognized in Redmarsh (done 15.12)

- `public/data/campaign.json`: `town-redmarsh` now has an `arrival_scene` — Bram, Tull and Zahra notice the Border Mint signet taken from Morvessa at Ashbrook (Bram weighs it, Tull warns it buys no water, Zahra ties it to the missing ledgers), hero answers "Then we find the ledgers before someone finds the ring."
- `public/data/content/npc-dialogues.json` (334 → 337 nodes):
  - Bram's `entry_act_1_2` gains a `requires_flag: 'hasMorvessaRing'` choice → `dlg-bram-signet-ring` → optional `dlg-bram-signet-lie` (what Morvessa bought with the seal: Redrock Probate writs, Tull's wells, Highgate's palisade).
  - Zahra's `entry_act_1_2` gains a `requires_flag: 'hasMorvessaRing'` choice → `dlg-zahra-signet-ring` (the ring opens her ledger files, Gorrathul cisterns pledged against them).
- This links directly to T-029: `hasMorvessaRing` is now raised by winning m11, so the Act II hub (and the existing gated lines at Gorrathul mq2-06 and Orla m44) light up for the first time.
- Tests: new `tests/act2-signet-redmarsh.test.ts` (arrival scene, flag gating visible/hidden, all linked nodes exist); `tests/town-dialogue-nodes.test.ts` count 334 → 337.

### Verification (piece 1)

- `npm run typecheck` — 0 errors.
- `npx vitest run` — 2129 passed, 1 skipped, 0 failed.
- `biome lint` — 0 errors (385 pre-existing warnings).
- `npm run manifest` — `public/chapter1-manifest.json` updated from the index.

## Piece 2 — m18 grain-or-fire choice + m19 Voss speaks (done 15.12)

- **m18 Granary Raid**: `optional_choice` replaced by the approved grain-or-fire decision (`when: 'mid'`, flags `m18-burned-grain` / `m18-saved-grain`, registered with deed lines and branch epilogues). A: torch the storehouses and seize +150 gold from the raiders' coin chests while the fire covers the withdrawal. B: load the grain for the refugee camps; at the start of m20 (Deep Quarry) two grateful farmhands join as reserve spearmen (`applyMissionStartEffects`, `mission-choice.ts`). `ledger_line`, intro/milestones/epilogue, radio `half_cleared`, mission-texts briefing/debrief and campaign sync updated.
- **m19 Hexer's Hollow**: Matriarch Voss now speaks in the field intro scene ("Come closer—the ring is already drinking your names."), `ledger_line` added, and two gender slips fixed (Bram: "End her."; Zahra: "She wore a ring stamped with Gorrathul's iron crown.").
- `src/main.ts`: confirmation toast for the m18 choice and start-of-m20 toast for the recruited farmhands.
- Tests: T-032 piece 2 block added to `tests/mission-choice.test.ts` (flags/deeds/epilogues, +150 gold, B recruits 2 spearmen at m20 with hidden reserve, Voss speaks, no "End him"/"He wore").

### Verification (piece 2)

- `npm run typecheck` — 0 errors.
- `npx vitest run` — full suite green (see `docs/DEEPSEEK-STATUS.md` for counts).
- `biome lint` — 0 errors; `npm run wiki:data` and `npm run manifest` re-run.

## Piece 3 — 14 duplicates removed, ledger journals, mq2 scenes in missions (done 15.12)

- **14 duplicates removed**: `src/data/act2/quests.json` drops `sq2-07` … `sq2-20` (the 14 quests that already live in `side-quests*.json` as sq07–sq12, sq29–sq35, sq62, sq65). 26 → 12 unique Act II contracts (mq2-01…06 + sq2-01…06).
- **Ledger journals**: all 36 step journals of the 12 remaining Act II contracts rewritten in first-person ledger voice without raw ids or template filler ("Spoke with npc-…", "Completed field objective…", "Reported back…" are gone).
- **mq2 scenes in missions**: Durn the wagonmaster speaks in `m17-mire-convoy` intro (the mission behind mq2-01) and Gorin the miner speaks in `m20-deep-quarry` intro (the mission behind mq2-04); every mq2 giver now speaks in the campaign mission content.
- Tests: new `tests/act2-quests-ledger.test.ts` (exact 12 ids, no raw-id/template journals, first-person voice, mq2 givers present in missions).

### Verification (piece 3)

- `npm run typecheck` — 0 errors.
- `npx vitest run` — 262 files, 2133 passed, 1 skipped, 0 failed.
- `biome lint` — 0 errors; `npm run validate` OK; `wiki:data` and `manifest` re-run.

## Piece 4 — Act II batch closing (done 15.12)

- **Commander Vorn speaks** in `m22-fleeing-column`: a taunt in the field intro, a half-cleared milestone bark, and a dying line at the head of the victory epilogue (unit test in `tests/act2-quests-ledger.test.ts`).
- **THE LEDGER lines for all 12 Act II missions** (m12–m23; m18/m19 already had theirs from piece 2). Each `ledger_line` sits before `codex_note`, consistent with Act I.
- **Visual smoke on a fresh build** (`SITE_BASE='/'; npm run build`; report `D:/downloads/t032-smoke/report.json`, 3 screenshots): m18 grain-or-fire modal visible in game, side A `m18-burned-grain` set, gold +150, 0 page/console errors; m22 field screenshot captured. (The m22 briefing text itself is verified by unit test; the smoke selector only captured 4 briefing clicks.)
- **wiki data and manifest** regenerated (`wiki:data` 20 files / 2369 entries; `chapter1-manifest.json` from index).
- **Parked with reason:** the "странични 17" decision — Act II keeps 23 stepped side quests in `side-quests*.json` (13 wave 2a + 10 wave 2b); no approved list of which 17 survive is on disk and the 12.12 decision predates wave 2b, so nothing was deleted without the list. 14 duplicate `sq2-*` copies were already removed in piece 3.
- T-032 is declared done in `TASKS.md` only once CI/Deploy for this commit are green.

### Verification (piece 4)

- `npm run typecheck` — 0 errors.
- `npx vitest run` — 262 files, 2134 passed, 1 skipped, 0 failed.
- `biome lint` — 0 errors; `wiki:data`, `manifest` and `build` re-run; Playwright smoke 0 errors.
