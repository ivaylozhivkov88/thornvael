# Hero Equipment Combos & Slot Audit

**Scope:** Read-only audit of `src/doll.ts`, `src/doll-layers.json`, and `public/data/items.json` for male vs female hero paperdoll support across the 5 visual equipment slots (`weapon`, `shield`, `helm`, `armor`, `boots`).

## Summary

- **Total items in `public/data/items.json`:** 176 (89 in visual doll slots, 29 ring/amulet, 58 non-slot/consumable/other).
- **Doll layer sets in `src/doll-layers.json`:** 8 sets (`warrior-m`, `warrior-f`, `mage-m`, `mage-f`, `necromancer-m`, `necromancer-f` with **335** keys each; `archer-m`, `archer-f` with **334** keys each because archers drop the base `shield` key via `withoutBaseShield`).
- **Male vs Female parity:** **100% symmetric** — `0` keys exist only on male or only on female for both warrior and mage sets.
- **Asset integrity on disk:** **5,398** image file references checked across `public/townart/`; **0** missing files.
- **Hard missing slots (no layer at all):** **0** — every item in all 5 visual slots resolves to a valid layer at runtime.
- **Visual uniqueness gaps:** All 41 weapons, 14 armors, and 10 boots have **exact** per-item layers. **Shields (12)** rely on kind fallbacks, and **helms (12)** rely on aliases (8) or the generic slot fallback (4).

## Exact Counts per Slot (Male & Female Identical)

| Slot | Unique Items | Exact Layer | Alias | Kind Fallback | Slot Fallback | Missing |
|---|---:|---:|---:|---:|---:|---:|
| `weapon` (0) | 41 | 41 | 0 | 0 | 0 | 0 |
| `shield` (1) | 12 | 0 | 0 | 12 | 0 | 0 |
| `helm` (2) | 12 | 0 | 8 | 0 | 4 | 0 |
| `armor` (3) | 14 | 14 | 0 | 0 | 0 | 0 |
| `boots` (4) | 10 | 10 | 0 | 0 | 0 | 0 |
| **Total** | **89** | **65** | **8** | **12** | **4** | **0** |

*Non-doll slots in `items.json` (for completeness):* `ring` (15), `amulet` (14), `undefined`/other (58).

## Detailed Breakdown of Non-Exact Slots

### 1. `helm` — 4 Generic Slot Fallbacks (Highest Visual Impact)
These 4 heavy/plate helms have neither an exact layer nor an alias in `HELM_LAYER_ALIASES`, so all 4 render the generic `helm` layer:
- `Iron Helm`
- `Steel Helm`
- `Steel Basinet`
- `Dread Crest Helm`

The other 8 helms reuse painted layers via `HELM_LAYER_ALIASES`:
- `Leather Cap` -> `helm:Thorn-Thicket Cap`
- `Scholar Hat` -> `helm:Conclave Grounding Hat`
- `Wizard Hat` -> `helm:Hedge-Tutor's Hat`
- `Apprentice Circlet` -> `helm:High Assayer's Diadem`
- `Archmage Diadem` -> `helm:High Assayer's Diadem`
- `Sage Cowl` -> `helm:Midge-Veil Hood`
- `Stalker Hood` -> `helm:Midge-Veil Hood`
- `Shadow Mask` -> `helm:Inquisition Sight-Veil`

### 2. `shield` — 12 Kind Fallbacks (No Exact Per-Item Layers)
Every shield and mage offhand maps cleanly to a kind layer, so there are duplicate visuals within kinds:
- `shield-buckler` (2): `Wooden Buckler`, `Mithril Gale Buckler`
- `shield-round` (2): `Iron Shield`, `Aegis of the Citadel`
- `shield-tower` (1): `Tower Shield`
- `shield-heater` (1): `Knight Shield`
- `shield-kite` (1): `Steel Kite Shield`
- `offhand-mage-focus` (3): `Novice Glass Focus`, `Chiseled Quartz Focus`, `Eye of the Cosmos`
- `offhand-mage-orb` (1): `Astral Sphere`
- `offhand-mage-mirror` (1): `Radiant Spell-Mirror`

## Prioritized List for Art Generation

1. **P1 — Generic Helm Fallbacks (4 items, M+F):** Generate unique layers for `Dread Crest Helm`, `Steel Basinet`, `Steel Helm`, and `Iron Helm` so plate helms stop sharing one generic sprite.
2. **P2 — Duplicate Shield/Offhand Kind Fallbacks (7 items, M+F):** Generate unique layers for items sharing a kind layer:
   - `offhand-mage-focus`: `Novice Glass Focus`, `Chiseled Quartz Focus`, `Eye of the Cosmos`
   - `shield-buckler`: `Mithril Gale Buckler` (keep `Wooden Buckler` on base)
   - `shield-round`: `Aegis of the Citadel` (keep `Iron Shield` on base)
3. **P3 — Aliased Helms (8 items, M+F):** Replace `HELM_LAYER_ALIASES` entries with dedicated paintings if unique silhouettes are desired (`Leather Cap`, `Scholar Hat`, `Wizard Hat`, `Apprentice Circlet`, `Archmage Diadem`, `Sage Cowl`, `Stalker Hood`, `Shadow Mask`).
4. **P4 — Single-Item Shield/Offhand Kinds (5 items, M+F):** Optionally promote `Tower Shield`, `Knight Shield`, `Steel Kite Shield`, `Astral Sphere`, and `Radiant Spell-Mirror` from kind keys to exact `shield:<Name>` / `offhand-mage:<Name>` keys for consistency (already visually distinct).
