# AT28 — Achievements Data, Triggers & Tests Audit

## 1. Data File Counts & Duplicate IDs (`public/data/content/`)

| File | Shape | Entries | Intra-file Duplicate IDs |
|------|-------|--------:|-------------------------:|
| `achievements.json` | array | 50 | 0 |
| `achievements-2.json` | array | 60 | 0 |
| `achievements-3.json` | array | 60 | 0 |
| `achievements-4.json` | array | 120 | 0 |
| `kill-achievements.json` | array | 57 | 0 |
| `achievement-triggers.json` | object (`triggers`, `_self_check`) | 293 | 0 |
| `achievement-triggers-2.json` | array | 66 | 0 |

### Cross-File Duplicate Check (`achievements*.json`)
- **Total rows across `achievements*.json`:** 290 (50 + 60 + 60 + 120)
- **Unique IDs:** 170
- **Duplicate IDs:** 120
- **Cause:** Every entry in `achievements-4.json` (120 entries) duplicates an ID already present in `achievements.json`, `achievements-2.json`, or `achievements-3.json` (e.g., `ach2-cairn-lighter`, `ach3-act4-cleared`, `full-relic-loadout`, `undervault-secret`).

## 2. Vitest Test Results

Command: `npx vitest run tests/achievement-triggers.test.ts tests/achievements.test.ts`

- **Result:** PASS (exit code 0)
- **Test Files:** 2 passed (2)
  - `tests/achievement-triggers.test.ts` — 3 tests passed (11ms)
  - `tests/achievements.test.ts` — 3 tests passed (14ms)
- **Total Tests:** 6 passed (6)
- **Duration:** 887ms

## 3. Notes
- No files in `src/`, `public/`, `docs/AGENT-QUEUE.md`, or `docs/ANTIGRAVITY-STATUS.md` were modified.
- No git commit was made.
