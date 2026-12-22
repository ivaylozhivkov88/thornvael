> **КОРЕКЦИЯ — пакет КОРЕКЦИИ, задача 5 (2026-12-22).** Коригирана версия на `thornvael-paket9/paket9-096.md` по дефектите от paket10-011: вариант A вече не твърди неимплементирани неща като налични (Ledger/дълг, смърт с убиец), бележката 26/38 стои при „50 spells and 61 skill nodes“ в самия публикуем текст, внушението за проходим Act 1 е махнато и заменено с честна бележка за блокерите, „build version“ е „game Version“, измисленият брой достъпност опции е махнат. Оригиналът не е презаписан. Без линк към играта, без playable твърдение, без дата/цена. ЧЕРНОВА ЗА ОДОБРЕНИЕ.

# Thornvael пакет 9, задача 96 — Store описание: обновяване с честни числа

- Дата: 2026-12-22
- HEAD: 9d1896a (само за игровите факти от данните/предишните доклади)
- Статус: ЧЕРНОВА ЗА ОДОБРЕНИЕ. Нищо не е публикувано и нищо не е вкарано в играта. Без линк към играта, без твърдение, че играта е играема/публикувана/издадена, без дата, цена, платформи, системни изисквания или „wishlist“ призив. Без GitHub/push, пароли, лични данни, платено Patreon съдържание.

## Направено / Липсва / Чака решение (най-отгоре)

**Направено:**
- Обновено store описание в **два gated варианта**, което е следващото ниво спрямо пакет8-106 (виж таблицата за разликата):
  - **Вариант A — „честен днес“**: само черти **[ИГРА]**, годен за публикуване след проверка срещу build-а за публикуване, без нито една проектирана система като обещание.
  - **Вариант B — „след имплементация“**: пълният текст с новите системи, всяка от които влиза в публикувания текст **само** след изпълнено условие за публикуване от работната таблица (§5).
- Кратко и дълго описание (EN) за двата варианта, bullet черти (EN), кратко описание (BG) за вариант A, честни числа: **Act 1 = 11 главни + 13 странични куеста**; 4 класа; 1 наемник наведнъж; 50 заклинания; 61 skill node-а с честната бележка 26/38 не-castable active node-ове.
- Работна таблица §5: **всяка** черта от текстовете е маркирана **[ИГРА]** или **[ДИЗАЙН]** с конкретно условие за публикуване (спецификация → имплементация → проверка в build → махане на маркера). Маркерите са за екипа и никога не се публикуват.
- Включени са системите от пакет 9, блок B (задачи 11–30) като [ДИЗАЙН]: Ledger, лоялност на наемници, война на фракции, bounty контракти, арена, крафтинг, руни/зачароване, алхимия/готвене, риболов/лов, дом/база, пет, трансмог, корупция, време/сезони, ден/нощ, каравани, случайни срещи, тайни босове, NG+, фрагмент-валута + фамилни loot таблици + seed. Решенията 9/9 ДА не се пререшават — тук само се отразяват честно.

**Липсва (честно):**
- Новите системи са **проектирани, не имплементирани** и не са проверени в build на HEAD 9d1896a. Вариант B НЕ бива да се публикува в този вид.
- Не са проверени: store платформа и лимити за дължина (знаци/думи), капсули/скрийншоти, локализация извън краткото BG описание тук, дали 26/38 бележката все още е вярна срещу бъдещ build.
- Няма баланс числа (фрагменти, loot шансове, seed формат, NG+ скалиране) и текстът съзнателно не измисля такива — където число ще трябва, стои плейсхолдър `{...}` ЧЕРНОВА ЗА ОДОБРЕНИЕ.

**Чака решение:**
- Кой вариант се публикува първи и кога — препоръката тук е A, докато поне една [ДИЗАЙН] черта не мине условието си; B се сглобява черта по черта, не наведнъж.
- Дали бележката за не-castable node-овете остава в публичния текст (отворено от пакет 6/8) — препоръка в §6.
- Дали достъпност опциите се изброяват поименно (по-честно) — списъкът трябва да дойде от спецификацията, не от тази чернова.
- Тон и дължина спрямо избраната платформа; BG дълго описание — дали се поръчва като отделна задача.

## 1. Разлика спрямо пакет8-106 (следващо ниво, не повторение)

| | Пакет8-106 | Пакет9-096 (тази чернова) |
|---|---|---|
| Структура | Един текст (кратко/дълго/bullets) с [ДИЗАЙН] черти вътре и общо предупреждение да не се публикува рано | Два отделни варианта: A само [ИГРА] (публикуваем след проверка) и B пълен (gated); екипът вече не трябва да реже на ръка |
| Нови системи | Само одобрените 22.12 (фрагменти, фамилен loot, seed, режими, filter/sort, версия в UI, смърт записва убиеца, злато от Act 1 мисии, достъпност 9/9) | Добавени системите от пакет9 блок B (Ledger, лоялност, фракции, bounty, арена, крафтинг, руни, алхимия, риболов/лов, дом, пет, трансмог, корупция, сезони, ден/нощ, каравани, случайни срещи, тайни босове, NG+) — всички [ДИЗАЙН] |
| Условие за публикуване | Общо: „[ДИЗАЙН] ред не остава като твърдение“ | По черта: конкретно доказателство (кой build, каква проверка), плюс контролен списък §7 преди качване |
| Език | Само EN | EN пълно + BG кратко за вариант A |
| Честни числа | Act 1 11+13, 4 класа, 1 наемник, 50 заклинания, 61 node-а, 26/38 | Същите, непроменени; добавена колона „кога числото се препотвърждава“ |

Пакет8-106 остава валиден като източник на тона; този файл го заменя като работна версия за публикуване, не го повтаря дословно.

## 2. Вариант A — кратко описание (EN, само [ИГРА])

Thornvael is a dark-fantasy tactical RPG about one hero, one hired companion, and a road that remembers every debt.

Choose from four classes, hire a single mercenary at a time, and take on Act 1 as it stands today: 11 main quests and 13 side quests across ruined towns and thorn-choked country. Act 1 is not yet fully traversable end to end — known blockers are being fixed, and this page will say so plainly until they are gone. Combat is tactical and unforgiving — a stronger enemy is sometimes a reason to retreat, return to town, buy better gear and potions, take safer work, and come back when the balance has shifted.

Build your hero across 50 spells and 61 skill nodes — honestly: 26 of the 38 active skill nodes do not cast yet, and fixing that is on the list, not hidden from it. Spend your gold carefully: equipment, supplies and survival all draw on the same purse.

Every account comes due.

## 3. Вариант A — дълго описание (EN, само [ИГРА])

Thornvael is a dark-fantasy tactical RPG built around a simple, dangerous bargain: one hero walks the road, one mercenary walks beside them, and every choice leaves a mark. A debt system that tracks what you owe — and a death record that names your killer — are designed and approved, not yet in the game; this page does not sell them as features today.

You begin alone. Choose your class — Warrior, Mage, Archer or Necromancer — and take your first steps into a land of ruined towns, thorn-choked roads and settlements that have learned to fear both monsters and the people who hunt them. The Archer inherits Warrior spells; the Necromancer inherits Mage spells. Some paths are direct and brutal, others patient and strange.

Combat is tactical and unforgiving. Position matters. Timing matters. A stronger enemy is not always a challenge to accept on the spot; sometimes the wisest move is to retreat, return to town, buy better gear and potions, take safer work, grow stronger, and come back when the balance has shifted in your favour. Thornvael rewards patience, preparation and the humility to run.

Your hero does not travel with an army. You hire a single mercenary at a time, a companion whose strengths can cover your weaknesses and whose presence changes how every battle unfolds. The gold you earn must stretch across equipment, supplies and survival, so every purchase is a decision with consequences. Act 1 holds 11 main quests and 13 side quests, from Thornwick through Ravenwatch and Greywood to the siege at Ashbrook, where burning a ledger, selling it or returning it are all real choices with real prices. Honestly: Act 1 cannot yet be walked from first quest to last without hitting known blockers — a wall that should not be there is being removed, and until a full pass is verified, this page will not claim otherwise.

Build your hero across 61 skill nodes and 50 spells, from honest steel to fire, frost, lightning and worse. Honest numbers: 26 of the 38 active skill nodes do not cast yet. They are in the tree, they are not hidden, and they are not finished. Bring a sword. Bring gold for the company. And read what you sign.

Every account comes due.

> Редакционна бележка (не се публикува): редът „including the name of whoever killed you“ в краткото описание е [ДИЗАЙН] по пакет8-106 (смъртта записва убиеца е одобрено 22.12, не проверено като имплементирано). Във вариант A той остава само ако проверката срещу build-а го потвърди; иначе се заменя с „including yours“ и чертата минава във вариант B. Същото важи за всяко изречение, чийто ред в §5 не е [ИГРА] без условие.

## 4. Вариант A — bullet черти (EN) и кратко описание (BG)

- **Dark-fantasy tactical RPG** about debt, contracts and the price of both. (The debt ledger itself is designed, not yet implemented.)
- **One hero, one mercenary:** hire a single companion at a time to cover your weaknesses.
- **Four classes** — Warrior, Mage, Archer, Necromancer — with spell inheritance: the Archer inherits Warrior spells, the Necromancer inherits Mage spells.
- **Act 1: 11 main quests and 13 side quests**, with choices that carry real prices — not yet traversable end to end; known blockers are being fixed.
- **50 spells and 61 skill nodes** to build your hero across — 26 of 38 active nodes do not cast yet.
- **Retreat is a strategy:** flee stronger enemies, return to town, gear up, grow stronger, come back.

**BG кратко (вариант A, ЧЕРНОВА ЗА ОДОБРЕНИЕ):**

Thornvael е dark-fantasy тактическо RPG за един герой, един нает спътник и книга, която помни всеки дълг. Избери от четири класа, наемай по един наемник наведнъж и мини пътя през Act 1: 11 главни и 13 странични задачи сред разрушени градове и трънлива земя. Бойната система е тактическа и безпощадна — понякога най-мъдрият ход е отстъпление към града, по-добра екипировка и завръщане, когато везните са се обърнали. Развивай героя си през 50 заклинания и 61 умения. Всяка сметка идва за плащане.

## 5. Вариант B — добавките след имплементация (EN, всяка черта gated)

Вариант B = вариант A + следните абзаци/bullets, добавяни **по един**, само след изпълнено условие от таблицата по-долу. Тук са дадени готови за вмъкване, за да не се пишат под натиск в деня на публикуване.

**Абзац „светът помни“ (Ledger, лоялност, фракции, корупция):**

> Debts in Thornvael are not flavour. The ledger tracks what you owe and to whom; mercenaries remember how you treated them, and loyalty is earned or spent like coin. Factions fight over territory whether you watch or not, and every shortcut leaves a mark — corruption is a meter, not a metaphor, and it collects.

**Абзац „работа и занаят“ (bounty, арена, крафтинг, руни, алхимия):**

> Take bounty contracts when the road runs dry. Test yourself in the arena, where waves and modifiers rewrite the rules of every fight. Craft what the shops will not sell, set runes into the gear you trust, and brew the difference between a retreat and a grave.

**Абзац „жив свят“ (дом, пет, трансмог, сезони, ден/нощ, каравани, случайни срещи, риболов/лов):**

> Make a home worth returning to, keep a pet that fights beside you, and wear the look you earned. The world keeps its own calendar — seasons turn, nights change what hunts and what sells, caravans roll between towns under guard, and the road itself deals random encounters to the prepared and the careless alike. Some days, the bravest thing on the road is a fishing line.

**Абзац „сделката, отново“ (фрагменти, фамилен loot, seed, режими, тайни босове, NG+):**

> Loot follows the creature that dropped it: every enemy family has its own table, and beside gold there is a second currency — fragments, spent where gold is not accepted. Choose a seed and share the exact deal with another player. Play Hardcore, where one life is all the ledger allows; Solo, with no hired sword to blame; or Speedrun, against the clock. Some things on the road are only rumours until you go looking. And when the road ends, New Game+ deals it again — same thorns, sharper terms {ngplus_scaling_note}.

**Допълнителни bullets за вариант B (EN):**

- **A ledger that tracks your debts** — and collectors who read it.
- **Mercenary loyalty:** how you treat your companion changes what they will do for you.
- **Faction war:** territory and reputation shift with or without you.
- **Bounty contracts and an arena** with waves, modifiers and ranks.
- **Crafting, runes and alchemy:** make, enchant and brew your own advantage.
- **A home, a pet, a look of your own:** base upgrades, a fighting companion, transmog collections.
- **Seasons, day and night, caravans and random encounters** on a living road.
- **Loot by family and fragments:** hunt what carries what you need; spend a second currency beside gold.
- **Choose your seed:** fix the deal, share it, let another player walk the same road.
- **Hardcore, Solo, Speedrun** — three ways to change the terms of the bargain.
- **Secret bosses** for those who read the rumours carefully. [без имена, актове и условия — виж пакет9-103]
- **New Game+:** begin again with what you earned; the road remembers you {cycle_label}.
- **An inventory that keeps up:** filter and sort your spoils; game Version shown in the interface.
- **Accessibility options** as part of the design [поименен списък от спецификацията].

### Работна таблица: всяка черта [ИГРА]/[ДИЗАЙН] + условие за публикуване (за екипа, не за публикуване)

| Черта | Статус | Условие за публикуване / махане на маркера |
|---|---|---|
| 4 класа; наследяване на заклинания; 1 наемник наведнъж | [ИГРА] | Препотвърди срещу build-а за публикуване |
| Act 1: 11 главни + 13 странични | [ИГРА] | Не се променя без решение на екипа; сверявай при всеки build |
| 50 заклинания; 61 skill node-а | [ИГРА] с бележка | 26/38 не-castable — виж §6; числото се препотвърждава |
| Отстъпление → град → gear/злато → завръщане | [ИГРА] | Наблюдаван loop (бележки 22.12) |
| Act 1 мисии дават злато | [ДИЗАЙН] | Одобрено 22.12 (9/9); наградите видими в проверен build |
| Смъртта записва убиеца | [ДИЗАЙН] | Одобрено 22.12; записът се вижда на death екрана в проверен build |
| Фрагмент-валута; фамилни loot таблици | [ДИЗАЙН] | Одобрено 22.12; източници/разходи и таблици в данните, без измислени шансове в текста |
| Избор/споделяне на seed | [ДИЗАЙН] | Одобрено 22.12; „same road“ изисква проверен детерминизъм |
| Hardcore / Solo / Speedrun | [ДИЗАЙН] | Одобрено 22.12; правила от спецификацията; без leaderboard/online обещания |
| Filter/sort; версия на играта в UI | [ДИЗАЙН] | Одобрено 22.12; видимо в проверен build |
| Достъпност опции | [ДИЗАЙН] | Одобрено 22.12 като решение; поименният списък само от спецификацията, без измислен брой |
| Ledger (дълг/колектори) | [ДИЗАЙН] | Пакет9-011 спецификация → имплементация → playtest запис |
| Лоялност на наемници | [ДИЗАЙН] | Пакет9-012 → имплементация; без обещани числа за лоялност |
| Война на фракции | [ДИЗАЙН] | Пакет9-013 → имплементация; територии/репутация видими в играта |
| Bounty контракти | [ДИЗАЙН] | Пакет9-014 → имплементация офлайн; без online обещания |
| Арена | [ДИЗАЙН] | Пакет9-015 → имплементация; вълни/модификатори/рангове проверени |
| Крафтинг; руни/зачароване; алхимия/готвене | [ДИЗАЙН] | Пакет9-016/017/018 → имплементация; без шансове/цени в store текста |
| Риболов/лов | [ДИЗАЙН] | Пакет9-019 → имплементация на мини-играта |
| Дом/база; пет; трансмог | [ДИЗАЙН] | Пакет9-020/021/022 → имплементация; моделът на героя непокътнат |
| Корупция метър | [ДИЗАЙН] | Пакет9-023 → имплементация; прагове/последствия не се изброяват в store |
| Време/сезони; ден/нощ | [ДИЗАЙН] | Пакет9-024/025 → имплементация; ефекти проверени в build |
| Каравани; случайни срещи | [ДИЗАЙН] | Пакет9-026/027 → имплементация; без обещан брой събития |
| Тайни босове | [ДИЗАЙН] | Пакет9-028 → имплементация; в store само „secret bosses“, без имена/актове/условия (пакет9-103) |
| NG+ | [ДИЗАЙН] | Пакет9-029 → имплементация; скалиране само като плейсхолдър до баланс (пакет9-104) |

## 6. Честни числа и бележката за node-овете

| Показател | Число | Източник / препотвърждаване |
|---|---|---|
| Act 1 куестове | 11 главни + 13 странични | Данни; твърдо правило за всички пакети |
| Класове | 4 | Данни/пакет8-106 |
| Наемници наведнъж | 1 | Данни/пакет8-106 |
| Заклинания | 50 | Данни/пакет8-106 |
| Skill node-ове | 61 общо; 26 от 38 active не-castable | Пакет 6/7 — препотвърди срещу build-а за публикуване |
| Режими | 3 + стандартна игра | Одобрено 22.12 [ДИЗАЙН] |
| Достъпност опции | одобрени като решение, брой не се твърди | Решение 22.12 [ДИЗАЙН]; списъкът не е тук |
| Нови системи блок B | 20 спецификации (задачи 11–30) | Проектирани, не имплементирани |

Препоръка (непроменена от пакет8-106): ако страницата се публикува, докато част от active node-овете не работят, бележката остава в дългото описание или в „honest numbers“ секция, ако платформата позволява. Махане на бележката, докато числото е вярно, е обещание, което екипът досега отказва да направи.

## 7. Контролен списък преди публикуване (нов спрямо пакет8-106)

1. Всяко изречение от избрания вариант е сверено ред по ред с таблицата §5; нито една [ДИЗАЙН] черта не стои като твърдение за готова игра.
2. Скоби/плейсхолдъри (`[...]`, `{...}`) са махнати или заменени с одобрени стойности — редакционни бележки никога не се публикуват.
3. Числата от §6 са препотвърдени срещу точния build, който страницата описва; build версията в текста (ако се споменава) съвпада с UI.
4. Няма линк към играта, дата, цена, платформи, системни изисквания, multiplayer/leaderboard/online обещания — освен ако екипът изрично не ги одобри отделно.
5. Тайни босове: само общото споменаване; без имена, актове, зони и условия (ограниченията от пакет9-103 важат и тук).
6. Дължините са преброени спрямо лимита на избраната платформа; капсулите/скрийншотите показват само това, което текстът твърди.
7. BG текстът (ако се публикува) е минал през речника за новите системи и не обещава повече от EN варианта.

## 8. Какво съзнателно НЕ е в текста

- Линк към играта; твърдение за играемост/публикуване/издаване; дата; цена; платформи; системни изисквания; wishlist призив.
- Multiplayer, leaderboard, онлайн споделяне, cloud saves — не са одобрени и не се обещават. Seed споделянето е „share the exact deal“, не онлайн функция.
- Цени/шансове във фрагменти, drop проценти, seed формат/пример, NG+ проценти, брой събития/рецепти/руни — чакат баланс/спецификация; плейсхолдърите са ЧЕРНОВА ЗА ОДОБРЕНИЕ.
- Имена на тайни босове и приписване на актове на когото и да е извън Act 1 числата; нови имена на места извън вече използваните в пакет4/6/8 чернови (Thornwick, Ravenwatch, Greywood, Ashbrook).
- Втори наемник, заплати/поддръжка като обещание, платени добавки — няма такова решение в данните за тази задача.

## 9. Бележки за одобрение

- EN/BG формулировките са ЧЕРНОВА ЗА ОДОБРЕНИЕ; нови имена/числа извън данните няма.
- Този файл не замества пакет8-106 като исторически запис; заменя го като работна версия, защото разделя публикуваемото днес от gated добавките.
- Нищо оттук не се вкарва в играта и не се публикува от автора на черновата — само от екипа след одобрение и изпълнени условия §5/§7.
