# Live Browser Playtest (Full Run) — Female Archer `Muse` (Act 1 Quests 1–5)

**Date:** 2026-12-23 00:29 Sofia  
**Environment:** `http://localhost:4205/thornvael/` (Chromium browser subagent `c9c8d13a`)  
**Hero:** Female Archer `Muse`  
**Reached:** Act 1 — *The High Bluff Ridge* (Quest 5: *Slay Thornmaw the Ironroot*)  
**Level / Gold / Foes / Deaths:** **Lv 6** | **2,731 Gold** (peak 3,432) | **693 / 723 foes** | **6 deaths** (all to *Extra Strong · Stone Skin · Cursed Thornmaw the Ironroot*)  
**Halt reason:** Repeated PixiJS WebGL context loss & renderer crashes reset the browser host.

## Quests Completed (in order)
1. *Slay Briar Matron and take the Ford Ledger* (Thornwick Outskirts) — Completed twice (progress reset on reload).
2. *Recover the Drowned Reliquary* (The Whispering Willows & Marshes) — Completed.
3. *Slay the Ford Warden and take the River Seal* (The Broad River Crossing) — Completed.
4. *Open the Granary Strongbox* (The Burned Granary & Ruined Farmsteads) — Completed.
5. *Slay Thornmaw the Ironroot* (The High Bluff Ridge) — **Blocked by WebGL context loss / renderer hangs.**

Side quests & hub tested: *Two Pence Short* (completed, +300 XP), *Silt and Sorrow* (broken/auto-skipped), Tavern Warrior merc (60g hire, 36g revive), timed quest + Bounty hunt, Master Hobb Shop (buy/sell/gamble/identify/reroll), Vaelen School Sorcery training.

## Console / Network Errors
- `PixiJS Error: Could not retrieve shader source (WebGL context may be lost).`
- `PixiJS Error: Could not initialize shader.`
- `GET .../audio/voices/story__act_1__a1_1.m4a -> net::ERR_ABORTED` (twice on Act 1 intro).

---

## P0 — Critical / Game-Breaking
1. **Repeated WebGL Context Loss & Renderer Freezes (5×)** around *The High Bluff Ridge / Thornmaw the Ironroot*.
2. **Death / Revive Flow Missing:** all 6 deaths silently teleported Muse to Thornwick at full HP with no death screen, revive prompt, or toast.
3. **Save/Load & Page Reload Resets Act 1 Main Quest Progress** back to Quest 1 (*Slay Briar Matron*, 723 foes) while keeping level/gold/inventory/side quests.
4. **RMB `Fire Bolt` & Active Archer Skills Non-Functional on HUD:** `RMB Fire Bolt (8M)` never casts; `Barbed Volley` / `Scroll of Bodkin Shot` don't bind to RMB; `F4` says *"The selected units do not know this spell"*; key `1` failed to drink Healing Draught during Thornmaw fight.
5. **Quest Items Nearly Invisible Without `ALT` & Sellable in Shop:** all 4 Act 1 quest items appear sellable to Master Hobb for 125g each.

## P1 — Major Gameplay, UI & Balance
1. **Severe Z-Index / HUD Overlaps:** objective pill over Inventory/Stats/Skills/Encounters; bottom toasts over belt slots `1–4`; `Controller Skill Assignment` underneath navbar & hotbar; subtitle boxes over modals; `Lore & Spoils` modal missing ARIA & leaking clicks through.
2. **Broken Side Quest (*Silt and Sorrow*) & Tavern Bounty Bug:** Vane fires past-tense completion on Close; `Malgath, Chanter of the Pyre` showed enabled `Claim Reward` before fighting him.
3. **Thornmaw & Merc Balance / Economy:** Thornmaw hits ~170–230+ melee (2-shotting Lv 6 Muse 340 HP); merc revive 36g at Tavern vs 100g at Temple; no merc death notification; auto-march stalls on river edges.
4. **Controls Conflicts:** `Controls & Hotkeys` lists outdated `Grimoire (S)`, `WASD/RMB Move`, `S` conflicts with Move Down / Spellbook; `ArrowRight` pans camera off hero in Mouse mode.
5. **Progression & Tooltips:** hero portrait skill-point badge desync (`2 → 3 → 12` with 0 unspent); Archer bow attacks level `Blade` mastery; double signs (`+-15%`, `+-1 Mind`), `(2 Pieces) +2-2 Damage`, `"Warriors & Mages"` on Archer gear; `Unidentified Broadsword` identified as `Spiked Cudgel`.

## P2 — Visual Polish, Sprites & Map Seams
1. Bright white tile seams & disconnected rectangular water patches; enlarged minimap dotted grid; stuck hover tooltips.
2. Equipped armor/helmet shifts ~10px left during bow attack; boots float detached while walking; dead enemy corpses draw on top of hero; persistent purple VFX/rings; missing fountain/cauldron/chapel collision; duplicate guards/tavern women.
3. Mid-word wrapping in Shop (`Draugh / t`, `Brigand / ine`, `Ledge / r`); empty Shop interior box; shared lava-rock placeholder icon for potions/runes/gems/Ford Ledger; potions trigger `NEW GRAIL!`; raw slug strings leaked (`outskirts-kiln-row`, `willows-sunk-chapel`, `ford-levy-barge`, `entry act 1 2`, `neutral: `).
