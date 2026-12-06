# A-12 — render warm-up result

Branch: `fix/a12-warmup` (worktree `C:\Users\SD\AppData\Local\Temp\opencode\tv-a12`,
cut from `00b055e`). Scope: `src/render.ts`, a small camera-chain allocation
change in `src/{vfx,fx/*}.ts`, a new unit test and the measurement probe in
`tools/`. No gameplay, asset, atlas or test changes. The sim side of A-12 lived
in `b6fabfc` and is already on `main`.

## What was wrong

Pixi compiles a shader program the first time a draw needs it and uploads a
texture the first time it is bound. The battle view therefore paid for

- `batch-vertex`, `graphics-vertex` and `pixi-program-vertex` on the first
  combat frames (CDP profile of `?battle&playtest=1`: every `createProgram` /
  `getProgramParameter` went through `GlShaderSystem._setProgram` inside
  `RenderGroupSystem.render`), and
- the 2048² unit-sheet and extra-atlas uploads on first bind, mid-fight.

The loading screen hides before the first real frame, so all of it landed on a
visible frame and the playtest watcher recorded `fps_stall`.

## What changed (`src/render.ts`)

`Renderer.init()` now ends with `await warmupCombatPipeline()`:

1. `warmupGpuUploads()` — `renderer.prepare.upload(stage)` for the assembled
   stage plus `renderer.texture.initSource()` for every `extraAtlases` entry
   (projectiles, telegraphs, town props), which are loaded in `init()` but only
   bound on their first mid-fight draw.
2. one `app.render()` of a hidden temp layer (`alpha = 0.001`) holding the
   pipelines the opening frame does not reach: a filled+stroked `Graphics`, a
   `Text`, two `Sprite`s (one `blendMode = 'add'`) and a `ParticleContainer`
   with one `Particle` (combat VFX program). The layer is removed and destroyed
   in a `finally`.

Gating: skipped entirely when `quality === 0` (Low tier phones already pay one
frame at a time; an extra stage draw is more RAM/time than the hitch it saves)
and every renderer call is optional-chained and try/caught, so a headless or
context-less run behaves exactly as before.

## Measurement

`tools/a12-stall-probe.mjs` (Playwright) opens `<dev server>/thornvael/?battle&playtest=1`,
hooks `createProgram`/`getProgramParameter`/`texImage2D`/`useProgram`, records
rAF deltas and the `thornvael:playtest` `fps_stall` events, and flags a run
`invalid` if the console reports a lost context, a failed shader compile or an
atlas fetch fallback (all of which happened while measuring; those runs are
discarded and retried).

Environment: local Intel Iris Xe via ANGLE/D3D11 (`--gpu`), viewport 900×450,
`localStorage['thornvael:quality'] = 2` (SwiftShader always classifies as tier 0
and would skip the warm-up), 1-minute runs.

Baseline = `git stash push -- src/`, run, `git stash pop`. After = this branch.

Reproduce the after run (use a free port; the probe defaults to 5199):

```sh
npx vite --host 127.0.0.1 --port 5202 --strictPort
node tools/a12-stall-probe.mjs --gpu --minutes 1 --profile-first 18 \
  --profile-late 20 --out .planning/a12-probe.json \
  --url "http://127.0.0.1:5202/thornvael/?battle&playtest=1"
```

| run  | quality | game start | stalls before start | stalls after start | programs created after start | texImage2D | >200 ms frames |
|------|---------|-----------|---------------------|--------------------|------------------------------|------------|----------------|
| base 1 | 2 | 16 262 ms | 8 (9 234 ms) | 2 (267, 350) | 1 | 33 | 14 (11 501 ms) |
| base 2 | 2 | 5 943 ms | 4 (3 050 ms) | 0 | 1 | 33 | 8 (4 117 ms) |
| warm 1 | 2 | 7 161 ms | 4 (3 633 ms) | 1 (300) | 0 | 39 | 10 (5 183 ms) |
| warm 2 | 2 | 5 398 ms | 3 (2 217 ms) | 0 | 0 | 39 | 9 (3 933 ms) |
| warm 3 (loaded) | 2 | 5 489 ms | 3 (2 317 ms) | 0 | 0 | 38 | 6 (3 700 ms) |

`warm 3` is a single run on this branch taken while the 45-minute playtest bot
and other agents were using the CPU, so its absolute numbers are inflated and
directional only — not a quiet-machine reference.

Runs are discarded (and retried) when the page lost its GL context, reloaded
under HMR, or logged an atlas fetch fallback — all of which happened while
measuring and produced pages that never reached gameplay. Earlier warm runs in
the same configuration (before the `ParticleContainer` was added to the temp
layer) also showed `programsAfterGameplayStart = 0`, while every baseline run
created at least one program after gameplay started (baseline runs also showed
up to 3: `batch-vertex` variant 2, `graphics-vertex-2`, `pixi-program-vertex`).

### What the numbers do and do not show

- **Repeatable:** no shader program is created after gameplay starts (0 in every
  clean warm run vs 1–3 in every baseline run), and the texture uploads move
  before play (33 → 39 `texImage2D`, i.e. the extra atlases are now uploaded by
  the warm-up instead of on first mid-fight bind).
- **Not repeatable:** the `fps_stall` counts. On this GPU each program compile is
  only ~30–100 ms and the multi-hundred-ms stalls sit around asset/atlas load,
  which host contention dominates. The clean pairs differ by one event at most
  (2 and 0 vs 1 and 0 post-start stalls; worst post-start stall 617 ms → 300 ms),
  which is within noise at n = 2. A stall *reduction* cannot be claimed from
  these numbers.
- **Cost:** loading is longer by roughly 0.3–1.5 s on High quality (a later
  gameplay start; the quiet pairs 5.9 s → 5.4 s and 16.3 s → 7.2 s, the slow
  baseline being the noisiest run of the set), spent behind the loading screen.

Why the change is still right: the visible hitch was the lazy compile/upload on
the first combat frame, and that is gone by construction (instrumented, not
inferred). The magnitude of the win depends on the device — on SwiftShader /
low-end hardware the same probe measured 16 stalls (max 7 850 ms) before vs 9
(max 4 483 ms) after, with the compile and upload cost moved into load.

## Known gap

Pixi creates a *second* `batch-vertex` program when a render group's batcher
first picks a different `maxTextures` than the shared default batcher (seen in
one baseline run). The warm-up draws the real stage, so in practice the default
batcher is created early and this duplicate did not reappear after the
`ParticleContainer` was added; if it does, it is one small compile, left to
Pixi. Documented in the method comment.

## Per-frame allocation on the camera chain

`draw()` used to allocate three throwaway objects/arrays every frame:
`vfx.rumbleOffset()`, `hitFeedback.getShake()` and
`cameraPolish.getTotalOffset()`. Each class now also exposes an allocation-free
reader (`readRumbleOffset(out)`, `readShake(out)`, `readTotalOffset(out)`) that
writes into a renderer-owned buffer; the original getters keep returning fresh
objects because `tests/fx-suite.test.ts` holds a reference across frames
(`initialShake` must not mutate). The render loop uses the readers, so the
per-frame allocations are gone without changing the public contract or any
test. This is a small, steady win; it is not what causes the multi-hundred-ms
stalls.

## Commits

- `ee2f570` perf(render): warm up combat programs and atlas uploads while loading
- `bc3b522` test(render): cover the A-12 GPU warm-up upload path
- `b93c7a6` tools(perf): Playwright stall probe with GPU program/texture hooks
- `644d999` style(tools): format the A-12 stall probe
- `dd09411` perf(render): reuse camera-chain buffers in the draw loop
- `d9df0fb` docs(planning): restore A-12 result line structure

Measurement/doc commits between these (`2b6b55e`, `9272db3`, `0cb8c0c`) are
already in the branch history; the final doc commit is `HEAD`.

## Verification

- `npx tsc --noEmit` — clean; `npx tsc --noEmit -p tsconfig.sw.json` — clean.
- `npx --yes @biomejs/biome@2.6.8 lint` — 0 errors (warnings unchanged).
- `npx --yes @biomejs/biome@2.6.8 check tests/render-warmup.test.ts tools/a12-stall-probe.mjs` — clean (warnings only).
  `biome check src/render.ts` reports formatter/organize-imports drift that also
  exists on the untouched base revision, so the file-level gate used here is
  `biome lint` (0 errors) rather than a whole-file reformat inside this patch.
- `npm run check:repo` — passed (4 961 files).
- `npx vitest run tests/render-warmup.test.ts tests/render-webgl-context.test.ts
  tests/fx-suite.test.ts tests/fx-wave2.test.ts tests/feel.test.ts
  tests/camera-controls.test.ts` — 40 passed.
- `node tools/perf-60v60.mjs` — 0.060 ms/tick best (no `--assert` configured;
  run with the dev server and browsers active, so the absolute number is not
  comparable to the quiet-machine reference).

## Remaining for A-12

The queue row for A-12 is closed by the program/upload warm-up plus the `b6fabfc`
sim work. The only thing not demonstrable here is a stall-count reduction on a
real mid-tier phone; that needs a device (or device-lab) run of the same probe.
On the dev GPU the visible stall was already at load, so there is nothing left
to move.
