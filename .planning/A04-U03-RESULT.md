# A-04 + U-03 — result

Branch: `queue/a04-u03` (worktree `%TEMP%\opencode\tv-a04`), base `cadd643`.

## A-04 (C-09) — escorting physically binds the hero

### Chosen numbers

| Knob | Value | Why |
| --- | --- | --- |
| Leash radius | **12 tiles** | The hero walks 3.2 tiles/s. A 12-tile gap is ~4 s of straight sprinting away, long enough not to fire on a detour around a rock or a loot pick 3 tiles back, short enough that running off is clearly "abandoning" the NPC. |
| Grace | **8 s** | Matches the existing 500 ms safety poll cadence with plenty of slack; a player can turn around, fight through a pack, and still get back. Total abandonment window ≈ 20 s of continuous flight. |
| Trail speed | **2.2 tiles/s** | Slightly under the hero's 3.2. Same speed would mean the gap never grows; much slower would fail escorts during ordinary kiting. 2.2 makes the gap grow 1 tile/s while sprinting and shrink 5.4 tiles/s when returning. |

No radius field exists in `quest.trigger` (the three `escort_safe` steps in
`public/data/content/side-quests-3.json` carry only `type/ref/requires_step`), so the
leash is a module constant (`ESCORT_LEASH_TILES`) rather than per-step data. Per-step
radii can be added later by passing `step.count`/a new field into `new EscortTether(...)`.

### State machine (`src/escort-tether.ts`, pure, no DOM)

```
place(hero)                -> following, gap 0, grace 0
update(dt, hero, paused)   ->
  paused            -> sync(): NPC glued to hero, phase following, grace dropped (recovered if it was behind)
  phase failed      -> stays failed, failed:false
  follower moves toward hero at 2.2 t/s, gap recomputed
  gap > leash       -> first frame: behind, graceLeft = 8000, behindStarted:true
                       later frames: graceLeft -= dt; at <= 0 -> failed (once)
  gap <= leash      -> following, grace 0, recovered:true if it was behind
```

`escortTrackerSuffix()` renders `escort behind: 14 m` / `escort lost`; the tracker line
appends it with ` · ` (text only).

### Game wiring (`src/main.ts`)

* `updateEscortTether(now)` runs every frame next to `checkEscortSafety()`; one
  `EscortTether` per pending escort quest, keyed by `questId`.
* Pause inputs: `isAnyModalOpen()` (dialogue, journal, town sheet, hero sheet, pause
  menu, outcome) **or** `userPause` **or** `inEscortSafeRegion()` (town node, `sim.town.inside`,
  `town*` region, or within 3.5 tiles of a waypoint). Same helper `checkEscortSafety()` uses now.
* Warning toast on crossing the leash: "The escorted one falls behind".
* On timeout: `steppedQuests.resetEscortStep(questId)` (step only, quest stays taken),
  toast `<NPC> falls behind and turns back to <giver>`, marks refreshed, tether dropped.
* Failure is checked *after* the safety poll in the same frame, so arriving in a safe
  zone wins over a same-frame timeout.

### Adapter (`src/sidequests-adapter.ts`)

* `getPendingEscorts(): PendingEscort[]` (questId, ref, target, giver, title);
  `getPendingEscortTargets()` is now its `.ref` projection, unchanged for callers.
* `resetEscortStep(questId)`: drops the armed flag, marks the quest as "escort reset".
  A reset escort is no longer pending, cannot be armed by `onLeaveSafeZone()`, and
  cannot complete via `onEscortSafe()`.
* `talk(giver)` on a reset quest picks the NPC up again (one dialogue line) and re-arms
  the walk on the next leave-safe transition. Tracker task while reset:
  `Collect <target> from <giver>` (previously `Report back to <giver>`).
* `TalkOutcome.offer` distinguishes a fresh hand-over from a reminder/turn-in (used by U-03).

### Tests — `tests/escort-tether.test.ts` (9)

inside leash → no timer (20 ticks); sprint past leash → exactly one `behindStarted`, grace
8000 ms; run back → `recovered`, timer cancelled; grace out → exactly one `failed` then
stays failed; paused 20 s while far → never fails and gap returns to 0; tracker suffix
text; adapter reset keeps the quest taken and drops it from pending; real tether → adapter
reset → re-talk → escort still completes; reset task text names the giver.

## U-03 — telemetry gaps

`events.json` from run 4 had 0 `quest_offer` because a plain hand-over was recorded as
`quest_step` (only choice offers emitted `quest_offer`), and the playtest bridge never
emitted shop/damage lines from the game side.

### New modules

* `src/playtest/damage-aggregator.ts` — per-source 250 ms buckets (`add/flush/drain`),
  pure clock injection.
* `src/playtest/game-events.ts` — pure fact → telemetry mappers (tests need no DOM).

### Event table

| Event | Trigger (exact point) | Payload |
| --- | --- | --- |
| `quest_offer` | `showQuestTalk` when `TalkOutcome.offer` (new quest handed over) or when a choice step lays out options | `{ npc, quest, detail: title, zone, x, y }` |
| `quest_accept` | immediately after `quest_offer` for a hand-over (offer is the accept in Thornvael) | same |
| `quest_step` | reminder/turn-in that does not complete the quest | same |
| `quest_complete` | turn-in where `steppedQuests.isCompleted()` is true (plus the existing advance-path events at `main.ts` ~5086) | same |
| `damage_taken` | `updateGothicHud` sees the hero's HP drop (`lastHeroHp > hp`), aggregated per source over 250 ms, flushed each frame | `{ value: amount, detail: "melee x3", zone, x, y }`; source = nearest living foe within 6 tiles (`DEFS[kind].ranged ? "missile" : "melee"`), else `hazard` |
| `shop_buy` | a settled `TownUi` deal with `goldDelta !== 0` (`onTrade` ctx hook) or `playtestBuyItems` success | `{ value: price, detail: "item=<id> qty=1 price=<p>", zone, x, y }` |
| `shop_sell` | same deal, sell lines / `playtestSellItems` success | same shape |
| `loot` | existing `fx` type 14 pickup (`el === 0`), payload enriched | `{ value: itemId, detail: "<name> · <rarity>", zone, x, y }` |
| `escort_failed` (bonus) | tether grace expired and the step reset | `{ quest, detail: target, zone, x, y }` |

No duplicates: quest lines are produced by one pure function returning a single path per
conversation; shop lines come from the settled deal only (not per frame/render); damage is
bucketed per source per 250 ms.

### Tests — `tests/playtest-telemetry.test.ts` (+4)

Fake headless sim + `Telemetry`: one hand-over → exactly one `quest_offer` and one
`quest_accept`, a reminder adds a single `quest_step`; one trade → exactly one `shop_buy`
and one `shop_sell` with the real prices; three hits in 240 ms → one bucket (amount 30,
hits 3), separate source own window, post-window hit closes the old bucket and opens a new
one; bucket → exactly one `damage_taken` payload.

## Verification (worktree)

* `npx tsc --noEmit` and `npx tsc --noEmit -p tsconfig.sw.json` — clean.
* `npx vitest run quest escort telemetry playtest town` — **28 files, 237 tests passed**
  (includes the 9 new escort tests and 4 new telemetry tests).
* `@biomejs/biome@2.6.8 lint --reporter=summary` — **0 errors**; 355 warnings/infos,
  all pre-existing (none introduced by the new modules; new files contribute 0 errors).
* `npm run check:repo` — passed (4920 files).
* `npm run build` not run, per instructions; `src/render.ts` untouched.

## Left out / known limits

* `resetEscorts` is in-memory only: reloading a save re-arms a failed escort (the
  armed flag already worked that way before this change). Persisting it would need a
  save-format change.
* The escorted NPC has no sim body: the tether is a trail position derived from the hero,
  so "the NPC re-appears at the giver" is represented by the talk-to-giver pickup, and the
  leash distance is the hero↔trail gap, not a path length around obstacles.
* `damage_taken` source kind is a proximity/heuristic classification (nearest foe ≤ 6
  tiles and `DEFS[].ranged`), not the literal attacker; DoT/traps report `hazard`.
* `loot` has no source unit kind: ground/chest drops do not carry the killer in `fx`
  type 14, so the payload is item id + name + rarity only.
