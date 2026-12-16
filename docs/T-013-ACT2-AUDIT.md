# T-013 piece 3 — Act II text / choice / journal audit (light-window audit, 16.12 05:57)

Scope: m12–m23 in `public/data/content/missions.json`, `mission-texts.json`, `campaign.json` (briefings/results), plus the 23 Act II side quests in `side-quests*.json`.

## Checks run (node audit scripts over content JSON)

1. **Raw ids / template filler in mission text fields** (ledger_line, defeat_line, all intro/milestone/victory-epilogue `line`s, optional-choice prompt/a/b/effect_a/effect_b): **clean** — 0 hits for `npc-`, `z2-`, `field-`, `regarding`, `undefined`, `null`, `[object` across all 12 Act II missions.
2. **Journal prose of Act II side quests**: 23 quests, 92 steps — **0** steps with raw ids or template filler (`Spoke with npc-…`, `Completed field objective…`, `Reported back…`); all first-person.
3. **THE LEDGER lines**: all 12 missions m12–m23 carry a `ledger_line` that renders before `codex_note` (verified by `tests/act2-quests-ledger.test.ts`).
4. **Speakers / scenes**: m12–m23 intro scenes 5–8 lines, victory epilogues 3–5 lines; Voss speaks in m19, Vorn in m22, Durn in m17, Gorin in m20; Act I–II continuous-map zone-clear chain green (`tests/act2-zone-clear.test.ts`).

## Findings

- **F1 (open, fix planned as piece 4 — heavy work after 06:00): 6 legacy optional choices in Act II are placeholders.** `m14-scattered-scouts`, `m16-wardstone-rupture`, `m17-mire-convoy`, `m20-deep-quarry`, `m22-fleeing-column`, `m23-fork-of-spears` still carry the old `optional_choice` objects **without `flag_a` / `flag_b`**, without `epilogue_a/b` and with default `when: 'start'`. Consequences: the choice modal offers two sides but sets no registered flag (`choiceFlag` returns `undefined`), `applyChoiceEffect` has no branch for these missions, and the branch epilogue never plays — i.e. the pick is cosmetic. Only `m18-granary-raid` has a real, flagged, effectful choice (T-032 piece 2).
- **F2 (info):** no other text or journal defects found in the audit; save/load at key points is covered by existing suites (`tests/save*.test.ts`, `tests/act1-progress.test.ts`, `e2e/savebackup.spec.ts`) — all green in the last full run (2140 passed / 1 skipped).

## Next

Piece 4 (heavy): make the 6 legacy Act II choices real — register `flag_a`/`flag_b` in `campaign-flags.ts` (+ deed lines), add `epilogue_a/b`, `when: 'mid'`, real `applyChoiceEffect` / `applyMissionStartEffects` branches, confirmation toasts in `main.ts`, tests, wiki/manifest, build + Playwright smoke.
