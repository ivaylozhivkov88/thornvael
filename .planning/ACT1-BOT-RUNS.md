# Playtest report — Act I authored objectives (branch `bot-objectives`)

Base: `origin/main` @ `119fcd0`. All runs are the real driver (`tools/playtest-drive.mjs`)
against the built preview (`http://127.0.0.1:5227/thornvael/`), same machine, one run at a time.
"objective" = the zone's authored goal in `src/worlds/act1-world.map.json`; completion is the
game's own rule (`src/zone-objectives.ts`) mirrored by the driver's `objectiveMet`.

## What was wrong

1. **Leaving zones early.** The old cap (90 s + 30 s/defender, max 15 min) abandoned a zone mid-walk,
   whatever the author wrote. That is why Act I never finished.
2. **Farming trash instead of the objective.** The brain treated "anything near the goal" as fair
   game, so the bot cleared hounds around the marked unit instead of the unit.
3. **Ford loot lock (old run).** The bot reached unit 72 (1.7 tiles), killed it, then stood on the
   River Seal bag for 9 minutes because *any* foe within 6 tiles blocked the loot branch.
4. **False "all objectives settled" (run 7).** Two different events share the name `zone_clear`:
   one per zone (`{zone: zoneId}`) and one per campaign node (`{zone: nodeId, value: done}`). The
   driver expanded every per-zone event over the node's whole group, so outskirts' clear marked all
   six `m01-*` zones cleared. The completion check then read that set and stopped the run at 7.6 min
   with one objective actually done.
5. **Fetch prize never picked up (run 9).** `bagIsObjective` only recognised `take` drops (label
   `:loot`). A `fetch` prize is just a bag authored at the objective point, so the bot stood exactly
   on the Drowned Reliquary at 331,198 and never sent `pickupLoot`; the new trash-loot guard (below)
   made that fatal instead of cosmetic.
6. **Town ate the run.** 4.3–16 min per visit (accepts + gear shopping never ended), and the wall-clock
   cap reset on every town↔zone page reload.

## What was changed (all in `tools/` + one snapshot helper)

- Zone exit = objective met, or a recorded `skip-for-now` (3 deaths in zone, or hp <25% with no
  potions). A 20-min `zone_timeout` is only a loop guard and logs the objective state.
- Objective lock: while a zone's objective is open, no quest trip, no gear trip, no trash-loot
  detour. `take`/`su` units are engaged at radius 2.2 (or `ENGAGE_RANGE` below 40% HP).
- `take`: kill the marked unit, then walk to the dropped bag (`objective:<zone>:loot`) and pick it
  up with 10 tries, ignoring `foeOnTop`.
- `fetch`: the authored bag is treated as objective loot (`bagIsFetchGoal` within 2.5 tiles of the
  objective point), not trash.
- Per-zone objective lifecycle in telemetry: `objective_started`, `objective_unit_engaged`,
  `objective_item_picked`, `objective_done`, `zone_skipped`/`zone_timeout` with the verbatim reason.
- Every contiguous stall >5 s logs `goal_slow` with target, distance, mode, hp, nearest foe, bag
  distance and unit state. A new detector covers "fetch prize underfoot but not held" (the run-9
  silent stall).
- `objectiveState.done/skipped` (per zone) is the only completion signal; a zone already cleared
  this run is a corridor on the way back, not a re-clear.
- Town cap: 90 s total per run (`zoneMsByZone.town`, survives reloads); only an empty-belt potion run
  may still shop after that.
- Snapshot: `playtestNearbyLoot(32)` so a prize 7–32 tiles away is visible to the driver.

## Run ledger

| Run | min | kills | deaths | stalls | ending | objectives |
|---|---|---|---|---|---|---|
| obj-run1 | 11 | 48 | 0 | 0 | time | none (walked, no objective logic) |
| obj-run2-attempt1 | 45 | 28 | 0 | 8 | stuck | willows done; outskirts open |
| obj-run2-attempt2 | 45 | 158 | 0 | 0 | time | outskirts, willows, ford, granary done |
| obj-run2-attempt3 | 45 | 410 | 0 | 23 | stuck | outskirts, willows done; ford skipped (no progress 10 min); granary open |
| obj-run2-attempt4 | 45 | 542 | 0 | 0 | time | outskirts 477 s, willows 83 s, ford 70 s, granary 28 s, warcamp 53 s; bluff skipped (hp 12%, no potions) |
| diag1 | 10 | 32 | 0 | 0 | time | outskirts done; willows open |
| diag2 | 12 | 67 | 0 | 0 | time | outskirts, willows done |
| diag3 | 12 | 17 | 0 | 0 | time | outskirts open (town 10.9 min of 12) |
| diag4 | 10 | 37 | 0 | 0 | time | outskirts done; willows open |
| diag6 | 16 | 98 | 0 | 0 | time | outskirts, willows done; ford open |
| diag7 | 10 | 30 | 0 | 0 | time | outskirts open (town 8.6 min) |
| diag8 | 12 | 111 | 0 | 0 | time | outskirts open (fake-clear fix removed the false "ready") |
| diag9 | aborted | — | — | — | — | crashed: `zoneObjectiveOpen is not defined` (scoping bug, fixed) |
| **diag10 (final)** | **12** | **42** | **0** | **0** | **time** | **outskirts 91 s, willows 72 s, ford 86 s — all done+picked** |

Zone times in diag10 (s): outskirts 206, town 111, willows 226, ford 177. Level 4, 1705 gold,
0 gear bought (no shop trip needed), 2 quests accepted, 0 completed.

## diag10 detail (exact events)

- 0.65 min `objective_started m01-outskirts` (`take`, unit 36). 1.70 min `objective_unit_engaged`
  unit 36 at 11.6 t (hp 38). 2.14 min `objective_item_picked` + `objective_done take` after 91 s.
- 3.11 min `objective_started m01-willows` (`fetch`, Drowned Reliquary 573). 3.12 min
  `objective_item_picked` + `objective_done fetch` after 72 s.
- 3.76 min `objective_started m01-ford` (`take`, unit 72). 3.76 min `objective_unit_engaged`
  unit 72 at 8.2 t (hp 39), loot at 1.1 t, `objective_item_picked`, `objective_done take` after 86 s.
- Stall explanations (the required >5 s logs, all resolved inside the same tick range, metric
  `stalls` = 0): outskirts `goal_slow` in fight at 1 t from the elite, bag 1.1 t; ford `goal_slow`
  in fight at 2.5 t from the elite; willows two `goal_slow` on the post-objective sweep (`item held`).

### Caveat on willows (must not be read as a clean pickup)

In diag10 the hero never walked to 331,198. It `loot`ed item **573 "Drowned Reliquary"** (zone
`Act I — The Border`) at 3.1 min, right after the town trip that accepted side quest
`sq62-kiln-row-reliquary` (Brother Aldous; a step of that quest recovers a reliquary). So the
authored willows item and a quest reward share the same item id/name, and the fetch objective is
satisfied by the quest item. The driver is correct (`itemHeld` is the authored rule), but this is a
**game-side id collision worth checking**, not proof that the willows bag is reachable. Outskirts and
ford *are* clean: marked unit engaged, killed, bag picked on site.

## Remaining

- Bluff (`su`, unit 88 `bramblefist-oakhulk`, 1010 hp): engaged at level 5, ~776 damage in 30.8 s
  (~25 DPS), all 11 potions drunk, ended at 12% — ~9 more seconds of potions would finish it. Not a
  logic bug; it is tuned just above the current level's DPS.
- `Zones cleared: 0/11` in the summary stays 0 because the campaign-node clear (`value`) only fires
  when every zone of the node is done; objective rows are the truth now.
- warcamp `boss` unit 105 is `dormant` in the map and only wakes on quest progression; attempt4
  killed it inside 53 s after the earlier zones were done, so the path exists.
- The willows item-id collision above.

## Verification

- `node --check tools/playtest-drive.mjs` clean.
- `npm run typecheck` clean; full `npx vitest run` last green at 1894 passed / 1 skipped (1895) with
  `src/main.ts` in its current state (no `src/` change since that run).
- No push, no merge, no e2e.
