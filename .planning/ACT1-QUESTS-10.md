# Act I — 10 side quests (design freeze 2026-12-05)

Goal: exactly **10** Act I side quests, one per playable region, each a different
verb, and each completable by a human player *and* by `tools/playtest-drive.mjs`.

## Rules
- Keep the ids `sq49-rusted-toll-chain` … `sq58-weir-pike-heads` (they are the
  ids wired into `field-npcs.json`, `map1-border-fords.map.json` and the wiki).
- Remove every other `act: 1` side quest from the shipped content
  (`sq01…sq06`, `sq25…sq28`, `sq-m07-frozen-survey`, `sq-m10-dwarven-paychest`)
  and every reference to them (npc-dialogues, quest-specs, map quest nodes,
  wiki lore, tests). Act II/III quests stay untouched.
- Allowed triggers only (already implemented in `src/sidequests.ts`):
  `talk_npc`, `kill_count`, `collect_item`, `escort_safe`, `dialogue_choice`.
  No new trigger types.
- Every quest: giver is an NPC that actually stands in the region (field NPCs
  from `public/data/content/field-npcs.json` or a town NPC for the town-adjacent
  ones), 2–4 steps, a reward that is not only gold+xp where possible (unique,
  unlock, discount), and a twist that changes a later mission or price.

## The ten

| id | region | verb | shape |
|---|---|---|---|
| sq49 | m01-outskirts | kill | 12 briar-hound, then report (intro quest, unchanged id) |
| sq50 | m01-willows | escort | escort Pell through the willow sink and back alive |
| sq51 | m03 | collect | 4 muster-rolls from the ravenwatch cellar (kills guard the drop) |
| sq52 | m05 | kill | cinder shaman, then light the post (talk after) |
| sq53 | m06 | choice | the mill ledger: burn it or sell it — changes m09 prices |
| sq54 | m07 | escort | bring the surveyor's theodolite down the gorge |
| sq55 | m08 | kill | 8 quill fiends at the bluff, then plant stakes (talk) |
| sq56 | m04 | collect | 6 slag chunks from the vitrified kilns |
| sq57 | m09 | kill | 3 gloom-stag elites in the turnip field, choice on the pay-disks |
| sq58 | m01-ford | kill | 2 rootbound at the weir, then salvage pike-heads (talk) |

## Completion contract
- The bot can finish `kill_count` and `talk_npc` today.
- `collect_item` needs ground loot to be visible to the bot and pickable by
  walking onto it — that is being added on the driver side; a collect quest must
  drop its item at a fixed, walkable spot inside the region.
- `escort_safe` must be completable without the bot pathing into a wall: the
  escorted NPC walks on roads only and the doom clock is generous (>= 6 min).
- `dialogue_choice` must be a single click on a visible option, no typing.

## Acceptance
- `npm run validate` OK with 10 act-1 quests (and the unchanged act 2/3 counts).
- `npx tsc --noEmit`, full `npx vitest run`, `npm run check:repo`, `npm run build` clean.
- No test weakened or deleted to make this pass; tests that asserted the removed
  quests are rewritten against the new ten.
