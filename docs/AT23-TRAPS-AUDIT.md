# AT23 — Traps Detection, Damage & Triggers Audit

**Worktree:** `d:\ROM 2 clone\_wt-vel2`  
**Scope:** Read-only audit of `src/` and `tests/` for `trap`, `hazard`, `spike`, and `mine`.

## 1. What Exists

### A. Scripted Spell Traps (`src/sim/script.ts`)
- **State (`ScriptState.traps`, line 111):** Array of `{ sid, pow, tx, ty, sx, sy, ux, uy }` included in `ScriptRuntime` deterministic state hashing (`mix(st.traps.length)`, line 600).
- **Creation (`setTrap` action, line 352):** Declarative trigger action `"Set a spell trap"` accepting spell ID, power %, trigger `(tx, ty)`, source `(sx, sy)`, and target `(ux, uy)`.
- **Trigger & Firing Loop (lines 533–540):** On each tick, iterates `st.traps` in reverse; if any live unit is within Euclidean distance `< 1.2` tiles of `(tx + 0.5, ty + 0.5)`, the trap is removed (`splice(i, 1)`) and `zap(c, t.sx, t.sy, nearUnit(c, t.ux, t.uy), t.sid, t.pow)` fires the spell.

### B. Boss Telegraphed AoE Hazards (`src/sim/ai/boss-phases.ts`)
- **`BossPhaseController` (`TelegraphedHazard`, lines 107–234):** Deterministic state machine spawning AoE hazards (`telegraph_spawn`) on cooldown scaled by boss phase (`1`/`1.5`/`2`), with `windupTicks` (`35` in phases 1–2, `25` in phase 3), `radius` (`2 * FP` or `3 * FP`), and `damage` (`baseDamage * dmgMul`).
- When `windupTicks` reaches `0`, marks `detonated = true` and emits `hazard_detonate`.
- Included in deterministic hashing (`hashInto`, lines 251–255) and snapshot/restore (lines 281–290).

### C. Related Non-Trap Matches
- **Telemetry (`src/main.ts:1487`, `tests/playtest-telemetry.test.ts:365–368`):** Generic `"hazard"` damage source string for playtest telemetry aggregation.
- **Boss Balance Probe (`tests/boss-balance-probe.test.ts`):** Uses `dirs.bosses[ctrlIdx].hazards` for scripted kiting/escape checks.
- **Auras (`src/auras.ts`, `src/sim/auras.ts`):** Visual `"spikes"` references only (Might, Thorns, Conviction rings).
- **Lore/UI/Data:** Prose references only (e.g., `src/missionui.ts` dossier field hazard warnings, `src/data/achievements.json` `ach-sluice-trap`, `src/data/act2/quests.json` milestone trap quest).

## 2. What Is Missing

- **No dedicated trap detection / disarm mechanic:** `script.ts` spell traps have no visibility/reveal flag, no perception/spot check, no team filtering (any live unit—including enemies or allies—triggers them), and no disarm/bypass action.
- **No physical map traps:** No spike traps, pressure plates, floor mines, or persistent/re-armable environmental hazard tiles in `src/sim/`.
- **No unit tests for `script.ts` `setTrap`:** `setTrap` trigger proximity, removal, `zap` dispatch, and snapshot/restore hash coverage are not directly asserted in a dedicated trap test.

## 3. Test Verification

Ran matching Vitest suites:
```
npx vitest run tests/gameplay-ai.test.ts tests/playtest-telemetry.test.ts --reporter=verbose
```
- **Result:** `2 passed (2)`, `23 passed (23)` in `1.37s`.
  - Covers `BossPhaseController` phase transitions, `telegraph_spawn`/`hazard_detonate` determinism, and snapshot/restore hash parity.
  - Covers telemetry `"hazard"` damage aggregation.
