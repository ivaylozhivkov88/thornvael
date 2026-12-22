# AT10 — Economy, Prices, Gold, Repairs & Rewards Audit

**Date:** 2026-12-22  
**Agent:** Antigravity  
**Scope:** Read-only audit/verification of economy, shop, gold, price, repair, respec, and reward Vitest tests in `d:\ROM 2 clone\_wt-vel2`.

## Summary

- **Test Files:** 10 passed / 10 run (`0 failed`, `0 skipped`)
- **Tests:** 83 passed / 83 total (`0 failed`, `0 skipped`)
- **Duration:** `4.92s` (import 45%, transform 36%, tests 11%, setup 8%)
- **Runner:** Vitest `v5.0.5`
- **Excluded false-positive match:** `tests/spr2-secondary-motion.test.ts` (matched `ec` in `secondary`, unrelated to economy)
- **Infinite-gold / missing-reward failures:** None flagged by the 10 economy test suites.

## Test Results

| Test File | Passed | Failed | Skipped | Duration |
|---|---:|---:|---:|---:|
| `tests/act1-economy.test.ts` | 6 | 0 | 0 | 25ms |
| `tests/arpg-drag-tooltip-shop.test.ts` | 12 | 0 | 0 | 31ms |
| `tests/playtest-shopper.test.ts` | 11 | 0 | 0 | 18ms |
| `tests/prop5-shop-trainer.test.ts` | 5 | 0 | 0 | 18ms |
| `tests/q150-item-icons-shop-doll.test.ts` | 15 | 0 | 0 | 1415ms |
| `tests/q55-economy-100h.test.ts` | 3 | 0 | 0 | 75ms |
| `tests/shop-enchant.test.ts` | 5 | 0 | 0 | 195ms |
| `tests/shop-equip-paperdoll.test.ts` | 11 | 0 | 0 | 96ms |
| `tests/t036-respec-town.test.ts` | 2 | 0 | 0 | 94ms |
| `tests/town-economy.test.ts` | 13 | 0 | 0 | 1605ms |
| **Total** | **83** | **0** | **0** | **4.92s** |

## Notable Findings from Test Output

- **100-hour economy projection (`tests/q55-economy-100h.test.ts`):**
  - Farm income over 100h is linear and bounded by measured rates: `quarry=404640`, `fen=285120`.
  - Gamble sink stays negative as power grows: `gamble EV=218.0`; 10%-spend 100h illustration: `161 rolls`, net resale loss `5148`.
- **Unique artifact protection (`tests/town-economy.test.ts`):** Verified that unique artifacts are strictly non-purchasable and never appear on shop shelves.
- **Class-restricted shop gear (`tests/q150-item-icons-shop-doll.test.ts`):** Verified that shop shelves only offer gear the hero class can wear, for every class and tier band.
- **No game code touched:** Hero model, UI styles, paperdoll, map data, `src/`, `public/`, and DeepSeek's `Q10`/`RDY8`/`TP1` were not modified.
