> **КОРЕКЦИЯ — пакет КОРЕКЦИИ, задача 6 (2026-12-22).** Коригирана версия на `thornvael-paket9/paket9-114.md`: BG имената на постижения №25–32 вече ползват каноничната форма „Seed“ (пакет8-098), по черновата от paket10-006. Оригиналът не е презаписан. ЧЕРНОВА ЗА ОДОБРЕНИЕ.

# Thornvael пакет 9, задача 114 — Текстове за постижения: нови системи

- Дата: 2026-12-22
- HEAD: 9d1896a (само за твърденията за текущото състояние; постиженията и системите тук са дизайн)
- Статус: ЧЕРНОВА ЗА ОДОБРЕНИЕ — всички имена, описания и числа. Нищо не е публикувано и нищо не е вкарано в играта. Без GitHub/push, пароли, лични данни, платено Patreon съдържание. Без линк към играта и без твърдение, че играта/системите са играеми или публикувани.

## Направено / Липсва / Чака решение (най-отгоре)

**Направено:**
- Текстове (EN име + EN описание на условието + EN подсказка за заключеното състояние + BG име) за:
  - **32-те режимни постижения от пакет8-040** (hardcore 8, solo 8, speedrun 8, seed 8) — пакет8-040 даде условията и BG чернови имена; тук за първи път се пишат пълните публични текстове, без да се променят условията.
  - **40 нови постижения за новите системи** от пакет 9 блок B (по 2 за всяка от 20-те системи/групи, задачи 11–30): Ledger, лоялност, фракции, bounty, арена, крафтинг, руни, алхимия/готвене, риболов/лов, дом/база, пет, трансмог, корупция, сезони, ден/нощ, каравани, случайни срещи, тайни босове, NG+, фрагменти/фамилен loot/seed интеграция.
- Общо **72 текста** (№1–32 режими, №33–72 нови системи). Числата в условията са плейсхолдъри `{n}` / ЧЕРНОВА ЗА ОДОБРЕНИЕ, където балансът още не е решил; Act 1 числата са честни: **11 главни + 13 странични куеста**.
- Ограниченията са спазени: тайните босове са без имена, без актове и без точни условия в описанието/подсказката; никаква подсказка за скрит противник около Gorrathul; никое условие не изисква не-castable active skill node (26/38) и никое не изисква съдържание зад P0 стената Thornmaw 315m, докато не падне.

**Липсва (честно):**
- Постиженията като механика и новите системи са **проектирани, не имплементирани** и не са проверени в играта (tracking, toast, кодекс страница). Текстовете влизат в сила система по система, след имплементация.
- Целевите времена за speedrun (T1/T2 от пакет8-040) не са измислени тук — остават `{target_time}` до пълен Act 1 проход след P0 фикса.
- Иконите са пакет9 задача 101; тук има само текст. BG описания не са писани — само BG имена; пълна BG локализация е отделна работа по речника.

**Чака решение:**
- Одобрение на 72-те имена (EN и BG) и на тона на подсказките (ясни срещу мистериозни — тук: ясни за режими/системи, мистериозни само за тайните босове).
- Числата `{n}` по системи след баланс задачите от пакет9 блок E (71–81).
- Дали заключените постижения показват условието, подсказката или нищо (препоръка §4).
- Ретроактивно отключване от стари save-ове — да/не (отворено от пакет8-040).

## 1. Разлика спрямо пакет8-040 (следващо ниво, не повторение)

| | Пакет8-040 | Пакет9-114 (тази чернова) |
|---|---|---|
| Обхват | Само режими: 32 постижения, BG чернови имена + условия | Същите 32 с пълни EN текстове + подсказки, плюс 40 за новите системи блок B |
| Текст | Име (BG) и условие в една колона | EN име, EN описание (точно условие), EN подсказка (заключено), BG име |
| Числа | T1/T2 честно оставени без число | Същото; новите `{n}` също плейсхолдъри до баланс |
| Тайни босове | Условия „победи таен бос“ (№5, 11, 22, 27) | Текстовете не добавят имена/актове/условия; подсказките са мистерия по пакет9-103 |

Условията на №1–32 не са променяни спрямо пакет8-040; ако екипът промени условие там, текстът тук се пренаписва след него, не обратното.

## 2. Текстове: режими (№1–32, по пакет8-040)

Всички имена: **ЧЕРНОВА ЗА ОДОБРЕНИЕ**. Описание = точното условие, показва се след отключване (и преди, ако екипът реши — §4). Подсказка = заключен текст.

| № | EN име | EN описание | EN подсказка (заключено) | BG име |
|---|---|---|---|---|
| 1 | First Blood, Last | Finish Act 1 (11 main quests) on Hardcore without your hero dying. | One life. One act. No exceptions. | Първа кръв, последна |
| 2 | The Whole Path | Finish the campaign on Hardcore. | The ledger allows one life for the whole road. | Цялата пътека |
| 3 | No One Left Behind | Finish an act on Hardcore without losing a mercenary. | Bring them home, every time. | Никой не остана |
| 4 | Second Circle, Same Edge | Enter NG+1 with a Hardcore hero and finish that cycle's Act 1. | Come back sharper, with one life still. | Втори кръг на ръба |
| 5 | The Secret Does Not Forgive | Defeat a secret boss on Hardcore. | Some rumours are fatal to follow. | Тайната не прощава |
| 6 | Fifty Metres of Fear | Survive a Hardcore battle in which your hero falls below 10% HP, without fleeing. | Stay when running is wiser. | Петдесет метра страх |
| 7 | The Killer's Name | On Hardcore, lose a mercenary, then kill their recorded killer in the same act. | The ledger wrote a name. Collect it. | Име на убиеца |
| 8 | No Second Skin | Finish Act 1 on Hardcore without resurrecting a mercenary. | What falls, stays fallen. | Без втора кожа |
| 9 | Alone Against the Thorn | Finish Act 1 Solo, with no mercenaries from creation. | No hired sword. No one to blame. | Сам срещу трън |
| 10 | One Voice | Finish the campaign Solo. | The whole road, in one voice. | Един глас |
| 11 | Alone in the Dark | Defeat a secret boss Solo. | Follow a rumour alone. | Сам в тъмното |
| 12 | No Shoulder | Defeat an act boss Solo without using consumables in the battle. | Nothing but what you carry in your hands. | Без рамо |
| 13 | Alone, Again | Finish Act 1 in NG+1 Solo. | The second reading, read alone. | Сам и втори път |
| 14 | Thirteen, Alone | Finish all 13 side quests of Act 1 Solo. | Every side road, walked alone. | Тринадесет сам |
| 15 | Quiet Ambush | Win {n=10} ambushes/random-encounter battles Solo in one campaign. | The road jumps you. Jump back, alone. | Тиха засада |
| 16 | Alone Against the Seed | Finish Act 1 Solo in a seeded campaign. | One hero. One fixed deal. | Сам срещу seed-а |
| 17 | Before Dark Falls | Finish Act 1 in Speedrun under {target_time_T1}. | Act 1, against the clock. | Преди да падне мрак |
| 18 | The Whole Map in One Breath | Finish the campaign in Speedrun under {target_time_T2}. | The whole road, without stopping to breathe. | Цялата карта на един дъх |
| 19 | No Stops | Finish Act 1 in Speedrun without entering a town after the first. | Buy nothing. Rest nowhere. | Без спирки |
| 20 | Light Feet | Finish Act 1 in Speedrun without completing any side quest. | Eleven quests. Nothing else. | Леки крака |
| 21 | Second Circle, Faster | Finish Act 1 in NG+1 Speedrun under {target_time_T1_x_1.2}. | Sharper road, same clock. | Втори кръг, по-бързо |
| 22 | A Secret at a Run | Unlock and defeat a secret boss in a Speedrun campaign. | Even rumours can be hurried. | Тайна на бегом |
| 23 | No Accidents | Finish Act 1 in Speedrun with random encounters disabled. | A road with no surprises. [само ако опцията се одобри] | Без случайности |
| 24 | Personal Record | Beat your own best Act 1 Speedrun time by at least {n=5}%. | Race the only rival who knows the road. | Личен рекорд |
| 25 | First Seed | Finish Act 1 in a campaign with a seed you entered. | Deal your own road. | Първи Seed |
| 26 | Same Seed, Same Road | Finish Act 1 twice with the same seed, faster the second time. | Walk it again. Walk it better. | Същият Seed, същият път |
| 27 | Seed of the Secret | Find the seed zone and defeat its elite. | The deal hides something. | Seed на тайната |
| 28 | Two Seeds | Finish Act 1 with two different seeds. | Two roads, both yours. | Два Seed-а |
| 29 | Seed in the Second Circle | Finish Act 1 in NG+1 keeping the same seed as NG+0. | Same deal, sharper thorns. | Seed в NG+ |
| 30 | New Seed, New Circle | Finish Act 1 in NG+1 with a new seed, different from NG+0. | Let the road forget its shape. | Нов Seed, нов кръг |
| 31 | Seed and Death | Finish Act 1 in a seeded Hardcore campaign. | One life, one fixed deal. | Seed и смърт |
| 32 | Archivist of Seeds | Finish Act 1 with {n=5} different seeds. | Keep every deal you ever made. | Архивар на Seed-ове |

## 3. Текстове: нови системи (№33–72, по 2 на система)

Системите са от пакет9 блок B (задачи 11–30), проектирани, не имплементирани. Всяко постижение влиза в сила с имплементацията на своята система; числата `{n}` се запълват след баланс блок E, не тук.

| № | Система | EN име | EN описание | EN подсказка | BG име |
|---|---|---|---|---|---|
| 33 | Ledger (11) | Paid in Full | Clear a debt with the ledger before the collectors come. | Settle before you are settled. | Платено изцяло |
| 34 | Ledger (11) | The Blank Page | Reach the deepest ledger tier {tier} without defaulting. | Ink respects those who pay. | Празната страница |
| 35 | Лоялност (12) | Earned, Not Hired | Raise a mercenary to maximum loyalty {loyalty_max}. | Coin hires. Conduct keeps. | Спечелен, не нает |
| 36 | Лоялност (12) | Through the Fire | Finish an act with the same mercenary who started it, at high loyalty {loyalty_high}. | One companion, start to finish. | През огъня |
| 37 | Фракции (13) | The Map Moves | See a territory change hands in the faction war. | Borders are opinions with swords. | Картата се мести |
| 38 | Фракции (13) | A Name in Every Camp | Reach honoured standing {standing} with {n} factions. | Be welcome where it matters. | Име във всеки лагер |
| 39 | Bounty (14) | Poster Child | Complete {n} bounty contracts. | The board always has work. | Дете на плаката |
| 40 | Bounty (14) | No Reward Unclaimed | Complete a bounty of the highest tier {tier}. | The expensive names are expensive for a reason. | Без непотърсена награда |
| 41 | Арена (15) | First Blood in the Sand | Win your first arena bout. | The crowd is small. The stakes are not. | Първа кръв в пясъка |
| 42 | Арена (15) | Champion of the Thorns | Reach the highest arena rank {rank}. | Waves, modifiers, and you still standing. | Шампион на тръните |
| 43 | Крафтинг (16) | Made, Not Bought | Craft an item of {quality} quality or better. | The shops would not sell you this. | Направено, не купено |
| 44 | Крафтинг (16) | The Forge Remembers | Craft {n} items across {n} different stations. | Every station knows your hands. | Ковачницата помни |
| 45 | Руни (17) | A Word Set in Steel | Socket a rune into a piece of gear you are wearing. | Give your steel a second language. | Дума, вградена в стомана |
| 46 | Руни (17) | Full Inscription | Wear gear with runes in every available slot {slots}. | Read yourself like a weapon. | Пълен надпис |
| 47 | Алхимия/готвене (18) | The Difference | Win a battle while under an alchemy buff you brewed. | Brew the margin between retreat and grave. | Разликата |
| 48 | Алхимия/готвене (18) | A Cook's Ledger | Learn {n} recipes across alchemy and cooking. | Every recipe is a small contract. | Книга на готвача |
| 49 | Риболов/лов (19) | The Bravest Thing | Catch {n} fish. | Some days, a line is enough. | Най-смелото нещо |
| 50 | Риболов/лов (19) | What the Road Provides | Hunt {n} game animals and use what they provide. | Eat what the thorns allow. | Каквото дава пътят |
| 51 | Дом/база (20) | A Door of Your Own | Upgrade your home to tier {tier}. | A place the ledger cannot enter uninvited. | Собствена врата |
| 52 | Дом/база (20) | Trophy Wall | Display {n} trophies in your home. | Hang the road where you can see it. | Стена на трофеите |
| 53 | Пет (21) | Not Alone Anymore | Have a pet fight beside you in {n} battles. | Small teeth, loyal heart. | Вече не сам |
| 54 | Пет (21) | Old Friends | Raise a pet to its highest bond tier {bond}. | It chose you back. | Стари приятели |
| 55 | Трансмог (22) | The Look You Earned | Apply a transmog appearance to every visible gear slot {slots}. | Wear the story, keep the steel. | Видът, който си спечелил |
| 56 | Трансмог (22) | Collector of Faces | Unlock {n} transmog appearances in your collection. | Every road leaves a face behind. | Колекционер на лица |
| 57 | Корупция (23) | A Mark, Kept | Reach a corruption threshold {threshold} and live with the consequence. | Shortcuts leave marks. | Белег, запазен |
| 58 | Корупция (23) | Clean Hands, Long Road | Finish Act 1 (11 main quests) below the first corruption threshold {threshold}. | The long way is also a way. | Чисти ръце, дълъг път |
| 59 | Сезони (24) | Four Weathers | Play through all four seasons in one campaign. | The thorn country keeps a calendar. | Четири времена |
| 60 | Сезони (24) | Winter's Price | Complete {n} quests during winter. | Cold is a creditor too. | Цената на зимата |
| 61 | Ден/нощ (25) | What Hunts at Night | Win {n} battles at night. | The dark changes the menu. | Какво ловува нощем |
| 62 | Ден/нощ (25) | Market After Dark | Trade with a night-only merchant {n} times. | Some shops keep strange hours. | Пазар след мрак |
| 63 | Каравани (26) | Safe Passage | Escort a caravan to its destination without losing a wagon. | Guard the road's slow heartbeat. | Безопасно преминаване |
| 64 | Каравани (26) | The Road Provides, Twice | Trade with caravans in {n} different towns. | Buy where the wheels stop. | Пътят дава, два пъти |
| 65 | Случайни срещи (27) | The Road Deals | Resolve {n} random encounters. | Prepared or careless, the road deals anyway. | Пътят раздава |
| 66 | Случайни срещи (27) | Mercy on the Road | Resolve {n} encounters without a battle. | Not every meeting is a fight. | Милост на пътя |
| 67 | Тайни босове (28) | A Rumour, Answered | Defeat a secret boss. | The ledger declines to comment. | Слух, на който е отговорено |
| 68 | Тайни босове (28) | Off Every Map | Defeat {n} different secret bosses. | No marker pointed here. You did. | Извън всяка карта |
| 69 | NG+ (29) | The Second Reading | Begin New Game+ {cycle_label}. | The book reads you back. | Второто четене |
| 70 | NG+ (29) | Sharper Terms | Finish Act 1 in NG+{n} at cycle {n} or higher. | Same thorns, sharper terms. | По-остри условия |
| 71 | Фрагменти/loot/seed (30) | Ugly Fragments | Spend fragments where gold is not accepted, {n} times. | The pretty ones buy bread. | Грозни фрагменти |
| 72 | Фрагменти/loot/seed (30) | Hunt What Carries It | Complete a family loot set {set} from a single enemy family. | What you hunt decides what you find. | Ловувай каквото го носи |

Бележки към §3:
- №67/68 не казват име, акт, зона или условие и не подсказват противник около Gorrathul; бройката в №68 е `{n}` и се показва публично само ако екипът реши, че броят не е спойлер (пакет9-103 препоръчва да не се казва — тогава №68 остава с мистериозна подсказка и скрито условие до отключване).
- №71 ползва мотива „ugly fragments“ от пакет8-117-04 като тема, без число/врата/условие в подсказката.
- №58 не повтаря пакет2 „Clean Hands“ (бос без щета): тук условието е корупция под праг през целия Act 1.
- Никое условие не изисква конкретна способност, за да не зависи от не-castable node-овете; където система още няма баланс, числото е плейсхолдър.

## 4. Правила за показване (предложение за одобрение)

1. **Отключено:** име + пълно описание + дата, цикъл NG+, seed (ако има) и build версия — по пакет8-040 §2.
2. **Заключено, режими/системи (№1–66, 69–72):** име + подсказка; точното описание се показва също, освен ако екипът не реши друго — честните условия са част от достъпността (решения 9/9).
3. **Заключено, тайни босове (№5, 11, 22, 27, 67, 68):** само име + мистериозна подсказка; условието се разкрива след отключване. Това е единственото изключение и е съзнателно.
4. Toast при отключване: текст, не само цвят/икона; името се чете от екранен четец, ако такъв се поддържа.
5. Числата `{n}`/`{tier}`/`{target_time}` се заменят с одобрени стойности преди имплементация; плейсхолдър никога не се показва на играч.
6. Постижение за система, която не е в build-а, не се показва дори заключено — списъкът расте със системите, не ги изпреварва.

## 5. Сверка с известното

- Act 1 = 11 главни + 13 странични навсякъде, където се споменава обем (№1, 14, 20, 58); NG+ не променя числата.
- Решенията 9/9 ДА не се пререшават: режими, seed, фрагменти, фамилен loot, смърт записва убиеца (№7), достъпност (§4) само се отразяват.
- P0 стената Thornmaw 315m и 26/38 не-castable: никое условие не зависи от тях; условията „завърши Act 1“ влизат в сила след фикса и пълния проход, както в пакет8-040.
- В текстовете на постиженията Vesperion/Ashkarath не се споменават и не им се приписват актове; Gorrathul не се подсказва.
- Общо с пакет2 (40 базови) и пакет8-040 (32 режимни): този файл не добавя нови условия извън №33–72; пълният бъдещ списък е 40 + 72, без припокриване по условие, доколкото е сверено тук.

## 6. Какво чака решение

1. Одобрение на 72-те EN/BG имена и подсказките (ЧЕРНОВА ЗА ОДОБРЕНИЕ).
2. Числата `{n}`/`{tier}`/`{rank}`/`{threshold}` след баланс блок E; T1/T2 след пълен Act 1 проход.
3. Показване на заключени условия (§4, т.2–3) и дали броят в №68 е спойлер.
4. Ретроактивно отключване, опцията „без случайни срещи“ (№23), speedrun таймер правила — отворени от пакет8-040, не се решават тук.
5. BG описания и сверка на BG имената с речника за новите системи (пакет9 задача 69).
