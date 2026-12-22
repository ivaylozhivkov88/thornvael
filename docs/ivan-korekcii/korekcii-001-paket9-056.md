> **КОРЕКЦИЯ — пакет КОРЕКЦИИ, задача 1 (2026-12-22).** Канонът е решен от Ивайло: канон = данните — **Vesperion е Act 3, Ashkarath е Act 4**. Този файл е коригирана версия на `thornvael-paket9/paket9-056.md`; оригиналът не е презаписан. Променени са само местата с обратния акт (таблица в korekcii-001.md). Исторически цитати на старата размяна, където са оставени за проследимост, са история, не канон. Механизмите (3 светини при Vesperion, „Пепелен печат“ при Ashkarath) остават при същите босове; менят се само актовете/зоните.

# Thornvael — пакет 9, задача 56: Крафтинг рецепти flavor (40)

- Дата: 2026-12-22
- HEAD: 9d1896a (текстова чернова, не от repo — честно: repo не е отваряно за тази задача; основата е paket8-026 за материалите по семейства и paket8-074 за предишния flavor)
- **Направено:** точно 40 нови flavor текста за крафтинг рецепти на английски, номерирани, свързани с материалите по семейства от paket8-026: кожи/сухожилия от зверове, кости/пепел/лен от неживи, метали/слитъци, елементни ядра, реагенти и билки/блатисти материали. Всеки запис посочва семейство-източник и станция (forge / tailor / alchemy по paket8-026).
- **Липсва:** съставки с количества, шансове, цени и ефекти в числа — не са измисляни като факт; не е сверявано предмет по предмет дали черновите имена съвпадат с изходите на 67-те рецепти в данните (forge 30, alchemy 20, tailor 17 по paket8-026).
- **Чака решение:** одобрение на всяко име и на връзката материал↔семейство врагове↔акт; кои рецепти са верижни надграждания и кои — нови. Всички имена по-долу са **ЧЕРНОВА ЗА ОДОБРЕНИЕ**.
- **Разлика спрямо пакет 8:** paket8-074 даде 20 общи крафтинг flavor текста без семейство и без станция. Тук е следващото ниво: 40 нови имена (без повторение на имената от paket8-074), всеки вързан към конкретно семейство материали от paket8-026 и към loot таблици по семейство врагове, така че flavor-ът подсказва къде се фарми материалът, без да обещава числа. Термините са сверени с речника paket8-098: enemy-family loot tables, Fragments, Filter / Sort by, Version — без забранените синоними.
- Решенията 9/9 ДА не се пререшават. Act 1 = 11 главни + 13 странични куеста. Vesperion е Act 3, Ashkarath е Act 4 — не се споменават в flavor текстовете. Нищо не се публикува и не се вкарва в играта.

## Бележки (ЧЕРНОВА ЗА ОДОБРЕНИЕ)

- Flavor се показва при преглед/отключване на рецептата; семейството-източник се показва и като UI подсказка („пада от: зверове“ — чернова текст), за да е фармът целенасочен.
- Без числа в flavor: ефектът идва от одобрените данни, не от художествения текст.
- Материалните id-та, споменати в скоби, са примери от данните по paket8-026; черновото име на рецептата не твърди, че такъв изход съществува в данните.

---

## Семейство: зверове — кожи и сухожилия, станция tailor (8)

1. **Fenhide Trail Jerkin** *(ЧЕРНОВА ЗА ОДОБРЕНИЕ; tailor; материал-пример: `cured-fen-hide-bundle`)* — "Cured where the fen wind does half the work. It shrugs off rain and remembers every briar it passed."
2. **Sinew-Bound War Bow** *(ЧЕРНОВА ЗА ОДОБРЕНИЕ; tailor; материал-пример: `salt-cured-sinew-coil`)* — "Salt keeps the sinew honest. The bow creaks before it breaks, which is more warning than most allies give."
3. **Oxhide Porter Harness** *(ЧЕРНОВА ЗА ОДОБРЕНИЕ; tailor; материал-пример: `tanned-oxhide-strap`)* — "Made for carrying what heroes drop. The straps are wide because regret is heavy."
4. **Beast-Tracker Leggings** *(ЧЕРНОВА ЗА ОДОБРЕНИЕ; tailor)* — "Stitched from hides that once ran from hunters. Now they help one keep up."
5. **Tusk-Button Hunting Coat** *(ЧЕРНОВА ЗА ОДОБРЕНИЕ; tailor)* — "The buttons are tusk, the pockets are deep, and the coat has survived three owners' worst ideas."
6. **Wolf-Grey Hooded Mantle** *(ЧЕРНОВА ЗА ОДОБРЕНИЕ; tailor)* — "Grey enough to vanish at dusk, warm enough to argue with winter."
7. **Sinew-Laced Shield Rim** *(ЧЕРНОВА ЗА ОДОБРЕНИЕ; tailor/forge)* — "Wood splits, iron bends, but sinew holds the rim together like a grudge holds a family."
8. **Fen-Stalker Soft Boots** *(ЧЕРНОВА ЗА ОДОБРЕНИЕ; tailor)* — "Soft soles for wet ground. The fen hears everything; these ask it politely not to."

## Семейство: неживи — кости, пепел и лен, станция tailor/alchemy (7)

9. **Mortuary Linen War Wrap** *(ЧЕРНОВА ЗА ОДОБРЕНИЕ; tailor; материал-пример: `mortuary-linen-tunic`)* — "Woven for the dead, borrowed by the living. It is lighter than it has any right to be."
10. **Ossuary Ash Incense Censer** *(ЧЕРНОВА ЗА ОДОБРЕНИЕ; alchemy; материал-пример: `ossuary-ash-incense`)* — "The smoke hangs low and thoughtful. Old bones, burned properly, keep their opinions to themselves."
11. **Bone-Plate Grave Guard Cuirass** *(ЧЕРНОВА ЗА ОДОБРЕНИЕ; tailor/forge)* — "Plates cut from things that no longer need them. The fit is respectful; the look is not."
12. **Ash-Dyed Mourning Sash** *(ЧЕРНОВА ЗА ОДОБРЕНИЕ; tailor)* — "Dyed with ash so the color cannot fade further. Grief, made practical."
13. **Reliquary Fingerbone Charm** *(ЧЕРНОВА ЗА ОДОБРЕНИЕ; tailor)* — "Whose finger is a question the maker refuses to answer. The charm works either way, allegedly."
14. **Grave-Linen Field Dressing** *(ЧЕРНОВА ЗА ОДОБРЕНИЕ; tailor)* — "Clean linen from an unclean place. Surgeons in Thornvael take what they can get."
15. **Crypt-Dust Chalk of Warding** *(ЧЕРНОВА ЗА ОДОБРЕНИЕ; alchemy)* — "Draw the line, mean the line. The dust remembers being a wall."

## Семейство: метали и слитъци, станция forge (10)

16. **Bog-Iron Marsh Blade** *(ЧЕРНОВА ЗА ОДОБРЕНИЕ; forge; материал-пример: `scrap-bog-iron-ingot`)* — "Bog iron is ugly, stubborn, and everywhere. So are the people who swear by it."
17. **Harbor-Steel Boarding Axe** *(ЧЕРНОВА ЗА ОДОБРЕНИЕ; forge; материал-пример: `refined-harbor-steel-bar`)* — "Refined where ships come home rusted. It bites rope, rail, and raider with equal manners."
18. **Star-Iron Oathkeeper Sword** *(ЧЕРНОВА ЗА ОДОБРЕНИЕ; forge; материал-пример: `star-iron-ingot`)* — "The metal fell from somewhere better. The smith insists the blade remembers altitude."
19. **Meteoric Slag War Hammer** *(ЧЕРНОВА ЗА ОДОБРЕНИЕ; forge; материал-пример: `meteoric-slag-chunk`)* — "Half stone, half iron, wholly rude. Doors and shields file the same complaint."
20. **Warden's Gatehouse Spearhead** *(ЧЕРНОВА ЗА ОДОБРЕНИЕ; forge)* — "Forged for holding a doorway against things that knock with claws."
21. **Salt-Tempered Harbor Falchion** *(ЧЕРНОВА ЗА ОДОБРЕНИЕ; forge)* — "Tempered in brine so the edge learns the sea's temper: patient, then sudden."
22. **Ironroot-Banded Tower Shield** *(ЧЕРНОВА ЗА ОДОБРЕНИЕ; forge)* — "Bands riveted like roots around a trunk. It does not flex; it negotiates."
23. **Copper-Filings Lightning Rod** *(ЧЕРНОВА ЗА ОДОБРЕНИЕ; forge; материал-пример: `copper-filings-phial`)* — "A rod that invites the storm to argue elsewhere. Villages pay well for elsewhere."
24. **Bitumen-Sealed War Lantern** *(ЧЕРНОВА ЗА ОДОБРЕНИЕ; forge; материал-пример: `bitumen-sealant-jar`)* — "Sealed against rain, wind, and the occasional thrown bucket. The flame keeps its counsel."
25. **Whetstone-True Dueling Knife** *(ЧЕРНОВА ЗА ОДОБРЕНИЕ; forge; материал-пример: `crude-whetstone-block`)* — "Kept honest on crude stone. A sharp knife and a clear conscience rarely travel together."

## Семейство: елементни ядра, станция forge/alchemy (6)

26. **Caldera Ember-Core Greatsword** *(ЧЕРНОВА ЗА ОДОБРЕНИЕ; forge; материал-пример: `caldera-ember-core`)* — "The core never quite cools. Sheathe it in leather and the leather files a protest."
27. **Void-Glass Assassin's Stiletto** *(ЧЕРНОВА ЗА ОДОБРЕНИЕ; forge; материал-пример: `void-glass-shard`)* — "Glass that drank the dark and kept the taste. It cuts quietly, as if apologizing."
28. **Ember-Core Forge Bellows** *(ЧЕРНОВА ЗА ОДОБРЕНИЕ; forge/alchemy)* — "Bellows that breathe warmer than the smith. Winter shifts end early now."
29. **Void-Glass Farseeing Lens** *(ЧЕРНОВА ЗА ОДОБРЕНИЕ; alchemy)* — "Look through it and distant things seem closer, and slightly less friendly."
30. **Caldera Ash War Paint** *(ЧЕРНОВА ЗА ОДОБРЕНИЕ; alchemy)* — "Ash from a mountain that argued with the sky. Worn by those planning similar arguments."
31. **Ember-Sealed Relic Coffer** *(ЧЕРНОВА ЗА ОДОБРЕНИЕ; forge)* — "The seal is warm to the touch. Thieves learn this exactly once."

## Семейство: реагенти и билки, станция alchemy/tailor (9)

32. **Tempered Flux Smith's Paste** *(ЧЕРНОВА ЗА ОДОБРЕНИЕ; alchemy; материал-пример: `tempered-flux-powder`)* — "Flux that forgives a hurried weld. The smith still charges for the hurry."
33. **Bog-Moss Poultice Wrap** *(ЧЕРНОВА ЗА ОДОБРЕНИЕ; alchemy/tailor; материал-пример: `bog-moss-poultice`)* — "Moss, cloth, and patience. Two of the three can be bought; the third is the recipe."
34. **Bitter-Gall Hunter's Draught Flask** *(ЧЕРНОВА ЗА ОДОБРЕНИЕ; alchemy; материал-пример: `bitter-gall-draught`)* — "The flask is small because nobody has ever asked for a second helping."
35. **Leyline-Spark Elixir Phial** *(ЧЕРНОВА ЗА ОДОБРЕНИЕ; alchemy; материал-пример: `leyline-spark-elixir`)* — "It hums near old stones. Away from them, it merely glows with nostalgia."
36. **Galvanic Ether Ampoule Case** *(ЧЕРНОВА ЗА ОДОБРЕНИЕ; alchemy; материал-пример: `galvanic-ether-ampoule`)* — "A padded case for a temperamental ampoule. The padding is for everyone's sake."
37. **Charred-Birch Signal Torch** *(ЧЕРНОВА ЗА ОДОБРЕНИЕ; alchemy; материал-пример: `charred-birch-twig`)* — "Burns bright, smells of a forest fire remembered politely. Signals carry for miles."
38. **Fen-Herb Smoke Bundle** *(ЧЕРНОВА ЗА ОДОБРЕНИЕ; alchemy)* — "Smoke that discourages insects, spirits, and unwanted conversation, in that order."
39. **Tallied-Bone Ledger Pointer** *(ЧЕРНОВА ЗА ОДОБРЕНИЕ; tailor; материал-пример: `tallied-bone-pointer`)* — "For pointing at debts in the ledger. The bone has seen many names; yours is not special."
40. **Herb-Stuffed Travel Pillow** *(ЧЕРНОВА ЗА ОДОБРЕНИЕ; tailor)* — "Stuffed with fen herbs so the road smells better than it sleeps. Morale is a material too."

---

## Проверка на броя

Зверове: записи 1–8 (8) · Неживи: записи 9–15 (7) · Метали: записи 16–25 (10) · Елементни ядра: записи 26–31 (6) · Реагенти и билки: записи 32–40 (9). **Общо: 40 flavor текста.** Броят е проверен машинно с grep по номерираните записи (виж финалния доклад на блока).
