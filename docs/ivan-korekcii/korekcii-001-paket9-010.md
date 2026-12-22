> **КОРЕКЦИЯ — пакет КОРЕКЦИИ, задача 1 (2026-12-22).** Канонът е решен от Ивайло: канон = данните — **Vesperion е Act 3, Ashkarath е Act 4**. Този файл е коригирана версия на `thornvael-paket9/paket9-010.md`; оригиналът не е презаписан. Променени са само местата с обратния акт (таблица в korekcii-001.md). Исторически цитати на старата размяна, където са оставени за проследимост, са история, не канон. Механизмите (3 светини при Vesperion, „Пепелен печат“ при Ashkarath) остават при същите босове; менят се само актовете/зоните.

# Thornvael пакет 9 — задача 10: Маркетинг честност одит на пакет 8 (коригирани текстове)

- Дата: 2026-12-22
- HEAD: 9d1896a (референтен; одитът е само върху текстове от пакет 8, repo не е отваряно)
- Статус: ЧЕРНОВА ЗА ОДОБРЕНИЕ. **Нищо не се публикува** — това е само доклад с корекции за одобрение. Без GitHub/push, пароли, лични данни, платено Patreon съдържание. Решенията 9/9 ДА не се пререшават.

## Направено / липсва / чака решение

- **Направено:** прочетени са маркетинг докладите от блок F на пакет 8 — `paket8-101.md` … `paket8-110.md`, `paket8-117.md`, `paket8-118.md` — и са сверени срещу правилото: **новите системи са проектирани, не имплементирани**. Търсени са: твърдения, които звучат като съществуващи функции/играемост/публикуване; линкове към играта; грешни числа (Act 1 трябва да е 11 главни + 13 странични); Vesperion/Ashkarath актове (верно по `paket8-038.md`: **Vesperion — Act 3, Ashkarath — Act 4**; задача 117 е сгрешена). За всяко намерено място е даден коригиран текст (преди/след). Където текстът е честен, това е отбелязано изрично.
- **Липсва:** нищо от задачата. Не е проверявано дали някоя от новите системи междувременно е имплементирана в build — одитът приема зададеното състояние „проектирани, не имплементирани“ и не твърди нищо за текущ build извън HEAD 9d1896a като референция.
- **Чака решение:** одобрение на коригираните текстове по-долу; дали store описанието (106) и wiki страниците (105) се държат изцяло до имплементация (препоръката тук) или се публикува орязана честна версия; пренасочване на слуховете 117-11 и 117-15 към верните актове (това се припокрива със задача 1 от пакет 9 — тук е дадена маркетинговата корекция, задача 1 дава пълната сверка).

## Проверено / непроверено (честно)

- **Проверено:** пълният текст на `paket8-101.md`–`paket8-110.md`, `paket8-117.md`, `paket8-118.md`, включително публикуемите EN текстове вътре в тях (не само служебните шапки), и сверката за Vesperion/Ashkarath/Gorrathul срещу `paket8-038.md` (таблицата на тайните босове: Vesperion — Act 4, Ashkarath — Act 3, Gorrathul — без подсказки, докато 4698 HP не се прескалира).
- **Непроверено:** маркетинг текстове извън изброените файлове (блок F на пакет 8 извън 101–110/117/118, пакети 5–7) не са одитирани тук; имплементационното състояние на системите в какъвто и да е build не е проверявано; live scale не е проверяван. Числата 50 заклинания / 61 skill node-а / 26 от 38 не-castable са взети от самите пакет-8 доклади като техни твърдения и тук се проверява само как са поднесени, не дали са верни спрямо играта.

## Разлика спрямо пакети 5–8

Пакети 5–7 са писали маркетинг чернови с честни шапки („нищо не е публикувано, без линк, без playable твърдение“), а пакет 8, блок F е добавил изрични рамки „design decision / specification, not finished systems“ и работни таблици [ИГРА]/[ДИЗАЙН]. Това е реално подобрение и тук се потвърждава. Следващото ниво в тази задача е друго: **одит на самия публикуем текст, откъснат от служебната му шапка** — защото читателят на store страница, wiki, пост или трейлър не вижда шапката на доклада. Находката е, че шапките на пакет 8 са честни навсякъде, но вътре в публикуемите текстове на 105, 106, 108 и 118 новите системи са написани в сегашно време като работещи функции, а в 117 актовете на двама босове са разменени. Корекциите по-долу затварят точно тази пролука, без да се пренаписва тонът на текстовете.

## Общи находки (важат за всички одитирани файлове)

1. **Линкове към играта: няма.** В нито един от 101–110, 117, 118 няма URL, линк към играта, дата на излизане, цена, платформи, „play now / wishlist / out now“ или обещание за достъп/награди. Това е честно и се запазва.
2. **Act 1 числата са верни навсякъде, където се срещат:** 11 главни + 13 странични куеста (102 пост 10; 103 key facts; 105 link map; 106 short/long/bullets и таблиците; 107 съвет 47; 108 Mission Gold; 109 въпроси 14, 27; 118 §3). Грешно Act 1 число не е намерено. Единствената числова бележка е за 50/61/26-от-38 в 106 — виж там.
3. **Шапките са честни навсякъде.** Всеки доклад казва „чернова за одобрение, нищо не е публикувано/вкарано, системите са дизайн“. Проблемът не е в шапките, а в публикуемия текст под тях при част от файловете.
4. **Vesperion/Ashkarath:** срещат се само в 117 и там актовете са разменени спрямо 038 (Vesperion е сложен в Act 3, Ashkarath — в Act 4; вярно е обратното). В 101–110 и 118 двамата не се споменават — там грешка няма.
5. **Gorrathul:** споменат е само в 117-06, където слухът намеква за втори скрит противник около него. По 038 Gorrathul е извън скалата (4698 HP) и „не се подсказва, докато не е скалиран“ — слухът противоречи на това. Корекция по-долу.

## Одит по файл, с коригирани текстове (преди/след)

### `paket8-101.md` — Patreon devlog, решения 9/9 (3 чернови): ЧЕСТЕН, с две дребни поправки

Трите devlog-а изрично казват „design decisions and specifications… not finished systems sitting in the game today“, без линк, дата, цена или playable твърдение. Това е честно. Две места звучат по-готово, отколкото са, ако се четат откъснато:

**101-А. Devlog 2, Family loot tables — сегашно време за проектирана система.**

- Преди: „Family loot tables tie drops to the kind of enemy that carried them. Hunt a family, learn its table, and a route through the world becomes a decision instead of a dice roll.“
- След: „Family loot tables are designed to tie drops to the kind of enemy that carried them. The intent: hunt a family, learn its table, and a route through the world becomes a decision instead of a dice roll. The tables themselves are specification and balance work still ahead of us.“

**101-Б. Devlog 2, Fragments — „gives the game“ звучи като вградена валута.**

- Преди: „A second currency, fragments, gives the game a slower account alongside the fast one…“
- След: „A second currency, fragments, is designed to give the game a slower account alongside the fast one…“ (останалата част на абзаца вече честно казва, че източниците/разходите са предстояща спецификация — запазва се.)

Devlog 1 и Devlog 3 са честни без поправки: „Yes to…“ списъкът е веднага последван от изричното „not finished systems“, а режимите и достъпността са наречени „approved design, not finished features“.

### `paket8-102.md` — Кратки постове, нови системи (10): ЧЕСТЕН по рамка, три поста за поправка

Всеки пост носи „approved design / design decision“ в самия публикуем текст, а честните бележки под постовете не се публикуват — рамката оцелява и без тях. Три места обаче обещават повече:

**102-А. Пост 2 (family loot tables) — императив към играча за несъществуваща система.**

- Преди: „Decision made: family loot tables, so what drops depends on what kind of enemy carried it. Hunt a family, learn its table, plan the route.“
- След: „Decision made: family loot tables, so what drops will depend on what kind of enemy carried it. The design intent: hunt a family, learn its table, plan the route. Specification first, balance after.“

**102-Б. Пост 7 (filter/sort) — „Find the potion before the boss finds you“ звучи като готово UI.**

- Преди: „Filter. Sort. Find the potion before the boss finds you. Inventory filter and sort: approved, specified, and long overdue in any game with this much loot.“
- След: „Filter. Sort. Find the potion before the boss finds you — that is the design we approved for the inventory. Filter and sort are specification now, not a finished screen yet.“

**102-В. Пост 10 (Act 1 gold) — „all of them priced“ твърди готови цени/награди.**

- Преди: „Design decision: Act 1 missions pay gold. In a game where gold is wages, potions and resurrections, that changes how every contract in Act 1 breathes — 11 main quests, 13 side quests, all of them priced.“
- След: „Design decision: Act 1 missions will pay gold. In a game where gold is wages, potions and resurrections, that changes how every contract in Act 1 breathes — 11 main quests, 13 side quests. The amounts are balance work, not announced numbers.“

Постове 1, 3, 4, 5, 6, 8, 9 са честни: всеки казва „approved design / specification“ в публикуемия текст и никой не обещава достъп, награда или дата. Числото 11+13 в пост 10 е вярно.

### `paket8-103.md` — Press kit, нови системи: ЧЕСТЕН

Press kit-ът е най-честният файл в блока: има публичен раздел „Approved design decisions (22 December) — specification, not finished systems“ и публичен раздел „What is NOT claimed“ (без дата/цена/платформи, играта не се представя като публично играема/публикувана, без линк). Act 1 = 11+13 е вярно; четирите акта, четирите класа и един наемник наведнъж са поднесени като факти за играта, не за новите системи. Една дребна поправка за откъснато четене:

**103-А. Раздел „Modes (approved design)“ — заглавието носи честността, редовете под него са в сегашно време.**

- Преди: „- **Hardcore** — a death ends the account. - **Solo** — one hero, no hired company… - **Speedrun** — the ledger read against a clock; timer rules to be specified.“
- След: „- **Hardcore (approved design, not yet a finished mode)** — a death is designed to end the account. - **Solo (approved design)** — one hero, no hired company, in a game built around mercenaries. - **Speedrun (approved design)** — the ledger read against a clock; timer rules to be specified.“

Останалото в 103 не се пипа. Контактът е placeholder, визуалите са списък с изисквания без прикачени mock-ове — честно.

### `paket8-104.md` — Трейлър сценарий 60s (режими/seed/фрагменти): ЧЕСТЕН като сценарий, с условие за откъс

Сценарият изрично е „за след имплементация“, кадрите са маркирани [СЕГА]/[СЛЕД], има чеклист „какво трябва да е готово, преди снимане“ и забрана за „play now / wishlist / out now“, линк и дата. Като вътрешен документ е честен. Рискът е, че самият трейлър, ако се снима/изреже преди системите да работят, твърди обратното с кадри и voiceover. Две поправки:

**104-А. Екранните карти и VO твърдят детерминизъм на seed, който не е проверен.**

- Преди: кадър 0:16–0:19 „SAME SEED.“ + VO „Now deal it again.“; финален кадър „SHARE THE SEED.“ / VO „Deal your road. Share the deal.“
- След (ако трейлърът се ползва преди проверен детерминизъм): картите стават „ONE SEED. ONE ROAD.“ и финалът остава само „THORNVAEL“; VO редът „Deal your road. Share the deal.“ отпада. Ако трейлърът се снима след имплементация и проверен seed, оригиналът се запазва — чеклистът в самия 104 вече изисква точно тази проверка и тук само се потвърждава като задължителна, не пожелателна.

**104-Б. 15-секундният вариант няма маркер [СЛЕД] в самия си текст.**

- Преди: „15-секунден вариант само с един режим (hardcore)… 0:11 смърт със записан убиец, 0:14 лого.“
- След: същият текст с добавено изречение: „Същото условие като 60s версията: не се снима и не се публикува, преди hardcore режимът и записът на убиеца да работят в одобрен за показване build.“

### `paket8-105.md` — Wiki страници (фрагменти/loot/seed/режими): НЕЧЕСТЕН за публикуване в този вид — поправките са задължителни

Докладът честно казва, че страниците са чернови със статус „design — not yet in a verified build“ и не бива да се публикуват така. Но самият чернов EN текст на страниците е написан в сегашно време като работеща игра и статус редът е само в шаблона, не във всяка страница. Ако някоя страница се копира без шаблона, тя твърди съществуващи функции. Корекции:

**105-А. Всяка страница получава статус ред най-отгоре, не само шаблонът.**

- Преди: страниците започват направо с текста, напр. „> Thornvael can be played under different rules…“
- След: всяка страница започва с „> Status: design approved 2026-12-22 — this system is designed, not yet in a verified build. This page is a draft and will be rewritten against the build before it is treated as fact.“ и чак тогава текстът. (Формулировката е ЧЕРНОВА ЗА ОДОБРЕНИЕ.)

**105-Б. Game modes hub — сегашно време.**

- Преди: „Thornvael can be played under different rules. The standard game is one hero and one hired mercenary at a time, with death recorded in the ledger. Three additional modes change the bargain: Hardcore, Solo, and Speedrun.“
- След: „Thornvael is designed to be played under different rules. The standard game is one hero and one hired mercenary at a time. Three additional modes are approved design and change the bargain on paper: Hardcore, Solo, and Speedrun. None of the three is presented here as a finished, playable mode yet; death recording the killer is likewise approved design, not a verified feature.“

**105-В. Fragments страница — „Gold is earned… including Act 1 missions“ твърди готово злато от мисии.**

- Преди: „Fragments are a second currency beside gold. Gold is earned from quests — including Act 1 missions — and contracts, and pays for gear, potions and survival.“
- След: „Fragments are designed as a second currency beside gold. By approved design, gold is to be earned from quests — including Act 1 missions — and contracts, and to pay for gear, potions and survival. Sources, sinks and amounts for fragments are specification and balance work; the tables below stay empty until they exist.“

**105-Г. Loot by family — „generated from game data, so they cannot drift“ обещава несъществуващ pipeline.**

- Преди: „…the tables themselves live under Loot by family and are generated from game data, so they cannot drift from the build they describe.“
- След: „…the tables themselves will live under Loot by family. Until family tables exist in game data and this page is checked against a named build, no table here should be quoted as fact.“

**105-Д. Seeds страница — споделянето е поднесено като работещо.**

- Преди: „Choosing a seed means choosing that deal on purpose; sharing a seed means another player can be dealt the same one.“
- След: „Choosing a seed is designed to mean choosing that deal on purpose; sharing a seed is designed to let another player be dealt the same one. What a seed fixes, and whether the same seed reliably deals the same road, must be verified in a build before this page states it as fact.“

Входните условия за публикуване в края на 105 са честни и се запазват изцяло. Act 1 = 11+13 в link map-а е вярно.

### `paket8-106.md` — Store описание, новите системи: НАЙ-РИСКОВ файл — публикуемият текст твърди готова игра

Шапката и работната таблица [ИГРА]/[ДИЗАЙН] са честни и изрично казват описанието да не се публикува, докато [ДИЗАЙН] чертите не са имплементирани. Но самото short/long описание и bullet-ите — текстът, който би отишъл на store страница — са написани изцяло като за готова игра, без нито една дума „design“ вътре. Ако някой копира само описанието, честността на доклада изчезва. Има два честни пътя; препоръчва се първият:

**Път 1 (препоръчан): описанието се държи изцяло до имплементация.** Тогава корекция на текста не трябва — трябва само правилото от самия 106 да се спази буквално: нито един [ДИЗАЙН] ред не влиза в публикуван текст като твърдение за готова игра.

**Път 2: ако екипът иска store текст преди имплементация, публикуемата версия е следната орязана честна версия (ЧЕРНОВА ЗА ОДОБРЕНИЕ):**

- Преди (short, абзац 2–3): „Loot follows the creature that dropped it: every enemy family has its own table, and what the thorns take, they sometimes leave behind as fragments, a second currency beside gold. Then deal the road again, your way. Choose a seed and share the exact deal with another player. Play Hardcore, where one life is all the ledger allows. Play Solo, with no hired sword to blame. Or play Speedrun, against the clock.“
- След: „Approved design, in development and not presented here as finished features: loot tied to enemy families, a fragment currency beside gold, choosing and sharing a seed, and Hardcore, Solo and Speedrun modes. These systems are designed and specified; they will be described as playable only when they work in a verified build.“

- Преди (long, абзац за loot/инвентар): „Each enemy family carries its own loot table… beside gold there is a second currency, fragments… filter and sort your spoils instead of digging through them, and the build version is shown in the interface, so you always know exactly which Thornvael you are playing.“
- След: „By approved design, each enemy family is to carry its own loot table, and beside gold there is to be a second currency, fragments. Inventory filter and sort and a build version shown in the interface are likewise approved design. None of this paragraph describes finished features yet.“

- Преди (long, абзац за seed/режими): „Choose a seed and the deal is fixed: share that seed, and another player walks the same road you did. Then change the rules of the bargain. In Hardcore, one life is all you get… In Solo, there is no mercenary… In Speedrun, the same road is measured against the clock.“
- След: „The approved design lets the road be dealt again: choose a seed, share it, and another player is dealt the same road — once seed behaviour is implemented and verified. Hardcore, Solo and Speedrun are approved modes on paper: one life, no mercenary, or the same road against the clock. They are not described here as playable today.“

- Преди (bullet-и): „**Loot by family:** every enemy family has its own loot table… **Fragments:** a second currency beside gold, earned and spent on its own terms. **Choose your seed:** fix the deal, share it… **Three ways to change the bargain:** Hardcore (one life), Solo (no mercenary), Speedrun (against the clock). **An inventory that keeps up:** filter and sort your spoils; build version shown in the interface. **Accessibility options** as part of the design [name them once approved for publication].“
- След: „**Approved design, not yet finished features:** family loot tables; a fragment currency beside gold; seed choice and sharing; Hardcore, Solo and Speedrun modes; inventory filter and sort with the build version shown in the interface; accessibility options (9 of 9 approved, to be named once the specification is public). Each of these moves from this bullet to a feature bullet only when it works in a verified build.“

**106-А. Числото 50/61 без бележката за не-castable node-овете в публикуемия текст.**

- Преди (long и bullet): „Build your hero across 61 skill nodes and 50 spells…“ / „**50 spells and 61 skill nodes** to build your hero across [honest caveat below].“ — бележката е само в работната таблица на доклада, не в описанието.
- След: или бележката влиза в публикуемия текст — „Build your hero across 61 skill nodes and 50 spells. Honest note: 26 of the 38 active skill nodes are not yet castable; that number will be rechecked against the build before this page is published.“ — или числото отпада от store текста, докато всички active node-ове не работят. Махане на бележката при запазено число е нечестно; самият 106 го казва и тук се потвърждава.

Act 1 = 11+13, 4 класа и 1 наемник в 106 са поднесени вярно. Скобите `[confirm …]` / `[list …]` в EN текста никога не се публикуват — правилото от 106 се запазва.

### `paket8-107.md` — Loading съвети, нови системи (50): ЧЕСТЕН при спазено условие

Всеки от 50-те съвета носи маркер [след имплементация] и докладът изрично забранява ротация преди системата да работи. Като вътрешен списък е честен. Две бележки:

**107-А. Съвет 17 твърди проверен детерминизъм на seed.**

- Преди: „17. Same seed, same world: write it down if the road treated you well. [след имплементация]“
- След: „17. Same seed, same starting deal — if the road treated you well, write the seed down. [след имплементация и след проверка, че същият seed наистина дава същия старт]“

**107-Б. Съвети 37 и 46 ползват „now“, което остарява веднага след имплементация.**

- Преди: „37. Death now keeps a name…“ / „46. Act 1 missions pay gold now…“
- След: „37. Death keeps a name: read who killed you before you decide it was bad luck.“ / „46. Act 1 missions pay gold: the main road funds itself, if you finish what you sign.“ (И двата остават с маркер [след имплементация] до пускане на съответната система.)

Старият съвет „In Act 1 the main story pays in experience, not gold“ от предишните пакети трябва да излезе от ротация при имплементация на златото от мисии — 107 го отбелязва вярно и тук се потвърждава като задължително, за да не живеят двете твърдения едновременно. Act 1 = 11+13 в съвет 47 е вярно.

### `paket8-108.md` — Codex, нови понятия (15 записа): ЧАСТИЧНО — в-игра текст, но отключването е единствената спирачка

Codex записите са вътрешно-игрови текстове в сегашно време („Fragments are…“, „The arena is…“). Това е нормално за codex, **ако** всеки запис се отключва чак когато системата му съществува в играта. Предложението за отключване в края на 108 прави точно това за повечето записи и е честно. Проблемите са три:

**108-А. Два записа са предложени „винаги видим“ преди системите да съществуват.**

- Преди: таблицата за отключване — „Accessibility Options | винаги видим“ и „The Build Version | винаги видим“, а текстовете твърдят „Accessibility options are the lamps, rails, and wider gates of Thornvael“ и „In the corner of the screen sits a small mark: the version of the world you are standing in.“
- След: отключването става „при първо отваряне на настройките за достъпност, след като опциите работят“ и „след като версията на build-а реално се показва в UI“. Ако екипът настоява за винаги видими записи преди това, текстовете се пренаписват в бъдеще време: „Accessibility options are being built as the lamps, rails, and wider gates of Thornvael…“ / „In the corner of the screen there will sit a small mark…“ — препоръчва се първото (отключване след имплементация), защото codex в бъдеще време чупи тона на останалите записи.

**108-Б. Mission Gold твърди завършена промяна в света.**

- Преди: „In Act 1, work now pays in coin as well as experience, and the towns have adjusted their opinions accordingly. Eleven main quests carry the story; thirteen side quests carry the purse…“
- След: записът се отключва само при първа завършена Act 1 мисия със злато (както вече е предложено в 108) и тогава текстът е верен; преди имплементация записът не се показва. Числото 11+13 е вярно и се запазва. Думата „now“ отпада при първото преиздаване след имплементация: „In Act 1, work pays in coin as well as experience…“

**108-В. The Arena и Ledger Collectors описват системи извън решенията 9/9 като съществуващи места/хора.**

- Преди: „The arena is where the road's violence is given seats and a schedule. Waves come through the gate…“ / „A collector does not arrive angry… The Ledger sent its manners first. It owns worse.“
- След: текстовете се запазват, но отключването „при първо влизане в арената“ / „при първа среща с колектор“ става твърдо условие, не предложение; извън играта (маркетинг, wiki, постове) тези записи не се цитират като доказателство, че арена/колектори съществуват. Същото важи за Fragments, Family Loot Tables, The Seed, Hardcore/Solo/Speedrun, The Death Record и Inventory Filter/Sort — отключване само след съответната система.

### `paket8-109.md` — FAQ, нови системи (30 въпроса): ЧЕСТЕН в рамката, четири отговора за поправка

FAQ-то започва с изрично „they are decided and designed, not finished… It does not claim any of it is ready to play today“ и това е честно. Но няколко отговора по-надолу са в сегашно време и, прочетени откъснато (напр. цитирани поотделно), звучат като работещи функции:

**109-А. Въпрос 5–6 (фрагменти) и 9–11 (фамилни таблици) — дефиниции в сегашно време.**

- Преди: „Fragments are a second currency beside gold, designed for the choices gold is too ordinary to make.“ / „It means loot is organised by creature family… Hunting becomes knowledge, not just luck.“
- След: „Fragments are designed as a second currency beside gold, for the choices gold is too ordinary to make. They are not a finished, spendable currency yet.“ / „By approved design, loot is to be organised by creature family… Hunting is meant to become knowledge, not just luck — once family tables exist in the game.“

**109-Б. Въпрос 12–13 (seed) — детерминизъм като факт.**

- Преди: „A seed is the starting condition from which a run's world is generated: the same seed produces the same starting arrangement… To repeat a world you enjoyed, to compare runs fairly, or to share starting conditions with another player.“
- След: „A seed is designed as the starting condition from which a run's world is generated: the same seed is meant to produce the same starting arrangement. That behaviour has to be implemented and verified before this answer states it as fact; until then, treat seed choice and sharing as approved design, not a working feature.“

**109-В. Въпрос 25 (достъпност) — „Options exist“.**

- Преди: „Options exist so more heroes can finish Act 1 honestly; they are preparation, like potions and gear, not an apology.“
- След: „The options are approved so more heroes can finish Act 1 honestly; once implemented and tested, they are preparation, like potions and gear, not an apology. The individual option list is not being invented here before it exists.“

**109-Г. Въпрос 29 (Ledger) — система извън 9/9, поднесена като работеща.**

- Преди: „The Ledger is the debt system: sums written down, terms set, and collectors who arrive polite, exact, and already aware of what you owe. Pay, bargain, or risk it…“
- След: „The Ledger is the designed debt system: sums written down, terms set, and collectors who are meant to arrive polite, exact, and already aware of what you owe. It is design, not a finished system you can owe money to today; names, sums and terms are drafts until approved.“

Въпроси 1–4, 15–24, 26–28, 30 са честни: режимите, filter/sort („Filter will let you…“), записът на убиеца („will name“) и златото от мисии („By the approved design, yes… Until the change is implemented…“) са в бъдеще/дизайн рамка. Act 1 = 11+13 във въпроси 14 и 27 е вярно. Старият FAQ отговор „главната история плаща опит, не злато“ трябва да се пенсионира при имплементация — 109 го казва вярно.

### `paket8-110.md` — Генератори на имена (фрагменти/руни/петове/арена рангове): ЧЕСТЕН

Всички имена и числа са маркирани ЧЕРНОВА ЗА ОДОБРЕНИЕ, изрично е казано „спецификация на хартия, не имплементация“, няма линк и няма твърдение за играемост. Единствената бележка е за откъснато цитиране:

**110-А. Примерните имена не бива да се цитират извън доклада без маркера.**

- Преди (ако се цитира откъснато): списъци като „1. Cinder Heart Fragment 2. Frost Tear Fragment…“ или арена рангове „Wood Initiate… Black Grand Champion“ звучат като съществуващо съдържание.
- След: при всяко цитиране извън 110 се добавя „(draft names, ЧЕРНОВА ЗА ОДОБРЕНИЕ — the fragment currency, runes, pets and arena ranks these names belong to are designed systems, not finished content)“. Вътре в самия 110 поправка не трябва.

### `paket8-117.md` — Текстове тайни босове, слухове и подсказки (20): ГРЕШНИ АКТОВЕ + Gorrathul — задължителни поправки

Шапката е честна (чернова, нищо не е вкарано, без линк, без твърдение за играема форма) и докладът сам признава, че не е сверен със задача 38. Сверката тук показва три конкретни грешки спрямо `paket8-038.md`:

**117-А. Vesperion е сложен в Act 3; вярно е Act 3 (канон = данните) — корекцията отпада.**

- Преди: „### 117-11 · Act 3, град · NPC: архивар/писар · vague — "Vesperion has a court, did you know? Not guards. *Witnesses.* Whatever he does, he does it in front of things that remember."“ и бележката „Vesperion (известен от данните, но без поставена единица в Act 3 според одита)…“
- След: слухът се мести в Act 4 и бележката се поправя: „### 117-11 · Act 4, град · NPC: архивар/писар · vague — "Vesperion has a court, did you know? Not guards. *Witnesses.* Whatever he does, he does it in front of things that remember." — Подсказва: Vesperion е таен бос в Act 4 по дизайна на задача 38 (сега не е достъпен; lair без campaign node). Слухът сочи към скрита „зала на свидетелите“ като зона/фаза, без да обещава, че тя съществува в играема форма днес.“ Текстът на слуха се запазва; сменя се само актът и бележката.

**117-Б. Ashkarath е сложен в Act 4; вярно е Act 4 (канон = данните) — корекцията отпада.**

- Преди: „### 117-15 · Act 4, лагер/град · NPC: стар войник · vague — "Ashkarath burns what he conquers. So ask yourself — what is the one thing in this land he has *never* burned? That's not mercy. That's fear, wearing a crown."“ и бележката „Ashkarath (известен от данните, без поставена единица в Act 4 според одита)…“
- След: слухът се мести в Act 3 и бележката се поправя: „### 117-15 · Act 3, лагер/град · NPC: стар войник · vague — "Ashkarath burns what he conquers. So ask yourself — what is the one thing in this land he has *never* burned? That's not mercy. That's fear, wearing a crown." — Подсказва: Ashkarath е таен бос в Act 3 по дизайна на задача 38 (сега не е достъпен; lair без campaign node, вход с предмет-ключ по дизайна). Неизгореното място сочи към скрита зона/вход, без да се обещава достъп днес.“ Броят слухове по актове в шапката на 117 се преизчислява след местенето (Act 3 и Act 4 разменят по един слух; общият брой 20 не се променя). Пълната сверка на таблиците е задача 1 от пакет 9.

**117-В. Слух 117-06 намеква за скрит противник около Gorrathul — противно на 038.**

- Преди: „### 117-06 · Act 2, пристанище/път · NPC: моряк/керванджия · vague — "Gorrathul? Aye, we fear him. But sailors fear the *quiet* after his roar more. Something out there listens for the silence, and comes to see what made it."“ с бележка „след/около Gorrathul… има втори, скрит противник, привлечен от победата/тишината.“
- След: слухът отпада или се пренаписва без Gorrathul и без скрит противник около него, напр.: „### 117-06 · Act 2, пристанище/път · NPC: моряк/керванджия · vague — "Sailors fear the *quiet* after a storm more than the storm. Something out there listens for the silence, and comes to see what made it." — Подсказва: скрита среща/зона в Act 2, вързана с тишина след събитие; не сочи към конкретен бос и не обещава скрит противник около известен бос.“ Причина: по 038 Gorrathul е 4698 HP, извън скалата, и „не се подсказва, докато не е скалиран“ — слух, който строи очакване около него, е нечестен спрямо дизайна.

**117-Г. Слухове, които сочат към проектирани системи като към съществуващи (117-02, 117-04, 117-13, 117-19, 117-20).**

Като вътрешно-игрови текстове слуховете могат да сочат към фрагменти, сетове, NG+ и seed само ако се поставят в играта чак когато съответната система съществува. Извън играта (маркетинг, wiki, постове) не се цитират като доказателство за функции. Конкретно:

- 117-04 („Never sell the ugly fragments. The pretty ones buy bread. The ugly ones buy *doors*.“) обещава разновидност на фрагменти, която купува достъп — такова нещо не е в решенията 9/9. След: слухът се държи до спецификация на фрагментите; ако спецификацията няма „фрагменти за достъп“, текстът се пренаписва, напр. „Never sell the ugly fragments. The pretty ones buy bread. The ugly ones buy *time*.“ (ЧЕРНОВА ЗА ОДОБРЕНИЕ.)
- 117-13 („Three pieces sing, four pieces *argue*. Wear the argument into the deep places…“) обещава сет механика с прагове 3/4 части. След: числата се махат или слухът се държи до дизайн на сетовете: „Sets, friend, sets! Wear a full argument into the deep places and the deep places will argue back.“ (ЧЕРНОВА ЗА ОДОБРЕНИЕ.)
- 117-19 и 117-20 (NG+ врати, seed повторение) вече носят честни бележки в самия 117 („Не твърди, че NG+ съществува в играта“ / „Не обещава механика“) — запазват се с условието да се поставят само след съответната система.
- 117-01 и 117-03 сочат към скрити неща зад Ford Warden и Thornmaw the Ironroot. P0 невидимата стена при Thornmaw (315m) е отворена; слуховете не твърдят, че проходите са оправени — това е честно и се запазва, но слуховете не се ползват в маркетинг, докато стената не падне и Act 1 не се мине докрай.

### `paket8-118.md` — Текстове New Game+ (въведение и промени): ЧАСТИЧНО — в-игра текст с обещания за запазване

Шапката е честна: „NG+ тук е дизайн (задача 39), не съществуваща/играема функция“, а §6 изрично забранява NG+ текстове в маркетинг/store, докато NG+ не е имплементиран. Това се потвърждава. Проблемът е вътре в UI текстовете: те обещават конкретно запазване/нулиране, което още е предложение, чакащо задача 39:

**118-А. Екранът „What carries over / What resets“ звучи като финален договор.**

- Преди: редове като „Your hero: level, skills and attributes“, „Gold and fragments“, „Mercenaries who survived“, „Your chosen seed — or a new one“, „Faction standing and debts“ (нулира се) — поднесени като UI текст, готов за екран.
- След: до одобрение от задача 39 всеки ред носи служебен маркер в доклада — „[предложение — чака задача 39]“ — и нито един ред не се цитира извън доклада (маркетинг, FAQ, wiki) като обещание какво се запазва. След одобрение маркерите падат ред по ред, както самият 118 предлага в §6, т. 5.

**118-Б. Предупрежденията по режим обещават функции (мемориал, personal best, seed).**

- Преди: „Hardcore remains hardcore. Death in New Game+ is still final, and the memorial will record the killer, the place and the cycle.“ / „The clock resets. Your best does not. A New Game+ run is timed separately; your previous personal best is kept and shown beside the new splits.“ / „Same seed, same road — sharper thorns.“
- След: текстовете се запазват като чернови за екран, но с условие в доклада: показват се само ако съответната система (мемориал със запис на място/цикъл, speedrun personal best със splits, seed детерминизъм) е имплементирана и проверена; дотогава не се ползват извън доклада. „Same seed, same road“ подлежи на същата проверка за детерминизъм като в 104/105/107/109.

**118-В. Реплики, които сочат към други проектирани системи.**

- Преди: merchant репликата „the ugly fragments are worth more this time around“ (същото неутвърдено „грозни фрагменти“ като 117-04) и mercenary репликата за по-висока цена („My price just went up — call it hazard pay“).
- След: репликите се държат до спецификациите на фрагментите и заплатите/лоялността; ако „грозни фрагменти“ не влезе в спецификацията, репликата се пренаписва заедно със слух 117-04, за да не се разминават. Act 1 = 11+13 в §3 е вярно и се запазва.

## Сводна таблица

| Файл | Verdict | Какво се поправя |
|---|---|---|
| 101 devlog | Честен | 2 дребни сегашни времена (101-А, 101-Б) |
| 102 постове | Честен по рамка | 3 поста (102-А, 102-Б, 102-В) |
| 103 press kit | Честен | 1 дребна поправка за откъснато четене (103-А) |
| 104 трейлър | Честен като сценарий | Seed детерминизъм + 15s условие (104-А, 104-Б) |
| 105 wiki | Нечестен за публикуване в този вид | Статус ред на всяка страница + 4 пренаписвания (105-А…Д); препоръка: държи се до имплементация |
| 106 store | Най-рисков: публикуемият текст твърди готова игра | Държи се изцяло до имплементация (препоръчано) или честната орязана версия + бележката 26/38 в текста (106-А) |
| 107 loading съвети | Честен при условие [след имплементация] | Съвет 17 (детерминизъм), съвети 37/46 („now“) |
| 108 codex | Частично | Отключване след имплементация като твърдо условие; двата „винаги видими“ записа (108-А…В) |
| 109 FAQ | Честен в рамката | 4 отговора в сегашно време (109-А…Г) |
| 110 генератори на имена | Честен | Само маркер при цитиране извън доклада (110-А) |
| 117 слухове тайни босове | Грешни актове + Gorrathul | Vesperion → Act 3, Ashkarath → Act 4, 117-06 без Gorrathul, 117-04/117-13 без неутвърдени механики |
| 118 NG+ текстове | Частично | Маркери „предложение“ до задача 39; режимните предупреждения само при работещи системи |

## Честни липси

- Одитирани са само `paket8-101.md`–`paket8-110.md`, `paket8-117.md`, `paket8-118.md` и сверката с `paket8-038.md`; друг маркетинг от пакети 5–8 не е проверяван тук.
- Не е проверявано дали някоя нова система е имплементирана в build след пакет 8; изходното състояние е зададеното „проектирани, не имплементирани“.
- Числата 50 заклинания / 61 skill node-а / 26 от 38 не-castable са проверени само като поднасяне, не спрямо играта; преди публикация се препотвърждават срещу build, както самият 106 изисква.
- Всички коригирани текстове са ЧЕРНОВА ЗА ОДОБРЕНИЕ. Нищо не е публикувано, нищо не е вкарано в играта, решенията 9/9 ДА не са пререшавани.
