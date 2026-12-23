# Quest texts — sq62–sq65 promised rewards, Act 1 count, ready texts

Date: 2026-12-23 (Europe/Sofia). Base: `origin/main` @ `1f69d929` (Balance B green pair).
Branch: `fix/quest-texts`. One task, one commit.

## 1. sq62–sq65 promised rewards

The four closing Act 1 side quests in `public/data/content/side-quests-3.json` promised a specific item in their accept/complete lines (also voiced in `npc-dialogues.json` / Kokoro clips), but their `reward` objects only carried gold/XP/flag. The matching Act 1 uniques were already authored in `public/data/content/uniques-3.json` (tier 1, act 1) and resolved by `jsonUnique`, so the minimal honest fix is to pay the promised item in data — no lines, voice clips or balance numbers changed.

| Quest | Promised in lines | Real before | Unique (uniques-3.json) | Real after (quest reward + terminal step) |
|---|---|---|---|---|
| `sq62-kiln-row-reliquary` | "Wear the cap I cut from the thicket" | 100 XP, 65 gold, flag | `uniq-briar-stalker-hood` — Thorn-Thicket Cap (Leather Cap, archer t1) | + item on quest reward and step-5 |
| `sq63-peat-cut-hounds` | "the willow bow is yours" / "Take the bow" | 105 XP, 65 gold, flag | `uniq-willow-snare-bow` — Willow-Creek String (Ash Shortbow, archer t1) | + item on quest reward and step-3 |
| `sq64-pilgrim-past-the-ford` | "I will give you the waders" / "The greaves are triple-greased" | 110 XP, 65 gold, flag | `uniq-ford-wader-greaves` — Silt-Plodder Boots (Leather Boots, warrior t1) | + item on quest reward and step-3 |
| `sq65-tithe-vault-seals` | "Take the signet; it opened the seals" | 115 XP, 65 gold, flag (`flag_tithe_vault_opened`); step-3b 5 gold/115 XP | `uniq-granary-tithe-seal` — Tithe-Vault Signet (Ring of Valor, warrior t1) | + item on quest reward, step-3a and step-3b (both branches pay the signet) |

Gold/XP/flags are untouched. `grantSteppedQuestRewards` (`src/sidequests-rewards.ts`) already grants `reward.item` through `jsonUnique`, so no runtime code changed.

## 2. Act 1 count in data (11 main + 13 side)

- `public/data/campaign.json` Act 1 nodes: 12 = **11 main quests** (`m01-blood-at-the-ford` … `m11-ashbrook-retreat`) + 1 town hub (`town-thornwick`).
- `public/data/content/side-quests*.json` Act 1 side quests: **13** — `sq50-peat-spade-salvage`, `sq51-cellar-tally-books`, `sq53-crosscut-blades`, `sq54-sleet-cairn-oil`, `sq56-green-slag-cullets`, `sq57-turnip-ditch-relics`, `sq59-two-pence-short`, `sq60-iron-for-the-muster`, `sq61-see-them-past-the-stakes`, `sq62-kiln-row-reliquary`, `sq63-peat-cut-hounds`, `sq64-pilgrim-past-the-ford`, `sq65-tithe-vault-seals` (all 13 have `steps[]`, 3–6 each).
- Result: already exactly **11 main + 13 side**; no data/UI change needed, proven by `tests/quest-texts.test.ts`.
- Note: the older `AT9-QUESTS-AUDIT.md` wording "4 Act 3 side quests (sq62–sq65)" refers to the file name `side-quests-3.json`; their data says `"act": 1`, which is what the runtime and the test use.

## 3. Ready authored texts (item 3)

Checked `public/data/content/` and `docs/ivan-paket6..11` (paket12/13 untouched):
- Already embedded and populated: `item-flavor.json` (200+ entries with flavor/inspect), `loading-tips.json` (120 tips), `achievements*.json` (`achievements.json` 50), `boss-dialogue.json`, `uniques*.json` (incl. `uniques-3.json`), Act 2–4 quest texts in `side-quests-2/3/4.json`. No placeholders/TODO found.
- `docs/ivan-paket6..11` are audit/report packages (120 `.md` each), not direct game texts to embed.
- Nothing new to embed from this item; no BLOCKED for it.

## 4. Findings left untouched (out of scope)

- `sq77-vane-ledger-strongbox` (Act 3, `side-quests-3.json`) also rewards `uniq-granary-tithe-seal` (an Act 1 tithe-vault ring that does not match its smuggler-ledger text). Pre-existing; not changed here (balance/other quest), flagged for a follow-up decision.
- `sq62`–`sq65` have no matching entries in `quest-specs.json` (already recorded in `AT9-QUESTS-AUDIT.md`). `SteppedQuestAdapter` does not need them; pre-existing, untouched.
- Numeric prefixes `sq59`–`sq65` are reused by different quest IDs (Act 2 vs Act 1, distinct slugs). Pre-existing, untouched.

## 5. Tests and checks

New `tests/quest-texts.test.ts` (7 tests):
- pins sq62–sq65 to their matching Act 1 uniques (name/base resolve via `jsonUnique`/`itemId`);
- asserts the promised item is on the quest reward and every terminal step reward;
- asserts accept/complete lines still promise the granted item;
- simulates every completion branch headlessly through `advanceQuestStep` (sq65 both branches), checks exactly one item reward per branch, then grants it through `grantSteppedQuestRewards` on a real `Sim` hero and checks the unique lands in the pack;
- Act 1 count: 11 main (`m01`–`m11`) + 1 town node in `campaign.json`, exactly 13 Act 1 side quests with 3–6 steps;
- ready texts: loading tips ≥120 without placeholders, item flavor ≥200 entries, achievements ≥50, boss dialogue present.

Real results:
- `node node_modules/vitest/vitest.mjs run tests/quest-texts.test.ts` → 7/7 passed.
- Targeted suite (16 files: `quest-texts`, `act1-quests`, `sidequests-runtime`, `sidequests-adapter`, `quest-item-reward`, `quest-content-gate`, `quest-validate`, `q11-sidequest-sweep`, `q11-sidequest-refs`, `quest-chains`, `act1-quests-integration`, `act1-quest-offers`, `wire2-legacy-sidequests`, `quest-talk`, `quest-progress-baseline`, `thornwick-quests`) → 16 files passed, 101/101 tests passed.
- `npx tsc --noEmit` → 0; `npx tsc --noEmit -p tsconfig.sw.json` → 0.
- `node tools/check-repo.mjs` → passed.
- `npx vite build` → OK.
- `npx biome check` on new test + probe → clean.
- First push `c7f740f5` CI/Deploy failed on two pre-existing guards that pin the Act 1 side-quest reward set: `tests/mission-choice.test.ts` (expected 4 unique reward ids, now 8 — updated to include the four sq62–sq65 uniques) and `tests/wiki-data.test.ts` (`src/wiki/data/lore.json` stale — regenerated with `node tools/build-wiki-data.mjs`, 20 files/2401 entries/0 placeholders). Both pass after the fix (34/34 with `quest-texts`).

Live probe (`tools/quest-texts-live-probe.mjs`, real production build via `vite preview`, full Chromium 1280×720):
- served `/thornvael/data/content/side-quests-3.json`: sq62–sq65 quest reward and all terminal step rewards equal the expected uniques (`ok: true` for all 4);
- game boots, `#btn-quest` opens `#quest-modal`, **0 console/page errors**;
- screenshot `docs/screenshots/quest-texts-quest-log.png` + provenance in `assets.json` (`license:"own"`), `public/chapter1-manifest.json` regenerated.

## 6. Files changed

- `public/data/content/side-quests-3.json` — item reward added to sq62–sq65 (quest reward + terminal steps).
- `tests/quest-texts.test.ts` — new guard suite.
- `tools/quest-texts-live-probe.mjs` — live build probe.
- `docs/screenshots/quest-texts-quest-log.png`, `assets.json`, `public/chapter1-manifest.json`.
- `docs/QUEST-TEXTS.md`, `docs/DEEPSEEK-STATUS.md`.
- No changes to `docs/ivan-paket12/13`, `public/art/paket12/13`, forbidden files or art/paperdoll/UI/map/render/sim code. `docs/AGENT-QUEUE.md` has no row for quest texts → not edited.
