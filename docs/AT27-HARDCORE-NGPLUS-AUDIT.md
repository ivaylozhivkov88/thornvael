# AT27 — Hardcore / NG+ Modes Audit & Test Report

**Workspace:** `d:\ROM 2 clone\_wt-vel2`  
**Scope:** Read-only audit of `src/` and `tests/` for `hardcore`, `ngplus`, `ng+`, `solo`, `speedrun`, and `permadeath`.

## 1. Search Findings (`src/` & `tests/`)

### New Game+ (`ngPlusTier`, `ng+`, `ngPlus`)
Fully implemented and wired through campaign state, save validation, sim scaling, combat rewards, respawn/elite modifiers, mission runtime, and shell UI:
- **`src/campaign.ts:46`**: `ngPlusTier?: number` on campaign progress (`0` = standard, `1` = Nightmare, `2` = Hell).
- **`src/characters.ts:31,149-150,169`**: tracks unlocked `ngPlusTier` per character (`0` = Normal, `1` = Nightmare, `2` = Hell).
- **`src/flow.ts:166,169`**: increments `ngPlusTier` on ascension (`nextNgTier = (rec.progress.ngPlusTier ?? 0) + 1`).
- **`src/save.ts:108`**: validates `p.ngPlusTier === undefined || (uint(p.ngPlusTier) && p.ngPlusTier <= 2)`.
- **`src/sim/sim.ts:131,156-157,204,400-403,1430,1472,1490`**:
  - Scales enemy HP (`1 + 0.35 * ngPlusTier`).
  - Included in deterministic state hash (`mix(0x4e470000 + this.ngPlusTier)`) and snapshot/restore.
- **`src/sim/combat.ts:825,1056`**: scales enemy damage (`1 + 0.25 * ngPlusTier`) and XP (`1 + 0.35 * ngPlusTier`).
- **`src/sim/hero.ts:1837`**: adds Magic Find bonus (`+25 * ngPlusTier`).
- **`src/sim/respawn.ts:79,138`**: adds up to 3 extra champion modifiers based on `ngPlusTier`.
- **`src/mission-runtime.ts:163,195,209,214,223,242,246-247,268`**: applies `ngPlusTier` to tier display name (e.g., `Doomed (NG+2)`), extra modifier budget, and mission directors.
- **`src/main.ts:614`**: passes `crec?.progress.ngPlusTier ?? 0` into mission creation.
- **`src/shell.ts:769-780`**: computes `Ascend to ... (NG+N)` button label and callback on campaign-ending win.
- **`src/shell/hero-select-view.ts:81,98`**: displays `NG+ Nightmare` / `NG++ Hell` badges and unlock text.

### Hardcore & Permadeath (`hardcore`, `permadeath`)
Unit-level helper implemented, **not yet wired** into live campaign/save/UI flow:
- **`src/sim/ai/skirmish-modes.ts:20-38`**:
  - `HardcoreHeroRecord` (`{ hardcore, fallen, deaths }`).
  - `createHardcoreRecord(hardcore)` and `recordHeroDeath(rec)` (sets `fallen = true` and returns `true` for permanent lockout when `rec.hardcore` is true).
- **`src/tips.ts:89`**: loading tip `tip.48` mentions Hardcore mode permanent death.
- **No matches** for `permadeath` in `src/` or `tests/`.
- **Gap:** `HardcoreHeroRecord` is not imported or enforced by `src/campaign.ts`, `src/characters.ts`, `src/save.ts`, `src/main.ts`, or `src/shell/`.

### Speedrun (`speedrun`)
- **`src/data/achievements.json:639`**: achievement `ach-speedrun-m01` exists and is tested in `tests/achievements.test.ts:46`.
- No dedicated speedrun timer/mode exists in `src/`.

### Solo (`solo`)
- No dedicated solo-challenge mode exists. References are descriptive only:
  - `src/main.ts:531` (Act I must not open a solo map URL).
  - `src/main.ts:2565` (toast: `Squad in formation (solo hero).`).
  - `src/sim/bot.ts:806` (Solo Skirmish AI Director comment).

## 2. Test Results

Command:
```powershell
npx vitest run tests/gameplay-modes.test.ts tests/phase4-5-regressions.test.ts tests/q10-campaign-transitions.test.ts tests/q10-cycle-save.test.ts tests/q18-playthrough.test.ts tests/q25-champion-mods.test.ts tests/achievements.test.ts
```

Result: **7/7 test files passed — 39/39 tests passed** (`25.67s`).

| Test File | Result | Notes |
|-----------|--------|-------|
| `tests/achievements.test.ts` | 3/3 passed (32ms) | Includes `ach-speedrun-m01` unlock |
| `tests/gameplay-modes.test.ts` | 8/8 passed (40ms) | Covers `DIFFICULTY_TIERS` & `createHardcoreRecord` / `recordHeroDeath` |
| `tests/q10-cycle-save.test.ts` | 1/1 passed (15ms) | Verifies `ngPlusTier` save round-trip |
| `tests/q10-campaign-transitions.test.ts` | 2/2 passed (37ms) | Verifies `hell.progress.ngPlusTier === 2` |
| `tests/q25-champion-mods.test.ts` | 8/8 passed (665ms) | Verifies NG+ triple-modifier stacks remain answerable |
| `tests/phase4-5-regressions.test.ts` | 14/14 passed (1285ms) | Covers endless NG+ ascension, HP/MF scaling, tier names, determinism |
| `tests/q18-playthrough.test.ts` | 3/3 passed (21784ms) | Full class×difficulty matrix (12/12 cleared) + NG+1 `ford` test |

## 3. Summary & Gap Note

- **NG+** is production-ready and covered by unit, save, transition, modifier, and playthrough tests.
- **Note:** `src/save.ts:108` caps validated `ngPlusTier <= 2`, whereas `src/flow.ts:166` and `tests/phase4-5-regressions.test.ts:347` allow endless ascension beyond 2 if a player keeps ascending. Worth aligning when touching saves.
- **Hardcore** has tested helper primitives in `src/sim/ai/skirmish-modes.ts`, but is not yet wired into character creation, save schema, death handling, or UI lockout.
- **Speedrun** has an achievement (`ach-speedrun-m01`) only; no separate mode.
- **Solo** has no separate challenge mode.
