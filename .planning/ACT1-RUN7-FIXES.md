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
