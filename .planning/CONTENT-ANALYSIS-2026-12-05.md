# Content analysis — 2026-12-05

Read-only audit of `public/data/content/*` plus `src/worlds/act1-world.map.json`.
Quest numbers for Act I are the pre-redesign state (the 10-quest rewrite was in
flight while this ran).

## Inventory

| System | Count | Notes |
|---|---|---|
| Side quests | 112 | act 1: 22 · act 2: 23 · act 3: 34 · act 4: 33 |
| NPC dialogue nodes | 219 | 25 NPCs, every node has `choices`, avg 23 words |
| Bestiary entries | 105 | `monster-codex` 45 + `bestiary-extra` 60 |
| Unique items | 134 | 38 + 48 + 48 |
| Base items | 160 | exactly 32 per tier, 1–5 |
| Missions | 46 | texts, hints and radio all present |
| Achievement triggers | 451 | 44 achievement defs + kill achievements |
| Lore books | 60 | 15 per act |
| Codex entries | 82 | |
| Map locations | 130 | 50 + 40 + 40 |
| Region flavour | 40 | |
| Ambient objects | 120 | |
| Random events | 60 | |
| Town barks | 192 | |
| Skill tree nodes | 96 | 12 trees × 8 (3 per class) |
| Spell texts | 114 | |
| Act I map | 844×650 | 17 zones, 441 units, 9 waypoints, 37 shrines, 3621 objects |

## Findings

### 1. Act I quests were one verb repeated (P1 — being fixed)
22 quests, 94 steps: `talk` in 22/22, `kill` in 21, `fetch` in 20, `choice` in 3,
`escort` in 2. Acts 2–4 use a different schema (objectives only, no `steps`), so
this monotony is specific to the act that is actually playable.

### 2. `zone.units` metadata is stale (P2 — driver patched, content should be)
The map's per-zone `units` field disagrees with the units actually standing
there: `m01-outskirts` declares **3** and holds **14**; `town` declares 0 and
holds 23 friendly NPCs. Everything else matches. Anything that budgets by the
declared number (spawn pacing, clear thresholds, tooling) is wrong for the first
zone a player sees.

### 3. 14 enemies stand on unreachable tiles (P3)
BFS over terrain + objects from each zone's doors:

| Zone | Unreachable |
|---|---|
| m01-willows | 7 (x≈280, y≈53; x≈366–372, y≈133–137) |
| m01-bluff | 3 (x≈610–614, y≈492–496) |
| m02 | 4 (x≈320–326, y≈409–412) |

A zone can therefore never be 100% cleared, in playtest or by a player who
insists on the last kill.

### 4. `achievement-triggers-2.json` is 42% non-triggers (P3)
158 records: 66 valid triggers, plus 46 mission-radio records, 22 codex entries
and 24 quest records. The loader filters them out (`isSupportedAchievementTrigger`)
and a test pins that behaviour, so nothing breaks — but the batch is confusing
and 92 records are dead weight in a file named "triggers".

### 5. 96 of 134 uniques carry no act tag (P3)
`uniques.json` uses `act`, the two later batches omit it. Act I lists only 11
uniques, so an act-aware drop table sees almost nothing for acts 2–4.

### 6. Dialogue depth is thin per NPC (P3)
219 nodes / 25 NPCs ≈ 9 nodes each, but seven NPCs have exactly one node and are
not present in `npcs.json` (`npc-aldric-bailiff`, `npc-elowen-scholar`,
`npc-toren-master`, `npc-vance-marshal`, `npc-veyra-marshal`,
`npc-elda-weaponsmith`, `npc-orla-archivist`). `validate` accepts them, so they
are likely act 2–3 cast referenced early — worth confirming they can be met.

### 7. Mid-fight writing is concentrated in one trigger (P3)
Mission milestones: `first_contact` 43, `objective_halfway` 35, `last_stand` 31,
`low_morale` 19, `reinforcements` 9, `half_enemies_dead` **2**. The middle of a
fight is almost never voiced; 41 of 46 missions only speak at the start and the
end.

### 8. Items are flat per tier (P4)
160 base items = 32 per tier, but slots are lopsided: weapon 40, consumable 30,
ring/amulet 15, every armour slot exactly 10. Every tier gets the same shape, so
itemisation cannot express "act 1 has no amulets yet".

## Suggested order
1. Finish the Act I 10-quest rewrite (in flight).
2. Regenerate `zone.units` from the map builder, and move the 14 stranded units
   onto walkable tiles (one-line fixes in the generator, not hand edits).
3. Split `achievement-triggers-2.json` into its three real payloads.
4. Add `act` to the later unique batches.
5. Write 5–8 `half_enemies_dead` beats for the missions that lack them.
