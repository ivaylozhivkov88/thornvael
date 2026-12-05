# A-13 result — opening-zone content enrichment + dead pack wiring

Branch: `queue/a13-enrich` (worktree `tv-enrich`, base `8680e28`)
Scope: `m01-outskirts`, `m01-willows`, `m01-ford`, `m01-granary`. No changes to
`m01-bluff`, `m01-warcamp`, later zones, `src/render.ts`, zone ids, story path or
the mercenary cap.

## 1. Wiring: the three dead packs now load at runtime

Before this pass `random-events.json`, `map-locations-*.json` and
`enemy-barks.json` shipped with no consumer (`lore-books.json` was also indexed
only by wiki/tooling readers). All four are now fetched once at boot and indexed
by zone.

| Pack | Status before | Consumer added | Hook |
|---|---|---|---|
| `random-events.json` (60 → 64) | dead: no importer | `src/zone-content.ts` `buildZoneContent`/`loadZoneContent` | `src/main.ts:5000` boot load; `showZoneEvent()` at zone arrival `src/main.ts:5483` |
| `map-locations-2.json` (40 → 44) | dead: no importer | same | `zoneArrivalLines()` `src/main.ts:5014`, called at `src/main.ts:5478` |
| `map-locations-3.json` (40) | dead: no importer | same (merged with `-2`) | same |
| `enemy-barks.json` (85 → 89) | dead: no importer | same | `eliteBarks()` `src/main.ts:5074`, called per frame `src/main.ts:5485` |
| `lore-books.json` (61 → 65) | reader-only (wiki) | same | `zoneArrivalLines()` lore line |

Binding mechanism: a new optional `zone` field on random events and map
locations (`found_in` for books). Records without it are ignored, so every
existing consumer is unaffected. The loader never throws and returns an empty
index until the fetch settles, so gameplay never waits on the network.

`src/zone-barks.ts` adds two shipped entry lines per zone (text only), appended
to the existing `zonebanner` arrival banner behind a one-shot `Set`, so they read
once per zone per run like the existing `cityQuestBarks`.

Runtime behaviour:

- Zone entry: banner = zone lore + city-quest barks + 2 zone barks + first
  undiscovered location line + first undiscovered lore-book line.
- Zone entry: the zone's bound random event opens as a choice panel once; each
  choice applies `gold`/`xp`/`hp`/`item`/`flag` through the existing economy
  primitives (`addHeroXp`, `addItem`, `itemId`) and logs `zone_event` telemetry.
- Elite combat: a super-unique `aggro` bark fires when it comes within 9 tiles,
  a `hurt` bark when it drops below 50% HP, both once per unit.

## 2. Six-point table per zone

Line numbers are in the working tree at commit time; JSON ids are stable.

| Point | `m01-outskirts` | `m01-willows` | `m01-ford` | `m01-granary` |
|---|---|---|---|---|
| **1. Signature quest** (new verb) | `sq62-kiln-row-reliquary` — `collect_item` (×2) + talk, giver `field-cairn-pilgrim` (`side-quests-3.json:1538`) | `sq63-peat-cut-hounds` — `kill_count`, giver `field-fen-peatcutter` (`side-quests-3.json:1616`) | `sq64-pilgrim-past-the-ford` — `escort_safe`, giver `field-ford-herbalist` (`side-quests-3.json:1681`) | `sq65-tithe-vault-seals` — `dialogue_choice` (2 branches), giver `field-foreman-durn` (`side-quests-3.json:1745`) |
| **2. Bound random event** | `evt-outskirts-kiln-row` (`random-events.json:1484`, zone `m01-outskirts`) | `evt-willows-sunk-chapel` (`:1509`) | `evt-ford-levy-barge` (`:1534`) | `evt-granary-sealed-cache` (`:1559`) |
| **3. Named elite pack + spot** | `volt-stalker-krazak`, tile 190,30, tier 2, +3 briar-hounds (`act1-world.map.json:83884`) | `frostquill-skara`, tile 300,250, tier 2, +3 quill-fiends (`:83933`) | `pyre-chanter-malgath`, tile 500,350, tier 3, +3 cinderlings (`:83982`) | `bramblefist-oakhulk`, tile 790,40, tier 3, +3 rootbound (`:84031`) |
| **4. Lore find** | `book-outskirts-kiln-tally` (`lore-books.json:491`, `found_in: m01-outskirts`) + `loc-outskirts-kiln-row` (`map-locations-2.json:323`, wiki `loc-outskirts-kiln-row`) | `book-willows-chapel-litany` (`:499`) + `loc-willows-sunk-chapel` (`:332`) | `book-ford-barge-manifest` (`:507`) + `loc-ford-levy-barge` (`:341`) | `book-granary-vault-seal` (`:515`) + `loc-granary-tithe-vault` (`:350`) |
| **5. Barks** (entry + mid-fight) | 2 entry lines (`src/zone-barks.ts`) + elite aggro/hurt (`enemy-barks.json:1363`) | 2 entry lines + `enemy-barks.json:1377` | 2 entry lines + `enemy-barks.json:1405` | 2 entry lines + `enemy-barks.json:1391` |
| **6. Regional unique** (act 1) | `uniq-briar-stalker-hood` (existing, now quest reward) | `uniq-willow-snare-bow` (existing, now quest reward) | `uniq-ford-wader-greaves` (existing, now quest reward) | `uniq-granary-tithe-seal` — new, tier 1, base `Ring of Valor` (`uniques-3.json:738`) |

Quest dialogue states: 12 nodes in `npc-dialogues.json` (`quest_before` /
`quest_during` / `quest_after` × 4 givers, first at `:4158`), each bound by
`quest_id` + `quest_state`.

Quest chain: `sq62` → `sq63` → `sq64` → `sq65` via `unlocks_after`, so each new
verb is introduced in the zone the player reaches next.

Elite safety: hand-placed units use the map's own tier (2/2/3/3), not the
super-unique definition's 4/5, because `CombatState` initialises from
`unit.tier`. Worst observed hit ≈42 vs a ~120 HP level-4 hero — no one-shots.
All four leaders are `vip: true` + `bossMods`, so `scatterFoes` (skips
`vip`/`bossMods` packs) and `applyDynamicSessionRespawn` (skips `vip`) leave
them in place. Spawn tiles were verified walkable and connected from the
collision layer and all are ≥7 tiles from any other unit.

Map doc validation: `family` accepts super-unique ids, `bossMods` are all in
`BOSS_MOD_IDS`, no duplicate tile, unit counts stay under the 300 active / 768
total caps.

## 3. Skips and caveats

- **No points skipped.** All six apply to all four zones; no pack shape forced a
  half-wiring.
- `map-locations-*` have no world coordinates, so they are surfaced as
  zone-entry discovery text (banner), not minimap POIs. Adding real POIs would
  mean inventing coordinates; the pack is wired and reachable as shipped.
- `random-events.trigger` is flavour only (no trigger engine), so binding uses
  the new `zone` field rather than `trigger`.
- Zone clear: `clearedZoneIds` / `zoneGarrison` treat any visible team-1 unit
  whose spawn tile lies in a zone rect as that zone's garrison (they ignore
  `pack`/`group`). The four elites therefore count toward `zone_clear` once
  revealed. Accepted: they sit off the main path and are optional, and the
  zone-clear tests wipe by the same rule so assertions are unchanged.
- `respawn.ts` can additionally spawn one of the four Act I super-uniques onto
  an ordinary pack. A run can therefore show a duplicate name of a hand-placed
  elite. Cosmetic only; no state or balance impact.
- Test count updates (13 → 17 Act I quests) were mechanical: `act1-quests`,
  `act1-economy`, `act1-quests-integration`, `quest-content-gate`,
  `quest-validate`, `sidequests-adapter`, `sidequests-runtime`.
- New quest XP was held to 100–115 each so the Act I full-clear total stays
  under the level-9 threshold used by `tests/act1-xp.test.ts`
  (13,050 vs 14,230 cap); quest gold stays in the 1,380–1,430 band.

## 4. Verification

| Command | Result |
|---|---|
| `npx tsc --noEmit` | clean |
| `npx tsc --noEmit -p tsconfig.sw.json` | clean |
| `npx vitest run` — contract suites (`act1-quests`, `act1-economy`, `act1-xp`, `quest-content-gate`, `quest-validate`, `sidequests-adapter`, `sidequests-runtime`, `act1-world`, `act1-zone-clear`, `world-zones`, `act1-wiki`, `thornwick-content`, `mission-rewards`, `uniques-act`, `p2-boss-encounters`, `zone-content`) | 17 files, 213 tests passed |
| `npx vitest run` — extended `map\|world\|zone\|campaign\|content\|unique\|lore\|event\|bark` set (46 files incl. `world-zones`, `zone-content`, `act1-maps-reachable`, campaigns, macro maps) | 46 files, 411 tests passed |
| `npm run validate` | `validate-all: OK (107 quests, 248 dialogues, all maps/wiki/act2/act3 valid)` |
| `npm run check:repo` | `Repo check passed (4922 files)` |
| `npx --yes @biomejs/biome@2.6.8 lint --reporter=summary` | **0 errors** (352 warnings, 99 infos — the repo's existing baseline) |
| `npm run build` | not run, per contract |

New test file `tests/zone-content.test.ts` (6 tests) asserts every opening zone
has a bound event, a discoverable location, a lore book and two entry barks; that
the four elite barks are keyed by their super-unique ids; and that every event
effect only uses `gold`/`xp`/`hp`/`item`/`flag` with resolvable item names.

## 5. Files changed

```
public/data/content/enemy-barks.json      +56
public/data/content/lore-books.json       +32
public/data/content/map-locations-2.json  +36
public/data/content/npc-dialogues.json   +188
public/data/content/random-events.json    +99
public/data/content/side-quests-3.json   +296
public/data/content/uniques-3.json        +15
src/main.ts                              +123/-1
src/wiki/data/lore.json                    (1 line, +4 entries)
src/worlds/act1-world.map.json           +197
src/zone-barks.ts                         new (50)
src/zone-content.ts                       new (149)
tests/zone-content.test.ts                new (6 tests)
tests/act1-economy.test.ts / act1-quests.test.ts /
act1-quests-integration.test.ts / quest-content-gate.test.ts /
quest-validate.test.ts / sidequests-adapter.test.ts /
sidequests-runtime.test.ts                13→17 count updates
```

Throwaway `tools/tmp-*.mjs` scripts were deleted before commit.
