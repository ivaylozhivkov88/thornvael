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

## Активни задачи

| № | Задача | Агент | Статус | Източник / бележки |
|---|---|---|---|---|
| Q1 | Визии: doll-new runtime, базови модели, екипировка на куклата, черни петна по терена, нови спрайтове, скрийншоти, CI/Deploy | DeepSeek | IN PROGRESS DeepSeek 2026-12-16 13:21 Sofia | TASKS.md:244 (T-039) |
| Q2 | Downloads арт: 9 униката + налични сет части иконки 128x128, 3 портрета, 3 обекта, вграждане | DeepSeek | IN PROGRESS DeepSeek 2026-12-16 13:21 Sofia | ART-AUDIT секция 6; без T-050 код без „да“ от Ивайло |
| Q3 | Опашка T-012 нататък по реда на TASKS.md (започва с T-012 Инвентаризация на `.planning/`) | DeepSeek | TODO | TASKS.md:171 (T-012); claim по една задача |
| Q4 | Economy: сверка quest награди/цени/upkeep срещу код по актове, инфлация и безкрайно забогатяване | Ember | TODO | DEEPSEEK-LONG-QUEUE Фаза 4 (магазини/икономика); одити SAVE/LOOT |
| Q5 | Save поправки: checksum в плика; autosave ротация; campaign повреда да не сваля sim-а; устойчив Export-All | Ember | TODO | docs/SAVE-AUDIT.md рискове 1–4, препоръки 1–5 |
| Q6 | Skills поправки: един каноничен източник (махни дубликата class-skill-data); needs_mechanic или махни; legacyId cast път за активни възли | Ember | TODO | docs/SKILLS-AUDIT.md P1 |
| Q7 | Loot поправки: drop_from в кода или маха се Target Farm текстът; 4 wearable маски; act под за tier | Ember | TODO | docs/LOOT-AUDIT.md P1–P2 |
| Q8 | AI поправки: LOS/region гейт за aggro; FIFO repath опашка; grace брояч отделен от repaths | Ember | TODO | docs/AI-AUDIT.md P1, препоръки |
| Q9 | Кукла: T-050 код P1–P8 и fit (6 падащи слоя, legacy exempt → 0, contact sheet) — само след отделно „да“ от Ивайло; одобрени части не се пипат | Antigravity | TODO | TASKS.md:73 (T-050); ART-AUDIT секция 6 |
| Q10 | Дълга опашка: фазите от DEEPSEEK-LONG-QUEUE.md по ред (playtest → диалози/куестове → бой/баланс → предмети/кукла → карти/навигация…) | DeepSeek | TODO | docs/DEEPSEEK-LONG-QUEUE.md; claim по една точка |

## Готови

| № | Задача | Агент | Commit | Дата |
|---|---|---|---|---|
| — | няма готови още | — | — | — |

## Сблъсъци / блокирани

(Тук вторият агент пише: файл, първи агент, какво е спряно. Празно е нормално.)

| Дата | Файл | Първи агент | Доклад |
|---|---|---|---|
| — | — | — | — |
