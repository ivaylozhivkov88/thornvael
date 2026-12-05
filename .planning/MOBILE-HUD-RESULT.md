# Phone HUD — Wild Rift pass: result (2026-12-05)

Spec: `.planning/MOBILE-HUD-WILDRIFT.md`. Worked on `main` from `a5f931d` (joystick commit).
Everything is gated behind `body.hud-compact`, set from `matchMedia('(max-width: 900px), (max-height: 500px)')`,
plus one `@media (max-height: 500px)` block for the dialogue. Desktop (≥ 1024×700) never gets the class.

## Persistent HUD coverage (before → after)

`node tools/hud-coverage.mjs` — union of the painted HUD rects, dialogue overlay removed.
Bottom HUD is measured as its painted wings + centre panel (`.hud-left`, `.hud-center`, `.hud-right`);
the flex wrapper itself is transparent, counting its full-width box would overstate the block.

| viewport | before | after | budget | verdict |
|---|---|---|---|---|
| 780×360 (phone landscape) | 64.7% | **21.3%** | 28% | ok |
| 844×390 (phone landscape) | 56.7% | **18.8%** | 28% | ok |
| 360×780 (phone portrait) | 33.9% | **12.3%** | 32% | ok |
| 1366×650 (desktop, info only) | 25.5% | 25.5% | — | unchanged |

Before/after per element at 780×360: top bar 21.2% → 9.3%, bottom HUD 28.1% → 9.5%,
tracker 15.1% → 2.4%. The gate exits 1 on any phone viewport over budget; the final run exits 0.

## What moved where

**Top bar (34px, was 78px)**
- Hidden on compact: `#hint`, `#btn-controls` (WASD), `#btn-missions`, `#btn-saves`,
  `#btn-install`, `#btn-credits`.
- Kept: `#stats` (Gold/Foes, now one ellipsised line), `[Q] Quests`, `Save & Exit`, and the new `☰`.
- `☰` (`.bar-menu-btn`) opens the existing pause/ESC sheet. Entries verified in `PauseMenu`:
  `Save Game / Load Game` and `Save and Exit` already existed. Added to the sheet (compact only):
  Missions/Waypoints, Controls: WASD / Mouse, Install App, Credits — via the new optional
  `PauseMenuCtx.extraItems`, not a new menu.

**Bottom HUD (70px, was 114px)**
- Globe art 132 → **96px** (`globe-container` 68 + mount inset 14), liquid art kept; mana mirror.
  Orb text/labels scaled down.
- Belt slots 44 → **38px**; skill slots 38px; hero portrait 40px, hero name plate hidden on compact.
- `.hud-center` becomes one row; the nine `.utility-buttons` collapse into a single `⋯`
  (`.hud-more-btn`). Tapping opens a 3×3 grid (154×154, `grid-template-columns: repeat(3, 44px)`)
  anchored above the HUD; tapping `⋯` (now `✕`) or any action closes it; tapping the battlefield
  also dismisses it. Implemented in `src/ui/mobile-hud.ts` + `body.hud-compact` CSS, no `!important` soup
  (only the deliberate `display: none !important` on the folded bar buttons and the two
  `body:not(.hud-compact)` kills for the new buttons).

**Squad bar**
- `SquadBar.setCompact()` now folds once when entering compact (one-time `enteringCompact` guard);
  toggle still opens it. CSS makes it one 36px row (toggle/member 36px, portrait 30×24, 3px HP bar)
  and hides the tactics row while folded. `extractSquadMembers` untouched. With the current
  hero+1 mercenary cap the “max 5 portraits + `+n`” overflow never triggers.

**Quest tracker**
- On compact it opens collapsed (main.ts flips the existing `missionUi.toggleObjectives()` once at
  compact init); collapsed is a one-line ellipsised pill, expanded is capped to 300px wide /
  available height with scroll. Tap/2×-tap behaviour unchanged.

**Dialogue (`@media (max-height: 500px)`)**
- Frame is full width × 100dvh (780×360 measured), portrait **43.5%** of height (≤45%),
  body scrolls (verified with 24 repeated lines: `scrollHeight > clientHeight`), `Next` sits 8px
  from the bottom edge. Portrait orientation stacks the portrait above the body.

**Nameplates**
- `OverheadNameplateLayer.update()` scales the pool to **0.76** when `viewW ≤ 900 || viewH ≤ 500`;
  desktop stays 1.0.

## Desktop invariance

Computed layout dump at 1366×650 (`.bar`, `#gothic-hud`, wings, globes, belt/skill slots,
utility row, minimap, tracker, squad) is byte-identical before/after; the only diff is that the two new
buttons exist with `display: none` (`☰`, `⋯`). No other DOM/style change reaches desktop.

## Tests / checks

- `npx tsc --noEmit` — clean.
- `npx vitest run tests/nightmare-hell.test.ts tests/atmosphere-ux.test.ts tests/party-squad.test.ts`
  — 3 files, 29 tests, all pass.
- `npx vitest run tests/ui` — no `tests/ui` folder in this repo.
- `node tools/hud-coverage.mjs` — all phone viewports pass (exit 0).
- Interaction smoke at 780×360: pause sheet lists 13 items incl. Missions / Controls / Install /
  Credits; `⋯` opens 9 visible buttons (154×154, top 153) and closes again; real briefing dialogue
  measured 780×360 with `Next` at 8px from the bottom.
- Measured: `.bar` 34px, `#gothic-hud` 70px, `globe-mount` 96px, `.belt-slot` 38px.

## Screenshots

- Before, 780×360: `C:\Users\SD\AppData\Local\Temp\opencode\hud-before-780x360.png`
- After, 780×360: `C:\Users\SD\AppData\Local\Temp\opencode\hud-after-780x360.png`
- After, 844×390: `C:\Users\SD\AppData\Local\Temp\opencode\hud-after-844x390.png`
- After, 360×780: `C:\Users\SD\AppData\Local\Temp\opencode\hud-after-360x780.png`
- After, desktop 1366×650: `C:\Users\SD\AppData\Local\Temp\opencode\hud-after-1366x650.png`
- Real briefing dialogue on phone: `C:\Users\SD\AppData\Local\Temp\opencode\hud-dialogue-real-780x360.png`
- Synthetic long dialogue (scrolling body): `C:\Users\SD\AppData\Local\Temp\opencode\hud-dialogue-780x360.png`
- `⋯` grid open: `C:\Users\SD\AppData\Local\Temp\opencode\hud-grid-780x360.png`
- `☰` sheet: `C:\Users\SD\AppData\Local\Temp\opencode\hud-menu-780x360.png`

## Files changed

- `src/ui/mobile-hud.ts` (new) — compact class, `☰`, `⋯` grid, auto-close.
- `src/main.ts` — import/init, compact tracker fold, pause-sheet extras.
- `src/pausemenu.ts` — optional `extraItems` in the existing sheet.
- `src/style.css` — `body.hud-compact` block + short-phone dialogue media block (appended).
- `src/ui/squad-bar.ts` — fold once on entering compact.
- `src/nameplate.ts` — 0.76 overhead-plate scale on compact.
- `tools/hud-coverage.mjs` (new) — Playwright coverage gate.

## Deliberately left for later

- Minimap and joystick are not counted in coverage (minimap is briefing chrome; joystick is input, as in the spec).
- The `⋯` grid is a temporary overlay; it may sit above/under the first-run tutorial tooltip depending on
  z-order (the tooltip is a separate system and not persistent HUD).
- Portrait phones still show the pre-existing “rotate your device” nudge; the compact HUD is laid out
  underneath it (coverage 12.3%).
- Hero portrait decal stays on compact (40px) because it doubles as the stats shortcut; could be folded
  into `☰` later if the portrait strip still feels heavy on very short phones.
- Balance, mercenary cap and `extractSquadMembers` untouched.

## Pass 2 (player feedback, 2026-12-05)

Applied after the first pass, from the player's notes:

- **Health next to mana**: the two 96px globes are replaced on compact by a 262x12 strip
  (HP | MP) above the belt, fed by `#compact-vitals` in `src/ui/mobile-hud.ts` from the
  existing `#liquid-health` / `#liquid-mana` heights and `.globe-text` numbers.
- **Portrait up**: `.hud-left` is pinned under the quest pill at the top-left (6, 72) on
  phones; the bottom-left corner is now empty.
- **Joystick down**: the real bottom-left corner (`bottom: 8px`), as in Wild Rift.
- **ALT removed on phones**: `#btn-alt` is hidden under `body.hud-compact`; the same
  action is already the `ALT Loot` entry in the `...` grid.
- **Tutorial toast**: small 2-line card under the top bar (max 300px wide, 10px text)
  instead of a 390x40 block in the middle of the battlefield.
- Bottom row centred; belt cluster is the only thing left in the frame.

Coverage after pass 2: 780x360 **17.6%**, 844x390 **15.7%**, 360x780 **11.4%**
(desktop 1366x650 unchanged at 25.5%). Screenshots: `hud-v4-land.png`.
