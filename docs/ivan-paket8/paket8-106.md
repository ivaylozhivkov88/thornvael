# Thornvael пакет 8, задача 106 — Store описание: новите системи

- Дата: 2026-12-22
- HEAD: 9d1896a (за игровите факти от данните/предишните доклади)
- Статус: ЧЕРНОВА ЗА ОДОБРЕНИЕ. Нищо не е публикувано. Без линк към играта, без твърдение, че играта е играема/публикувана/издадена, без дата на излизане, без цена/платформи/системни изисквания.

## Направено / Липсва / Чака решение (най-отгоре)

**Направено:**
- Кратко store описание (EN), дълго store описание (EN) и bullet черти, включващи новите одобрени на 22.12 системи: фрагмент-валута, фамилни loot таблици, избор/споделяне на seed, hardcore/solo/speedrun режими, filter/sort в инвентара, версия на build-а в UI, смъртта записва убиеца, Act 1 мисии дават злато, достъпност опции (9/9).
- Честни числа: Act 1 = 11 главни + 13 странични куеста; 4 класа; 1 наемник наведнъж; 50 заклинания; 61 skill node-а с честната бележка за не-castable active node-ове (26 от 38, от пакет 6/7 — да се препотвърди срещу текущия build преди публикация).
- Всяка черта е маркирана в работната таблица: **[ИГРА]** = съществува/потвърдено в данни или предишни доклади; **[ДИЗАЙН]** = одобрено на 22.12, не проверено като имплементирано. Маркерите са за екипа и се махат само при публикуване след проверка — не преди.
- Отбелязана е разликата спрямо предишните store/marketing чернови.

**Липсва (честно):**
- Новите системи не са проверени в build на HEAD 9d1896a. Това описание НЕ бива да се публикува, докато чертите [ДИЗАЙН] не са имплементирани и проверени — иначе store страницата обещава игра, която още я няма.
- Няма баланс числа за фрагменти/loot шансове/seed формат и текстът съзнателно не измисля такива.
- Не са проверени: store платформа и нейните лимити за дължина, капсули/скрийншоти (пакет 6 имаше store капсули чернови), локализация на описанието.

**Чака решение:**
- Дали честната бележка за не-castable skill node-овете остава в публичния текст (отворено още от пакет 6) — препоръка по-долу.
- Дали достъпност опциите (9/9 одобрени) се изброяват поименно в store текста или се обобщават — поименно е по-честно, но списъкът трябва да дойде от спецификацията, не от тази чернова.
- Тон: това описание е по-системно и по-малко литературно от пакет-4/6 версиите (виж разликата) — екипът да каже дали това е посоката за store, докато литературният тон остава за Patreon/devlog.

## Разлика спрямо предишните store/marketing чернови

| | Пакет 4 маркетинг (`ivan-marketing-drafts.md`, §3) | Пакет 6 store (`ivan-store-descriptions.md`) | Тази чернова (пакет 8, задача 106) |
|---|---|---|---|
| Кратко/дълго | 141 / 495 думи, литературен тон, ledger тема | 131 / 499 думи, по-честни числа, „Honest Numbers“ таблица | Кратко ~150 думи / дълго ~520 думи [да се преброи при финална редакция]; системите са в текста, не само темата |
| Нови системи | Няма ги; режими/фрагменти не съществуват в текста | Изрично не обещани като липсващи механики | Включени, защото са одобрени 22.12 — но маркирани [ДИЗАЙН] в работната таблица и с условие за публикуване |
| Честност | Act 1 11+13; без линк/playable | Добавя 26/38 не-castable бележка; без дата/цена/платформи | Запазва всичко от пакет 6 и добавя: коя черта е дизайн, а не готова игра |
| Риск, който решава | — | — | Store текст, написан след одобрение, но преди имплементация, лесно се публикува твърде рано; маркерите [ДИЗАЙН] са спирачката |

Пакет 7 маркетингът (devlog чернови, задача 109 и др.) не съдържа store описание, така че тук няма повторение с него; тонът на devlog-овете остава отделен от store тона.

---

## Short description (EN) — draft

Thornvael is a dark-fantasy tactical RPG about one hero, one hired companion, and a ledger that remembers every debt — including who killed you.

Choose from four classes, hire a single mercenary at a time, and take the road through Act 1's 11 main quests and 13 side quests, earning gold from the work and spending it on gear, potions and survival. Loot follows the creature that dropped it: every enemy family has its own table, and what the thorns take, they sometimes leave behind as fragments, a second currency beside gold.

Then deal the road again, your way. Choose a seed and share the exact deal with another player. Play Hardcore, where one life is all the ledger allows. Play Solo, with no hired sword to blame. Or play Speedrun, against the clock.

Every account comes due.

## Long description (EN) — draft

Thornvael is a dark-fantasy tactical RPG built around a simple, dangerous bargain: one hero walks the road, one mercenary walks beside them, and the ledger remembers everything. Every contract accepted, every debt unpaid, every life spared or spent is written down somewhere, by someone, in ink that does not fade. Even your death is an entry: the game records who killed you, and the towns keep their books accordingly.

You begin alone. Choose your class — Warrior, Mage, Archer or Necromancer — and take your first steps into a land of ruined towns, thorn-choked roads and settlements that have learned to fear both monsters and the people who hunt them. Combat is tactical and unforgiving. Position matters. Timing matters. A stronger enemy is not always a challenge to accept on the spot; sometimes the wisest move is to retreat, return to town, buy better gear and potions, take safer work, grow stronger, and come back when the balance has shifted in your favour. Thornvael rewards patience, preparation and the humility to run.

Your hero does not travel with an army. You hire a single mercenary at a time, a companion whose strengths can cover your weaknesses and whose presence changes how every battle unfolds. The gold you earn — from contracts, and from Act 1 missions themselves — must stretch across equipment, supplies and survival, so every purchase is a decision with consequences. Act 1 alone holds 11 main quests and 13 side quests, from Thornwick through Ravenwatch and Greywood to the siege at Ashbrook, where burning a ledger, selling it or returning it are all real choices with real prices.

Loot has a memory too. Each enemy family carries its own loot table, so what you hunt decides what you can find — and beside gold there is a second currency, fragments, left behind by the thorns and spent where gold is not accepted [confirm fragment sinks against spec before publishing this sentence]. Your inventory keeps up: filter and sort your spoils instead of digging through them, and the build version is shown in the interface, so you always know exactly which Thornvael you are playing.

Build your hero across 61 skill nodes and 50 spells, from honest steel to fire, frost, lightning and worse. The Archer inherits Warrior spells; the Necromancer inherits Mage spells. Some paths are direct and brutal, others patient and strange, and the build you choose decides what kind of company you can afford to lead.

And when the road is dealt, you can deal it again. Choose a seed and the deal is fixed: share that seed, and another player walks the same road you did. Then change the rules of the bargain. In Hardcore, one life is all you get, and the ledger writes down who took it. In Solo, there is no mercenary — no hired sword, no one to blame. In Speedrun, the same road is measured against the clock. Same thorns, same debts, different terms.

Thornvael is designed to be read as well as played: accessibility options are part of the design from the start [list the approved options here once the spec names them publicly — do not publish this bracket]. Bring a sword. Bring gold for the company. And read what you sign.

Every account comes due.

## Bullet features (EN) — draft

- **Dark-fantasy tactical RPG** about debt, contracts and the ledger that records them — including the name of whoever killed you.
- **One hero, one mercenary:** hire a single companion at a time to cover your weaknesses.
- **Four classes** — Warrior, Mage, Archer, Necromancer — with spell inheritance: the Archer inherits Warrior spells, the Necromancer inherits Mage spells.
- **Act 1: 11 main quests and 13 side quests**, with gold paid for missions as well as contracts.
- **50 spells and 61 skill nodes** to build your hero across [honest caveat below].
- **Loot by family:** every enemy family has its own loot table — hunt what carries what you need.
- **Fragments:** a second currency beside gold, earned and spent on its own terms.
- **Choose your seed:** fix the deal, share it, and let another player walk the same road.
- **Three ways to change the bargain:** Hardcore (one life), Solo (no mercenary), Speedrun (against the clock).
- **An inventory that keeps up:** filter and sort your spoils; build version shown in the interface.
- **Accessibility options** as part of the design [name them once approved for publication].
- **Retreat is a strategy:** flee stronger enemies, return to town, gear up, grow stronger, come back.

## Работна таблица: кое е игра, кое е дизайн (за екипа, не за публикуване)

| Черта в текста | Статус | Основание / условие за махане на маркера |
|---|---|---|
| 4 класа, 1 наемник, наследяване на заклинания | [ИГРА] | Данни/доклади до HEAD 9d1896a (пакет 6 store) |
| Act 1: 11 главни + 13 странични | [ИГРА] | Данни; правило за всички пакети |
| 50 заклинания, 61 skill node-а | [ИГРА] с бележка | 26 от 38 active node-а не-castable (пакет 6/7) — препотвърди срещу build-а за публикуване |
| Отстъпление/град/gear цикъл | [ИГРА] | Наблюдаван loop; бележки на Erasmus 22.12 |
| Act 1 мисии дават злато | [ДИЗАЙН] | Одобрено 22.12; провери в build, преди публикуване |
| Смъртта записва убиеца | [ДИЗАЙН] | Одобрено 22.12; точните полета — от спецификацията |
| Фамилни loot таблици | [ДИЗАЙН] | Одобрено 22.12; таблиците трябва да са в данните |
| Фрагмент-валута | [ДИЗАЙН] | Одобрено 22.12; източници/разходи — от спецификация/баланс; изречението за „where gold is not accepted“ е чернова и чака потвърждение |
| Избор/споделяне на seed | [ДИЗАЙН] | Одобрено 22.12; „same road“ твърдението изисква проверен детерминизъм |
| Hardcore / Solo / Speedrun | [ДИЗАЙН] | Одобрено 22.12; точни правила — от спецификацията; без leaderboard/online обещания |
| Filter/sort в инвентара | [ДИЗАЙН] | Одобрено 22.12 |
| Версия на build-а в UI | [ДИЗАЙН] | Одобрено 22.12 |
| Достъпност опции 9/9 | [ДИЗАЙН] | Одобрено 22.12 (9/9); поименният списък — от спецификацията, не оттук |

Условие за публикуване: нито един ред [ДИЗАЙН] не остава в публикувания текст като твърдение за готова игра. Или системата е в проверен build и редът става [ИГРА], или изречението отпада от store текста. Скобите в EN текста (`[confirm …]`, `[list …]`) са редакционни бележки и никога не се публикуват.

## Честни числа (за сверяване преди публикация)

| Показател | Число | Източник |
|---|---|---|
| Act 1 куестове | 11 главни + 13 странични | Данни; твърдо правило |
| Класове | 4 | Данни/пакет 6 |
| Наемници наведнъж | 1 | Данни/пакет 6 |
| Заклинания | 50 | Данни/пакет 6 |
| Skill node-ове | 61 общо; 26 от 38 active не-castable | Пакет 6/7 — препотвърди |
| Режими | 3 (hardcore/solo/speedrun) + стандартна игра | Одобрено 22.12 [ДИЗАЙН] |
| Достъпност опции | 9/9 одобрени | Решение 22.12 [ДИЗАЙН]; списъкът не е в тази чернова |

Препоръка за не-castable бележката: ако store страницата се публикува преди всички active node-ове да работят, бележката остава в дългото описание или в „honest numbers“ секция на страницата, ако платформата позволява. Махане на бележката, докато числото е вярно, е точно видът обещание, който пакет 6 отказа да направи.

## Какво съзнателно НЕ е в текста

- Линк към играта; твърдение, че играта е играема/публикувана/издадена; дата; цена; платформи; системни изисквания; „wishlist“ призив.
- Multiplayer, leaderboard, онлайн споделяне на seed, cloud saves — не са одобрени в данните за тази задача и не се обещават.
- Цени/шансове във фрагменти, drop проценти, seed формат/пример — чакат баланс/спецификация.
- Втори наемник, заплати/поддръжка на наемници, нови имена на босове/места извън вече използваните в пакет 4/6 чернови (Thornwick, Ravenwatch, Greywood, Ashbrook).

## Бележки за одобрение

- Имена/числа извън данните: няма нови; EN формулировките са ЧЕРНОВА ЗА ОДОБРЕНИЕ. Дължините на краткото/дългото описание са ориентировъчни и се преброяват при финална редакция спрямо лимита на избраната платформа.
- Тази чернова не замества пакет-6 store текста за публикуване днес; тя е следващата версия за момента, в който новите системи са в проверен build.
