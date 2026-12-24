# NPC spawn — Thornwick (Act 1): `act1-world`

Date: 2026-12-24 ~16:20 Sofia. Branch `feat/npc-spawn-thornwick` (local commits only, **no push**).
Scope: the 4 Thornwick town NPCs from `thornvael-npc-spawn-paket-deepseek.md` (task 1). Nothing else touched.

## Result — 1 spawned, 3 BLOCKED

| NPC id | Name | Home POI (tile) | Result |
|---|---|---|---|
| `npc-dunstan-innkeeper` | Dunstan | `tavern` (10,11) | **SPAWNED** by id in `src/worlds/act1-world.map.json` → `towns[0].npcs` (`{"id":"npc-dunstan-innkeeper","name":"Dunstan","x":10,"y":11,"text":"npc.dunstan"}`) + map text `npc.dunstan` (his existing `npcs.json` greeting). |
| `npc-marlow-reeve` | Reeve Marlow | `reeve-hall` (12,13) | **BLOCKED** — tile 12,13 is already occupied by the legacy role record `{"name":"Reeve Marlow","x":12,"y":13,"text":"npc.reeve"}` (no `id`), same person/POI. Adding the id record would stack two town NPCs on one tile (fails `act1-book-givers` "never stacks two town NPCs on one tile"). Not moved. |
| `npc-edda-miller` | Edda the Miller | `mill` (26,13) | **BLOCKED** — tile 26,13 is already occupied by the legacy role record `{"name":"Edda the Miller","x":26,"y":13,"text":"npc.miller"}` (no `id`), same person/POI. Not moved. |
| `npc-vaelen-arcanist` | High Arcanist Vaelen | `academy` (22,14) | **BLOCKED** — tile 22,14 is already occupied by another legacy role NPC `{"name":"Academy Scribe","x":22,"y":14,"text":"npc.scribe"}` (a different character, not Vaelen). Not moved and the scribe was not overwritten. |

Notes:
- All 4 tiles are walkable, in bounds, with no building object or unit on them; the blockers for the 3 are the legacy `towns[0].npcs` role records (verified live and in the guard test).
- Dunstan's tile 10,11 has no other town NPC, unit or object. The generated ambient hub NPCs `town-0-innkeeper` ("Thornwick Innkeeper") and `town-0-patron` sit at 10,10 / 11,10 (adjacent, different ids/names) — the same coexistence every other placed id NPC already has with hub folk.
- Routines, talks and changes were not edited (`public/data/content/npc-routines.json` untouched). Dunstan already had full routine data: home `tavern`, morning `tavern` / `sweep-the-steps`, evening talk with Fenwick at `tavern`; he now resolves as `routine: true`.
- Map edits are only two additions in `src/worlds/act1-world.map.json`: the `npcs[]` entry above and the `npc.dunstan` text line. JSON stays valid/pretty-printed as before.

## Tests (real outputs)

- New guard: `tests/npc-spawn-thornwick.test.ts` → **6/6 passed**:
  1. 4 home POIs match `npc-routines.json` (`reeve-hall` 12,13, `mill` 26,13, `tavern` 10,11, `academy` 22,14; hub `town-thornwick`);
  2. `npc-dunstan-innkeeper` exists exactly once in `act1-world` at 10,11 with non-empty map text containing "Dunstan";
  3. tile 10,11 walkable, no other town NPC / hub NPC / unit / object on it;
  4. Dunstan resolves as routine town NPC (plan def id, morning at 10,11, walkable all day);
  5. the 3 BLOCKED ids are absent and each blocked tile keeps exactly its 1 legacy role occupant (expected name/text);
  6. no two town NPCs share a tile in `act1-world`.
- Targeted old tests together with the new one (17 files): `npc-spawn-thornwick`, `phase5-npc-routines`, `paket12-anim`, `town-npc-motion`, `town`, `act1-book-givers`, `act1-single-map`, `act1-world`, `act-worlds`, `act1-quest-offers`, `town-hub-npc-env-anims`, `town-npcs`, `q10-npc-registry`, `thornwick-town`, `thornwick-quests`, `voice-coverage`, `audio-system` → **17 files, 115/115 passed**.
- `npx tsc --noEmit` → **0 errors**; `npx tsc --noEmit -p tsconfig.sw.json` → **0 errors**.
- `npx @biomejs/biome@2.6.8 lint --diagnostic-level=error tests/npc-spawn-thornwick.test.ts tools/npc-spawn-thornwick-live.mjs src/worlds/act1-world.map.json` → **0 errors**.
- `npx vite build` → **OK** (PWA precache built; `assets.json` / `public/chapter1-manifest.json` NOT touched).
- `node tools/check-repo.mjs` → fails **only** on the 5 new PNGs having no `assets.json` provenance entry (as expected, `assets.json` untouched); no other findings.

## Live screenshots (Playwright Chrome `channel:'chrome'`, headless, production `vite preview` on 5307, 1280×720, stopped at end)

Probe: `tools/npc-spawn-thornwick-live.mjs`; report: `.planning/npc-spawn-thornwick-live.json`; **0 page errors, 0 console errors**.
`?mission=act1-world&hero=warrior,m,medium&playtest=1&time=<hour>`, camera via `__game.centerOn`, snapshots via `__game.npcRoutines()` / `__game.npcBubbles()`.

| Screenshot | What it shows |
|---|---|
| `docs/screenshots/npc-spawn-thornwick-dunstan-innkeeper.png` | **Dunstan spawned, evening (`time=19`) at the tavern (10,11)**: routine `routine: true`, `phase: "evening"`, `activity: "share-rumours"`, `anim: "idle"`, at (10.16, 11.5), talking with Old Fenwick (`npc-fenwick-ferryman` at 10.84, 11.5) — speech bubble drawn above them: "Sit, Fenwick. The stew is hot and the rumours are free. The ale costs extra." |
| `docs/screenshots/npc-spawn-thornwick-dunstan-innkeeper-morning.png` | Dunstan spawned, morning (`time=9`) at the tavern (10,11): `phase: "morning"`, `activity: "sweep-the-steps"`, `moving: false`, at (10.5, 11.5). The name label ("Dunstan") is drawn in the marks layer but sits behind his own sprite at this tile; the evening shot above carries the bubble. |
| `docs/screenshots/npc-spawn-thornwick-blocked-marlow-reeve.png` | **BLOCKED evidence** (not a spawn): pre-existing legacy role NPC "Reeve Marlow" (`text: npc.reeve`, no id) standing at 12,13; no id-routine for `npc-marlow-reeve`. |
| `docs/screenshots/npc-spawn-thornwick-blocked-edda-miller.png` | **BLOCKED evidence**: pre-existing legacy role NPC "Edda the Miller" (`text: npc.miller`, no id) at 26,13; no id-routine for `npc-edda-miller`. |
| `docs/screenshots/npc-spawn-thornwick-blocked-vaelen-arcanist.png` | **BLOCKED evidence**: pre-existing legacy role NPC "Academy Scribe" (`text: npc.scribe`, no id) at 22,14; no id-routine for `npc-vaelen-arcanist`. |

The 3 BLOCKED NPCs deliberately have no `npc-spawn-thornwick-<name>.png` spawn shot (no fake screenshots); their shots are named `...-blocked-...` and show only the existing occupant.

## Not touched

`docs/ivan-paket18/`, `public/art/paket18/`, `docs/ivan-paket19/`, `public/art/paket19/`, `docs/DEEPSEEK-STATUS.md`, `STATE.md`, `TASKS.md`, `HANDOFF.md`, `tools/HANDNOTE.md`, `docs/MUSE-CORRECTIONS.md`, `docs/CODEX-STATUS.md`, `src/sim/path.ts`, `src/terrain.ts`, `public/data/content/npc-routines.json`, `src/missions/*.map.json`, other act worlds, `assets.json`, `public/chapter1-manifest.json`. No new art, UI styles, dialog/routine edits, or mechanics.

## Remaining / decision for Ivaylo

- Marlow, Edda and Vaelen need a decision: either (a) upgrade the existing legacy record (Marlow/Edda — same person, add `"id"` to the existing entry at 12,13 / 26,13) and resolve the Academy tile for Vaelen (the tile is held by the Academy Scribe legacy NPC), or (b) keep them as legacy role NPCs without routines. Not done here because the package says to stop and report BLOCKED when a tile is occupied / duplicates a role record.
