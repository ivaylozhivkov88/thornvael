# 16-Direction Sprite Audit

Audited `d:\ROM 2 clone\_wt-vel2\public\sprites\**\*.json` (61 JSON files total) against `public/data/monsters.json` (44 families + 4 bosses), `public/data/content/bosses.json` (16 bosses), `public/data/content/mercenaries.json` (24 mercs), `public/data/content/npcs.json` (29 town NPCs), and `public/data/content/field-npcs.json` (46 field NPCs).

Read-only audit — no source, asset, queue, or status files were modified.

## Summary

| Category | Count | Notes |
| --- | ---: | --- |
| Total sprite JSON files in `public/sprites/` | 61 | 56 top-level unit sheets + 3 helmet overlays + 2 `hero16/` metadata files |
| **True 16-dir sheets** (`staged !== true`, `directions: 16`, 416 frames) | 9 | Heroes/classes + `flintback` + `golem` (plus 3 helmet overlays) |
| **Staged sheets** (`meta.thornvael.staged: true`, 416 frames) | 47 | Interpolated/mirrored from 2–6 `sourceDirs` |
| **Missing dedicated sheet** (monster families) | 2 | `bog-leech`, `cultist-warden` |
| **Missing dedicated sheet** (content bosses) | 12 | Only 4 of 16 bosses in `content/bosses.json` have a sheet (all 4 staged) |
| **Missing dedicated sheet** (mercenaries) | 24 | Reuse the 4 true 16-dir class sheets (`warrior`, `archer`, `mage`, `necromancer`) |
| **Missing dedicated sheet** (town NPCs) | 29 | No dedicated 16-dir sheets |
| **Missing dedicated sheet** (field NPCs) | 46 | No dedicated 16-dir sheets |

## 1. True 16-Direction Sheets (`staged !== true`)

All have `directions: 16`, `frames: 416`, `anims: 6`, and no `staged: true` flag:

- `archer.json` (base class / archer mercs)
- `flintback.json` (monster family — **the only monster family with a true 16-dir sheet**)
- `golem.json` (summon / unit)
- `hero.json` (generic hero)
- `hero-warrior.json` (hero warrior)
- `hero-warrior-mixamo.json` (hero warrior Mixamo variant)
- `mage.json` (base class / mage mercs)
- `necromancer.json` (base class / necromancer mercs)
- `warrior.json` (base class / warrior mercs)

Helmet overlays (also `directions: 16`, `frames: 416`, `anims: 6`):
- `helmets/helmet-great.json`
- `helmets/helmet-horned.json`
- `helmets/helmet-kettle.json`

Non-sheet metadata JSONs:
- `hero16/pieces.json` (0 frames)
- `hero16/body-weapons/body-weapons.json` (0 frames)

## 2. Staged Sheets (`meta.thornvael.staged: true`)

All 47 sheets have `directions: 16`, `frames: 416`, `anims: 6`, `staged: true` (and `mirroredDirs: 0` in metadata). Listed by `sourceDirs` count:

### 6 source dirs (2)
- `imp` — `[2,4,6,10,12,14]` *(not in `monsters.json` families/bosses)*
- `thorn-boar` — `[2,4,6,10,12,14]`

### 5 source dirs (4)
- `briar-hound` — `[0,2,6,10,14]`
- `cinder-shaman` — `[0,2,6,10,14]`
- `fallen-shaman` — `[0,2,6,10,14]`
- `gnoll` — `[0,2,6,10,14]` *(not in `monsters.json` families/bosses)*

### 4 source dirs (5)
- `glasswing` — `[2,6,10,14]`
- `gloom-stag` — `[2,4,12,14]`
- `mire-wisp` — `[2,6,10,14]`
- `quill-fiend` — `[2,4,12,14]`
- `ruin-mite` — `[2,6,10,14]`

### 3 source dirs (1)
- `rootbound` — `[0,2,14]`

### 2 source dirs (35 — highest visual gap among staged sheets)
**Bosses (4 — in both `monsters.json` and `content/bosses.json`):**
- `ashkarath` — `[2,14]`
- `gorrathul` — `[2,14]`
- `morvessa` — `[2,14]`
- `vesperion` — `[2,14]`

**Monster families (31):**
- `anvilmaw-smith` — `[2,14]`
- `ash-weaver` — `[2,14]`
- `basalt-brute` — `[2,14]`
- `cinderhorn` — `[2,14]`
- `cinderling` — `[4,12]`
- `claw-viper` — `[2,14]`
- `crowned-maw` — `[2,14]`
- `doom-knight` — `[2,14]`
- `dune-beast` — `[2,14]`
- `dune-lurker` — `[2,14]`
- `dune-scarab` — `[2,14]`
- `fetish-blowdart` — `[2,14]`
- `frost-bell` — `[2,14]`
- `greater-mummy` — `[2,14]`
- `hollow-king` — `[2,14]`
- `hollow-knight` — `[2,14]`
- `ironbark` — `[2,14]`
- `lantern-eel` — `[2,14]`
- `maggot-swarm` — `[2,14]`
- `night-orchard` — `[2,14]`
- `pale-burrower` — `[2,14]`
- `redglass-drake` — `[2,14]`
- `rift-moth` — `[2,14]`
- `salt-crab` — `[2,14]`
- `sand-raider` — `[2,14]`
- `silt-colossus` — `[2,14]`
- `spore-matron` — `[2,14]`
- `storm-kite` — `[2,14]`
- `stormtree` — `[2,14]`
- `wendigo-bruiser` — `[2,14]`
- `witch-doctor` — `[2,14]`

## 3. Missing Dedicated Sprite Sheets

### Monster families (`public/data/monsters.json`, 2 of 44 missing)
- `bog-leech`
- `cultist-warden`

### Content bosses (`public/data/content/bosses.json`, 12 of 16 missing)
- `arch-mage-malrik`
- `arch-warden-korrath`
- `baron-vane`
- `elder-juggernaut`
- `ember-overlord-vorak`
- `grok-tar`
- `krag-ironhide`
- `lady-selene`
- `lord-captain-korvus`
- `matriarch-voss`
- `mordred-the-ashen`
- `velen`

### Mercenaries (`public/data/content/mercenaries.json`, 24 total)
0 dedicated sheets. All 24 fall back to the 4 true 16-dir class sheets (`warrior`, `archer`, `mage`, `necromancer`).

### NPCs
- Town NPCs (`public/data/content/npcs.json`): 0 of 29 have dedicated sheets.
- Field NPCs (`public/data/content/field-npcs.json`): 0 of 46 have dedicated sheets.

## 4. Prioritized Generation List for Ivaylo

1. **P0 — Missing monster families (2):** `bog-leech`, `cultist-warden` (no dedicated sheet at all).
2. **P1 — Main campaign bosses (4, currently only 2 `sourceDirs`):** `morvessa`, `gorrathul`, `vesperion`, `ashkarath`.
3. **P2 — Missing content bosses (12):** `velen`, `grok-tar`, `mordred-the-ashen`, `krag-ironhide`, `lady-selene`, `matriarch-voss`, `elder-juggernaut`, `lord-captain-korvus`, `arch-mage-malrik`, `arch-warden-korrath`, `ember-overlord-vorak`, `baron-vane`.
4. **P3 — 2-dir staged monster families (31):** upgrade `[2,14]` / `[4,12]` sheets to full 16-dir (prioritize Act 1 & high-frequency enemies first: `doom-knight`, `hollow-knight`, `hollow-king`, `sand-raider`, `dune-beast`, `dune-lurker`, `dune-scarab`, `cinderling`, `cinderhorn`, `ash-weaver`, `basalt-brute`, `witch-doctor`).
5. **P4 — 3–6 dir staged sheets (12):** `rootbound` (3), `glasswing`, `gloom-stag`, `mire-wisp`, `quill-fiend`, `ruin-mite` (4), `briar-hound`, `cinder-shaman`, `fallen-shaman`, `gnoll` (5), `imp`, `thorn-boar` (6).
6. **P5 — Mercenaries & NPCs (optional):** Mercenaries already have true 16-dir class sheets (`warrior`, `archer`, `mage`, `necromancer`); town/field NPCs can use portrait/static or class-derived sheets until custom ones are needed.
