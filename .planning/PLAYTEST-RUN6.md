# Playtest run 6 — full-kit Act I pass

Result: **all Act I progress gates fail**; the run stalls in Thornwick at minute 20 and never
leaves town again. Telemetry works for skills/spells and shop buys, but the mercenary and
sell halves of the kit never fire.

## 1. Setup

| Item | Value |
| --- | --- |
| Repo | `D:\ROM 2 clone\game` |
| Build source | committed `HEAD` (live tree was being edited, so not used) |
| Commit | `a5f931d` — `a5f931d682c34eaf6ae813120953bb065aa3deba` ("a thumb-sized joystick that floats to the press") |
| Worktree | `C:\Users\SD\AppData\Local\Temp\opencode\tv-run6` (detached HEAD) |
| `node_modules` | directory junction to `D:\ROM 2 clone\game\node_modules` (accepted by Vite/rolldown) |
| Build | `npm run build` in the worktree (OK) |
| Server | `npx vite preview --port 4178 --strictPort --host 127.0.0.1` (default `localhost` bound only `::1`, hence `--host`) |
| URL | `http://127.0.0.1:4178/thornvael/?mission=act1-world&campaign=m01-blood-at-the-ford` |
| Run command | `node tools/playtest-drive.mjs --url http://127.0.0.1:4178/thornvael --minutes 45 --out C:\Users\SD\AppData\Local\Temp\opencode\run6 --debug` |
| Wall clock | 45 min, ended `ending: "time"` (not an early abort) |
| Campaign URL the shell produced | `?mission=act1-world&campaign=m01-blood-at-the-ford&hero=warrior%2Cm%2Cmedium&char=cmxae83gpa584` |

Artifacts: `C:\Users\SD\AppData\Local\Temp\opencode\run6\`
(`events.json`, `run.json`, `live.json`, `driver.log`, `analysis.json`, `shoots\01..52`).
`live.json` is stale after minute 19.1 — see D7.

## 2. Gate results

Transit definition used for G5: wall time from the last kill in one zone to the first kill in the
next zone (zone-to-zone walking + approach), summed over the three zone changes. In-zone sweep
search is reported separately below.

| Gate | Target | Measured | Pass/Fail |
| --- | --- | --- | --- |
| **G1** side quests completed | ≥ 1 | **0 completed** (1 accepted: `sq49-rusted-toll-chain`; 6 `quest_step` events, no `quest_complete`) | **FAIL** |
| **G2** zones cleared | ≥ 5 | **0 campaign tags**, 3 local zone victories (`m01-outskirts`, `m01-willows`, `m01-ford`); 5 zones visited of 16 | **FAIL** |
| **G3** reach m11 / Morvessa | reach m11 | **never reached**; deepest zone `m01-granary`, run ended in `town` | **FAIL** |
| **G5** transit share | < 15 % | **271 s / 2718 s = 10.0 %** (24 s + 32 s + 136 s across the three zone legs; pure boundary walks 115 s = 4.2 %) | **PASS** |

Non-combat time is much higher than transit: 956 s (35.2 %) of the kill-to-kill timeline is gaps
> 15 s, but 549 s of that is standing still in `m01-ford` sweeps and 24.5 min after minute 20 is
the town soft-lock (D1), not walking.

Supporting run facts:

- Kills: **57** (27 briar-hound, 20 bog-leech, 4 mire-wisp, 6 ruin-mite). Last kill at **18:13**.
- Deaths: **0**. Level: **3** (reached at 03:26, never levelled again). XP: 900 total.
- Gold: 300 → peak **821** (18:13) → **621** at end (two 100 g restocks, ended with 12 draughts).
- Driver-reported `stalls`: **41** (game `stuck` events: 33 town, 7 `m01-ford`, 1 `m01-granary`).
- FPS: 36 `fps_stall` events, max **567 ms**, none > 1 s. Console/JS errors: **0**.
- Zones never cleared/visited: `m01-bluff`, `m01-warcamp`, `m02`–`m11` never entered;
  `m01-granary` entered but abandoned at 50/120 HP after 9 kills.
- Soft-lock: yes — shop panel open from **20:00 to 45:18** (24.5 min, 54 % of the run).

## 3. Telemetry counts

| Event | Count | Notes |
| --- | --- | --- |
| `skill_used` | **48** | works; warrior skills, spread over 57 kills |
| `spell_cast` | **3** | works (few known spells for this hero) |
| `merc_hired` | **0** | never fired — see D5 |
| `shop_sell` | **0** | never fired — see D6 |
| `shop_buy` | **2** | +4 Healing Draughts each, −100 g each (`run.shopBuys` counts 8 draughts) |
| `mana_drink` | **7** | belt slot 2 path works |

Driver `run.json` counters agree: `skillUses 48`, `spellsCast 3`, `mercsHired 0`, `shopSells 0`,
`shopBuys 8`, `manaDrinks 7`, `bossAttempts 0`.

## 4. Defects

### D1 · P0 · Shop panel soft-locks the hero (54 % of the run)

- **Symptom**: at 20:00 the shop panel opens and is never closed. The hero then cannot move at
  all until the 45-min timer ends. 33 `stuck` events in `town`, all `gate:town→m01-outskirts`,
  and 34 near-identical "stuck" screenshots (19–52) showing the open shop UI.
- **Where**: Thornwick town, run time **20:00–45:18**; last `shop_open` at t=1200 s has no
  matching `town_leave` (`town_enter` 4 vs `town_leave` 3).
- **Repro**: get the bot into town with ≥5 draughts, let it take a shop trip near the shop;
  the panel stays visible. `__playtest.act({up:true})` does nothing because
  `isAnyModalOpen()` includes `townUi.open`, so WASD/gamepad movement is gated off.
- **Likely file**: `tools/playtest-drive.mjs` `restock()` (the `Exit` click is fire-and-forget,
  never verified; one path returns without closing) plus `src/main.ts` `isAnyModalOpen()` /
  movement gating. Artifact: `shoots\20-stuck.png` … `52-final.png`.

### D2 · P0 · Quest cannot complete: kills were earned before acceptance

- **Symptom**: `sq49-rusted-toll-chain` accepted at **18:51**, after 27 briar-hounds were already
  dead (last kill 18:13). The bot immediately targets `turnin:sq49`; talking to Watchman Joren
  fires 6 `quest_step` events but never `quest_complete`, then it marks every quest
  "unreachable" and gives up.
- **Where**: Thornwick, **18:28–20:00**; `quest_step` t=1131, 1136, 1141, 1175, 1181, 1186.
- **Repro**: accept a `kill_count` side quest after the family counter is already ≥ the required
  count → `questKillNeeds` reports "ready" (it counts all kills), the turn-in talk does nothing,
  and the bot loops. Also, quests are only accepted in the town tour *after* the first clearing
  pass, so the required kills are almost always wasted.
- **Likely file**: `tools/playtest-brain.mjs` (`questKillNeeds` / `ready`, no accept-time
  baseline) and `tools/playtest-drive.mjs` (accept order: town tour runs after zone clearing).

### D3 · P1 · Campaign node never secures: local victory ≠ node clear

- **Symptom**: the game fires `zone_clear_local` at 12/14, 20/25 and 12/15 of a garrison, but
  **never** fires `zone_clear` for the node. `run.zonesCleared` is `[]`; m01's six zones only
  had three local victories, so the m01 tag never counts and `m02`+ stay locked.
- **Where**: `m01-outskirts` 01:44, `m01-willows` 04:39, `m01-ford` 15:40.
- **Repro**: clear 80 % of a zone garrison → "taken" toast/local event fires, but 1–5 foes
  remain; the node-level clear never happens and the campaign does not advance.
- **Likely file**: `src/main.ts` / `src/sim` zone-victory condition vs the driver's
  `zone_clear` expectation (`tools/playtest-drive.mjs` `markZoneCleared`). This is the direct
  cause of G2 = 0 and blocks G3.

### D4 · P1 · `m01-ford` sweep blind spot (9+ minutes of no progress)

- **Symptom**: after 5 kills in `m01-ford` the bot stands still at `(502.5,222.5)` and later
  `(499.5,123.5)` for minutes; `zone-foes … living=71 shownNear=0`, 7 `stuck` events between
  07:18 and 14:18, kills only resume when it wanders to the far pack at `(556,201)`.
- **Where**: `m01-ford`, **06:00–15:40** (kill gaps 265 s and 284 s).
- **Repro**: a zone whose remaining pack sits in a corner outside the generated sweep points;
  the sweep grid walks its 140 points but never within aggro range of the pack.
- **Likely file**: `tools/playtest-brain.mjs` `zoneSweep` / pack anchoring in
  `tools/playtest-drive.mjs` (packs derived from map `group` ids, which are stale/wrong for
  this zone).

### D5 · P1 · Mercenary hiring broken on both paths (`merc_hired` = 0)

- **Symptom**: in the town square the driver falls back to the UI and logs
  "mercenary hire failed (button missing)"; the tavern `.merc-panel` never opens. The bridge
  path is skipped because `snapshot.mercs` is undefined outside a building.
- **Where**: Thornwick, **19:00** and **19:40**.
- **Repro**: stand in the town square, `__playtest.snapshot()` has no `mercs`; `__playtest.hireMerc(0)`
  returns `{ok:false,reason:"no-town"}` because `playtestTownIndex()` is `sim.town.inside` (only
  set inside a building). `playtestTownOffers` (main.ts ~4204/4212) has the same gate.
- **Likely file**: `src/main.ts` `playtestTownIndex` / `playtestTownOffers`; UI fallback
  `src/main.ts` town interact or `src/sim/town.ts` tavern door (panel never shows).

### D6 · P1 · Shop selling can never fire (`shop_sell` = 0)

- **Symptom**: `shop_sell` never fires. `snapshot.inventory`/`shop` only exist while
  `sim.town.inside === Shop`, but `chooseSale` is evaluated in the town square *before* opening
  the panel, so the sale list is always empty. There were also **0 `loot` events in 57 kills**,
  so nothing entered the pack to sell.
- **Where**: both shop trips (**19:06**, **19:26**); UI shows "To sell: 0".
- **Repro**: in the town square, `chooseSale({items: snapshot.inventory ?? []})` is always empty;
  after opening the shop the inventory exists but the decision was already made.
- **Likely file**: `src/main.ts` `playtestTownOffers` (same inside-town gate as D5) and the
  driver's sale timing (`tools/playtest-drive.mjs` town branch, ~1110). Loot: `src/main.ts`
  drop/loot emission.

### D7 · P2 · Driver trace goes blind exactly during stalls

- **Symptom**: `live.json` and `run.json.trace` stop at **minute 19.1**; the last 26 minutes have
  no trace samples, so the freeze can only be reconstructed from game `stuck` events.
- **Where**: from the first shop open (20:00) onward.
- **Repro**: any persistent town job (`continue` at drive ~1266) or sweep wait (`continue` at
  ~1370) skips the trace block at ~1817, so a stalled loop never records.
- **Likely file**: `tools/playtest-drive.mjs` — trace block placed after early `continue`s.

### D8 · P2 · Zone population readout is proximity-limited

- **Symptom**: `zone-foes m01-granary … living=0` is printed after only 9 kills while the zone
  still has a garrison; the probe only sees units within 200 tiles. Misleading telemetry for
  "zone cleared" decisions.
- **Where**: `m01-granary` 18:20.
- **Repro**: walk to the zone edge and read `__playtest.probe()`; far units are absent, so
  `living` reads 0.
- **Likely file**: `tools/playtest-drive.mjs` probe filter (`readProbe` radius) / `src/main.ts`
  probe payload.

### D9 · P3 · Combat frame stalls

- 36 `fps_stall` events, max 567 ms, clustered in fights (first at 2.1 s, last at 18:20).
  No > 1 s stall and no console errors; worth watching but not a gate blocker.

### D10 · P3 · Dormant foes block local clearance

- 11 hidden foes at `(73,52)` in `m01-outskirts` while the hero stood at `(72,38)`; the local
  clear sat at 12/14 until they woke. The bot deliberately ignores hidden units, so the last
  10–20 % of a zone can take minutes.
- **Where**: `m01-outskirts` 00:52.
- **Likely file**: spawn/aggro radius in `src/sim` (emergent), not the driver.

## 5. What to fix first (max 5)

1. **D1 shop soft-lock** — make the driver verify the panel closed after every town UI trip
   (click `Exit`, then assert `snapshot.open === false`/`townUi.open === false`; press Escape and
   retry). This alone cost half the run.
2. **D2 quest baseline** — accept side quests at the start of the run and count kill progress
   from the accept time (or store a per-quest kill baseline). Never target `turnin` while the
   kill step is unsatisfied.
3. **D3 node-clear semantics** — align driver and game: either the game must fire `zone_clear`
   for the node when all its zones are locally won, or the driver must treat local victories as
   node progress. Without this, G2/G3 are unreachable by construction.
4. **D4 sweep coverage** — derive packs from actual living units per zone (not stale `group`
   ids) and re-target the farthest cluster when `shownNear === 0` for 20–30 s.
5. **D5/D6 bridge snapshot gating** — expose `mercs`, `inventory` and `shop` while the hero is
   anywhere in town (or have the driver enter the building first), and fix/verify the tavern
   `.merc-panel` so the UI fallback works. That restores `merc_hired` and `shop_sell`.
