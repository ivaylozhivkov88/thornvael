# T-035 — партида 6 (Акт IV + лабиринт)

Пикови/дневни парчета по `TASKS.md` ред T-035 и решенията в `QUESTS.md`.
Всяко парче: реални данни/код + тест + `wiki:data`/`manifest` + `typecheck`/`biome`/`vitest`
+ commit/push + отчет в `docs/DEEPSEEK-STATUS.md`.

## Парче 1 — THE LEDGER редове за Акт IV (m36–m46) (16.12 06:44)

- `public/data/content/missions.json`: 11 нови `ledger_line` за всички мисии на Акт IV
  (`m36-heartland-march` … `m46-ember-reckoning`), поставени преди `codex_note`:
  - m36: пътят през сърцето на старото кралство е в пепел;
  - m37: маяците на хребета са запалени — не за приятели, а за да види брегът, че колоната идва;
  - m38: стената издържа още една нощ; сметката бележи какво е спасено;
  - m39: Malrik се скъса преди да го затвори яката — Пактът е без глава, а книгата с едно име по-леко;
  - m40: два фронта се счупиха на една сутрин; и двете колони се затварят срещу същия дълг;
  - m41: ръкавицата е мината под огън, без нито една обърната заповед;
  - m42: външният вал падна и не е възстановен; онова, което го държеше, вече държи вътрешната стена;
  - m43: три пътя се събират под цитаделата и трите са наши тази нощ;
  - m44: на прага един бъдещ свят е оставен, другият — взет; книгата не морализира, бележи коя врата остана отворена;
  - m45: Crown Vault е запечатан от наша ръка — Редът влезе с нас, книгата пише и двете страни на портата;
  - m46: Furnace Heart е изстинал; сметката, открита при Sunken Ford, се затваря тук и страницата се връща в началото.
- Нов `tests/act4-ledger.test.ts` (3 теста: 11-те мисии на Акт IV, всеки `ledger_line` преди `codex_note`
  и без сурови id-та, интро сцените с ≥2 гласа).
- `npm run manifest` → `chapter1-manifest.json` (4085 файла); `npm run wiki:data` → 20 файла/2369 записа
  без нови разлики в `src/wiki/data/`.

### Проверка (парче 1)

- `npx vitest run tests/act4-ledger.test.ts` — 3 passed.
- Пълен `npx vitest run` — 263 файла, **2168 passed / 1 skipped**, 0 failed.
- `npm run typecheck` 0; `biome lint` 0 грешки (385 warnings); `wiki:data` без промяна.

## Парче 2 — реални избори с последици в Акт IV (16.12 06:50)

- `public/data/content/missions.json`: `optional_choice` (`when: "mid"`) за 5 мисии, 10 нови флага, всеки с
  `prompt`/`a`/`b`/`effect_a`/`effect_b`/`flag_a`/`flag_b`/`epilogue_a`/`epilogue_b`:
  - **m39-flight-of-malrik** (Malrik): A „Take Malrik alive“ → `m39-took-malrik-alive` (start ефект: m40
    East Crag група 1006 пада на 90% живот); B „Run him down and strip his purse“ → `m39-ran-down-malrik` (+160 злато).
  - **m40-twofold-assault** (двата крага): A „Burn West Crag first, haul the siege grain“ → `m40-west-crag-stores`
    (+140 злато); B „Burn East Crag first, free the conscripts“ → `m40-east-crag-conscripts` (start ефект в m41:
    +10% макс. живот и пълни редици).
  - **m43-three-roads-siege**: A „Strike the northern staging reserve first“ → `m43-struck-staging-reserve`
    (+160 злато); B „Hold the crossroads beside Tessa's cavalry“ → `m43-held-crossroads` (start ефект в m44:
    +10% макс. живот и пълни редици).
  - **m45-crown-of-order** (цена на Ред): A „Shatter both resonance anchors first“ → `m45-shattered-anchors`
    (`healed` — цялата видима линия се възстановява); B „Strip the petrified treasury first“ → `m45-stripped-vault`
    (+200 злато).
  - **m46-ember-reckoning** (цена на Жар): A „Demolish both conduits first“ → `m46-doused-conduits`
    (`healed`); B „Seize Vorak's molten hoard“ → `m46-seized-ember-hoard` (+200 злато).
- `src/campaign-flags.ts`: 10 нови записа в `FLAG_REGISTRY` (act: 4) и 10 deed реда в `DEED_LINES`.
- `src/mission-choice.ts`: `applyChoiceEffect` — m39 B +160, m40 A +140, m43 A +160, m45/m46 B +200 и A `healed`;
  `applyMissionStartEffects` — m40 `weakenGroup(1006, 0.9)` при `m39-took-malrik-alive`, m41 и m44 `scaleTeam0(1.1, true)`
  при `m40-east-crag-conscripts` / `m43-held-crossroads`.
- Нов `tests/act4-real-choices.test.ts` (3 теста). `npm run manifest` (4085 файла), `wiki:data` без промяна.

### Проверка (парче 2)

- `npx vitest run tests/act4-real-choices.test.ts tests/act4-ledger.test.ts tests/act3-real-choices.test.ts` — 9 passed.
- `npm run typecheck` 0; `biome lint` 0 грешки; `npm run validate` OK (103 quests, 337 dialogues).
- Пълен `npx vitest run` — 264 файла, **2171 passed / 1 skipped**, 0 failed.

## Парче 3 — 6-те `cs-act4-*` сцени вързани към мисии (16.12 06:52)

- `public/data/content/cutscene-scripts.json`: всичките 6 записа с `act: 4` получават `mission` и `timing: "intro"`:
  - `cs-act4-fissure-forging` → `m36-heartland-march` (фисурата при Highcrest/Ironcamp);
  - `cs-act4-obsidian-beacons` → `m37-shattered-beacons` (обсидиановите пилони);
  - `cs-act4-elias-syllabus` → `m39-flight-of-malrik` (Elias изгаря данъчните книги срещу Malrik);
  - `cs-act4-gauntlet-portcullis` → `m41-gauntlet-of-iron` (портите на Gauntlet);
  - `cs-act4-threshold-catacombs` → `m44-threshold-choice` (Първата стража в галерията);
  - `cs-act4-obsidian-dais-confrontation` → `m45-crown-of-order` (Обсидиановият подиум и котвите).
- `src/missioncontent.ts`: коментарът към `normalizeCutsceneScripts` обновен (вече няма „Acts II–IV без mission“).
- Нов `tests/act4-cutscenes.test.ts` (3 теста). `manifest` 4085 файла; `wiki:data` без промяна.

### Проверка (парче 3)

- `npx vitest run tests/act4-cutscenes.test.ts tests/act3-cutscenes.test.ts tests/cutscene-scripts.test.ts` — 14 passed.
- `npm run typecheck` 0; `biome lint` 0 грешки; `npm run validate` OK.
- Пълен `npx vitest run` — 265 файла, **2174 passed / 1 skipped**, 0 failed.

## Парче 4 — страничните 11 на Акт IV стават играеми (16.12 08:12)

- `public/data/content/side-quests-4.json`: 11-те куеста `sq-m36-beacon-cairns` … `sq-m46-quench-braziers`
  („странични 11“) получават реален 4-стъпков `steps[]` поток (както пилотите в Акт II):
  `talk` при давача → `kill_count` на реален враг от зоната на мисията → `collect_item` на реален
  предмет от `items.json` → `talk` за предаване с наградата (злато/xp от куеста).
- Давачите са реални полеви NPC id-та от `field-npcs.json` (act 4): `field-ash-scout`, `field-siege-sapper`,
  `field-greystone-sentry`, `field-disgraced-scribe`, `field-ash-collector`, `field-foundry-stoker`,
  `field-siege-deserter`, `field-threshold-penitent`, `field-cinder-apothecary`, `field-mad-prophet`;
  всеки куест получава `unlocks_after` = съответната мисия на Акт IV (`m36-…` … `m46-…`).
- Всички журнали са в първо лице, без шаблон „I took up …“ и без сурови id-та.
- Нов `tests/act4-side-quests.test.ts`: 11 quest-а × offer/hunt/recover/turn-in през `SteppedQuestAdapter`
  + проверки, че семейството враг стои в групата на мисията в `act4-world`, предметът съществува в `items.json`,
  давачът е act-4 полево NPC, а `unlocks_after` е реална мисия на Акт IV.

### Проверка (парче 4)

- `npx vitest run tests/act4-side-quests.test.ts tests/act2-quest-offers.test.ts` — 21 passed.
- `npm run typecheck` 0; `npm run validate` OK.
- Пълен `npx vitest run` — 266 файла, **2187 passed / 1 skipped**, 0 failed.
- Пиков прозорец 08:00–12:00: комитът чака зелен CI/Deploy на поправката `35e56fc0`; след зеления HEAD
  следва само лека работа до 12:00 (одит/документация), тежките парчета — след 12:00.

## Парче 5 — финалът изрежда изборите (16.12 08:49)

- `src/campaign-flags.ts`: нова `raisedDeedRecap(p)` — всички вдигнати deed редове в реда на регистъра
  (само истински вдигнати флагове).
- `src/flow.ts`: `afterMission` при победа на финалните мисии `m45-crown-of-order` и `m46-ember-reckoning`
  добавя в края на резултатния текст заглавка `The ledger remembers every choice:` и всички досегашни deed
  редове без повторение на този, вече добавен от победата; обикновените мисии не получават заглавката.
- Нов `tests/act4-ending-recap.test.ts` (3 теста: ред на recap-а, двата финала изреждат изборите без дубликат,
  обикновена мисия — без заглавка).

### Проверка (парче 5)

- `npx vitest run tests/act4-ending-recap.test.ts` — 3 passed.
- `npm run typecheck` 0; `biome lint` 0 грешки.
- Пълен `npx vitest run` — 267 файла, **2190 passed / 1 skipped**, 0 failed.
