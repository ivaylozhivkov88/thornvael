# AT2 — Balance Audit (Act 1–4)

- **Date:** 2026-12-22
- **Agent:** Antigravity (`Gemini Helium Low`)
- **Scope:** Read-only data audit of:
  - `public/data/monsters.json` (`bosses`, `families`)
  - `public/data/content/bosses.json` (16 narrative boss entries)
  - `public/data/campaign.json` (50 nodes: 46 missions + 4 towns)
- **Game code touched:** None.

---

## 1. Boss Stats (`public/data/monsters.json`)

Only **4 Act-Final bosses** have numeric combat stats in `public/data/monsters.json` (`bosses` array). The other 12 bosses listed in `public/data/content/bosses.json` (`velen`, `grok-tar`, `mordred-the-ashen`, `krag-ironhide`, `lady-selene`, `matriarch-voss`, `elder-juggernaut`, `lord-captain-korvus`, `arch-mage-malrik`, `arch-warden-korrath`, `ember-overlord-vorak`, `baron-vane`) contain narrative/phase metadata only (`id`, `title`, `mission`, `pre_fight`, `phases`, `death_scene`, `hero_reaction`, `loot_flavor`) and no HP/damage/XP fields in `bosses.json`.

| Boss ID | Name | Act | `baseHp` | `baseMin`–`baseMax` | `speed` | `ranged` / `caster` | `elem` |
|---|---|---:|---:|---:|---:|---|---:|
| `morvessa` | Morvessa, the Silk Widow | Act 1 | 460 | 16–24 | 105 | `true` / `true` | 4 |
| `gorrathul` | Gorrathul, the Sand Glutton | Act 2 | **720** | **22–34** | 80 | `false` / `false` | 2 |
| `vesperion` | Vesperion, the Hollow Choir | Act 3 | **580** | **20–30** | 95 | `true` / `true` | 3 |
| `ashkarath` | Ashkarath, the Cinder King | Act 4 | 980 | 26–40 | 100 | `true` / `true` | 1 |

### Boss Outliers & Findings
1. **Act 2 > Act 3 HP & Damage inversion:** `gorrathul` (Act 2 final boss) has **720 HP** and **22–34** base damage, which is **+140 HP (+24.1%)** and higher damage than `vesperion` (Act 3 final boss: **580 HP**, **20–30** base damage). Because `gorrathul` is pure melee (`ranged: false, caster: false`) while `vesperion` is ranged caster (`ranged: true, caster: true`), this may be intentional tankiness, but it breaks monotonic Act 1→4 HP/damage progression.
2. **No XP fields on bosses:** Neither `public/data/monsters.json` nor `public/data/content/bosses.json` defines per-boss `xp`/`exp` or `gold` reward fields.
3. **12 of 16 bosses lack dedicated entries in `monsters.json`:** Their combat stats are not defined in `public/data/monsters.json` or `public/data/content/bosses.json`.

---

## 2. Monster Family Progression (`public/data/monsters.json`)

There are **44** monster families across batches **A–E**:

| Batch | Count | `baseHp` Range | Avg `baseHp` | `baseMin`–`baseMax` Range | Avg Damage |
|---|---:|---:|---:|---:|---:|
| `A` | 10 | 32–95 | **54.9** | 3–13 | 5.4–9.7 |
| `B` | 7 | 30–120 | **64.7** | 5–14 | 6.6–11.3 |
| `C` | 10 | 44–145 | **77.0** | 6–17 | 7.9–12.7 |
| `D` | 8 | 48–165 | **102.8** | 7–18 | 9.1–15.0 |
| `E` | 9 | 78–210 | **140.4** | 9–22 | 11.9–18.6 |

### Monster Progression Findings
- **Average HP progression is monotonic:** `54.9 → 64.7 → 77.0 → 102.8 → 140.4` (+17.9%, +19.0%, +33.5%, +36.6%).
- **Average damage progression is monotonic:** `5.4–9.7 → 6.6–11.3 → 7.9–12.7 → 9.1–15.0 → 11.9–18.6`.
- **No explicit `xp`, `gold`, or `act` fields:** Families are grouped by `batch` (`A`–`E`), not by `act`, and carry no per-monster `xp`/`gold` values in `public/data/monsters.json`.
- **Minor within-batch outliers worth noting:**
  - `cultist-warden` (Batch `A`) has `baseHp: 88, baseMin: 8, baseMax: 13`, comparable to Batch `C`/`D` casters.
  - `flintback` (Batch `A`) has `baseHp: 95` (armoured frontliner), `rootbound` (Batch `B`) has `baseHp: 120`, and `silt-colossus` (Batch `E`) peaks at `baseHp: 210, baseMin: 14, baseMax: 22`.

---

## 3. Campaign Gold / XP Rewards (`public/data/campaign.json`)

`public/data/campaign.json` contains **50 nodes** across **4 acts** (`Act I: The Border Fords`, `Act II: Into the Redmarsh`, `Act III: The Iron Coast`, `Act IV: Crown and Ember`):

| Act | Total Nodes | Towns | Missions | Missions Missing `gold` | Missions Missing `xp` |
|---:|---:|---:|---:|---:|---:|
| Act 1 | 12 | 1 | 11 | **11** | **11** |
| Act 2 | 13 | 1 | 12 | **12** | **12** |
| Act 3 | 13 | 1 | 12 | **12** | **12** |
| Act 4 | 12 | 1 | 11 | **11** | **11** |
| **Total** | **50** | **4** | **46** | **46** | **46** |

- **Finding:** **All 46 mission nodes** in `public/data/campaign.json` have zero reward keys (`reward`, `rewards`, `gold`, `xp`, `rewardGold`, `rewardXp`). Allowed node keys observed across the entire file are only: `id`, `kind`, `map`, `title`, `pos`, `unlocksOnVictory`, `briefing`, `result`, `act`, `arrival_scene`, `tiers`.
- Any mission completion gold/XP payout would therefore have to come from code/map scripts rather than `campaign.json`.

---

## 4. Recommendations (No Code Changed)
1. Review whether `gorrathul` (Act 2: 720 HP, 22–34 dmg) should sit below `vesperion` (Act 3: 580 HP, 20–30 dmg), or document that melee tank vs ranged caster is intentional.
2. Confirm where per-mission gold/XP rewards and the 12 non-Act-final boss stat blocks live (if in `src/` or map JSONs, consider surfacing/centralizing them in data for easier balancing).
3. Consider giving `cultist-warden` (Batch `A`, 88 HP, 8–13 dmg) a quick Act 1 TTK check.
