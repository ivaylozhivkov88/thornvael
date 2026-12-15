# T-028 — Act I batch 2 (m03–m06)

Implements the 12.12 decisions from `QUESTS.md` (row 2) and `DECISIONS.md` (lines 146–150) with content only — no new systems beyond the existing optional-choice flags and effects.

## Changes

- **m03 Nightfall at Ravenwatch** — added the night scene beats (Garrick, Bren, hero, THE LEDGER) to `intro_scene`; `ledger_line` added so the debrief opens with THE LEDGER's quiet account.
- **m04 The Sunken Sanctum** — traitor thread: the captured Ravenwatch traitor sings (Garrick), the ledger margin is countersigned by him (Marta), he is kept chained for the road south (Garrick). Mordred's introduction (Marta: defrocked mage paid in blood-rent from the south) and death (ash; ledger names Morvessa, the Silk Matron) frame the debt. Optional choice now carries flags `m04-kept-grimoire` / `m04-drowned-grimoire`; drowning the grimoire pays +200 gold in purified silver.
- **m05 Lantern Passage** — Corin speaks in the intro and epilogues; the Ravine Warden is explicitly a man (boiled leather, captain's braid), not a cave beast; map death message no longer says he "shatters". Optional choice at mid-fight (beacon) carries flags `m05-lit-beacon` / `m05-kept-beacon-dark` and changes the start of m06 (see below).
- **m06 Greywood Supply** — Tarn speaks in the intro (and has his own speaker card/badge), Hobb explains Tarn's coal fraud in one line; optional choice (iron vs fire) carries flags `m06-saved-iron` / `m06-burned-iron`; saving the iron pays +120 gold at Hobb's forge.
- **Cross-mission consequence** — starting m06 reads the m05 beacon flag: lit beam → 2 highland archers (reserve team-0 archers) join; dark beacon → +120 gold (intercepted Tarn pay chest) and a toast.
- **Mid-event speakers** — m03–m06 `half_cleared` radio lines carry explicit speakers (Marta, Corin, Tarn). m04 boss spawn/low lines now name Mordred instead of the stale beast line; m05 victory flavour fits either beacon choice.
- **Town dialogue** — flag-gated choices in Garrick's entry (`m05-lit-beacon`, `m05-kept-beacon-dark`) and Hobb's entry (`m06-saved-iron`, `m06-burned-iron`), with four new reply nodes (total 334 nodes).
- **Flags and deeds** — new flags registered in `src/campaign-flags.ts` (`FLAG_REGISTRY` + `DEED_LINES`).
- **Canonical texts** — `campaign.json` briefing/result win/lose for m03–m06 synced with `mission-texts.json`; `src/wiki/data/*.json` regenerated.
- **Speaker metadata** — Courier Corin (`Field Courier Corin`) now has his own speaker info/badge instead of falling into Master Corin; Tarn has a quartermaster badge.

## Files

- `src/mission-choice.ts`, `src/main.ts`, `src/missionui.ts`, `src/campaign-flags.ts`
- `public/data/content/missions.json`, `mission-texts.json`, `mission-radio-extra.json`, `npc-dialogues.json`
- `public/data/campaign.json`
- `src/missions/m05-lantern-passage.map.json`
- `src/wiki/data/missions.json`
- `tests/mission-choice.test.ts`, `tests/town-dialogue-nodes.test.ts`

## Verification

- `npx tsc --noEmit` — 0 errors.
- `npx vitest run` — 262 files, 2120 passed, 1 skipped.
- `SITE_BASE='/'; npm run build` — ok.
- Playwright smoke (`D:/downloads/t028-smoke/report.json`): m03 night-scene dispatches include THE LEDGER card; m04/m05/m06 choice modals visible, side selection sets the flag and leaves the other unset, modal hides, game resumes; m06 side A gold delta +120; speaker probe returns Courier Corin / Quartermaster Tarn / Ford-Scout Bren / THE LEDGER correctly; 0 page errors / 0 console errors.
