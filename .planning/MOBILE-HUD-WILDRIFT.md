# Phone HUD — Wild Rift pass (2026-12-05)

Goal: **unload the phone screen**. Measured today at 780×360 (phone landscape, same
render as the player's screenshots) the persistent HUD covers ~68% of the viewport:

| element | size | coverage |
|---|---|---|
| top bar (`div.bar`: Gold/Foes + Mouse/Quests/Save/Waypoints/Saves/Install/Credits) | 764×78 | 21% |
| bottom HUD (`div.gothic-hud`: orbs, hotbar, command bar) | 780×114 | 32% |
| quest tracker (`gothic-hud-tracker expanded`) | 280×152 | 15% |
| squad bar (`is-compact is-mobile-landscape`) | 210×96 | 7% |
| hint line ("Tap a unit to select…") | full row | 4% |
| joystick (`#virtual-stick-container`, shrunk by `@media (max-height:500px)`) | 64×64 | — |

The joystick is 64px on short phones — smaller than the player's thumb, so movement
feels broken. Wild Rift's stick is ~150px.

## Reference: League of Legends: Wild Rift (phone landscape)
- Floating joystick: appears under the thumb inside the lower-left zone, ~140px ring,
  ~64px cap, 12% dead zone. No permanent text.
- Abilities in an arc at the lower right: 4 × ~68px + one ultimate ~84px, attack ~88px.
- HP/mana as slim bars under the ability cluster, never as 132px globes.
- Minimap ~110px, top-left/right, tap to expand.
- Everything else (quests, shop, settings) behind one menu button.
- Combat screen keeps ≥70% of the map visible.

## Target for Thornvael
1. **Joystick** (`src/virtualstick.ts`, `src/style.css`)
   - Floating origin: pressing anywhere in the left 45% × bottom 65% moves the base
     there. A faint static ghost shows at rest for discoverability.
   - Visual base 132px, thumb 56px, dead zone 12%, input radius 1.4× visual.
   - Delete the 64px short-landscape shrink (style.css ~6953).
   - Invisible hit area ≥ 160px so a thumb landing off the ring still grabs it.
2. **Top bar** → 34px: Gold, Foes, `☰`. The seven buttons move into the ☰ sheet
   (Quests, Save & Exit, Waypoints, Saves, Install, Credits, Mouse).
3. **Bottom HUD** → 78px: orbs 64px, 4 skill slots + potion + attack (52px), rest behind
   "More"; command bar (Hold/Guard/Aggro/Regroup) behind a long-press on the squad chip.
4. **Squad bar** → one 36px row, max 5 portraits + "+n", collapsed by default on
   ≤500px height.
5. **Quest tracker** → single-line pill, tap to expand.
6. **Hint line** → auto-hide after 6 s on touch devices.
7. **Dialogue** → portrait ≤45% of height on ≤500px screens, body scrolls, Next pinned
   to the bottom edge full width.

## Acceptance
- Persistent HUD coverage ≤ 28% at 780×360 and ≤ 32% at 360×780.
- Joystick hit area ≥ 120px, thumb travel ≥ 44px.
- No HUD element inside the central 40% of the screen while in combat.
- `node tools/hud-coverage.mjs` prints the table above for 4 viewports and fails over
  the limits; run it before/after.
- Desktop layout untouched (≥ 1024×700 pixel-identical).
