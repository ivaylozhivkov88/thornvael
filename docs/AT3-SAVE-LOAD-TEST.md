# AT3 — Save/Load & Migration Test Report

- **Date:** 2026-12-22 (Sofia)
- **Agent:** Antigravity
- **Scope:** Read-only audit & test execution of save/load, serialization, backup, and migration tests in `d:\ROM 2 clone\_wt-vel2`. No game code (`src/`, `public/`), hero model, UI styles, paperdoll, map data, or DeepSeek's `Q10`/`RDY8`/`TP1` were modified.

## 1. Vitest Run

**Command:**
```powershell
npx vitest run tests/h3-save-reputation.test.ts tests/item-serial.test.ts tests/monster-ai-save.test.ts tests/q10-cycle-save.test.ts tests/q10-save-messages.test.ts tests/q10-zone-reload.test.ts tests/save-exit-confirm.test.ts tests/save.test.ts tests/savebackup.test.ts
```

**Result:**
- **Test Files:** `9 passed (9)`
- **Tests:** `93 passed (93)`
- **Failed:** `0`
- **Skipped:** `0`
- **Duration:** `4.64s` (transform 66%, tests 12%, setup 11%, import 10%, worker 1%)

**Per-file breakdown:**
| File | Tests | Duration | Status |
|---|---:|---:|---|
| `tests/save-exit-confirm.test.ts` | 5 | 9ms | PASSED |
| `tests/q10-save-messages.test.ts` | 3 | 9ms | PASSED |
| `tests/q10-cycle-save.test.ts` | 1 | 6ms | PASSED |
| `tests/h3-save-reputation.test.ts` | 2 | 10ms | PASSED |
| `tests/q10-zone-reload.test.ts` | 48 | 947ms | PASSED |
| `tests/item-serial.test.ts` | 2 | 73ms | PASSED |
| `tests/savebackup.test.ts` | 22 | 447ms | PASSED |
| `tests/monster-ai-save.test.ts` | 3 | 479ms | PASSED |
| `tests/save.test.ts` | 7 | 741ms | PASSED |

Notable slow tests:
- `blood-at-the-ford.map.json reconstructs the same initial world on reload` (338ms)
- `a save file carries the timers back into the resumed game` (474ms)
- `a ford save written to a file resumes exactly (same hash for 400 more ticks)` (643ms)

*(Excluded as non-save/load: `tests/chunk-loading.test.ts`, `tests/loadingscreen.test.ts`.)*

## 2. Save Versions & Migration Coverage (`src/` read-only)

### Main Save Envelope (`src/save.ts`)
- **`SAVE_VERSION = 8`** (`src/save.ts:23`).
- `migrateSave(raw)` (`src/save.ts:248-318`) validates `format === SAVE_FORMAT`, integer `saveVersion` in `[1, 8]`, required `state.doc` and `state.snap`, and optional `checksum` (re-stamped at end of migration so re-verification passes).
- Rejected cases:
  - Non-object / wrong format → throws `'This file is not a save.'`
  - Missing / `< 1` / non-integer version → throws `'This save has no version.'`
  - `saveVersion > 8` → throws `'This save is from a newer version of the game ... Update the game first.'`
  - Checksum mismatch → throws `'This save is damaged (checksum mismatch).'`
  - Duplicate item instances in `snap.instances` or `carry.items` → throws `'This save has duplicated items.'`
- Step-by-step migration chain:
  - **v1 → v2:** populates missing `snap.team` from `doc.units`.
  - **v2 → v3:** version bump (optional `carry` field).
  - **v3 → v4:** deletes `state.campaign` (old formats never captured a campaign).
  - **v4 → v5:** version bump (procedural affix instances).
  - **v5 → v6:** version bump (optional `steppedQuests` runtime state).
  - **v6 → v7:** defaults `state.reputation ??= 0`.
  - **v7 → v8:** removes gloves items and remaps shifted static item ids across `snap.instances`, `carry.items`, `carry.hero`, `campaign.carry.items`, `campaign.carry.hero`, and `snap.hero` via `migrateInstancesV8` / `migrateHeroV8`.
- **Damaged campaign recovery:** if `state.campaign` fails `campaignSnapshot()`, node-membership check, or duplicate-instance check, it is stripped and `state.campaignDamaged = true` is set instead of failing the whole load.

### Related Migrations Found
- `src/savedb.ts`: calls `migrateSave` on load, backup fallback (`prev`), listing, and export validation.
- `src/campaign-flags.ts`: `migrateFlags(p)` (used by `src/flow.ts:53`).
- `src/sidequests.ts`: `migrateQuestSave(raw)` (migrates v1/v2 quest save payloads to `SteppedQuestSave`).
- `src/mapdoc.ts`: `migrate(raw)` (migrates older map docs to v2).

### Gaps / Observations
- No failing or skipped tests across all 9 save/load/migration/serialization suites.
- `src/save.ts` covers every version from `v1` through `v8` sequentially with checksum verification before mutation and re-stamping after migration.
- No standalone unit test file specifically targeting `migrateQuestSave` (v1/v2) was found among the filename-matched save/load test files; worth noting for future coverage if quest save format evolves.
