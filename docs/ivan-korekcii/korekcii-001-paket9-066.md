> **КОРЕКЦИЯ — пакет КОРЕКЦИИ, задача 1 (2026-12-22).** Канонът е решен от Ивайло: канон = данните — **Vesperion е Act 3, Ashkarath е Act 4**. Този файл е коригирана версия на `thornvael-paket9/paket9-066.md`; оригиналът не е презаписан. Променени са само местата с обратния акт (таблица в korekcii-001.md). Исторически цитати на старата размяна, където са оставени за проследимост, са история, не канон. Механизмите (3 светини при Vesperion, „Пепелен печат“ при Ashkarath) остават при същите босове; менят се само актовете/зоните.

# Thornvael — пакет 9, задача 66: FAQ — нови системи за играчи (40 въпроса)

- Дата: 2026-12-22
- HEAD: 9d1896a — **текстова чернова, не от repo**: този доклад е писан от заданието за пакет 9 и от текстовете на пакет 8, не е извличано нищо от repo и новите системи не се твърдят като налични в този HEAD.
- **Направено:** точно 40 въпроса и отговора на английски, номерирани, от гледна точка на играч: статус и честност, Ledger, лоялност на наемници, фракции и bounty контракти, арена, крафтинг, руни и зачароване, алхимия и готвене, риболов и лов, дом/база, пет, трансмог, корупция, време/сезони, ден/нощ, каравани, случайни срещи, тайни босове, New Game+, интеграцията Fragments + enemy-family loot tables + World Seed и практическите ръбове около Filter/Sort, "Slain by {killer}", Accessibility, Version и златото от мисии в Act 1. Act 1 = 11 главни + 13 странични куеста.
- **Липсва (честно):** имплементация, дати, точни правила и числа за новите системи — FAQ-то съзнателно не ги измисля и всеки отговор казва "decided / designed / planned", а не "готово". Не е проверено къде ще живее FAQ-то (в играта, извън нея или и двете), нито дали дължината на отговорите се побира в предвидения екран.
- **Чака решение:** одобрение на 40-те въпроса и на тона на честност; дали FAQ-то се показва преди имплементация, или всеки отговор излиза чак когато системата му работи; всички чернови имена, правила и числа, които екипът добави по-късно — **ЧЕРНОВА ЗА ОДОБРЕНИЕ**.
- Статус: чернова за одобрение. Нищо не е публикувано, нищо не е вкарано в играта. Решенията 9/9 ДА не се пререшават тук; те се прилагат, не се обсъждат отново.

## Разлика спрямо пакет 8

- Пакет 8, задача 109 (`paket8-109.md`) е FAQ с 30 въпроса само за решенията 9/9 и за Ledger-а като единствена нова система в дълбочина: "какво е това" и "кога идва".
- Тук са 40 нови въпроса за следващото ниво: системите от блок B на пакет 9 (Ledger, лоялност на наемници, война на фракции, bounty контракти офлайн, арена, крафтинг, руни/зачароване, алхимия/готвене, риболов/лов, дом/база, пет, трансмог, корупция, време/сезони, ден/нощ, каравани, случайни срещи, тайни босове, New Game+ и интеграцията на фрагмент-валутата с loot таблиците по семейство врагове и Seed на света). Въпросите са практическите на играча: "мога ли да го игнорирам", "мога ли да загубя нещо завинаги", "задължително ли е за историята", "какво става, ако се проваля".
- Нито един въпрос от пакет 8 не е повторен дословно; където темата се застъпва (статус, стари записи, злато от Act 1), въпросът е зададен от друг ъгъл и отговорът е нов.
- Старото твърдение, че главната история в Act 1 не плаща злато, остава пенсионирано и тук не се връща; въпрос 38 го замества с одобреното решение за злато от мисии.

## Термини — приложен речник `paket8-098.md`

- Валута: **Fragments** / "Фрагменти"; златото остава отделна валута.
- Loot: **enemy-family loot tables** / "loot таблици по семейство врагове".
- Светът: **World Seed**, в UI кратко **Seed** / "Seed на света", в UI "Seed".
- Режими: **Hardcore**, **Solo**, **Speedrun** — с главна буква, като имена на режими; Solo означава без наемници.
- Инвентар: **Filter**, **Sort**, **Sort by …** / "Филтър", "Сортиране", "Сортирай по …".
- Версия: **Version** и "game version" / "Версия" и "версия на играта" — в текст за играча не се ползва друго име за версията.
- Смърт: **Slain by {killer}** / "Убит от {убиец}", полето е "killer" / "убиец".
- Act 1: **quest gold reward** / "злато от мисии"; Act 1 винаги 11 главни + 13 странични куеста.
- Достъпност: **Accessibility**, **Colorblind Mode**, **Text Size** / "Достъпност", "Режим при цветна слепота", "Размер на текста".

---

## Пълен текст — FAQ, 40 въпроса (EN)

### Status: designed, not finished

**1. Are the new systems playable right now?**
Honest answer: no claim like that is made here. The systems in this FAQ are decided and designed, not finished. They are described so you can see the shape of the road and judge it; none of them should be read as ready to play today.

**2. Which systems does this FAQ actually cover?**
The design wave named in the current plan: the Ledger and its collectors, mercenary loyalty, faction war, offline bounty contracts, the arena, crafting, runes and enchanting, alchemy and cooking, fishing and hunting, a home or base, a pet, transmog, a corruption meter, weather and seasons, day and night, caravans, random encounters, secret bosses, New Game+, and the way Fragments, enemy-family loot tables and the World Seed are meant to work together. A name on that list means a design exists; it does not mean a finished feature does.

**3. Can I ignore the systems I do not like?**
That is a design goal, stated plainly: optional systems should stay optional wherever the story allows it. Fishing, the arena, transmog and a home are meant to be roads you choose, not tolls you pay. Where a system touches the main road — debt, factions, corruption — the design intent is that you can see the choice before it costs you. Exact opt-outs are drafts until each system is implemented.

**4. What happens to my existing hero when these systems arrive?**
That is still not decided in this FAQ, and it will not be invented here. Save migration must be stated before a system ships, not discovered after it. When the answer exists, this is one of the first answers that gets rewritten with the facts.

### The Ledger and mercenary loyalty

**5. What happens if I cannot pay a Ledger debt?**
By design, an unpaid debt does not quietly disappear: the Ledger is patient, and collectors are polite, exact and persistent. What exactly follows — new terms, pressure, consequences in town — is a design draft, so this FAQ promises the pressure, not a specific punishment or a specific sum.

**6. Can I refuse to borrow at all?**
Yes, by design intent: debt is a choice with pressure attached, not a tax every hero must pay. If you never sign, the Ledger has nothing to collect. The interesting decision is meant to be whether the loan is worth its terms, not whether you noticed signing it.

**7. Can a mercenary leave me over loyalty?**
Loyalty is designed to matter, which means neglect, broken promises and unpaid wages are meant to have weight. Whether a mercenary can leave, refuse an order, or demand a personal matter be settled first is still being designed in detail; no threshold and no timeline is promised here.

**8. Is paying wages on time enough to keep loyalty?**
Pay is designed as the floor, not the whole house. A mercenary who is paid but repeatedly led into hopeless fights, ignored, or promised what never arrives should not read as loyal just because the coins were punctual. The exact formula is a draft — the intent, that loyalty is earned in more than one currency, is settled.

### Factions and bounty contracts

**9. Do I have to pick a faction forever?**
Faction war is designed around allegiance that can be seen and remembered, so choices are meant to leave a mark. Whether allegiance can be changed, at what cost, and whether some doors close permanently are design details still being locked. This FAQ will not promise that every door can be reopened.

**10. Can faction war change towns and shops?**
Territory and reputation are the heart of the design, so who holds a road or a town is meant to be felt in prices, patrols, welcome and work available. Which of those effects ship, and how strongly, is a draft. The promise is direction, not a map of guaranteed changes.

**11. What does an offline bounty contract mean?**
It means bounty work is designed to exist without needing other players or a live service: contracts are generated for your world, your Seed and your road. You take the poster, hunt the name, and settle the account yourself. Reward sizes and contract rules are drafts until approved.

**12. Can I abandon a bounty, or let it expire?**
The design intent is that a contract is a commitment you can read before you sign it, including what walking away costs. Whether contracts expire, can be handed back, or follow you like a debt is not locked yet, so do not plan a strategy around an answer this FAQ has not given.

### Arena, crafting, runes and enchanting

**13. Is the arena required to finish the story?**
No. The arena is designed as a place of waves, modifiers and ranks for heroes who want violence with seats and a schedule. It is a test and a spectacle, not a gate on Act 1 and its 11 main quests and 13 side quests.

**14. What do arena ranks and waves actually reward?**
No figures are promised here. Ranks, wave composition and rewards are design drafts, and inventing a prize table in a FAQ would only create a promise nobody approved. When the arena is implemented, its rewards should be stated in numbers, in the arena, before you step onto the sand.

**15. Do I need crafting to finish Act 1?**
Crafting is designed as another way to prepare, beside buying, looting and quest rewards — not as the only way. Act 1 holds 11 main quests and 13 side quests, and the road is meant to remain walkable for a hero who never touches a workbench. If that ever changes, this answer must change with it, loudly.

**16. Can crafting fail and eat my materials?**
That risk is a design question still being answered. Some crafts may be safe and some may gamble; this FAQ will not tell you your materials are safe, or doomed, before the rules exist. Whatever the answer, it should be readable before you commit the materials, not after.

**17. What is the difference between a rune and enchanting?**
By design intent, a rune is a thing you place and can reason about, while enchanting is a change worked into the item itself. Slots, prices and permanence are drafts, and the names may still be approved differently; the distinction being designed is between what is socketed and what is inscribed.

**18. Can I remove a rune, or break an item by enchanting it?**
Removal and risk are exactly the details that must not be guessed. The design intent is that risk, if it exists, is stated before you accept it — never discovered in the breaking. Until the rules are locked, treat any confident answer you hear elsewhere as a draft wearing a uniform.

### Alchemy, cooking, fishing and hunting

**19. Do alchemy and cooking buffs stack?**
Stacking rules are a design draft. The intent is that preparation matters — what you drink and eat before a fight is part of the fight — without turning the hero into a walking pantry of overlapping bonuses. Durations and limits will be stated when they are approved, not estimated here.

**20. Are fishing and hunting required to eat or survive?**
They are designed as ways to gather, earn and prepare, not as a hunger tax on every road. A hero who buys food in town should not be punished for refusing a fishing rod. If any recipe or material only comes from the wild, that exclusivity is a draft decision still to be approved.

### Home, pet, transmog and corruption

**21. Is my home a safe place to store things?**
A home or base is designed around storage, upgrades and trophies: a place that remembers what the road made of you. Whether storage is unlimited, whether anything can threaten the home, and what each upgrade does are drafts. Do not store your only copy of a plan in a promise.

**22. Does a pet replace a mercenary, and how does it fit Solo?**
A pet is designed as a companion animal with its own behaviour and limits, not as a hired shoulder in fur. How it interacts with Solo — the mode without mercenaries — is a specific design question that must be answered in the mode's own terms before either ships. This FAQ will not smuggle the answer in.

**23. Does transmog change my stats or my hero's model?**
Transmog is designed as appearance only: the remembered look of gear you have earned, worn over the gear that protects you. It is not meant to change statistics, and the hero's model is not to be altered by a cosmetic choice. Collection rules are drafts until approved.

**24. Can corruption lock me out of an ending, and can it be undone?**
A corruption meter is designed so that certain power and certain choices leave a visible mark, with thresholds and consequences. Whether it can be cleansed, what it closes, and what it opens are among the most sensitive drafts in the whole design. This FAQ promises that the meter will be readable; it does not promise that every mark washes off.

### Weather, seasons, day and night, caravans, encounters

**25. Will weather and seasons punish my whole way of fighting?**
Weather and seasons are designed to change the road — visibility, travel, what hunts and what hides — not to secretly delete a hero's way of fighting. Effects, calendar and warnings are drafts. The intent is that you can prepare for the sky the way you prepare for an enemy: by reading it first.

**26. Do shops and enemies change at night, and can I wait for morning?**
Day and night are designed as a real cycle: different dangers, different doors open, different reasons to hurry or to camp. Whether waiting is allowed, what it costs, and who walks the night roads are details still being designed. No shopkeeper's hours are promised here.

**27. What happens if a caravan I escort is attacked or lost?**
Caravans are designed around roads, escorts and events that interrupt a journey with a decision. Failure is meant to be possible — an escort that cannot fail is just a walk — but its exact cost in goods, reputation or pay is a draft. Read the contract terms when they exist; do not trust a FAQ to have signed them for you.

**28. Can I avoid random encounters, and do my choices in them matter?**
Random encounters are designed as interruptions with choices, not as ambushes with only one button. Avoidance, negotiation, flight and fighting are the kinds of answers being designed; which encounters allow which answers is draft work. The intent is that the road asks questions, and your answer is remembered at least by you.

### Secret bosses and New Game+

**29. Are secret bosses the same as Ashkarath and Vesperion?**
No — treat them separately. In the current design placement, Vesperion belongs to Act 3 and Ashkarath belongs to Act 4; secret bosses are a different, hidden category whose conditions and zones are drafts. This FAQ gives no locations, no conditions and no hints, because a secret explained in a FAQ is just a quest with worse manners.

**30. What carries over into New Game+?**
What is kept, what is reset and how enemies scale are the core design questions of New Game+, and they are not locked in this FAQ. The intent is a second road that remembers the first without making it trivial. Exact carry-over lists are drafts until approved and implemented.

**31. Can New Game+ combine with Hardcore, Solo or Speedrun?**
Combinations of modes and New Game+ are design questions still being answered together, because each one changes what death, company and time mean. What is settled is that the contract must be readable before you sign it with a hero. This FAQ will not promise a combination before its rules exist.

### Fragments, families, the World Seed — and the practical edges

**32. How are Fragments, enemy-family loot tables and the World Seed meant to work together?**
By design: the World Seed sets the starting arrangement of a run, enemy-family loot tables tell you whose kin carry what kind of prize, and Fragments are the deliberate currency beside everyday gold. Together they are meant to turn farming from blind repetition into a readable plan: choose the world, learn the family, spend the rare currency on purpose. Sources, prices and rates are drafts — none are invented here.

**33. If two heroes share a World Seed, will they get the same drops?**
Sharing a Seed shares starting conditions, not outcomes. Enemy-family loot tables describe what a family tends to carry; they do not schedule the exact item into your hands. Whether drop luck itself is seeded, and how, is an implementation detail this FAQ will not guess.

**34. Will Filter and Sort help me find crafting materials in a full pack?**
That is exactly the kind of question Filter and Sort exist to answer: show me only materials, sort by what the workbench needs. The categories and sort orders are drafts, but the intent is settled — the best material in the bag only counts once you can see it before you sell it by mistake.

**35. What will the death record show when a new system kills me?**
The record is designed to name the killer plainly — "Slain by {killer}" — whether the teeth belonged to an arena wave, a night road or a collector's last argument. Dying twice to the same name is information. Prepare for that enemy, not for enemies in general.

**36. Will Accessibility cover the new screens too?**
Accessibility as a category is approved, and new screens are not exempt from it: Colorblind Mode, Text Size and the rest of the approved options are meant to apply wherever reading, seeing or pressing is required, including crafting, the arena and the Ledger. The individual option list stays a draft until each option is implemented and tested.

**37. Why should I quote the Version when I report a problem with a new system?**
Because two heroes arguing about the same road may be remembering different versions of the world. The Version shown in the UI turns "something broke" into evidence: which game version, which Seed, which mode, and what the death record named. That is a report a developer can actually use.

**38. Do Act 1 missions really pay gold, or is that an old rumour in reverse?**
By the approved design, Act 1 missions pay a quest gold reward as well as experience: 11 main quests carry the story and 13 side quests carry much of the purse, and the main road is meant to help fund itself. The older rule — main story pays experience only — is retired and should not be quoted as current. Amounts are drafts until approved and implemented.

**39. Will any of this be sold to me, or make the game pay-to-win?**
This FAQ makes no monetisation promise in either direction, because none is stated in the design material it is based on. What it can say honestly is that Fragments are designed to be earned through play beside gold, not described here as a shop currency. If that ever changes, players deserve to read it plainly, not discover it in a store window.

**40. How do I give feedback that actually helps?**
Name the system, quote the Version, give the Seed if the world matters, state the mode — Hardcore, Solo, Speedrun or none — and copy what the game itself showed you, including "Slain by {killer}" if death is the subject. Say what you expected, what happened, and what you did just before it. Precise reports change designs; vague ones only change moods.

---

## Бележки за одобрение (не са за екрана)

- Бройка: 40 въпроса, номерирани от 1 до 40, проверена машинно с grep по редовете на въпросите; резултатът се докладва заедно с файла.
- Нито един отговор не съдържа дата, цена, процент, праг или твърдение, че система е готова или играема; формулировките са "decided / designed / planned / draft" навсякъде, където правилото не е заключено.
- Vesperion е посочен в Act 3, Ashkarath — в Act 4 (въпрос 29), като отделни от тайните босове; няма подсказка за скрит противник и няма посочени условия или зони за тайни босове.
- Въпроси за комбинации (31), пренос в New Game+ (30), риск при крафтинг и зачароване (16, 18), изтриване на корупция (24) и стари записи (4) са съзнателно честни "не е заключено" вместо измислени правила.
- Въпрос 39 не обещава нищо за монетизация, защото в материалите за задачата няма такова решение; ако екипът има позиция, тя замества отговора дословно.
- Всички бъдещи имена, числа и правила, добавени към тези отговори при имплементация, са **ЧЕРНОВА ЗА ОДОБРЕНИЕ** до одобрението им.
