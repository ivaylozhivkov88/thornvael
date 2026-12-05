# U-01 / U-02 — bot stuck in `travel`, never clears a zone

Status: fixed in `tools/` (no commit, no build, no new playtest — a run was using
ports 4177/9222 at the time).

Evidence: `.planning/playtest5/live.json` — `trace[]` from minute 13.1 to 30.1 is
all `mode:"travel"` in a town→outskirts→willows→ford→granary→bluff→warcamp→m02→
town loop, 70 kills, no `zone_clear` after minute 12. `.planning/playtest4` has
the same loop (143 kills, 1 clear). Both runs reached warcamp/m02, retreated on
low HP, warped home, re-walked the same ring.

## Root causes (not symptoms)

1. **Targets were campaign tags, resolved to one fixed zone.**
   `tools/playtest-drive.mjs:634-646` (`currentTargetTag` + `targetZoneFor`)
   took the first uncleared campaign tag and mapped it with
   `representativeZone(tag)` — the *first* map zone whose id starts with that
   tag. The m01 node spans six zones (`m01-outskirts` … `m01-warcamp`), so once
   the outskirts was marked cleared the next target became `m02`, seven zones
   away at the end of the ring. Every later leg was `gate:…`, and the bot never
   worked the intermediate zones it was walking through.

2. **A tag was marked cleared from one zone's kill count.**
   `playtest-drive.mjs:977-994` added the whole tag to `clearedTags` when one
   zone hit 80% of its garrison, so outskirts' 14 units "completed" m01 and the
   bot advanced to m02. A zone is not a campaign tag.

3. **Kills were never attributed to a zone.**
   `playtest-drive.mjs:744-748` used `ev.zone`, but `kill` events
   (`src/main.ts:4723`) carry only `x`, `y`, `family`, not `zone`. `slainHere`
   was therefore always 0, so even the 80% local-clear rule could not fire.

4. **Pack anchors were built from stale `group` ids.**
   `playtest-drive.mjs:169-177` matched `zone.group === unit.group`; on the
   shipped map the outskirts zone group holds 3 units while 14 stand there
   spatially, so the "pack" sweep points for a zone could sit in another zone.

5. **Quest kill work was read only from `objective`.**
   `tools/playtest-brain.mjs:301-309` (`ready()`), plus the driver's quest
   needs. The shipped Act I quests declare `steps` with `kill_count` triggers
   (sq49: 12 briar-hounds), so `ready()` was always false: 49 kills, 0 turn-ins.
   There was also no plan for "this zone cannot supply the family" — sq49 needs
   12 hounds, the outskirts fields 9, and the willows (next door) fields 10, but
   the bot never went back to a cleared zone or sideways to a second zone.

6. **No travel budget.**
   Nothing limited consecutive travel. Combined with #1, the low-HP retreat
   loop (`hp < 0.2` near warcamp) produced the observed ring.

## Fix

`tools/playtest-brain.mjs` (pure, testable):

- `zoneTag`, `zoneAt` — tag/spatial-zone helpers.
- `questKillWants` / `questKillNeeds` — kill work from `objective` **or**
  `steps[].trigger.kill_count`, minus the family kill counter.
- `nextZoneTarget` — picks a concrete zone, in order:
  1. an active quest family the current zone can still supply → stay and clear;
  2. otherwise the nearest zone (≤ `maxQuestHops`, default 3, driver uses 2)
     that fields that family; a family with no supply anywhere is dropped, so
     an impossible quest cannot loop;
  3. otherwise the nearest zone not yet taken;
  4. otherwise the current zone (farm respawns) — never a distant no-op march.
  Returns `{zoneId, route, kind, why}`; `route` is the door-chain from the hero.
- `questPlan.ready()` now also understands step quests, so turn-ins fire.
- `travelStalled({travelMs, limitMs, kills, killsAtStart})` — the N-minute rule.

`tools/playtest-drive.mjs`:

- `clearedZones` per zone id; a campaign tag is only added to `clearedTags` when
  **every** zone in its group is taken (`markZoneCleared`). The game's
  `zone_clear` event is still trusted and marks its whole group.
- Kills attributed spatially with `zoneAt(zones, ev)`;
  `stats.killsByZone` / `killsByZoneFamily` now populate (also written to
  `run.json`).
- `garrisonByZone` and `packAnchors` built spatially, not from stale `group`.
- `zoneTargetFor()` wraps `nextZoneTarget` and feeds it quest needs.
- Travel budget: 180 s of `mode:"travel"` with no kill → `travelHoldUntil`
  (+120 s), an emitted `travel_stall` event and a forced clear of the current
  zone.
- Sweep is rebuilt when the sweep zone changes (`sweepZoneId`), so a new target
  no longer inherits the old zone's visited points.
- Trace/live now carry `intent` (`clear:m01-willows`,
  `travel:m01-willows→m01-ford`, `retreat:<zone>`, `supply`, …) and `why`
  (`quest:briar-hound→m01-willows`, `clear:…`, `hold:…`), so consecutive
  decisions are distinguishable instead of twenty identical `gate:…` labels.

`tools/playtest-brain.d.mts` updated for the new exports.

## Verification

- `npx vitest run tests/playtest-brain.test.ts tests/playtest-flow.test.ts`
  → **49 passed**. The suite now pins: stay-and-clear when the zone is the
  target; second zone of the same family when the first is exhausted; nearest
  untaken zone (not first of the tag); stable target on repeated calls; hold
  when everything is taken; step-quest kill needs; travel budget; and `decide()`
  never returning `travel` on a reached objective.
- `npx vitest run tests/playtest-brain.test.ts tests/playtest-flow.test.ts
  tests/playtest-report.test.ts tests/playtest-telemetry.test.ts`
  → **66 passed**, no weakened assertions.
- `npx tsc --noEmit` → clean.
- Offline dry run against `src/worlds/act1-world.map.json`:
  - from outskirts, sq49 needing 12 hounds → `quest:briar-hound@outskirts`
    (stay and clear);
  - outskirts cleared + 9 hounds dead → `m01-willows`, route
    `outskirts>willows`, `quest:briar-hound→m01-willows`;
  - willows cleared, no quest needs → `m01-ford` (`clear:ford`);
  - all six m01 zones taken → `m02` (correct now, because the whole m01 group
    is actually dead).

## What remains

- A fresh playtest is needed once ports 4177/9222 free up; expected trace:
  `clear:<zone>` per zone with `why:quest|clear`, and at most one `travel:` leg
  between adjacent zones. Watch for `travel_stall` events — if any appear, the
  route is blocked by geometry rather than by target choice.
- The game's own `zone_clear` still keys off `unit.group`, and the shipped map
  assigns many units a stale group (outskirts group 1002 has 3 of its 14
  spatial units). That is a content problem outside this task; the bot no
  longer depends on it (per-zone spatial clears), but the hub progress event
  will keep under-reporting until the map groups are rebuilt.
- `questPlan` still gates accepts on `clearedTags`; with per-zone tags this is
  now stricter (a quest unlocking after m01 waits for the whole m01 group).
  That matches the campaign, but if a run must reach later quests sooner, the
  gate is the next knob to revisit.
