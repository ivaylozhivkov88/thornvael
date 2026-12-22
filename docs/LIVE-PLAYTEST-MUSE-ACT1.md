# Live Browser Playtest — Female Archer `Muse` (Act 1)

**Date:** 2026-12-22 22:37 Sofia  
**Environment:** `http://localhost:4205/thornvael/` (`734×722` viewport, Chromium browser subagent `c9c8d13a`)  
**Hero:** Female Archer `Muse` (Lv 1 → Lv 4, reached `285/285 HP`, cleared packs `Foes: 723 → 709`)

## Overall Verdict
Core LMB bow combat, looting, shop/tavern/waypoint systems, and dynamic hero sprite equipment updates work and feel responsive. **Uncaught JS console errors: 0.** Two aborted audio requests occurred on Act I intro (`story__act_1__a1_1.m4a -> net::ERR_ABORTED`).

---

## P0 — Critical / Gameplay-Breaking
1. **HUD `RMB Fire Bolt (8M)` is a ghost binding:** bottom hotbar shows `RMB · 🔥 · 8M`, yet RMB never casts Fire Bolt or spends Mana (`34/34`, `Sorcery: Rank 0`). Vaelen's School confirms Fire Bolt is unlearned (`300g`). Controls say `WASD / RMB: Move Hero`.
2. **Master Hobb's `Lore & Spoils` overlay leaks clicks:** invisible to ARIA/DOM (`0` buttons/dialogs exposed), ignores clicks, leaks clicks through to Shop buttons (`Composite War Bow`, `Leather Cap` added to cart underneath). Only `Escape` dismisses it.
3. **WASD / Mouse Camera & Input Discrepancies:** `ArrowRight` in Mouse mode pans off hero into black terrain; clicking bottom-left portrait/Squad opens Inventory instead of recentering; clicking NPCs in WASD mode fails unless switching to Mouse mode.
4. **Modals do not pause world combat / auto-march:** Road Encounter / `Save & Exit` dialogs allow auto-march (`136m → 86m`) and enemy damage (`Aldric 120 → 97 HP`, `Greywood Timber-Feller 38 → 4 HP`).

## P1 — Major UX, Logic & Severe Visual Overlaps
1. **Severe HUD / Z-Index Overlaps (at `734×722`):**
   - Floating Objective Pill (`➤ Recover the Drowned Reliquary · 314m`) draws over Inventory, Stats, Road Encounters, and bottom toasts.
   - Floating Subtitle/Bark Boxes draw over modals (Skills, Stats, Encounters).
   - Controller Skill Assignment modal renders *underneath* navbar, Squad bar, objective pill, and hotbar.
   - Bottom Toasts & World Barks overlap potion slots `1–4`.
   - Zone Title & Lore Banner overlaps Squad `Aggro`/`Regroup` and hero nameplate.
   - `ALT` ground loot labels overlap top nav bar and hero sprite.
2. **Quest & NPC Flow:**
   - `Silt and Sorrow` (Corporal Vane) auto-completes on `Close` with past-tense toast; `Two Pence Short` (Peddler Merrin) auto-accepts on `Close`.
   - `Thornwick Outskirts` labeled `(Town Hub)`; duplicate waypoints (`Thornwick` and `Thornwick Market`); re-triggers `"Waypoint discovered!"`.
   - Journal (`[Q]`) shows `Act I: 0/5 Objectives` after completing `Briar Matron` / `Ford Ledger`.
3. **Progression, Items & Skills:**
   - Hero portrait skill-point badge desync (`0` when `1` unspent, `2`–`3` when `0` unspent).
   - All 3 Tier 1 Archer skills are passives (first active `Barbed Volley` at Lv 6); basic Archer attacks level `Blade` mastery (`13/16 uses`).
   - `Windrunner Striders of the Behemoth` and `Granite Amulet of the Blood Altar` say `Warriors & Mages`, double signs (`+-15% Resist astral`, `+-1 Mind`, `+-25 Mana`), and `CLICK TO EQUIP` even when disabled.
   - Quest item `Ford Ledger` is sellable (`125g`).
   - Belt slot `3` shows purple icon with label `Healing Draught x5`.
4. **Controls docs outdated:** mentions `Grimoire (S)`, `F4-F12`, `Ctrl+A`.

## P2 — Polish, Art, Text & Audio
1. Enemy corpses draw on top of living hero; floating combat text overlaps (`Bmiss d`); no mercenary death toast; mercs in `Squad (2)` don't spawn in town.
2. Raw/debug strings: `'A Moment on the Road: outskirts-kiln-row'`, `'entry act 1 2'`, `'neutral: Fourteen bent pike-heads...'`, `'bram quartermaster'`, `'tull water seller'`, `'Strikes up to 1 targets'`, lowercase Codex targets.
3. Mismatched/placeholder art: `Ford Ledger` shares lava-rock icon with `Greater Healing Potion`; empty Shop middle banner; smiley face in `Lore & Spoils`; shirtless beggar sprite for Corporal Vane; Monk sprite for Vaelen; duplicate Tavern Woman NPCs; scribe overlapping stall roof; bare starting sprites vs armor descriptions.
4. No collision on Thornwick stone fountain/cauldron; dark fog-of-war circular cutouts over NPC labels; sharp vertical grass-cobble seams.
5. Layout glitches: `♫ Music: On` overlaps dialogs; `💀 Necromancer` wraps 2 lines; `Enlarge Minimap [M]` tooltip stuck; mid-word wrapping in Shop (`Draugh / t`, `Handax / e`).
6. Audio: `GET .../audio/voices/story__act_1__a1_1.m4a -> net::ERR_ABORTED`.
