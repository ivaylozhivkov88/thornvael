# Act 1–4 Playthrough Verification Report

- **Workspace:** `d:\ROM 2 clone\_wt-vel2`
- **Command:** `npx vitest run tests/campaign-act1.test.ts tests/campaign-act2.test.ts tests/campaign-act3.test.ts tests/campaign-act4.test.ts tests/hero-progression-skills.test.ts tests/q18-playthrough.test.ts tests/q34-act-playthrough.test.ts`
- **Vitest:** `v5.0.5`
- **Result:** **7 passed (7 test files), 71 passed (71 tests)**
- **Duration:** `17.87s` (tests 74%, transform 14%, import 9%, setup 3%)
- **Failures / Timeouts:** None

## Per-Suite Results

| Suite | Scope | Tests | Status | Duration |
|-------|-------|------:|--------|---------:|
| `tests/campaign-act1.test.ts` | Act I campaign | 10 | PASS | 307ms |
| `tests/campaign-act2.test.ts` | Act II (`act2-world`, m12–m23) | 16 | PASS | 3422ms |
| `tests/campaign-act3.test.ts` | Act III (`act3-world`, m24–m35) | 15 | PASS | 4128ms |
| `tests/campaign-act4.test.ts` | Act IV (`act4-world`, m36–m46) | 14 | PASS | 3139ms |
| `tests/hero-progression-skills.test.ts` | Hero progression & skills | 11 | PASS | 47ms |
| `tests/q18-playthrough.test.ts` | Class × difficulty matrix on `m01` | 3 | PASS | 15729ms |
| `tests/q34-act-playthrough.test.ts` | Per-act bot slice (Acts I–IV) | 2 | PASS | 4369ms |

## Q34 Per-Act Bot Slice Output

| Act | Map (Entry) | Kills | Hero Alive | Level | Gold |
|-----|-------------|------:|------------|------:|-----:|
| Act 1 | `map1-border-fords` (`m01-blood-at-the-ford`) | 46 | true | 8 | 3630 |
| Act 2 | `map2-redmarsh-wastes` (`m12-redmarsh-border`) | 26 | true | 12 | 3950 |
| Act 3 | `map3-iron-coast` (`m23-fork-of-spears`) | 15 | true | 16 | 3453 |
| Act 4 | `map4-obsidian-caldera` (`m34-clashing-banners`) | 21 | true | 21 | 7991 |

## Q18 Playthrough Matrix (`m01`, Fresh Heroes)

| Class | Diff 1 (ticks / kills / lv / gold) | Diff 2 (ticks / kills / lv / gold) | Diff 3 (ticks / kills / lv / gold) |
|------:|------------------------------------|------------------------------------|------------------------------------|
| 0 | 25376 / 102 / 4 / 1071 | 27951 / 102 / 4 / 1086 | 36907 / 102 / 4 / 1648 |
| 1 | 23288 / 102 / 4 / 1008 | 30335 / 102 / 4 / 1104 | 69335 / 102 / 4 / 1415 |
| 2 | 22450 / 102 / 4 / 480 | 28643 / 102 / 4 / 700 | 31726 / 104 / 4 / 979 |
| 3 | 23666 / 102 / 4 / 1120 | 28211 / 102 / 4 / 1065 | 37476 / 102 / 4 / 1128 |
