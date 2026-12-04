# Act I final boss (Morvessa) — balance probe

Generated: 2026-12-04 · branch `feat/boss-balance-probe`

## What was measured

- Real simulation: `createMission(act1-world)` at difficulty **Normal**, boss unit `family: "morvessa"` (kind Mage, tier 5, `fire_enchanted` + `magic_resistant`).
- Player model: fixed-seed runs; the archer kites at bow range (7 tiles) while the warrior and caster fight at their archetype range, fires its class actives whenever off cooldown (`whirlwind`/`shield_charge`/`iron_bulwark`, `barbed_volley`/`gale_pin`/`weir_snares`, `chain_lightning`/`frost_nova`), drinks a **Greater Healing Draught** (180 HP) below 50% HP, and moves out of telegraphed boss AoE.
- Measured on the current tree at commit `49322c7` (exact D2 hit formula: no hidden +40 AR / 1.4x chance, 5% floor, `unitLevel = heroLevel + min(3, tier)`). Numbers from before that commit are not comparable.
- Autocast follows the shipped bot: casters use Frost Bolt, martial archetypes use Healing.
- Gear: best class-legal piece per slot at or below the tier (tier-2 = shop era, tier-3 = late game), equipped only when the attribute requirement is met. Archers always get a bow.
- 5 seeds per cell (`101`, `202`, `303`, `404`, `505`), 90 s cap, 25 ticks/s. Only the boss, the hero and the chosen mercenaries are on the field; the rest of Act I is hidden and the boss cannot hatch distant brood.

## Grid — win rate / time / boss HP left

| Level | Archetype | Gear | Wins | Win % | Avg time (s) | Boss HP left on loss (%) |
|---:|---|---|---:|---:|---:|---:|
| 8 | Warrior (Body) | shop tier-2 | 1/5 | 20.0 | 53.5 | 12.5 |
| 8 | Warrior (Body) | late tier-3 | 5/5 | 100.0 | 53.2 | — |
| 8 | Archer (Agility) | shop tier-2 | 5/5 | 100.0 | 76.2 | — |
| 8 | Archer (Agility) | late tier-3 | 5/5 | 100.0 | 45.0 | — |
| 8 | Caster (Mind) | shop tier-2 | 0/5 | 0.0 | 16.2 | 46.3 |
| 8 | Caster (Mind) | late tier-3 | 0/5 | 0.0 | 15.7 | 19.2 |
| 10 | Warrior (Body) | shop tier-2 | 5/5 | 100.0 | 40.3 | — |
| 10 | Warrior (Body) | late tier-3 | 5/5 | 100.0 | 53.2 | — |
| 10 | Archer (Agility) | shop tier-2 | 5/5 | 100.0 | 73.5 | — |
| 10 | Archer (Agility) | late tier-3 | 5/5 | 100.0 | 42.5 | — |
| 10 | Caster (Mind) | shop tier-2 | 0/5 | 0.0 | 16.0 | 37.4 |
| 10 | Caster (Mind) | late tier-3 | 1/5 | 20.0 | 14.3 | 27.4 |
| 11 | Warrior (Body) | shop tier-2 | 5/5 | 100.0 | 43.2 | — |
| 11 | Warrior (Body) | late tier-3 | 5/5 | 100.0 | 54.1 | — |
| 11 | Archer (Agility) | shop tier-2 | 5/5 | 100.0 | 71.7 | — |
| 11 | Archer (Agility) | late tier-3 | 5/5 | 100.0 | 41.6 | — |
| 11 | Caster (Mind) | shop tier-2 | 0/5 | 0.0 | 16.6 | 33.6 |
| 11 | Caster (Mind) | late tier-3 | 1/5 | 20.0 | 15.7 | 16.0 |

## Mercenaries (L8, shop tier-2, actives + potions, all 3 archetypes pooled)

| Mercs | Wins | Win % | Avg time (s) | Boss HP left on loss (%) |
|---:|---:|---:|---:|---:|
| 0 | 6/15 | 40.0 | 48.6 | 31.3 |
| 1 | 5/15 | 33.3 | 48.6 | 27.4 |
| 2 | 5/15 | 33.3 | 45.0 | 26.1 |
| 3 | 5/15 | 33.3 | 45.9 | 21.4 |

The shipped hire cap is **1 mercenary** ("Hero + 1 Mercenary" in `src/sim/town.ts`), so the 2- and 3-merc rows are what-if/theoretical: they show how the encounter scales if the cap is raised or companions join.

## Boss HP tuning curve (L8, shop tier-2, no mercs, all 3 archetypes pooled)

| Boss HP multiplier | Wins | Win % | Avg time (s) |
|---:|---:|---:|---:|
| 1.00× | 6/15 | 40.0 | 48.6 |
| 0.95× | 6/15 | 40.0 | 47.6 |
| 0.92× | 6/15 | 40.0 | 47.1 |
| 0.90× | 7/15 | 46.7 | 46.6 |
| 0.88× | 8/15 | 53.3 | 45.3 |
| 0.86× | 9/15 | 60.0 | 44.8 |
| 0.84× | 10/15 | 66.7 | 43.7 |
| 0.82× | 10/15 | 66.7 | 42.7 |
| 0.80× | 10/15 | 66.7 | 41.7 |
| 0.75× | 10/15 | 66.7 | 39.2 |
| 0.70× | 10/15 | 66.7 | 37.1 |
| 0.60× | 10/15 | 66.7 | 32.6 |

## Projected result at the proposed HP multiplier

Proposed boss HP multiplier: **0.88×** — the tested multiplier whose pooled L8 win rate is closest to 55% (53.3% in the sweep above).

| Level | Archetype | Wins | Win % | Avg time (s) |
|---:|---|---:|---:|---:|
| 8 | Warrior (Body) | 3/5 | 60.0 | 50.4 |
| 8 | Archer (Agility) | 5/5 | 100.0 | 69.4 |
| 8 | Caster (Mind) | 0/5 | 0.0 | 16.2 |
| 10 | Warrior (Body) | 5/5 | 100.0 | 35.5 |
| 10 | Archer (Agility) | 5/5 | 100.0 | 66.4 |
| 10 | Caster (Mind) | 0/5 | 0.0 | 16.0 |
| 11 | Warrior (Body) | 5/5 | 100.0 | 38.6 |
| 11 | Archer (Agility) | 5/5 | 100.0 | 64.9 |
| 11 | Caster (Mind) | 0/5 | 0.0 | 16.6 |

## Option B — same HP, minus `magic_resistant` (+30 all resist)

| Level | Archetype | Wins | Win % | Avg time (s) |
|---:|---|---:|---:|---:|
| 8 | Warrior (Body) | 3/5 | 60.0 | 50.4 |
| 8 | Archer (Agility) | 5/5 | 100.0 | 66.2 |
| 8 | Caster (Mind) | 0/5 | 0.0 | 16.2 |
| 10 | Warrior (Body) | 5/5 | 100.0 | 35.5 |
| 10 | Archer (Agility) | 5/5 | 100.0 | 63.1 |
| 10 | Caster (Mind) | 4/5 | 80.0 | 14.4 |
| 11 | Warrior (Body) | 5/5 | 100.0 | 38.6 |
| 11 | Archer (Agility) | 5/5 | 100.0 | 60.9 |
| 11 | Caster (Mind) | 5/5 | 100.0 | 14.2 |

Pooled: L8 **53.3%**, L10 **93.3%**, L11 **100.0%**; the caster at L11/tier-3 goes from 0.0% to 100.0%.

## Recommendation

- **Lever 1 (required): boss HP ×0.88.** At that multiplier the L8 + shop tier-2 + actives + potions cell wins **53.3%** of fights (inside the 50-60% target), while L10 wins **66.7%** and L11 **66.7%** (target 80%+).
- **Lever 2 (needed for L10/L11):** HP tuning alone leaves L10/L11 at 66.7% / 66.7% because the caster archetype is hard-countered. Dropping `magic_resistant` at the same HP multiplier lifts the pooled rates to 53.3% / 93.3% / 100.0% (L8/L10/L11).
- **Archer finding (independent of HP):** a bow reaches 7 tiles while Morvessa's own reach is 6, so a kiting archer takes almost no damage and wins 100.0% at L8/tier-2 with 69.4s average. HP tuning does not fix this; give the boss reach 7.5 or a gap-closer if a free ranged win is not intended.
- **Caster finding:** Morvessa's `magic_resistant` (+30 to every resist) plus `fire_enchanted` (+50 fire resist) gut spell damage, and the ~170-200 HP caster has to stand in a tier-5 boss's reach. The caster wins 0.0% at L11/tier-3; removing the +30 resist (Option B) takes it to 100.0%. Prefer that over cutting boss damage.
- **Mercenary effect at L8/tier-2:** 0 mercs 40.0%, 1 merc 33.3% (shipped cap), 2 mercs 33.3%, 3 mercs 33.3% (what-if). The rows are within one or two fights of each other, i.e. mercenaries do not materially move the win rate; tuning must still be checked with the shipped 1-merc party, not solo only.
- **Boss damage:** leave the damage roll alone for now. The data says the problem is archetype survivability (caster) and reach (archer), not raw boss DPS for melee; cutting damage would trivialise the L10/L11 warrior runs that already win 100%.

## Honest caveats

- The boss is isolated: Morvessa's brood hatch has no valid broodlings in this arena, so adds are not modelled. Triggered adds would make the real fight harder, so live win rates should be equal to or lower than these numbers.
- Gear is hand-picked and perfectly class-legal, and the hero carries 5 Greater Healing Draughts (180 HP each). A player with a worse shop roll or fewer potions will do worse.
- The model is competent but not optimal (no frame-perfect dodging, no terrain abuse, no weapon swap). It is a floor for a skilled player and a ceiling for a careless one.
- Scripts run every 5 ticks; the loss trigger (`hero-dead`) fires within that window, and the probe also stops on hero HP ≤ 0.
- Option B only removes the +30 resistance from `magic_resistant`; the +15% boss HP that the same mod grants is kept, so B is a strictly additive lever on top of the HP multiplier.
- The archer kites at 7 tiles (bow reach) while the boss reaches 6; this is a real engine rule, not a probe trick, but a human has to execute it. Treat the archer row as an upper bound.

