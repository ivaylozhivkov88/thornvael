# A-03 / A-14 — result

Worktree: `C:\Users\SD\AppData\Local\Temp\opencode\tv-a03`
Branch: `queue/a03-a14` (from `3d1ac9f`, not pushed)
Commit: `9e29168a4d54e83aa08390cedc6cee5c16e45505`

## A-03 — `unlocks_after` quest chains

13 playable side quests (all in `public/data/content/side-quests-3.json`) are now
chained. Two roots remain open from the start: `sq49-rusted-toll-chain` (field)
and `sq59-two-pence-short` (city).

| Quest | `unlocks_after` | Gate kind |
|---|---|---|
| `sq49-rusted-toll-chain` | — (root) | — |
| `sq50-peat-spade-salvage` | `sq49-rusted-toll-chain` | quest id |
| `sq58-weir-pike-heads` | `sq50-peat-spade-salvage` | quest id |
| `sq59-two-pence-short` | — (root) | — |
| `sq60-iron-for-the-muster` | `sq59-two-pence-short` | quest id |
| `sq61-see-them-past-the-stakes` | `sq60-iron-for-the-muster` | quest id |
| `sq51-cellar-tally-books` | `m02-whispers-in-the-fen` | campaign node |
| `sq56-green-slag-cullets` | `m03-nightfall-at-ravenwatch` | campaign node |
| `sq52-tallow-for-lantern-pass` | `m04-the-sunken-sanctum` | campaign node |
| `sq53-crosscut-blades` | `m05-lantern-passage` | campaign node |
| `sq54-sleet-cairn-oil` | `m06-greywood-supply` | campaign node |
| `sq55-chalk-bluff-stakes` | `m07-split-vanguard` | campaign node |
| `sq57-turnip-ditch-relics` | `m08-alder-bridge` | campaign node |

### Id-space rationale

`CampaignProgress.completed` holds **campaign node ids** (`src/campaign.ts`,
`public/data/campaign.json`), never quest ids. So:

- Within the m01 field region and the Thornwick city pack the chain uses quest
  ids, because those quests are already available in the same act and should
  open on *quest completion*, not on a mission replay.
- The remaining field quests live in their own mission zones; they are gated by
  the mission node the hero has actually completed, which is the id that exists
  in `completed` for them. That is also the id space the pre-existing JSON
  `unlocks_after` values already used.
- Ids were checked against both spaces, so no link can be an orphan
  (`tests/quest-chains.test.ts` asserts every `unlocks_after` is a known quest id
  or a known campaign node id, and that every chain reaches a root without a
  cycle).

### Live unlocking

`SteppedQuestAdapter.unlocked()` (`src/sidequests-adapter.ts`) now reads:

- `unlocks_after` = another quest in this pack → open when that quest is
  `completed`, **or** when the caller's gate opens it;
- otherwise → the caller's `isUnlocked` decides.

`src/main.ts` passes the live gate
`(d) => !d.unlocks_after || (crec?.progress.completed ?? []).includes(d.unlocks_after)`.
Completion is re-read on every `npcMark()`/`offer()` call, so a child opens
immediately on finishing its parent — no reload and no adapter rebuild (tested).

Keeping the caller gate authoritative is deliberate: existing sandbox/talk tests
build adapters with the default `isUnlocked: () => true` and must keep seeing
every quest. No existing test was weakened or changed, and no "13 offered"
expectation needed adapting.

Locked quests already get no map marker: `refreshMarks()` draws
`steppedQuests.npcMark(...)`, which now returns `null` for a locked quest, so
neither the town hub nor the world shows a `!` for a chained quest.

## A-14 — the city quest flags reach m03

The three Thornwick city quests write seven branch flags through the quest step
reward `flag` field (`flag_toll_restored`, `flag_refugees_paid`, `flag_toll_kept`,
`flag_hobb_paid`, `flag_bailiff_robbed`, `flag_hobb_favour`, `flag_ferry_rights`).
Before this change nothing in `src/` read them.

`src/city-quest-barks.ts` (new) maps each flag to one text line and exposes
`cityQuestBarks(flags, zoneId)`. It is a pure function, so it is unit-tested with
and without each flag.

Wiring reuses the existing mechanism, no new system: on the Act I continuous
world, the hero entering a zone already produces a banner through
`zoneAnnouncer` + `showZoneBanner` (`src/zonebanner.ts`, text key `zone.<id>`).
`src/main.ts` now, when the arrival is `m03`, merges
`crec.progress.flags` with the stepped-quest `state.flags`, asks
`cityQuestBarks(...)`, and appends the matching lines to that banner's lore. Each
line plays once per run (`shownCityQuestBarks`). Text only — no new UI, no art,
no audio, no `src/render.ts` change.

## Tests

New:

- `tests/quest-chains.test.ts` — 7 cases: no orphan `unlocks_after`; only roots
  offered before completion; city chain opens live on completion; m01 field chain
  opens in order; a mission-gated quest opens only after its campaign node;
  save/load preserves lock state; no cycles and every quest is chained or
  mission-gated.
- `tests/city-quest-barks.test.ts` — 5 cases: bark fires with the flag, silent
  without it, only answers for `m03`, one line per flag in fixed order, lines
  unique and text-only.

Results (worktree):

- `tsc --noEmit` → exit 0
- `tsc --noEmit -p tsconfig.sw.json` → exit 0
- `quest-chains` + `city-quest-barks` → 13 passed
- `act1-quests-integration`, `act1-quests`, `sidequests-adapter`,
  `sidequests-runtime`, `quest-talk`, `quest-validate`, `questlog` → 46 passed
- campaign suites (act1–4, balance, deeds, flags, holdings, campaign,
  macro-campaign-wiring) → 97 passed
- town/quest-content batch (thornwick, town*, highcrest, oakhaven, redmarsh,
  quest-content-gate, quest-item-reward, townicons) → 87 passed
- `biome lint --reporter=summary` → 0 errors (352 warnings / 99 infos, all
  pre-existing)
- `npm run check:repo` → `Repo check passed (4920 files)`

Environment note: the shared `node_modules` the worktree uses was missing a few
transitive packages (`@jridgewell/sourcemap-codec`, `@jridgewell/trace-mapping`,
`@pixi/colord`, `@rolldown/binding-*`, `@playwright/test`), which broke vitest and
`tsc` before any code ran. They were installed into the shared `node_modules`
only; no project manifest or lockfile was touched. `townicons.test.ts` and the
full `tsc` include now pass for that reason.

## Exclusions

- `src/render.ts` untouched.
- `npm run build` not run (as instructed).
- No push; the branch is left for the parent to merge.
- Since JSON has no comments, the chain rationale lives in this file and in the
  test docblocks rather than inline.
