# Save format (version 8)

Saves live in IndexedDB (database `thornvael`, store `saves`, key = slot id; `auto` is the autosave and `auto-prev` its previous generation). An exported save is the same envelope as a JSON file.

| Field | Meaning |
|-------|---------|
| `format`, `saveVersion` | `"thornvael-save"` and `8`. Versions 1–7 migrate on load (v1 lacked teams/towns, v3 added optional carryover, v4 campaign snapshots, v5 affix instances, v6 stepped quests, v7 reputation, v8 removes gloves and remaps item ids). A newer version is refused with a clear message. |
| `gameVersion` | The game version that wrote it, for the slot list and error messages. |
| `createdAt` | Milliseconds since 1970. |
| `name`, `label` | Slot name and a line with mission, hero class and play time. |
| `checksum` | Integrity hash over the whole envelope (sorted-key canonical JSON, FNV-1a lanes). Verified in `migrateSave` before any migration runs; a mismatch is refused as damaged. Absent in saves written before the checksum existed — those are still accepted. Not cryptographic: it catches corruption and silent value changes. Re-stamped whenever a save is encoded or migrated. |
| `state.doc` | The whole map document (see MAP-FORMAT.md), so a save does not depend on the maps a later version ships. |
| `state.seed` | The sim seed the mission was built with. |
| `state.snap` | The sim snapshot: every unit array, combat state, hero, script state, teams, towns (stock, quest offers, active quests). |
| `state.ai`, `state.aix` | Monster pack state `[hunting, calm]` per pack, plus AI timers (resurrect cooldowns, boss windups). |
| `state.ui` | Camera `[x, y, zoom]`, control groups, quick slots and the selection. |
| `state.node` | Campaign node at capture; absent for standalone missions. This field alone does not prove campaign identity. |
| `state.campaign` | Independent `CampaignRecord` snapshot (`v: 1`): hero pick, difficulty, unlocked/completed nodes, current map position, town visits, carryover hero/mercenaries/gold/quick slots and last result. Present for new campaign saves. If this snapshot fails validation at load, only the campaign is dropped (`state.campaignDamaged: true`) and the mission still resumes standalone — a damaged campaign must not sink an intact mission. Strict identity is still enforced when a campaign is activated. |
| `state.carry` | Legacy optional carryover. Retained when migrating, but never used to infer campaign identity. |
| `state.steppedQuests`, `state.reputation` | Serialized stepped-quest runtime (v6) and town reputation (v7). |

In an exported file typed arrays are written as `{ "$t": "Int32Array", "b": "<base64 of the bytes>" }`.

## Rules

- Loading rebuilds the mission from `state.doc` and `state.seed`, then restores the snapshot. The game then plays on exactly as it would have (tests check the same state hash 400 ticks later).
- Autosave: every 60 seconds of play, and when the page is hidden or closed. Writes rotate two generations (`auto` + `auto-prev`): the previous autosave is copied before the new one replaces it, and a damaged `auto` falls back to `auto-prev` on load. A failed autosave notifies once per session instead of silently. On start the game offers "Continue" when an autosave exists. `?load=<slot id>` loads a slot.
- The first save asks the browser for persistent storage.
- On iPhone, Safari and the home-screen app keep separate storage. The Saves sheet says so; move a game with Export in one and Import in the other.
- A migration is added for every new `saveVersion`; old saves must keep loading.
- The slot list validates each stored envelope; a damaged slot is shown marked `damaged` (with its delete/export actions) instead of blank fields.

## Campaign restore and legacy saves

Loading a new campaign slot explicitly restores its own campaign snapshot to the standalone `campaign` record. Loading A after starting a new B therefore resumes A's progress and uses A's difficulty, unlocks and town visits for later results. The saved simulation supplies the current in-mission hero; carryover is applied only when entering the next node. Loading a slot also ignores any conflicting `campaign` URL parameter.

Version 1–3 saves have no verifiable campaign identity, even when they have `node` or `carry`. They still resume their saved mission and simulation, with a notice that campaign progression is unavailable. Victory, defeat and town exit cannot change the device's campaign record. They cannot recover missing map progress; their next save remains standalone. No identity is invented from the current device record or from a bundle's standalone campaign record. The same standalone path is used when a newer save's campaign snapshot is damaged (see `state.campaign` above).

## All-saves backup (bundle versions 3–4)

Export All Saves produces `{ "thornvaelBundle": 3 | 4, "saves": [{ "id": "...", "text": "<encoded save>" }], "campaign": <CampaignRecord or null>, "characters": ..., "activeCharacterId": ..., "skipped": [...], "storage": {...} }` (`characters`, `activeCharacterId`, `skipped` and `storage` are present only when set; the bundle is stamped version 4 exactly when `storage` records travel). The standalone campaign is separate from each slot's historical snapshot and is exported even when there are no mission slots. Damaged records no longer fail the whole export: healthy slots are exported and the damaged ids are listed in `skipped` (shown in the storage screen) both in the return value and inside the bundle file. A single damaged slot can still be exported from the Saves sheet, which shows a readable error instead of failing silently.

Bundle v4 also carries Thornvael's own `localStorage` records — achievements, codex/grail discoveries and preferences (keys starting `thornvael.` or `thornvael_`, the active-character pointer excluded since it has its own field) — under `storage`, so a new phone does not silently lose them. Single-save exports do not carry these records; use Export All for a full move.

Import from the main menu's Saves screen or the in-mission Saves sheet. The entire file is decoded and validated before writing (storage keys must be Thornvael-prefixed strings); slots and campaign are written in one IndexedDB transaction, and the localStorage records and active-character pointer are only written after that transaction commits. Every slot receives a new id (including imported autosaves and reserved source keys), so existing slots/autosave cannot be overwritten. A non-null standalone campaign explicitly replaces the device's map progress; `null` leaves existing progress alone. Loading an imported mission slot later activates that slot's historical snapshot, as usual.

Version 1 bundles (`thornvaelBundle: 1`, `saves` only), version 2 and 3 bundles and single-save files remain importable. They do not replace or synthesize a standalone campaign. Unknown bundle/campaign versions are rejected. Older game versions cannot read v8 saves/v4 bundles; update the receiving game before transferring them.
