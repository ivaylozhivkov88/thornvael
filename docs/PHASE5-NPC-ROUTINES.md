# Phase 5 — Story-driven NPC routines (all 75 town + field NPCs)

Date: 2026-12-23 ~23:00 → 2026-12-24 00:05 Sofia. Branch `feat/phase5-npc-routines` (local commits only, **not pushed**).
Worktree: `D:\ROM 2 clone\_wt-p5` (on D: because C: is nearly full; `node_modules` junction to `D:\ROM 2 clone\game\node_modules`, no `npm install`).
Build request: "всеки NPC да има рутина, свързана с историята му — къде ходи, какво прави през деня, с кого говори, как се променя след куестове. Всички градски и полеви NPC, скрийншоти и зелен чифт."

## 1. Data — `public/data/content/npc-routines.json`

Generated deterministically by **`tools/make-npc-routines.mjs`** (re-run the script after editing the generator tables). **75 NPCs = 29 town (`npcs.json`) + 46 field (`field-npcs.json`)**, exact ids, no extras, stable order (town list order, then field list order).

Top-level shape:

| Field | Contents |
|---|---|
| `version` | `1` |
| `phases` | `night, dawn, morning, midday, afternoon, evening` |
| `phaseHours` | night 22–05, dawn 05–08, morning 08–11, midday 11–14, afternoon 14–18, evening 18–22 (tick 0 = 06:00, same as `clockText`/`dayLight`) |
| `towns` | 4 hubs (`town-thornwick`, `town-redmarsh`, `town-oakhaven`, `town-ironcamp`), each with `act`, world/mission map names and **88 real POIs** (`name`, tile `x`, `y`) |
| `npcs[]` | one entry per NPC: `id, kind, act, town, role, home, phases{6}, talks[], changes[]` |

Per phase: `{ poi, activity, anim: idle|attack|special, line }`.
Per talk: `{ with, phase, poi, line, reply, source }` (stored on both sides, swapped `line`/`reply`).
Per change: `{ when: { flag | quest }, note, say, phases?: { phase: { poi, activity, anim, line } } }`.

### POIs — real locations, verified walkable on both maps

Coordinates are taken from actual NPC placements and building clusters of each town in
`src/missions/<town>.map.json` **and** `src/worlds/act{1..4}-world.map.json` (all POIs are walkable tiles in both, checked by the test with the real RLE `loadDoc`+`bakeBlocked` path).

- **Thornwick (30 POIs)**: `reeve-hall`, `parade-ground`, `market`, `market-lane`, `academy`, `smithy`, `bellows`, `alchemist`, `tavern`, `tavern-yard`, `north-gate`, `east-gate`, `mill`, `granary`, `graveyard`, `stable`, `docks`, `dockside`, `tollhouse`, `peat-cuts`, `ferry-alder`, `sawmill`, `willow`, `herbalist`, `cairn`, `bridge`, `survey-hill`, `quarry`, `north-road`, `east-road`.
- **Redmarsh Outpost (23 POIs)**: `quartermaster`, `water-stall`, `archive`, `north-gate`, `east-gate`, `caravan-yard`, `cistern`, `cistern-rim`, `salt-scale`, `outpost-watch`, `watch-ridge`, `mule-yard`, `quarry`, `alkali-flats`, `wardstone`, `peat-cuts`, `fen-hermitage`, `leech-tent`, `dike-line`, `scavenger-dock`, `penitent-post`, `well-yard`, `outpost-square`.
- **Oakhaven Bastion (19 POIs)**: `infirmary`, `lighthouse`, `net-mender`, `ward-hall`, `bastion-keep`, `armory`, `quarterdeck`, `north-gate`, `pier-west`, `pier-east`, `seawall`, `drydock`, `cliff-perch`, `drill-yard`, `cistern-head`, `tide-line`, `harbor-steps`, `market-dock`, `council-steps`.
- **Highcrest Citadel / Ironcamp (16 POIs)**: `weaponsmith`, `forge-floor`, `archives`, `command-post`, `commander-yard`, `harbor-marshal`, `mess-hall`, `north-gate`, `south-gate`, `powder-yard`, `bastion-yard`, `caldera-cistern`, `smuggler-nook`, `ash-shrine`, `glacis`, `threshold-stair`.

Field NPCs belong to the hub of their act (act 1 → Thornwick, act 2 → Redmarsh, act 3 → Oakhaven, act 4 → Highcrest) and use the same town POIs.

### The 75 NPCs — summary

| Hub | Town NPCs | Field NPCs | Talk entries (reciprocal) | Quest/flag changes |
|---|---:|---:|---:|---:|
| `town-thornwick` | 8 | 13 | 30 | 25 |
| `town-redmarsh` | 3 | 11 | 20 | 17 |
| `town-oakhaven` | 15 | 11 | 30 | 27 |
| `town-ironcamp` | 3 | 11 | 24 | 17 |
| **Total** | **29** | **46** | **104 (= 52 pairs)** | **86 (42 flag + 44 quest)** |

Every NPC has 1–2 changes (minimum 1, some 2) and all six phases filled with role-based activities
and lines. Evenings/nights are always `idle` (people drink at the tavern, go to the infirmary/deck,
bank the forge, or keep a night watch at the gate).

Role activity examples:

- **Smiths** (`npc-hobb-smith`, `npc-vok-forgemaster`, `npc-kors-shipwright`, `field-foundry-stoker`):
  dawn `stoke-forge`, morning `hammer-iron` (`attack`), midday `temper-steel`, afternoon `shoe-a-horse`,
  evening tavern/`ash-shrine` (idle), night `bank-the-forge` at the smithy/forge-floor.
- **Alchemists / healers / priests** (`npc-marta-alchemist`, `npc-sera-healer`, `npc-elias-penitent`,
  `field-oakhaven-surgeon`, `field-cinder-apothecary`): `grind-herbs`, `mix-poultices`, `tend-the-sick`,
  `chant-wards`/`read-charred-pages` with `special` clips; night at the alchemist/infirmary/ash-shrine.
- **Guards / captains** (`npc-garrick-captain`, `npc-lyra-warden`, `npc-rowan-commander`,
  `field-greystone-sentry`, `field-ashbrook-watchman`): parade-ground/bastion-keep/command-post by day,
  gates at night (`north-gate`, `south-gate`), `check-the-watch`/`drill-with-the-levy`/`oil-the-blades`.
- **Merchants / peddlers / keepers** (`field-border-peddler`, `field-bridge-tinker`, `npc-tull-water-seller`,
  `npc-bram-quartermaster`, `npc-fenwick-ferryman`, `npc-dunstan-innkeeper`): market/water-stall/bridge/docks by day,
  tavern/water-stall by evening, home stall/tent by night.
- **Scholars / scouts / pilots** (`npc-zahra-scholar`, `npc-vaelen-arcanist`, `npc-venn-pilot`,
  `field-dike-surveyor`, `npc-corin-scout`): academy/archive/cliff-perch/cistern-head,
  `ink-the-charts`/`take-measurements`/`read-harmonics` (`special`), evening study or quarterdeck.

All 86 changes and every line are checked by `tests/phase5-npc-routines.test.ts`.

## 2. Talk partners (`talks[]`)

**52 pairs / 104 reciprocal entries**, all within the same town and with both NPCs scheduled at the
shared POI during the talk phase. Story-flavoured examples:

| Pair | Phase / POI | Source of lines |
|---|---|---|
| Master Hobb ↔ Widow Marta | midday / `smithy` | existing `npcs.lines` for Marta, new Hobb jab |
| Master Hobb ↔ Sergeant Garrick | afternoon / `smithy` | new |
| Garrick ↔ Reeve Marlow | morning / `parade-ground` | `npcs.greeting` / `npcs.lines` |
| Old Fenwick ↔ Cairn pilgrim Aldous | afternoon / `docks` | `npcs.lines` |
| Peddler Merrin ↔ Tinker Pip | midday / `market` | `field.line_first` |
| Corporal Vane ↔ Mother Tilda | afternoon / `herbalist` | `field.line_first` |
| Quartermaster Bram ↔ Chronicler Zahra | midday / `archive` | `npcs.greeting` |
| Bram ↔ Cask-Master Tull | morning / `water-stall` | `npcs.lines` |
| Chief Healer Sera ↔ Apothecary Linn | morning / `infirmary` | `npcs.lines` / `field.line_first` |
| Kors ↔ Odo shipwrights | midday / `drydock` | `npcs.lines` |
| Lyra ↔ Scout Corin | afternoon / `bastion-keep` | `npcs.lines` |
| Commander Rowan ↔ Forgemaster Vok | morning / `forge-floor` | `npcs.lines` |
| Rowan ↔ Elias the Scorched | evening / `ash-shrine` | `npcs.lines` |
| Vex the Ash-Runner ↔ Scribe Malen | afternoon / `smuggler-nook` | `field.line_first` |
| ... (37 more pairs) | | |

The test enforces symmetry (`A.talk(B)` ↔ `B.talk(A)` with identical phase/POI and swapped lines),
same-town, valid POI, non-empty two-way lines, and that both sides' base phase POI equals the talk POI.

## 3. Quest / flag changes — examples

Conditions reference **real data**: 42 `when.flag` values come from `FLAG_REGISTRY` (`src/campaign-flags.ts`) or
side-quest step `reward.flag` / `trigger.sets_flag` (e.g. `flag_ferry_rights`, `pay-disks-returned`,
`flag_refugees_paid`, `flag_hobb_paid`, `m06-saved-iron`, `m02-treated-bren`, `m01-rescued-watchman`,
`m16-refused-acolyte`, `cleansedQuartzWardstones`, `m35-held-gangplank`, `m45-shattered-anchors`, ...);
44 `when.quest` values are real **stepped** side-quest ids (`sq50-peat-spade-salvage`, `sq51-cellar-tally-books`,
`sq56-green-slag-cullets`, `sq57-turnip-ditch-relics`, `sq-m25-aquifer-valves`, ...).

Visible examples (also captured live):

- **`npc-hobb-smith` after `pay-disks-returned` (sq57)**: morning moves `smithy (31,15)` → `parade-ground (15,13)`
  (`fit-militia`, `attack`), afternoon back at `smithy` `hammer-iron`; bark "Pay-disks returned. Honest iron, honest coin — the forge sings again."
  Second change on `m06-saved-iron`: midday `bellows` `temper-greywood`.
- **`npc-garrick-captain` after `sq51-cellar-tally-books`**: morning moves `parade-ground` → `market-lane`
  (`muster-recruits`); after `flag_hobb_paid` afternoon goes to `north-gate` (`inspect-watch`).
- **`field-willow-deserter` (Corporal Vane) after `sq50-peat-spade-salvage`**: morning leaves the willow
  hideout `willow (30,22)` → `market-lane (13,15)` `drill-with-the-levy` (`attack`); bark "I marked the dry causeway on the map. No more hiding in the willow, thank you."
- **`npc-fenwick-ferryman` after `flag_ferry_rights` (sq61)**: morning `ferry-alder` `pole-pilgrims`.
- **`npc-marta-alchemist`**: after `sq56-green-slag-cullets` afternoon moves to `parade-ground` `dose-the-watch`;
  after `m02-treated-bren` evening at `tavern` `share-a-dram`.
- **`field-border-peddler` after `flag_refugees_paid` (sq59)**: morning activity `open-the-stall` → `haggle-turnips` + new bark at the market.
- **`npc-zahra-scholar`**: `sq60` → `archive` `catalogue-ash`; `m16-refused-acolyte` → `wardstone` `re-attune-wardstone`.
- **`npc-rowan-commander`**: `sq80-highcrest-trench-stakes` → morning `south-gate` `inspect-trench`; `m45-shattered-anchors` → afternoon `command-post` `rally-the-company`.
- **`field-greywood-sawyer`**: two exclusive outcomes (`greywood-ledger-sold` → morning `sawmill` `cut-timber`; `greywood-ledger-burned` → afternoon `bridge` `sort-timber`).
- ... (all 75 NPCs have at least one; 86 changes in total.)

## 4. Runtime integration

- **`src/data/npc-routines.ts`** (pure loader/resolvers): typed `NPC_ROUTINES`, `routineForNpc`,
  `routineHourAt`/`routinePhaseAt` (tick 0 = 06:00, `DAY_TICKS = 9000`), `routinePhaseBounds`,
  `resolveRoutineContext(flags, questsSave)` (truthy flags + `quest:<id>` for completed quest saves),
  `changeMatches`, `resolveRoutinePhase`, `activeRoutineTalk`.
- **`src/render/town-npc-motion.ts`**:
  - module context `setTownNpcRoutineContext(flags, quests)` (cheap signature check, bumps a revision on change);
  - `TownNpcRoutineCache`: builds per-NPC plans for the current map + context revision. Legacy plans stay
    untouched for ambient hub NPCs (`town-0-*`) and for any id without a routine (`routine: false`).
  - Each phase compiles to `{ startTick, durationSec, target POI, path, walkSec, activity, anim, line, changeSay, talk }`.
    Paths between phase POIs use a deterministic BFS over walkable tiles (no corner cutting) plus
    line-of-sight smoothing; if a segment is blocked/unreachable the NPC stays put safely. Procedural
    golden rule respected: no changes to `src/sim/path.ts`, `src/terrain.ts`, `src/worlds/act1-world.map.json`.
  - `evaluateTownNpcRoutine(plan, timeSec, dayOffset, reducedMotion)` is **pure/deterministic**: phase
    from `timeSec*25 + dayOffset`; walks the path over `walkSec` at calm pace (34–44 px/s, slightly
    brisker than the legacy 28–38 patrol), then holds the POI doing the phase activity clip. Talk phases
    place both partners ±0.34 tile apart, face each other, and show a 6.5 s bubble every 16 s cycle;
    post-quest changes show their `say` line in a bubble (5.5 s every 14 s).
  - `getTownDefNpcLiveTileCenter(..., dayOffset)` now resolves through the same routine cache and
    evaluation, so map markers, `!`/`?` quest glyphs, `townTap`, `arrive` and hero walking all follow
    the NPC's live routine position (quest givers remain visible/touchable; no marker drift).
  - `townNpcRoutineSnapshot(...)` diagnostics for tests/live probes.
  - Pausing the sim stops `ambientTimeSec`/tick so movement freezes; save/load is untouched (no sim state
    added; day time already lives in `sim.tick + sim.dayOffset`).
- **`src/render/atlas-overlays.ts`**:
  - uses `TownNpcRoutineCache` + `evaluateTownNpcRoutine` with `sim.dayOffset`;
  - passes the activity clip to `Paket12TownPool.draw` (`idle` / `attack` / `special`; `walk` while moving);
  - pooled world-space `Text` speech bubbles above routine NPCs (max 8 visible, hidden each frame when unused);
  - fallback (painted townsfolk / legacy unit sprites) still draws every NPC that has no 16-dir atlas yet,
    using moving/facing/breath, so no NPC disappears.
- **`src/sprites/paket12-anim.ts`**: `Paket12TownPool.draw(..., { clip })` maps `attack` → attack pose and
  `special` → `cast` pose via the existing `resolvePaket12Clip`; `walk` when moving; `idle` otherwise.
- **Flags in runtime (`src/main.ts`)**: `syncNpcRoutines()` runs at the start of `frame()` and
  `refreshMarks()`, calling `setTownNpcRoutineContext(crec?.progress.flags, crec?.progress.quests)`.
  Side-quest step flags are merged into `crec.progress.flags` by `mergeQuestFlags` (`saveRecord`) and
  stepped quests are serialized in `crec.progress.quests`; both feed the resolver (`quest:<id>` added
  when `completed` is true). A save reload restores both, so routines stay changed after load.
- **Debug/verification seam**: `window.__game.npcRoutines()`, `npcBubbles()`, and
  `setNpcRoutineFlags(flags | null)` (overrides the context for visual verification; `null` returns to the
  campaign flags). `?time=<hour|dawn|morning|midday|afternoon|evening|night>` now sets `dayOffset` and is
  passed through `createMission(..., { dayOffset })` in `src/mission-runtime.ts` (`dayOffset?: number` option,
  default `doc.day ?? 0`), so the existing `?time=night`/new hours actually drive `sim.dayOffset` + `sim.daylight`
  + routines.
- **Performance**: plans are cached per town/map/context revision; per-frame work is O(NPCs) pure
  arithmetic + draw calls (37 placed NPCs in act worlds, 75 data rows); no per-frame BFS, no
  `Math.random`, no new simulation units.

## 5. Tests / checks (actual outputs)

- **New guard** `tests/phase5-npc-routines.test.ts` → **11/11 passed**:
  1. exactly 75 ids = 29 + 46, unique, correct kind/town/home;
  2. all 6 phases per NPC (450 phase specs) with valid POI, non-empty activity/line, valid anim, varied day;
  3. all 88 POIs in bounds + walkable on both the mission map and the act world map (RLE `loadDoc`);
  4. 104 reciprocal same-town/same-phase talk entries (52 pairs), two-way lines, base phase at talk POI;
  5. every NPC has `changes` (86), conditions are real flags/stepped quests, valid override phase/POI;
  6. lines non-empty and free of forbidden names (same list as `tools/check-repo.mjs`);
  7. tick→phase mapping;
  8. deterministic Hobb morning/evening positions, attack→idle clip, `pay-disks-returned` moves morning
     `smithy (31,15)` → `parade-ground (15,13)` with `say` bubble; context reset restores;
  9. Hobb↔Marta talk: both face each other at `smithy` with distinct non-empty bubbles;
  10. `sq50` completion from quest save payload moves Vane `willow` → `market-lane`; legacy fallback `routine:false`;
  11. every routine NPC placed in all 4 act worlds stays on walkable tiles through a full 360 s day (samples every 15 s).
- Targeted old tests together with the new one:
  `tests/phase5-npc-routines.test.ts tests/town-npc-motion.test.ts tests/town.test.ts tests/town-npcs.test.ts tests/town-dialogue-nodes.test.ts tests/paket12-anim.test.ts tests/q10-npc-registry.test.ts tests/thornwick-town.test.ts tests/redmarsh-town.test.ts tests/redmarsh-town-npcs.test.ts tests/oakhaven-town.test.ts tests/highcrest-town.test.ts tests/render-warmup.test.ts tests/city-quest-barks.test.ts tests/q12-dialogue-integrity.test.ts tests/q17-town-pass.test.ts tests/town-hub-npc-env-anims.test.ts tests/town-economy.test.ts tests/act1-dialogues.test.ts`
  → **19 files, 113/113 passed** (2026-12-24 00:01 Sofia).
- `npx tsc --noEmit` → 0 errors; `npx tsc --noEmit -p tsconfig.sw.json` → 0 errors.
- `npx --yes @biomejs/biome@2.6.8 lint --diagnostic-level=error` on all touched/added files
  (`tools/make-npc-routines.mjs`, `tools/phase5-npc-live.mjs`, `src/data/npc-routines.ts`,
  `tests/phase5-npc-routines.test.ts`, `src/render/town-npc-motion.ts`, `src/render/atlas-overlays.ts`,
  `src/render.ts`, `src/sprites/paket12-anim.ts`, `src/mission-runtime.ts`, `src/main.ts`)
  → **0 errors**.
- `npx vite build` → OK (PWA precache 178 entries; `assets.json` / `public/chapter1-manifest.json` NOT touched).

## 6. Live proof (Playwright, full Chrome `channel:'chrome'`, headless, 1280×720, preview 5294, stopped at end)

Probe: `tools/phase5-npc-live.mjs`; report: `.planning/phase5-npc-live.json`; **0 page errors, 0 console errors**.
7 screenshots in `docs/screenshots/` (reviewed with read):

| Screenshot | What it shows |
|---|---|
| `phase5-town-morning-routine.png` | `act1-world`, `?time=9` (morning): Master Hobb at the smithy (31.5,15.5) `hammer-iron` `attack`, Widow Marta at the alchemist (24.5,15.5) `grind-herbs` `special`, field NPCs at their field POIs (Merrin market, Tilda herbalist, Vane willow, Hal survey hill, Durn quarry, …). Snapshot: 17 routine NPCs active. |
| `phase5-town-night-routine.png` | same camera at `?time=23.5` (night): all non-moving routine NPCs are `idle` (`allIdle: true`), NPCs are at their night POIs (Hobb smithy, Garrick barracks, Fenwick docks, Marta alchemist); darker night lighting. |
| `phase5-talk-hobb-marta.png` | midday at the smithy: Hobb ↔ Marta side by side facing each other with both speech bubbles rendered ("That poultice of yours stinks worse than the quench trough, Marta." / "Then keep your burns out of my basket, Hobb. Grok'tar's gnolls don't forge iron; they just beat stolen plowshares."). |
| `phase5-talk-bram-zahra.png` | `act2-world`, midday at the archive: Bram ↔ Zahra with bubbles ("Water is four silver a gill…" / "Please wipe the alkali mud from your greaves…"). |
| `phase5-field-npc-routine.png` | field NPCs in routine on the act 1 world map (Vane at willow, Hal at survey hill, Durn at quarry, Tilda at herbalist, Sawyer at sawmill, Merrin at market, Tinker at bridge). |
| `phase5-quest-change-before.png` | morning before flags: Hobb at smithy (31.5,15.5), Vane at willow (30.5,22.5). |
| `phase5-quest-change-after.png` | after `setNpcRoutineFlags({ 'pay-disks-returned': true, 'quest:sq50-peat-spade-salvage': true, 'flag_refugees_paid': true })`: Hobb at parade ground (15.5,13.5) with bubble "Pay-disks returned…", Vane at market lane (13.5,15.5) (drill-with-the-levy), Merrin bubble "Refugees fed, turnips sold…". Still `phase: morning`. |

Key snapshot values (from `.planning/phase5-npc-live.json`):
- morning: `phase: "morning"`, Hobb `(31.5,15.5) hammer-iron attack`, Marta `(24.5,15.5) grind-herbs special`, Garrick `(15.16,13.5) oil-the-blades attack`, Fenwick `(38.5,31.5) greet-travellers idle`.
- night: `phase: "night"`, `allIdle: true`, 0 moving after settling.
- talk Hobb/Marta: Hobb `(31.16,15.5)` `talkWith: npc-marta-alchemist`, Marta `(31.84,15.5)` `talkWith: npc-hobb-smith`, both bubbles drawn (world positions x≈997/1019, y≈432).
- talk Bram/Zahra: Bram `(22.16,13.5)`, Zahra `(22.84,13.5)`, both bubbles.
- change before/after: Hobb `(31.5,15.5) → (15.5,13.5)`, Vane `(30.5,22.5) → (13.5,15.5)`, both with `change` notes; Hobb bubble "Pay-disks returned…"; Merrin bubble "Refugees fed…".

## 7. BLOCKED / remaining (honest)

- **22 town NPCs are data-only in the current worlds**: only Hobb, Marta, Garrick, Fenwick (act 1), Bram, Zahra, Tull (act 2) are placed by id in the world/mission town maps; the other 22 town NPCs (`npc-sera-healer`, `npc-kors-shipwright`, `npc-lyra-warden`, `npc-pip-mudlark`, `npc-rowan-commander`, `npc-vok-forgemaster`, `npc-elias-penitent`, `npc-marlow-reeve`, `npc-edda-miller`, `npc-dunstan-innkeeper`, `npc-vaelen-arcanist`, `npc-wellwright-maren`, `npc-corin-scout`, `npc-venn-pilot`, `npc-odo-shipwright`, `npc-orin-artificer`, `npc-tobb-sapper`, `npc-mara-captain`, `npc-rolf-gunner`, `npc-aldric-bailiff`, `npc-elowen-scholar`, `npc-toren-master`) exist in `npcs.json` and have full routines/talks/changes, but no map spawns them by id today (town UI resolves them by role). Same for 9 field NPCs not placed in any act world (the act 3/4 field cast that appears only in mission scripts/data). They are covered by data + unit/routing tests, not by a world screenshot until a map places them by id.
- **`assets.json` / `public/chapter1-manifest.json` untouched** as ordered; integration must register the 7 new PNGs: `docs/screenshots/phase5-town-morning-routine.png`, `phase5-town-night-routine.png`, `phase5-talk-hobb-marta.png`, `phase5-talk-bram-zahra.png`, `phase5-field-npc-routine.png`, `phase5-quest-change-before.png`, `phase5-quest-change-after.png`.
- **Talk bubble overlap**: when both partners speak at the same shared POI the two pooled bubbles can visually overlap (seen in the Hobb↔Marta shot); a small per-pair vertical offset would polish it but is cosmetic.
- **Debug seam**: `?time=` and `window.__game.setNpcRoutineFlags` are verification/diagnostic hooks (the latter does not write saves). Real gameplay uses `crec.progress.flags` + `crec.progress.quests` only.
- **Not run**: full vitest suite, `check:repo` (new files are only code/data/docs/screenshots; screenshots are PNG pending `assets.json`), e2e.
- **No push** — local commits on `feat/phase5-npc-routines` only; main session does the batched push.
