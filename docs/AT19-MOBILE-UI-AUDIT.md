# AT19 — Mobile UI Audit

Read-only audit of mobile UI readiness (landscape/portrait handling, touch targets, viewport containment, and pointer input) in `d:\ROM 2 clone\_wt-vel2`.

## 1. Pattern Counts in `src/`

| Pattern | Total Hits | Files | Top Files |
|---------|-----------:|------:|-----------|
| `100dvh` | 75 | 11 | `src/style.css` (37), `src/townstyle.css` (16), `src/styles/q149b-no-scroll.css` (6), `src/ui/squad-bar.css` (4), `src/wiki/wiki.css` (3), `src/styles/q149-skills.css` (2), `src/ui-extra/mobile-controls-help.ts` (2), `src/ui-extra/settings-panel.ts` (2), `src/gothic-hud.css` (1), `src/story-complete.ts` (1), `src/styles/skirmish-menu.css` (1) |
| `safe-area-inset` | 125 | 7 | `src/style.css` (94), `src/townstyle.css` (13), `src/ui/squad-bar.css` (10), `src/gothic-hud.css` (3), `src/wiki/wiki.css` (3), `src/missionui.ts` (1), `src/styles/victory-modal.css` (1) |
| `touch-action` | 35 | 7 | `src/townstyle.css` (11), `src/style.css` (10), `src/ui/squad-bar.css` (7), `src/styles/q149b-no-scroll.css` (3), `src/wiki/wiki.css` (2), `src/gothic-hud.css` (1), `src/styles/q149-skills.css` (1) |
| `44px` | 213 | 12 | `src/style.css` (100), `src/townstyle.css` (48), `src/gothic-hud.css` (16), `src/ui/squad-bar.css` (15), `src/wiki/wiki.css` (15), `src/styles/q149-skills.css` (5), `src/codexui.ts` (4), `src/styles/q149b-no-scroll.css` (4), `src/sprites/preview.ts` (2), `src/updatebanner.ts` (2), `src/heroui.ts` (1), `src/styles/look-addendum.css` (1) |
| `pointer` | 452 | 54 | `src/style.css` (109), `src/main.ts` (36), `src/input-controller.ts` (34), `src/townstyle.css` (32), `src/paperdoll.ts` (27), `src/virtualstick.ts` (22), `src/townui.ts` (22), `src/gothic-hud.css` (22), `src/heroui.ts` (20), `src/fx/camera-polish.ts` (12), `src/ui/squad-bar.css` (11) |
| `orientation` | 19 | 9 | `src/style.css` (7), `src/styles/q149b-no-scroll.css` (3), `src/townstyle.css` (3), `src/styles/q149-skills.css` (1), `src/ui/scroll-affordance.ts` (1), plus 4 non-CSS hits (`ground-blast-vfx.ts`, `formation.ts`, `wiki/data/index.json`, `wiki/data/tips.json`) |
| `rotate` | 28 | 13 | `src/style.css` (10), `src/townstyle.css` (4), `src/doll.ts` (2), `src/flow.ts` (2), `src/sprites/contract.ts` (2), plus 8 single-hit files |

## 2. Mobile / Touch Test Results

Matching test files in `tests/`:
- `tests/touch.test.ts` — **7 passed** (19ms)
- `tests/q152-mobile-hud.test.ts` — **7 passed** (41ms)
- `tests/mobile-touch-paperdoll.test.ts` — **6 passed** (16ms)

Command: `npx vitest run tests/mobile-touch-paperdoll.test.ts tests/q152-mobile-hud.test.ts tests/touch.test.ts`
Result: **3 passed (3), 20 passed (20)** in 1.42s.

## 3. Gaps & Observations

1. **Missing `safe-area-inset` in newer style modules:** `src/styles/q149b-no-scroll.css`, `src/styles/q149-skills.css`, and `src/styles/skirmish-menu.css` use `100dvh` (and `touch-action` in `q149b-no-scroll.css` / `q149-skills.css`) but have **0** `safe-area-inset` hits — verify notched/landscape iPhone padding on those overlays.
2. **Missing `touch-action` on `src/styles/skirmish-menu.css` and `src/styles/victory-modal.css`:** Not flagged in `touch-action` hits; confirm unintended pinch/scroll gestures are blocked at container level.
3. **Orientation/rotate coverage is concentrated in core stylesheets:** `src/style.css` and `src/townstyle.css` carry most `orientation` and `rotate` rules, while `src/gothic-hud.css`, `src/ui/squad-bar.css`, and `src/wiki/wiki.css` have none.
4. **No dedicated Playwright/viewport-containment unit test in `tests/` matching `*viewport*` or `*orientation*`:** Only unit tests for touch, mobile HUD, and mobile touch paperdoll were found. Consider adding automated portrait/landscape overflow checks if needed.
