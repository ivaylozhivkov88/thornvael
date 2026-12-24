# NPC spawn — Oakhaven (Act 3): `act3-world`

Date: 2026-12-24 ~19:05 Sofia.
Branch `feat/npc-spawn-oakhaven` (local commits only, **no push**).
Scope: the 20 Oakhaven NPCs from `D:\downloads\thornvael-npc-spawn-paket-deepseek.md` (15 town + 5 field) — placed by id in `src/worlds/act3-world.map.json`, guard test, live probe + screenshots, this report. Nothing else touched.

## Result — all 20 SPAWNED (0 BLOCKED)

Decision rules (Ivaylo, 24.12, Thornwick precedent):
- legacy record for the **same person** → upgraded by id in place (`x`, `y`, `text` unchanged, no duplicate);
- home POI tile occupied by **someone else** (legacy record or another NPC from this list) → the occupant stays, the newcomer takes the nearest free walkable adjacent tile (search order N, E, S, W, then diagonals NE, SE, SW, NW; Chebyshev distance 1);
- legacy NPCs are never moved; one NPC per tile; `npc-routines.json` (routines/talks/changes) untouched.

| NPC id | Name | Home POI (`npc-routines.json`) | Record tile (x,y) | Placement / reason | Status | Live check (hour, phase, activity, x,y) | Label in screenshot | Screenshot |
|---|---|---|---|---|---|---|---|---|
| `npc-sera-healer` | Chief Healer Sera | `infirmary` (38,14) | (38,14) | **upgrade** legacy "Chief Healer Sera" in place (`npc.sera` unchanged) | SPAWNED | h9, morning, mix-poultices, (38.84, 14.5) | visible | `docs/screenshots/npc-spawn-oakhaven-sera-healer.png` |
| `npc-kors-shipwright` | Iron-Wright Kors | `drydock` (32,27) | (32,26) | adjacent N of drydock — POI tile held by legacy "Ironwood Shipwright"; N first free cardinal | SPAWNED | h12, midday, stoke-forge, (32.16, 27.5) | **hidden** (see z-order note) | `docs/screenshots/npc-spawn-oakhaven-kors-shipwright.png` |
| `npc-lyra-warden` | Gate Warden Lyra | `bastion-keep` (32,13) | (32,12) | adjacent N of bastion-keep — POI tile holds upgraded legacy Aldric; N first free cardinal | SPAWNED | h15, afternoon, check-the-watch, (32.84, 13.5) | visible | `docs/screenshots/npc-spawn-oakhaven-lyra-warden.png` |
| `npc-pip-mudlark` | Mudlark Pip | `pier-east` (35,35) | (35,34) | adjacent N of pier-east — POI tile holds legacy `field-salt-raker` (Raker Orin); N first free (S is legacy East Pier Bosun) | SPAWNED | h9, morning, open-the-stall, (35.84, 35.5) | visible | `docs/screenshots/npc-spawn-oakhaven-pip-mudlark.png` |
| `npc-wellwright-maren` | Wellwright Maren | `cistern-head` (26,16) | (26,16) | home POI free → on POI | SPAWNED | h12, midday, greet-travellers, (26.5, 16.5) | visible | `docs/screenshots/npc-spawn-oakhaven-wellwright-maren.png` |
| `npc-corin-scout` | Scout Corin | `cliff-perch` (32,28) | (33,28) | adjacent E of cliff-perch — POI holds legacy `field-cliff-falconer`; N is legacy Ironwood Shipwright (32,27) | SPAWNED | h15, afternoon, check-the-watch, (32.16, 13.5) | visible (pair with Lyra at bastion-keep) | `docs/screenshots/npc-spawn-oakhaven-corin-scout.png` |
| `npc-venn-pilot` | Pilot Venn | `harbor-steps` (26,33) | (26,33) | home POI free → on POI | SPAWNED | h12, midday, collate-notes, (26.84, 33.5) | visible | `docs/screenshots/npc-spawn-oakhaven-venn-pilot.png` |
| `npc-odo-shipwright` | Shipwright Odo | `drydock` (32,27) | (33,27) | adjacent E of drydock — POI legacy Ironwood Shipwright, N (32,26) taken by Kors | SPAWNED | h12, midday, hammer-iron, (32.84, 27.5) | **hidden** (see z-order note) | `docs/screenshots/npc-spawn-oakhaven-odo-shipwright.png` |
| `npc-orin-artificer` | Artificer Orin | `cistern-head` (26,16) | (26,15) | adjacent N of cistern-head — POI taken by Wellwright Maren | SPAWNED | h12, midday, collate-notes, (26.16, 33.5) | visible (pair with Venn at harbor-steps) | `docs/screenshots/npc-spawn-oakhaven-orin-artificer.png` |
| `npc-tobb-sapper` | Sapper Tobb | `tide-line` (30,30) | (30,30) | home POI free → on POI | SPAWNED | h9, morning, walk-the-wall, (26.16, 16.5) | visible (morning routine POI cistern-head) | `docs/screenshots/npc-spawn-oakhaven-tobb-sapper.png` |
| `npc-mara-captain` | Captain Mara | `seawall` (14,30) | (15,30) | adjacent E of seawall — POI holds legacy `field-escaped-oarsman` (Kaelo); N blocked by object, S legacy lantern-keeper | SPAWNED | h9, morning, oil-the-blades, (14.16, 30.5) | visible | `docs/screenshots/npc-spawn-oakhaven-mara-captain.png` |
| `npc-rolf-gunner` | Gunner Rolf | `armory` (16,13) | (16,12) | adjacent N of armory — POI holds legacy Armorer Brecht; E (17,13) is a hub NPC | SPAWNED | h9, morning, walk-the-wall, (14.84, 30.5) | visible (morning routine POI seawall) | `docs/screenshots/npc-spawn-oakhaven-rolf-gunner.png` |
| `npc-aldric-bailiff` | Bailiff Aldric | `ward-hall` (22,13) | (32,13) | **upgrade** legacy "Bailiff Aldric" in place (`npc.aldric` unchanged). Legacy sat at (32,13) (bastion-keep tile), not at his data home POI; upgraded where he stood, not moved. Elowen (upgraded) holds ward-hall POI | SPAWNED | h12, midday, check-the-watch, (22.16, 13.5) | **hidden** (see z-order note) | `docs/screenshots/npc-spawn-oakhaven-aldric-bailiff.png` |
| `npc-elowen-scholar` | Ward-Scholar Elowen | `ward-hall` (22,13) | (22,13) | **upgrade** legacy "Ward-Scholar Elowen" in place (`npc.elowen` unchanged) | SPAWNED | h19, evening, read-by-candlelight, (38.5, 15.5) | visible (evening routine POI lighthouse) | `docs/screenshots/npc-spawn-oakhaven-elowen-scholar.png` |
| `npc-toren-master` | Master-at-Arms Toren | `drill-yard` (18,27) | (18,27) | **upgrade** legacy "Master-at-Arms Toren" in place (`npc.toren` unchanged) | SPAWNED | h22 night transition (walk), (17.5, 20.99) | **partial** "Master-at-Arms To…" (see z-order note) | `docs/screenshots/npc-spawn-oakhaven-toren-master.png` |
| `field-salt-corporal` | Corporal Brenn | `seawall` (14,30) | (13,30) | adjacent W of seawall — POI legacy Kaelo; E taken by Mara, N blocked, S legacy lantern-keeper | SPAWNED | h15, afternoon, check-the-watch, (14.5, 30.5) | visible | `docs/screenshots/npc-spawn-oakhaven-salt-corporal.png` |
| `field-harbor-pilot` | Pilot Maren | `lighthouse` (38,15) | (39,15) | adjacent E of lighthouse — POI holds legacy `field-lighthouse-keeper` (Keeper Torin); N is infirmary POI | SPAWNED | h15, afternoon, check-the-instruments, (14.84, 30.5) | visible (afternoon routine POI seawall) | `docs/screenshots/npc-spawn-oakhaven-harbor-pilot.png` |
| `field-oakhaven-surgeon` | Apothecary Linn | `infirmary` (38,14) | (38,13) | adjacent N of infirmary — POI taken by upgraded Sera; S (38,15) legacy Torin | SPAWNED | h9, morning, grind-herbs, (38.16, 14.5) | visible | `docs/screenshots/npc-spawn-oakhaven-oakhaven-surgeon.png` |
| `field-riverlock-keeper` | Lock-Keeper Orin | `tide-line` (30,30) | (30,29) | adjacent N of tide-line — POI taken by Tobb | SPAWNED | h15, afternoon, sweep-the-steps, (30.16, 30.5) | **hidden** (see z-order note) | `docs/screenshots/npc-spawn-oakhaven-riverlock-keeper.png` |
| `field-harbor-firewarden` | Fire-Warden Cole | `seawall` (14,30) | (15,29) | adjacent NE (diagonal) of seawall — all 4 cardinals are legacy/blocked/taken (N blocked, E Mara, S legacy lantern, W Brenn) | SPAWNED | h15, afternoon, drill-with-the-levy, (14.16, 30.5) | visible | `docs/screenshots/npc-spawn-oakhaven-harbor-firewarden.png` |

Field NPCs (5): placed in the hub by home POI as instructed; **awaiting Ivaylo's decision** whether they should appear in the hub/act world or only in their missions.

## What was in `act3-world` before (legacy records)

`towns[0].npcs` had **18** legacy records (12 without id + 6 field-* with id):
- Upgraded in place (4, id added, x/y/name/text unchanged): Bailiff Aldric (32,13), Ward-Scholar Elowen (22,13), Master-at-Arms Toren (18,27), Chief Healer Sera (38,14).
- Untouched (14): Armorer Brecht (16,13), Quartermistress Ysolde (10,13), North Gate Halberdier (26,6), North Gate Arbalest (30,6), West Pier Watchman (19,36), East Pier Bosun (35,36), Seawall Lantern-Keeper (14,31), Ironwood Shipwright (32,27), `field-wreck-diver` Diver Sal (19,35), `field-salt-raker` Raker Orin (35,35), `field-escaped-oarsman` Kaelo the Free (14,30), `field-cliff-falconer` Warden Mirella (32,28), `field-net-mender` Old Barto (22,14), `field-lighthouse-keeper` Keeper Torin (38,15).

After: **34** records = 14 untouched legacy + 4 upgraded legacy + 16 new id records. Map `text` keys 37 → 53.

## Map edits (`src/worlds/act3-world.map.json` only)

1. Added `id` to the 4 same-person legacy records (no other field changed; no duplicate remains).
2. Appended the other 16 `{id, name, x, y, text}` records (table above).
3. Added 16 text keys (pattern `Name: greeting` from `npcs.json`; field NPCs use `line_first` from `field-npcs.json`; existing `npc.aldric`/`npc.elowen`/`npc.toren`/`npc.sera` kept unchanged):
   `npc.kors`, `npc.lyra`, `npc.pip`, `npc.wellwright`, `npc.corin`, `npc.venn`, `npc.odo`, `npc.orin`, `npc.tobb`, `npc.mara`, `npc.rolf`, `npc.salt_corporal`, `npc.harbor_pilot`, `npc.oakhaven_surgeon`, `npc.riverlock`, `npc.harbor_firewarden`.
4. Nothing else in the map changed (semantic diff: 37 changes — 16 text keys, 1 npcs length, 4 ids, 16 records).

## Tests & checks (real outputs)

- Guard `tests/npc-spawn-oakhaven.test.ts` → **9/9 passed**: home POIs match `npc-routines.json`; each of 20 ids exactly once with name/tile/text; 4 same-person legacy records upgraded in place with no legacy duplicate; remaining 16 on home POI (3) or direct Chebyshev-1 neighbour (13) whose POI tile is held by a legacy/other NPC; all 20 tiles walkable with no other town NPC / hub NPC / unit / object; no two town NPCs share a tile; 14 untouched legacy records exact; 34 total records; all 20 resolve as routine town NPCs, morning at scheduled morning POI, walkable all day (0..1200 s step 2); BLOCKED list empty.
- Targeted old tests together with the guard (20 files): `npc-spawn-oakhaven`, `npc-spawn-thornwick`, `phase5-npc-routines`, `paket12-anim`, `town-npc-motion`, `town`, `act-worlds`, `act3-large-maps`, `one-map-per-act`, `world-zones`, `q10-npc-registry`, `voice-coverage`, `oakhaven-town`, `town-npcs`, `town-hub-npc-env-anims`, `redmarsh-town-npcs`, `q17-town-pass`, `thornwick-town`, `hub-evolution`, `lore-text` → **20 files, 231/231 passed**.
- `npx tsc --noEmit` → **0 errors**; `npx tsc --noEmit -p tsconfig.sw.json` → **0 errors**.
- `npx @biomejs/biome@2.6.8 lint --diagnostic-level=error tests/npc-spawn-oakhaven.test.ts tools/npc-spawn-oakhaven-live.mjs src/worlds/act3-world.map.json` → **0 errors**.
- `npx vite build` → **OK**; `assets.json` / `public/chapter1-manifest.json` NOT touched.
- `node tools/check-repo.mjs` → fails **only** on the 20 new PNGs having no `assets.json` provenance entry (expected; main session adds provenance).

## Live screenshots (Playwright Chrome `channel:'chrome'`, headless, production `vite preview` on 5309, 1280×720, stopped at end)

Probe: `tools/npc-spawn-oakhaven-live.mjs`; report: `.planning/npc-spawn-oakhaven-live.json`; **0 page errors, 0 console errors**, all 20 scenes found + on screen, `drawnBubbles: []` (shots taken in the quiet part of the bubble cycle so name labels are not overlapped by speech; bubble line evidence is in `npcRoutines()` / probe).
URL `?mission=act3-world&hero=warrior,m,medium&playtest=1&time=<hour>`, camera via `__game.centerOn`, zoom 3 notches (96 px/tile), hero placed within 4 tiles so `refreshMarks` labels the nearby NPCs, paused via `Pause` key.

### Honest caveat — name labels hidden at some Oakhaven tiles (pre-existing engine z-order)

World name labels are drawn in `renderer.setMarks` into a layer inserted with `this.world.addChildAt(layer, 2)` (`src/render.ts`), i.e. **below** `atlasOverlay.groundLayer` and later world children (Oakhaven town art / cobblestone overlay patches / props / sprites). In dense paved spots of Oakhaven the label's fixed spot (1.875 tiles above the NPC) falls under that overlay art and is covered — the label mark exists (`refreshMarks` builds it), but it is not visible in the real build. Verified by temporarily moving the marks layer to the top (not kept / not committed): all labels immediately appeared over the buildings.

Affected in these screenshots (sprites are visible at their routine positions, name label is not fully readable):
- **Aldric** (ward-hall h12): label over the ward-hall building overlay → hidden. Sprite visible talking to Elowen.
- **Kors / Odo** (drydock h12): labels over the drydock ground/street overlay → hidden. Sprites visible at the drydock (Kors/Odo talking).
- **Lock-Keeper Orin** (tide-line h15): label spot over the dead-tree prop at tide-line → hidden; his sprite is visible talking with Tobb. (Tobb himself was captured cleanly at his morning routine POI cistern-head h9.)
- **Toren**: at drill-yard the label is under the forge/prop overlay → captured during the 22:00 night walk on the open street; label partially visible "Master-at-Arms To…" (right end over cobblestone overlay patch).

All other 15 NPCs have their label readable in the screenshot:
`sera-healer`, `oakhaven-surgeon`, `pip-mudlark`, `mara-captain`, `rolf-gunner`, `wellwright-maren`, `venn-pilot`, `orin-artificer`, `elowen-scholar` (captured at evening lighthouse), `lyra-warden`, `corin-scout`, `tobb-sapper`, `harbor-firewarden`, `harbor-pilot`, `salt-corporal`.

Fix for the label visibility (out of scope here: `src/render.ts` is on the forbidden list): draw the marks/labels layer above `atlasOverlay.groundLayer` (e.g. append it after the overlay / above sprites). No map or routine data is wrong.

## Not touched

`src/render.ts`, `src/main.ts`, `src/sim/path.ts`, `src/terrain.ts`, `src/minimap.ts`, `src/worlds/act1-world.map.json`, `src/worlds/act4-world.map.json`, `public/data/content/npc-routines.json`, `public/data/content/npcs.json`, `public/data/content/field-npcs.json`, `assets.json`, `public/chapter1-manifest.json`, `docs/DEEPSEEK-STATUS.md`, `STATE.md`, `TASKS.md`, `docs/AGENT-QUEUE.md`, `HANDOFF.md`, `tools/HANDNOTE.md`, `docs/MUSE-CORRECTIONS.md`, `docs/CODEX-STATUS.md`, `docs/ivan-paket19/`, `public/art/paket19/`, `docs/ivan-paket18/`, `public/art/paket18/`. No new art, UI styles, mechanics, routine/talk/change edits.

## Remaining

- Add `assets.json` provenance for the 20 new screenshot PNGs (main session).
- Optional (for main session): one-line z-order move of the marks/labels layer in `src/render.ts` so Aldric/Kors/Odo/Lock-Keeper Orin/Toren labels are visible at their Oakhaven POIs too.
- Ivaylo decision: the 5 field NPCs currently placed in the hub by home POI — keep in hub or restrict to missions.
