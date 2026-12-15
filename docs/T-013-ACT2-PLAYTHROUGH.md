# T-013 — Act II playable end to end (audit + fixes)

Daily pieces: audit of the Act II flow on the single stitched `act2-world` map, each piece verified and committed separately.

## Piece 1 — zone-clear progression audit for m12–m23 (done 15.12)

- Added `tests/act2-zone-clear.test.ts`: drives the Act II continuous world through the pure campaign path (`clearedZoneIds` / `clearedNodeIds` / `completeClearedZones` / `afterMission`) like `act1-zone-clear.test.ts` does for Act I.
  - verifies the 12 mission zones `m12..m23` exist with garrison groups;
  - m12 is open right after Act I and nothing beyond it;
  - clearing m12..m23 in order completes each node and unlocks the next until m23 opens `town-oakhaven` and `m24-pledge-at-oakhaven`;
  - a boss zone (`m23`, Gorrathul, unit 316) does not clear while the boss stands, but clears once he falls;
  - unexplored (dormant) zones never count as cleared;
  - losing m23 never completes it and never opens Act III.
- Result: **no blocker found** in the Act II zone-clear chain on `act2-world`; the map, zone groups, objectives and campaign unlocks line up.

### Verification (piece 1)

- `npx vitest run tests/act2-zone-clear.test.ts` — 6 passed.
- `npx vitest run` (full) and `typecheck` — green (see `docs/DEEPSEEK-STATUS.md`).

## Piece 2 — live Act II smoke on a fresh build (done 15.12 23:37)

Fresh `SITE_BASE='/'; npm run build` + Playwright smoke on `http://localhost:4173/?mission=act2-world&campaign=…` (`D:/downloads/t013-smoke/`, 5 screenshots, 0 page errors / 0 console errors in all cases):

- **m18 Granary Raid — side B (saved grain):** the modal opens mid-fight, the second button is picked; `m18-saved-grain` set, `m18-burned-grain` unset, gold delta 0; modal closes and the game resumes.
- **m22 Fleeing Column:** the zone loads on `act2-world`, briefing plays, field screenshot captured. (The Vorn line is verified in `tests/act2-quests-ledger.test.ts`; the smoke's briefing text probe does not read the slide text reliably.)
- **m23 Fork of Spears — real win condition:** hero placed in the m23 box with the Fork garrison (group 1013, 66 units incl. Gorrathul) killed → `act2-cleared` trigger fires, victory modal shows the Act II ending: THE LEDGER line for m23, Gorrathul's death scene ("Gorrathul died guarding silted-dry cisterns…"), +1200 gold, 66/66 foes defeated, and the Act II closing narration (screenshot `m23-victory.png` + debug text `m23-debug.png`).
- Save/load at key points is covered by the existing suites (`tests/save*.test.ts`, `tests/act1-progress.test.ts`, `e2e/savebackup.spec.ts`), all green in the full run.

### Verification (piece 2)

- `SITE_BASE='/'; npm run build` — ok.
- Playwright smoke — m18 side B choice verified live, m23 real win → Act II ending; 0 errors.
- `npm run typecheck` 0; `npx vitest run` 262 files, 2140 passed / 1 skipped; `biome lint` 0 errors.
