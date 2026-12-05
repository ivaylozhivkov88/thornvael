# A-10 / A-11 — Act I warcamp trap and XP/economy tempo

Branch `queue/a10-a11` (worktree `C:/Users/SD/AppData/Local/Temp/opencode/tv-bal`).
Commit `8cec5d3` — *balance(act1): split the warcamp stag wall and speed the early XP curve*.

Scope kept data-first: one map document, one XP table, one hero getter, one test file.
Gold prices, drop rates, mercenary cap and the boss encounter are untouched.

| File | Change |
|---|---|
| `src/worlds/act1-world.map.json` | 4 gloom-stag pickets re-spaced, 4 entrance pickets moved, 26 oversized-pack bodies removed in 3 zones, zone `units` metadata refreshed |
| `src/data/xp-curve.json` | **new** — level 1–10 XP costs as data |
| `src/sim/hero.ts` | `xpNeededForLevel` reads the table (formula still used from level 11); new heroes start with `xpNext` from the same table |
| `tests/campaign-balance.test.ts` | A-10 and A-11 regression tests (curve, garrisons, picket spacing, retreat lane, L4 pull-and-retreat sim) |

---

## A-10 — `m01-warcamp` is no longer an unavoidable trap

### What was wrong

The 17 gloom-stags lived in one 4×4 strip on the m02 road, as four packs whose
centres were 5–15 tiles apart. Campaign packs wake as a unit when the hero is
within `heroSight = 7` tiles of the pack post (`src/sim/bot.ts`), so stepping
into the lane woke every pack at once. A synthetic level-4 hero with the
starting kit, entering at (440,456) and immediately retreating, dropped from
120 HP to 1 HP and died at **~15.5 s** on the pre-change map.

### What changed (all 35 units, group 1007 and the single `enter-m01-warcamp`
trigger are preserved)

| Pack | Bodies | Position | Role |
|---|---|---|---|
| `20005` | 4 gloom-stags | (520–521, 470–471), centre 520.5,470.5 | first picket, 42 tiles from the door |
| `20107` | 4 gloom-stags | (486–487, 500–501), centre 486.5,500.5 | south picket |
| `20108` | 4 gloom-stags | (430–431, 500–501), centre 430.5,500.5 | south-west picket |
| `20109` | 5 gloom-stags | (396–398, 475–477), centre 396.8,476.2 | guards the hut/barrel cluster at (383–393, 455–492) — the camp-loot reward |

Pack-centre distances: 45.3, 94.9, 123.8, 56.0, 92.9 and **41.5 tiles minimum**
(versus a 7-tile sight radius, 12-tile pursuit). Nearest pack centre to the
straight bluff→m02 line is 17.6 tiles; no stag stands within 7 tiles of the lane.

The four mixed pickets that stood in a column on the bluff doorway
(`553,440 / 553,455 / 553,475 / 553,490`) moved to the south-east edge
(`540,500 / 545,500 / 540,505 / 545,505`), so the entrance is a clear approach
instead of an instant 4-pull. The other 16 loose group-1007 units (the
`grok-tar` boss pair, quill-fiends, boars) are untouched and fight individually.

### After (same probe, walk in → 3 s contact → retreat)

Level-4 hero, 120 HP, starting kit: contact at 10.7 s, **92/120 HP twenty
seconds after the retreat began**, largest single-tick loss well under half the
pool, at most one picket engaged. The committed test asserts all of it:
survival at +20 s, damage actually taken, `maxEngaged <= 6`, and
`maxTickDrop < hpMax` (the "no one-shot" check).

```
A-10 schematic (1 char = 8 tiles, x 356–575, y 400–515)
.2..........................
............................
............................
............................
............................
............................
............................
.................X..........
.................X........1.
.....D...............A......
.....D......................
............................
............................
.........C......B...........
............................
2 = m02 door (360,424)   1 = bluff door (562,460)
A = pack 20005 (4)  B = pack 20107 (4)  C = pack 20108 (4)  D = pack 20109 (5, camp loot)
X = Grok'tar boss pair (491–493, 458–460, pack 7060)
```

---

## A-11 — XP and economy tempo

### Before / after XP curve (`xpNeededForLevel`)

| Level → next | Before | After | Δ |
|---|---|---|---|
| 1 → 2 | 100 | 80 | −20.0 % |
| 2 → 3 | 348 | 278 | −20.1 % |
| 3 → 4 | 722 | 578 | −19.9 % |
| 4 → 5 | 1212 | 970 | −20.0 % |
| 5 → 6 | 1811 | 1811 | 0 |
| 6 → 7 | 2515 | 2991 | +18.9 % (repayment) |
| 7 → 8 | 3320 | 3320 | 0 |
| 8+ | `100·L^1.8` | `100·L^1.8` | 0 |

Cumulative: **level 4 1170 → 936 (−20.0 %)**, level 5 2382 → 1906 (−20.0 %),
level 6 4193 → 3717 (−11.4 %), and level 7, 8, 9 and everything above are
bit-for-bit unchanged (6708 / 10028 / 14250). The Act I budget in
`tests/act1-xp.test.ts` (questless clear = level 7, full clear = level 8,
safety margin below 9) still passes untouched.

### Garrison / pack trim

Pack wake is by `pack` id; three Act I zones shipped packs of 12–15 bodies, which
meant one pull woke a dozen-plus enemies and a zone clear was 10+ minutes of pure
killing. Every m01 pack is now capped at 8 bodies, keeping the strongest members:

| Zone | Packs before | Foes before | Kill XP before | Foes after | Kill XP after |
|---|---|---:|---:|---:|---:|
| m01-outskirts | 3 | 14 | 210 | 14 | 210 |
| m01-willows | 12 | 25 | 375 | 21 | 315 |
| m01-ford | 6 | 15 | 225 | 15 | 225 |
| m01-granary | 14 | 19 | 285 | 13 | 195 |
| m01-bluff | 15 | 53 | 825 | 37 | 555 |
| m01-warcamp | 4–5 | 35 | 630 | 35 | 630 |
| **m01 total** | | **161** | **2550** | **135** | **2130** |

−26 bodies (−16.1 %), −420 kill XP (−16.5 %). Kill XP per unit is unchanged
(15 × tier × rank), and so are `giveXp` script rewards (1300 XP in m01), gold,
drops and the mercenary cap. The bluff's stacked perch (up to 27 bodies around
790,425–435 before the patch) was split so the cinderling flock camps at
662–664,484–486 and the glasswing flock at 644–646,467–469.

### Balance delta / tempo prediction

Measured baseline (playtest run5 events): 74 kills, 1425 XP, level 4 at 14 min;
the defect sheet logs 16.78 min to level 4. Throughput ≈ 84 XP/min to L4.

- Level 4 now arrives at **936 XP → ~11–13.5 min** (17 min baseline × 0.8; 14 min
  run5 L4 × 0.8), i.e. one level earlier in zone terms (mid-willows instead of
  pre-bluff).
- m01 is 135 foes instead of 161, and its three worst pulls drop from 15 bodies
  to 8. At the run5 effective rate (3.6 kills/min once the 24.5 min shop
  soft-lock, D-05, is excluded) m01 costs ~37 min of fighting + ~4 min transit
  ≈ 41 min; a player at 5 kills/min clears it in ~31 min.
- **Prediction: 6–8 zones per 45 min** (m01's six zones complete in 31–41 min,
  plus 0–2 m02 zones) versus 3 local zone clears in RUN6's 45 min / 5 zones by
  minute 22 in playtest5. The 5-zone target is met with margin once D-05's shop
  soft-lock is fixed; without that fix no XP change can rescue the run.

---

## Tests and verification

New tests in `tests/campaign-balance.test.ts` (existing assertions untouched):

- `A-11 Act I tempo curve` — exact new curve rows, cumulative L4 < 1000, L7/L8/L9
  totals identical to the shipped formula; every m01 pack ≤ 8 bodies, zone
  metadata matches the map, bluff ≤ 40, six-zone total ≤ 135.
- `A-10 ... four pickets, not a wall` — 17 stags in 4 packs of 4–5, centres ≥ 20
  tiles apart, no stag within 7 tiles of the bluff→m02 lane.
- `A-10 ... pull the nearest picket and retreat alive` — real mission sim: L4
  hero at the bluff door, walks onto picket `20005`, trades blows 3 s, retreats;
  survives 20 s after contact, no one-shot tick, ≤ 6 engaged.

| Check | Result |
|---|---|
| `npx tsc --noEmit` | 0 errors |
| `npx tsc --noEmit -p tsconfig.sw.json` | 0 errors |
| Batch `balance\|curve\|sim\|combat\|world\|zone\|map\|campaign` (40 files) | **386 passed** |
| Full `vitest run` (221 files) | 1707 passed, 1 skipped, 220/221 files; the one failure is `tests/generated-item-icons.test.ts` — `sharp` cannot resolve `@img/colour` through the worktree `node_modules` junction (environment, fails on the untouched baseline too) |
| Biome 2.6.8 lint | **0 errors** (352 warnings / 100 infos, all pre-existing) |
| `npm run check:repo` | passed (4917 files) |

`tests/boss-balance-probe.test.ts` rewrites `.planning/BOSS-TUNING-2026-12-04.md`
when it runs; that regenerated report was reverted and is not part of the commit.

## Remaining risk

- The bluff packs are still the hardest pull in m01: an L4 hero who stands in
  the 8-body flocks without kiting lands at 3–6 HP. Capping them at 8 instead of
  15 is a large improvement, but if P1 reports persistent bluff deaths, the next
  lever is spacing the bluff perches further apart, not more body removal.
- The 6→7 step is 19 % dearer to keep the Act I end-level budget exact. Level 6
  occurs in m02/m03 where the hero has more gear; if that step reads as a wall in
  the next playtest, move ~200 XP of the repayment into 7→8 (still inside the
  1858 XP slack before level 9).
