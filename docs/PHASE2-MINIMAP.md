# Phase 2 — Minimap / Automap polish (2026-12-23, DeepSeek)

## What was wrong (seen on the live build before the change)

- **Dotted grid noise:** every explored tree (3.5k objects in `act1-world`) was drawn as a pale green dot and
  every prop as a gold dot; isolated tiles/objects read like a dotted matrix over the world.
- **Weak hierarchy:** terrain washes (grass/dirt/marsh/rock), blocked tiles, water and props all used similar
  low alphas, so roads were barely visible and walls looked like faint tile-edge scratches. Houses were
  pale square `strokeRect` placeholders sitting on top of the town art.
- **HUD overlap:** the canvas sits above the HUD (`z-index: 14`), and the sketch was drawn over the top bar,
  quest tracker, squad panel, right-hand buttons, bottom HUD and toasts.
- **Marker legibility:** tree dots competed with unit dots; enemy/ally markers were tiny and hard to tell
  apart at a glance; the off-screen camp arrow was anchored to the viewport centre instead of the hero.
- **Performance:** every 125 ms draw looped all `map.objects` (thousands), including off-screen ones.

## What changed

### `src/minimap.ts` (only functional file touched)

- **Clean layer hierarchy:** translucent dark floor veil (deeper in memory `0.32`, lighter inside current
  vision `0.16`) → dirt roads (warm tan) / water (blue) / rock+walls (slate) / woods (soft dark-green wash,
  no per-tree dots and no per-tree outlines) / buildings (amber roof glyphs, 2×2 footprint) / props (rare
  small amber squares).
- **Contours only where it matters:** crisp merged coastline (`rgba(160, 214, 255, …)`) and wall/rock contour
  edges (`rgba(226, 238, 255, …)`), no interior double lines and no grid lines.
- **HUD cut-outs:** `draw()` computes the live rects of `.bar`, tracker, `#squad-bar`, `#gothic-hud`,
  `#btn-alt`, `#btn-minimap-toggle`, `#toast`, `.virtual-stick-container` and clips the sketch to the
  viewport minus those rectangles (disjoint grid-cell decomposition, so overlapping HUD rects never cancel
  out). Markers/legend stay legible and nothing paints over HUD chrome.
- **Markers:** bigger gold hero diamond anchored on the hero's real screen position (pulse ring colours
  preserved for the existing style contract), blue ally discs with light rim (selected green), red enemy
  discs with dark outline + core highlight, gold shrine rings, pulsing diamond for off-screen raider camps
  with a direction chevron next to the hero (anchored on hero screen pos).
- **Quest goal:** same clamp-to-edge math (`inset = 28`, inner/outer pulsing rings are the final `arc()`
  calls so `q10-minimap-goals` stays valid) plus an outward chevron when the objective is off-screen.
- **Legend:** compact bottom-left chip on viewports ≥ 720 px (`You · Allies · Foes · Shrine · Objective`),
  positioned just above the bottom HUD; hidden on phone widths so the small screen stays clean.
- **Zoom/scale:** steady world scale `clamp(min(W,H) / 34, 9, 26)` px/tile (desktop ~21 px/tile,
  phone ~11.5 px/tile) instead of the old min-dimension formula (26 px/tile desktop, 10.6 phone).
- **Performance:** houses/props are pre-split into small lists at construction; trees are handled per
  visible tile via `objectAt`; unit collection is a single pass; no per-frame full `map.objects` scan.
  `draw()` is still throttled to 125 ms by `main.ts` (unchanged).

### `src/gothic-hud.css`

- Kept the transparent D2-style contract (`position: fixed; z-index: 14; inset: 0; pointer-events: none;
  background: radial-gradient(…); transition: opacity 0.22s …; #minimap.large { opacity: 1 }`).
- Added a 0.22 s fade-in animation (`@keyframes minimap-fade-in`) for the open toggle.
- Added `.btn-minimap-toggle[aria-pressed="true"]` active styling (gold rim/glow, already toggled by
  `main.ts`) and a `:focus-visible` outline; existing ≥ 44 px touch-target pseudo-element rule untouched.

### `src/render.ts`, `src/main.ts`, `index.html`

- **Not touched.** Toggle with `M` / button, 125 ms redraw loop, quest goal wiring, pings, `tileAt`, `addPing`
  and constructor canvas sizing all remain unchanged.

### Tests

- New `tests/phase2-minimap.test.ts` (6 tests): CSS contract + animation/active state; terrain layer counts
  and absence of tree outlines/dots; fog of war (memory vs vision floor fills; unseen/hidden/dead enemies
  not drawn as red discs; camp pulse); HUD clip rectangles are disjoint and never overlap HUD rects; hero
  anchor + clamped goal ring as final arc + off-screen chevron; desktop bottom-left legend and hidden on
  phone width.
- Existing minimap/HUD tests kept passing without edits: `d2-ui-layout`, `holdings-ui`, `q10-minimap-goals`,
  `questlog`, `camera-controls`, `q152-mobile-hud`, `phase4-5-regressions`, `hud-no-overlap`, `hud-level`,
  `q148-map-art-wiring`, `atmosphere-ux`, `render-warmup`, `render-webgl-context`.

## Live verification (Playwright, full Chrome `channel: 'chrome'`, headless, vite preview on :5283)

URLs: town `/?mission=act1-world&campaign=town-thornwick&hero=warrior,m,medium&spawnX=14&spawnY=14&playtest=1`,
mission `/?mission=act1-world&campaign=m01-blood-at-the-ford&hero=warrior,m,medium&playtest=1`.
Toggled open with `M`; 0 console/page errors across desktop 1280×720 and phone 390×844 (DPR 2).

Screenshots (in `docs/screenshots/`; **not** added to `assets.json` / `public/chapter1-manifest.json`):

- `phase2-minimap-town-desktop.png` — Thornwick town, automap open, legend bottom-left, HUD chrome clear.
- `phase2-minimap-town-phone.png` — 390×844 town, automap open, no legend, HUD clear.
- `phase2-minimap-mission-desktop.png` — Thornwick Outskirts mission start/combat, road + rock wall + enemies.
- `phase2-minimap-combat-desktop.png` — mid-fight in mission, rock contour, red foe discs, blue ally, hero.
- `phase2-minimap-combat-phone.png` — 390×844 combat, enemy discs + camp diamonds + gold objective edge marker.

Central integration should add these five PNGs to the manifest when landing the branch.

## Checks (real output, 2026-12-23)

- `npx tsc --noEmit` → exit 0
- `npx tsc --noEmit -p tsconfig.sw.json` → exit 0
- `npx biome lint src/minimap.ts tests/phase2-minimap.test.ts` → exit 0 (no findings)
- `npx vitest run tests/atmosphere-ux.test.ts tests/camera-controls.test.ts tests/d2-ui-layout.test.ts
  tests/holdings-ui.test.ts tests/hud-level.test.ts tests/hud-no-overlap.test.ts tests/phase2-minimap.test.ts
  tests/q10-minimap-goals.test.ts tests/q148-map-art-wiring.test.ts tests/q152-mobile-hud.test.ts
  tests/questlog.test.ts tests/phase4-5-regressions.test.ts tests/render-warmup.test.ts
  tests/render-webgl-context.test.ts`
  → **14 files passed, 95 tests passed**
- `npx vite build` → success (dist built; not committed, `assets.json`/manifest untouched)

## Notes / remaining

- The referenced feedback docs `docs/LIVE-PLAYTEST-MUSE-ACT1-FULL.md`, `docs/LIVE-PLAYTEST-MUSE-ACT1.md`,
  `docs/USER-FEEDBACK-2026-12-23.md` are not in `origin/main` (nor in the working tree), so the redesign
  was driven by the live baseline screenshots + the task brief ("enlarged minimap dotted grid", readability,
  HUD overlap, combat/navigation usefulness).
- `#minimap` remains `pointer-events: none` (required by existing HUD tests and keeps the world fully
  interactive while the automap is open); the old canvas pointer/dblclick handlers in `main.ts` were
  already inert before this change and were left untouched.
- Phone widths intentionally omit the legend chip to avoid crowding toasts and the bottom HUD.
