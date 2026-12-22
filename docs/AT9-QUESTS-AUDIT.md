# AT9 — Quests Audit & Tests

**Date:** 2026-12-22
**Scope:** Read-only audit of quest Vitest suite (`tests/*quest*.test.ts`) and quest data files in `public/data/`. No game code, hero model, UI styles, paperdoll, map data, `src/`, or `public/` files were modified.

## 1. Vitest Results (`tests/*quest*.test.ts`)

Command: `npx vitest run <28 files matching *quest*>`

- **Test Files:** `28 passed (28)`
- **Tests:** `209 passed (209)`
- **Failed:** `0`
- **Skipped:** `0`
- **Duration:** `3.10s` (setup 35%, transform 33%, import 17%, tests 13%, worker 2%)
- **Vitest version:** `v5.0.5`

| Test File | Passed | Duration |
|---|---:|---:|
| `tests/act1-quests.test.ts` | 5 | 20ms |
| `tests/quest-content-gate.test.ts` | 16 | 28ms |
| `tests/sidequests-runtime.test.ts` | 5 | 32ms |
| `tests/act2-quests-gloves.test.ts` | 12 | 22ms |
| `tests/act2-quest-offers.test.ts` | 8 | 19ms |
| `tests/quest-chains.test.ts` | 8 | 26ms |
| `tests/sidequests-adapter.test.ts` | 13 | 28ms |
| `tests/act2-quests.test.ts` | 41 | 67ms |
| `tests/wire2-legacy-sidequests.test.ts` | 8 | 353ms |
| `tests/act1-quest-offers.test.ts` | 5 | 22ms |
| `tests/act4-side-quests.test.ts` | 13 | 65ms |
| `tests/quest-progress-baseline.test.ts` | 4 | 16ms |
| `tests/quest-item-reward.test.ts` | 6 | 59ms |
| `tests/q11-sidequest-sweep.test.ts` | 3 | 20ms |
| `tests/quest-talk.test.ts` | 6 | 78ms |
| `tests/thornwick-quests.test.ts` | 5 | 18ms |
| `tests/act2-quests-ledger.test.ts` | 4 | 34ms |
| `tests/q11-quest-specs.test.ts` | 2 | 15ms |
| `tests/city-quest-barks.test.ts` | 5 | 16ms |
| `tests/act3-quests-ledger.test.ts` | 3 | 27ms |
| `tests/act4-quests-ledger.test.ts` | 3 | 40ms |
| `tests/long-queue-quest-fuzz.test.ts` | 6 | 1255ms |
| `tests/q11-sidequest-refs.test.ts` | 3 | 9ms |
| `tests/act1-quests-integration.test.ts` | 3 | 59ms |
| `tests/quest-validate.test.ts` | 4 | 13ms |
| `tests/questlog.test.ts` | 13 | 153ms |
| `tests/q10-quest-identity.test.ts` | 1 | 6ms |
| `tests/prop2-quest-tracker.test.ts` | 4 | 148ms |

## 2. Read-Only Data Audit (`public/data/`)

### `public/data/campaign.json`
- Top-level keys: `version`, `chapter`, `acts`, `start`, `nodes`
- **Acts:** `4`
- **Nodes:** `50` (`act 1: 12`, `act 2: 13`, `act 3: 13`, `act 4: 12`)
- **Missing `id`:** `0`
- **Missing `title`/`name`:** `0`
- **Nodes with `rewards`/`reward`/`gold`/`xp` keys:** `0`

### Side Quests (`public/data/content/side-quests*.json`)
- **Total side quests:** `103`
- **Unique IDs:** `103`
- **Cross-file duplicate IDs:** `0`
- **Missing titles:** `0`
- **Missing rewards:** `0`

| File | Total | Duplicate IDs | Missing Title | Missing Reward | No `steps` (or empty) | No `objectives` (or empty) |
|---|---:|---:|---:|---:|---:|---:|
| `side-quests.json` | 18 | 0 | 0 | 0 | 12 | 12 |
| `side-quests-2.json` | 20 | 0 | 0 | 0 | 13 | 13 |
| `side-quests-3.json` | 43 | 0 | 0 | 0 | 20 | 0 |
| `side-quests-4.json` | 22 | 0 | 0 | 0 | 11 | 0 |

### `public/data/content/quest-specs.json`
- **Entries (`quest_specs`):** `99`
- **Duplicate IDs:** `0`
- **Missing `objectives`:** `0`
- **Schema keys:** `id`, `mission`, `objectives`, `reward_bonus` (titles live in `side-quests*.json`, not in `quest-specs.json`)
- **Side quests missing from `quest-specs.json`:** `4`
  - `side-quests-3.json`: `sq62-kiln-row-reliquary`
  - `side-quests-3.json`: `sq63-peat-cut-hounds`
  - `side-quests-3.json`: `sq64-pilgrim-past-the-ford`
  - `side-quests-3.json`: `sq65-tithe-vault-seals`
- **`quest-specs.json` entries missing from `side-quests*.json`:** `0`

## 3. Summary Findings
- All **28/28** quest test files (**209/209** tests) pass in `3.10s`.
- All **103** side quests have unique IDs, titles, and reward definitions.
- **56/103** side quests lack a non-empty `steps` array (`12` in `side-quests.json`, `13` in `side-quests-2.json`, `20` in `side-quests-3.json`, `11` in `side-quests-4.json`); **25/103** also lack `objectives` (`12` in `side-quests.json`, `13` in `side-quests-2.json`), relying on legacy `briefing`/`objective` fields.
- **4** Act 3 side quests (`sq62`–`sq65`) are present in `side-quests-3.json` without matching entries in `quest-specs.json`.
