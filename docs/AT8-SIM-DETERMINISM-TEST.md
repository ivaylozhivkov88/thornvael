# AT8 — Sim Determinism & Regression Tests

**Date:** 2026-12-22 (Europe/Sofia)  
**Agent:** Antigravity (`Gemini Helium Low`)  
**Worktree:** `d:\ROM 2 clone\_wt-vel2`  
**Scope:** Read-only run of existing Vitest test files in `tests/` matching `*sim*`, `*determin*`, `*replay*`, `*combat*`, `*path*`, `*hash*`, `*rng*`. No game code, styles, paperdoll, or map data touched.

## Command

```powershell
npx vitest run tests/audio-combat-crossfade.test.ts tests/combat-animation.test.ts tests/combat-flee-leash.test.ts tests/combat-juice.test.ts tests/combat-recursion.test.ts tests/combat.test.ts tests/long-queue-combat-edges.test.ts tests/loot-sim.test.ts tests/rdy7-vane-path.test.ts tests/sim-phase-a.test.ts tests/sim.test.ts
```

## Summary

- **Test Files:** 11 passed (11 total)
- **Tests:** 73 passed (73 total), 0 failed, 0 skipped
- **Duration:** `3.75s` (`transform 34%, tests 29%, setup 20%, import 16%, worker 1%`)
- **Exit Code:** `0`

## Per-File Results

| Test File | Tests | Duration | Status |
|---|---:|---:|---|
| `tests/audio-combat-crossfade.test.ts` | 8 | 290ms | PASS |
| `tests/combat-animation.test.ts` | 11 | 1216ms | PASS |
| `tests/combat-flee-leash.test.ts` | 5 | 84ms | PASS |
| `tests/combat-juice.test.ts` | 8 | 17ms | PASS |
| `tests/combat-recursion.test.ts` | 5 | 70ms | PASS |
| `tests/combat.test.ts` | 16 | 781ms | PASS |
| `tests/long-queue-combat-edges.test.ts` | 4 | 619ms | PASS |
| `tests/loot-sim.test.ts` | 1 | 380ms | PASS |
| `tests/rdy7-vane-path.test.ts` | 4 | 35ms | PASS |
| `tests/sim-phase-a.test.ts` | 4 | 652ms | PASS |
| `tests/sim.test.ts` | 7 | 704ms | PASS |

## Key Determinism & Performance Checks Observed

- `tests/sim.test.ts`: `same seed and commands give the same hash` passed (367ms).
- `tests/combat-animation.test.ts`: `leaves hashes, snapshots, log and Fx untouched, including restore continuation` passed (1084ms).
- `tests/sim-phase-a.test.ts`: `300 active units in combat run cleanly under 0.5ms average per step after warmup` passed (596ms).
- `tests/long-queue-combat-edges.test.ts`: `hpMul far above one clamps hpMax to 32000 and keeps hp inside it` passed (320ms).
- `tests/loot-sim.test.ts`: Monte Carlo 10,000-kill drop simulation completed cleanly (378ms).

## Findings

No failures, no skipped tests, and no determinism regressions detected across the 11 matching test suites.
