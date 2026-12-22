# AT20 — Keyboard / Mouse / Touch Controls Audit

**Worktree:** `d:\ROM 2 clone\_wt-vel2`  
**Command:** `npx vitest run tests/camera-controls.test.ts tests/input.test.ts tests/pausemenu.test.ts`  
**Runner:** Vitest `v5.0.5`  
**Status:** PASS

## Test Search Scope

Searched `tests/` recursively for filenames matching `*input*`, `*key*`, `*wasd*`, `*mouse*`, `*control*`, `*hotkey*`, `*pause*`.

Matched files (3):
- `tests/camera-controls.test.ts`
- `tests/input.test.ts`
- `tests/pausemenu.test.ts`

No dedicated `*wasd*`, `*mouse*`, or `*hotkey*` test files were present.

## Results Summary

| Test File | Tests | Passed | Failed | Duration |
|-----------|------:|-------:|-------:|---------:|
| `tests/input.test.ts` | 9 | 9 | 0 | 11ms |
| `tests/camera-controls.test.ts` | 6 | 6 | 0 | 9ms |
| `tests/pausemenu.test.ts` | 8 | 8 | 0 | 21ms |
| **Total** | **23** | **23** | **0** | **2.04s** |

- **Test Files:** 3 passed (3)
- **Tests:** 23 passed (23)
- **Start at:** 19:38:04
- **Duration:** 2.04s (import 42%, transform 34%, setup 21%, tests 1%, worker 1%)

## Findings

- All 23 existing keyboard/mouse/touch/camera/pause control tests pass cleanly with zero failures or regressions.
- Note: No standalone test files exist for `*wasd*`, `*mouse*`, or `*hotkey*` patterns; coverage is consolidated under `input.test.ts`, `camera-controls.test.ts`, and `pausemenu.test.ts`.
