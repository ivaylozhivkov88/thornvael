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
