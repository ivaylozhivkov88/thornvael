# Playtest run 7 — full 45-minute pass on `abfc0e7` (D4–D8 verification)

Result: **the run finishes on the clock (no soft-lock, no crash) but every Act I progress gate
still fails.** D7 and D8 verifiably work, D6's loot half works, D5 and D6's sell half were never
exercised (the bot never entered town), and **D4 is not fixed** — `m01-ford` burns 39 of the 45
minutes for 13 kills. Two new blockers were found: the zone-event panel never closes (open for the
whole ford visit) and the act-world **boss packs can never phase in** (no trigger references
`6201`/`6202`/`6203`).

## 1. Setup

| Item | Value |
| --- | --- |
| Repo | `D:\ROM 2 clone\game` |
| Commit | `abfc0e7` — `abfc0e7069853dfbbb47786ca4a023930117791f` ("docs(handoff): record the Mixamo pass…") |
| Worktree | `C:\Users\SD\AppData\Local\Temp\opencode\tv-run7`, branch `run7` |
| `node_modules` | directory junction to `D:\ROM 2 clone\game\node_modules` |
| Build | `npm run build` in the worktree, 2026-12-05 21:08 (`dist/assets/tv-run7-C2z6e-iF.js`); no source edit since |
| Server | `npx vite preview --port 4178 --strictPort --host 127.0.0.1` |
| URL | `http://127.0.0.1:4178/thornvael/?mission=act1-world&campaign=m01-blood-at-the-ford` |
| Run command | `node tools/playtest-drive.mjs --url http://127.0.0.1:4178/thornvael --minutes 45 --out C:\Users\SD\AppData\Local\Temp\opencode\run7 --debug` |
| Wall clock | **45 min, 11:26:02–12:11:06**, ended `ending: "time"` |
| Campaign URL the shell produced | `…&hero=warrior%2Cm%2Cmedium&char=cmxbmyq2m3qnx` |

Artifacts: `C:\Users\SD\AppData\Local\Temp\opencode\run7\`
(`run.json`, `events.json` 1032 events, `live.json`, `analysis.mjs`, `shoots\` 50 PNGs).
Four files in `shoots\` are **stale** from the aborted 11:06 attempt (`02-level-1`, `03-level-2`,
`04-zone-clear-m01-outskirts`, `05-level-3`); the valid run's numbering is `02-level-2`,
`03-zone-clear-…`, etc.

### Attempts and disclosed local changes

| Attempt | Result |
| --- | --- |
| 1 (21:10, 05.12) | Aborted in the first second: `playtest-drive stopped: blindTicks is not defined` — **real bug on `main`** (`blindTicks` is read at `tools/playtest-drive.mjs:1125` but never declared). Artifacts: `run7-abort1`. |
| 2 (11:06) | `ending: "page_unresponsive"` after ~7 min (5 blind snapshot reads). Console showed `WebGL: CONTEXT_LOST_WEBGL` and a 503. Reproduced once in a standalone probe. Artifacts: `run7-abort2`. |
| 3 (11:26) | **Valid**, 45 minutes, no page error, no navigation, no crash. |

Local worktree edits (driver only, 6 lines, `git diff` = `tools/playtest-drive.mjs`):
`let blindTicks = 0;` plus `page.on('crash'|'framenavigated'|'close')` logging used to catch
attempt 2's failure. **No game source, test or `src/render.ts` was touched.**

## 2. Gate results

| Gate | Target | Measured | Pass/Fail |
| --- | --- | --- | --- |
| **G1** side quests completed | ≥ 1 | **0 offered, 0 accepted, 0 completed** — the bot never enters town in 45 min | **FAIL** |
| **G2** zones cleared | ≥ 5 | **0 campaign tags**; 2 local victories (`m01-outskirts` 15/18, `m01-willows` 21/25); 3 zones visited of 16 | **FAIL** |
| **G3** reach m11 / Morvessa | reach m11 | **never**; deepest zone `m01-ford`, 39 min there, `bossAttempts 0`; ends at 87/120 HP in the ford | **FAIL** |
| **G5** transit share | < 15 % | **246 s / 2700 s = 9.1 %** (32 s + 214 s; the 214 s leg includes the willows→ford gate search) | **PASS** |

Supporting facts:

- Kills **57** = 1.27/min, but **39 in the first 5 min, 48 in the first 10, 9 in the last 35**.
  Longest no-kill gap **1473 s (24.5 min, 9:03 → 33:36)**; last kill **36:18**, then 8:42 with none.
- Zone timings: outskirts 0:30, willows 2:42, ford **6:01**; local victories 1:58 and 5:16;
  `m01-granary`, `m01-bluff`, `m01-warcamp`, m02+ never entered.
- Deaths **0**; damage taken 58 hits / 217 total / max hit 20; HP floor 83/120 (failed potion use
  at 6:06 is not observed; `manaDrinks 3`, `potions` stayed 3).
- Level **4** (`run.json`), XP 975; gold 300 → **860** (+560 from kills); `loot` **22** events
  (0 in run 6), first 0:55, last 36:20; `shopBuys 0`, `shopSells 0`, `mercsHired 0`.
- `skillUses 43`, `spellsCast 1` — combat is essentially skill-only because **LMB is eaten by the
  open zone-event panel** (see N1).
- FPS: **52 `fps_stall`**, median 283 ms, max **1267 ms** (25 of them in the first 10 min, i.e.
  shader warm-up). Run 6 had 36 / 567 ms — **A-12 did not hold**.

## 3. D4–D8 verdicts vs run 6

| Defect | Run-6 baseline | Run-7 measurement | Verdict |
| --- | --- | --- | --- |
| **D4** `m01-ford` sweep blind spot | 7 `stuck` in ford, 9+ min dead | **43 `stuck`, all in ford**; 24.5-min kill gap; hero parked at `(494,219)` 7:10→32:00 and `(540,148)` 36:00→45:00; **0 `sweep_exhausted`**, so the 140-point grid was never exhausted — points were simply unreachable; 23 `nav_failed` | **FAIL (worse)** |
| **D5** mercenary off the town square | `merc_hired 0` | 0 town visits → **never exercised**; `mercsHired 0` | **UNTESTED** |
| **D6** loot / sell | 0 `loot` in 57 kills | **22 `loot`** via the new pickup path; 1 toast "Too heavy to carry" (un-pickable bag) | **PASS (loot half)**, sell half **UNTESTED** |
| **D7** trace blind during stalls | trace stopped at 19.1 | **45/45 trace minutes**, including the whole 26-min stall; `live.json` reaches 44.2 | **PASS** |
| **D8** proximity-limited population | `living=0` at edges | `garrison=`/`dormantInZone=` present and stable: outskirts 67→46, willows 114→91, ford 85→72, even with `shownNear=0` | **PASS as telemetry**; exposed the mismatch below |
| **A-12** combat `fps_stall` | 36, max 567 ms | **52, max 1267 ms** | **FAIL** |

### Why D4 still blocks the run

1. `sweepPoints()` lays a 20-tile lattice over the **whole zone rectangle** (`m01-ford` is
   `127 × 387`). A large share of those points are water, cliff or prop-blocked. The driver sends
   `queue({type:"move"})` once per loop and never checks that the hero actually progressed toward
   *that* point; `nav_failed` exists only for `foe:` targets, not `sweep:` targets. Result: the same
   sweep point is re-issued hundreds of times while the hero stands still, and the 45 s stall timer
   resets as the target index changes (43 `stuck` events, 32 min nominal dead time).
2. The 80 % local-clear rule needs `ceil(19 × 0.8) = 16` ford kills. The authored ford garrison is
   15 `group 1004` units **plus 4 permanently dormant boss units** (`group 6203`), i.e. only 15
   authored units can ever die — 16 is unreachable without scattered replacements. The run killed
   13 (all authored: 9 bog-leech, 4 mire-wisp) and never found the last quill-fiends.
3. D8's honest population now reports **72 living** in the ford while the driver's own garrison map
   says 19. The two numbers never reconcile, so "am I done here?" has no reliable answer.

## 4. New defects found

### N1 · P0 · Zone-event panel never closes — open for the entire ford visit

`showZoneEvent()` opens "A Moment on the Road: ford-levy-barge" at **6:01**; screenshots
`06-stuck` (6:06), `13-stuck` (11:58), `37-stuck` (33:58) and `50-final` (45:00) all show it still
up with its Close button. The same happened at `m01-willows` ("willows-sunk-chapel", 2:42 onward).
The driver has no "Close panel" action outside town/dialogue, and the panel covers screen centre,
so **mouse attacks cannot land** — only the 43 keyboard skills did damage. It also blocks the
loot-click path and hides the world. A real player must dismiss it manually; the bot must too.
Likely files: `tools/playtest-drive.mjs` (no `#panel-close` handling in the wilderness loop) and
`src/main.ts` `showZoneEvent` (panel is not tied to zone exit).

### N2 · P0 · Act-world boss packs can never phase in (`bossAttempts 0` in every run)

`act1-world.map.json` has `phaseInGroup` triggers for exactly `1002…1017` (the zone garrisons).
Groups **`6201` (m01-outskirts), `6202` (m01-willows), `6203` (m01-ford: Pyre-Chanter Malgath +
3 cinderlings), and their counterparts at y≈350+** appear in **no trigger**. They stay
`dormant: true` forever, which is why every zone shows `dormantInZone=4` and why no boss has ever
started. It also removes 4 units from every zone's killable garrison and makes 80 %-of-garrison
clear rules marginal or impossible (ford: 15 killable vs 16 required).

### N3 · P1 · HUD "Lvl" is not the hero's level

`src/main.ts:1509` renders `Math.max(1, sum(hero.skill) - 2)` as the level. On screen the hero is
**Lvl 6/7** while `snapshot.level` and `run.json` say **3/4** (identical gold/HP in the same
screenshots, so it is the same instant). Any human playtest will misreport levels.

### N4 · P2 · Un-pickable loot becomes a permanent objective

Final minute: `target=loot`, toast **"Too heavy to carry."** (`src/sim/hero.ts:301`, `Why.Heavy`).
`playtestPickupLoot` fails, but the bag stays in `snapshot.loot` and the driver keeps re-targeting
it, alternating with sweep points. Needs a per-bag blacklist/timeout after a refusal.

### N5 · P2 · Two of three runs died before the 45-minute mark

Attempt 2 ended `page_unresponsive` with `WebGL: CONTEXT_LOST_WEBGL` + a 503, reproduced once in a
standalone page probe (context lost at ~160 s, then `EncodingError: The source image cannot be
decoded`). The valid attempt never hit it. Cause unknown; likely SwiftShader/Playwright resource
pressure rather than game logic, but it makes single runs unreliable as evidence.

### N6 · P3 · Campaign tracker points at the wrong zone

While standing in `m01-ford` the tracker still reads "Leave town and hunt the foes in **Thornwick
Outskirts** (31 left)" and "323m". The campaign step never advances because no `zone_clear` tag is
earned (D3, unchanged from run 6).

### N7 · P1 · `blindTicks` is undefined on `main` — any run dies instantly

`tools/playtest-drive.mjs:1125` increments `blindTicks`, but the declaration is missing at
`abfc0e7`, so the first blind snapshot read throws `ReferenceError: blindTicks is not defined` and
the driver stops before minute 1. Fixed locally in the worktree (`let blindTicks = 0;`), not on
`main`; every future run on `main` will hit it.

## 5. What to fix next (ranked)

1. **Phase in the boss groups** (`6201+`) on zone entry / at the boss arena (N2), then fix node-clear
   semantics so a fully cleared zone actually raises `zone_clear` (D3). Without both, G2/G3 stay
   unreachable no matter how good the bot is.
2. **Make sweep points reachability-aware** (D4): drop points whose move order produces no
   displacement after N seconds, prefer probe/live-pack centroids, and count a failed sweep as
   exhausted. The 26-minute park at `(494,219)` is the single largest cost in the run.
3. **Dismiss the zone-event panel** in the driver (`#panel-close`) and close it automatically on
   zone exit in-game (N1). This restores click attacks and unblocks loot pickup.
4. **Guarantee one town visit early** (timer-based, not progress-based) so quests, mercs and sales
   are actually exercised (G1, D5, D6-sell). The bot offered 0 quests in 45 minutes.
5. **Fix the `blindTicks` crash on `main`** (N7/attempt 1) and blacklist refused loot (N4). Cheap,
   and the first one currently makes any run on `main` die instantly.

## 6. Method notes

- Per-zone kills/min, kill gaps, stuck time and loot/gold sums come from `analysis.mjs` over
  `events.json`; `run.json` is authoritative for counters. `events.json` was written normally this
  time (run ended on time).
- `zone_clear_local` is a **driver** rule (80 % of `world.units` in the zone), not a game event;
  `zonesCleared`/`tagsCleared` stay empty because the campaign tag needs all six m01 zones.
- D5/D6-sell cannot be judged without a town visit — report them as untested rather than fixed.
- The main checkout was not written to by this run; its only dirty file,
  `public/chapter1-manifest.json` (sprite sizes), was last modified at 11:56 by other work.
- `npm run check:repo` failed on `main` for a forbidden original name in the Mixamo/third-party
  notes (`assets.json`, `THIRD_PARTY.md`, `MIXAMO-SPRITES.md`); the strings were reworded and the
  check now passes. `PLAYTEST-RUN7.md` was never listed in the failure output.
