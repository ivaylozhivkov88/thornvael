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

`tools/playtest-brain.mjs` gains `authoredGarrisonByZone(units, zones)` — the
same rule as the game: hostile unit, inside the zone rectangle, and
`unit.group === zone.group`. The driver's local-clear heuristic previously
counted every team-1 unit in the rectangle, so `m01-ford` read 19 (15 authored
garrison + 4 dormant bosses) and demanded 16 kills from 15 units — impossible.

The 80 % rule is now `min(garrison, max(4, ceil(garrison * 0.8)))`, so a
3-unit zone (`m01-outskirts`) is never asked for 4 kills. `scatterFoes` still
adds extra units to each group at session start, so the game's true clearance
is larger; the driver figure is an explicit playtest approximation, documented
in the test.

Sweeps also drop a pack goal after 18 s without 1.5 tiles of progress and emit
`sweep_unreachable`, so one walled-off pack can no longer stall a zone.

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

## Verification

- `npx vitest run` targeted: `act1-zone-clear`, `act1-quest-offers`,
  `playtest-flow`, plus quest/adapter/playtest suites — all green.
- `npm run typecheck`, `node tools/check-repo.mjs` — clean.
- Biome lint on touched files: no new warnings (8 pre-existing
  `useOptionalChain` warnings on untouched lines).
