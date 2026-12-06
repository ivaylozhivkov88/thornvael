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

`scatterFoes` is not optional ambience for clearance: the scattered packs carry
the zone's group, and `phaseInGroup(1002)` wakes all of them on entry. A big
m01 zone therefore holds ~60+ living foes (e.g. outskirts 67 at entry), which is
the documented `FOES_PER_1000 = 3` density (A1-53). Clearing a whole zone is
~15–20 minutes of fighting for the bot; m01's six zones are a long act.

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

## Run 8 (10 min, port 5220, `.planning/playtest/act1-run8`)

- Quests: **3 accepted, 2 completed** (was 0/0/0); `sq49` and `sq59` offered,
  accepted and turned in; `sq65` accepted. Hub trips work.
- Boss packs: phase-in triggers fired, but the bot never attacked a boss
  (`boss starts: 0`) — optional content, and it prioritised quests/zones.
- Zones: `m01-outskirts` reached 21 kills of ~67 living own-group foes in the
  time spent there; 0 game `zone_clear`. Not a logic failure — short run, real
  garrison, driver used to give up at 3. Fixed in `25948f2`.
- 7 `sweep_unreachable`, 0 stalls, 0 deaths.


- `npx vitest run` targeted: `act1-zone-clear`, `act1-quest-offers`,
  `playtest-flow`, plus quest/adapter/playtest suites — all green.
- `npm run typecheck`, `node tools/check-repo.mjs` — clean.
- Biome lint on touched files: no new warnings (8 pre-existing
  `useOptionalChain` warnings on untouched lines).
