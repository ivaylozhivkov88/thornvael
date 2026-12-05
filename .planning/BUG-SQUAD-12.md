# BUG: Squad shows 12 (hero + 11 Lv1 mercenaries) in the Act I m01 save

Status: fixed, verified, committed locally (no push).
Date: 2026-12-05
Base: `main` @ `ce32c93`

## Symptom

The live campaign save on `act1-world` (`?mission=act1-world&campaign=m01-blood-at-the-ford`)
showed **Squad (12)**: the hero plus eleven Lv 1 mercenaries, although the tavern design allows
one hired mercenary. The extra units followed the hero between nodes and were even selectable.

## Reproduction

Deterministic loop (now encoded in `tests/party-squad.test.ts`):

1. Start `act1-world`, create the hero, enter the Thornwick tavern and hire one mercenary.
2. `extractCarryover` → the hired merc is in `carry.mercs`.
3. Start a fresh `act1-world`, `applyCarryover` places that merc into one of the 18 reserve slots.
4. Enter the tavern again. **Before the fix** the hire succeeded, because the cap only counted
   units listed in the town's `def.mercs` and in `town.mercenaries`; the carried merc was in a
   reserve slot and was invisible to that check.
5. Repeat steps 2–4: the squad grew by exactly one mercenary per town visit (1 → 2 → … → 12).

The old probe also confirmed that walking every m01 zone does not reveal any team-0 reserve unit
and that `phaseInGroup` is not involved, so the growth came from repeated hiring, not from zones.

## Root cause

`src/sim/town.ts`, `case 'hire'` (pre-fix lines 823–829):

```ts
const activeMercs = (rt.def.mercs ?? []).filter((o) => o !== m && sim.hidden[o.unit] === 0 && ...);
const carriedMercs = (st.mercenaries ?? []).filter((rec) => !rec.fallen && ...);
if (activeMercs.length >= 1 || carriedMercs.length >= 1) refuse(sim, Why.Busy);
```

`applyCarryover` (`src/carryover.ts`) places carried mercenaries into hidden reserve slots and
does not restore `town.mercenaries`; those units are neither a tavern offer nor a current-town
record, so the 1-merc cap never saw them. Every node transition therefore allowed one more hire.

`extractCarryover` then counted **every** visible team-0 unit (`src/carryover.ts`, pre-fix lines
35–38), so each extra hire was written back into the campaign record and reapplied next mission:
a self-sustaining growth loop.

The HUD simply reported what the sim contained (`extractSquadMembers` → `Squad (N)`) and `army()`
counted all visible team-0 units, so the bogus squad became visible immediately.

## Fix

### Party is an explicit notion (`src/party.ts`, new)

- `MERC_CAP = 1` — the final design decision.
- `partyMercIds(sim)` — the hero is handled separately; a mercenary counts only if the mission
  authored it as party: a dormant team-0 reserve/tavern slot, or a team-0 `vip` ally that the
  script hands over (e.g. the fen scout). Ambient bodies a map simply starts with (Alder Bridge
  soldiers, unused act2-world hero placeholders) no longer count. Sims with no authored party
  anchors (synthetic test sims, maps whose dormant units are enemies) fall back to the previous
  “all living team-0” rule, so nothing outside the campaign changes behaviour.
- `capMercs(ids, cap)` — keeps at most `cap` mercenaries.

### Cap now includes carried mercenaries (`src/sim/town.ts`)

`hire` and `revive` count `partyMercIds(sim)` instead of only tavern offers/records, so a carried
mercenary blocks a second hire. The cap remains **1**.

### Honest UI and army counter (`src/main.ts`, `src/ui/squad-bar.ts`)

- `extractSquadMembers` now uses `partyMercIds` and accepts `maxMercs`.
- `refreshPortraits` passes `maxMercs: MERC_CAP`, so the squad bar renders hero + at most one
  mercenary and the label reads `Squad (1–2)`, never `Squad (12)`.
- `army()` and `squadAllyIds()` use the same party list and cap.
- Generic callers (tests, other modes) keep the previous behaviour because `maxMercs` is opt-in.

### Old saves self-heal (`src/flow.ts`, `src/save.ts`)

Both campaign-record and save-file boundaries clamp `carry.mercs` to `MERC_CAP`:
`parseRecord` and `campaignSnapshot`. Extras are trimmed rather than carried into the next
mission. The legacy “applyCarryover can place a full 18-merc squad” capability is untouched —
`applyCarryover` still fills all 18 reserve slots when given 18 mercs; only the read boundary
drops accidental extras.

## Mercenary cap

The cap stays **1 mercenary** (Hero + 1 Mercenary); this is the final decision. No balance,
tavern, CSS or unrelated files were changed. `style.css` and `virtualstick.ts` show unrelated
working-tree modifications from another task and were deliberately left out of this commit.

## Test evidence

```
npx tsc --noEmit
→ no output (clean)

npx vitest run tests/party-squad.test.ts --reporter=verbose
→ 4 passed
  ✓ counts only the hero after sweeping every m01 zone of the Act I world
  ✓ never treats a mission's ambient allies as party or carryover mercenaries
  ✓ does not hire a second mercenary while a carried mercenary holds the slot
  ✓ trims extra mercenaries from a campaign record on read

npx vitest run tests/campaign-act1.test.ts tests/campaign-act2.test.ts \
  tests/party-squad.test.ts tests/squad-bar.test.ts tests/campaign.test.ts \
  tests/chapter1.test.ts tests/campaign-holdings-integration.test.ts \
  tests/merc-follow.test.ts tests/save.test.ts tests/flow.test.ts \
  tests/savebackup.test.ts --reporter=dot
→ 11 files passed, 101 tests passed / 101

npx vitest run --reporter=dot
→ 220 files passed, 1703 tests passed, 1 skipped, 221 files total
  3 failures in tests/nightmare-hell.test.ts:
  "ReferenceError: window is not defined" (VirtualStick / jsdom environment) —
  unrelated to this fix and reproducible from the untouched, unrelated
  src/virtualstick.ts working-tree change.
```

The 18-slot assertions in `tests/campaign-act1.test.ts` and the full 18-merc
`extractCarryover`/`applyCarryover` round-trip in `tests/campaign-act2.test.ts` still pass
unchanged.

## Files changed

- `src/party.ts` (new)
- `src/carryover.ts`
- `src/sim/town.ts`
- `src/ui/squad-bar.ts`
- `src/main.ts`
- `src/flow.ts`
- `src/save.ts`
- `tests/party-squad.test.ts` (new)

## Does the player's existing save self-heal?

Yes. On the next load the campaign record (or autosave) is read through `parseRecord` /
`campaignSnapshot`, which trims `carry.mercs` to one mercenary. The squad bar then shows the hero
plus one mercenary, the tavern refuses further hires while that mercenary is present, and only one
mercenary is carried into the next mission.
