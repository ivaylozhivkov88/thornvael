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

## Piece 4 — F1 fixed: the six legacy Act II choices are now real (16.12 06:03)

- `public/data/content/missions.json`: `m14`, `m16`, `m17`, `m20`, `m22`, `m23` optional choices rewritten with registered `flag_a/flag_b`, `when: 'mid'`, concrete `effect_a/effect_b`, and `epilogue_a/b` scenes (3 speakers each across the two branches).
- `src/campaign-flags.ts`: 12 new Act II flags + 12 deed lines.
- `src/mission-choice.ts`:
  - `applyChoiceEffect` — gold: m14 A +120, m16 B +120, m17 B +100, m20 B +150, m22 B +120, m23 A +180; full company heal (`scaleTeam0(sim, 1.0, true)`, reported as `healed`): m16 A, m17 A.
  - `applyMissionStartEffects` — m14 storm withdrawal → 2 reserve archers at m15; m20 drafted miners → 2 reserve spearmen at m21; m22 spared officer → Fork of Spears garrison (group 1013) weakened to 90% at m23; m23 defused powder → visible company starts m24 at +10% max health and full ranks.
- `src/main.ts`: confirmation toasts for the six choices and start-of-mission toasts for m15/m21 recruits, m23 weakened garrison, m24 powder boost.
- Tests: `tests/act2-real-choices.test.ts` (4 tests: flags/deeds/epilogues/mid, gold + heal effects, all four cross-mission start effects with hidden reserve pools and group 1013, no choice without flags across m01–m23 except the Act IV branch).
- Verification: `npm run typecheck` 0; `npx vitest run` 262 files, **2144 passed / 1 skipped**, 0 failed; `biome lint` 0 errors; `wiki:data` + `manifest` regenerated; fresh build + Playwright smoke (`D:/downloads/t013-smoke/p4-report.json`): m16 modal visible → side A sets `m16-acolyte-pact`, gold +0, 0 errors; m23 modal visible → side A sets `m23-detonated-foundry`, gold +180, 0 errors.

## Next

T-013 is complete for its scope (zone-clear chain, live smoke m18/m22/m23, text/journal audit, six legacy choices made real). Next in the queue: T-034 (batch 5, Act III) on pieces.
