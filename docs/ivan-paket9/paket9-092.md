# Thornvael пакет 9, задача 92: 10 поста — нови системи, един дизайн въпрос всеки

- Дата: 2026-12-22
- HEAD: 9d1896a (игрови факти, където са цитирани)
- Статус: ЧЕРНОВА ЗА ОДОБРЕНИЕ. Нищо не е публикувано. Без линк към играта, без твърдение, че играта е играема/публикувана/издадена, без дата/цена/платформи. Новите системи са проектирани, не имплементирани.

## Направено / липсва / чака решение

- **Направено:** 10 кратки поста на английски за по-широкия набор проектирани системи, всеки построен около един конкретен дизайн въпрос с варианти за отговор, хаштагове, честна бележка и визуална насока „какво да се покаже / какво да не се показва“ (бележките не се публикуват).
- **Разлика спрямо пакет8-102:** пакет8-102 беше 10 поста-дефиниции за деветте решения 9/9 (фрагменти, фамилни loot таблици, seed, режими, filter/sort, достъпност, Act 1 злато) във формати дефиниция/преди-след/правило на ledger-а. Тук ъгълът е друг: не обявяване на решение, а отворен дизайн въпрос към читателите за системи извън деветте (Ledger, лоялност, фракции, bounty/арена, крафтинг/руни, алхимия, дом/пет/трансмог, корупция, сезони/ден-нощ/каравани, NG+). Добавени са варианти A/B/C, правило „отговорът не е обещание“ и визуална честност за всеки пост.
- **Липсва:** баланс числа и имплементация (не са измислени); одобрени визуали за тези системи; поименни списъци (рецепти, модификатори, прагове) — съзнателно липсват.
- **Чака решение:** одобрение на текстовете/хаштаговете; дали вариантите се пускат като анкета или като отворен въпрос; ред на постовете спрямо devlog серията от задача 91, за да не се повтарят въпроси в същата седмица.

## Правило за цялата серия (може да се закачи като първи коментар/бележка, след одобрение)

> Design questions, honestly labelled: these systems are designed on paper, not implemented. Your answer helps us read the trade-off; it does not promise a feature or a date.

---

**1. Ledger debt — what happens when you cannot pay?**
Design question: a debt in Thornvael's designed Ledger has a creditor, not just a number. If you cannot pay, what reads fairest — a cut of future contract pay, collectors on the road, or closed services in that town?
#gamedev #indiegame #darkfantasy
*Честна бележка: проектирана система, не имплементирана; без лихви/числа. Визуал: само одобрен ledger/town draft с надпис design; НЕ mock Ledger UI. Чака одобрение.*

**2. Mercenary loyalty — what should be remembered?**
Design question: in the designed loyalty system, what should a mercenary remember most — being paid on time, being healed, or not being left behind? And what should never be forgiven?
#rpg #indiedev #gamedev
*Честна бележка: без формули/прагове. Визуал: одобрен наемник draft; НЕ loyalty meter UI. Чака одобрение.*

**3. Faction standing — gold or deeds?**
Design question: factions in the design keep their own page on you. Should bad standing be bought back with gold, earned back with deeds, or both — at different prices?
#darkfantasy #indiegame #rpg
*Честна бележка: без имена на фракции извън данните и без репутационни числа. Визуал: одобрен банер/град draft; НЕ карта с твърдени територии като готов факт. Чака одобрение.*

**4. Bounty or arena — which contract first?**
Design question: a named bounty with a known purse and an unknown road, or an arena run with a harsh modifier announced before the gate? Offline contracts, designed on paper — which would you sign?
#gamedev #indiegame #darkfantasy
*Честна бележка: bounty е офлайн по дизайн; без онлайн/класации обещания, без награди числа. Визуал: одобрен bounty board/arena draft; НЕ списък с реални контракти. Чака одобрение.*

**5. Rune failure — what may it cost?**
Design question: runes and enchanting are designed with a risk line. On failure, what may it cost — only the rune, the rune and the fee, or damage to the item that must be repaired?
#rpg #gamedev #indiedev
*Честна бележка: без шансове/цени. Визуал: одобрен руни draft лист с design надпис; НЕ enchanting екран. Чака одобрение.*

**6. Crafting routes — recipe as a map?**
Design question: if a crafting recipe needs material only one kind of enemy carries, the recipe becomes a route plan. Good pressure, or a farming sentence? Alchemy and cooking buffs: stack, or replace?
#indiegame #rpg #gamedev
*Честна бележка: без рецепти/материали числа. Визуал: одобрени станции/пропове draft; НЕ рецептен UI. Чака одобрение.*

**7. Home, pet, transmog — what earns its place?**
Design question: between contracts, what would you actually use — a home with storage and trophies, a pet that helps outside combat, or transmog collections? Which gets cut first if scope bites?
#darkfantasy #indiedev #rpg
*Честна бележка: петът не се обещава като боен заместител на наемник; трансмог без промяна на модела. Визуал: одобрен интериор/пет draft; НЕ home/pet/wardrobe UI. Чака одобрение.*

**8. Corruption thresholds — visible or felt?**
Design question: corruption in the design keeps a meter and thresholds. Should thresholds be shown plainly before you cross them, hinted by the world's reaction, or learned only by crossing?
#darkfantasy #gamedev #indiegame
*Честна бележка: без прагове/последствия числа. Визуал: одобрен aura/effect draft; НЕ corruption meter UI като готов. Чака одобрение.*

**9. Seasons, night, caravans — what changes your plan?**
Design question: designed weather/seasons, day/night and moving caravans would change roads, shops and prices. Which one changes how you plan a contract — and which effect would feel unfair without warning?
#indiegame #indiedev #rpg
*Честна бележка: без календар/цени/маршрути числа. Визуал: одобрен град/сезон draft; НЕ карта с твърдени караванни пътища като факт. Чака одобрение.*

**10. New Game+ — what carries over?**
Design question: NG+ in the design reopens the account at higher pressure. What should carry over — gear, gold, debts, reputation, nothing but the hero's name in the ledger?
#rpg #darkfantasy #gamedev
*Честна бележка: без скалиране числа и без обещание за награди. Визуал: одобрена емблема/лого draft; НЕ NG+ екран за избор. Чака одобрение.*

---

## Бележки за екипа (махват се преди публикуване)

- Никой пост не съдържа линк, дата, цена, платформи или твърдение за играемост/публикуване; всички системи са рамкирани като проектирани на хартия.
- Решенията 9/9 ДА не са тема тук и не се пререшават; ако се споменат при редакция, остават взети решения.
- Act 1 = 11 главни + 13 странични не е насилвано в постовете; при добавяне се пише само 11+13.
- Vesperion/Ashkarath не са споменати, акт не им е приписван.
- Въпросите към читателите не обещават имплементация, награда или достъп; всяко бъдещо име/число извън данните = ЧЕРНОВА ЗА ОДОБРЕНИЕ.
