# AGENT-QUEUE — обща опашка за всички агенти

Muse командва през този файл. Един списък за всички; всеки агент работи само по claim-ната задача.

## Правила

1. Един списък със задачи, всяка със статус: `TODO`, `IN PROGRESS <агент> <час>`, `DONE <commit>`.
2. Преди работа агентът claim-ва задачата: попълва агента си и часа (Europe/Sofia), commit-ва claim-а и push-ва. Ако задачата вече е claim-ната от друг, взима следващата.
3. Готова задача: статусът става `DONE <commit>`, редът се маха от активния списък и се прехвърля в секция „Готови“ с commit-а.
4. Собственици по подразбиране: **DeepSeek** — визии, doll-new, опашката от T-012 нататък. **Ember** — поправките от одитите (economy/save/skills/loot/ai). **Antigravity** — кукла. Никой не пипа чужда claim-ната задача.
5. Никога `git add -A`; stage поименно. Преди commit: `git pull --rebase`.
6. Ако двама агенти пипнат един файл, вторият спира и докладва тук (ред в секция „Сблъсъци“), без да продължи.

Claim формат в колона „Статус“: `IN PROGRESS <агент> <YYYY-MM-DD HH:MM Sofia>`.

## ПРАВИЛО ЗА EMBER — никога не спираш сам

- Работиш задача след задача от общата опашка: claim, поправка, тест, commit, push, DONE, следваща.
- Спираш само при: лимит на модела, прекъснат интернет, заспал или изгасен компютър.
- При първа възможност продължаваш сам от точната точка, без да чакаш потвърждение: `git pull`, прочети опашката, вземи следващата свободна задача.
- Ако опашката свърши, взимаш поправки от одитите в `docs/`.
- Ако и те свършат, докладваш и чакаш нови задачи от Muse.

## Активни задачи

| № | Задача | Агент | Статус | Източник / бележки |
|---|---|---|---|---|
| Q3 | Опашка T-012 нататък по реда на TASKS.md (започва с T-012 Инвентаризация на `.planning/`) | DeepSeek | TODO | TASKS.md:171 (T-012); claim по една задача |
| Q6 | Skills поправки: един каноничен източник (махни дубликата class-skill-data); needs_mechanic или махни; legacyId cast път за активни възли | Ember | IN PROGRESS Ember 2026-12-16 13:37 Sofia | docs/SKILLS-AUDIT.md P1 |
| Q7 | Loot поправки: drop_from в кода или маха се Target Farm текстът; 4 wearable маски; act под за tier | Ember | TODO | docs/LOOT-AUDIT.md P1–P2 |
| Q8 | AI поправки: LOS/region гейт за aggro; FIFO repath опашка; grace брояч отделен от repaths | Ember | TODO | docs/AI-AUDIT.md P1, препоръки |
| Q9 | Кукла: ботуши, роби, щитове, лъкове, арбалети, къс ръкав на стари брони + T-050 fit/връзване към предмети/иконки/wiki (одобрени части и базови модели не се пипат) | Antigravity | IN PROGRESS Antigravity 2026-12-16 13:27 Sofia | TASKS.md:73 (T-050); ART-AUDIT секция 6 |
| Q10 | Дълга опашка: фазите от DEEPSEEK-LONG-QUEUE.md по ред (playtest → диалози/куестове → бой/баланс → предмети/кукла → карти/навигация…) | DeepSeek | TODO | docs/DEEPSEEK-LONG-QUEUE.md; claim по една точка |

## Готови

| № | Задача | Агент | Commit | Дата |
|---|---|---|---|---|
| Q1 | Визии: doll-new runtime, базови модели, екипировка на куклата, черни петна по терена, нови спрайтове, скрийншоти, CI/Deploy | DeepSeek | 032790bb | 2026-12-16 |
| Q2 | Downloads арт: 9 униката + налични сет части иконки 128x128, 3 портрета, 3 обекта, вграждане | DeepSeek | 032790bb | 2026-12-16 |
| Q4 | Economy: сверка quest награди/цени/upkeep срещу код по актове, инфлация и безкрайно забогатяване | Ember | 28181ae2, 5e577ef0, 8a8cb92b, 7b19f5d4, a80f30a4 | 2026-12-16 | Реални поправки (всяка с тест): (1) Fetch награда = sellPrice+30 (кап 250), пул без unlimited draughts и без предмети <100g — shop-funded fetch вече губи злато (town.ts makeQuest); Gather 20→10/item — buy draught/resell цикъл вече е нетно отрицателен. (2) Side-quest % бонус capped 250g/quest (sideQuestBonusGold в sidequests.ts, ползван в main.ts) — край на експоненциалния carryover ръст. (3) Gamble минимум 150→250 (EV ~218g вече е под цената при всеки power). (4) vendor-stock махнат от runtime preload (кешът никъде не се четеше; магазините идват от rollStock/map tiers) — файлът остава content pack. (5) gear-prices.json регенериран от priceOf/sellPrice (118 записа, всички се свързват с ITEMS регистъра) + guard тест в town-economy.test.ts; манифест size/total обновени хирургично. Сверка без кодова промяна (документирано): merc upkeep няма в sim-а (само hireFee/revive 60%; wiki infobox „Upkeep“ е content-only, няма wage таблица в sim данни, от която да се таксува — ново число не се измисля без дизайн); new-prices.json имената им НЕ са в ITEMS регистъра (106 дизайн-имена, не могат да се огледалят към priceOf); train/respec sinks и 50% sell за rare/unique са баланс-дизайн по ECONOMY-AUDIT препоръки 3–4, не бъгове — оставени за решение на потребителя. Wealth quest-ът сам по себе си не печата (плаща a>>1 при ръст a), а комбото му с Gather вече не се финансира от магазина след (1). Quest gold по актове (side/main/bounty) е коректно спрямо цените след тези поправки; buy/sell арбитраж на рафта нямаше и няма (sell = priceOf>>1 навсякъде). |

| Q5 | Save поправки: checksum в плика; autosave ротация; campaign повреда да не сваля sim-а; устойчив Export-All | Ember | efd74d64, cec0dbc4, ac477f5a, 30ac7374, a2108fbf, 29711064 | 2026-12-16 | По SAVE-AUDIT рискове 1–4 + 6,7,8,11, всяка с тест: (1) checksum в плика (stable-stringify + FNV-1a dual lane; липсващ = стар save се приема, грешен = отказ „damaged (checksum mismatch)“; препечатва се при encode/migrate) — efd74d64. (2) Повреден campaign snapshot в migrateSave изхвърля само кампанията (state.campaignDamaged=true, мисията зарежда standalone с legacy известието), строгата проверка остава при активиране в campaignForSave; dup-instance проверка вече покрива и campaign.carry.items — cec0dbc4. (3) Autosave ротация auto/auto-prev (putAutoSave в една транзакция; getSave(AUTO) fallback към предния ген при повреден текущ; неуспешен автосейв известява веднъж на сесия) — ac477f5a. (4) Export-All устойчив: здравите слотове се експортират, повредените отиват в skipped (в резултата, в bundle payload-а и като известие в shell storage екрана); exportSlot в try/catch с toast; activeChar се пише чак в oncomplete на import транзакцията — 30ac7374. (5) listSaves маркира повредени слотове (damaged: true) вместо undefined полета — a2108fbf. (6) SAVE-FORMAT.md обновен до v8/bundle v3 — 29711064. Остава извън Q5 обхвата (риск 9/10 от одита): bundle v4 с achievements/codex/preferences payload-и и persist препитаване — не са правени. |

## Сблъсъци / блокирани

(Тук вторият агент пише: файл, първи агент, какво е спряно. Празно е нормално.)

| Дата | Файл | Първи агент | Доклад |
|---|---|---|---|
| — | — | — | — |
