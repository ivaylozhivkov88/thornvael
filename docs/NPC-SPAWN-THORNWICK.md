# NPC spawn — Thornwick (Act 1): `act1-world`

Date: 2026-12-24 ~16:20 Sofia (initial spawn), updated ~17:30 Sofia (Ivaylo's decision: upgrade legacy records by id).
Branch `feat/npc-spawn-thornwick-fix` (local commits only, **no push**).
Scope: the 4 Thornwick town NPCs from `thornvael-npc-spawn-paket-deepseek.md` (task 1). Nothing else touched.

## Result — all 4 spawned by id

Decision by Ivaylo (24.12): Marlow/Edda legacy records are the same characters → upgrade **by id** on the same tiles; nobody moves. Academy Scribe stays on `(22,14)`; Vaelen goes on the nearest free adjacent tile in the academy.

| NPC id | Name | Map text | Record tile (x,y) | Home POI (`npc-routines.json`) | Result |
|---|---|---|---|---|---|
| `npc-dunstan-innkeeper` | Dunstan | `npc.dunstan` | (10,11) | `tavern` (10,11) | **SPAWNED** by id (unchanged from first pass) |
| `npc-marlow-reeve` | Reeve Marlow | `npc.reeve` | (12,13) | `reeve-hall` (12,13) | **SPAWNED** — legacy record upgraded in place: `{"id":"npc-marlow-reeve","name":"Reeve Marlow","x":12,"y":13,"text":"npc.reeve"}`; no legacy duplicate remains; tile unchanged, text unchanged |
| `npc-edda-miller` | Edda the Miller | `npc.miller` | (26,13) | `mill` (26,13) | **SPAWNED** — legacy record upgraded in place: `{"id":"npc-edda-miller","name":"Edda the Miller","x":26,"y":13,"text":"npc.miller"}`; no legacy duplicate remains; tile unchanged, text unchanged |
| `npc-vaelen-arcanist` | High Arcanist Vaelen | `npc.vaelen` (new) | (23,14) | `academy` (22,14) | **SPAWNED** on the free adjacent tile `(23,14)`; Academy Scribe legacy record stays untouched on `(22,14)` |

### Vaelen tile choice — `(23,14)`

- Around the academy POI `(22,14)` all 8 neighbours were checked with `isBlockedAt` + records/hub/units/objects: all walkable, no NPC/hub NPC/unit/object. The 4 cardinal neighbours `(22,13)`, `(22,15)`, `(21,14)`, `(23,14)` are all free.
- Chosen **`(23,14)`** — the direct east neighbour (Manhattan distance 1) of the academy POI, free/walkable, no object/unit/NPC, and it is the tile nearest Vaelen's academy talk spot: in the afternoon he talks with Widow Marta at the academy and his routine offset puts him at `(22.84, 14.5)` (the east half of the POI tile). It is also one tile from the Scribe without touching `(22,14)`.
- `npc.vaelen` added to the map `text` section: `"High Arcanist Vaelen: Speak plainly. The prism listens, and it dislikes flattery."` (same "Name: greeting" pattern as `npc.dunstan`, greeting from `public/data/content/npcs.json`) — the guard checks the text exists and contains the name.

### Live caveat (routine vs. record tile) — honest note

The routine schedule itself is data in `public/data/content/npc-routines.json` (not edited, per constraints). Every routine phase positions the NPC on the phase POI, not on the map record tile. Vaelen's routine home/POI is `academy` `(22,14)`, so live:

- night/dawn/morning/midday: Vaelen stands at `(22.5, 14.5)` — the academy POI tile, which is also the legacy Academy Scribe's tile (the Scribe stays as a non-routine legacy record there; Vaelen is drawn on top of it);
- afternoon (talk with Marta): Vaelen at `(22.84, 14.5)`, Marta `(22.16, 14.5)`, Scribe still at `(22.5, 14.5)` — the three sprites sit side by side on the academy tile;
- evening: Vaelen walks to the tavern `(10,11)`.

So the record tile `(23,14)` is his registered/spawn tile (used for the guard, occupancy and pre-routine state), but his live routine does not keep him on `(23,14)`; the academy POI is shared with the Scribe (same pre-existing pattern as other routine POIs shared with legacy role records, e.g. `market`). If a live position strictly on `(23,14)` is wanted, `npc-routines.json` (Vaelen's academy POI / offset) would have to change — that was out of scope here.

## Map edits (`src/worlds/act1-world.map.json` only)

1. `towns[0].npcs`: Marlow and Edda legacy entries (`{name,x,y,text}`) replaced by id records on the same tiles/name/text; added `{"id":"npc-vaelen-arcanist","name":"High Arcanist Vaelen","x":23,"y":14,"text":"npc.vaelen"}` after Dunstan. Academy Scribe entry untouched.
2. `text`: added `"npc.vaelen": "High Arcanist Vaelen: Speak plainly. The prism listens, and it dislikes flattery."`.
3. Nothing else in the map/JSON changed; `npc-routines.json` untouched (no routines/talks/changes edited).

## Tests (real outputs)

- Guard rewritten: `tests/npc-spawn-thornwick.test.ts` → **7/7 passed**:
  1. 4 home POIs match `npc-routines.json` (`reeve-hall` 12,13; `mill` 26,13; `tavern` 10,11; `academy` 22,14);
  2. all 4 ids exist exactly once in `act1-world` with their names, tiles and map text (non-empty; `npc.dunstan`/`npc.vaelen` contain the name);
  3. Marlow (12,13) and Edda (26,13) were upgraded in place — one record per tile, id present, no legacy duplicate of those names;
  4. Academy Scribe stays legacy on (22,14) (`npc.scribe`, no id, exactly once); Vaelen is on `(23,14)`, Manhattan distance 1 to the academy POI, tile walkable;
  5. all 4 record tiles walkable with no other town NPC / hub NPC / unit / object on them;
  6. all 4 resolve as routine town NPCs (`plan.def.id`), morning position equals the routine's scheduled morning POI, walkable all day (0..360 s);
  7. no two town NPCs share a tile in `act1-world`.
- Targeted old tests together with the guard (17 files): `npc-spawn-thornwick`, `phase5-npc-routines`, `paket12-anim`, `town-npc-motion`, `town`, `act1-book-givers`, `act1-single-map`, `act1-world`, `act-worlds`, `act1-quest-offers`, `town-hub-npc-env-anims`, `town-npcs`, `q10-npc-registry`, `thornwick-town`, `thornwick-quests`, `voice-coverage`, `audio-system` → **17 files, 116/116 passed**.
- `npx tsc --noEmit` → **0 errors**; `npx tsc --noEmit -p tsconfig.sw.json` → **0 errors**.
- `npx @biomejs/biome@2.6.8 lint --diagnostic-level=error tests/npc-spawn-thornwick.test.ts tools/npc-spawn-thornwick-live.mjs src/worlds/act1-world.map.json` → **0 errors**.
- `npx vite build` → **OK** (PWA precache built; `assets.json` / `public/chapter1-manifest.json` NOT touched).
- `node tools/check-repo.mjs` → fails **only** on the 3 new PNGs having no `assets.json` provenance entry (as expected, `assets.json` untouched); no other findings.

## Live screenshots (Playwright Chrome `channel:'chrome'`, headless, production `vite preview` on 5308, 1280×720, stopped at end)

Probe: `tools/npc-spawn-thornwick-live.mjs` (now captures Dunstan + the 3 newly spawned NPCs); report: `.planning/npc-spawn-thornwick-live.json`; **0 page errors, 0 console errors**.
`?mission=act1-world&hero=warrior,m,medium&playtest=1&time=<hour>`, camera via `__game.centerOn` (+ zoom wheel 3 notches → 96 px/tile), snapshots via `__game.npcRoutines()` / `__game.npcBubbles()`. Shots are taken paused in the quiet part of the 16 s speech-bubble cycle (for Marlow/Edda/Vaelen the report records `bubbleWindowMet: true` and `drawnBubbles: []`), so the NPC name labels are readable without overlapping bubbles.

| Screenshot | What it shows |
|---|---|
| `docs/screenshots/npc-spawn-thornwick-marlow-reeve.png` | **Marlow midday (`time=12`) at (12,13)** — routine `routine: true`, `phase: "midday"`, `activity: "sweep-the-steps"`, at (12.5, 13.5); name label "Reeve Marlow" above him; record at tile (12,13) is the single id record `npc-marlow-reeve`; hero and nearby Market Tanner/Peddler Merrin visible around. |
| `docs/screenshots/npc-spawn-thornwick-edda-miller.png` | **Edda morning (`time=9`) at the mill (26,13)** — routine `routine: true`, `phase: "morning"`, `activity: "greet-travellers"`, at (26.5, 13.5); name label "Edda the Miller" above her; record at (26,13) is the single id record `npc-edda-miller`; Vaelen/Marta/Scribe cluster visible to the left at the academy (22,14). |
| `docs/screenshots/npc-spawn-thornwick-vaelen-arcanist.png` | **Vaelen afternoon (`time=15`) at the academy POI (22,14)** — routine `routine: true`, `phase: "afternoon"`, `activity: "take-measurements"`, `anim: "special"`, `talkWith: "npc-marta-alchemist"`, at (22.84, 14.5) (offset east of the Scribe/Marta); white-bearded blue-robed Vaelen is the rightmost sprite of the academy cluster, name label "High Arcanist Vaelen" above; record at (23,14) `npc-vaelen-arcanist` / `npc.vaelen`, Academy Scribe legacy still at (22,14) (also on the snapshot at 22.5,14.5, `routine: false`). |
| `docs/screenshots/npc-spawn-thornwick-dunstan-innkeeper.png` | Dunstan spawned, evening (`time=19`) at the tavern (10,11): `phase: "evening"`, `activity: "share-rumours"`, talk with Old Fenwick, bubble visible. (Unchanged from the first pass.) |
| `docs/screenshots/npc-spawn-thornwick-dunstan-innkeeper-morning.png` | Dunstan spawned, morning (`time=9`) at the tavern (10,11): `phase: "morning"`, `activity: "sweep-the-steps"`. (Unchanged from the first pass.) |

Historical evidence from the first pass (before the decision) is kept under the old `npc-spawn-thornwick-blocked-*.png` names and no longer describes the current state.

## Not touched

`docs/ivan-paket18/`, `public/art/paket18/`, `docs/ivan-paket19/`, `public/art/paket19/`, `docs/DEEPSEEK-STATUS.md`, `STATE.md`, `TASKS.md`, `docs/AGENT-QUEUE.md`, `HANDOFF.md`, `tools/HANDNOTE.md`, `docs/MUSE-CORRECTIONS.md`, `docs/CODEX-STATUS.md`, `src/sim/path.ts`, `src/terrain.ts`, `public/data/content/npc-routines.json`, `src/missions/*.map.json`, other act worlds, `assets.json`, `public/chapter1-manifest.json`, `public/data/content/npcs.json`. No new art, UI styles, dialog/routine edits, or mechanics.

## Remaining

- Add `assets.json` provenance for the 3 new screenshot PNGs (main session) so `check-repo` is fully green.
- Optional follow-up (needs `npc-routines.json` edit, not done): give Vaelen a distinct academy POI/offset so his live routine position is `(23,14)` instead of the shared `(22,14)` academy POI with the Scribe.
