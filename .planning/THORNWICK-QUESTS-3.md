# Thornwick hub quests (3) — design freeze 2026-12-05

Act I now has 10 field quests (`sq49`–`sq58`). The hub gets its own three,
because a town with no work is a menu. Total Act I: **13**.

Everything below must agree with the text already shipped:
`book-thornwick-gate-ledger` (two pence missing from the toll chest, key held
at compline), the eight new barks (doubled outer-gate toll, forty missing
bushels in the bailiff's cellar, ford-refugees cleared off the gate steps,
Garrick's pike order, Hobb's coal and iron prices, Marta's granary dare,
the unclaimed coffins held for audit), and the mission text for
`m01-blood-at-the-ford`.

## Free givers in the hub

Already bound: Garrick (sq51), Marta (sq56), Hobb (sq57), tollkeeper (sq58),
ashbrook watchman (sq49), willow deserter (sq50), bridge tinker (sq52),
greywood sawyer (sq53), surveyor Hal (sq54), alder ferryman (sq55).

Free, standing in Thornwick: `field-border-peddler`, `field-ravenwatch-runner`,
`npc-fenwick-ferryman`, `field-cairn-pilgrim`, `field-fen-peatcutter`,
`field-ford-herbalist`.

## 1. Two Pence Short — `field-border-peddler` — kill + choice

The peddler's salt was seized at the gate and his strongbox scattered when the
hounds broke the tollhouse door. The chest came up two pence short and the
bailiff will hang someone for it.

- **talk** peddler: he wants the hounds that scattered his box put down, and
  whatever coin they swallowed back.
- **kill_count `briar-hound` × 6** (10 stand in m01-willows, 5 in the granary —
  reachable, and the same pack that overran the tollhouse).
- **dialogue_choice** back at the peddler: 3 options
  1. *Hand the purse to Garrick.* → `flag_toll_restored` — the audit closes
     clean; Hobb and Marta sell at normal price and the gate guard barks
     friendly in `m03`.
  2. *Give it to the ford-refugees.* → `flag_refugees_paid` — no gold reward,
     double XP; the temple and the priest barks acknowledge it, and refugees
     appear as allies in `m07`.
  3. *Keep it.* → `flag_toll_kept` — 140 gold instead of 60; the bailiff's
     audit barks turn hostile in `m03` and the tollhouse door stays shut.
- Reward: 60 gold + 180 xp (branch 3: 140 gold), plus one of the existing
  act-1 uniques already themed to the tollhouse
  (`uniq-tollkeeper-bill` if free, else a new one).

## 2. Iron for the Muster — `field-ravenwatch-runner` — talk chain + choice

Garrick wants every pike re-hafted before the bailiff rides out; Hobb says iron
does not grow on the weir stones. The runner is caught between them.

- **talk** runner: he cannot go back to the muster empty-handed.
- **talk_npc `npc-hobb-smith`**: Hobb's price is 90 gold for the strapping, or
  the bailiff's stock, or nothing.
- **dialogue_choice** at Hobb: 3 options
  1. *Pay the 90 gold.* → `flag_hobb_paid` — shop prices drop 10% for the rest
     of Act I; you lose 90 gold.
  2. *Break the bailiff's audit store.* → `flag_bailiff_robbed` — free iron,
     but the audit in `m03` knows your face: patrols are hostile on sight and
     the peddler's line about the missing bushels changes.
  3. *Promise Hobb first pick of the next salvage.* → `flag_hobb_favour` —
     no cost now, but the next mission's unique goes to Hobb unless you pay
     120 gold at turn-in (a debt, tracked as a flag).
- **talk** runner: he takes the answer back to the muster.
- Reward: 200 xp + 80 gold, and the price/flag consequence above.

## 3. See Them Past the Stakes — `npc-fenwick-ferryman` — escort

The ferry is seized for the bailiff's audit, so the ford-refugee family has to
walk. Fenwick will not leave his punt; he asks you to see them to the weir.

- **talk** Fenwick: the north postern closes at second bell.
- **escort_safe** `field-ford-herbalist` (the family's guide) — completes when
  the hero reaches a safe waypoint outside town with the escort armed; the
  mechanism already exists (`SteppedQuestAdapter.onLeaveSafeZone`).
- **talk** Fenwick, back in the hub: he owes you a crossing.
- Reward: 240 xp + 70 gold + `flag_ferry_rights` (free crossing, i.e. the
  western weir waypoint opens for the player without paying Fenwick's toll).

## Implementation notes

- Step kinds allowed: `talk`, `kill`, `choice`, `escort` only. **No
  `collect_item`** — the shipped collect refs (`sq51` "Ring of the Scribe",
  `sq56`) do not resolve to obtainable items and the bot cannot pick loot off
  the ground yet (defect D-06). A town quest must not repeat that mistake.
- Kill refs must be real families present in quantity: `briar-hound` (10 in
  m01-willows, 5 in m01-granary), `thorn-boar` (8 in m08, 3 in m06/m07).
  Generic packs without a `family` field never count — do not use them.
- Each quest needs dialogue nodes for the giver (before/during/after) wired the
  same way as the ten field quests, and `quest-specs.json` entries with the
  same objective wording style.
- Rewards: every item id must exist in `public/data/content/uniques*.json`
  (or be omitted). Do not invent item ids.
- Flags must be read somewhere or documented as reserved for the m03 barks; a
  flag nothing reads is dead weight.

## Tests to update

`tests/quest-content-gate.test.ts` asserts 10 Act I quests — it must become 13.
`tests/act1-quests.test.ts`, `tests/act1-book-givers.test.ts`,
`tests/town-dialogue-nodes.test.ts` and `tests/sidequests-*` may encode the ten;
extend them, never weaken them. Add one test that the hub set is exactly these
three ids, that their steps use only the four kinds above, and that every kill
ref is a family that actually appears in `act1-world.map.json` at least `count`
times.
