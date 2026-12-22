# AT21 — Boss Phases, Transitions & Telegraphs Audit

**Date:** 2026-12-22
**Worktree:** `d:\ROM 2 clone\_wt-vel2`
**Scope:** READ-ONLY audit of `tests/*boss*.test.ts` and `public/data/content/bosses.json`.

## 1. Vitest Results (`tests/*boss*.test.ts`)

**Command:** `npx vitest run tests/act2-boss-names.test.ts tests/act2-boss-units.test.ts tests/act2-bosses.test.ts tests/act3-vane-boss.test.ts tests/act3-vesperion-boss.test.ts tests/boss-balance-probe.test.ts tests/boss-content.test.ts tests/boss-encounters.test.ts tests/boss-telegraphs.test.ts tests/p2-boss-encounters.test.ts tests/paket6-bosses.test.ts tests/q10-boss-snapshot.test.ts`

- **Test Files:** 12 passed (12)
- **Tests:** 98 passed (98)
- **Duration:** 91.64s (tests 72%, import 13%, transform 9%, setup 6%)

| Test File | Tests | Duration |
|-----------|------:|---------:|
| `tests/act2-boss-names.test.ts` | 7 | 171ms |
| `tests/act2-boss-units.test.ts` | 13 | 90ms |
| `tests/act2-bosses.test.ts` | 18 | 98ms |
| `tests/act3-vane-boss.test.ts` | 3 | 27ms |
| `tests/act3-vesperion-boss.test.ts` | 2 | 20ms |
| `tests/boss-balance-probe.test.ts` | 1 | 86255ms |
| `tests/boss-content.test.ts` | 15 | 123ms |
| `tests/boss-encounters.test.ts` | 5 | 131ms |
| `tests/boss-telegraphs.test.ts` | 4 | 100ms |
| `tests/p2-boss-encounters.test.ts` | 17 | 84ms |
| `tests/paket6-bosses.test.ts` | 9 | 957ms |
| `tests/q10-boss-snapshot.test.ts` | 4 | 36ms |

Note: `tests/boss-balance-probe.test.ts` accounts for 86.25s (~94%) of total runtime. All 12 suites pass with exit code 0.

## 2. `public/data/content/bosses.json` Phase & Metadata Summary

- **Total bosses:** 16
- **Have `phases` (non-empty array):** 16 / 16
- **Have `pre_fight`:** 16 / 16
- **Have `death_scene`:** 16 / 16
- **Have `hero_reaction`:** 16 / 16
- **Have `loot_flavor`:** 16 / 16
- **Have `special_callouts`:** 10 / 16 (6 missing)
- **Have `family`:** 3 / 16 (13 missing)
- **Have `tier`:** 3 / 16 (13 missing)
- **Have `mods`:** 3 / 16 (13 missing)

| Boss ID | Phases (`hp_pct`) | `special_callouts` | Missing Fields |
|---------|-------------------|-------------------:|----------------|
| `velen` | 1 (`50`) | 0 | `special_callouts`, `family`, `tier`, `mods` |
| `grok-tar` | 1 (`50`) | 0 | `special_callouts`, `family`, `tier`, `mods` |
| `mordred-the-ashen` | 1 (`50`) | 0 | `special_callouts`, `family`, `tier`, `mods` |
| `krag-ironhide` | 1 (`50`) | 0 | `special_callouts`, `family`, `tier`, `mods` |
| `morvessa` | 4 (`100,66,33,10`) | 3 | `family`, `tier`, `mods` |
| `lady-selene` | 2 (`66,33`) | 0 | `special_callouts` |
| `matriarch-voss` | 2 (`60,25`) | 0 | `special_callouts` |
| `gorrathul` | 4 (`100,66,33,10`) | 3 | none |
| `vesperion` | 4 (`100,66,33,10`) | 3 | `family`, `tier`, `mods` |
| `ashkarath` | 4 (`100,66,33,10`) | 3 | `family`, `tier`, `mods` |
| `elder-juggernaut` | 2 (`100,50`) | 1 | `family`, `tier`, `mods` |
| `lord-captain-korvus` | 4 (`100,66,33,10`) | 2 | `family`, `tier`, `mods` |
| `arch-mage-malrik` | 2 (`100,40`) | 1 | `family`, `tier`, `mods` |
| `arch-warden-korrath` | 4 (`100,66,33,10`) | 2 | `family`, `tier`, `mods` |
| `ember-overlord-vorak` | 4 (`100,66,33,10`) | 2 | `family`, `tier`, `mods` |
| `baron-vane` | 4 (`100,66,33,10`) | 3 | `family`, `tier`, `mods` |

## 3. Observations

- Only `gorrathul` has complete metadata (`phases`, `special_callouts`, `family`, `tier`, `mods`).
- 6 bosses lack `special_callouts` (`velen`, `grok-tar`, `mordred-the-ashen`, `krag-ironhide`, `lady-selene`, `matriarch-voss`).
- 13 bosses lack `family`, `tier`, and `mods` (present only on `lady-selene`, `matriarch-voss`, and `gorrathul`).
- All 4-phase bosses use consistent `100, 66, 33, 10` HP thresholds.
