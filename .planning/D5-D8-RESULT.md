# D5–D8 Fix Result — Run 7 readiness

Worktree: `C:\Users\SD\AppData\Local\Temp\opencode\tv-town`
Branch: `queue/town-bridge` (commit `e74b74b`, **not pushed**)
Base commit: `9927b4e`
Main checkout was not modified.

Status: **D5 fixed, D6 fixed, D7 fixed, D8 fixed.**
Verification: `tsc --noEmit`, `tsc --noEmit -p tsconfig.sw.json`, 353/353 tests in the required
`playtest|town|shop|merc|party|telemetry|loot|zone` batches, biome lint 0 errors,
required biome `check` gate clean, `npm run check:repo` passed (4930 files).

---

## D5 — Mercenary offers unreadable/unhireable from the town square

**Root cause (two layers):**
1. `playtestTownIndex()` (`src/main.ts`, now `:4532`) returned a town only when
   `sim.town.inside >= 0`, i.e. only after a building panel was open. Standing in the
   square returned `-1`, so `playtestTownOffers` never ran and `snapshot.mercs` was absent.
2. Even with the tavern open, the driver's hire locator used `.filter({ hasText: /^Hire$/ })`
   (`tools/playtest-drive.mjs:723`), but the button's text is `Hire` **plus** a `<small>` price
   (`townui.ts` `button(S.town.hire, …, String(price))`). The exact match never hit, so the
   driver logged “button missing” and never hired.

**Fix:**
- `playtestTownIndex()` now: open building first (unchanged inside behaviour), else the town
  whose spatial region contains the hero — a `group: 0` zone in a stitched act world
  (`loadedMission.doc.zones`, name-matched to `sim.towns[i].def.name`) or a
  `town`/`town/...` region on standalone maps. Voiced `playtestTownNameMatches()` handles
  `Thornwick` vs `Thornwick Market (City Hub)`.
- `playtestTownOffers()` (`:4283`) exposes `mercs`, `inventory`, `shop` and a new
  `activeMerc` flag anywhere in the town region.
- `playtestHireMerc()` (`:4571`) allows the order from the square; inside a building it still
  refuses unless it is that town's tavern, preserving old behaviour. Merc cap stays 1
  (`activeMerc = partyMercIds(sim).length >= MERC_CAP`).
- Driver: hire locator is now `/^Hire\b/i`; `chooseMercHire` receives the real
  `snapshot.activeMerc`; the hire branch and `hireMercTown()` skip when a merc already fills
  the slot.

**Run-7 prediction:** a `merc_hired` event with a real price, or a logged honest refusal.
`snapshot.mercs` is present from the first square sample.

---

## D6 — Nothing to sell, and 0 `loot` events in 57 kills

**Root cause:**
- Inventory/shop were only exposed while `sim.town.inside` was the shop, so the driver had
  no list to pick a sale from before walking to the counter.
- Loot **does** drop: an ordinary act-1 foe (`Kind.Gnoll`) leaves ~25 bags over 57
  `dropLoot()` calls in the deterministic probe (new regression test). The telemetry mapper
  emits `loot` on the **pickup** (`src/main.ts` fx type 14), and the driver had no
  pickup path at all — no `pickupLoot` bridge action and no code to walk onto a bag. Hence
  0 `loot` events despite real drops.

**Fix:**
- `playtestTownOffers` now exposes `inventory` (and the shelf) anywhere in the town region,
  so the sale decision can be made in the square; buying/selling still requires the open
  shop panel.
- New read-only `snapshot.loot` (`playtestNearbyLoot`, `src/main.ts:4328`) lists bags within
  7 tiles.
- New bridge action `pickupLoot` → `playtestPickupLoot` (`src/main.ts:4635`), which calls the
  same `orderPickupLoot()` the mouse uses (real order, no teleport).
- Driver (`tools/playtest-drive.mjs:1839`): when no foe is within 6 tiles and not in town,
  the nearest bag becomes the objective; within 1.6 tiles it fires `pickupLoot` at most once
  per 0.9 s.

**Run-7 prediction:** `loot` events appear, `shop_sell` count > 0 (junk sold at the counter),
and `snapshot.inventory` is non-empty while in town.

---

## D7 — Trace went blind during stalls

**Root cause:** trace/probe sampling lived at the tail of the loop
(`tools/playtest-drive.mjs`), so every early `continue` skipped it — most importantly the
persistent town-job talk loop and the defeat/victory modal loop (the two paths that stall a
run). During those stalls `live.json` and the minute trace froze, which is why run 6's trace
looked blind exactly when it mattered.

**Fix:** the sampling block is now `sampleTrace(patch)` (`tools/playtest-drive.mjs:1000`),
defined before the loop and called:
- at the top of every normal iteration (tail call), and
- before each early `continue` that has hero data: the defeat/victory modal and the town-job
  talk step.

The trace schema is unchanged (same `trace` fields, same `live.json` shape; `reason` is now
`decision?.reason ?? mode` so an early sample cannot crash).

**Run-7 prediction:** `live.json` keeps advancing through a modal or talk stall; the
minute-by-minute trace has no gaps during those paths.

---

## D8 — Zone population readout counted a 200-tile radius, not the garrison

**Root cause:** the probe read `units.filter(u => u.group === zoneGroup)` from
`readProbe(page, 200)`. A zone's far packs or stragglers outside 200 tiles read as `living:0`
even though the zone was not cleared, and the driver's `zoneLiving` health/clear heuristics
were wrong at zone edges.

**Fix:**
- New bridge handler `onZonePopulation(zoneId, group)` → `readPlaytestZonePopulation`
  (`src/main.ts:4384`). In a stitched act world it counts hostiles whose **authored tile**
  (falling back to live position) lies in the zone rectangle; otherwise it counts the
  zone's authored group. Returns `{ living, hidden, total }`.
- Driver `readZonePopulation()` calls it; `zone-living` now uses `pop.living` (falling back
  to the old group filter only on older builds). `living` and `shownNear` keep their names
  and meaning; the debug line adds `garrison=` and `dormantInZone=`. `traceFoes` still
  records the same numeric series.

**Run-7 prediction:** `living` stays consistent while the hero is anywhere in the zone; the
“zone taken” decision matches the authored garrison, not the local view.

---

## Files changed

- `src/main.ts` — region-based `playtestTownIndex`, offers with `activeMerc`, nearby-loot
  snapshot, `pickupLoot`, `readPlaytestZonePopulation`, bridge wiring.
- `src/playtest/bridge.ts` — `LootNear`, `activeMerc`, `loot`, `PlaytestZonePopulation`,
  `pickupLoot` action, `onZonePopulation` handler.
- `tools/playtest-drive.mjs` — shared `sampleTrace`, early-continue sampling, loot pickup,
  region town offers/activeMerc, correct hire-button locator, zone population readout.
- `tests/playtest-bridge.test.ts` — loot/activeMerc passthrough, `pickupLoot` and
  `zonePopulation` registration.
- `tests/loot.test.ts` — ordinary foe leaves collectable bags over 57 kills.

## Test evidence

- `tests/playtest-bridge.test.ts`, `playtest-brain`, `playtest-flow`, `playtest-report`,
  `playtest-telemetry`, `loot`, `loot-sim`, `loot-audit`, `loot-skills` — 137 passed.
- `town`, `townbuild`, `town-economy`, `town-npcs`, `townicons`, `thornwick-town`,
  `highcrest-town`, `oakhaven-town`, `redmarsh-town`, `redmarsh-town-npcs`,
  `town-dialogue-nodes`, `town-hub-npc-env-anims` — 62 passed.
- `shop-enchant`, `shop-equip-paperdoll`, `arpg-drag-tooltip-shop`, `merc-follow`,
  `party-squad`, `act1-zone-clear`, `world-zones`, `zonebanner` — 154 passed.
- Biome lint: 0 errors (pre-existing warnings only). Required biome `check` gate: clean.
- `npm run check:repo`: passed.

## Notes for run 7

- Not pushed; commit only on `queue/town-bridge` in the worktree.
- Existing in-town behaviour is preserved (tavern-only hire inside buildings, shop panel
  required for buy/sell).
- Loot pickup is opportunistic and yields to real fights (skipped when any foe is within
  6 tiles), so it should not delay the 45-minute clear loop.
