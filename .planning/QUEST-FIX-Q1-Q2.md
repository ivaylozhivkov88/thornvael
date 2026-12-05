# Q1/Q2 fix — Act I quests are completable (A-01/A-02)

Date: 2026-12-05 · Scope: `public/data/content/side-quests-3.json`,
`quest-specs.json`, `npc-dialogues.json`, `src/sidequests-adapter.ts`,
`src/main.ts`, three tests. No quest count change (13), no step kind removed.

## Q1 — kill step moved to a family that stands in the mission

Every step below now hunts a family whose garrison in the named zone is at
least the step count (single-zone, no second-zone bot work needed). The prose,
objectives, journals and dialogue were rewritten to match the new quarry.

| Quest | Zone | Before | Zone had | After | Zone has | Text changed |
|---|---|---|---|---|---|---|
| sq51-cellar-tally-books | m03 Nightfall at Ravenwatch | ruin-mite ×8 | 0 | briar-hound ×8 | 15 | cellar hound pack, scribe's ring |
| sq52-tallow-for-lantern-pass | m05 Lantern Passage | cinder-shaman ×3 | 0 | mire-wisp ×3 | 6 | wisps smother the lanterns |
| sq53-crosscut-blades | m06 Greywood Supply | thorn-boar ×8 | 3 | thorn-boar ×3 | 3 | count 8 → 3, same quarry |
| sq56-green-slag-cullets | m04 The Sunken Sanctum | flintback ×6 | 0 | cinder-shaman ×3 | 5 | shamans tend the kiln altar |
| sq57-turnip-ditch-relics | m09 Ironhide Hunt | gloom-stag ×3 | 0 | rootbound ×3 | 10 | rootbound overrun the ditch |
| sq58-weir-pike-heads | m01 ford (weir) | rootbound ×2 | 0 | bog-leech ×2 | 8 (ford) | leeches drag the pike-heads |

Untouched: sq49 (briar-hound ×12, intro quest, world total 55), sq50/sq54/sq61
(escort), sq55 (quill-fiend ×8, bluff + later zones), sq59/sq60 (hub).
All 7 hunted families still appear in ≥2 zones, so `quest-content-gate` stays
green and no single clear can strand a kill step.

`quest-specs.json` (legacy wiki tracker, serialized with `JSON.stringify(obj,
null, 1)`) was mirrored: sq51 → briar-hound 8, sq52 → mire-wisp 3, sq53 →
thorn-boar 3, sq56 → cinder-shaman 3, sq57 → rootbound 3, sq58 → bog-leech 2.

## Q2 — `collect_item` is deterministic, not rolled

Before: the fetch step's ref was a free-text item (`Ring of the Scribe` ×4,
`Stone Charm` ×6) and relied on `rollLoot`, which is random by kind/tier.

Now:

1. **sq51** collects the real item **`Ring of the Scribe` ×1** (the scribe's
   signet that seals the muster-rolls) and **sq56** collects **`Ember Charm`
   ×1** (the kiln altar charm). Both names exist in `public/data/items.json`;
   no new item, no new icon required.
2. `SteppedQuestAdapter.getPendingCollects()` reports every current
   `collect_item` step with its full remaining count as soon as the kill step
   in front of it is done.
3. `SteppedQuestAdapter.resolvePendingCollects()` advances those steps in the
   same tick and returns `{ grants, results }`.
4. `src/main.ts` → `settleQuestCollects()` (called at the end of `questKills`)
   is the single `addItem` path: it grants `itemId(ref)` per count, then applies
   any step rewards and refreshes marks. No loot roll is involved.
5. `onFamilyCleared()` now closes only `kill_count` steps; it no longer skips
   the fetch step without granting the item.

A saved game already sitting on a collect step is settled on the next field
tick; a quest taken after its pack is already dead closes the kill step via
`onFamilyCleared` and the fetch is settled in the same call.

## Tests

Updated (not weakened):
- `tests/sidequests-adapter.test.ts` — new suite for guaranteed collects:
  sq51 queues `Ring of the Scribe` ×1, sq56 queues `Ember Charm` ×1, both
  resolve with no `onCollectItem`/loot call; clearing the family leaves the
  fetch pending, not silently completed.
- `tests/act1-quests-integration.test.ts`, `tests/quest-talk.test.ts` — sq51
  driver now uses briar-hound ×8 + `Ring of the Scribe` ×1; sq52 late-take test
  uses `mire-wisp`.

## Verified

```
npx vitest run tests/act1-quests.test.ts tests/quest-content-gate.test.ts \
  tests/thornwick-quests.test.ts tests/quest-validate.test.ts \
  tests/sidequests-adapter.test.ts tests/sidequests-runtime.test.ts \
  tests/act1-quests-integration.test.ts tests/quest-item-reward.test.ts \
  tests/quest-talk.test.ts tests/h1-collect-item.test.ts
→ 10 files, 59 tests passed

npm run validate
→ validate-all: OK (103 quests, 236 dialogues, all maps/wiki/act2/act3 valid)

npx tsc --noEmit
→ no output (clean)
```

Zone garrisons re-checked against `src/worlds/act1-world.map.json`: every new
kill count ≤ that zone's garrison (`8/15`, `3/6`, `3/3`, `3/5`, `3/10`, `2/8`).
