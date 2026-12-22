# AT14 — Accessibility Audit (contrast, reduced motion, focus, tap targets)

Date: 2026-12-22 19:35 Sofia  
Workspace: `d:\ROM 2 clone\_wt-vel2`  
Agent: Antigravity (`read-only` on game code; no `src/`, `public/`, hero model, UI styles, paperdoll, or map data touched).

## 1. Automated Test Results

Pattern searched under `tests/`: `*a11y*`, `*access*`, `*motion*`, `*flash*`, `*focus*`, `*contrast*`, `*tap*`.

Matched files (3):
- `tests/hero-motion-proof.test.ts`
- `tests/spr2-secondary-motion.test.ts`
- `tests/spr3-hit-flash.test.ts`

Note: No dedicated `*a11y*`, `*access*`, `*contrast*`, or `*tap*` unit tests exist in `tests/`.

Command run:
```bash
npx vitest run tests/hero-motion-proof.test.ts tests/spr2-secondary-motion.test.ts tests/spr3-hit-flash.test.ts
```

Exact results:
- **Test Files:** 3 passed (3)
- **Tests:** 56 passed | 1 skipped (57)
- **Duration:** 19.67s
- Per file:
  - `tests/spr2-secondary-motion.test.ts`: 6 passed (16ms)
  - `tests/spr3-hit-flash.test.ts`: 3 passed (42ms)
  - `tests/hero-motion-proof.test.ts`: 47 passed, 1 skipped (48 total, 19066ms)
- **Failures:** 0

## 2. Static Source Audit (`src/`, read-only)

Keyword match summary:
| Pattern | Matches | Files |
|---|---:|---:|
| `prefers-reduced-motion` | 12 | 7 |
| `reducedFlash` | 18 | 4 |
| `aria-label` | 87 | 29 |
| `focus-visible` | 11 | 4 |

### Key Findings
- **Reduced Motion (`prefers-reduced-motion`):** Respected both in CSS (`src/style.css`, `src/townstyle.css`) and in runtime checks (`src/atmosphere.ts`, `src/device-tier.ts`, `src/doll.ts`).
- **Reduced Flash (`reducedFlash`):** Implemented in the VFX modules (`src/fx/ground-blast-vfx.ts`, `src/fx/thornvael-vfx.ts`, and related runtime wiring) with `setReducedFlash(on)` gating flash scale/emission.
- **ARIA Labels (`aria-label`):** Broad coverage across 29 files (87 occurrences) including HUD (`src/hud-controller.ts`, `src/ui/mobile-hud.ts`, `src/ui/squad-bar.ts`), menus (`src/pausemenu.ts`, `src/saveui.ts`, `src/townui.ts`, `src/skillsscreen.ts`, `src/spellbookui.ts`, `src/heroui.ts`, `src/herocreation.ts`), settings/controls (`src/ui-extra/settings-panel.ts`, `src/ui-extra/mobile-controls-help.ts`, `src/shell/settings-binder.ts`, `src/gamepad.ts`), and the wiki (`src/wiki/*.tsx`).
- **Keyboard Focus (`focus-visible`):** Styled across 4 CSS files (`src/style.css`, `src/gothic-hud.css`, `src/townstyle.css`, `src/wiki/wiki.css`) covering global `button, a, input, select`, belt slots, hero portrait decals, commander/confirm buttons, and town sheets.

## 3. Gaps & Notes
- Dedicated automated tests for **color contrast**, **tap target sizes**, and **keyboard focus order/trap** are not currently present under `tests/`.
- The 3 matching test files cover motion/flash mechanics (`spr2`, `spr3`, `hero-motion-proof`) rather than WCAG accessibility assertions.

## 4. Handoff Card
- **built:** Read-only accessibility audit report (`docs/AT14-ACCESSIBILITY-AUDIT.md`) + test verification.
- **missing:** Automated WCAG contrast, tap-target, and focus-order tests (outside AT14 read-only scope).
- **broken:** None observed in executed tests (0 failures).
- **not assessed:** Visual contrast ratios in live browser, physical device tap targets.
- Not yet played by a person.
