# AT22 — Elite Enemies Modifiers, Spawn & Rewards Audit

**Date:** 2026-12-22  
**Scope:** Read-only audit of `src/sim/super-uniques.ts` and matching Vitest suites in `tests/`.

## 1. Super-Uniques Registry (`src/sim/super-uniques.ts`)

- **Total `SUPER_UNIQUES` entries:** **20**
  - **Act 1:** 8 total — **4** random-pool (`pyre-chanter-malgath`, `volt-stalker-krazak`, `frostquill-skara`, `bramblefist-oakhulk` with `hpMult: 0.78`) + **4** `encounterOnly` story encounters (`grok-tar`, `mordred-the-ashen`, `krag-ironhide`, `velen`)
  - **Act 2:** **4** (`arc-carapace-vekor`, `venomscale-ssorath`, `ash-embalmer-khepri`, `crimson-prowler-zara`)
  - **Act 3:** **4** (`bog-hexer-zulmar`, `thunderbough-elder`, `cinderweb-arachna`, `rimewing-valkor`)
  - **Act 4:** **4** (`fallen-warden-azrael`, `hellforger-kragg`, `dreadlord-malakor`, `soulblight-archon`)
- **Tactical AI Roles (`TacticalAiRole`):** 7 (`coward_swarm`, `ranged_kiter`, `ambush_lunger`, `berserker_charger`, `juggernaut_tank`, `shaman_reviver`, `hexer_caster`)
- **Crown Visuals (`SuperUniqueCrown`):** 7 (`flame`, `lightning`, `frost`, `thorns`, `venom`, `skull`, `blood`)
- **Spawn / Scaling (`spawnSuperUniqueInPack`):**
  - Leader HP multiplier: `(pal?.hpMult ?? 2.25) * 1.45 * (def.hpMult ?? 1)` (capped at `32000`)
  - Leader damage multiplier: `(pal?.dmgMult ?? 1.9) * 1.3`
  - Casters (`shaman_reviver`, `hexer_caster`, or base caster): `manaMax >= 120`, grants `MAGE_SPELLS | (1 << 17)`
  - Retinue minions: scaled by `retPal?.hpMult ?? 1.35` and `retPal?.dmgMult ?? 1.25`, tracked in `SIM_UNIT_MINIONS` for minion loot row lookup (`isSuperUniqueMinion`)
  - Determinism: `hashSuperUniques(sim, mix)` mixes sorted unitId → def.id entries into the sim hash

## 2. Affix Stat Bonuses (`applyAffixStatBonuses`)

**12** modifiers handled:

| Modifier | Stat Bonuses | HP Multiplier |
|---|---|---|
| `fire_enchanted` | Min +4, Max +6, Res[0] +50 | ×1.15 |
| `cold_enchanted` | Min +3, Max +5, Res[1] +50 | ×1.15 |
| `lightning_enchanted` | Min +2, Max +8, Res[2] +50 | ×1.15 |
| `extra_fast` | Acc +3, Def +3 | ×1.10 |
| `extra_strong` | Min +6, Max +10, Acc +3 | ×1.20 |
| `stone_skin` | Def +4, Abs +3 | ×1.25 |
| `magic_resistant` | Res[0..4] +30 | ×1.15 |
| `spectral_hit` | Acc +5, Min +3, Max +5, Res[4] +40 | — |
| `blessed_aura` | Min +4, Max +4, Def +2, Regen +2 | — |
| `cursed` | Min +3, Max +5, Acc +4 | — |
| `mana_burn` | Min +3, Max +6, Res[4] +35 | — |
| `teleporting` | Def +5 | — |

## 3. Test Results

Command: `npx vitest run` on all 11 files matching `*elite*`, `*champ*`, `*unique*`, `*super*`, `*affix*`.

- **Test Files:** **11 passed (11)**
- **Tests:** **51 passed (51)**
- **Duration:** **3.73s**

| File | Tests | Time |
|---|---|---|
| `tests/act2-super-uniques.test.ts` | 4 | 17ms |
| `tests/affix-instance.test.ts` | 8 | 93ms |
| `tests/affixes.test.ts` | 4 | 39ms |
| `tests/e8-elite-affixes.test.ts` | 7 | 29ms |
| `tests/elite-mods.test.ts` | 4 | 83ms |
| `tests/prop4-elites.test.ts` | 4 | 27ms |
| `tests/q21-rare-affixes.test.ts` | 3 | 159ms |
| `tests/q25-champion-mods.test.ts` | 8 | 400ms |
| `tests/respawn-super-uniques.test.ts` | 4 | 392ms |
| `tests/t036-champion-immunity.test.ts` | 2 | 35ms |
| `tests/uniques-act.test.ts` | 3 | 29ms |

**Status:** PASS — no failures or regressions found.
