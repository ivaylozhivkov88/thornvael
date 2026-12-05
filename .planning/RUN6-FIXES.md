# Run 6 fixes — D1 / D2 / D3

Branch: `queue/run6-fixes` (from `cadd643`).
Scope: the three defects in `.planning/PLAYTEST-RUN6.md` §4. D4 (ford sweep), D5/D6
(town snapshot gating) are **not** addressed here.

Verification (all run in the `tv-fix` worktree):

| Command | Result |
|---|---|
| `npx tsc --noEmit` | 0 errors |
| `npx tsc --noEmit -p tsconfig.sw.json` | 0 errors |
| `npx vitest run <44 quest/campaign/zone/world/playtest/town test files>` | 44 files, **465 tests passed** |
| `npx --yes @biomejs/biome@2.6.8 lint --reporter=summary` | 0 errors (352 warnings / 99 infos, all pre-existing) |
| `npm run check:repo` | passed (4917 files) |

14 new tests: 4 in `tests/quest-progress-baseline.test.ts`, 4 in
`tests/act1-zone-clear.test.ts`, 5 in `tests/playtest-flow.test.ts`, 1 in
`tests/playtest-brain.test.ts`.

---

## D2 (P0) — quest kill progress counted kills earned before acceptance

**Root cause.**
`tools/playtest-brain.mjs:483` (`questKillNeeds`) and `:544` (`questPlan`'s
`ready`) compared the step requirement with the **lifetime** per-family kill
counter (`stats.killsByFamily` in `tools/playtest-drive.mjs`). After a clearing
pass, every family already exceeded the requirement, so the bot targeted
`turnin:sq49` immediately after accepting it. The game, meanwhile, only
increments `stepCounts` while the kill step is current, so the turn-in talk
advanced nothing; the bot retried and then blacklisted every quest. The game
adapter also had no way to settle a count step that was already satisfied (old
saves), so that case looped too.

**Fix.**

- Game state (`src/sidequests.ts`):
  - `QuestRuntimeState.killTotals` — lifetime kills seen per family.
  - `QuestStepProgress.stepBaselines` — the family total when a count step
    became current (`armStepBaseline`, `:217`; armed from `advanceQuestStep`
    when the step changes).
  - `huntFamilyOf` (`:202`) and `stepKillProgress` (`:226`) for kill and
    kill-driven collect steps.
  - Save v2 serialises `killTotals` + `stepBaselines`; migration tolerates
    saves without them and re-cuts a baseline from `stepCounts` so resumed
    progress is kept and later kills continue from there.
- Adapter (`src/sidequests-adapter.ts`):
  - Every `kill_count` dispatch increases `killTotals` (`:406`) before the
    quest loop, so a later accept cuts its baseline at the current total.
  - `settleSatisfiedCountStep` (`:311`) closes a kill/collect step whose count
    was already met when the NPC is talked to (old saves / family wiped while
    the quest was open), instead of repeating the task text.
- Bot (`tools/playtest-brain.mjs`, `tools/playtest-drive.mjs`):
  - Quests now carry `killsSince` (family kills after that quest's accept);
    `questKillNeeds` and `ready` use it instead of the lifetime counter.
  - The driver snapshots `stats.killsByFamily` on the first `quest_step`
    (or giver `talk`) for each quest.

No quest definition, requirement or reward was changed.

**Test evidence.** `tests/quest-progress-baseline.test.ts` (4 tests):
accept after 7 kills → progress 0; 2 kills not enough, 3rd completes and pays;
save/load between accept and kill keeps the baseline; a pre-baseline save with
`stepCounts.kill = 3` turns in on one talk. `tests/playtest-brain.test.ts`
asserts a quest with 27 lifetime kills but `killsSince = 0` is neither "needed"
nor turn-in ready, and becomes ready at 12.

**G1.** Should now pass: the bot no longer targets a turn-in before the kill
step is satisfied, and the game closes an already-satisfied step on talk.
Caveat: a quest accepted after its family is extinct still needs something to
kill; run 7 should confirm the hunt plan actually finds that family (respawns
or a later zone).

---

## D3 (P1) — campaign node never secured because a foreign pack shared the zone box

**Root cause.**
`src/world-zones.ts:173` (`zoneGarrison`) chose a zone's garrison purely by
spawn tile inside the zone rectangle. `m01-outskirts`'s box (157×142) contains
14 hostiles: the zone's own group **1002** (3 units) plus the 11-unit group-2
tutorial pack at `y≈52`. Once that pack phased in, the zone's spatial garrison
was 14 and it could never be fully dead, so `clearedZoneIds` never returned
`m01-outskirts`, `clearedNodeIds` never completed `m01`, and `m02+` stayed
locked (G2 = 0, G3 blocked). `src/main.ts:5100` (`worldFoes`) also dropped the
unit group, so zone clearance could not tell the two packs apart.

**Fix.**

- `ZoneFoe.group` added; `worldFoes()` passes `u.group`.
- `zoneGarrison` now keeps a foe only when its group matches the zone's group
  (falling back to spatial membership for foes with no group, which keeps the
  standalone world-zones tests meaningful). Hidden/dormant units and
  out-of-box units are still excluded, and `garrison.length > 0` still guards
  walking past an unexplored zone — so the zone clears only when its own
  visible garrison is dead, never by skipping it.

**Test evidence.** `tests/act1-zone-clear.test.ts`:
clears with own garrison dead while a dormant neighbour or an out-of-box unit
lives; does not clear while one own-group unit inside the box lives; ignores a
living foreign group-2 pack phased in inside the box (the exact m01 blocker);
and still refuses to clear an unrevealed zone. Existing per-zone/node/finale
tests pass unchanged.

**G2.** Should now pass: the game fires `zone_clear` when `m01-outskirts`'s
3-unit group-1002 garrison dies, and the m01 tag completes when all six m01
zones do. **G3** becomes reachable as soon as the bot actually clears all six
zones; D4 (ford sweep blind spot) can still slow that down.

---

## D1 (P0) — shop/tavern panel could stay open forever

**Root cause.**
`tools/playtest-drive.mjs` clicked Exit once in `restock` (old lines 528, 537)
and `hireMercTown` (old 675, 687) and then slept, never checking whether the
modal actually closed. A missed click left `townUi.open` true for the rest of
the run: movement, interact and every later action were swallowed by the panel
while the bot kept issuing commands.

**Fix.**

- New pure helper `closeTownPanel` in `tools/playtest-brain.mjs`: pushes Exit,
  polls `__playtest.snapshot()` for up to ~3 s (`scene !== "town"` and
  `prompt.title !== "town"` prove `townUi` closed), retries once with `Esc`,
  then emits a `softlock` telemetry event and returns false.
- `closeTownPanelOrFail` in the driver wires the real page to it; `restock`
  and `hireMercTown` both use it for every open/close. On failure the trip is
  failed (`stats.ending = "softlock"`) instead of continuing behind the modal.
- Covers the shop and tavern today; the same helper is the intended path for
  any temple/market panel added later.

**Test evidence.** `tests/playtest-flow.test.ts` (5 tests): closed-panel
detection (`scene`/`title`/null), no-op when already closed, Exit confirmed
before continuing, Escape retry after an ignored Exit, and `softlock` emitted
when both attempts fail.

**Run 7.** If a run ends with `ending: "softlock"`, that is a real finding to
report — the bot now stops instead of burning the remaining time.

---

## What run 7 should skip / re-check

- Skip re-testing "kills before accept count": both the game baseline and the
  bot's `killsSince` are covered by tests. Watch G1 instead.
- Skip re-testing "zone blocked by the tutorial pack": covered. Watch whether
  `zone_clear` fires for `m01-outskirts` and whether the `m01` tag completes
  and unlocks `m02`.
- Re-check: a quest whose family is already extinct at accept time; the
  baseline is now honest, so such a quest needs a real respawn/later-zone
  source or it will legitimately stay open.
- Expect D4 (`m01-ford` sweep) and D5/D6 (town snapshot gating) to still show
  their symptoms; do not attribute them to D1–D3.
