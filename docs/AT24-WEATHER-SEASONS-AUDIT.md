# AT24 — Weather & Seasons Effects, Biome Configs & Data Audit

**Worktree:** `d:\ROM 2 clone\_wt-vel2`  
**Mode:** READ-ONLY on `src/`, `public/`, `docs/AGENT-QUEUE.md`, and `docs/ANTIGRAVITY-STATUS.md`

---

## 1. Keyword Search Counts (`src/` + `tests/`, case-insensitive)

| Term | Total Matches | Unique Files |
|------|--------------:|-------------:|
| `weather` | 301 | 69 |
| `season` | 18 | 17 |
| `rain` | 852 | 245 |
| `snow` | 80 | 39 |
| `fog` | 180 | 51 |
| `atmosphere` | 146 | 21 |

---

## 2. Core Weather & Atmosphere Modules

- `src/aesthetic-vfx.ts` — `AestheticVfxSystem`: render-only environmental VFX & biome weather (`swamp` / Act 1, `desert` / Act 2, `caves` / Act 3, `hell` / Act 4). Quality-scaled pre-allocated particle pools: High (`quality=2`) = 130, Medium (`quality=1`) = 70, Low (`quality=0`) = 35. Controlled by Preferences `weather` toggle.
- `src/atmosphere.ts` — `BIOME_CONFIGS`: 7 biome atmosphere configs (`marsh`, `crypt`, `volcanic`, `desert`, `forest`, `oasis`, `highlands`), 7 effect types (`fog`, `embers`, `dust`, `leaves`, `fireflies`, `spores`, `snow`), reduced-motion and low-spec overrides.
- `src/atmosphere-layers.ts` — `AtmosphereLayers`: parallax creeping fog bands (`3` at high quality, `2` at medium) and additive NW→SE dawn/dusk light rays (`4` rays at high quality, `2` at medium). Skipped when `quality <= 0` or reduced motion is active.
- `src/fx/region-grade.ts` — `RegionGradeSystem`: data-driven day/night/twilight color grading presets for 7 biomes (`forest`, `marsh`, `desert`, `oasis`, `highlands`, `crypt`, `caldera`), 11 region overrides (`border-fords`, `weeping-ossuary`, `redmarsh`, `ironheart-cisterns`, `iron-coast`, `drowned-citadel`, `obsidian-caldera`, `cinder-throne`, `thornwick`, `oakhaven`, `ironcamp`), and 7 weather kinds (`clear`, `rain`, `storm`, `fog`, `dust`, `ash`, `snow`).

---

## 3. Biome Atmosphere Configs (`src/atmosphere.ts`)

| Biome | Aliases (`normalizeAtmosphereBiome`) | Total Cap | Layers (effect / cap / parallax) |
|-------|--------------------------------------|----------:|----------------------------------|
| `marsh` | `swamp`, `marsh` | 56 | `fog` (18, 0.25), `spores` (38, 0.65) |
| `crypt` | `caves`, `crypt` | 54 | `fog` (18, 0.22), `spores` (36, 0.70) |
| `volcanic` | `hell`, `volcanic` | 68 | `embers` (28, 0.45), `embers` (40, 0.85) |
| `desert` | `desert` | 60 | `dust` (24, 0.35), `dust` (36, 0.80) |
| `forest` | default fallback | 58 | `leaves` (26, 0.50), `fireflies` (32, 0.85) |
| `oasis` | `oasis` | 54 | `leaves` (22, 0.45), `fireflies` (32, 0.82) |
| `highlands` | `highlands`, `snow` | 68 | `snow` (28, 0.38), `snow` (40, 0.82) |

---

## 4. Vitest Verification Results

Command: `npx vitest run tests/weather-vfx.test.ts tests/q160-terrain-effects.test.ts tests/region-metadata.test.ts`

| Test File | Tests | Duration | Status |
|-----------|------:|---------:|--------|
| `tests/q160-terrain-effects.test.ts` | 2 | 25 ms | PASS |
| `tests/region-metadata.test.ts` | 3 | 45 ms | PASS |
| `tests/weather-vfx.test.ts` | 10 | 254 ms | PASS |

**Summary:** Test Files `3 passed (3)` · Tests `15 passed (15)` · Total Duration `6.42s` (Vitest v5.0.5)
