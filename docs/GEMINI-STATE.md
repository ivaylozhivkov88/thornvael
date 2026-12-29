# GEMINI-STATE — Animation Track (Thornvael)

Updated: 2026-12-29 23:55 Sofia
Scope: **Animations only** — **100% Lyra (`archer-f`) first → Act 1 ONLY** (other acts wait!).
**Approved Nano Banana Two-Tier Quality Policy (Ivaylo, 2026-12-29 22:57 Sofia):**
- **100% Nano Banana** (`gemini-nano-banana-3`) for all characters — no model switch.
- **Tier A — Full Max Quality (Lyra standard: 16 dirs, 4+4 split 8-frame walk, full actions, highest detail):** all **8 playable heroes** (4 classes × male & female) + **bosses** (incl. Act / town bosses).
- **Tier B — Packed / Quota-Optimized Nano Banana (e.g. 2×4 8-frame single sheets, 2 dirs per sheet for short clips like `hurt`, exact portrait/style fidelity, ~40–45% fewer generations):** regular **enemies, mercenaries, and town NPCs**.
Standing directive: keep exact portrait fidelity, zero wobble, redrawn limbs, smooth classic 2D ARPG feel, portrait-vs-sprite proof, live screenshots, commit+push, green CI+Deploy.
DeepSeek's files (`docs/MUSE-QUEUE.md`, `docs/AGENT-QUEUE.md`, `STATE.md`, `TASKS.md`) are NOT touched.

---

## PAUSED ON WEEKLY IMAGE-GEN HTTP 429 (`2026-12-29 22:39 Sofia`) — Reset `~2027-01-04 20:47 Sofia`
- **Batch 4 (`15/16` walk + polished `ENE` idle) complete & built locally** (awaiting `1280×720` live screenshots before push).
- **Exact HTTP 429 error (`0095d741` on `ENE` Strip B):** `RESOURCE_EXHAUSTED (code 429): You have exhausted your capacity on this model. Your quota will reset after 142h8m16s.` (at `2026-12-29T20:39:01Z` → reset **`~2027-01-04T18:47:17Z` / `2027-01-04 20:47 Sofia`**).
- **NO image-gen until weekly quota reset.** Do NOT schedule a 142h timer.
- **Saved on disk (outside repo):** `archer_f_walk_ene_stripa_1798576656260.jpg` (`ENE` Walk Strip A — great rotation/hand rule, slight left-edge lower bow-tip clip on F0; re-shoot `ENE` Strip A+B with generous left/right margin on resume for zero clip, OR shoot just Strip B).
- **Exact resume step after weekly reset (~2027-01-04 20:47 Sofia):**
  1. Generate final **`ENE` (Row 11)** walk strips (`Strip B`, or clean `Strip A + Strip B` w/ generous left/right margin using updated `archer_f_ref_row11_ENE.png`), assemble, inspect, splice Row 11 → **`16/16` complete `archer-f-walk.webp`!**
  2. Begin **`archer-f-attack.webp`** (Tier A, 16 dirs, engine/manifest already support `attack` with zero code changes!).
  3. Finish remaining Lyra actions (`cast`, `hurt`, `die`, `run`), then Act 1 priority (Tier A: heroes/bosses; Tier B packed: enemies/mercs/NPCs).

## Status: `archer-f-walk.webp` `15/16` + Polished `ENE` Idle (`16/16`)
- **Green CI + Deploy pairs confirmed:**
  - `817266ea` (portrait audit fix: all broken/old/SVG-fallback portraits + `portrait-audit.test.ts`): CI `52597620853` ✅ (`12m34s`) + Deploy `52597620858` ✅ (`32m27s`).
  - `827d5076` (429 pause + `lyra-strip-key.mjs` `--cols` & `normalize-cell`): CI `52568709340` ✅ + Deploy `52568709307` ✅.
  - `51134d57` (Batch 3 walk `12/16`: `SSW, WSW, WNW, NNW`): CI `52568455026` ✅ + Deploy `52568454850` ✅.
  - `7e8b90ee` (Batch 2 diagonals `NW, NE, SE` `8/16`): CI `52560205670` ✅ (`12m10s`) + Deploy `52560205669` ✅ (`25m39s`).
  - `47856781` (`SW` walk `5/16` + per-strip scale norm): CI `52507265095` ✅ (`18m10s`) + Deploy `52507265163` ✅ (`54m36s`).
  - `d7aae4f9` (`archer-f-idle.webp` 16-dir turnaround): CI `52453953963` ✅ (`11m17s`) + Deploy `52453953872` ✅ (`29m12s`).
  - `7cc34e5a` (includes `c823f51e` Batch 1 walk `W, E, S, N`): CI `52457815648` ✅ + Deploy `52457815595` ✅.
  - `2776147f` (WebP `-633.01 MiB`): CI `52404577703` ✅ / Deploy `52404577702` ✅; `d0d008d0`: CI `52414913673` ✅ / Deploy `52414913684` ✅.
- **Image-gen model:** `gemini-nano-banana-3` paused on weekly `HTTP 429` at `22:39 Sofia` (reset `~2027-01-04 20:47 Sofia`). Strict rules: **MAX 1 call per subagent**, **NEVER pass Strip A into Strip B**.
- **Pipeline upgrades (`tools/lyra-strip-key.mjs`):** independent per-strip height scaling (`scaleA`/`scaleB`), `--cols` on `splice`, `normalize-cell` for single-cell updates, and Tier B **`assemble-row-2x4`** (2×4 packed 8-frame single-sheet assembler w/ independent top/bottom row scaling + `tests/lyra-strip-key.test.ts` 2/2 PASS).

---

## Day-by-Day Animation Schedule (For Muse — 100% Nano Banana Free Quota)

**Quota cadence:** `gemini-nano-banana-3` free weekly quota yields **~45–50 sheets per 7-day cycle**.
- **Days 1–2 of each cycle:** burn the weekly sheet batch cleanly (**MAX 1 call per subagent**, never pass Strip A into Strip B).
- **Days 3–7 of each cycle:** non-image work — keying, splicing, tests, live browser proof, `assets.json`, commit/push, green CI+Deploy pair.

**Two-tier standard (approved by Ivaylo, 2026-12-29 22:57 Sofia):**
- **Tier A — Max Quality (Lyra standard: 16 dirs, 4+4 split 8f walk, full actions):** 8 playable heroes (`archer-f`, `warrior-m`, `warrior-f`, `mage-m`, `mage-f`, `archer-m`, `necro-m`, `necro-f`) + Act/town bosses (`morvessa`, `su-bramblefist-oakhulk` Thornmaw, `su-grok-tar` Grok'tar, `su-mordred-the-ashen`, `su-krag-ironhide`, `su-velen`).
- **Tier B — Packed `2×4` Nano Banana (`assemble-row-2x4`, ~45% fewer calls, exact portrait/style fidelity):**
  - 6 Act 1 mercenaries: `merc-greywood-chopper` (Henric Voss), `merc-thornwick-levyman`, `merc-alder-poacher`, `merc-hedge-leech`, `merc-lantern-novice`, `merc-parish-sexton`.
  - 11 Act 1 base enemies: `briar-hound`, `cinderling`, `fallen-shaman`, `flintback`, `glasswing`, `gloom-stag`, `mire-wisp`, `quill-fiend`, `rootbound`, `ruin-mite`, `thorn-boar`.
  - Act 1 NPCs (10 key Thornwick Hub NPCs + field/ambient archetypes).

### Detailed Calendar (Dec 30, 2026 – Jan 31, 2027)
| Dates | Phase / Cycle | Work | Budget | Milestone / Muse Checkpoint |
|---|---|---|---:|---|
| **2026-12-30 – 2027-01-03** | Pre-Reset Prep | 0 image-gen: push Lyra `15/16` walk + polished `ENE` idle (`16/16`), ship `assemble-row-2x4` + tests, prep refs/manifests for `archer-f-attack` & Act 1 bosses/mercs | 0 | Zero wasted calls on reset day; `15/16` live in `main` |
| **2027-01-04 night – Jan 5** | Cycle 1, Days 1–2 | Lyra `ENE` Row 11 walk (2) → `archer-f-attack.webp` 16/16 (16, 4f) → `archer-f-cast.webp` 16/16 (16, 4f) → start `archer-f-hurt.webp` (12–16) | ~46–50 | **`archer-f-walk.webp` 16/16 COMPLETE** + `attack`/`cast` generated |
| **2027-01-06 – Jan 10** | Cycle 1, Days 3–7 | Key/splice `walk 16/16`, `attack`, `cast`, `hurt`; wire `manifest.json`; live combat/cast screenshots; commit+push; CI+Deploy | 0 | Lyra shoots & casts with portrait-matched sprite, green CI+Deploy |
| **2027-01-11 night – Jan 12** | Cycle 2, Days 1–2 | Finish `archer-f-hurt.webp` (0–4) → `archer-f-die.webp` 16/16 (16) → `archer-f-run.webp` 16/16 (28–32) | ~45–50 | All remaining Lyra clips generated |
| **2027-01-13 – Jan 17** | Cycle 2, Days 3–7 | Key/splice `die` + `run`; full portrait-vs-sprite, combat/death/run live proof; green CI+Deploy | 0 | **LYRA (`archer-f`) 100% COMPLETE!** |
| **2027-01-18 night – Jan 19** | Cycle 3, Days 1–2 | Any final `archer-f-run` rows → **Act 1 Boss #1 `morvessa` (Tier A)**: 16/16 `idle` (4) + `walk` 16/16 (32) + start `attack` (10–14) | ~46–50 | `morvessa` idle+walk generated |
| **2027-01-20 – Jan 24** | Cycle 3, Days 3–7 | Key/splice `morvessa` idle+walk, wire, live browser check, green CI+Deploy | 0 | `morvessa` idle+walk live & green |
| **2027-01-25 night – Jan 26** | Cycle 4, Days 1–2 | Finish `morvessa` (`attack`/`cast`/`hurt`/`die`) → start **Act 1 Boss #2 `su-bramblefist-oakhulk` Thornmaw (Tier A)** `idle` + `walk` B1 | ~45–50 | **`morvessa` 100% COMPLETE!** |
| **2027-01-27 – Jan 31** | Cycle 4, Days 3–7 | Key/splice, live proof, green CI+Deploy | 0 | `morvessa` 100% live & green |

### Subsequent Weekly Cycles (Act 1 Priority → Remaining Heroes)
| Cycles | Dates (approx.) | Target | Tier | Pace |
|---|---|---|---|---|
| **Cycles 5–7** | Feb 2027 (~3 wks) | Remaining Act 1 main bosses: `su-bramblefist-oakhulk` (Thornmaw) + `su-grok-tar` (Chieftain Grok'tar) | **Tier A** | ~1.5 cycles / boss |
| **Cycles 8–13** | Mar – mid-Apr 2027 (~6 wks) | All **6 Act 1 Mercenaries** (start w/ `merc-greywood-chopper` Henric Voss) | **Tier B** (`2×4`) | ~1 merc / cycle (~45–48 sheets) |
| **Cycles 14–23** | mid-Apr – Jun 2027 (~10 wks) | All **11 Act 1 Base Enemies** (`briar-hound` … `thorn-boar`) | **Tier B** (`2×4`) | ~1 enemy / cycle |
| **Cycles 24–32** | Jul – Aug 2027 (~9 wks) | **Act 1 Town & Field NPCs** (10 key Thornwick Hub NPCs first) | **Tier B** (`2×4`) | ~2–3 NPCs / cycle (~16–20 sheets/NPC) |
| **Cycles 33–50** | Sep 2027 – Jan 2028 (~18 wks) | Remaining **7 Playable Heroes** (`warrior-m`, `mage-m`, `necro-m`, `archer-m`, `warrior-f`, `mage-f`, `necro-f`) | **Tier A** | ~2–2.5 cycles / hero |

*Note: If Ivaylo prefers 1 hero per class earlier (Warrior / Mage / Necro right after Lyra), swap those ahead of Cycles 8–13 with zero wasted work.*

### `archer-f` Portrait-Matched Walk Sheet (`archer-f-walk.webp`, 15 / 16 Rows Animated)
- **Shipped asset:** `public/art/hero-classes/archer-f-walk.webp` (`2560×5120`, `q=92`, `1,902,816` B, `pink=0`, `strongPink=0`, `maxPink=0.149`, `badBottoms=0`). Row 11 (`ENE`) holds the **newly polished `ENE` 247.5° back-right idle silhouette** across all 8 columns (replacing the old duplicated `E` profile) until the weekly quota reset.
- **Completed 8-frame cycles (true redrawn limbs, zero programmatic warping, locked at `by=306`):**
  - Row 4 (`W`): `diffs=[6.8, 9.9, 9.1, 7.3, 9.6, 7.1, 9.7, 6.1]`, `h=282..287`, `pink=0`
  - Row 12 (`E`): `diffs=[10.8, 6.3, 9.1, 8.7, 12.1, 4.7, 11.6, 5.1]`, `h=281..286`, `pink=0`
  - Row 0 (`S`): `diffs=[5.6, 4.4, 3.7, 6.1, 6.1, 3.4, 3.8, 4.4]`, `h=284..288`, `pink=0`
  - Row 8 (`N`): `diffs=[3.2, 2.4, 2.3, 3.2, 4.4, 4.6, 4.3, 4.1]`, `h=281..284`, `pink=0`
  - Row 2 (`SW`): height-normalized (`h=281..291`, zero F3→F4 pop), `pink=0`, `by=306`
  - Row 6 (`NW`): `diffs=[5.6, 5.0, 7.7, 6.4, 1.6, 6.3, 6.7, 4.3]`, `h=283..288`, `pink=0`, `by=306`
  - Row 10 (`NE`): `diffs=[6.3, 5.6, 5.3, 7.0, 9.0, 2.6, 6.0, 3.0]`, `h=283..287`, `pink=0`, `by=306`
  - Row 14 (`SE`): `diffs=[6.9, 7.9, 7.9, 9.7, 9.9, 3.3, 7.4, 6.3]`, `h=278..289`, `pink=0`, `by=306`
  - Row 1 (`SSW`): `diffs=[7.3, 2.4, 7.1, 4.8, 8.3, 4.4, 5.3, 4.6]`, `h=285..290`, `pink=0`, `by=306`
  - Row 3 (`WSW`): `diffs=[7.7, 8.0, 8.5, 5.0, 7.4, 7.5, 7.0, 9.4]`, `h=286..292`, `pink=0`, `by=306`
  - Row 5 (`WNW`): `diffs=[8.4, 6.6, 8.8, 5.6, 6.7, 6.8, 8.3, 7.4]`, `h=282..287`, `pink=0`, `by=306`
  - Row 7 (`NNW`): `diffs=[3.6, 5.4, 5.5, 5.3, 5.3, 3.1, 6.7, 5.4]`, `h=282..287`, `pink=0`, `by=306`
  - Row 9 (`NNE`): `diffs=[7.5, 4.2, 6.9, 5.6, 5.6, 4.7, 7.2, 5.4]`, `h=280..287`, `pink=0`, `by=306`
  - Row 13 (`ESE`): `diffs=[7.2, 8.8, 6.9, 7.1, 7.8, 9.4, 8.4, 6.4]`, `h=279..291`, `pink=0`, `by=306`
  - Row 15 (`SSE`): `diffs=[6.7, 6.1, 5.9, 6.7, 6.0, 6.5, 6.6, 5.9]`, `h=282..289`, `pink=0`, `by=306`
- **Wired:** `public/art/hero-classes/manifest.json` (`"walk"`, `cols: 8, rows: 16, frames: 8, ticksPerFrame: 2, loop: true`), `assets.json`, `tests/hero-class-anim.test.ts` (4/4 PASS), `tests/lyra-dead-target-idle.test.ts` (4/4 PASS), `tests/portrait-audit.test.ts` (5/5 PASS), `public/chapter1-manifest.json` (`offline.test.ts` 7/7 PASS), `npm run build` PASS, `npm run check:repo` PASS.
- **Live browser motion proof** (`http://127.0.0.1:4209/thornvael/`, **HTTP 200 OK**, **0 console/WebGL/404 errors**):
  - Batch 1: `docs/screenshots/archer-f-walk-b1-2026-12-29/{walk-w-f1,walk-w-f2,walk-w-f3,walk-s-f1,walk-s-f2,idle-after-walk}.png`
  - Batch 2a (`SW`): `docs/screenshots/archer-f-walk-b2a-2026-12-29/{walk-sw-f1,walk-sw-f2,walk-sw-f3}.png`
  - Batch 2b (`SE`/`NE`): `docs/screenshots/archer-f-walk-b2b-2026-12-29/{walk-se-f1,walk-se-f2,walk-se-f3,walk-ne-f1,walk-ne-f2}.png`
  - Batch 3 (`SSW`/`WSW`/`WNW`/`NNW`): `docs/screenshots/archer-f-walk-b3-2026-12-29/{walk-ssw,walk-wsw,walk-wnw,walk-nnw}.png`
  - Batch 4 (`NNE`/polished `ENE`/`ESE`/`SSE`): `docs/screenshots/archer-f-walk-b4-15of16-2026-12-29/{walk-nne,idle-ene-polished,walk-ese,walk-sse}.png` (`1280×720`, HTTP 200 OK, 0 404s, 0 WebGL errors)
- **Next:** After weekly quota reset (`~2027-01-04 20:47 Sofia`), complete `ENE` Row 11 walk (`16/16`) → remaining Lyra actions (`attack`, `cast`, `hurt`, `die`, `run`). **After Lyra 100% → Act 1 priority** (Tier A max quality: 8 heroes + bosses; Tier B packed Nano Banana: enemies, mercs, NPCs).

### `archer-f` Portrait-Matched Turnaround (16 / 16 DONE & `ENE` POLISHED)
- **Shipped asset:** `public/art/hero-classes/archer-f-idle.webp` (`320×5120`, `q=92`, `236,356` B, `pink=0`, `maxPink=0.157`, `badBottoms=0`, heights `284–288px` locked at `by=306`). Row 11 (`ENE`) polished to true `247.5°` back-right 3/4 view (empty near right arm by pouch/dagger, bow in far left hand, diagonal quiver, slight cheek/braid glimpse).
- **Source strips (outside repo):**
  - `S0` (`S/SSW/SW/WSW`): `archer_f_turnaround_s0_v3_1798502296021.jpg`
  - `S1` (`W/WNW/NW/NNW`): `archer_f_turnaround_s1_v3_1798502599080.jpg`
  - `S2` (`N/NNE/NE/ENE`): composited `ref_n_locked.png` + `S2_patch` Col 2 + `ref_ne_locked.png` + `S2_patch` Col 4 (`archer_f_turnaround_s2_n_to_ene_1798520077096.jpg`)
  - `S3` (`E/ESE/SE/SSE`): composited `ref_e_locked.png` + `S3` Col 2–4 (`archer_f_strip_s3_1798520002219.jpg`)
- **Wired:** `public/art/hero-classes/manifest.json` (`"archer-f"` actor), `assets.json`, `tests/hero-class-anim.test.ts` (4/4 PASS), `public/chapter1-manifest.json` (`offline.test.ts` 7/7 PASS), `npm run build` PASS, `npm run check:repo` PASS.
- **Live browser proof** (`http://127.0.0.1:4209/thornvael/`, **HTTP 200 OK**, **0 console/WebGL/404 errors**, exact match to bottom-left `portrait-archer-f.png`, rock-steady zero sway at `t0`/`t2`, centered inside selection ring):
  - `docs/screenshots/archer-f-turnaround-2026-12-29/portrait-vs-sprite-s-t0.png`
  - `docs/screenshots/archer-f-turnaround-2026-12-29/portrait-vs-sprite-s-t2.png`
  - `docs/screenshots/archer-f-turnaround-2026-12-29/dir-w.png`
  - `docs/screenshots/archer-f-turnaround-2026-12-29/dir-n.png`
  - `docs/screenshots/archer-f-turnaround-2026-12-29/dir-e.png`
- **Tiny polish note:** `ENE` (row 11) and `E` (row 12) share a near-identical right profile; can refine `ENE` to a true 247.5° back-right angle during walk/polish pass.
- **Next:** Generate **`archer-f-walk.webp`** (16 dirs × 8 frames via 4+4 split, **MAX 1 call per subagent**, using the 16 locked per-direction refs saved in `...\scratch\archer-f\refs\`).

### WebP Art Optimization (DONE — -633.01 MiB)
- **Image-gen model:** `gemini-nano-banana-3` returned `RESOURCE_EXHAUSTED (HTTP 429)` at `2026-12-28 21:06 Sofia` (expected reset ~`2026-12-29 01:47 Sofia`, auto-resume timer active).
- **Meanwhile:** running safe format/compression-only WebP optimization across existing art (`tools/optimize-webp-folder.mjs`; paperdoll `public/townart/doll*` and DeepSeek files untouched; zero model/proportion changes).

### WebP Optimization Progress
| Folder | Files (Opt/Skip) | Before | After | Saved | Guard / Notes | Status |
|---|---|---|---|---|---|---|
| `public/art/paket20` (PILOT) | 106 (105/1) | 88.38 MiB | 61.71 MiB | **26.68 MiB (30.2%)** | `q=82, alpha=100`, `alphaMismatch=0`, `1` skipped (`rgba-pink-guard`), 6/6 Vitest PASS, live BEFORE/AFTER PASS (`docs/screenshots/webp-pilot-paket20-2026-12-28/`) | DONE (`5e90a31a`) |
| `public/sprites/hero16/paket` | 42 (41/1) | 29.73 MiB | 6.58 MiB | **23.15 MiB (77.9%)** | `q=82, alpha=100`, `alphaMismatch=0`, `1` skipped (`rgba-pink-guard`) | DONE (`738d2b02`) |
| `public/art/paket12` | 482 (448/34) | 166.89 MiB | 119.15 MiB | **47.74 MiB (28.6%)** | Pass 1+2 (`q=82, alpha=100`, `alphaMismatch=0`, `12/12` `paket12-anim` PASS) | DONE (this commit) |
| `public/art/paket13` | 87 (87/0) | 108.99 MiB | 26.24 MiB | **82.75 MiB (75.9%)** | Pass 1+2 (`81` pre-keyed `#FF00FF` → RGBA `q=82, alpha=100`, `0` alphaMismatch, `12/12` `paket12-anim` PASS) | DONE (this commit) |
| `public/art/paket18` | 82 (80/2) | 109.23 MiB | 27.99 MiB | **81.25 MiB (74.4%)** | Pass 1+2 (`78` pre-keyed `#FF00FF` → RGBA `q=82, alpha=100`, `0` alphaMismatch, `36/36` `paket18` PASS) | DONE (`f840f1c8`) |
| `public/art/paket16` | 67 (65/2) | 73.04 MiB | 21.19 MiB | **51.85 MiB (71.0%)** | Pass 1+2 (`58` pre-keyed `#FF00FF` → RGBA `q=82, alpha=100`, `2` `key-skip`, `0` alphaMismatch) | DONE (`0c903d3c`) |
| `public/art/paket15` | 54 (54/0) | 49.22 MiB | 14.29 MiB | **34.93 MiB (71.0%)** | Pass 1+2 (`41` pre-keyed `#FF00FF` → RGBA `q=82, alpha=100`, `0` alphaMismatch, `12/12` `paket12-anim` PASS) | DONE (this commit) |
| `public/art/paket14` | 15 (15/0) | 19.38 MiB | 5.07 MiB | **14.31 MiB (73.8%)** | `14` pre-keyed `#FF00FF` → RGBA `q=82, alpha=100`, `maxPink=0.216`, `0` alphaMismatch | DONE (`cdf32e46`) |
| `public/art/paket21` | 21 (21/0) | 6.87 MiB | 4.82 MiB | **2.05 MiB (29.8%)** | `q=82, alpha=100`, `maxPink=0.122`, `0` alphaMismatch | DONE (`cdf32e46`) |
| `public/art/paket22` | 26 (26/0) | 5.64 MiB | 4.23 MiB | **1.42 MiB (25.1%)** | `q=82, alpha=100`, `maxPink=0.071`, `0` alphaMismatch | DONE (`cdf32e46`) |
| `public/art/paket23` | 13 (13/0) | 0.25 MiB | 0.16 MiB | **0.09 MiB (37.2%)** | `q=82, alpha=100`, `maxPink=0.075`, `0` alphaMismatch | DONE (`cdf32e46`) |
| `public/art/paket19` | 4 (3/1) | 8.33 MiB | 7.05 MiB | **1.28 MiB (15.4%)** | `q=82, alpha=100`, `maxPink=0.165`, `0` alphaMismatch | DONE (this commit) |
| `public/art/paket17` | 8 (7/1) | 6.04 MiB | 2.76 MiB | **3.28 MiB (54.3%)** | `6` pre-keyed, `1` `key-skip`, `0` alphaMismatch | DONE (this commit) |
| `public/art/banners` | 4 (4/0) | 3.02 MiB | 1.22 MiB | **1.80 MiB (59.5%)** | `q=82`, `0` alphaMismatch | DONE (this commit) |
| `public/art/loading-screens` | 5 (5/0) | 2.95 MiB | 1.02 MiB | **1.93 MiB (65.3%)** | `q=82`, `0` alphaMismatch | DONE (this commit) |
| `public/art/logo` | 4 (4/0) | 1.17 MiB | 0.34 MiB | **0.84 MiB (71.4%)** | `q=82`, `0` alphaMismatch | DONE (`8c602f7a`) |
| `public/art/sprites/*` (42 hero16 16-dir & 4-dir sets) | 1184 (1184/0) | 148.58 MiB | 16.84 MiB | **131.74 MiB (88.7%)** | PNG → WebP `q=82, alpha=100`, `0` fallbacks, `0` alphaMismatch, 32/32 Vitest PASS | DONE (`a1d91147`) |
| `public/sprites/hero16/` + `ground-tiles`/`market-props`/`townsfolk-npcs` | 368 (368/0) | 28.73 MiB | 3.41 MiB | **25.32 MiB (88.1%)** | PNG → WebP `q=82, alpha=100`, `0` fallbacks, `0` alphaMismatch | DONE (`010f0ab5`) |
| `public/art/paket6/sheets/*` (excl. `b64/`) | 688 (688/0) | 111.81 MiB | 11.21 MiB | **100.60 MiB (90.0%)** | PNG → WebP `q=82, alpha=100`, `0` fallbacks, `0` alphaMismatch, `67` `.b64` archives preserved | DONE (`53e66cc5`) |

**Cumulative WebP saved:** **633.01 MiB** (beats ~500 MB goal by +133 MiB!). Zero model/proportion changes, zero paperdoll (`public/townart/doll*`) or `check-atlases` PNG edits, zero DeepSeek files touched.
- **Full verification:**
  - `npm run build`: PASS (`chapter1-manifest.json`: 6,812 files, 507,781,756 bytes / ~484 MiB; regenerated & committed so `tests/offline.test.ts` matches).
  - Full Vitest suite: **447/447 files passed** (**3,366 passed, 1 skipped**; 2 transient 5s timeouts + stale manifest re-verified standalone 31/31 PASS).
  - `npm run check:repo`: PASS.
  - **Green CI + Deploy pair (`055e7268`):** CI `52397539699` ✅ (`success`, 10m24s) + Deploy `52397539624` ✅ (`success`, 41m34s: `build` 10m33s, `e2e` 24m4s, `deploy` 46s).
  - **Live browser verification** (`http://127.0.0.1:4209/thornvael/`): **0 console errors, 0 WebGL errors, 0 `.png`/`.webp` 404s**, crisp alpha edges, zero pink halos across:
    - `docs/screenshots/webp-png-to-webp-2026-12-28/town.png` (Thornwick Town: cobblestone ground tiles, forge, fountain, market stalls, NPCs, Lyra & Henric Voss)
    - `docs/screenshots/webp-png-to-webp-2026-12-28/outskirts.png` (Thornwick Outskirts: Lyra & Henric Voss fighting Briar Hounds)
- **Next:** At `2026-12-29 06:47–06:50 Sofia` quota reset, generate the final **5 `archer-f` angles** (`S3`: `ESE / SE / SSE / NNE` in 1 call + `ENE` in 1 call — **MAX 1 call per subagent!**), splice all 16 rows into `public/art/hero-classes/archer-f-idle.webp`, wire `"archer-f"` in `manifest.json`, verify live portrait-vs-sprite (S, W, N, E + 2s zero-sway), commit/push, then start `archer-f-walk.webp` with remaining quota!

- **Repo state:** clean, green, safe to deploy — `public/art/hero-classes/manifest.json` keeps `"actors": {}` until `archer-f-idle.webp` is generated and verified.

---

## Done & Pushed

### 1. Phase 1 — Eliminate Lyra Idle Sway & All Programmatic Hero Transforms (**APPROVED by Ivaylo**)
- **Commit:** `d57cc19e` (`fix(anim): hold clean frame 0 on Lyra idle and disable procedural hero scale warping`)
- **CI / Deploy:** CI `52362271571` ✅ (`success`) / Deploy `52362271547` superseded (`cancelled` by `da9a703f`).
- **`da9a703f` (hero-class engine + 4+4 keyer + `GEMINI-STATE.md`):** **GREEN PAIR** — CI `52365355591` ✅ (`success`, 16m0s) + Deploy `52365355347` ✅ (`success`, 40m41s).
- **Root cause verified in pixels:** `public/art/paket20/heroine-idle.webp` Col 1–3 had severe A-pose/bracer-pop/45–60° twist corruption; `src/sprites/units.ts` only disabled `secondaryMotion` scale transforms on `paket20Clip === 'idle'`.
- **Changes:** `src/sprites/paket20-hero.ts` (`holdFrame`), `public/art/paket20/hero-anim.json` (`female.idle.holdFrame = 0`), `src/sprites/units.ts` (`disableProceduralMotion = paket20Active || hero16Active`), `tests/lyra-dead-target-idle.test.ts`.
- **Live proof (5 screenshots, `assets.json` provenance, `check:repo` PASS):**
  - `docs/screenshots/lyra-anim-p1-2026-12-28/idle-s-t0.png`, `idle-s-t2.png`
  - `docs/screenshots/lyra-anim-p1-2026-12-28/idle-w-t0.png`, `idle-w-t2.png`
  - `docs/screenshots/lyra-anim-p1-2026-12-28/walk-check.png`

### 2. Portrait-Matched Hero Class Animation Engine & 4+4 Strip Pipeline (this commit)
- **Why pivoted:** Ivaylo confirmed from Phase 1 screenshots that Lyra's in-game sprite (`public/art/paket20/heroine-*.webp` — unarmored tribal woman, no bow) does NOT match her portrait (`public/townart/portrait-archer-f.png` — slate-grey hooded cloak, two auburn braids, forest-green quilted tunic + brown leather straps/belt/pouch/bracers, tall brown leather boots, quiver of feathered arrows on right-back shoulder, strung wooden recurve bow in left hand).
- **Files added/updated (Ivan's `paket20` sheets untouched):**
  - `src/sprites/hero-class-anim.ts` (pure manifest/clip/frame/placement engine; falls back within the same class actor so hero never flashes to another body).
  - `src/sprites/hero-class-atlas.ts` (Pixi runtime loader, `scaleMode: 'linear'`, sector-major using `paket20RowForSector`).
  - `public/art/hero-classes/manifest.json` (`actors: {}` safely until `archer-f-idle.webp` lands).
  - `src/sprites/units.ts` (`heroClassLoader` seam, `heroClassActive` precedence, zero programmatic `secondaryMotion` warp, `inspect().heroClass`).
  - `src/render.ts:3148` (passes `cls: sim.hero.cls` in `heroOpts`).
  - `tools/lyra-strip-key.mjs` (ESM tool: `assemble-row`, `splice`, `build-turnaround`; JPEG near-magenta border flood-fill + enclosed gap snap + `keyPixels` + residual-pink guard + unified height scaling + torso-X pivot `160` + baseline `306`).
  - `tests/hero-class-anim.test.ts` (unit contract tests; passes cleanly).

---

## Saved Local Generation Reference Artifacts (not in repo, outside `public/`)
- Best `archer-f` portrait-match reference strip (`S` figure 1 is 100% identical to `portrait-archer-f.png`, vertical bow, clean spacing, `#FF00FF`):
  - `C:\Users\SD\.gemini\antigravity\brain\bbcde682-ba2a-4e93-bab1-d5beef4f27d9\lyra_archer_turnaround_s_wsw_v2_1798484754997.jpg`
  - Note: Figure 1 (`S`) is usable as locked reference; Figures 2 (`SSW`) and 3 (`SW`) angled slightly right instead of left, and Figure 4 (`WSW`) torso stayed too frontal (~45°). Needs clean `S0..S3` generation after quota reset.
- Earlier unarmored `paket20` W walk 4+4 test strips (superseded by portrait-matched `archer-f`, kept only as pipeline proof: `pink=0, strongPink=0, maxPink=0.149`):
  - `lyra_walk_west_half1_v3_1798484069881.jpg`, `lyra_walk_west_half2_v3_1798484237563.jpg`

---

## Audit Reference — Old `public/art/paket20/heroine-walk.webp` (superseded by `archer-f`)
- Row 4 (W): `JUMP(0→1:30.7, 2→3:30.5, 4→5:34.0, 5→6:26.4)`, `LOW_DIFF(3→4:5.5)`, `W_SNAP(128..255)`, cyan speckles, no L/R leg alternation.
- Row 12 (E): `JUMP(2→3:28.1)`, pauldron flipped onto wrong (right) shoulder, cyan speckles, no L/R alternation.
- All other rows share the repeated-stride cadence (`F0/F3/F4/F7` match, `LOW_DIFF` on `3→4` and `7→0`, height bounce on S `285..295` and N `283..290`).

---

## Exact Next Step After Quota Reset (~2026-12-29 01:47 Sofia)
1. Check `gh run list --limit 6` and record green CI+Deploy run IDs for `d57cc19e` and this commit.
2. Generate `archer-f` **16-direction turnaround** one `#FF00FF` 4-figure strip at a time, using `public/townart/portrait-archer-f.png` + Figure 1 of `lyra_archer_turnaround_s_wsw_v2_1798484754997.jpg` (vertical bow held close at left side, wide gaps):
   - Strip 0: `S (0°), SSW (22.5° left), SW (45° left), WSW (67.5° left)`
   - Strip 1: `W (90° left profile), WNW, NW, NNW`
   - Strip 2: `N (full back, grey hood & quiver), NNE, NE, ENE`
   - Strip 3: `E (90° right profile), ESE, SE, SSE`
3. Run `node tools/lyra-strip-key.mjs build-turnaround --s0 ... --s1 ... --s2 ... --s3 ... --outSheet public/art/hero-classes/archer-f-idle.webp --outPreview <scratch>/archer-f-turnaround-preview.png --refDir <scratch>/archer-f-refs`. Visually inspect all 16 angles against `portrait-archer-f.png`.
4. Add `"archer-f"` actor entry to `public/art/hero-classes/manifest.json` (idle `cols: 1, rows: 16, frames: 1, nativeBaseline: 306, baselineShiftY: 0`), add `archer-f-idle.webp` to `assets.json`, run `vitest` + `check:repo` + `npm run build`.
5. Live browser proof: side-by-side **portrait vs sprite** screenshots facing S, W, N, E + 2s idle check (zero sway), register in `assets.json`, commit & push.
6. Then draw **`archer-f-walk.webp`** (16 dirs × 8 frames via 4+4 split, 2 directions per batch, live frame-by-frame browser proof + push per batch), then remaining `archer-f` clips (`attack` 8f, `idle` 8f subtle breathing, `run` 8f, `cast` 8f, `hurt` 4f, `die` 8f).
7. Only once `archer-f` is 100% done & green, move to `archer-m` → `warrior-f` → `warrior-m` → `mage-f/m` → `necro-f/m` → Mercenaries → NPCs → Enemies → Bosses.
