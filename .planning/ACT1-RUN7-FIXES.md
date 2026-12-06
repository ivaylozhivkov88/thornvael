# Run 7 fixes — design notes (Act I)

Date: 2026-12-06 · branch `act1-progress`

Scope: the three Run 7 blockers — boss packs never phasing in, zero zone/tag
clears, zero quest offers in town. No changes to `src/render.ts` or
`src/ui/mobile-hud.ts`.

## 1. Boss packs are optional encounters

`m01-outskirts`, `m01-willows`, `m01-ford` and `m01-granary` each host a boss
pack (`6201`–`6204`) that sits inside the zone rectangle but belongs to its own
group. Until now no trigger referenced those groups, so all four packs stayed
`dormant` for the whole run (`bossAttempts 0` in `PLAYTEST-RUN7.md`).

Decision (matches `zoneGarrison` in `src/world-zones.ts` and test A-13): the
boss pack is **not** part of the zone garrison and does not gate the zone
clear. It is an optional encounter that phases in when the hero steps into the
zone. Each `enter-<zone>` trigger act now lists `phaseInGroup` for its boss
pack, so walking in wakes the pack exactly once.

Zone clear stays `zoneGarrison`-based: only the zone's own group counts.

## 2. Driver counts the zone's own garrison

**Run 8 correction.** The game's clearance is correct and unit-tested, but the
driver's originality was wrong: calling a zone "taken" at 80 % of the *authored*
units (3 for `m01-outskirts`) made it walk away while ~63 scattered same-group
foes were still alive. The game only clears a zone when every own-group unit is
dead, so the bot never let a clear happen. `readPlaytestZonePopulation` now
reports own-group, non-dormant units, and the driver takes a zone only when that
live count reaches zero (authored 80 % remains only as a fallback for old
builds). A 6-minute per-zone cap emits `zone_incomplete` and moves on, so a
short run still visits the next zone and the town.

`scatterFoes` gave the scattered packs the zone's group, so `phaseInGroup(1002)`
woke all of them on entry and a big m01 zone held ~60+ living foes. That made a
zone a 15–20 minute grind for the bot. **Superseded by design C (section 4).**

## 3. Quest offers: gating is by design, driver now visits town

Game-side offer logic is sound. Town quest chains are gated by campaign nodes on
purpose (Garrick after `m02`, Marta after `m03`, Hobb after `m08`), so a fresh
campaign correctly shows no `!` on them. The ungated field NPCs
(`field-ashbrook-watchman`, `field-border-peddler`, `field-cairn-pilgrim`) are
placed in Thornwick and offer the early Act I quests immediately.

Run 7 saw zero offers because the driver never entered town: it only retreated
when HP < 20 % (or no potions and HP < 45 %), and the run started in
`m01-outskirts`. The driver now plans hub trips (`questPlan` → `questTrip`)
on the first hub visit after 20 s and whenever a turn-in is ready, routed
through the existing retreat-to-town path.

### Adapter fix found by the test

`talk()` (accept), `choose()` and `turnIn()` advanced steps by calling
`advanceQuestStep` directly and never reported the result, so `main.ts`'s
`onAdvance` — step rewards and the drop-log row — was skipped for accepts and
turn-ins. All three now call the callback, like `settleSatisfiedCountStep`
already did.

## 4. Design C — scattered ambience never gates a zone clear

Decision (user, 2026-12-06): a zone clears on its **authored garrison**; the
scattered ambience packs do not block it. Reasons: the zone is "clear the camp /
objective", not "kill 40 wanderers"; m01 becomes ~3–5 min per zone instead of
15–20, matching a 45-minute Act I; it is what `zoneGarrison`/A-13 already meant;
and the old "16/19 is unreachable" driver bug disappears.

- `scatterFoes` marks every added unit `scattered: true` (`src/scatter.ts`).
- `zoneGarrison` ignores `scattered` units (`src/world-zones.ts`) — they still
  drop loot/XP and still count for kill quests.
- `readPlaytestZonePopulation` now calls `zoneGarrison` itself (`src/main.ts`),
  so game clear, HUD tag, "Zone cleared" toast, campaign node progress and the
  bot all read the same function. The driver no longer keeps its own garrison
  rule.
- Boss packs stay optional: foreign group, never in the garrison.

Tests: `tests/act1-zone-clear.test.ts` (3 authored + 40 scatter → cleared at 3;
3 authored, 1 alive → not cleared; living boss never gates) and
`tests/scatter.test.ts` (only added packs are marked scattered).

## 5. A-06 — walk the authored zone doors

Act I is one stitched page. `ensureConnectedWorldExits` used to synthesise exits
at the map border (`x=2`, `x=w-3`), which on an 844×650 page sit inside no zone
and outside every road, so no mission had a walkable way forward.

Now, when the map has zones with doors, every authored door becomes an exit at
its own tile, targeting the neighbouring zone's campaign node and arriving on
the reciprocal door (`src/connected-world.ts`). Campaign gating is unchanged:
the m03 door refuses until m02 is completed. Because the arrival tile *is* the
back door, `main.ts` keeps exits asleep until the hero steps three tiles off the
arrival point, so a door arrival cannot bounce straight back.

Tests: `tests/act1-world-exits.test.ts`, and the existing `d2-loop` exit test
still passes for maps without zones.

### 5b. The empty `exits: []` shadow (found live)

`act1-world.map.json` ships `"exits": []` because its roads are authored as zone
doors. `main.ts` read `doc.exits ?? ensureConnectedWorldExits(...)`, and an empty
array is not nullish, so the map-level exit list was always empty and the door
exits never existed. `activeWorldExits` (`src/connected-world.ts`) treats an
empty authored list as unauthored; `main.ts` calls it. Commit `1703645`.

Live proof (`tools/verify-m02-m03.mjs`, port 5221, fresh `dist`):

| Seeded m02 state | Walk to door (270,424) | Result |
| --- | --- | --- |
| m02 not completed | reached, min distance 0 | toast "Complete the current mission to unlock Nightfall at Ravenwatch."; stays on `campaign=m02` (`gated: true`) |
| m02 completed | reached, min distance 2 | "Travelling to adjacent zone: Road to Nightfall at Ravenwatch"; URL becomes `campaign=m03-nightfall-at-ravenwatch&spawnX=259&spawnY=424` (`navigatedToM03: true`) |

So A-06 is closed: m02 has a walkable forward exit, it gates on progress, and the
arrival lands on m03's reciprocal door.

## 5c. Run 8 (10 min, earlier baseline)

- Quests: **3 accepted, 2 completed** (was 0/0/0); `sq49` and `sq59` offered,
  accepted and turned in; `sq65` accepted. Hub trips work.
- Boss packs: phase-in triggers fired, but the bot never attacked a boss
  (`boss starts: 0`) — optional content, and it prioritised quests/zones.
- Zones: `m01-outskirts` reached 21 kills of ~67 living own-group foes; 0 game
  `zone_clear` (the old driver counted only the authored 3 and gave up). Fixed
  in `25948f2`.
- 7 `sweep_unreachable`, 0 stalls, 0 deaths.

## 6. Run 10 (20 min, design C, before the door fix)

`m01-outskirts` 19 kills, `m01-willows` 5; 24 kills total, 0 deaths. Quests:
2 offered (`sq49`, `sq59`), 3 accepted (`sq65` from a second visit), 1 completed
(`sq59`). 0 zones cleared, 0 boss starts. Three town/waypoint hops.

Two driver problems showed up in the events:

- 43 `sweep_unreachable` events, mostly grid points behind water; at 18 s each
  that is ~13 minutes of a 20-minute run spent standing still.
- The flat 6-minute zone cap abandoned `m01-willows` with 16 of its 21 authored
  defenders alive, so a legitimately large zone could never be cleared in a
  short run.

Fixed in `b6a14ad`: cap = 90 s + 30 s per authored defender (3–15 min), a failed
sweep point drops its 6-tile cluster, pack anchors only come from the zone's own
group, and `run.json` now records `bossGroupsSeen` and per-zone seconds.

## 6b. Run 11 and the door-load hang

Run 11 (20 min, first run with the door exits) cleared nothing: 15 kills, 1 quest
accepted, 1 boss pack awake. It ended with `page_unresponsive` right after a zone
door reload ("the game page stopped answering"). The door itself was fine; the
driver treated a fresh page (loading screen, then the living world) as a dead
page after five `snapshot()` reads without a hero.

`playtest-drive.mjs` now waits while the loading screen is up, and it clicks the
Act briefing's own "Begin the mission" button after a reload. That also explains
runs 6b/6c: the Warden Hale briefing renders *over* the live hero, so the boot
ladder (`hero exists` → return) left it up for the whole run and every quest
giver's interact was swallowed (`no dialogue progress` for 15 tries). Only the
briefing button is clicked now - a quest dialogue's Continue/Next belongs to the
talk loop. Commit `78ee05f`.

## 6c. Probe 10 (10 min, after the door/briefing fixes)

- Zones: **`m01-outskirts` cleared** (`zone_clear` at 3:23 of the run); visited
  outskirts, town, willows. 87 kills (79 + 8), 0 deaths.
- Quests: 2 offered, 2 accepted (`sq49`, `sq59`), 1 completed (`sq59`).
- Boss packs: `6201` and `6202` phased in and stayed optional; 0 boss starts.
- Time: outskirts 3.8 min, town 2.6 min, willows 3.6 min.
- Ending: time.

Two town turn-ins still failed with "no dialogue progress" (`sq49` at Joren,
`sq62` at Aldous) - the giver was reached but the panel never opened; fetch/kill
quest completion worked. Open, not yet reproduced in isolation.

The bot then crossed into `m01-willows` and paced 318,100 for ~1.5 minutes,
alternating between a loot bag and the ford gate. Fixed in `78ee05f`: while
travelling, only a bag within 6 tiles is worth a detour.

## 6d. Run 12 (20 min) and probe 13 (12 min): two driver-only regressions

Run 12 played 20 minutes but spent 17 of them behind an overlay. The Act I
opening is a *cutscene*: Warden Hale's briefing, then the narrator and the town
NPCs (`public/data/content/cutscenes.json`, `cs-act1-start`). The driver clicked
only a button labelled "Begin the mission", but every cutscene page except the
last says **Next** (`src/missionui.ts:1656`), so after the first zone-door reload
the narrator page stayed up and swallowed every input. Numbers captured: 1 zone
cleared (`m01`), 1 accepted/1 completed (`sq59`), 23 kills, ending
`page_unresponsive` on the "Chronicle of Thornvael" page.

Probe 13 (12 min, after a speaker-based dismissal) exposed three more driver
bugs, all fixed in `tools/playtest-drive.mjs`:

- The cue must not be the speaker name either - the cutscene continues past
  Warden Hale. Any gothic dialogue page *without choices* is narrative: click its
  own continue button, leave choice panels to the talk loop.
- Interact is edge-triggered in the game (`botInput.interact` needs to drop for
  a tick, `src/main.ts:4754`), but the driver's `setKeys` de-dupes identical
  frames, so a held interact fired exactly once. Every town quest blocked that
  run (`sq49`, `sq59`, `sq62`, "no dialogue progress"), because the hero arrived
  and then stood still. `pressInteract` now releases for a tick before pressing.
- A loot bag can be permanently unpickable ("Too heavy to carry." in the final
  screenshot): the bag keeps re-pulling the walker off the road. Bags are now
  abandoned after four failed pickups and a travelling detour needs the bag
  within 2.5 tiles.
- Zone sweep priority came from live pack centroids, which include the scattered
  ambience Design C makes optional. The bot spent its 3-minute cap killing
  briar-hounds at the zone's west edge while the authored garrison stood at
  (189-193, 81-85) by the willows gate. Priority points now come from the
  authored anchors only; a zone with no authored anchors still uses live packs.
- The zone cap's floor rose to 4 minutes so a Design-C clear (3-5 min design
  target) is no longer cut just under the line.

Probe 13 numbers (before those five fixes): 0/11 cleared, 1 accepted/0 completed,
15 kills, `m01-outskirts` 5.1 min / town 0.8 min, 0 deaths, ending
`page_unresponsive`.

## 6e. A node link with no save (product bug)

Opening `?mission=act1-world&campaign=<node>` without a `thornvael/saves`
IndexedDB record used to leave `campaign = null` (`src/main.ts:485`): the world
still looked right, but `activeWorldExits` returned `[]` and every quest was
dead - no error, no toast. A bare node link now starts a fresh record at the
linked node (`freshRecordAt`, `src/flow.ts`) using the URL's `?hero=` pick, and
persists it. Covered by `tests/flow.test.ts` ("a node link with no save starts a
live record at that node"). Commit `853d353`.

## 7. Verification

- `npx vitest run` targeted: `act1-zone-clear`, `act1-quest-offers`,
  `playtest-flow`, plus quest/adapter/playtest suites — all green.
- `npm run typecheck`, `node tools/check-repo.mjs` — clean.
- Biome lint on touched files: no new warnings (8 pre-existing
  `useOptionalChain` warnings on untouched lines).

## 6f. Probe 14 (15 min): the run that proved the loop

Same dist as the A-06 proof (`853d353`), driver at `b35fa3d`. Numbers:

| Metric | Value |
| --- | --- |
| Zones cleared | 1/11 (`m01`) — `m01-outskirts` secured at 3:04 |
| Zones visited | 3 (`m01-outskirts`, `town`, `m01-willows`) |
| Kills | 85 (outskirts 30, willows 55), 0 deaths |
| Quests | 3 accepted, 1 completed (`sq59`), offers `sq49`, `sq59` |
| Boss packs awake | `6201`, `6202` (both optional, phase-in worked) |
| Zone seconds | outskirts 275, town 166, willows 460 |
| Level / gold | 5 / 2140, ending `time` |

`m01-outskirts` cleared only on the second pass. The first pass killed the
scattered ambience at the west edge; after the sweep-priority fix the bot walked
the authored anchors by the willows gate and the game fired `zone_clear`.

The town still reported a stuck turn-in, but for the right reason: `sq49` needs
twelve briar hounds **after** the accept, and at 3:04 the game was at 7/12. The
driver's own tally said ready, so it spent 15 interacts on a repeat task panel
and then banned the quest forever. The fix is in the driver, not the game:
a refused turn-in is deferred until another kill lands (`turninDeferred`), the
refusal records the panel's own task text (`turnin_deferred:<quest>` event), and
the quest is retried on the next visit instead of being dropped. The game's
`steppedQuests` itself is covered by an isolated twelve-kill turn-in check that
completes `sq49`, so no product change was needed.

## 6f2. Run 15 (20 min): the deferral is real, the pace is the wall

With the deferral in place the same 20-minute run completed **both** early
quests (`sq59`, `sq49`) - the first run to finish `sq49` - but cleared no zone:

| Metric | Value |
| --- | --- |
| Zones cleared | 0/11; `m01-outskirts` left at its 4-minute cap with 3 garrison units alive |
| Zones visited | 3 |
| Kills | 20 (all `briar-hound`), 0 deaths |
| Quests | 2 accepted, 2 completed (`sq59`, `sq49`) |
| Boss packs awake | `6201`, `6202` |
| Zone seconds | outskirts 225, town 174, willows 17 |
| Ending | `page_unresponsive` (the 20-minute budget expired during a door reload) |

Two things dominate a 20-minute budget: the town loop (2.9 min for turn-ins and
offers) and the per-zone fight length (outskirts 225 s for 20 kills). Design C
counts all 11 m01 zones, so `m02` needs roughly an hour of honest combat at this
pace - it is not a 20-minute target. (Corrected after the map audit below: `m01`
is **six** zones with 124 authored defenders, not eleven - the eleven is the
number of Act I mission nodes.) The bot also left `m01-outskirts` at the
cap with three live garrison units, the same west-edge pack probe 13 dropped as
unreachable; that is the next driver-tuning item, not a game defect (probe 14
killed the same pack on its second visit and the game fired `zone_clear`).

Two driver defects came out of run 15 as well, both fixed before run 16:

- `events.json` was `[]`. Every zone door reloads the page and the game's
  telemetry buffer is per page load, so the final export only saw the buffer of
  the last load; when the page also stopped answering there was nothing at all.
  The driver now accumulates every polled event and writes that list, so the
  run log survives reloads.
- A ready turn-in pulled the bot out of a zone it had just entered: it reached
  the willows at 14:00, saw `sq49` finished, warped to town after 17 s, and then
  spent four minutes walking back down the same road. The trip is now held while
  the zone in hand still has more than eight live foes and less than six minutes
  invested - a player hands in on the way out, not on the way in.


## 6g. Act I by the numbers (map audit, 2026-12-06)

The authored map is a single chain of doors, one mission node after another:
`town → m01 (6 zones) → m02 → m03 → … → m11`, with reciprocal doors at every
crossing. Per node, the authored (non-scattered) garrison and zones:

| Node | Zones | Authored garrison | Bosses |
| --- | --- | --- | --- |
| m01 | 6 | 124 | 1 (`m01-warcamp`) |
| m02 | 1 | 20 | 1 |
| m03 | 1 | 25 | 1 |
| m04 | 1 | 15 | 1 |
| m05 | 1 | 13 | 1 |
| m06 | 1 | 15 | 1 |
| m07 | 1 | 14 | 1 |
| m08 | 1 | 34 | 1 |
| m09 | 1 | 61 | 1 |
| m10 | 1 | 24 | 1 |
| m11 | 1 | 36 | 2 |
| **Act I** | **16** | **381** | **12** |

At the bot's honest combat pace (about 5-6 kills a minute including walking),
381 defenders is roughly **70-90 minutes of fighting** before town trips, door
reloads and briefings. That is what the 120-minute end-to-end run measures.

Static door coverage is now a test (`tests/act1-node-exits.test.ts`): every
consecutive mission pair is joined, every door targets a real node, and every
door has a reciprocal door, so no door lands the hero in a one-way pocket.

## 6h. Run 16 (20 min) - a hung boot, not reproducible

Run 16 never left `startCampaign`: 12 minutes with the last log line at
`campaign url: …&hero=warrior,m,medium`, an idle renderer (no CPU over 6 s) and
no `session-start` screenshot. It was killed and the same code re-booted
cleanly in a 3-minute run (`boot-dbg`): warrior + Normal clicked explicitly,
`▶ campaign node m01-blood-at-the-ford at 0 min`, 20 kills in 3 minutes, no
error. Treat run 16 as an environmental hang (cold Vite preview + 4975-file
dist on a loaded machine), recorded here so the numbers do not disappear.

The 3-minute boot run also confirms the new driver pieces: the mission timeline
reads the `campaign=` parameter (the stitched act keeps `mission=act1-world`),
the hero URL is `hero=warrior,m,medium`, and run 15's empty `events.json` is now
a populated list.

## 6i. What Act I still needs (after the chain audit)

A-06 (m02 → m03 walkable, gated, reciprocal arrival) is proven live. The
remaining Act I work is content scale, not boot: the campaign is 11 mission
nodes, and the bot's 20-minute budget only reaches the second zone. Per-node
plays require (a) the node's briefing pages to be dismissed (driver does now),
(b) the outgoing door to unlock only after the node's mission completes, and
(c) each node's garrison to be reachable from its arrival door. Points (b) and
(c) are unverified live for m03…m11 - only m01 has been walked - and that is
what the 120-minute run exists to find out.


## 6j. Economy: gear, equipping and point spending (2026-12-06)

The driver used to buy only Healing Draughts. It now buys real gear, wears it
and spends every level's points, through the same orders the Hero screen sends
(hero stat, hero class_skill, hero rank, hero equip).

- src/playtest/shopper.ts - one itemScore (average damage + defence +
  absorption + resistances + hp/10 + mana/10 + attributes) used for both worn
  gear and shelf stock, the 8%-and-150-gold rule (chooseGearUpgrade), the
  class-attribute map and chooseClassSkill. Unit-tested in
  	ests/playtest-shopper.test.ts.
- Bridge: snapshot.hero now carries statPoints, skillPoints, quipped`n  and classSkills; gear shelf entries carry qSlot and score; new actions
  spendStat, ankClassSkill, ankSpell, quipItem with matching
  capabilities.
- Driver: the town trip sells junk, then buys one affordable upgrade per slot
  and equips it at once, then the draughts. Stat points go to Body (warrior),
  Agility (archer) or Mind (mage/necromancer); skill points go to the class
  tree, then to spell ranks. A gear trip back to town is planned when the last
  town shelf had an affordable upgrade, at least one zone has been finished
  since, and no foe is within 12 tiles - never mid-fight.

Open design point (owner, 2026-12-06): only Act I quest 1 (the m01 cave) is
meant to require clearing every enemy; the zone-clear rule elsewhere should not
need a full sweep. The per-zone time cap is therefore unchanged (not raised)
until the owner decides how clearing will be counted.

