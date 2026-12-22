# RDY8 external test report — Ivan (21.12.2026), verified by Pikachu

## Works
- Hero creation + manual save: PASS
- Close + Continue with same hero/level/items/quest: PASS
- Second hero via Select Hero, first hero's data intact: PASS
- Close without manual save: autosave keeps the change

## Bugs by priority
1. **Select Hero + Continue loads the WRONG hero** — loads the last autosave regardless of selected hero (reproduced both directions). RDY8A shows Level 1 in list instead of 2.
   - Repro: create hero A, save; create hero B, save; Save & Exit -> Change Hero -> select A -> OK; hub shows A; press Continue. Expected A loads; actual B loads (last autosave wins, ignoring selected hero, even though URL carries A's char id). Workaround: Saves -> Load manual slot loads correctly.
   - Fix: Continue must load the selected hero's state; list level must match the hero's real level.
2. **Autosave fails, IndexedDB connection closing** — during combat with RDY8B: toast "Autosave failed - the previous autosave is unchanged" several times. Hero died, resurrected in Thornwick with Gold 448. After tab close + Continue, reverted to Gold 420 / Foes 723 — progress after death lost. Opening Saves in same session: "Failed to execute 'transaction' on 'IDBDatabase': The database connection is closing." and "No saves yet" although slots existed; after page reload all slots returned.
   - Fix: autosave must not silently fail and lose progress; Saves list must not show empty while slots exist. If save truly fails, player keeps playing on a state that will be saved, or is told clearly before closing.
3. **Observation to verify — Ledger crowns +300 gold** on one Continue/resume: RDY8B loaded with Gold 720 instead of 420 and message "Ledger crowns: 300". Check if Continue/resume re-grants 300 gold repeatedly. Fix if reproducible; report honestly if not.
4. **Save during combat without pause** — allowed, game keeps running behind Saves dialog: HP dropped to 28/120 and companion Greywood left party while dialog open. Pause game while Saves open, or block save in combat with clear message.
5. **Smaller:** popup "A Moment on the Road" reappears on most loads/Continue (show once per hero/campaign, not every load); HUD briefly shows "Hero" level 1 during opening dialog before real hero name/level 2; drinking a Healing Draught also changed Greater count on hotbar 3 -> 2 (verify & fix); no success toast on manual save (add one).

## Proof required
Reproduce Bug 1 and Bug 2 before fix; show fixed after: select A -> Continue loads A, select B -> Continue loads B, levels in list correct; autosave during combat and after death survives tab close + Continue with progress kept; Saves list never empty while slots exist. Targeted tests green with real output, commit + green CI/Deploy run IDs, screenshots. Honest BLOCKED with reason if any item cannot be fixed — no silent skipping.

## Order (Ivaylo)
Wiring slices A–F first (starting 22.12 00:05), then RDY8 fixes, unless a fix is a one-line safe change provable immediately.
