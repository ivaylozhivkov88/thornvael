# Graphics quality: the auto profile and the manual override

Thornvael picks a graphics quality **once, at startup**, from the hardware the page can
see, and then keeps it for the session. There is no runtime frame-rate adaptation: the
"measure the first 60 frames" idea from the original RB-08 note was dropped in favour of
a deterministic classification, because a first-minute sample on a cold shader cache
misreads good phones and can flip quality mid-fight. The decision is reproducible, it is
covered by `tests/device-tier.test.ts`, and the player can override it at any time.

Code: `src/device-tier.ts` (classification), `src/main.ts` (startup wiring),
`src/shell/settings-binder.ts` + `src/ui-extra/settings-panel.ts` (manual choice).

## The decision

`detectDeviceProfile()` returns `{ form, os, gpu, tier, score, reasons, network }`.
`pickInitialQuality()` turns that into the quality level the renderer starts with.

1. **GPU base score** — the raw WebGL renderer string is matched against an ordered rule
   list (first match wins; software rasterizers are first because their strings often
   contain a real vendor name):

   | Renderer string | Tier | Base score |
   |---|---|---|
   | `swiftshader`, `llvmpipe`, `software`, `basic render` | 0 | 5 |
   | `nvidia` / `geforce` / `quadro` / `rtx` / `gtx` | 2 | 88 |
   | `apple` | 2 | 90 |
   | `radeon` / `amd` / `rx \d` / `vega` | 2 | 84 |
   | `intel.*arc` | 2 | 82 |
   | `adreno` 7xx/8xx/9xx, `mali-g7x/g9x/g1xx`, `immortalis`, `xclipse` | 2 | 78–84 |
   | `adreno` 6xx, `mali-g5x/g6x`, `intel uhd/iris/hd graphics` | 1 | 45–48 |
   | `adreno` 5xx or older, `mali-4xx/t`, `powervr`, `vivante`/`videocore`/`broadcom` | 0 | 20–25 |
   | empty / unknown | 1 | 50 |

2. **Adjustments** added to the base score:

   | Signal | Delta |
   |---|---|
   | form: phone / tablet / desktop | −3 / −1 / +4 |
   | `hardwareConcurrency` ≥ 8 / ≥ 6 / ≤ 2 | +6 / +3 / −12 |
   | `deviceMemory` (capped at 8) ≥ 8 / ≥ 6 / ≥ 4 / ≤ 2 | +4 / +3 / +1 / −10 |
   | `devicePixelRatio` ≥ 3 / ≥ 2 / < 1.5 | −4 / −2 / +2 |
   | desktop screen width ≥ 1600 | +2 |

3. **Clamp and band** — score is clamped to 0–100, then:
   - `score >= 72` → tier 2 (High)
   - `score <= 42` → tier 0 (Low)
   - otherwise → tier 1 (Medium)

4. **Network guard** — `saveData`, `slow-2g`/`2g`/`3g`, or a downlink under 0.8 Mbps
   forces **tier 0** regardless of the score (assets must still stream).

5. **Touch fallback** — a desktop user agent on a `(pointer: coarse)` `(hover: none)`
   screen is reclassified as phone/tablet by short side (≤ 600 px → phone).

## What a tier changes

`renderer.quality` (0 / 1 / 2) sets, in `src/render.ts`:

- **Render resolution** — `1×`, `min(dpr, 1.5)`, `min(dpr, 2)`.
- **Effect layers** — water, unit shadows, grass, atmosphere and the VFX engine are
  created at the tier and stepped down together: at Low, water shimmer, grass sway,
  unit shadows, fog/light rays and the vignette are off; Medium keeps the layout effects
  but trims particles; High adds everything.
- **Dynamic lighting** — the lighting pass is not rebuilt per tier; it only mirrors the
  quality level into its shader flags.

## Manual override

- The choice lives in `localStorage["thornvael.quality"]` (0/1/2), written by the
  settings screen (three-state toggle in `settings-binder.ts`). Its presence is what
  marks the quality as user-chosen.
- Startup honours the saved value when the key exists; otherwise it uses
  `pickInitialQuality()`. The console prints one line so a bug report can be triaged:

  ```
  [quality] auto=true tier=1 device=phone/android gpu=Adreno (TM) 640 network=ok
            ua: Android; form: phone (-3); cores: 8 (+6); ...
  ```

- To reset to auto: remove `thornvael.quality` from localStorage and reload.

## Verifying

```
npx vitest run tests/device-tier.test.ts
```

The suite pins the GPU table (software renderer, NVIDIA, Adreno 6xx, Adreno 5xx),
the phone/desktop adjustments, the two band edges, the slow-network guard and the
touch fallback. `detectDeviceProfile()` takes an injectable `DetectEnv`, so no browser
is needed.
