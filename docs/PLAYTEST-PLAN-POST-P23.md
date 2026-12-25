# Playtest Plan (Post Paket 20 + Paket 21–23)

- **Date:** 2026-12-25
- **Scope:** Full clean-start verification (New Game, no debug/teleports) after Paket 21–23 wiring completes.
- **Goal:** Verify playability, visual consistency, HUD cleanliness, and progression before declaring any milestone "player-ready".

## Preconditions
1. Green CI + Deploy pair on the target `main` HEAD (exact run IDs recorded in `docs/ANTIGRAVITY-STATUS.md`).
2. Paket 21–23 wired under all recorded rules:
   - Female run body `298 → 300` (`+2 px`), female set `0 px`.
   - Spear in hand, no shortening, reduced margin only for it.
   - Tier 2 & Tier 3 designs held out of the game until Ivaylo's `"да"` from contact sheets.
   - Fixed wand tint from Paket 23.
   - Forge/wiki texts from Paket 23 written for players; wiki not published standalone.

## Test Matrix (1280×800 desktop + mobile landscape)
1. **New Game & Hero Select:** Create Warrior (M), Archer (F — verify exact model & no bust reduction), Mage, Necromancer. Confirm no clipping or scrollbars.
2. **Thornwick Hub (Act I):** Check uniform human scale vs 2.5× buildings, `!`/`?` markers above heads, ambient NPC patrols, `Trade` button in merchant dialog, Tavern hire (no blue `fallbackUnitTex`).
3. **HUD Cleanliness:** Mana orb next to Life orb (bottom-left), `#toast` / `#drop-log` bottom-right, no `Foes` counter, compact `#quest-compass` badge, no overlapping dialogs/`EQUIPMENT` slots, `Quality High` stays >= `0.85x`.
4. **Act I Roadmap (Quests 1–11 + side quests):** Clear packs in order (bow-range stop & kite, visible arrows, RMB Fire Bolt, WASD `1–4` potions vs mouse `1–9` groups), intentional death + Death/Revive modal (killer name + count), mid-quest reload (quests & cleared zones persist), defeat Thornmaw (no WebGL context loss) and Morvessa.
5. **Act II — Redmarsh Outpost:** Verify `Tull`, `Zahra` idle loops, `glasswing` and `salt-crab` combat (`walk/attack/hurt/death`), 0 magenta halos, 0 HTTP 404s.
6. **Acts III–IV & NG+:** Progression checks, boss encounters, save/load across act transitions, export/import save file.

## Exit Criteria
- 0 P0 crashes / WebGL context losses / quest resets.
- Screenshots captured for every major checkpoint (menu, town, shop, combat, boss, death modal, Act II).
- Updated P0/P1/P2 findings logged in `docs/ANTIGRAVITY-STATUS.md`.
