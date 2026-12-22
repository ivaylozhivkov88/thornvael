# AT17 — Store / Patreon Text Honesty Audit

- Date: 2026-12-22
- Scope: `README.md`, `index.html`, `docs/ivan-paket9/paket9-096.md`, `docs/patreon*` (not present in `_wt-vel2`)
- Mode: READ-ONLY audit (no edits to `src/`, `public/`, `docs/AGENT-QUEUE.md`, or `docs/ANTIGRAVITY-STATUS.md`)
- Verdicts: `ДОКАЗАНО` (verified / honestly stated), `В РАБОТА` (in progress / conditional / unverified in live build), `НЕИМПЛЕМЕНТИРАНО` (designed only, not implemented)

## Summary

No `docs/patreon*` files exist in `_wt-vel2`. Across `README.md`, `index.html`, and `docs/ivan-paket9/paket9-096.md`, there are **no deceptive promises** of multiplayer, co-op, leaderboards, release dates, pricing, or Patreon tiers. All three documents explicitly state the game is in development, and `paket9-096.md` cleanly separates Variant A (honest today) from Variant B (gated future features).

## Claim-by-Claim Audit

| Source | Claim / Text | Category | Verdict | Notes |
|---|---|---|---|---|
| `README.md:26` | "In development — not yet ready to play." | Release status | `ДОКАЗАНО` | Honest; no release date promised (`README.md:99`). |
| `README.md:51-52` | "Hire, equip and command mercenaries; positioning matters as much as damage." | Feature | `В РАБОТА` | Note minor tension with `paket9-096.md:13,69` which states strictly **1 mercenary at a time**. Clarify singular vs plural in `README.md`. |
| `README.md:53-54` | "One continuous act map. Each act is a single stitched world of regions joined by roads and gates, with waypoints back." | World / Acts | `В РАБОТА` | Act I is connected (`README.md:93`); Acts II–IV are explicitly marked "in development" (`README.md:67-69,72-73`). |
| `README.md:55-56` | "Paperdoll heroes. Equipment shows on the portrait and the sprite" | Art / UI | `В РАБОТА` | `README.md:94-96` honestly notes art is "produced and being wired into the live build slice by slice." |
| `README.md:57-58` | "Loot with depth. Affixes, rare and unique items, sets, runes and gems, crafting and salvage." | Loot / Crafting | `В РАБОТА` | Verify runes/gems/crafting/salvage against `paket9-096.md:15,136` where crafting/runes/enchanting are listed as `[ДИЗАЙН]`. |
| `README.md:71-73` | "Act I currently holds 11 main quests and 13 side quests in the data, with end-to-end playtesting in progress." | Content count | `ДОКАЗАНО` | Matches `paket9-096.md:13,149` (11 main + 13 side quests). |
| `README.md:84-87` | "50 spells; 61 skill nodes... not every active node is castable yet, and the game says so on screen." | Content count | `ДОКАЗАНО` | Honestly discloses incomplete skill nodes; `paket9-096.md:13,153` specifies 26/38 active nodes non-castable. |
| `README.md:99` | "No release date is promised here." | Release date | `ДОКАЗАНО` | Explicit non-promise. |
| `README.md:128-129` | "Gamepads are supported. On touch devices a joystick appears; on desktop it is click only." | Controls | `В РАБОТА` | Hardware claim should remain verified against live builds. |
| `index.html:10` | `meta description`: "four classes, a four-act campaign, mercenaries, deep loot and multi-phase bosses. In development." | Store / SEO metadata | `В РАБОТА` | Honestly includes "In development." Acts II–IV and multi-phase bosses across all acts are still in progress (`README.md:72-73`). |
| `docs/ivan-paket9/paket9-096.md:5` | No game link, no playable/released claim, no date, price, platforms, system requirements, wishlist CTA, or paid Patreon content. | Policy / Guardrails | `ДОКАЗАНО` | Explicit draft status (`ЧЕРНОВА ЗА ОДОБРЕНИЕ`). |
| `docs/ivan-paket9/paket9-096.md:40-77` | Variant A ("honest today"): 4 classes, 1 mercenary at a time, Act 1 = 11 main + 13 side, 50 spells, 61 skill nodes. | Store draft A | `ДОКАЗАНО` | Cleanly scoped to `[ИГРА]` items, except editorial flag below. |
| `docs/ivan-paket9/paket9-096.md:42,64` | "including the name of whoever killed you" in Variant A short description. | Store draft A | `НЕИМПЛЕМЕНТИРАНО` | Already self-flagged in line 64 as `[ДИЗАЙН]` (approved 22.12, not verified in build). Must be replaced with "including yours" if publishing Variant A before implementation. |
| `docs/ivan-paket9/paket9-096.md:79-143` | Variant B additions: Ledger, loyalty, faction war, bounty, arena, crafting, runes, alchemy, fishing/hunting, home/base, pet, transmog, corruption, seasons, day/night, caravans, random encounters, secret bosses, NG+, fragments, family loot, seed, Hardcore/Solo/Speedrun, filter/sort, build version in UI, accessibility 9/9. | Store draft B | `НЕИМПЛЕМЕНТИРАНО` | Explicitly gated as `[ДИЗАЙН]` with per-feature publish conditions; must NOT be published yet. |
| `docs/ivan-paket9/paket9-096.md:165,173` | Explicit exclusion of multiplayer, leaderboards, online sharing, cloud saves, dates, pricing, tiers. | Multiplayer / Pricing | `ДОКАЗАНО` | Zero unapproved multiplayer/co-op/pricing claims. |

## Missing Files Checked

- `docs/patreon*`: **0 files found** in `d:\ROM 2 clone\_wt-vel2\docs`.

## Actionable Findings (for coordinator)

1. **`paket9-096.md:42`**: Remove/swap `"including the name of whoever killed you"` to `"including yours"` before any Variant A publish until death-killer tracking is verified in a build.
2. **`README.md:51-58`**: Align phrasing on mercenaries (1 at a time vs plural) and double-check runes/crafting/salvage wording against current live build state.
3. **`docs/patreon*`**: Create if/when Patreon page copy is drafted; keep the same `[ИГРА]` vs `[ДИЗАЙН]` gating rules from `paket9-096.md`.
