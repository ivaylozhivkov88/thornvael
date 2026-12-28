# GEMINI-STATE — Animation Track (Thornvael)

Updated: 2026-12-28 20:50 Sofia
Scope: **Animations only** (Lyra first → Male Hero → NPCs). Queue & playtest tasks belong to DeepSeek (`docs/MUSE-QUEUE.md`, `STATE.md`, `TASKS.md`, `docs/AGENT-QUEUE.md` are untouched).

---

## Hard Rules
- Keep Ivaylo's approved models/proportions exact (face, bust, leaf skirt, leather top, left shoulder pauldron, dark braid, bare feet, hand-made approved parts).
- Redrawn limbs every frame; zero programmatic squash/stretch/breathing warps over painted hero sprites.
- 16 directions, 8 frames per action, classic action-RPG smoothness, >= 30 fps.
- Solid `#FF00FF` magenta background for generated sheets, one direction/prompt at a time, keyed with `tools/paket19-keying.mjs`.
- Every step verified live in the browser with screenshots + `assets.json` provenance + `npm run check:repo` + pushed immediately.

---

## Completed — Phase 1: Eliminate Lyra Idle Sway & All Programmatic Hero Transforms
- **Root cause verified directly in pixels:**
  1. `public/art/paket20/heroine-idle.webp` (`1280×5120`, 4 cols × 16 rows): Column 0 (Frame 0) is Ivaylo's clean, direction-accurate calm heroine across all 16 directions. Columns 1–3 (Frames 1–3) contain severe pose/angle corruption (wide A-pose `w: 67→140` / `103→161`, popping leather bracers, 45–60° torso twist toward the camera on W/E/diagonals, sideways braid whip). Looping `0→1→2→3` caused ongoing swaying/twisting even at `ticksPerFrame: 12`.
  2. `src/sprites/units.ts:1220`: `hasPaintedIdle` only suppressed `secondaryMotion` scale warping when `paket20Clip === 'idle' && !moving`, leaving programmatic squash/stretch active during `walk`, `run`, `attack`, `cast`, `hurt`, and `hero16Active`.
- **Changes made:**
  - `src/sprites/paket20-hero.ts`: added optional `holdFrame?: number` to `Paket20HeroClipManifest`; `paket20FrameIndex()` returns clamped `clip.holdFrame` when set on a looping clip.
  - `public/art/paket20/hero-anim.json`: set `"holdFrame": 0` on `actors.female.clips.idle` (keeps clean Column 0 across all 16 directions until Phase 3 redraws the calm 8-frame idle sheet).
  - `src/sprites/units.ts`: replaced `hasPaintedIdle` with `disableProceduralMotion = this.paket20Active || this.hero16Active` so zero programmatic `secondaryMotion` scale transform is ever applied over painted hero sprites.
  - `tests/lyra-dead-target-idle.test.ts`: verifies `holdFrame === 0`, constant frame 0 across ticks `0..100`, male idle unchanged, and `scale.x/y === baseScaleX/Y` during `paket20Active` `idle`, `walk`, and `attack`.
- **Verification:**
  - `npx tsc --noEmit`: exit 0
  - `npx vitest run tests/lyra-dead-target-idle.test.ts tests/paket20-claim1-hero.test.ts`: 16/16 passed
  - `npm run build`: exit 0
  - Live browser (`http://127.0.0.1:4209/thornvael/`, `1280×800`, 0 console/WebGL/404 errors):
    - South idle (2s apart): `docs/screenshots/lyra-anim-p1-2026-12-28/idle-s-t0.png`, `idle-s-t2.png` — PASS (steady, zero A-pose/twist/bracer pop/sway)
    - West idle (2s apart): `docs/screenshots/lyra-anim-p1-2026-12-28/idle-w-t0.png`, `idle-w-t2.png` — PASS (steady pure side profile, zero twist/braid whip)
    - Walk check: `docs/screenshots/lyra-anim-p1-2026-12-28/walk-check.png` — PASS (walk cycle still advances smoothly)
- **Commit / CI+Deploy:** pending push below (will record SHA + CI/Deploy run IDs after green).

---

## Audit — Phase 2: `public/art/paket20/heroine-walk.webp` (All 16 Directions)
Sheet: `2560×5120`, 8 cols × 16 rows, `cell=320×320`, `by=306..306`.

| Row | Dir | Widths (F0..F7) | Heights (F0..F7) | Defective Transitions / Flags | Status |
|---|---|---|---|---|---|
| 0 | S | `[106,104,113,108,105,105,106,107]` | `[287,286,287,295,287,285,286,293]` | `LOW_DIFF(4→5:4.4, 5→6:3.8)`, `H_VAR(285..295)` | TODO |
| 1 | SSW | `[108,106,108,109,109,105,104,107]` | `[286,287,287,288,287,285,285,287]` | `LOW_DIFF(2→3,3→4,4→5,5→6,6→7,7→0)` (barely moves) | TODO |
| 2 | SW | `[164,143,145,182,182,143,145,184]` | `[287,287,287,284,285,288,288,283]` | `LOW_DIFF(3→4:5.2)` double-held stride | TODO |
| 3 | WSW | `[171,131,131,184,178,136,136,194]` | `[287,288,289,285,287,288,287,282]` | `LOW_DIFF(5→6:4.3)`, `H_VAR(282..289)` | TODO |
| 4 | W | `[251,128,156,255,253,143,185,250]` | `[288,289,287,287,287,286,287,286]` | `JUMP(0→1:30.7, 2→3:30.5, 4→5:34.0, 5→6:26.4)`, `LOW_DIFF(3→4:5.5)`, `W_SNAP(128..255)`, cyan speckles, no L/R leg alternation | IN PROGRESS (redrawing) |
| 5 | WNW | `[232,174,173,235,232,177,176,237]` | `[285,287,283,287,286,288,285,287]` | `JUMP(0→1:26.4)`, `LOW_DIFF(7→0:5.8)` | TODO |
| 6 | NW | `[183,123,126,188,186,127,131,188]` | `[286,288,285,287,287,287,286,286]` | repeated stride cadence (`F0/F3/F4/F7`) | TODO |
| 7 | NNW | `[191,116,119,191,189,114,120,190]` | `[287,286,284,287,287,287,283,287]` | `LOW_DIFF(3→4:3.7, 7→0:5.7)` | TODO |
| 8 | N | `[137,123,137,128,128,121,128,131]` | `[288,283,283,287,287,285,287,290]` | `LOW_DIFF(1→2:5.6, 3→4:4.0, 7→0:4.6)`, `H_VAR(283..290)` | TODO |
| 9 | NNE | `[129,121,125,125,124,122,125,123]` | `[287,287,285,287,287,286,288,286]` | `LOW_DIFF(0→1,1→2,2→3,3→4,5→6,6→7)` | TODO |
| 10 | NE | `[234,134,140,238,238,138,143,240]` | `[286,288,287,287,287,287,287,287]` | `LOW_DIFF(7→0:5.7)` | TODO |
| 11 | ENE | `[231,136,141,233,233,140,144,238]` | `[286,287,287,287,287,288,287,286]` | `LOW_DIFF(3→4:3.5, 5→6:5.4, 7→0:5.3)` | TODO |
| 12 | E | `[250,167,158,256,253,173,196,263]` | `[289,287,286,286,288,287,287,288]` | `JUMP(2→3:28.1)`, **pauldron flipped onto wrong (right) shoulder**, cyan speckles, no L/R alternation | NEXT |
| 13 | ESE | `[261,154,144,260,264,162,186,271]` | `[288,287,286,284,286,287,287,287]` | `JUMP(0→1:29.0, 2→3:30.0, 4→5:28.5)`, `W_SNAP(144..271)` | TODO |
| 14 | SE | `[187,124,124,190,188,123,133,195]` | `[287,290,287,285,283,287,288,287]` | `LOW_DIFF(3→4:5.1, 7→0:5.5)`, `H_VAR(283..290)` | TODO |
| 15 | SSE | `[160,123,126,165,171,131,124,192]` | `[286,288,290,284,284,289,289,282]` | `LOW_DIFF(3→4:5.7)`, `H_VAR(282..290)` | TODO |

---

## Key Visual Findings
- Pauldron belongs on Lyra's **LEFT shoulder** (viewer's right in S view, toward viewer in W view, away/hidden in E view). Old `heroine-walk.webp` row 12 (E) mistakenly drew the pauldron on her right shoulder.
- Old walk rows suffer from repeated single-leg stride (`F0, F3, F4, F7` match) instead of alternating L/R contact-down-passing-up cycles, plus residual cyan speckles on face/hands in W and E.

---

## Roadmap & Exact Next Step
1. **Finish Phase 1 commit/push** (this step) and confirm green CI+Deploy pair.
2. **Phase 2:** Redraw & key all 16 directions of `heroine-walk.webp` one direction at a time (W row 4 currently generating, then E row 12, ESE row 13, WNW row 5, diagonals, cardinals). Verify live frame-by-frame in browser after each spliced batch.
3. **Phase 3:** Redraw calm 8-frame `heroine-idle.webp` (16 dirs), remove `holdFrame: 0`; upgrade `heroine-attack.webp` (8f, 16 dirs), `heroine-cast.webp` (8f, 16 dirs), clean `heroine-run.webp` (8f, 16 dirs), `heroine-hurt.webp`, `heroine-die.webp`.
4. **Phase 4:** Male hero (`hero-*`), then NPCs to the same 16-dir 8-frame standard.
