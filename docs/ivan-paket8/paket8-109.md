# Thornvael — пакет 8, задача 109: FAQ — нови системи (30 въпроса)

- Дата: 2026-12-22
- HEAD: 9d1896a (само за контекста на старите текстове; новите системи по-долу НЕ са твърдени като налични в този HEAD)
- **Направено:** точно 30 въпроса и отговора на английски за играчи относно новите системи и решенията 9/9 на Ивайло от 22.12.2026 (всички ДА, не се пререшават): общ статус и честност (1–4), фрагмент-валута (5–8), фамилни loot таблици (9–11), избор на seed (12–14), hardcore/solo/speedrun режими (15–19), filter/sort в инвентара (20–21), смъртта записва убиеца (22–23), достъпност опции (24–25), злато от Act 1 мисии (26–27), версия на build-а в UI (28), Ledger (29), стари записи и обратна връзка (30). Act 1 = 11 главни + 13 странични куеста.
- **Липсва:** дати, точни правила и числа за новите системи — FAQ-то съзнателно не ги измисля; всеки отговор казва „designed/planned“, а не „готово“. Не е проверено къде ще живее FAQ-то (в играта, извън нея, или и двете) и какъв формат поддържа.
- **Чака решение:** одобрение на 30-те въпроса и тона на честност; дали FAQ-то се показва преди имплементация на системите, или всеки отговор се публикува чак когато системата му работи; точните термини в UI (фрагменти, фамилии, режими).
- Статус: чернова за одобрение. Нищо не е публикувано, нищо не е вкарано в играта, без GitHub/push/пароли/лични данни, **без линк към играта и без твърдение, че играта или новите системи са готови/играеми**. Имена и числа извън данните: няма измислени числа; всяко бъдещо число е ЧЕРНОВА ЗА ОДОБРЕНИЕ.

## Разлика спрямо пакети 5–7 (проверено набързо)

- Пакет 7, задача 94 е FAQ с 24 въпроса за **стария** цикъл (град, екипиране, записи, известни бъгове); нито един въпрос там не е за фрагменти, seed, режими, filter/sort или достъпност. Старите loading съвети изрично изключват тези системи като непотвърдени.
- Тук въпросите са само за новите системи и за самия им статус. Единственото пряко противоречие със стар текст е златото: FAQ 94, въпрос 7 и старите loading съвети казват, че Act 1 главната история плаща опит, не злато — новото решение го променя, затова въпроси 26–27 са написани като поправка и старите отговори трябва да се пенсионират при имплементация.

---

## Пълен текст — FAQ, 30 въпроса (EN)

### Status: what is decided, what is built

**1. Are these new systems in the game already?**
Honest answer: they are decided and designed, not finished. The direction has been approved — fragment currency, family loot tables, seed choice, hardcore/solo/speedrun modes, inventory filter and sort, death recording the killer, accessibility options, gold from Act 1 missions, and the build version shown in the UI. This FAQ describes that design. It does not claim any of it is ready to play today.

**2. Why announce systems before they are ready?**
Because the decisions change how the rest of the game is built, and players deserve to know the shape of the road before they are asked to walk it. Announcing the design is not the same as shipping it, and this FAQ keeps that line visible in every answer.

**3. When will each system arrive?**
No dates are promised here, on purpose. Each system arrives when it works, is tested, and its texts match what it actually does — not when a FAQ needs a date. If an answer below ever contradicts the game in front of you, trust the game and report the answer.

**4. Can these decisions still change?**
The nine decisions themselves are settled: they were approved as a direction and are not being re-argued. Details inside them — names, exact rules, numbers — are still design drafts until implementation locks them. That is why this FAQ explains the intent and avoids inventing figures.

### Fragments

**5. What are fragments?**
Fragments are a second currency beside gold, designed for the choices gold is too ordinary to make. Gold pays for the everyday — gear, potions, wages. Fragments are meant to be kept, counted, and spent deliberately. Exactly what they will buy is a design draft until the spending list is approved.

**6. How will I earn fragments?**
By design, fragments are earned through play rather than bought with gold, so that the two currencies measure different things: gold measures trade, fragments measure achievement and choice. The precise sources are not locked yet, and this FAQ will not invent a drop rate.

**7. Should I save fragments or spend them as they come?**
The design intent is that saving is a real option, not a trap: a fragment kept is a choice kept open. If a purchase solves the fight in front of you, spend. If it only makes you feel richer, wait.

**8. Will fragments replace gold?**
No. Gold remains the everyday currency of towns, shops, and hirelings. Fragments sit beside it for rarer decisions. A hero rich in fragments and poor in gold will still have an awkward conversation at the potion stall.

### Family loot tables

**9. What is a family loot table?**
It means loot is organised by creature family: kin share habits and hoards, so what one member drops tells you something about what its relatives carry. Hunting becomes knowledge, not just luck — learn the family, and you learn where the prize lives.

**10. Does that mean I should farm one family over and over?**
If that family carries what your build needs, yes — that is the system working as designed. The common kin pay for the road; the rarer kin carry the family's best secret. When the prize changes, change the family, not just the hunting ground.

**11. Will family tables make drops predictable and boring?**
Predictable in direction, not in detail. The design tells you whose blood to spill for a kind of reward; it does not hand you the exact item on a schedule. Luck still deals the cards — the family just chooses the deck.

### Seed choice

**12. What is a seed?**
A seed is the starting condition from which a run's world is generated: the same seed produces the same starting arrangement, a different seed produces a different one. It is the first decision the world makes about itself, before your hero takes a step.

**13. Why would I choose a seed instead of taking a random one?**
To repeat a world you enjoyed, to compare runs fairly, or to share starting conditions with another player. Sharing a seed shares the beginning, not the outcome — you still have to walk the road yourself.

**14. Does the seed change the story or Act 1's quests?**
Act 1 remains 11 main quests and 13 side quests. The seed concerns arrangement and conditions, not rewriting the story. If implementation ever draws that line differently, this answer gets rewritten with the facts.

### Modes: hardcore, solo, speedrun

**15. What is hardcore mode?**
Hardcore is designed so that death is final for that hero: the same world, the same enemies, but mistakes stop being lessons you walk away from. The exact consequences — what is kept, what is recorded, what is lost — are design details to be locked before the mode opens, and this FAQ does not invent them.

**16. What is solo mode?**
Solo is the road without hired company: no mercenary shoulder to hide behind, and no wage to pay either. Your build becomes the whole party, which means every weakness you ignored joins the fight. It is a contract you sign at hero creation, by design.

**17. What is speedrun mode?**
Speedrun mode treats time as the enemy that never misses: the run is measured, detours are priced in seconds, and every fight must justify its cost. How timing starts, stops, and is recorded is still a design draft; the intent — a fair, readable clock — is settled.

**18. Can I combine modes, for example hardcore and solo?**
That is a design question still being answered, and this FAQ will not promise combinations before the rules exist. What is settled is that each mode is a contract read before you sign it with a hero — combinations, if allowed, will state their terms just as plainly.

**19. Do modes give better rewards?**
No reward figures are promised here. The design intent is that modes are chosen for the kind of run you want — permanence, solitude, or speed — not because one of them is secretly the correct way to get rich. If rewards are ever attached, they will be stated in numbers, not hints.

### Inventory filter and sort

**20. What will filter and sort actually do?**
Filter will let you ask your pack a question — show me only weapons, only potions, only what I can wear — and sort will put the pack in an order you choose instead of the order the road dropped it in. The point is simple: the best upgrade in the bag only counts once you can see it.

**21. Why does a bag need tools? It is just a bag.**
Because a full pack hides its own contents. Players have sold, ignored, and carried past upgrades they already owned, simply because nothing pointed at them. Filter and sort are the pointing. They do not make you stronger; they stop you from being weaker than your own luggage.

### Death records the killer

**22. What does "death records the killer" mean?**
When your hero dies, the death record will name what killed you, beside your own name. No more dying of "the road" or "bad luck" when a specific enemy did the work. The record accuses precisely, so your preparation can answer precisely.

**23. Is the killer record just flavour, or does it change play?**
It changes the lesson. Dying twice to the same name is information; preparing for that enemy — gear, potions, a level, a different road — is the intended response. Whether anything beyond the record itself is attached to it is a design draft, not a promise.

### Accessibility options

**24. What accessibility options are planned?**
Accessibility options as a category are approved — all of them, as a direction — because reading, seeing, and pressing should not cost more than fighting. The individual option list is a design draft until each option is implemented and tested, so this FAQ names the commitment rather than inventing a settings screen.

**25. Is using accessibility options a lesser way to play?**
No. The road does not become lesser because it is lit for the eyes that walk it. Options exist so more heroes can finish Act 1 honestly; they are preparation, like potions and gear, not an apology.

### Gold from Act 1 missions

**26. Do Act 1 missions give gold now?**
By the approved design, yes: Act 1 missions are to pay gold as well as experience, so the main road helps fund itself. This replaces the older rule that the main story paid experience only and coin came from selling loot. Until the change is implemented and the amounts approved, treat the old texts as out of date, not the decision.

**27. Does mission gold make side quests and loot pointless?**
No. Act 1 holds 11 main quests and 13 side quests; side work, bounties, and selling what you will not wear remain real income. Mission gold is designed to smooth the road, not pave it — a hero who never sells, never helps, and never reads the journal will still feel poor.

### Build version, the Ledger, and old saves

**28. Why will the UI show a build version?**
So that two players arguing about the same road can check whether they are remembering the same build of the world. Quote the version when you report a problem: it turns "something broke" into evidence a developer can actually use.

**29. What is the Ledger?**
The Ledger is the debt system: sums written down, terms set, and collectors who arrive polite, exact, and already aware of what you owe. Pay, bargain, or risk it — the design intent is that debt becomes a choice with pressure, not a number you forget. Names, sums, and terms are drafts until approved.

**30. What happens to my existing heroes and saves when these systems arrive?**
Honest answer: that is not decided in this FAQ, and it will not be invented here. Migration of old saves is exactly the kind of detail that must be stated plainly before a system ships, not discovered after. When it is decided, this answer is the first one that gets rewritten.

---

## Бележки за одобрение (не са за екрана)

- Бройка: 4 + 4 + 3 + 3 + 5 + 2 + 2 + 2 + 2 + 3 = **30 въпроса**. Нито един отговор не съдържа линк, дата, число за баланс или твърдение, че системата е готова/играема; формулировките са „decided/designed/planned“ навсякъде.
- Въпроси 15–19 съзнателно не твърдят точни правила на режимите (трие ли hardcore записа, забранява ли solo наемници завинаги, как се мери speedrun времето, комбинират ли се режимите, има ли награди) — тези правила чакат имплементация/одобрение.
- Въпрос 24 не изброява конкретни достъпност опции, защото списъкът не е в данните за тази задача; щом екипът одобри списъка, отговорът трябва да се замени с реалните опции, не да се допълва с предположения.
- Въпроси 26–27 и отговорът за златото в FAQ пакет 7/94 (въпрос 7) не могат да живеят едновременно; старият отговор се пенсионира при имплементация на златото от мисии.
- Въпрос 30 е съзнателно честен „не е решено“ вместо обещание за съвместимост на записите — ако екипът има решение, то замества отговора дословно.
