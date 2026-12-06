# Zone objectives — mixed quest rules for Act I

Requested by the owner on 2026-12-06:

> „направи произволни правила спрямо куеста, на някои да може да взимаш нещо примерно и без
> убийства като когато взимаш куест предмет или скрол, без да трябва да убиваш, на
> някои както убиваш пазача в храма за да пусне боздугана, размешай ги нещата“
>
> „това само по един водач не ми харесва, нека си има произволн champions, отделно нека си има по
> един super unique на зона ако искаш“

## Decisions

- **A zone is never „kill every enemy“.** That rule stays only for the Act I opening zone if at
  all; everywhere else the zone has one objective.
- **Champions stay random** — the existing `applyDynamicSessionRespawn` roll (1–3 champion packs,
  1–2 elite packs per wilderness zone) is kept as optional content/loot. They never gate a clear.
- **One named Super-Unique per zone**, deterministic, so a player can farm a known named boss.
  The act-wide random pool stays for wilderness packs outside the campaign path.
- Objectives mix three kinds so Act I does not feel like one long camp grind.

## Objective kinds

| kind    | Clear when                                            | Classic ARPG reference        |
| ------- | ----------------------------------------------------- | ----------------------------- |
| `fetch` | the quest item bag lying in the zone is picked up      | quest cube / old-tower scroll |
| `take`  | the zone's elite/champion dies **and** its quest drop is picked up | temple council → flail |
| `su`    | the zone's named Super-Unique dies                     | named hunt boss               |
| `boss`  | the zone boss dies (existing campaign bosses)          | act finale                    |

Zones with no objective keep the current rule (whole authored garrison) — that is now only the
town and any legacy map, not the Act I campaign zones.

## Zone table (Act I, 16 zones)

| zone            | kind   | objective                                                        |
| --------------- | ------ | ---------------------------------------------------------------- |
| `m01-outskirts` | take   | kill **Briar Matron** (elite), take the **Ford Ledger**            |
| `m01-willows`   | fetch  | recover the **Drowned Reliquary**                                  |
| `m01-ford`      | take   | kill **The Ford Warden** (elite), take the **River Seal**          |
| `m01-granary`   | fetch  | open the **Granary Strongbox**                                     |
| `m01-bluff`     | su     | kill the bluff's named Super-Unique                                |
| `m01-warcamp`   | boss   | kill Warlord Grok'tar                                              |
| `m02`           | fetch  | take the **Fen Lantern**                                           |
| `m03`           | take   | kill the **Bell-Warden** (elite), take the **Ravenwatch Key**      |
| `m04`           | fetch  | take the **Sunken Signet**                                         |
| `m05`           | fetch  | take the **Lantern Passage Scroll**                                |
| `m06`           | su     | kill the zone's named Super-Unique                                 |
| `m07`           | take   | kill the **Vanguard Captain** (elite), take the **Split Orders**    |
| `m08`           | fetch  | take the **Alder Bridge Ward**                                     |
| `m09`           | su     | kill the zone's named Super-Unique                                 |
| `m10`           | fetch  | take the **Undervault Seal**                                       |
| `m11`           | boss   | kill the final Act I boss                                          |

Five `fetch`, four `take`, three `su`, two `boss` + one `take` in the opening zone.

## Implementation

1. **Data** — `src/worlds/act1-world.map.json`, per zone:
   `objective: { kind, label, item?: number, x?: number, y?: number, unit?: number, su?: string }`.
   `units` indices are per world document, so `take`/`boss` objectives point at the unit index of the
   champion/boss that already exists in that zone's data.
2. **Quest items** — a handful of `Ik.Key` items (name, no stats, not sellable, `keep: true`) in the
   item catalog. A `fetch` objective spawns one bag at `(x, y)` when the zone is loaded and the hero
   does not already carry the item; `take` drops the item from the champion on death.
3. **Clear rule** — `clearedZoneIds()` in `src/world-zones.ts` consults the objective; the garrison
   rule is only the fallback. Champions, elites, super uniques from respawn and scattered packs never
   gate a clear.
4. **Deterministic Super-Unique** — assign one Act I Super-Unique id per `su` zone (from
   `src/sim/super-uniques.ts`, `encounterOnly` or not) by writing it as the unit's `family` with
   `vip: true` and its mods, the same way Grok'tar is placed today.
5. **UI** — the objective line in the quest tracker shows the `label` instead of „изчисти зоната“.
6. **Bot** — `tools/playtest-drive.mjs` reads the objective from `snapshot` and:
   - `fetch`: walks to the item, picks it up (no fighting required);
   - `take`: kills the marked elite, then picks up the drop;
   - `su` / `boss`: kills that unit;
   - champions are treated as normal targets (loot source), never as a clear condition.

## Tests

- Unit: `clearedZoneIds` per kind (fetch before/after pickup, take without the drop, su, boss, legacy
  garrison fallback).
- Unit: quest items are not sellable and are kept in the inventory snapshot.
- Bot: a 10-minute run through the first three zones shows one `fetch` cleared with zero kills in
  that zone and one `take` cleared after the elite's drop.
- `npm run check` + the Act I e2e suite must stay green.
