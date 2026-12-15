# T-029 — Act I batch 3 (m07–m11, side quests, uniques)

Implements the 12.12 decisions from `QUESTS.md` (row 3) and `DECISIONS.md` (lines 148–152) with content only, on top of the existing optional-choice flag/effect system from T-027/T-028.

## Story and field content (m07–m11)

- **m07 Split Vanguard — the sentinels belong to the account.** The binding runes of the stone sentinels carry the same southern mint-stamp as Mordred's altar; Marta, Garrick, THE LEDGER line and the victory epilogue name the southern hand paying for the guards. `ledger_line` added.
- **m08 Alder Bridge — refugees and Velen planted.** Fenwick names the three thousand river-parish refugees on the mud track and Velen's grey outriders who moved as if they knew the picket line. Victory epilogue sends the surviving banners to Ashbrook under Velen; `ledger_line` added.
- **m09 Ironhide Hunt — Krag serves the Silk Matron; Glass removed.** Marta identifies Morvessa's silk-knot brand on Krag; the epilogue ties the rune to Mordred's sanctum and Morvessa's silk. All mentions of "Glass in the Thicket" / vitrified glass / old kilns were removed from the mission, mission texts and radio, because no such place exists on the map (map-logic rule).
- **m10 Undervault Links — cultists are the siege sappers.** The blood cultists are Morvessa's sappers sent to break Ashbrook's cellar wall from below while Velen hammers the gate; intro, milestone, epilogue, `ledger_line`, mission texts and radio updated.
- **m11 Ashbrook Retreat — Velen parley, Morvessa dies with the signet ring, rewritten epilogue.** Intro now leads into the existing scripted parley scene (`cs-act1-ashbrook-parley`); Morvessa is in the siege camp, is cut down beside Velen, and her Border Mint signet ring is taken from her hand. Victory epilogue, `ledger_line`, mission texts, radio lines, the Act I ending text (`act-endings.json`) and the Act I flag `hasMorvessaRing` (now raised by winning m11, not m10) all follow this. Camera/fade lines about Morvessa escaping south are gone.
- **Canonical texts.** `campaign.json` briefings/results for m07–m11 are synced from `mission-texts.json`; `mission-radio-extra.json` half-cleared/reinforce/boss lines carry speakers and match the new story; `src/wiki/data/*.json` regenerated.

## Real optional choices (m08, m10, m11)

All three now carry registered campaign flags (`m08-lit-oil` / `m08-saved-oil`, `m10-forced-vault` / `m10-arrived-early`, `m11-saved-wounded` / `m11-took-gold`), deed lines, branch epilogues and `when: 'mid'`.

- **m08 Alder Bridge.** A: oil on the deck weakens the third wave (script group 4) to 70% max health and costs 75 gold in repairs. B: the saved guild wagon pays +150 gold; wave 3 stays at full strength.
- **m10 Undervault Links.** A: forcing the dwarven vault pays +120 gold, but at the start of m11 Ashbrook's garrison (visible non-hero allies) begins at 70% health. B: bypassing it makes the m11 start bolster the defenders to +15% max health at full ranks.
- **m11 Ashbrook Retreat.** A: loading the wounded militia pays +50 gold now and brings two reserve spearmen at the start of m12. B: loading the treasury chests pays +350 gold now and the column starts m12 at 85% health.
- `src/mission-choice.ts` gained `weakenGroup`, `scaleTeam0` and the new `applyChoiceEffect` / `applyMissionStartEffects` branches; `src/main.ts` shows confirmation and start-effect toasts.

## Side quests (13) and unique rewards (14 → 5)

- Removed `sq49-rusted-toll-chain`, `sq52-tallow-for-lantern-pass`, `sq55-chalk-bluff-stakes`, `sq58-weir-pike-heads` from `side-quests-3.json` and `quest-specs.json` (17 → 13 Act I quests). `sq50-peat-spade-salvage` is now a root; the four retired field givers remain in town but offer nothing.
- Unique reward items cut from 14 to 5: Watchman's Arming Sword (m01), Alder Flatbow (sq50), Leaden Parish Amulet (sq51), Copper Grounding Ring (sq54), Flintbound Cuirass (moved to sq60). The removed unique rewards were replaced with modest gold (sq56 180 → 150; sq59/62/63/64/65 60–65). `uniques-act1-chronicle.json` trimmed from 6 to 5 (dropped Customs Warden's Seal).

## Files

- `src/mission-choice.ts`, `src/campaign-flags.ts`, `src/campaign.ts`, `src/main.ts`
- `public/data/content/missions.json`, `mission-texts.json`, `mission-radio-extra.json`, `act-endings.json`, `side-quests-3.json`, `quest-specs.json`, `uniques-act1-chronicle.json`
- `public/data/campaign.json`, `public/chapter1-manifest.json`
- `src/wiki/data/index.json`, `src/wiki/data/lore.json`, `src/wiki/data/missions.json`
- `tests/mission-choice.test.ts`, `tests/campaign-flags.test.ts`, `tests/act1-quests.test.ts`, `tests/act1-economy.test.ts`, `tests/act1-book-givers.test.ts`, `tests/quest-chains.test.ts`, `tests/sidequests-adapter.test.ts`, `tests/sidequests-runtime.test.ts`, `tests/act1-quests-integration.test.ts`, `tests/act1-quest-offers.test.ts`, `tests/quest-content-gate.test.ts`, `tests/quest-talk.test.ts`, `tests/quest-validate.test.ts`, `tests/thornwick-quests.test.ts`

## Verification

- `npx tsc --noEmit` — 0 errors.
- `npx vitest run` — full suite green (see `docs/DEEPSEEK-STATUS.md` for counts).
- `SITE_BASE='/'; npm run build` — ok.
- Playwright smoke on the fresh build (`D:/downloads/t029-smoke/report.json`): m08/m10/m11 mid-choice modals, flags and gold deltas, wave-3 weakening, m11 victory screen with the rewritten epilogue containing Morvessa's signet ring; 0 page errors / 0 console errors.
