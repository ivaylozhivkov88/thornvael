# NPC spawn — Highcrest (Act 4): `act4-world`

Date: 2026-12-24 ~20:00 Sofia.
Branch `feat/npc-spawn-highcrest` (local commits only, **no push**).
Scope: the 13 Highcrest NPCs from `D:\downloads\thornvael-npc-spawn-paket-deepseek.md` (3 town + 10 field) — placed by id in `src/worlds/act4-world.map.json`, guard test, live probe + screenshots, this report. Nothing else touched.

## Result — all 13 SPAWNED (0 BLOCKED)

Decision rules (Ivaylo, 24.12, Thornwick/Oakhaven precedent):
- legacy record for the **same person** → upgraded by id in place (`x`, `y`, `text` unchanged, no duplicate); none of these 13 matched a legacy person, so nothing was upgraded;
- home POI tile occupied by **someone else** (legacy record or an earlier NPC from this list) → the occupant stays, the newcomer takes the nearest free walkable adjacent tile (search order N, E, S, W, then diagonals NE, SE, SW, NW; Chebyshev distance 1);
- legacy NPCs are never moved; one map record per tile; `npc-routines.json` (routines/talks/changes) untouched.

| NPC id | Name | Home POI (`npc-routines.json`) | Record tile (x,y) | Placement / reason | Status | Live check (hour, phase, activity, x,y) | Label in screenshot | Screenshot |
|---|---|---|---|---|---|---|---|---|
| `npc-rowan-commander` | Captain Rowan | `command-post` (32,12) | (32,11) | adjacent N of command-post — POI tile holds legacy "Marshal Vance"; N first free walkable cardinal | SPAWNED | h15, afternoon, check-the-watch, (26.84, 32.5) (routine at south-gate, talks Varo) | visible (with Varo) | `docs/screenshots/npc-spawn-highcrest-rowan-commander.png` |
| `npc-vok-forgemaster` | Forgemaster Vok | `forge-floor` (16,13) | (16,13) | home POI free → on POI | SPAWNED | h12, midday, shoe-a-horse, (16.84, 13.5) (talks Brann) | **partial** — forge brazier art covers part of the word ("Forgemast?r Vok", see z-order note) | `docs/screenshots/npc-spawn-highcrest-vok-forgemaster.png` |
| `npc-elias-penitent` | Brother Elias the Scorched | `ash-shrine` (24,15) | (24,15) | home POI free → on POI | SPAWNED | h15, afternoon, tend-the-sick, (24.84, 15.5) (talks Vesper; bubble captured) | **hidden** (see z-order note; talk bubble readable) | `docs/screenshots/npc-spawn-highcrest-elias-penitent.png` |
| `field-ash-scout` | Ash-Scout Riven | `north-gate` (26,6) | (26,5) | adjacent N of north-gate — POI holds legacy "North Gate Sentinel"; N first free | SPAWNED | h9, morning, greet-travellers, (10.16, 28.5) (routine at powder-yard, talks Garr) | visible (with Garr) | `docs/screenshots/npc-spawn-highcrest-ash-scout.png` |
| `field-siege-sapper` | Sapper Garr | `powder-yard` (10,28) | (10,27) | adjacent N of powder-yard — POI holds legacy "Siege Powder-Sergeant"; N first free | SPAWNED | h9, morning, open-the-stall, (10.84, 28.5) (talks Riven) | visible (with Riven) | `docs/screenshots/npc-spawn-highcrest-siege-sapper.png` |
| `field-greystone-sentry` | Watchman Varo | `south-gate` (26,32) | (26,31) | adjacent N of south-gate — POI holds legacy "South Gate Bombardier"; N first free | SPAWNED | h15, afternoon, drill-with-the-levy, (26.16, 32.5) (talks Rowan) | visible (with Rowan) | `docs/screenshots/npc-spawn-highcrest-greystone-sentry.png` |
| `field-threshold-penitent` | Penitent Sola | `threshold-stair` (24,20) | (24,20) | home POI free → on POI | SPAWNED | h19, evening, read-by-candlelight, (16.16, 13.5) (routine at forge-floor, talks Vok) | **partial** — "Penitent" readable, "Sola" covered by forge brazier art (at threshold-stair/archives fully hidden) | `docs/screenshots/npc-spawn-highcrest-threshold-penitent.png` |
| `field-foundry-stoker` | Stoker Brann | `forge-floor` (16,13) | (17,13) | adjacent E of forge-floor — POI holds Vok (earlier in list); N (16,12) holds legacy "Weaponsmith Elda", E first free | SPAWNED | h12, midday, temper-steel, (16.16, 13.5) (talks Vok) | visible ("Stoker Brann", with Vok) | `docs/screenshots/npc-spawn-highcrest-foundry-stoker.png` |
| `field-ash-collector` | Sweeper Dax | `glacis` (30,30) | (30,30) | home POI free → on POI | SPAWNED | h15, afternoon, sweep-the-steps, (30.5, 30.5) | visible | `docs/screenshots/npc-spawn-highcrest-ash-collector.png` |
| `field-disgraced-scribe` | Scribe Malen | `archives` (22,12) | (22,11) | adjacent N of archives — POI holds legacy "Archivist Orla"; N first free | SPAWNED | h15, afternoon, check-the-instruments, (38.16, 13.5) (routine at smuggler-nook, talks Vex) | visible ("Scribe Malen") | `docs/screenshots/npc-spawn-highcrest-disgraced-scribe.png` |
| `field-siege-deserter` | Sergeant Thorne | `bastion-yard` (18,28) | (18,27) | adjacent N of bastion-yard — POI holds legacy "Granite Bastion Quartermaster"; N first free | SPAWNED | h15, afternoon, drill-with-the-levy, (18.16, 28.5) (talks Garr) | visible (with Garr) | `docs/screenshots/npc-spawn-highcrest-siege-deserter.png` |
| `field-cinder-apothecary` | Sister Vesper | `ash-shrine` (24,15) | (24,14) | adjacent N of ash-shrine — POI holds Elias (earlier in list); N (24,14) first free | SPAWNED | h18:02, evening, cut-willow-bark, moving at (18.09, 14.02) during the 18:00 walk ash-shrine→mess-hall | visible (captured mid-walk on open street; static ash-shrine/mess-hall labels are hidden by overlay) | `docs/screenshots/npc-spawn-highcrest-cinder-apothecary.png` |
| `field-mad-prophet` | Old Cinder-Tongue | `threshold-stair` (24,20) | (24,19) | adjacent N of threshold-stair — POI holds Sola (earlier in list); N (24,19) first free (S (24,21) is blocked by camp banner) | SPAWNED | h12, midday, sort-the-goods, (10.84, 12.5) (routine at mess-hall, talks Dax; bubble captured) | **hidden** (see z-order note; talk bubble readable) | `docs/screenshots/npc-spawn-highcrest-mad-prophet.png` |

Field NPCs (10): placed in the hub by home POI as instructed; **awaiting Ivaylo's decision** whether they should appear in the hub/act world or only in their missions.

## What was in `act4-world` before (legacy records)

`towns[0].npcs` had **13** legacy records (12 without id + `field-relic-smuggler` with id):
- Untouched (13): Marshal Vance (32,12, `npc.vance`), Harbor Marshal Veyra (38,12, `npc.veyra`), Weaponsmith Elda (16,12, `npc.elda`), Archivist Orla (22,12, `npc.orla`), North Gate Sentinel (26,6, `npc.gate_n1`), North Gate Halberdier (30,6, `npc.gate_n2`), South Gate Bombardier (26,32, `npc.gate_s1`), South Gate Lookout (30,32, `npc.gate_s2`), Ash-Cup Mess Steward (10,12, `npc.mess`), Siege Powder-Sergeant (10,28, `npc.powder`), Granite Bastion Quartermaster (18,28, `npc.bastion`), Caldera Cistern-Tender (32,28, `npc.cistern`), `field-relic-smuggler` Vex the Ash-Runner (38,13, `npc.relic_smuggler`).
- No legacy record matched any of the 13 same-person names, so none was upgraded or moved.

After: **26** records = 13 untouched legacy + 13 new id records. Map `text` keys 32 → 45.

## Map edits (`src/worlds/act4-world.map.json` only)

1. Kept all 13 legacy records exactly as they were (ids included only where already present).
2. Appended the 13 `{id, name, x, y, text}` records (table above).
3. Added 13 text keys (pattern `Name: greeting` from `npcs.json`; field NPCs use `line_first` from `field-npcs.json`; existing `npc.vance`/`npc.veyra`/`npc.elda`/`npc.orla` etc. kept unchanged):
   `npc.rowan`, `npc.vok`, `npc.elias`, `npc.ash_scout`, `npc.siege_sapper`, `npc.greystone_sentry`, `npc.threshold_penitent`, `npc.foundry_stoker`, `npc.ash_collector`, `npc.disgraced_scribe`, `npc.siege_deserter`, `npc.cinder_apothecary`, `npc.mad_prophet`.
4. Nothing else in the map changed (semantic diff: 13 text keys + 13 appended records).

## Tests & checks (real outputs)

- Guard `tests/npc-spawn-highcrest.test.ts` → **8/8 passed**: home POIs match `npc-routines.json`; each of 13 ids exactly once with name/tile/text; home POI or direct distance-1 neighbour whose POI is held by a legacy/earlier NPC; all 13 tiles walkable with no other town NPC / hub NPC / unit / object; no two town NPCs share a tile; 13 legacy records exact and no duplicate legacy person; 26 total records (12 id-less legacy); all 13 resolve as routine town NPCs, morning at scheduled morning POI, walkable through a full day (0..1200 s step 2); BLOCKED list empty.
- Targeted old tests together with the guard (25 files): `npc-spawn-highcrest`, `npc-spawn-oakhaven`, `npc-spawn-thornwick`, `phase5-npc-routines`, `paket12-anim`, `town-npc-motion`, `town`, `act-worlds`, `act4-large-maps`, `highcrest-town`, `campaign-act4`, `act4-side-quests`, `one-map-per-act`, `world-zones`, `q10-npc-registry`, `voice-coverage`, `town-npcs`, `town-hub-npc-env-anims`, `q17-town-pass`, `hub-evolution`, `lore-text`, `q10-all-map-reachability`, `campaign-holdings-integration`, `paket18-night-town`, `town-dialogue-nodes` → **25 files, 328/328 passed**.
- `npx tsc --noEmit` → **0 errors**; `npx tsc --noEmit -p tsconfig.sw.json` → **0 errors**.
- `npx @biomejs/biome@2.6.8 lint --diagnostic-level=error tests/npc-spawn-highcrest.test.ts tools/npc-spawn-highcrest-live.mjs src/worlds/act4-world.map.json` → **0 errors**.
- `npx vite build` → **OK**; `assets.json` / `public/chapter1-manifest.json` NOT touched.
- `node tools/check-repo.mjs` → fails **only** on the 13 new PNGs having no `assets.json` provenance entry (expected; main session adds provenance).

## Live screenshots (Playwright Chrome `channel:'chrome'`, headless, production `vite preview` on 5311, 1280×720, stopped at end)

Probe: `tools/npc-spawn-highcrest-live.mjs`; report: `.planning/npc-spawn-highcrest-live.json`; **0 page errors, 0 console errors**, all 13 scenes found + on screen.
URL `?mission=act4-world&hero=warrior,m,medium&playtest=1&time=<hour>`, camera via `__game.centerOn`, zoom 3 notches (96 px/tile), hero placed within 4 tiles so `refreshMarks` labels the nearby NPCs, paused via `Pause` key. Screenshots for Vesper were taken mid-walk at the 18:00 evening transition (`time=17` stepped to 18:00); Elias and Cinder-Tongue were captured with an active talk bubble.

### Honest caveat — name labels hidden/partial under overlay art (pre-existing engine z-order)

World name labels are drawn in `renderer.setMarks` into a layer inserted with `this.world.addChildAt(layer, 2)` (`src/render.ts`), i.e. **below** `atlasOverlay.groundLayer` and later world children (cobblestone patches, forge brazier, props). At several Highcrest POIs the fixed label spot (above the NPC) falls under that overlay and is covered. This is the same pre-existing issue documented for Oakhaven (fix would be one line moving the marks layer — `src/render.ts` is on the forbidden list here):

- **Brother Elias the Scorched** (ash-shrine h15): label fully hidden under the cobblestone overlay. All his routine phases are at ash-shrine, so no other POI is available; captured with his active talk bubble (`I looked directly at the Shattered Beacons when they first ignited. Now I only see the heat of blood.`) so the speaker is identifiable.
- **Old Cinder-Tongue** (mess-hall h12): label fully hidden under the mess-hall/cobblestone overlay; also checked statically at threshold-stair and during his 14:00 walk on the cobblestone plaza — hidden there too. Captured with his active talk bubble (`Gold melts, iron bends, flesh chars — only the ash remains equal under the Sovereign's sky!`).
- **Penitent Sola** (forge-floor h19): label partially covered by the forge brazier art — "Penitent" is readable, "Sola" is underneath the art. At her other POIs (threshold-stair, ash-shrine, archives) the label is fully hidden. She is captured at forge-floor while talking to Vok; her sprite is visible.
- **Forgemaster Vok** (forge-floor h12): label partly covered by the same forge brazier art ("Forgemast?r Vok" readable); his sprite and Brann's are visible side by side. All his phases are at forge-floor.
- **Sister Vesper**: captured mid-walk on the open street at 18:02 (ash-shrine→mess-hall), where her label "Sister Vesper" is fully visible; at static ash-shrine/mess-hall the label is hidden by overlay.

All other 8 NPCs (`rowan-commander`, `ash-scout`, `siege-sapper`, `greystone-sentry`, `foundry-stoker`, `ash-collector`, `disgraced-scribe`, `siege-deserter`) have their name label readable in the screenshot (several are talk pairs / appear alongside a legacy role NPC on the routine POI — map records themselves are on distinct adjacent tiles, not stacked).

## Not touched

`src/render.ts`, `src/main.ts`, `src/mission.ts`, `src/sim/path.ts`, `src/terrain.ts`, `src/minimap.ts`, `src/worlds/act1-world.map.json`, `src/worlds/act3-world.map.json`, `public/data/content/npc-routines.json`, `public/data/content/npcs.json`, `public/data/content/field-npcs.json`, `assets.json`, `public/chapter1-manifest.json`, `docs/DEEPSEEK-STATUS.md`, `STATE.md`, `TASKS.md`, `docs/AGENT-QUEUE.md`, `HANDOFF.md`, `tools/HANDNOTE.md`, `docs/MUSE-CORRECTIONS.md`, `docs/CODEX-STATUS.md`, `docs/ivan-paket19/`, `public/art/paket19/`, `docs/ivan-paket18/`, `public/art/paket18/`. No new art, UI styles, mechanics, routine/talk/change edits.

## Remaining

- Add `assets.json` provenance for the 13 new screenshot PNGs (main session; expected `check-repo` failure only for these).
- Optional (for main session): move the marks/labels layer above `atlasOverlay.groundLayer` in `src/render.ts` so Elias/Cinder-Tongue/Sola/Vok labels at their Highcrest POIs are fully readable too.
- Ivaylo decision: the 10 field NPCs currently placed in the hub by home POI — keep in hub or restrict to missions.
