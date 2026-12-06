# Drop tables - borrowed from the classic ARPG model

Owner request (2026-12-06):

> „има в интернет едни диабло 2 таблици за % случайност от кой враг какво може да се падне, и има
> всички от обикновени до босове и super unique, потърси и взаимствай“

## How the classic ARPG model actually works (checked sources)

Sources: `blizzhackers/d2data` `item-drop-spec.md` (1.14d reverse-engineered drop order),
`d2runewizard` treasure-class article, a base-odds community thread, and an MF mechanics guide.

1. **Every monster class has its own treasure class**, not its own percentage table:

   | class                | table            | NoDrop                     |
   | -------------------- | ---------------- | -------------------------- |
   | ordinary monster     | `TC1[d]`         | 62.5 % solo, falls with players |
   | minion of a unique   | `TC1[d]`         | same as ordinary           |
   | champion             | `TC2[d]`         | **0 %** — always drops     |
   | unique (elite)       | `TC3[d]`         | **0 %**                    |
   | super unique         | its own row      | **0 %**                    |
   | act boss             | `TC1[d]` / quest `TC4[d]` | **0 %**           |

2. **Guaranteed drops by class** (these are the numbers people quote as „таблиците“):
   - champion: 2 potions **and** a large gold pile or an item (always);
   - unique/elite: 4 potions **and** one item;
   - super unique: 4 potions **and** two items;
   - act boss: 4 potions and an item of magic quality or better.

3. **Quality is a separate second roll**, after the base item is chosen. Order:
   Unique → Set → Rare → Magic. Base odds 1 in 400 unique, 1 in 160 set (Normal row of
   `ItemRatio.txt`: Unique 400/1/min 6400, Set 160/2/5600, Rare 100/2/3200, Magic 34/3/1920).

4. **Magic Find has diminishing returns** with factors 250 (unique), 500 (set), 600 (rare); magic has
   none.

5. **Fallbacks**: a failed unique becomes a rare with 3× durability, a failed set becomes magic. An
   act boss's first kill always uses a better quest table. At most 6 items per kill.

6. **Elite spawn split**: when an elite spot rolls, 20 % champion, 80 % unique. Champion/unique
   monsters get +2/+3 monster level.

## What Thornvael already has

`src/sim/hero.ts` already models this shape: `getMonsterRank()` (normal / champion / boss),
`calculateNoDropRate()`, `evaluateQualityHierarchy()` (unique → set → rare → magic), an MF reduction
with the same idea, and 1–5 picks by rank. What is missing compared to D2:

- base divisors are far stingier than D2 (`unique 1/2000`, `set 1/1000` vs `1/400` and `1/160`);
- champion / boss kills have no **guaranteed** potion + gold/item drops;
- no elite class: our `boss` rank is doing the work of champion, unique and super unique at once;
- no documented percentage table anywhere, so nobody can check the rates.

## What to change

1. **Split the ranks** the way D2 does: `normal`, `minion`, `champion`, `elite` (unique),
   `superUnique`, `boss`. Mapping: `bossMods` containing `boss` → boss; a named Super-Unique
   (`getSuperUniqueForUnit`) → `superUnique`; two or more mods → elite; one mod → champion; the rest
   normal. Keep the old `champion` bucket working for anything that only sets `champion`.
2. **Retune the divisors** to the D2 Normal row: unique 400 (min 6400), set 160 (min 5600),
   rare 100 (min 3200), magic 34 (min 1920). Keep `calculateQualityDivisor()` and the tier
   difference; set MF factors to 250 / 500 / 600.
3. **Guaranteed drops by rank**: champion → 2 potions + (gold or item); elite → 4 potions + 1 item;
   super unique → 4 potions + 2 items; boss → 4 potions + 1 item of at least magic quality.
   Ordinary monsters keep a 62.5 % no-drop at Normal difficulty, falling with difficulty as today.
4. **Item cap 6 per kill** (D2's cap) — we currently allow 5 picks plus relic rolls; make the cap
   explicit and count potions/gold.
5. **Document the real percentages**: add `tools/drop-table.mjs` that imports the shipped
   functions and prints, for every rank at tier parity and MF 0 / 100 / 300 / 500:
   `P(no drop)`, `P(unique)`, `P(set)`, `P(rare)`, `P(magic)` and expected items per kill.
   Write its output into `.planning/DROP-RATES.md` so the table is generated from the code, never
   hand-copied.
6. Keep our own rarity colours and item names — colour is presentation, not a drop rule.

## Acceptance

- `tools/drop-table.mjs` runs and prints the table; `.planning/DROP-RATES.md` matches it.
- 100 000 simulated kills per rank confirm: champion never drops nothing, elite/super unique/boss
  always drop their guaranteed potions, ordinary monsters drop ~37.5 % of the time at Normal.
- A short playtest shows the new ranks in the drop log (champion / elite / super unique), and Act I
  is not flooded: the measured items-per-kill stays under ~1.2 for ordinary trash.
- Existing loot tests still pass (no test weakened or deleted).
