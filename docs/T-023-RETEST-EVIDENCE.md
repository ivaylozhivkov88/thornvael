# Act I retest — measured evidence on a fresh build

**Date:** 2026-12-14, 10:30–10:55 Europe/Sofia
**Commit:** `f379417` (`T-047` title + `preview:local`); the earlier measurements of
T-045/T-046/T-049 were taken on `3d4e753` and re-checked on `f379417`.
**Build:** `npm run build` with `SITE_BASE=/` → `dist/assets/game-DFXdkD00.js`,
`dist/assets/game-C2QnHY48.css`, served over `http://localhost:4174/`.
**Entry URL:** `/?mission=act1-world&campaign=m01-blood-at-the-ford&hero=warrior,m,medium&playtest=1`

## Why the previous retest numbers were wrong

The previous run measured a **stale `dist/` from 2026-12-10 14:09** served by
`vite preview`. Nothing from the 14.12 commits was in that bundle:

- `dist/assets/game-*.css` contained `.bar>button{...min-height:36px}`.
- `dist/assets/game-*.js` had no `#mission-dispatch` host and no objective branch.

A second class of wrong numbers (21px buttons, `scrollWidth 776` on a 390px
viewport, dozens of console 404s) comes from **serving a `SITE_BASE=/` build
through `vite preview`, whose base is `/thornvael/`**: the HTML asks for
`/assets/...`, preview only serves `/thornvael/assets/...`, the CSS never loads and
the page renders as unstyled HTML (default buttons ≈21px, wide document).
`npm run preview:local` (new, `tools/preview-local.mjs`) builds with `SITE_BASE=/`
and previews with `--base /`, so this cannot happen again.

## Measured on the fresh build

| Check | Result |
|---|---|
| Modal dialogue windows before first movement | **2** |
| First movement | hero `y` 21.5 → 17.25 after `act({up:true})` |
| Dispatch cards (T-045) | `#mission-dispatch` present, card text rendered in play |
| First quest objective (HUD tracker) | `Clear Thornwick Outskirts: Slay Briar Matron and take the Ford Ledger` |
| Quest journal (`#quest-journal`, T-046) | opens, Act I dossier, 0 console errors |
| Top-bar buttons (1280×720) | `btn-controls` 44, `btn-quests` 44, `btn-save-exit` 44, `btn-missions` 44, `btn-saves` 44, `btn-credits` 44 (px height) |
| Portrait 390×844 document width | `scrollWidth 390` = viewport, no horizontal scroll |
| Portrait visible bar buttons | `btn-quests` 44, `btn-save-exit` 44; the other four are hidden by the compact mobile bar by design |
| Portrait overflows | `#quest-compass` right edge 400 (10px clipped, not scrollable); `#hud-hero-img` left −3 |
| Inventory title (T-047) | `Inventory & Equipment`, `scrollWidth 206 = clientWidth 206`, not truncated, wraps to two lines |
| Console errors / page errors | **0** |
| HTTP 4xx/5xx in the correct serving | **0** (no missing resources) |

## What is still not fixed

- Inventory paperdoll shows the hero in underwear with one weapon: no starting
  equipment is placed in `EQUIPMENT`, and the armor art is not in the repo.
  Doll/paperdoll files are owner-approved only; not touched here.
- `#quest-compass` overhangs the right edge by 10px on 390px-wide screens
  (clipped, no scroll). The rule lives in `src/style.css`, which is off-limits
  without approval.
