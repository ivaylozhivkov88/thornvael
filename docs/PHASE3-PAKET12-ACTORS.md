# Phase 3A — paket12 16-dir actors (part A: 16-dir actors, 6 NPC variants, 24 mercenary names)

Date: 2026-12-23 (session ~21:20–22:25 Sofia). Branch `feat/phase3a-paket12-actors` (local commits only, not pushed).
Worktree: `D:\ROM 2 clone\_wt-p3a` — created on D: instead of the C: temp path because **C: had only ~3 GB free** and the initial C: worktree checkout failed with "not enough space on the disk". `node_modules` is a junction to `D:\ROM 2 clone\game\node_modules` (no npm install).

## 1. Runtime pipeline (new)

- **`tools/make-paket12-anim-manifest.mjs`** → **`public/art/paket12/anim.json`** (105 KB): compact runtime manifest for actor units `paket12-001`…`119` — **119 units, 378 clip sheets** (the whole set minus hero pieces 120–160). Each clip carries `file`, `sheet`, `cell`, `pivot`, `baseline`, 4×4 grid. Values come from `public/art/paket12/manifest.json` (cellSize/pivot/baseline per clip); replacement sheets get `cell = sheet/4`, `baseline = round(cell*0.97)`. Art files in `public/art/**` were only read, never modified.
- **`src/sprites/paket12-anim.ts`**:
  - `Paket12Atlas` / `loadPaket12Atlas(unit)` (module cache + in-flight dedupe + `releaseAllPaket12Atlases`, `getLoadedPaket12Atlas`, `loadedPaket12Units`), lazy decode per actor.
  - **Keying at load**: WebP VP8X alpha flag detected (`webpHasAlpha`). All sampled paket12 sheets are **already RGBA alpha, 0 magenta pixels** → used directly as alpha bitmap. paket13/14/15 replacement sheets are **opaque RGB on #FF00FF** → decoded to a canvas and chroma-keyed to alpha (`keyMagentaRgba`: strong magenta → alpha 0, balanced magenta fringe → despilled toward green). Measured on `paket13-022-walk`: 100% opaque before → 15–40% figure after keying, residual strong magenta <0.01% (test threshold; 35 px of decorative pink remain, backdrop removed).
  - **Cutting/trim**: 16 cells per sheet via texture frames (no image cropping of files, no per-frame rescale). Pivot/baseline per clip from manifest; uniform scale per actor = `PAKET12_DISPLAY_PX[kind] / cellWidth` (**boss 132 px cell, enemy 78, merc/town/field NPC 62**), applied to container scale only.
  - Clips: `walk/idle/attack/hit/death/special`. Sim mapping in `resolvePaket12Clip`: stand → `idle` if sheet has it, else `walk` cell 0; walk → `walk` (or `idle` when standing for idle-capable NPCs); attack → `attack`; cast → `special` else `attack`; hurt → `hit`; die → `death` (held; **takes precedence over a held special**); block → `attack`; a boss roar/phase callout (`triggerBossRoar` → `triggerSpecial`) holds `special`.
  - `Paket12AnimSprite`: 16-direction cell selection via `dir16SectorForSimDir` (sector 0 = S … 15 = SSW, same as `DIR16_SECTORS`), additive hit-flash silhouette decaying with `hitFlashDecay`, status tint/stone, uniform scale, no mirroring needed.
  - `Paket12TownPool`: pooled town NPC sprites driven by the town patrol motion (`idle`/`walk`, patrol direction).
- **`src/data/paket12-actors.ts`**: roster/resolver for bosses, enemies, mercs, town NPCs, field NPCs.
- **Render integration** (`src/render.ts`): lazy load per actor on demand (units) and for all town/field NPC ids placed in the active town (`ensureTownPaket12`); upgrade in the draw loop replaces legacy/ paket-6 sprites with `Paket12AnimSprite` once decoded; update loop drives pose/tint/flash; `triggerBossRoar` holds special; `unitArt` inspect includes `kind: 'paket12-actor'`; diagnostic `paket12Loaded()` added to the debug bridge (`src/main.ts`).
- **`src/render/atlas-overlays.ts`**: town folk loop draws individual 16-dir NPC sheets (`Paket12TownPool`) ahead of the shared painted townsfolk roles once that NPC's atlas is decoded; fallback stays for any NPC without an atlas.
- `src/sprites/anim-sprite.ts`: `AnimSprite` union includes `Paket12AnimSprite`.
- **Curated replacement clips baked into `anim.json`** (all present on disk, read from paket13/14/15):
  - 007 Mordred: walk/hit/death (13-015); 010 Matriarch Voss: walk/attack (13-007) + death (13-008); 025 Henric Voss: death (13-014); 031 Edda Karg: walk (13-016); 034 Rook Sallow: walk/attack/hit (13-017; no paket13 death exists → paket12 death kept); 078 Sawyer Dobb: walk/idle (13-018); 074 Joren, 075 Oswin, 077 Talia, 079 Hale, 080 Tomas, 081 Vane: walk/idle (+attack for 074, 079) from 13-036…041.
  - 021–044 all mercenaries: **special** sheet from `paket15-003-merc-0NN-special.webp`.

## 2. Actors wired in game

- **Bosses — 16/16** (`paket12-001`…`016`) mapped to the 16 `bosses.json` ids in report order: morvessa, gorrathul, vesperion, ashkarath, velen, grok-tar, mordred-the-ashen, krag-ironhide, lady-selene, matriarch-voss, elder-juggernaut, lord-captain-korvus, arch-mage-malrik, arch-warden-korrath, ember-overlord-vorak, baron-vane. Resolved by unit family (boss ids used in maps) and, for lady-selene/matriarch-voss whose bosses.json family is `witch-doctor`/`maggot-swarm`, only for units carrying the `boss` mod. Canon kept: Vesperion Act 3, Ashkarath Act 4, Vorak as Act 4 overlord phase entry.
- **Enemies — 2 families**: `bog-leech` (`017`, 5 clips, 512 cell → 78 px) and `cultist-warden` (`018`, 5 clips, 400 cell). Both previously had no paket-6 art (listed as missing in paket6-enemies tests); now drawn with full 16-dir sheets.
- **Town NPCs — 29/29** (`paket12-045`…`073`) bound by `npcs.json` order (069 Mara, 070 Rolf, 071 Aldric, 072 Elowen, 073 Toren checked). Drawn in whichever town map places them (e.g. Thornwick: Hobb 045, Marta 046, Garrick 047, Fenwick 048…).
- **Field NPCs — 46/46** (`paket12-074`…`119`) bound by `field-npcs.json` order, drawn wherever maps place those ids as town folk.
- **6 new NPC variants (chosen per Ivan's order)** — the paket13 block C variant sheets (`paket13-022`…`027`) + paket15-004 completions + paket14-014 single-boot fix are now the clips used for those six field NPCs (replacing the paket12 sheets for them):
  | Field NPC id | Unit | Walk / idle / attack sources |
  |---|---|---|
  | `field-threshold-penitent` Penitent Sola (male) | 092 | 13-022 walk+idle, 15-004-022 attack |
  | `field-foundry-stoker` Stoker Brann (no shirt) | 093 | 13-023 walk+idle, 15-004-023 attack |
  | `field-willow-deserter` Corporal Vane (torn insignia) | 096 | 13-024 walk, 14-014 idle+attack |
  | `field-bridge-tinker` Tinker Pip (youth) | 099 | 13-025 walk+idle, 15-004-025 attack |
  | `field-marsh-flagellant` Penitent Garr | 105 | 13-026 walk+idle, 15-004-026 attack |
  | `field-cliff-falconer` Warden Mirella (bow+falcon) | 109 | 15-004-027 walk+idle, 13-027 attack |
  Decision note: the paket12 originals remain untouched on disk and in `public/art/paket12/manifest.json`; the choice "old paket12 vs new paket13/15" was made in favour of the **new** variants per Ivan's "6 нови NPC" instruction (recorded here; old sheets can be restored by reverting the `OVERRIDES` block in the tool).
- **24 mercenary names** (paket12-162 §1 / paket13-044) bound to the existing 24 `mercenaries.json` records by **id** (ids, portraits and saves unchanged — no migration needed):
  - `src/missioncontent.ts` `mercContent` now returns the drafted `name` + spec `className` for the selected record; `mercHireLine` also uses the drafted name.
  - `src/townui.ts` tavern uses the drafted name for offer buttons and shows `Name — Class` in the detail panel.
  - Mapping (name / spec class → art unit → existing merc id): Bram Tolliver W → 021 → merc-thornwick-levyman; Sella Marrow N → 022 → merc-parish-sexton; Odo Fenwick A → 023 → merc-alder-poacher; Marta Quill M → 024 → merc-hedge-leech; Henric Voss W → 025 → merc-greywood-chopper; Pella Rusk A → 026 → merc-redmarsh-slinger; Corvin Ash M → 027 → merc-lantern-novice; Dunstan Hale W → 028 → merc-salt-mercenary; Ivo Silt N → 029 → merc-tomb-notary; Agnes Thorne A → 030 → merc-dune-houndmaster; Pell Durn W → 031 → merc-quarry-sapper; Ysolde Marr M → 032 → merc-cistern-acolyte; Tam Wick A → 033 → merc-harbor-arbalest; Rook Sallow N → 034 → merc-drowned-arbiter; Edda Karg W → 035 → merc-oakhaven-marine; Silas Pence M → 036 → merc-storm-channeler; Wren Hallow A → 037 → merc-slag-hound-sniper; Berric Stone W → 038 → merc-ironclad-turncoat; Odile Fenn N → 039 → merc-catacomb-bailiff; Casper Lint A → 040 → merc-obsidian-sapper; Hulda Brask M → 041 → merc-ash-battlemage; Fenwick's Nephew W → 042 → merc-ironcamp-halberdier; Maren Quist N → 043 → merc-triage-surgeon (data record is mage; spec class shown); Aldo Pruitt A → 044 → merc-penitent-flagellant (data record is warrior; spec class shown). All 24 data ids are covered once; 22 class hints match, 2 mismatches above are visible honestly.

## 3. Live verification (Playwright, channel `chrome`, headless, 1280×720, 0 console/page errors)

Preview: `npx vite preview --port 5291` on `http://localhost:5291/thornvael/` (stopped at the end). Probe scripts: `tools/phase3a-live.mjs` (town/boss/enemies) and `tools/phase3a-probe2.mjs` (variant close-up, tavern, clean boss special/death). Reports written to `.planning/phase3a-*.json`.

Screenshots in `docs/screenshots/` (all reviewed):
- `phase3a-town-variants.png` / `phase3a-town-vane-pip.png` / `phase3a-town-corporal-vane.png` — Thornwick townfolk rendered with 16-dir sheets, full-body figures with limbs; loaded list shows 17 town/field NPC atlases incl. **096, 099, 074, 075, 077, 078**. Corporal Vane close-up shows the thin ragged deserter figure with torn gear; Tinker Pip on the right edge at his stall tile.
- `phase3a-town-oakhaven-npcs.png` — market square with Master Hobb / Widow Marta style p12 town NPCs (full painted figures, no magenta halo).
- `phase3a-tavern-mercs.png` — real tavern panel (`town-panel`, opened via `townTap` on the tavern tile): detail heading **"Henric Voss — Warrior"**, offer buttons **Bram Tolliver / Odo Fenwick / Corvin Ash**. Text check: draftedHit = Bram Tolliver, Odo Fenwick, Henric Voss, Corvin Ash.
- `phase3a-boss-ashkarath-special.png` — live Ashkarath fight in `cinder-throne`: `unitArt` = `kind: 'paket12-actor', unit: 'paket12-004', resolvedClip: 'special', frame: 'special/N'` (boss special pose active; telegraph ring overlaps part of the figure).
- `phase3a-boss-ashkarath-death.png` — same boss with `hp=0`, `resolvedClip: 'death', frame: 'death/13'`, large horned/armoured corpse lying on the floor, dialogue dismissed, hero alive.
- `phase3a-enemies-bog-leech-cultist.png` — Act 1 world cluster of 13 `bog-leech`/`cultist-warden`: six inspected units all `kind: 'paket12-actor', unit: 'paket12-017'`, full segmented leech bodies, no magenta background.

## 4. Tests / checks

- `npx vitest run tests/paket12-anim.test.ts` → **12/12 passed** (manifest 119 units/378 sheets, files on disk, bosses/enemies/mercs/NPC clips, curated overrides, 6 variant sources, boss & enemy roster vs live data, 29+46 NPC order, 24 merc names/classes/ids, keying pure + real sheets, clip fallbacks, sprite sector/scale/flash/special/death).
- Regression subset: `paket6-bosses`, `paket6-enemies`, `sprites`, `town-npcs`, `town-npc-motion`, `unit-animation`, `merc-follow`, `q10-npc-registry` → **8 files, 54/54 passed**.
- `npx tsc --noEmit` → **0**; `npx tsc --noEmit -p tsconfig.sw.json` → **0**.
- `npx vite build` → OK (PWA precache 178 entries; `assets.json`/`chapter1-manifest.json` NOT touched).
- Biome: no `biome` binary/package in this repo's `node_modules` (checked); lint step not run here — integration should run the repo's linter.
- Not run: full 427-file vitest suite, `check:repo`/`check:atlases`.

## 5. BLOCKED / remaining (honest)

- **paket12-019 (elite affixes sheet)** and **paket12-020 (super-uniques sheet)** are NOT single-actor 16-dir sheets: each cell is a different actor (16 affixes / 16 super-uniques), so they cannot be wired as a 16-dir sprite of one unit. Documented in `PAKET12_NON_ACTOR_UNITS`; the sim continues to use existing elite affix / super-unique presentation. Their paket13-001/002/003 + 15-003 super-unique special sheets are likewise roster sheets, not per-actor animations.
- **Hero 120–160** excluded (part B).
- **Mercenary in-world sprites**: the tavern names/classes and roster mapping are bound (screenshot proof), but hired merc units in the field still render from their existing kind/legacy art; no per-hired-merc 16-dir sprite swap was wired (render has no clean per-offer merc id at spawn time — left for integration/next pass). Art units 021–044 with specials are ready in `anim.json`.
- **Field NPC visibility**: field NPCs only appear where a map places that id as town folk (e.g. Thornwick has Vane/Pip/Oswin/Talia/Dobb/Joren), so not all 46 can be shown on one screen; the other five NPC variants (Sola, Brann, Garr, Mirella) are wired identically but not placed in Thornwick, so they were not visually captured live.
- **Boss attack clip** was not captured in the probes (the caster boss stayed on walk/special; special and death were proven). `attack` clip path is identical and covered by unit test.
- **Assets inventory**: `assets.json` / `public/chapter1-manifest.json` deliberately untouched per instructions — integration must register the art pack (and decide whether `anim.json` counts as generated manifest).
- **Magenta residual**: short casual fringe may still exist on paket13/14/15 sheets where pink/magenta accents are legitimately part of a sprite (e.g. necromancer runes); strong backdrop removed, no halo observed in screenshots.
- No push; commits are local on `feat/phase3a-paket12-actors`.
