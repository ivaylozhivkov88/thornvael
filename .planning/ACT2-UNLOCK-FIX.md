# A-05 — победата се записва за истинския node (B1-03 + B1-04)

Дата: 2026-12-05 · Гейтове: G3, G7 · Статус: **код + тест готови**

## Коренна причина

Акт I (и всеки следващ акт) е **един непрекъснат свят** (`act1-world`), който се зарежда
веднъж с `?mission=act1-world&campaign=m01-blood-at-the-ford`. Героят обикаля всички 11
зони без презареждане на страницата, значи `campaignId` (URL параметърът) остава `m01`
завинаги.

`endNode()` подаваше точно този `campaignId` към `afterMission()`:

```
afterMission(campaign, crec0, campaignId /* винаги m01 */, win, ...)
  -> completeNode(c, p, 'm01-...')  // m01 се маркира пак
```

Последици:

1. Победа в m03/m05/.../m11 се записваше като победа в m01 — `completed` никога не
   получаваше реалния node.
2. `m11.unlocksOnVictory` (`town-redmarsh`, `m12-redmarsh-border`) никога не се
   задействаше от победата, значи Акт II не се отключваше (дупки 2, 3, 11, 12).
3. Hub/картата не виждаха прогреса (G7) — `actProgress` растеше само чрез
   `syncClearedZones()` при избиване на зоната, не при самата победа.
4. `endingForCompletedNode(campaignId)` също гледаше m01, така че финалните cutscene-и
   за късен node не можеха да се задействат от победа.

## Какво се смени

### `src/campaign.ts`
Нов чист helper `resolvedMissionNode(c, progress, zoneId, fallbackId)`:
- ако зоната под героя (`m11`, `m01-outskirts`, …) сочи mission node и той е отключен —
  връща него;
- иначе пада към launch node-а (URL `campaign`), без да хвърля за заключена зона.
Използва съществуващите `nodeForZone` / `isOpen` / `nodeOf`, без ново поле в
`CampaignProgress` (няма нужда от миграция на save-ове).

### `src/campaign-lifecycle.ts`
- Нов вътрешен `zoneAtHero()`: взима зоната от `loadedMission.doc.zones` по позицията на
  героя (`sim.x/y / FP`) — същата логика като `currentZoneId()` в `main.ts`, но достъпна
  през контекста на lifecycle-а (без да пипаме `main.ts`).
- `endNode()` вече подава `resolvedMissionNode(...)` към `afterMission`, `nodeOf` и
  `endingForCompletedNode` вместо суровия `campaignId`.

Така:
- `completeNode` маркира реалния node (m03/m05/…/m11);
- победа в m11 отключва `town-redmarsh` + `m12-redmarsh-border` и вдига `act1-cleared`
  (щом и останалите 10 са готови);
- `last.node` и ending cutscene-ите гледат правилния node;
- `afterMission` специалният случай за `m01-blood-at-the-ford` / `town-thornwick`
  (`purseClaimed`) остава непокътнат — при победа в m01 зоната resolver-ът връща m01.

Save/load и детерминизъм: `saveAndExitRecord`, `persistRecord`, `extractCarryover` не са
пипани; `progress.node` се задава от `completeNode` както преди, `resolve` е pure функция.

## Тестове

`tests/act1-progress.test.ts` — нов блок „a victory is recorded for the zone the hero
stands in (A-05)“, който ползва реалния `campaign.json`, реалните зони от
`src/worlds/act1-world.map.json` и съществуващите helper-и (`newRecord`, `afterWin`,
`nodeForZone`):

1. верига m01…m10 → герой в m11 зоната → `resolvedMissionNode` връща
   `m11-ashbrook-retreat`; победа → `completed` съдържа m11, `unlocked` съдържа
   `m12-redmarsh-border` и `town-redmarsh`, `act1-cleared` е вдигнат;
2. победа в m01 зоната → `completed` е само m01, `m12-redmarsh-border` липсва;
3. заключена зона (m11 при нов запис) и town зоната падат към launch node-а.

Пуснато:
- `npx vitest run tests/act-transitions.test.ts tests/act1-progress.test.ts tests/flow.test.ts tests/campaign.test.ts tests/campaign-act1.test.ts tests/campaign-act2.test.ts tests/act1-single-map.test.ts` → **77 passed**
- `npx tsc --noEmit` → чисто.

## Какво остава (извън обхвата на A-05)

- **A-06** — все още няма *зонален* win за m02–m11: `finish('win')` се задейства, когато
  в целия свят няма живи врагове (`alive[1] === 0`), а не при изчистване на отделна зона.
  Затова победата на практика идва едва след пълно изчистване; resolver-ът е готов за
  зонален win, щом A-06 добави такъв тригер.
- `crec.progress.node` все още не се обновява при всяка стъпка между зоните в
  непрекъснатия свят (това изисква hook в `main.ts` — забранен за този агент). За
  победа/запис обаче resolver-ът дава правилния node, а `completed` е авторитетът за
  прогреса и hub-а.
