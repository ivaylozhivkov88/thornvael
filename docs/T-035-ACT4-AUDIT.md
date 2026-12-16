# T-035 — одит на текстовете на Акт IV (16.12, лек прозорец)

Обхват: `public/data/content/missions.json` (m36–m46), `public/data/content/cutscene-scripts.json`
(`cs-act4-*`), `public/data/content/side-quests-4.json` (`sq-m36`…`sq-m46`), `public/data/content/bosses.json`
(финални босове), `src/data/act4/` (towns, zones).

## 1. Мисии m36–m46 — чисто

- Всички 11 мисии имат `intro_scene` (≥3 реда, ≥2 гласа), `victory_epilogue`, `defeat_line`, `milestones`,
  `ledger_line` преди `codex_note`.
- Няма placeholder текст (`TODO`, `TBD`, `undefined`, `null`, „lorem“) и няма сурови id-та в репликите
  (id-та се срещат само като `speaker`, което е форматът на сценария).
- `optional_choice` (`when: "mid"`): m39, m40, m43, m45, m46; m44 е специален branch избор (Order/Ember)
  и не е полеви избор. Без полеви избор остават m36, m37, m38, m41, m42 (линейни мисии — приемливо).

## 2. Cutscene сцени `cs-act4-*`

- 6 записа, всички с `mission` + `timing: "intro"`: m36, m37, m39, m41, m44, m45 (`tests/act4-cutscenes.test.ts`).

## 3. Странични 11 (`sq-m36`…`sq-m46`)

- Всички са 4-стъпкови (`talk` → `kill_count` → `collect_item` → `talk`), с реални act-4 полеви давачи,
  враг от зоната на мисията и предмет от `items.json`; журналите в първо лице; `unlocks_after` = мисията.
  (`tests/act4-side-quests.test.ts` — 11 offer/hunt/recover/turn-in потока.)

## 4. Финални излизания

- `raisedDeedRecap` + `afterMission` в `src/flow.ts`: m45 и m46 добавят `The ledger remembers every choice:`
  с всички вдигнати deed редове без дубликат (`tests/act4-ending-recap.test.ts`).

## 5. Отворено (не блокира)

- „Акт IV карта с бележки от кръга“ — няма писмена спецификация какво точно са бележките;
  картата `act4-world` е град Highcrest + 11 мисии и е валидна.
- `src/data/act4/` съдържа само `towns.json` и `zones.json` (по модела на Акт III липсват
  `bosses.json`/`quests.json`/`uniques.json` — T-015 е отделна задача, не е част от T-035 парчетата).
- `town` в `act4-world` NPC-тата нямат id (същото като Акт III — паркирано за T-034/Т-035 отложените).
