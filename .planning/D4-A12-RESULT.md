# D4 + A-12 result

Branch: `fix/d4-a12` (worktree `C:\Users\SD\AppData\Local\Temp\opencode\tv-perf`).
Scope: `tools/playtest-brain.mjs`, `tools/playtest-drive.mjs`, `src/sim/{auras,sim,steering}.ts`.
`src/render.ts` untouched. No gameplay tuning, no test weakened, no build run.

## D4 — `m01-ford` sweep blind spot

### What was wrong
The clear sweep was a fixed 20-tile lattice plus static pack anchors, built once
per zone and never refreshed. Two things fell out of that:

1. Packs were only walked to if a lattice square happened to land near them.
   Measured on the shipped map: the worst pack centroid per m01 zone sits
   **8.4–9.5 tiles** from the nearest square centre (ford's boss pack at
   `500.8,350.3` is 8.9 tiles away), i.e. outside aggro range of the path the
   bot actually walks.
2. When every point had been stood on, `objective` became `null` and stayed
   `null`. The driver then reported `stuck` every 45 s while the zone still had
   living units (`living=71 shownNear=0` in run 6) — a sweep that had nothing
   left to try instead of something else to do.

### What changed
- `packCentroids(units)` (brain): folds probe units into one centroid per
  `group` (falling back to `pack`), including hidden/dormant units and skipping
  the dead. This is the live, measured description of where packs stand.
- `sweepPoints(zone, step, offset)` / `zoneSweep(zone, anchors, step, livePacks, offset)`:
  live centroids are injected as priority points. Centroids outside the zone
  rectangle are clamped inside rather than dropped, and are merged with static
  anchors within 4 tiles so one pack never gets two targets.
- `playtest-drive.mjs`:
  - the 20 s probe now refreshes `livePacks`, tagged with the zone each
    centroid sits in;
  - `mergeLivePacks` unshifts a newly seen pack into the *current* sweep, so a
    pack that wakes up is walked to immediately instead of after the grid;
  - the sweep is **bounded**: pass 1 is the plain lattice, pass 2 is the same
    lattice offset by half a step (lands in the middle of the squares pass 1
    only skirted). Each exhaustion emits `sweep_exhausted`
    (`value` 1 = second pass, 2 = finished);
  - once both passes are done the driver walks a golden-angle **patrol ring**
    inside the zone instead of holding a `null` objective. The patrol index
    changes on an 8 s clock so the goal is stable long enough to reach.
  - every pre-existing telemetry event name is unchanged; `sweep_exhausted` is
    the only new kind.

### Tests (`tests/playtest-flow.test.ts`, +3)
- synthetic 120×120 zone with a pack at the `(118,118)` corner: grid-only sweep
  is >9 tiles away, the injected centroid is a priority point ≤1.5 tiles away;
- `packCentroids` counts dormant units, ignores corpses and unit-less entries;
- real `src/worlds/act1-world.map.json`: for every m01 zone, every live pack
  centroid has a sweep point within 8 tiles using live centroids alone (no
  static anchors), and the test asserts the coarse grid misses at least one
  shipped pack — so it fails on the old behaviour.

## A-12 — combat `fps_stall`

### Profile first
- Browser CDP profile of `?battle&playtest=1` (20 s, SwiftShader), with the
  `fps_stall` watcher: 11 events in 20 s (267/467/433/13366/867 ms …). Self
  time was dominated by Pixi shader-program creation (`getProgramParameter`
  +481 ms), GC (573 ms) and `program`/idle — the sim functions together were
  <0.5 s of a 16.6 s window. Conclusion: sim per-tick cost is not what triggers
  `fps_stall`; the stall metric is shader warm-up + GC, and the reachable
  lever from here is allocation/CPU pressure in the sim.
- Headless 300-unit brawl, CPU time (immune to the other build on the box):

| variant | best ms/tick | mean ms/tick |
|---|---|---|
| baseline | 0.1250 | 0.1250 |
| all three fixes | 0.0951 | 0.1094 |

  120 units (60 v 60): best 0.0287 → 0.0261, mean 0.0352 → 0.0321.
  (Sim CPU per tick: **−24 % best / −12 % mean** at 300 units, −9 % at 120.)

### The three measured wins
1. **Aura queries in the strike path** (`src/sim/auras.ts`). Every hit called
   `isUnitUnderThorns`, `isUnitUnderConviction` and `getSalvationResistBonus`;
   each rescanned a 9-tile neighbourhood and allocated an array (+ `Set`) per
   scanned unit. Profile self time before: `isUnitUnderThorns` 113.8 ms +
   `getUnitActiveAuras` 31.3 ms per 12 000 ticks. Now bearer lists are built at
   most once per sim tick (`unitHasAura` is allocation-free) and only a
   distance check runs per hit: 6.5 ms. Same answers, same radii.
2. **Fog recompute** (`src/sim/sim.ts`). `updateFog` runs every 5 ticks and did
   a `sqrt` (plus fix-ups) per disc row per unit — 68–84 ms per 12 000 ticks.
   The per-row half-widths are now a 17-entry table (identical values).
3. **Separation scan** (`src/sim/steering.ts`). `separateUnits` was the top sim
   entry (384 ms). Separations are bounded by 0.6 tiles while an entries-per-
   cell grid uses 1-tile cells, so the 3×3 cell block was scanning up to 9
   cells (~9× the candidates) for a circle that can only touch 1–2 cells per
   axis. Scanning the cells the min/max coordinates fall in is answer-identical
   (integer accumulation is order-free): 0.125 → 0.109 ms/tick.

### Regression guard
`tools/perf-60v60.mjs`: headless 60-v-60 (120 units) brawl on a fixed seed,
reports **CPU** ms/tick over N reps (wall clock swings 2–4× when another build
runs on the same machine) with optional `--assert <ms>` budget. Reference:
0.026 ms/tick after these fixes, 0.029 before.

## Verification
- `npx tsc --noEmit` — clean.
- `npx tsc --noEmit -p tsconfig.sw.json` — clean.
- vitest, 3 batches (playtest*, combat*, sim/zone/perf files): 106 + 52 + 151 =
  **309 tests passed** (19 files).
- `npx biome lint` — 0 errors; `npx biome check` on the gate file list — clean.
- `npm run check:repo` — passed (4936 files).

## Not done / next
- `src/render.ts` needs no patch for these numbers; the shader-program stall
  (`getProgramParameter` ~0.5 s in the first seconds) lives in the Pixi
  pipeline, not the sim, and is the next real `fps_stall` source if the target
  tightens further. No patch proposed because it cannot be measured here
  without a build (another agent owns `npm run build`).
- A full 45-minute bot run on this branch should confirm
  `fps_stall` < 10 and zero `stuck` events in `m01-ford`.
