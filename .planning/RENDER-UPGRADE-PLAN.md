# Render upgrade — Step 1 audit & plan (2026-12-02, read-only)

## Where things live now
| Thing | File | How |
|---|---|---|
| Terrain tiles | `src/terrain.ts` `paintTerrainChunk` | Baked once per chunk into a 2D canvas (`src/render/chunk-cache.ts`, 16/32-tile chunks, LRU VRAM). Per tile: base frame `kind/variant` (4 variants, coord-hash) → N/E/S/W hard edge overlays (`terrainEdge`, by PRIORITY) → colour wash → zones (`paintZones`, soft noise patches) → decals → smooth light → height shade. |
| Transitions | `terrainEdge` + `edge/<kind>/<side>/<v>` frames | Only 4-side overlays; **no corners, no noise blend** → straight tile-shaped borders. |
| Props / buildings / trees | `prepareScenery`, `zoneDecor` (terrain.ts) | **Baked into the terrain chunk** (same canvas) → always under every unit; no Y-sort possible; no occlusion by roofs/canopy. |
| Decals | `paintDecals` | Per-tile 34% hash, 1–3 tiny pixel-rect tufts/pebbles. Deterministic (`cellHash`). Sparse, tiny. |
| Characters | `render.ts` `createUnitSprite`, loop in `draw()` ~1570–1700 | Pixi sprites added to `world` in unit-index order; **no zIndex/sort**. Only shadow = ellipse baked into the fallback texture (`unitTexture`, line 222); atlas sprites have no contact shadow. |
| Lighting | `src/render/lighting-pass.ts`, `src/fx/dynamic-lighting.ts` | Low-res (384×216) multiply darkness + additive radial pools (point lights exist), ambient fallback, biome profiles; `RegionGradeSystem` tint overlay. **No vignette.** |
| Fog of war | `render.ts` `updateFog` (~1430) | 1 px per tile canvas → `fogTex`, stretched to map size with linear filter (soft but blocky 32 px blur; 3 states: visible / explored 0x82 / unseen 0xf5). Rebuilt every frame (every 2nd on low quality). No sub-tile edge, no temporal fade. |
| Layer order | `render.ts` init ~905–1060 | chunks → rings → ground overlays/fx → unit sprites → shots/overlays → fx → **fog** → debug; stage: world → lighting layers → grade → weather → floaters → nameplates. |

## Gaps vs goal
1. Flat tile borders (no corner/noise blend). 2. Scenery baked below units (no depth). 3. No ground shadows for atlas units/props/buildings, no foundation AO. 4. Decals too tiny/sparse, no road/stain/blood-scar decal layer. 5. No vignette. 6. Fog edge is tile-resolution.

## Proposed pipeline (all additive, behind a quality flag, fallback = current look)
**A. Terrain blend (bake-time, `paintTerrainChunk`)** — add corner overlays + a 2nd pass that blends neighbour tile into a tile border using a seeded value-noise mask (`cellHash01`/`valueNoise`, coord-only → deterministic, chunk-independent). 8-neighbour check; if frame missing → keep current edge draw. Extend variants 4→ up to 8 only where art exists (`count` param already present).
**B. Decals + shadows** — new bake-time `paintGroundDecals` (larger scatter: stains, leaf litter, cracks, road ruts; density by biome, hashed) and **building foundation AO + directional cast shadow** (fixed light NW → shadow SE) drawn in the chunk *before* scenery. Unit contact shadow: one shared soft ellipse sprite in a `shadowLayer` under units (cheap, batched).
**C. Y-sorted entities** — split scenery into (a) flat/ground (stay baked) and (b) tall (trees, houses, roof/canopy) → move (b) to Pixi sprites inside a `sortLayer` with units, `zIndex = y_base`, `sortableChildren` on that one container only (cull to view; reuse pooled sprites). Collision/spawns untouched (render only). Biggest change + perf risk → needs a mobile benchmark (`?crowd`).
**D. Atmosphere** — add vignette (one radial gradient sprite in stage, alpha by biome/daylight) and tie hero torch/props to existing `DynamicLightingSystem` point lights (already supported). Fog: keep per-tile data, but upsample 4× on the CPU with bilinear + small noise (or a tiny blur shader) → smooth sub-tile edge; fade explored/visible with a lerp over ~200 ms instead of snapping.

## Suggested order (each = one small, testable step, GSD quick task)
1. D-vignette + fog smoothing (low risk, visible win). 2. B-contact shadows + foundation AO. 3. A-transitions. 4. B-decals. 5. C-Y-sort (last, highest risk).
Rules: no change to map dims/collision/spawns/quests/saves (render only, nothing in `src/sim`); every new art lookup has a try/fallback to current draw; `tsc --noEmit`, Biome, Vitest, and a `?crowd` fps check per step.

## Open questions for the user
- Light direction: NW (shadow to SE) as in D2 — OK?
- Do Y-sort (step 5) even if it costs ~10–15% fps on weak phones, or keep it desktop-only (quality flag)?
