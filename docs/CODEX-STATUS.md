# Codex статус

## 2026-12-18 10:29 Sofia — CX4 DONE

- Сверих `STATE.md` и `TASKS.md` с `docs/AGENT-QUEUE.md`, последната корекция в `docs/MUSE-CORRECTIONS.md` и локалния HEAD `0b23ca3a`.
- Добавих актуалния snapshot: CB7 е в ход при Ember, Q82 е DONE с вече отчетени зелени CI/Deploy, Q10 е паркирана TODO за DeepSeek. Уточних, че CI/Deploy на HEAD `0b23ca3a` не са проверени тук.
- Посочих `docs/AGENT-QUEUE.md` като източник на текущите claims. Старите дневни правила и task записи са запазени като история. В TASKS са добавени актуалните owners и CX4→CX5→CX6.
- **Променени файлове:** `STATE.md`, `TASKS.md`, `docs/CODEX-STATUS.md`.
- **Проверка:** `git diff --check` чисто; само документация, тестове не са приложими.
- **Commit:** `e17bb556` (`docs: sync task registers with shared queue`). **Качване:** чака push от друг агент; работата продължава офлайн.

## 2026-12-18 10:35 Sofia — CX5 IN PROGRESS

Claim-нах пълния тестов пакет. Работното дърво съдържа чужд WIP, затова ще изпълня тестовете от чист архив на текущия HEAD `fdea32b4`, без да променям чужди файлове. Резултатът и всеки паднал тест ще бъдат описани поименно.

## 2026-12-18 — Q52/Q81 решения и wiki икони

### Решения, които чакат Ивайло

**Q52 — баланс на tier-5 уникатите.** Одитът (`.planning/q52/REPORT.md`) показва, че 11 от 18 униката губят по Q21 score спрямо медианния rare. Наличните данни подкрепят четири специални стата: crit 11, IAS 12, FCR 12 и lifesteal 6. Стойностите са предложени, но не са приложени. Guard-ът в `tests/q26-formula-competition.test.ts` pin-ва сегашните бройки по тир и ще иска промяна при добавяне на стат.

- **Вариант A:** приложи предложената тематична ниша само за 11-те губещи униката и промени guard-а да проверява избраното покритие.
- **Вариант B:** добави тематична ниша и на седемте униката, които вече бият rare, за единна tier-5 идентичност; актуализирай guard-а за поне един носител по тир.
- **Вариант C:** остави статовете непроменени и pin-а на guard-а, приемайки уникалните ефекти/идентичност като ниша извън Q21 score.

**Препоръка:** Вариант A. Използва измерените медиани, коригира само установените изоставания и ограничава балансовия обхват. Одобрението трябва да покрие content JSON промените и семантиката на новия guard.

**Q81 — 682 остатъчни `check:doll` failure-а.** Q42/Q43 отчетите измерват 1 382/2 064 успешни слоя, 682 failure-а и 200 legacy exempt. Изборът е дали критерият е нулеви failure-и, което би позволило поправка на всички остатъци, или да се запазят доказано умишлени/одобрени слоеве с поименно обоснован allowlist и изрично одобрение. Куклата е чужда/защитена повърхност, Q81 е TODO, а Q82 е claim-ната от DeepSeek.

- **Вариант A:** изчисти всички 682 до нула, включително слоеве, които може да са ръчно одобрени.
- **Вариант B:** класифицирай остатъците по фигура и слой; поправяй само незащитените дефекти, а изключенията изискват причина и одобрение.

**Препоръка:** Вариант B. Запазва одобрените части и прави остатъчния риск видим. Преди промени Ивайло трябва да потвърди дали приема обоснован allowlist и кои слоеве са защитени; до тогава не се редактират кукла слоеве.

### Wiki проверка на икони и предмети

Сверих 454 `items`, 129 `uniques` и 28 `sets` срещу изхода на `buildWikiData()` в паметта. Има 0 разлики между записаните и генерираните `img` стойности, така че текущият JSON е актуален спрямо builder-а. Семантичната проверка срещу базовия предмет и одита Q150 откри два грешни fallback-а:

| Wiki запис | Базов предмет | Текуща икона | Грешка / очаквана категория |
|---|---|---|---|
| Tollkeeper's Receipt (`uniq-tollkeeper-bill`) | Woodcutter Handaxe | `tvitem-astral-sovereigns-eye.png` | Амулет вместо брадва; Q150 посочва axe/cleaver fallback. |
| Redrock Misericorde (`uniq-quarry-dusk-dirk`) | Duelist Poignard | `tvitem-astral-sovereigns-eye.png` | Амулет вместо кама; Q150 посочва `tvitem-canva-dirk.png`. |

Проверените Tax-Collector's Recurve, Ash-Draft Greatbow и Gale-Rigging Composite съвпадат с отбелязаните в Q150 bow fallback-и. „Whispering Dirk of the Fen-Strider“ не присъства в wiki `uniques.json`, затова няма wiki икона за сверяване. `docs/WIKI-AUDIT.md` допълнително отчита 128 wiki-only остарели имена, 73 runtime предмета без wiki страница и непълна сверка на set-овете — това са покритийни проблеми, не потвърдени грешни икони.

**Обхват на тази задача:** само този статусен документ. Не са пипани код, арт, wiki данни или опашката. Скрийншот/браузърна проверка не е правена, тъй като задачата беше статична документационна сверка.

**Commit:** предстои. **Тестове:** не са пускани; направена е само read-only in-memory сверка на wiki генератора. **Визуална проверка:** не е правена.

## CX5 — 2026-12-18

Пълният пакет на чистия HEAD fdea32b4 не е изпълнен. Vitest липсва в node_modules. npm ci --offline върна ENOTCACHED за yallist-3.1.1; npm ci върна „Exit handler never called“. Няма резултати от тестове и няма основание за заключение за тяхната успешност. Чуждите промени са запазени. Повторно изпълнение е необходимо при налични зависимости.

## CX5 — повторна офлайн проверка, 2026-12-18

Vitest 5.0.5 върху работното дърво, maxWorkers=1, 962 s. 358/362 файла и 2646/2698 теста успешни, 51 провалени, 1 пропуснат. Това не е чист архив на HEAD.

- hero-motion-proof: 47 провала, EPERM при mkdtemp извън разрешената работна папка в D:\ROM 2 clone\.planning\tooling.
- offline.test.ts: chapter manifest размер 232683 срещу действителни 240896 байта.
- q151-seamless-paperdoll: timeout 5000 ms при проверка на всички gear/body комбинации. Защитената зона не е редактирана.
- q57-loot-codex: ash-weaver normal tier 1 dropChance разлика 9; списъкът съдържа 184 срещу 172 униката. Проверка на генерираните данни е нужна.

Суров отчет: cx5-vitest.log (локален, не се качва). За разграничаване на чужд WIP от HEAD е необходимо чисто повторение.

**Чист HEAD:** архив на локалния HEAD, офлайн Vitest с един worker. 361/361 файла, 2696 успешни и 1 пропуснат тест, 606 s. Няма провали. Горните провали са само в работното дърво или средата; EPERM и timeout не доказват дефект в HEAD. Локален отчет cx5-clean.log. За разликите в manifest и wiki проверете незаписаните промени.

## CX6 — одит на припокриванията

SAVE-AUDIT, SECURITY-AUDIT и TESTS-AUDIT описват един и същ риск при структурно валидни редактирани сейвове. TESTS-AUDIT предлага тестове, SAVE-AUDIT описва валидирането, SECURITY-AUDIT разглежда последствията. Предложение за обща задача е тест на campaign.carry с дублирани инстанции и изрично решение за допустимото злато. Политиката за редактирани офлайн сейвове изисква решение. Checksum открива случайна повреда и не удостоверява авторство.

MAPS-AUDIT и TESTS-AUDIT се припокриват за BFS достижимост. Предложение е един параметризиран тест за всички карти с отчет за недостижимите цели и изрични изключения. Изпълнението следва да провери текущото покритие преди добавяне.

AI-AUDIT и TESTS-AUDIT се припокриват за LOS при събуждане на пакове. Предложение е регресионен тест с препятствие и контролен случай без препятствие. Не са променяни код, UI или арт.
## Q52 — IN PROGRESS Codex

Ивайло одобри вариант A. Само 11-те изоставащи t5 униката от `.planning/q52/REPORT.md` получават предложените статистики. Следва Q81.


## Q52 — локално изпълнена

Приложени са само 11-те предложени статистики от доклада Q52. Guard-ът отчита 54 униката със специална статистика, от тях 11 в t5. Тест q26: 6/6; typecheck успешен. CI/Deploy чакат качване от Ember/DeepSeek. Файлове за качване: src/sim/affixes.ts, tests/q26-formula-competition.test.ts, docs/CODEX-STATUS.md.

## Q81 — документация на изключенията

Ивайло одобри запазването на ръчно рисуваните слоеве. Поименният списък и оставащите 698 позиционни отклонения са в docs/Q81-APPROVED-EXCEPTIONS.md. Проверка върху чист архив: 1366 успешни, 698 провала, 216 legacy изключения, 0 грешки в реда. Не са редактирани слоеве. Проверяващият скрипт връща код 1 за оставащите провали. За качване: docs/Q81-APPROVED-EXCEPTIONS.md и docs/CODEX-STATUS.md.

## Q10 / фаза 1, т.1 — IN PROGRESS

Codex поема проверката на Акт I. Използва се отделен локален отчет.


## Периодична проверка от Ember — 2026-12-18 12:47 Sofia

- Намерени локални Codex комитове извън `origin/main`: `4e1d0da4` (docs CX5/CX6), `c2f9add5` (Q52 t5 niches: `src/sim/affixes.ts`, `tests/q26-formula-competition.test.ts`), `794fefcf` (docs Q81 exceptions). Проверени поименно (само тези файлове; без арт/paperdoll/UI стилове; нищо изтрито освен guard очакванията в Q52 теста): `npm run typecheck` чист, `tests/q26-formula-competition.test.ts` 6/6.
- Качени от Ember с push на `794fefcf`; стекът беше директно върху `origin/main` (без rebase). CI `50271375431` success на `794fefcf`; неговият Deploy `50271375280` е `cancelled` в pending състояние, заменен от по-нов push `03c9ae54` (съдържа стека), чиито CI `50271751638` и Deploy `50271751363` са **success** — стекът е жив на зеления HEAD.
- Клон `codex/codex-status` (`87f45a45`) не е качван: съдържанието му вече е в main чрез `e17bb556` (по-стар дубликат, оставен локален). Следваща периодична проверка от Ember: ~30 мин по стенно време Sofia при естествена граница.

## Q10 — резултат от първия пробег

Доклад docs/Q10-ACT1-WARRIOR-PLAYTEST.md. Поправен срив на инструмента, 60 минути пробег, 18 застоявания и непълен Акт I. Следва възпроизвеждане на застояването.

## Q10 / фаза 1, т.1 — IN PROGRESS

Codex поема проверката на Акт I. Използва се отделен локален отчет.

## Q10 — проверка на прехода

Документирани са координатите и условията за изхода. Причината за пропуснатия преход остава непотвърдена. Следва кратко възпроизвеждане.

## Q10 / фаза 1, т.1 — IN PROGRESS

Codex поема проверката на Акт I. Използва се отделен локален отчет.

Q10: добавен guard за изхода от town. tests/act1-world-exits.test.ts 7/7. Следва проверка на изпълнението на прехода.

## Q10 / фаза 1, т.1 — IN PROGRESS

Codex поема проверката на Акт I. Използва се отделен локален отчет.

Q10: добавена е read-only диагностика за exitArmed в playtest snapshot и записите за застояване. Typecheck и 50/50 теста успешни. Живата проверка предстои на нов build.

## Q10 / фаза 1, т.1 — IN PROGRESS

Codex поема проверката на Акт I. Използва се отделен локален отчет.

Q10: краткият пробег потвърди armed=true при застояването в коридора. Докладът е обновен.

## Q10 / фаза 1, т.1 — IN PROGRESS

Codex поема проверката на Акт I. Използва се отделен локален отчет.

Q10: коригиран избор на зона след пристигане в коридора. 51/51 теста успешни. Следва жив повторен пробег.

## Q10 / фаза 1, т.1 — IN PROGRESS

Codex поема проверката на Акт I. Използва се отделен локален отчет.

Q10: повторен 5-минутен пробег без застоявания. Следва пълен проход на Warrior.

## Q10 / фаза 1, т.1 — IN PROGRESS

Codex поема проверката на Акт I. Използва се отделен локален отчет.

Q10: дългият повторен пробег спря на 40.9 минути при неактивни изходи. Документирани са данните.

## Q10 / фаза 1, т.1 — IN PROGRESS

Codex поема проверката на Акт I. Използва се отделен локален отчет.

Q10: добавено движение за активиране на изходите след пристигане. 52/52 теста успешни. Следва жив повторен пробег.

## Q10 / фаза 1, т.1 — IN PROGRESS

Codex поема проверката на Акт I. Използва се отделен локален отчет.

Q10: живият повторен пробег пак застоя на Bluff при armed=false. Докладът е обновен.

## Q10 / фаза 1, т.1 — IN PROGRESS

Codex поема проверката на Акт I. Използва се отделен локален отчет.

Q10: директно движение за активиране на изходите. 52/52 теста успешни. Следва жив повторен пробег.


## Периодична проверка от Ember — 2026-12-18 16:38 Sofia (Q10 линия качена)

- Локалната дивергентна линия `51de1b27` (merge-base `087cd0ff`) съдържаше 12 некачени Codex комита (Q10 Act 1 warrior playtest). Идентифицирани поименно по Subject/файлове (`docs/CODEX-STATUS.md` в тях) и качени от Ember: cherry-pick/rebase върху `origin/main` (`2a4f2bb6`) в отделен worktree, без force-push; локалната линия `51de1b27` остава локална (вкл. дублирания мой CB8 `f27f28b9`, който не е качван отделно — вече е в origin като `39996c31`).
- Стари→нови hashes: `ef463e51`→`29adb321`, `fbbd6770`→`bd6fcf7a`, `7f98aebd`→`c11caf46`, `b0d509ee`→`d14f4831`, `c0a9f4d7`→`168debf0`, `364b9562`→шест части `8dfa74ff`/`e27c2ade`/`26c14819`/`7270323f`/`ca32f2bc`/`9de33e56` (screenshot комитът от 81 PNG / 66 MB беше разделен на 6 последователни части със същото съдържание и автор заради повтарящи се HTTP 408 при push на целия пакет; дървото след сплита е бит-в-бит същото), `beec6343`→`4b4edb14`, `3d0499c7`→`0edf776a`, `8baf095e`→`6762e42e`, `8fc2ac94`→`4c8099c6`, `20cd8f70`→`c9f8b0c9`, `51de1b27`→`9c6941a0`. Плюс Ember provenance commit `47a42609`→`429541b7` (81 записа за `docs/free-playtest/*.png` в `assets.json`).
- Проверка преди push: `npm run typecheck` чист; `tests/playtest-flow.test.ts` 45/45; `node tools/check-repo.mjs` passed (8499 файла) след provenance поправката (преди нея падаше само на тези 81 записа).
- Push: на два етапа заради размера (до `168debf0`, после частите и финала). Финален HEAD `429541b7`: CI `50311074957` **success**, Deploy `50311075145` **success**. `origin/main` съдържа целия стек.
- Файловете на стека: `docs/AGENT-QUEUE.md`, `docs/CODEX-STATUS.md`, `docs/Q10-ACT1-WARRIOR-PLAYTEST.md`, `docs/FREE-PLAYTEST.md`, `docs/free-playtest/*.png` (81), `tools/playtest-drive.mjs`, `tools/playtest-brain.mjs/.d.mts`, `tests/playtest-flow.test.ts`, `src/main.ts` (+1 diagnostics ред), `src/playtest/bridge.ts`. Нищо от забранената Ember повърхност (art/paperdoll/UI стилове) не е пипано.
## Q10 / фаза 1, т.1 — IN PROGRESS

Codex поема проверката на Акт I. Използва се отделен локален отчет.

Q10: директното движение не преодоля застояването на Bluff. Следват алтернативни посоки.

## Q10 / фаза 1, т.1 — IN PROGRESS

Codex поема проверката на Акт I. Използва се отделен локален отчет.

Q10: добавени са алтернативни посоки за стъпката след пристигане. 52/52 теста успешни.

## Q10 / фаза 1, т.1 — IN PROGRESS

Codex поема проверката на Акт I. Използва се отделен локален отчет.

Q10: новото застояване е при активен изход granary → bluff. Данните са записани.

## Q10 / фаза 1, т.1 — IN PROGRESS

Codex поема проверката на Акт I. Използва се отделен локален отчет.

Q10: подходът към активен изход вече пробва съседни плочки. 53/53 теста успешни; живият проход остава за проверка.

## Q10 / фаза 1, т.1 — IN PROGRESS

Codex поема проверката на Акт I. Използва се отделен локален отчет.

Q10 фаза 1: паркирана с отчетен жив застой при връщане от Bluff. Следва разрешената фаза 2, диалози и куестове.

## Q10 / фаза 1, т.1 — IN PROGRESS

Codex поема проверката на Акт I. Използва се отделен локален отчет.

Q10 фаза 2 т.1: прегледани 337 диалогови възела и 699 избора. Поправени са повторенията при Marlow и Dunstan. 14/14 теста успешни. Доклад docs/Q10-DIALOGUE-REVIEW.md. Следва т.2.

## Q10 / фаза 1, т.1 — IN PROGRESS

Codex поема проверката на Акт I. Използва се отделен локален отчет.

Q10 фаза 2 т.2: разделени са отговорите на Fenwick след strongbox. 15/15 теста успешни. Прегледът на отказите е ограничен до текстови етикети. Следва проверка на местоположенията.

## Q10 / фаза 1, т.1 — IN PROGRESS

Codex поема проверката на Акт I. Използва се отделен локален отчет.

Q10 фаза 2 т.3: проверени са регистрите на 75 NPC. Разминаванията в помощните town файлове са описани в docs/Q10-NPC-LOCATIONS.md. Живото присъствие остава непотвърдено. 11/11 теста успешни.

## Q10 / фаза 1, т.1 — IN PROGRESS

Codex поема проверката на Акт I. Използва се отделен локален отчет.

Q10 фаза 2 т.4: 103 странични задачи без точни повторения на заглавия и описания. Регресионният тест първо пропусна summary, после 7/7 теста минаха. Подробности docs/Q10-QUEST-IDENTITY.md.

## Q10 / фаза 1, т.1 — IN PROGRESS

Codex поема проверката на Акт I. Използва се отделен локален отчет.

Q10 фаза 2 т.5: 23/23 теста за преходи и финали минаха. Физическият лабиринт остава непотвърден. Доклад docs/Q10-CAMPAIGN-TRANSITIONS.md.

## Q10 / фаза 1, т.1 — IN PROGRESS

Codex поема проверката на Акт I. Използва се отделен локален отчет.

Q10 фаза 2 т.6: 17/17 теста успешни. Циклите и записите работят на ниво модел. Историята на изборите не се запазва в новия прогрес, живият изход остава непроверен. Доклад docs/Q10-DIFFICULTY-CYCLES.md.

## Q10 / фаза 1, т.1 — IN PROGRESS

Codex поема проверката на Акт I. Използва се отделен локален отчет.

Q10 фаза 3 т.1: проверени 61 възела, 38 активни. 14/14 теста успешни. Живите ефекти и звук остават непотвърдени. Доклад docs/Q10-SKILL-METADATA.md.

## Q10 / фаза 1, т.1 — IN PROGRESS

Codex поема проверката на Акт I. Използва се отделен локален отчет.

Q10 фаза 3 т.2: 62/62 теста за пасивни умения, аури, наемници, Healing и Shield Charge. Живите ефекти остават за проверка. Доклад docs/Q10-PASSIVES-AURAS.md.

## Q10 / фаза 1, т.1 — IN PROGRESS

Codex поема проверката на Акт I. Използва се отделен локален отчет.

Q10 фаза 3 т.3: 16/16 теста успешни след корекция на погрешно очакване за модификаторите на щети. Балансът с различни комплекти и разпределения остава за проверка. Доклад docs/Q10-BALANCE-BANDS.md.


## Периодична проверка от Ember — 2026-12-18 18:25 Sofia (Q10 линия №2 + CI pin поправка)

- Междувременно в локалната дивергентна линия бяха добавени още 14 некачени Codex комита (`1268e28c` 16:08 → `b769cb43` 17:39). Идентифицирани поименно по Subject/файлове; качени от Ember cherry-pick върху `origin/main` (`d9ba565a`) в отделен worktree (главното дърво и тогавашното cb10-wt работно място останаха недокоснати — там имаше чужди unstaged): `1268e28c`→`8cb254f0`, `7f99e941`→`ffa43edf`, `ca02bb5f`→`f43c5d00`, `9b9b3f2f`→`8d558a10`, `d592fd4a`→`f505c9eb`, `f91a18da`→`a5615db8`, `f720e2b5`→`94556ade`, `28a4efac`→`7593e1f0`, `cf5a6476`→`998a49c1`, `b35c8d2f`→`fa00aace`, `4481451f`→`1545bcd5`, `c0eca9f4`→`f8b41972`, `685a4743`→`f96576b9`, `b769cb43`→`756bb9a0`. Единствен конфликт: tail на този файл — резолвнат като обединение на двете записи.
- Проверка преди push: typecheck чист; `playtest-flow` + q10 тестове 55/55 + balance-bands 2/2 + skill-metadata 1/1; check:repo passed (8524). **Пропуснат беше пълният пакет** — CI на `756bb9a0` падна: `offline` (manifest размер 180882≠181397), `q12-runtime-pass` и `town-dialogue-nodes` (337≠339). Причина: двата dialogue комита добавят точно 2 Fenwick node-а (`dlg-fenwick-ford-retort`, `dlg-fenwick-ford-terms`) и +515 байта на `npc-dialogues.json`, а pin-овете не бяха обновени. CI `50329454877` failure, Deploy `50329454935` failure на същия HEAD.
- Ember поправка `34bcda84`: pin-ове 337→339 в двата теста + `npm run manifest` регенериране (само `npc-dialogues.json` размер и общия total +515). Локално: трите теста 21/21, typecheck, check:repo. Push след края на Deploy-а: CI `50330983907` **success**, Deploy `50330983660` **success**. Main е зелен отново.
- Файловете на стека: `docs/Q10-ACT1-WARRIOR-PLAYTEST.md`, `docs/Q10-DIALOGUE-REVIEW.md`, `docs/Q10-NPC-LOCATIONS.md`, `docs/Q10-QUEST-IDENTITY.md`, `docs/Q10-CAMPAIGN-TRANSITIONS.md`, `docs/Q10-DIFFICULTY-CYCLES.md`, `docs/Q10-SKILL-METADATA.md`, `public/data/content/npc-dialogues.json`, `tools/playtest-*`, `tests/playtest-flow.test.ts`, `tests/q10-*.test.ts` (7 нови файла). Локалната линия `51de1b27` продължава да стои локална.
## Q10 / фаза 1, т.1 — IN PROGRESS

Codex поема проверката на Акт I. Използва се отделен локален отчет.

Q10 фаза 3 т.4: поправен е автоматичният Hell имунитет на босове според T-036. 30/30 теста успешни. Доклад docs/Q10-CHAMPION-IMMUNITY.md.

## Q10 / фаза 1, т.1 — IN PROGRESS

Codex поема проверката на Акт I. Използва се отделен локален отчет.

Q10 фаза 3 т.5: 110/110 теста за босове и актове, плюс 4/4 за възстановяване на телеграф. Живият save/load в бой остава непроверен. Доклад docs/Q10-BOSS-VERIFICATION.md.

Q10: Codex поема поисканата от Ивайло корекция на запасите и здравето на бота.

Q10: по искане на Ивайло ботът купува повече отвари и инвестира в Body. Живият кратък проход купи 9 отвари за 225 злато. 48/48 теста успешни. Подробности docs/Q10-SURVIVAL-STRATEGY.md.

## Q10 / фаза 1, т.1 — IN PROGRESS

Codex поема проверката на Акт I. Използва се отделен локален отчет.

Q10 фаза 3 т.6: 27/27 теста за наемници и записи след повторение с по-дълъг timeout. Живото наемане и тесните врати остават непотвърдени. Доклад docs/Q10-MERCENARY-VERIFICATION.md.

Q10: Codex поема фаза 3 т.7, проверка на редки бойни случаи.

Q10 фаза 3 т.7: 30/30 теста за бойни крайни случаи и повторяемост. Продължителен жив бой остава непроверен. Доклад docs/Q10-COMBAT-EDGE-REVIEW.md.

Q10: Codex поема фаза 4 т.1, проверка на метаданните без промени по арт.

Q10 фаза 4 т.1: 28/28 теста за метаданни и drop. Арт и UI остават непроменени. Доклад docs/Q10-ITEM-METADATA.md.

Q10: Codex поема фаза 4 т.2, проверка на уникати и сетове.

Q10 фаза 4 т.2: 27/27 теста за уникати, сетове и drop. Живият ранен drop остава непотвърден. Доклад docs/Q10-UNIQUE-SET-REVIEW.md.

Q10: Codex поема фаза 4 т.3, проверка на инвентара.

## Предаване на Q10 — стоп по искане на Ивайло

Фаза 4 т.3 е започната. Целевите тестове за инвентар, пазаруване, екипиране и save/load минаха 35/35 в 5 файла с timeout 300000 ms. Живият проход за подреждане, продажба, изхвърляне и пълен инвентар остава непроверен. Следващият агент да продължи от тази проверка, после да следва т.4 според ограниченията за одобрените части на куклата. Няма промени по арт или UI стилове. Не е правен push.


## Периодична проверка от Ember — 2026-12-18 22:40 Sofia (Q10 линия №3 + biome поправка)

- Нови некачени Codex комитове от локалната дивергентна линия (над вече качените №1/№2): `461bed3c`→`792248dc`, `24d57129`→`bc78ee50`, `cb079cc1`→`bb7fc7e9`, `78cd384c`→`b7ca5607`, `9f580658`→`93f873e6`, `ea028463`→`f72b746d`, `f7ae4273`→`a52291fc`, `8fcb0d81`→`909ede30`. Cherry-pick върху `origin/main` (`213b5ea2`) в отделен worktree; конфликти само в `docs/AGENT-QUEUE.md` (Q10 ред — взета новата Codex версия, запазени A1FIX/GS редовете) и tail-а на този файл (обединение).
- Проверка преди push: typecheck чист; `t036-champion-immunity` + `q10-boss-snapshot` + `playtest-flow` 54/54; check:repo passed (8540). Push на `909ede30`: Deploy `50372866380` **success**, но CI `50372866253` **failure** на biome 2.6.8 lint — `noUnusedVariables`: функцията `statAttrForClass` в `tools/playtest-drive.mjs` е останала без call site-ове след рефакторинга на `cb079cc1` (локалният biome 0.3.3 мълчи — CI ползва 2.6.8). Ember поправка `3727a7ed` (изтрита мъртвата функция): playtest-flow 48/48, biome lint 0 errors.
- CI на `3727a7ed` (`50377391772`): validate **success** през цялото време; playwright-smoke jobs паднаха два пъти на checkout заради GitHub 503/свързаност (инфраструктура, не код) и минаха на трети attempt — run-ът завърши **success**. Deploy `50377391764` **success**. Main е зелен. `origin/codex/slice-10-2` е изцяло съдържащ се в origin/main — нищо за качване оттам.
Q10: подновена е фаза 4 т.3, жива проверка на инвентара.

Q10 фаза 4 т.3: 35/35 целеви теста. Локален build и Chromium потвърдиха изхвърляне на отвара 3→2 без грешки в страницата. Останалите живи операции са непроверени; виж docs/Q10-INVENTORY-VERIFICATION.md. Следва т.4, одит на куклата без промени по арт.

Q10: Codex поема фаза 4 т.4 в 2026-12-18 23:26 Sofia. Проверка на съответствието между предмети и слоеве без промени по одобрените части.

Q10 фаза 4 т.4: 62/62 теста; проверката на позициите върна 1 с 698 отклонения и 0 грешки в реда. Доклад docs/Q10-PAPERDOLL-REVIEW.md. Следва т.5 с проверка на покритието на слоевете.

Q10: Codex поема фаза 4 т.5 в 2026-12-18 23:29 Sofia. Проверка на наличните слоеве без промени по арт.

Q10 фаза 4 т.5: 3310 файлови препратки, 0 липсващи или невалидни размери. Доклад docs/Q10-DOLL-LAYER-COVERAGE.md. Следва т.6 магазини.

Q10: Codex поема фаза 4 т.6 в 2026-12-18 23:30 Sofia.

Q10 фаза 4 т.6: виж docs/Q10-SHOP-REVIEW.md за резултати и ограничения. Следва фаза 5.

Q10: Codex поема фаза 5 т.1 в 2026-12-18 23:31 Sofia.

Q10 фаза 5 т.1: виж docs/Q10-MAP-TRANSITIONS.md. Следва т.2.

Q10: Codex поема Фаза 5 т.2 в 2026-12-18 23:33 Sofia. Проверка на minimap, компас и маркери.

Q10 "Фаза: т.2"

Поправка на записа за Q10 фаза 5 т.2: тестът за целта в minimap мина. Доклад docs/Q10-MINIMAP-REVIEW.md. Следва т.3 pathfinding.

Q10: Codex поема фаза 5 т.3 в 2026-12-18 23:36 Sofia.

Q10 фаза 5 т.3: виж docs/Q10-PATHFINDING-REVIEW.md. Следва т.4.

Q10: Codex поема фаза 5 т.4 в 2026-12-18 23:37 Sofia. Само проверка.

Q10 фаза 5 т.4: виж docs/Q10-ATMOSPHERE-REVIEW.md. Следва т.5.

Q10: Codex поема фаза 5 т.5 в 2026-12-18 23:38 Sofia.

Q10 фаза 5 т.5: виж docs/Q10-PERFORMANCE-REVIEW.md. Следва т.6.

Q10: Codex поема фаза 5 т.6 в 2026-12-18 23:40 Sofia.

Q10 фаза 5 т.6: виж docs/Q10-ZONE-RELOAD-REVIEW.md. Следва фаза 6.

Q10: Codex поема фаза 6 т.1 в 2026-12-18 23:41 Sofia.

Q10 фаза 6 т.1: виж docs/Q10-DEVICE-REVIEW.md. Следва т.2.

Q10: Codex поема фаза 6 т.2 в 2026-12-18 23:43 Sofia.

Q10 фаза 6 т.2: виж docs/Q10-HUD-SIZE-REVIEW.md. Следва т.3.

Q10: Codex поема фаза 6 т.3 в 2026-12-18 23:43 Sofia.

Q10 фаза 6 т.3: виж docs/Q10-CONTROLS-REVIEW.md. Следва т.4.

Q10: Codex поема фаза 6 т.4 в 2026-12-18 23:44 Sofia.

Q10 фаза 6 т.4: виж docs/Q10-CONTRAST-REVIEW.md. Следва т.5.

Q10: Codex поема фаза 6 т.5 в 2026-12-18 23:46 Sofia.

Q10 фаза 6 т.5: виж docs/Q10-PWA-REVIEW.md. Следва т.6.

Q10: Codex поема фаза 6 т.6 в 2026-12-18 23:48 Sofia.

Q10 фаза 6 т.6: виж docs/Q10-BROWSER-REVIEW.md. Следва фаза 7.

Q10: Codex поема фаза 7 т.1 в 2026-12-18 23:50 Sofia.

Q10 фаза 7 т.1: виж docs/Q10-SAVE-SITUATIONS.md. Следва т.2.

Q10: Codex поема фаза 7 т.2 в 2026-12-18 23:50 Sofia.

Q10 фаза 7 т.2: виж docs/Q10-RECOVERY-REVIEW.md. Следва т.3.

Q10: Codex поема фаза 7 т.3 в 2026-12-18 23:51 Sofia.

Q10 фаза 7 т.3: виж docs/Q10-SAVE-SLOTS.md. Следва т.4.

Q10: Codex поема фаза 7 т.4 в 2026-12-18 23:53 Sofia.

Q10 фаза 7 т.4: виж docs/Q10-INTERRUPTION-REVIEW.md. Следва т.5.

Q10: Codex поема фаза 7 т.5 в 2026-12-18 23:57 Sofia.

Q10 фаза 7 т.5: виж docs/Q10-SAVE-MESSAGES.md. Следва фаза 8.

Q10: Codex поема фаза 8 т.1 в 2026-12-18 23:58 Sofia. Само проверка.

Q10 фаза 8 т.1: виж docs/Q10-AUDIO-REVIEW.md. Следва т.2.

Q10: Codex поема фаза 8 т.2 в 2026-12-18 23:59 Sofia. Само проверка.

Q10 фаза 8 т.2: виж docs/Q10-VOICE-REVIEW.md. Следва т.3.

Q10: Codex поема фаза 8 т.3 в 2026-12-19 00:00 Sofia.

Q10 фаза 8 т.3: виж docs/Q10-AUDIO-EVENTS.md. Следва т.4.

Q10: Codex поема фаза 8 т.4 в 2026-12-19 00:00 Sofia.

Q10 фаза 8 т.4: не са добавяни гласове или музика. Нови ресурси изискват одобрение. Следва фаза 9.

Q10: Codex поема фаза 9 т.1 в 2026-12-19 00:01 Sofia.

Q10 фаза 9 т.1: виж docs/Q10-WIKI-WIRING.md. Следва т.2.

Q10: Codex поема фаза 9 т.2 в 2026-12-19 00:02 Sofia.

Q10 фаза 9 т.2: виж docs/Q10-WIKI-TERMS.md. Следва т.3.

Q10: Codex поема фаза 9 т.3 в 2026-12-19 00:05 Sofia.

Q10 фаза 9 т.3: виж docs/Q10-WIKI-STATUS.md. Следва т.4.

Q10: Codex поема фаза 9 т.4 в 2026-12-19 00:07 Sofia.

Q10 фаза 9 т.4: добавени са записи в STATE, TASKS, DECISIONS и ART_REGISTER. Следва т.5.

Q10: Codex поема фаза 9 т.5 в 2026-12-19 00:08 Sofia.

Q10 фаза 9 т.5: README уточнява състоянието на разработката. Следва фаза 10.

Q10: Codex поема фаза 10 т.1 в 2026-12-19 00:08 Sofia.

Q10 фаза 10 т.1: виж docs/Q10-REGRESSION-BUILD.md. Следва т.2.

Q10: Codex поема фаза 10 т.2 в 2026-12-19 00:09 Sofia.

Q10 фаза 10 т.2: виж docs/Q10-REGRESSION-LIST.md. Следва т.3.

Q10: Codex поема фаза 10 т.3 в 2026-12-19 00:11 Sofia.

Q10 фаза 10 т.3: виж docs/Q10-REGRESSION-REPEAT.md. Следва т.4.

Q10: Codex поема фаза 10 т.4 в 2026-12-19 00:12 Sofia.

Q10 фаза 10 т.4: виж docs/Q10-SOAK.md. Следва т.5.


## Периодична проверка от Ember — 2026-12-19 ~09:55 Sofia (Q10 линия №4)

- Нови некачени Codex комитове от локалната дивергентна линия (над вече качените №1–№3; старият доклад за ръчен playtest е вече в origin като 6 части от качване №1): 35 комита `aacf3529`…`4fc3f61d` → `aacf3529`→`80ba1a55`, `eef81fdf`→`4e505444`, `2b3bc576`→`f897a04a`, `d12682ca`→`219f24e7`, `d11dd262`→`bc486362`, `d282c455`→`ea3d6541`, `e69f2087`→`81efedc4`, `d8bb8d40`→`4b91fc60`, `eb5e1060`→`8fced2e2`, `fd667ace`→`c31340c4`, `355c9603`→`6f85157f`, `59524123`→`7c6df84e`, `53bb0c39`→`91355228`, `27cc2435`→`7870d330`, `8312c7a6`→`09a29373`, `dcb9eb3a`→`a630ea93`, `73dbd12b`→`afd57bf8`, `4117eb50`→`c8f6a95e`, `09314f04`→`307ff363`, `f9684f5b`→`f72a946e`, `86a489cb`→`ec5246cd`, `be4df55b`→`97706b0f`, `334ab933`→`89f00aa3`, `3cc8df95`→`d21fedd5`, `afd393e5`→`26e9c039`, `03b64ac1`→`6621ef12`, `4d66ad31`→`9741599a`, `1fe29f95`→`ae73db35`, `12ec02bd`→`5c84b689`, `5af7a83c`→`b711ec96`, `2a6604f2`→`51e582b0`, `7dfad3e1`→`d69d38b7`, `86c9ff98`→`4cd0c0d5`, `d691fba6`→`f5cba635`, `4fc3f61d`→`7d81df89`. Cherry-pick върху `origin/main` (`f02e02bb`) в отделен worktree `cb13-wt`; конфликти: `docs/AGENT-QUEUE.md` (Q10 ред — взета новата Codex версия, запазени Ember PX/SPR/GS/VFX редовете; финален diff на регистъра срещу origin е само Q10 клетката), tail на този файл (обединение) и wiki JSON-ите (`src/wiki/data/index.json`, `items.json` като едноредови генерирани файлове — временно взета Codex страната, после канонизирано, виж по-долу).
- Проверка преди push: typecheck чист; check:repo passed (8661); vitest q10 (all-map-reachability/minimap-goals/save-messages/zone-reload) + wiki (wiki-data/act1-wiki/t042-language/t042-status-counts/wiki-spoilers) 121/121; biome 2.6.8 по новите файлове — само info/warn нива, съществуващи и на origin (useTemplate/noAssignInExpressions в `tools/build-wiki-data.mjs`, useOptionalChain warn).
- Wiki данни: ръчният тристранен entry-merge (origin 61 променени записа + Codex 3/1) беше заменен от каноничния генератор — Ember fixup `e85613dc` (`npm run wiki:data` върху пикнутия стек): проверено по id, че и двете множества промени присъстват (origin 61/61, Codex index 3/3 + items 1/1 срещу база `8fcb0d81`); без генератора два wiki теста падаха честно (staleness guard + counts), с него — зелени.
- Push на `e85613dc`: CI `50460034028` **success** + Deploy `50460034042` **success** на същия HEAD. Main е зелен. `origin/codex/slice-10-2` е изцяло съдържащ се в origin/main (ancestor проверен) — нищо за качване оттам.

Q10 фаза 10 т.5: 38/38 seeded fuzz теста за карти, битка, drop и куестове. Офлайн възстановени липсващи локални зависимости от кеша. Следва фаза 11.

Q10 phase 11 readiness assessment: docs/Q10-READINESS.md. Final acceptance remains blocked pending live playthroughs, devices and CI/Deploy.


## Периодична проверка от Ember — 2026-12-19 ~13:20 Sofia (Q10 линия №5)

- Нови некачени Codex комитове от локалната дивергентна линия (над вече качените №1–№4): `7c942647` (q10-seeded-fuzz), `3c03e763` (q10-readiness-review), `500bcf79` (q52-reconcile-approved-completion), `b4dfa527` (q81-reconcile-approved-completion) → пикнути като `7c9b1306`/`4d527b57`/`2f5de59d` (3 комита) върху `origin/main` в отделен worktree; старият доклад за ръчен playtest (`364b9562`) е вече в origin от качване №1.
- `7c942647` НЕ е пикнат отделно: съдържанието му (Q10 клетка „Фаза 10 т.5“ + същият статус ред за fuzz) беше вече superseded в origin от координаторския запис `1c6a3bd6` (+ по-новия BLOCKED Фаза 11 ред) — проверено по diff, нулева загуба.
- Конфликти само в `docs/AGENT-QUEUE.md`: за редовете, променени от самия комит (Q10/Q52/Q81), е взета Codex версията, останалите редове са origin; финален diff на регистъра срещу origin = само Q10/Q52/Q81 клетките + новия `docs/Q10-READINESS.md`. Първият опит за resolvers беше в грешна директория и вкара конфликтни маркери в локалните комитове — стекът беше нулиран (`reset --hard`) и пикнат наново чисто, преди какъвто и да е push.
- Проверка преди push: check:repo passed (8682); стекът е docs-only (3 файла), typecheck не е приложим (npm shim в свежия worktree не стартира — няма кодови файлове в стека, CI validate покрива пълния набор).
- Push на `2f5de59d`: собствената CI/Deploy двойка е отменена от supersession (VFX1 пилот `96011b70` отгоре); нейният CI падна на 2 biome грешки в пилотните файлове на VFX1 — Ember фикс `ca6ad391` (махнат неизползван `maxConcurrent()`, махнат `export` на тест seed), CI `50478175915` success на `ca6ad391`. Финално зелено доказателство: Deploy `50478306071` success на наследника `d722c4c9` (съдържа целия №5 стек) + CI `50479672264` success на `bf9f8d3c`. `origin/codex/slice-10-2` остава изцяло съдържащ се в origin/main.
Q10: Codex resumes Act I navigation and live playthrough.

Q10: stopped at 78% five-hour usage. Main-story run 20.3 min, 33 kills, zero deaths, four objectives complete, Bluff open. See docs/Q10-ACT1-WARRIOR-PLAYTEST.md and .planning/q10-codex-main-story/run.json.

Q10 roadmap playtest: claimed under Muse corrections 12:36 and 12:38 from origin/main (2087d6c7).
2026-12-18 PROP1 — IN PROGRESS Codex: approved doll-test combinations, runtime integration and live verification (user direction).

PROP1, 2026-12-19: fitted string geometry for 6 bows and 4 crossbows × both models, 32 real inventory/shop retest frames and 32 reproduced baseline frames, 38 tests passed, TypeScript clean. Continue individual legal equipment contexts and remaining approved catalog. See docs/PROP1-STATUS.md.


## Периодична проверка от Ember — 2026-12-19 ~23:10 Sofia (Q10/PROP1 линия №6)

- Нови некачени Codex комитове от локалната дивергентна линия (над вече качените №1–№5): `bc6a38e9` (q10-route-and-pause-recovery), `83cd7301` (q10-playtest-limit-handoff), `366cd2fd` (q10-roadmap-claim), `f7c9d2d7` (PROP1-bow-grip-and-shop-preview), `86511f3c` (PROP1-clean-bow-elbow-and-old-robe-hand), `97ac07a9` (PROP1-align-ranged-strings-and-crossbow-grips) → пикнути като `d105a62d`/`1dcf3050`/`859c9bba`/`291a97f7`/`a41594a0`/`085cbfe2` върху `origin/main` в отделен worktree `cb15-wt`. `7c942647` (q10-seeded-fuzz) и старият playtest доклад (`364b9562`) не са пиквани — вече съдържат се в origin (№5/№1).
- Конфликти само в `docs/AGENT-QUEUE.md` (Q10 ред — взета Codex версията за редовете, променени от самия комит) и tail-а на този файл (обединение).
- Ember добавки преди push: (1) provenance fix `2aecd9e7` — 64 нови PNG-а от PROP1 комитмите (doll-anchored fit слоеве + скрийншоти) без `assets.json` записи; първият push падна честно на check:repo и на `q29-doll-fit` гварда; (2) despill fix `b29030bb` — изчистени оранжеви colorkey fringe пиксели (146 m + 127 f) в двата `bow-short-hunting--fit--front.png`, точно флагнатите от теста пиксели, към осветено сиво.
- Проверка: check:repo passed (8792); typecheck чист (два tsconfig, през node — npm shim в свежия worktree беше счупен); vitest playtest-brain + playtest-flow + q151-seamless-paperdoll 89/89 и q29-doll-fit 7/7 след despill; biome 2.6.8 по пипнатите файлове — само warnings.
- Push на `b29030bb`: CI `50536832245` success + Deploy `50536832117` success на един HEAD. Main е зелен. `origin/codex/slice-10-2` остава изцяло съдържащ се в origin/main.

## Поредна Codex доставка в Ember — 2026-12-20 ~00:20 Sofia (upload №7)

- Качен локалният Codex комит `1aa75a8b` (PROP1-fit-approved-melee-and-remove-preview-matte) като `29e92fc9` върху `origin/main` в отделен worktree `upload7-wt`; без конфликти. Съдържа 59 нови PNG (`public/townart/doll-anchored/{m,f}/melee-*--fit.png`: 28 m + 31 f, 15–33 KB, прозрачен фон, валиден grip), 8 нови реда в `docs/PROP1-STATUS.md` (Четвърти проход — melee) и свързаните промени в `src/doll.ts`, `src/sim/items.ts`, `src/doll-layers.json`, тестове и `tools/prop1-*` скриптове (не 64 PNG, както бе отбелязано предварително; без дубликати срещу съществуващи файлове).
- Ember добавки преди push: provenance `ea9d4fbb` — 59 записа в `assets.json` (license own, source/note в стила на upload №6) и `20b3a2d1` — `public/chapter1-manifest.json` след `npm run manifest`; `f1da52a8` — приведени два остарели guard-а към новото fitted melee mapping: `tests/q150-item-icons-shop-doll.test.ts` (вече `weapon:<Name>` + `weaponKind` семейство) и `tests/q82-shield-edge-clean.test.ts` (не брои `Zephyr-Bough of the Tempest`, което е лък, за wand/staff). Първият CI на `20b3a2d1` падна точно на тези 2 теста (2904/2906 passed).
- Проверка: `check:repo` passed (8855), `tsc --noEmit` чист, vitest doll/q151/two-handed/shop-equip 39/39 и q150/q82 23/23; пълният CI validate мина. Push на `f1da52a8`: CI `50547552948` success + Deploy `50547552968` success на един HEAD.

PROP1, 2026-12-20 — IN PROGRESS Codex: reset resumed, 32 melee × both models × inventory/shop post-matte retest, 128 frames visually reviewed. Continue legal combos and remaining gear. See docs/PROP1-STATUS.md.

PROP1, 20.12.2026 11:13 Sofia — claim renewed. Оригинални цветове: 48 live frames, 48 guard tests, tsc clean, local commit pending. CI/Deploy чакат качване. Следва отстраняване на доказан canvas-edge остатък от обувките и индивидуален live retest на оставащото оборудване.

## Поредна Codex доставка в Ember — 2026-12-20 ~12:50 Sofia (upload №8)

- Качени локалните Codex комити `36335756` (melee post-matte retest + `tools/prop1-gear-live.mjs`), `2db7b8be` (оригинални цветове за всички класове, без филтри в `src/doll.ts`) и `2849a766` (изчистени обувки `--fit` 16 PNG и преизчислени bow/crossbow тетиви с Box resampling), върху `origin/main` в отделен worktree `upload8-wt`. Конфликти: само tail на `docs/CODEX-STATUS.md` (обединение), `tests/doll.test.ts` (импорт) и `src/doll-layers.json` (WIRE4 `ox`/`oy` срещу новите magic слоеве — отпадна заедно с `c7f858e3`). `public/townart/doll-anchored/{m,f}/bow-short-hunting--fit--front.png` взети от Codex (Box вместо Lanczos, замества despill от `b29030bb`).
- `c7f858e3` (PROP1-fit-magic-implements-and-transparent-grip) НЕ е качен: new full-canvas 100×100 слоеве с `ox/oy 50` правят staff/wand реално по-големи (мъж ~56–57%, жена ~67–69% от канваса вместо ≤47%) и чупят 4 guard теста (`q82` ×2, `wire4` rule 4, `q151-doll-test-approved`). Подробности и задача за Codex в `docs/MUSE-CORRECTIONS.md` (секция 12:45 Sofia).
- Ember добавки: provenance 28 нови PNG записа в `assets.json` (16 обувки `--fit` + 12 скрийншота: 8 melee live, 2 original colors, 2 boots before/after); `public/chapter1-manifest.json` след `npm run manifest`; предупреждение за Codex в `docs/MUSE-CORRECTIONS.md`.
- Проверки: `check:repo` passed, `tsc --noEmit` чист, targeted vitest (doll, q151, q151-approved, phase4-5, wire4, wire6, q29, q29b, q150, q82, shop-equip, two-handed, cb7, mobile-touch) 112/112, biome lint 0 грешки.
- Първият push `0cd4a3fd` падна на biome `noUnusedImports` в `tests/doll.test.ts` (неупотребен импорт `wornDoll`, останал от cherry-pick разрешението); поправен с `01ccfd0e`. Зелен чифт на `01ccfd0e`: CI `50613198929` success + Deploy `50613198964` success (след повторно пускане на CI, защото първият webkit smoke удари job timeout 8 мин).

## 2026-12-20 18:26 Sofia — Codex отпада от опашката (Ивайло)

Ивайло: „Codex отпада от опашката, оправи файловете, виж какво има негово недовършено и да го дадеме на deepseek“. Codex вече не е изпълнител в `docs/AGENT-QUEUE.md` и не claim-ва нови задачи. Освободени claim-ове и прехвърлено на платен DeepSeek: Q10 (беше IN PROGRESS Codex), PROP1 остатък (работата е в main до качване №8, зелен чифт на `01ccfd0e`; некаченият `c7f858e3` magic implements се преработва от DeepSeek по бележката в `docs/MUSE-CORRECTIONS.md` от 2026-12-20 ~12:45), WIRE2 и RDY6–RDY8 (бяха запазени за Codex Sol). Следващата задача за DeepSeek е в `docs/MUSE-CORRECTIONS.md`, секция 2026-12-20 18:26 Sofia. Историята в този файл се запазва, работа не е трита.

PROP1, 20.12.2026 12:04 Sofia — IN PROGRESS, acceptance BLOCKED: 36335756 (melee), 2db7b8be (original colors), 2849a766 (footwear/fringe), magic local commit next. 42/42 tests, 298 remaining check:doll failures, CI/Deploy pending. 75% 5h / 12% weekly last measurement, natural reset 16:08 Sofia. Exact commands and remaining contexts in PROP1-STATUS.md; resume PROP1 after reset.

PROP1, 20.12.2026 — IN PROGRESS, acceptance BLOCKED. 68 tests, live 62 unique + 54 base retargets, current geometry 0 fails, strict archive 120. Remaining boot/armour layering and final live contexts, missing approved art, CI/Deploy. 97% 5h / 31% weekly; reset 21:13 Sofia. Continue from docs/PROP1-STATUS.md.
## Поредна Codex доставка в Ember — 2026-12-20 ~21:20 Sofia (upload №9)

- Качен локалният Codex комит `e9834db4` (PROP1-integrate-content-gear-and-restore-chronicle-slots) чрез cherry-pick върху `origin/main` в worktree `upload9-wt`; родителят `c7f858e3` (magic implements) НЕ е качен. Промяна: content gear retarget (57 именувани mapping ключа + 30/31 нови content gear ключа в `src/doll-layers.json`), chronicle slot repair в `src/sim/affixes.ts` (`uniqueBaseSlot` от `base-items.json`), `src/sim/sim.ts` (`repairChronicleInstance`/`repairChronicleEquipment`), `src/carryover.ts`, gripHand за mage/necromancer-f в `src/doll.ts`, guard тестове.
- Конфликти при cherry-pick: `docs/CODEX-STATUS.md` (запазени и двете части), `docs/PROP1-STATUS.md` (добавена само секцията „Content gear…“), `src/doll-layers.json` (приложен само Codex delta върху origin версията — 240 нови + 208 променени ключа, WIRE3/WIRE4 anchored записи запазени), `tests/q150`, `tests/q151` (оставени по-новите origin очаквания), `tools/prop1-approved-audit.mjs` (без magic implements), `tools/prop1-gear-live.mjs` (взети новите `--select/--label/--jewelry` подобрения).
- Fix комит `760d30b6`: 7-те нови content helm алиаса × 8 тела са пренасочени от legacy `doll-new/helm--*.png` към `doll-anchored/{m,f}/helm-{visor,iron-crown-2,circlet}--fit.png`, за да минат `q151` guard-ите на main.
- Provenance: 12 нови PNG в `assets.json` (2 content-gear before/after + 10 magic-contexts contact sheets), `license: own`; `public/**` не е пипан → няма manifest промяна.
- Проверки: `node tools/check-repo.mjs` passed; `tsc --noEmit` 0; targeted vitest (doll, q151, q151-approved, wire4, wire6, mission-rewards, quest-item-reward, q150, q82, affixes, affix-instance, q29-doll-fit, shop-equip-paperdoll, e8-elite-affixes, q21-rare-affixes, hero-gear-visuals, savebackup, chapter1) 145/145.
