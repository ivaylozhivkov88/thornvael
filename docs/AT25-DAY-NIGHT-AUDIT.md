# AT25 — Day/Night System Presence & Parameters Audit

**Conclusion:** **Yes — a real, deterministic day/night cycle exists and is wired into both simulation and rendering.**

---

## 1. Simulation Clock & Daylight Curve (`src/sim/daynight.ts`, `src/sim/sim.ts`)

- **Cycle length:** `DAY_TICKS = 6 * 60 * 25 = 9000` ticks (6 minutes of real time at 25 ticks/s).
- **Start time:** `clockText(tick)` starts at `06:00` and formats `HH:MM`.
- **Daylight range:** Integer `0..255` computed deterministically from `(tick + dayOffset) % DAY_TICKS` (actual output spans **75** at deep night to **255** at full day).
- **Segments (`p = floor(phase * 1000 / DAY_TICKS)`):**
  - Day (`0..0.50`): constant `255`
  - Dusk (`0.50..0.60`): linear ramp `255 → 75`
  - Night (`0.60..0.90`): constant `75`
  - Dawn (`0.90..1.00`): linear ramp `75 → 255`
- **Mission override:** `Sim` accepts `dayOffset` (`mission-runtime.ts` passes `doc.day ?? 0`).
- **Gameplay effects:**
  - **Vision / fog of war (`src/sim/sim.ts`):** `r = this.daylight > 120 ? VISION_DAY (8) : VISION_NIGHT (6)`.
  - **Director events (`src/sim/sim.ts:609`):** `dir.events.step(hx, hy, this.daylight < 100)`.
- **HUD display (`src/main.ts:7075`):** `$("clock").textContent = clockText(sim.tick + sim.dayOffset)`. Debug overlay also prints `light ${sim.daylight}`.

---

## 2. Dynamic Lighting & Ambient Profiles (`src/fx/dynamic-lighting.ts`, `src/render/lighting-pass.ts`)

- **Fallback ambient tint (`src/render/lighting-pass.ts`):**
  - `NIGHT_RGB = [0x5a, 0x6a, 0xa6]` (90, 106, 166)
  - `t = clamp((255 - daylight) / 180, 0, 1)`
- **Dynamic lighting overlay (`src/fx/dynamic-lighting.ts`):**
  - Maps `daylight` in `[75..255]` → `dayFactor` in `[0..1]`, lerping between biome `nightAmbient` and `dayAmbient`.
  - Light source kinds: `'hero' | 'torch' | 'campfire' | 'lava' | 'spell' | 'shrine' | 'town'`.
  - Biome profiles (`LIGHTING_BIOME_PROFILES`):

| Biome | `dayAmbient` RGB | `nightAmbient` RGB | `additiveBoost` |
|---|---|---|---|
| `forest` | `[232, 236, 228]` | `[56, 66, 106]` | `1.0` |
| `marsh` | `[194, 208, 200]` | `[42, 54, 68]` | `1.05` |
| `desert` | `[246, 236, 214]` | `[62, 60, 96]` | `0.9` |
| `oasis` | `[240, 238, 224]` | `[58, 70, 104]` | `0.95` |
| `highlands` | `[220, 230, 242]` | `[52, 64, 102]` | `1.0` |
| `crypt` | `[98, 106, 134]` | `[28, 32, 56]` | `1.25` |
| `caldera` | `[112, 86, 84]` | `[36, 22, 26]` | `1.25` |

---

## 3. Color Grading, Vignette & Atmosphere Layers

- **Region color grade (`src/fx/region-grade.ts`):**
  - `dayFactor = clamp((daylight - 75) / 180, 0, 1)`.
  - Lerps `tintColor`, `tintAlpha`, `brightness`, `saturation`, `contrast` between biome `night` and `day` presets.
  - Adds a twilight bell peak `Math.sin(dayFactor * Math.PI)` (warm dawn/dusk tint around `dayFactor = 0.5`).
- **Vignette (`src/render.ts:2266`):**
  - `alpha = 0.55 + 0.3 * (1 - clamp(daylight / 255, 0, 1))` (quality > 0 only).
- **Parallax fog & dawn/dusk light rays (`src/atmosphere-layers.ts`):**
  - `dlNorm = clamp(daylight / 255, 0, 1)`.
  - `biomeBoost`: `1.35` (`marsh`/`swamp`), `0.85` (`volcanic`), `1.0` (other).
  - `fogAlpha = (0.06 + 0.1 * (1 - dlNorm)) * biomeBoost`.
  - `rayStrength = max(0, 1 - |dlNorm - 0.6| * 2.2) * (quality >= 2 ? 0.09 : 0.045)` (peaks around dawn/dusk).

---

## 4. Test Verification

Ran:
```
npx vitest run tests/movement.test.ts tests/fx-wave2.test.ts tests/arch-decomposition.test.ts
```
Result: **3 passed (3 files), 32 passed (32 tests)** in 6.66s:
- `tests/movement.test.ts`: verifies `daylight goes from full day to night and back`.
- `tests/fx-wave2.test.ts`: verifies biome/region/daylight/weather color grade interpolation.
- `tests/arch-decomposition.test.ts`: verifies `LightingPass` gathers hero/shrine/town/lava lights and renders ambient daylight fallback.
