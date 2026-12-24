# Z-order fix: NPC / building name labels above the ground art

Date: 2026-12-24 (Sofia). Approved by Ivaylo: "полевите NPC остават в хъба, z-order поправката е одобрена"
(`docs/MUSE-CORRECTIONS.md`, section "2026-12-24 21:52 Sofia"). Only the one-line marks-layer
reparenting in `src/render.ts` was allowed; nothing else in `src/render.ts` was touched.

## Cause

In `src/render.ts`, `setMarks(...)` built the world label layer and inserted it into `this.world` at
hard-coded index 2:

```ts
// before (origin/main, line 1567)
this.world.addChildAt(layer, 2);
```

`init()` later appends the world layers with `this.world.addChild(...)` in this order (origin/main
lines ~1618-1630, now 1619-1631):

1. `chunkCache.chunks` (terrain chunks)
2. `this.waterLayer.layer`
3. `this.rings`
4. **`atlasOverlay.groundLayer`** (town paving, building and prop art)
5. `this.feel.bloodGraphics`, `this.dustGraphics`, `this.fxGroundGfx`, `this.feel.auraGraphics`,
   `this.vfx.groundLayer`, `this.unitShadows.layer`, `this.grassLayer.backLayer`
6. unit sprites (`this.world.addChild(sprite)`, then shots / overlay / spark / bubble / slash /
   swing / hero gear / fx / spell VFX / air VFX / fog / debug layers)
7. `this.grassLayer.frontLayer`

`setMarks` is only called after `renderer.init(sim)` resolves (`src/main.ts` line 8019 inside
`.then(...)`), so index 2 put the label container above `waterLayer` but **below `groundLayer`**
(and below all ground props/vfx/sprites). That hid or partially covered the name labels of the
field NPCs whose home POIs sit on paved/building/prop tiles:

- Oakhaven (Act 3): `aldric-bailiff`, `kors-shipwright`, `odo-shipwright`, `riverlock-keeper`,
  `toren-master`;
- Highcrest (Act 4): `elias-penitent`, `mad-prophet`, `vok-forgemaster`, `threshold-penitent`.

## Change (one line)

`src/render.ts`, `setMarks(...)`:

```diff
-    this.world.addChildAt(layer, 2);
+    // Above every world layer (ground art, sprites) so NPC/building names stay readable; quests go on top right after.
+    this.world.addChild(layer);
```

The labels container is now appended to the top of `this.world`, and the quest-marker container is
still appended right after it (`this.world.addChild(quests)`), so quest markers stay above the
labels. No other line of `src/render.ts` was changed (no refactor, no style changes).

## Why it is safe

- Labels now render above `atlasOverlay.groundLayer` (paving/buildings/props), ground VFX,
  unit shadows, back/front grass and unit sprites — nothing in the world can cover a name anymore.
- `world` itself is the first child of `app.stage`; HUD, lighting/grade overlays, vignette,
  nameplates and other UI are separate stage layers added in `init()` after `this.world`
  (`stageItems`), so the labels cannot cover HUD/UI.
- Quest markers (`quests`) are added after the labels layer, preserving their priority.
- `setMarks(...)` destroys and replaces both containers on every refresh, and `destroy()` removes
  every layer in `marksLayers`; no code depends on the old world child index 2
  (`world.addChildAt` at sprite upgrade sites looks up `world.getChildIndex(existingSprite)`).

## Guard test

`tests/zorder-marks-labels.test.ts` (new):

- extracts the `setMarks` body from `src/render.ts` and asserts it does **not** contain
  `addChildAt(layer, 2)`, **does** contain `this.world.addChild(layer)`, and that
  `this.world.addChild(quests)` comes after `this.world.addChild(layer)`;
- asserts `init` adds `atlasOverlay.groundLayer` via `this.world.addChild(...)`, so a
  top-appended marks layer renders above it.

## Live verification (production preview, 1280x720, Chrome headless)

`npx vite build` then `npx vite preview --port 5315 --strictPort`, probed with
`tools/npc-spawn-oakhaven-live.mjs` and `tools/npc-spawn-highcrest-live.mjs` (`--only=... --report=...`).
Both runs: **0 page errors, 0 console errors**. The 9 affected PNGs (plus 2 already-visible control
shots) in `docs/screenshots/` were overwritten with the new build; the matching entries in
`.planning/npc-spawn-oakhaven-live.json` and `.planning/npc-spawn-highcrest-live.json` were refreshed
(`zorderMarksLabels` block added, matching scenes replaced).

| NPC id | Screenshot | What is visible |
|---|---|---|
| `npc-aldric-bailiff` | `npc-spawn-oakhaven-aldric-bailiff.png` | "Bailiff Aldric" fully readable above the NPC/building; other town labels stack nearby |
| `npc-kors-shipwright` | `npc-spawn-oakhaven-kors-shipwright.png` | "Ironwright Kors" fully readable |
| `npc-odo-shipwright` | `npc-spawn-oakhaven-odo-shipwright.png` | "Shipwright Odo" fully readable |
| `field-riverlock-keeper` | `npc-spawn-oakhaven-riverlock-keeper.png` | "Lock-Keeper Orin" fully readable |
| `npc-toren-master` | `npc-spawn-oakhaven-toren-master.png` | "Master-at-Arms Toren" fully readable |
| `npc-elias-penitent` | `npc-spawn-highcrest-elias-penitent.png` | "Brother Elias the Scorched" readable (no longer hidden by ground art); in this shot an active talk bubble sits above the label and slightly overlaps its top line |
| `field-mad-prophet` | `npc-spawn-highcrest-mad-prophet.png` | "Old Cinder-Tongue" readable (no longer hidden by ground art); overlapping active talk bubbles and the nearby "Sweeper Dust..." label crowd the area, but the name is legible |
| `npc-vok-forgemaster` | `npc-spawn-highcrest-vok-forgemaster.png` | "Forgemaster Vok" fully readable (stacked with "Weaponsmith Elda" / "Stoker Brann") |
| `field-threshold-penitent` | `npc-spawn-highcrest-threshold-penitent.png` | "Penitent Sola" fully readable (previously only "Penitent" was visible) |
| control: `npc-sera-healer` | `npc-spawn-oakhaven-sera-healer.png` | "Chief Healer Sera" still visible, unchanged position |
| control: `npc-rowan-commander` | `npc-spawn-highcrest-rowan-commander.png` | "Captain Rowan" still visible, unchanged position |

Note on Elias and Mad Prophet: their labels were fully hidden behind the ground/building overlay
before; now they are drawn above the world. The remaining overlap in those two screenshots comes
from active speech bubbles (drawn above the world labels) and a neighbour label, not from
ground/paving art. Fixing bubble/label priority would be a separate design change outside the
approved one-line scope and was not done.

## Checks (in worktree `_wt-zorder`, local only)

- `npx vitest run` targeted (19 files: new guard, render-warmup, render-webgl-context,
  npc-spawn-{oakhaven,highcrest,thornwick}, oakhaven/highcrest/thornwick town, town-npcs,
  town-npc-motion, town-hub-npc-env-anims, phase5-npc-routines, redmarsh-town-npcs,
  scale-and-quest-marker, arch-decomposition, prop3-hitstop): **19 files / 106 tests passed**.
- `npx tsc --noEmit`: 0 errors.
- `npx tsc --noEmit -p tsconfig.sw.json`: 0 errors.
- `npx --yes @biomejs/biome@2.6.8 lint --reporter=summary`: **0 errors** (pre-existing warnings only;
  new test file clean).
- `npx vite build`: OK.
- `node tools/check-repo.mjs`: passed (17064 files).

## Not touched

- Nothing else in `src/render.ts`; no style/refactor changes.
- No changes to `assets.json`, `HANDOFF.md`, `STATE.md`, `TASKS.md`, `docs/DEEPSEEK-STATUS.md`,
  `docs/AGENT-QUEUE.md`, `docs/MUSE-CORRECTIONS.md`, manifests, paket18/19, `src/sim/**`,
  `src/terrain.ts`, world maps, `src/minimap.ts`, sprites, or UI CSS. No push.
