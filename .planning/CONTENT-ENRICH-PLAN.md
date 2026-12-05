# Content enrichment — town by town

Working order (2026-12-05): one region at a time, Thornwick first.

## Pass contract — every region gets all six

1. **Signature side quest** — a distinct verb from its neighbours
   (`kill_count` / `collect_item` / `escort_safe` / `dialogue_choice` / `talk_npc`).
2. **Random event** bound to the region (today 60 exist, **0** are bound to a zone).
3. **Named elite pack** — a `super-unique` with a spawn spot, not a fatter unit.
4. **Lore find** — one lore book or codex entry that is discoverable there.
5. **2–3 barks** — on entry and at half the fight.
6. **One regional unique** — themed to the place, `act: 1`.

Done when: `npm run validate` + `npx tsc --noEmit` + the region's tests are green,
and the new content is reachable (path/chest/NPC exists in the map or town).

## Wiring first — 18 content packs are shipped but never loaded

`git grep` over `src/**` shows these JSON packs are referenced by **no runtime code**
(some by tests/tools only):

| Pack | Records | Consumer today |
|---|---|---|
| `random-events` | 60 | none |
| `enemy-barks` | 85 | none |
| `skill-trees` | 96 | none |
| `crafting-recipes` | 70 | none |
| `gems-runes` | 33+25 | none |
| `map-locations` (+`-2`,`-3`) | 130 | none |
| `merc-backstories` | — | none |
| `class-progression` | — | none |
| `spells-new` | — | none (game reads `spells.json`) |
| `affixes-2` | — | none |
| `gear-prices`, `new-prices` | 129+112 | none |
| `field-npcs` | — | tests + wiki builder only |
| `base-items` | 160 | art tooling + wiki only (game reads `public/data/items.json`) |
| `heroes-8` | — | none |
| `act1-chronicle-names` | — | none |

Consequence: enrichment must be **wire-then-write**. Adding a 61st random event
to a file nothing reads changes nothing a player sees. Point 2 above therefore
means "bind and spawn", not "append JSON".

## Per-zone coverage (act I)

`–` = nothing of that kind exists for the zone.

| Zone | Name | Flavour | Lore | Events | Act-1 unique |
|---|---|---|---|---|---|
| town | Thornwick | rf-a1-02 | curfew decree | – | tollkeeper receipt |
| m01-outskirts | Thornwick Outskirts | – | – | – | briar-stalker cap |
| m01-willows | Whispering Willows | – | – | – | willow-creek string |
| m01-ford | Broad River Crossing | rf-a1-01 | toll daybook | **8** | wader greaves, punt-pole grips |
| m01-granary | Burned Granary | – | – | ashbrook ruin* | – |
| m01-bluff | High Bluff Ridge | – | – | – | – |
| m01-warcamp | Grok'tar's War-Camp | – | – | – | grok'tar warhorn |
| m02 | Whispers in the Fen | rf-a1-03* | boardwalk notice | courier corpse | fen-poacher yew |
| m03 | Nightfall at Ravenwatch | rf-a1-04 | relief roster | – | splinter of the bailey |
| m04 | Sunken Sanctum | rf-a1-05 | lien-roll | lead reliquary | candle of the sanctum |
| m05 | Lantern Passage | rf-a1-06 | almanac | gorge ambush | – |
| m06 | Greywood Supply | rf-a1-07 | haulage manifest | deserter camp, tar hermit | poacher recurve |
| m07 | Split Vanguard | – | dispatch | – | – |
| m08 | Alder Bridge | rf-a1-08 | survey notes | tinker wagon | alder-bridge pike |
| m09 | Ironhide Hunt | rf-a1-09 | spoor notes | – | – |
| m10 | Undervault Links | rf-a1-10 | drainage writ | – | canary cage helm |
| m11 | Ashbrook Retreat | – | steward letter | burned granary | Ashbrook breaker |

`*` flavour/event names the place but is not bound to the zone id.

Gaps: **7 zones with no flavour**, **3 with no lore**, **8 with no event**,
**4 with no unique**.

## Order

1. **Thornwick** (hub) — barks exist (66), needs: 1 signature quest, 1 event,
   1 elite, 1 lore find, 2–3 new barks, 1 unique, plus the town's own react lines.
2. Outskirts → Willows → Ford → Granary → Bluff → Warcamp (act 1 opener arc)
3. m02 Fen → m03 Ravenwatch → m04 Sanctum → m05 Lantern → m06 Greywood
4. m07 Split Vanguard → m08 Alder Bridge → m09 Ironhide → m10 Undervault → m11 Ashbrook

Between regions: run `validate` + the content tests; commit once per arc of 3–4
regions, not once per file.

## Rules

- No new trigger types; only the five implemented ones.
- Everything must be reachable by a human and by `tools/playtest-drive.mjs`.
- Never weaken a test; extend existing schema tests when a pack gains a field.
- Keep ids stable once shipped (wiki, maps and saves reference them).
