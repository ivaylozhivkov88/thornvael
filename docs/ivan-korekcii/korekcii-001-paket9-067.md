> **КОРЕКЦИЯ — пакет КОРЕКЦИИ, задача 1 (2026-12-22).** Канонът е решен от Ивайло: канон = данните — **Vesperion е Act 3, Ashkarath е Act 4**. Този файл е коригирана версия на `thornvael-paket9/paket9-067.md`; оригиналът не е презаписан. Променени са само местата с обратния акт (таблица в korekcii-001.md). Исторически цитати на старата размяна, където са оставени за проследимост, са история, не канон. Механизмите (3 светини при Vesperion, „Пепелен печат“ при Ashkarath) остават при същите босове; менят се само актовете/зоните.

# Thornvael — пакет 9, задача 67: Codex — нови системи, записи (30)

- Дата: 2026-12-22
- HEAD: 9d1896a — **текстова чернова, не от repo**: този доклад е писан от заданието за пакет 9 и от текстовете на пакет 8, не е извличано нищо от repo и новите системи не се твърдят като налични в този HEAD.
- **Направено:** точно 30 codex записа на английски, номерирани, за новите системи от блок B на пакет 9, плюс разширени записи за Ledger-а и арената и заключителен запис за интеграцията Fragments + enemy-family loot tables + World Seed. Стилът следва предишния codex: заглавие и 3–4 изречения, без числа в самия запис, без спойлери за края.
- **Липсва (честно):** имплементация и заключени правила — записите са написани за момента след имплементация и не твърдят, че системите работят днес. Не е проверено дали codex интерфейсът има раздел за нови системи и място за тази дължина на запис; не са проверени текстовете в играта.
- **Чака решение:** одобрение на 30-те записа и заглавията им; кога се отключва всеки запис (предложението в края е **ЧЕРНОВА ЗА ОДОБРЕНИЕ**); дали системните записи живеят в codex-а или само в помощни текстове.
- Статус: чернова за одобрение. Нищо не е публикувано, нищо не е вкарано в играта. Решенията 9/9 ДА не се пререшават тук. Всички числа, ако екипът добави такива към записите, са **ЧЕРНОВА ЗА ОДОБРЕНИЕ** — в текстовете по-долу съзнателно няма цени, проценти, прагове или измислени имена като факт. Act 1 = 11 главни + 13 странични куеста.

## Разлика спрямо пакет 8

- Пакет 8, задача 108 (`paket8-108.md`) има 15 записа за понятията от решенията 9/9: Fragments, enemy-family loot tables, World Seed, Hardcore, Solo, Speedrun, Ledger, колектори, запис на смъртта, Filter, Sort, Accessibility, злато от мисии, Version и арена.
- Тук са 30 записа за следващото ниво: системите, които пакет 8 само назова или изобщо нямаше — лоялност на наемници, война на фракции, bounty контракти, крафтинг, руни, зачароване, алхимия, готвене, риболов, лов, дом/база, трофеи, пет, трансмог, корупция, време, сезони, ден и нощ, каравани, случайни срещи, тайни босове и New Game+.
- Ledger-ът, колекторите и арената имат по два записа вместо един: вторият запис е нов ъгъл (условията на дълга, учтивостта като оръжие, вълните и ранговете), не повторение на текста от пакет 8.
- Записите за решенията 9/9 не се преписват; вместо тях заключителен запис свързва Fragments, loot таблиците по семейство врагове и Seed на света в една система, както е заданието за интеграция в пакет 9.

## Термини — приложен речник `paket8-098.md`

- Валута: **Fragments** / „Фрагменти“; златото остава отделна валута.
- Loot: **enemy-family loot tables** / „loot таблици по семейство врагове“.
- Светът: **World Seed**, в UI кратко **Seed** / „Seed на света“, в UI „Seed“.
- Режими: **Hardcore**, **Solo**, **Speedrun** — с главна буква, като имена на режими; Solo означава без наемници.
- Инвентар: **Filter**, **Sort**, **Sort by …** / „Филтър“, „Сортиране“, „Сортирай по …“.
- Версия: **Version** и „game version“ / „Версия“ и „версия на играта“.
- Смърт: **Slain by {killer}** / „Убит от {убиец}“, полето е „killer“ / „убиец“.
- Act 1: **quest gold reward** / „злато от мисии“; Act 1 винаги 11 главни + 13 странични куеста.
- Достъпност: **Accessibility**, **Colorblind Mode**, **Text Size** / „Достъпност“, „Режим при цветна слепота“, „Размер на текста“.

---

## Пълен текст — 30 codex записа (EN)

### 1. The Ledger — Terms Written Down
A debt spoken aloud can be denied by morning; a debt written down survives every morning after. The Ledger does not record what you meant to promise, only what you signed, and its terms were read to you before the ink, not after it. Heroes curse the page as if it ambushed them. The page remembers being invited.

### 2. Ledger Collectors — Courtesy First
A collector knocks the way weather arrives: without anger, and without asking whether the hour suits you. He knows what you own, what you earn, and which of your promises were theatre, and he recites all three in the tone of a man reading a menu. Pay him, bargain with him, or run from him. Do not mistake the courtesy for the whole of the Ledger's vocabulary.

### 3. Mercenary Loyalty
Loyalty is not bought in a single payment; it is rented, renewed, and occasionally repossessed. A mercenary watches whether the wages arrive, whether the orders make sense, and whether the hero who leads him into a den intends to lead him out of it. Coin opens the contract. Conduct decides whether it stays open.

### 4. The Hired Shoulder
Every hired shoulder carries a life that did not begin at your campfire: a debt, a name, a road home, a matter left unfinished. Sooner or later the past sends for its owner, and the hero must decide whether company means convenience or obligation. A mercenary whose personal matter you settled does not merely fight beside you. He stands there on purpose.

### 5. Faction War
Banners make the road honest about one thing: someone claims it. Faction war turns villages, bridges and tolls into arguments with garrisons, and a hero's reputation becomes a second set of armour — protective in one valley, provocative in the next. Neutrality is also a position. It is simply the one every banner agrees to distrust.

### 6. Banners and Borders
A border is a line that armed men have agreed to believe in, and belief, properly patrolled, can stop a caravan as surely as a wall. When territory changes hands, prices, patrols and welcomes change with it, and yesterday's safe road becomes today's negotiation. Read the banner before you read the map. The map is older than the war.

### 7. Bounty Contracts
A bounty poster is a death sentence with a price and a signature, offered to whoever can read and ride. The contract does not ask why the name is written there, and the road rarely volunteers the answer before the hunting starts. Take the poster and you take the terms with it. The name at the bottom is only the first thing you have agreed to.

### 8. The Arena — Waves and Witnesses
The arena gives violence seats, a schedule and a voice above the sand to keep count, so the crowd can enjoy what the road would make them fear. Waves come through the gate the way weather comes over a wall: announced, indifferent, and worse for being expected. Heroes enter for rank, for coin, or for the clean honesty of a fight that admits what it is. The sand keeps all three accounts.

### 9. Arena Ranks
A rank is a rumour the arena agrees to treat as fact until somebody bleeds on it. It opens gates, raises prices on your name, and paints a target exactly the size of your reputation. Climbers learn the arithmetic quickly: every step up is paid for by someone who was standing there. The crowd calls it glory because arithmetic sounds unkind.

### 10. Crafting
Crafting is the road, reversed: instead of taking what the den provides, the hero decides what the den should have provided. Materials remember where they came from — hide, ore, herb and bone each argue for a different future at the workbench. A bought blade has a price. A crafted one has a biography, and the first chapter is a hunt.

### 11. The Workbench
Every station has its own temper: the forge wants patience, the bench wants precision, and none of them forgive a hero who treats preparation as an errand. Tools laid out in order are a promise made to a future fight, in a language of edges and seams. What the workbench cannot do is decide for you. It only makes the decision visible, in steel.

### 12. Runes
A rune is a word the world agreed to keep meaning, carved small enough to carry. Set into gear, it lends that meaning to the hand that holds it — fire, ward, hunger, endurance — each one a sentence the hero chooses to wear. Scholars argue over translations. The road accepts whichever one survives.

### 13. Enchanting
Enchanting does not add a word to the blade; it changes what the blade is saying. The work is slower than socketing, harder to undo, and priced accordingly, because permanence always sends its bill in advance. Wise heroes enchant what they intend to keep. The rest are decorating a loan.

### 14. Alchemy
Alchemy is cooking for people who distrust kitchens: measured, bottled, and honest about its intentions. A draught is a decision made early, in calm, for a moment that will allow no decisions at all. Drink it too soon and it is theatre; too late and it is a memoir. The alchemist's whole art is the distance between those two errors.

### 15. The Camp Pot
A camp pot turns gathered things into a reason to stop walking, and a fed company argues less about the road ahead. Cooking is preparation that tastes like rest: herbs, meat and whatever the hunt provided, persuaded into a buff against tomorrow. Heroes who skip the pot save an hour. They spend it later, at interest, in the next fight.

### 16. Fishing
Fishing is the only hunt where the prey is allowed to keep you waiting as a matter of honour. The line goes out, the water keeps its counsel, and the hero practices the rarest skill on the road: wanting something without chasing it. What rises is food, material, or occasionally a story. The water decides which, and enjoys deciding.

### 17. Hunting
Hunting begins before the first track: in knowing which family feeds where, what it fears, and what its kin will do when the shot is taken. The enemy-family loot tables are written in exactly this knowledge — what a creature carries is what its bloodline hoards. A hunter reads the ground the way a collector reads a ledger. Both are looking for what is owed.

### 18. Home and Base
A home is the one place where the road is not allowed to follow you in, and that exclusion must be built, upgraded and defended like any other wall. Storage, a hearth, a workbench of one's own: small sovereignties, purchased slowly. Heroes call it a base when they are being practical. They call it home the first night the door closes on weather they chose not to fight.

### 19. Trophies at Home
A trophy is a fight that agreed to become furniture. Hung where the hero eats and sleeps, it stops being proof for strangers and becomes a reminder with teeth: this was survived, that was paid for, the other thing is still out there. Guests admire the collection. The owner reads it like a list of debts, half settled.

### 20. The Pet
A pet does not sign a contract, take a wage, or understand a banner, and is therefore the most honest company on the road. It learns the hero's habits, answers dangers the hero has not noticed, and asks in return only to be fed, kept and not left behind. Mercenaries are hired shoulders. A pet is a witness that chose you back.

### 21. Transmog — The Remembered Look
Transmog lets a hero wear the memory of earned gear over the gear that currently keeps him alive, and the two duties — looking like the story, surviving it — finally stop quarrelling. The remembered look changes nothing in the fight itself. It changes what the fight means to the one walking into it, which is not nothing.

### 22. Corruption
Corruption rarely arrives as a fall; it arrives as a series of reasonable prices. Each mark on the meter is a bargain that made sense at the time, written on the hero where everyone — townsfolk, factions, things in the dark — can read the total. Power so purchased spends beautifully. The meter exists so that nobody can later claim the bill was hidden.

### 23. Weather
Weather is the road's mood made visible: rain that shortens sight, wind that argues with arrows, storms that close passes no garrison could hold. It does not favour the hero or the enemy; it favours whoever prepared for the sky instead of complaining about it. Read the clouds the way you read a banner. Both are claims about what comes next.

### 24. Seasons
Seasons turn the same country into four arguments about how to survive it. What hunts, what grows, what freezes and what floods all change their answers, and a road memorised in summer becomes a rumour by winter. The calendar is not decoration. It is the slowest enemy on the map, and the only one that always arrives.

### 25. Day and Night
Night does not empty the road; it changes the road's staff. Different teeth hunt, different doors close, and the hero who planned only for daylight discovers how much of his courage was borrowed from the sun. Towns lock up for reasons their grandfathers could list. Walking at night is allowed. So is regretting it, at length, in the dark.

### 26. Caravans
A caravan is a town that agreed to move slowly and be robbed at walking pace, which is why it hires heroes to disagree on its behalf. Goods, animals, drivers and gossip travel together, and an escort's real cargo is the schedule: arrive late and the profit rots, arrive never and the story does. The road respects caravans the way wolves respect fences — professionally.

### 27. Roads That Interrupt
Not every encounter on the road is an ambush; some are questions wearing travelling clothes. A stranger, a wreck, a toll that should not exist, a choice with no clean edge — the road interrupts heroes who believed the journey was only the distance. Answer well or badly, but answer. The road remembers being ignored, and it has a long memory and many relatives.

### 28. Secret Bosses — Names Not on the Map
Some names are not written on any map, poster or banner, and the absence is deliberate. These are not the great act bosses of the story — Vesperion belongs to Act 3 and Ashkarath belongs to Act 4 — but hidden accounts, settled only by heroes who go looking for what was never announced. No codex will give their conditions or their ground. A secret explained is merely a quest with worse manners.

### 29. New Game+
New Game+ is the road walked a second time by someone the first road already changed. The country is the same and the hero is not, which makes every familiar den an argument about what experience is worth. What is kept, what is reset and what grows crueller are the terms of that argument. Sign them knowingly, or the second road will sign for you.

### 30. Fragments, Families and the World Seed
Three decisions hold the new road together. The World Seed chooses the starting arrangement before the hero takes a step; the enemy-family loot tables say whose kin carry which kind of prize; and Fragments, the deliberate currency beside everyday gold, are spent on choices gold is too ordinary to make. Choose the world, learn the family, spend on purpose. That is the whole grammar — the rest is vocabulary the road will teach.

---

## Предложение за отключване (не е част от codex текста) — ЧЕРНОВА ЗА ОДОБРЕНИЕ

- Ledger, колектори, лоялност на наемници, лична работа на наемник: при първи дълг, първа среща с колектор, първо наемане и първа лична молба съответно.
- Война на фракции, граници, bounty контракти: при първа репутация с фракция, първо преминаване на оспорвана територия и първи взет плакат.
- Арена и рангове: при първо влизане в арената и първи спечелен ранг.
- Крафтинг, работна маса, руни, зачароване, алхимия, готвене: при първо ползване на съответната станция или първи създаден предмет.
- Риболов, лов, дом, трофеи, пет, трансмог, корупция: при първо действие от системата, а корупцията — при първа отметка на метъра.
- Време, сезони, ден и нощ, каравани, случайни срещи: при първа среща с явлението в игра.
- Тайни босове: едва след първа среща, никога предварително — записът не бива да издава съществуването им на герой, който още не ги е срещнал, ако екипът реши така.
- New Game+ и заключителен запис: при завършване на играта и при първо получаване на фрагмент съответно.

## Бележки за одобрение (не са за екрана)

- Бройка: 30 записа, номерирани от 1 до 30, проверена машинно с grep по заглавията на записите; резултатът се докладва заедно с файла.
- Нито един запис не съдържа числа, цени, проценти, прагове, имена на рангове, рецепти или точни правила като факт; всичко такова, ако се добави, е **ЧЕРНОВА ЗА ОДОБРЕНИЕ** и трябва да дойде от имплементацията, не от codex-а.
- Vesperion е посочен в Act 3, Ashkarath — в Act 4 (запис 28), като отделни от тайните босове; няма подсказка за скрит противник, няма условия и няма зони за тайни босове.
- Записите са в codex тон и в сегашно време, както в пакет 8, защото са текст за след имплементация; честността за статуса е в шапката на доклада и в отключването, не вътре в записа. Ако екипът иска записите да се показват преди системите да работят, тонът трябва да се пренапише, не само да се премести.
- Термините Fragments, enemy-family loot tables и World Seed са приложени по `paket8-098.md`; другите нови системи нямат още каноничен речник и заглавията им тук са **ЧЕРНОВА ЗА ОДОБРЕНИЕ** до речника на пакет 9.
