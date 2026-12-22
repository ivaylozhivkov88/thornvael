# Thornvael пакет 9, задача 91: Patreon devlog серия — нови системи, проектирани честно

- Дата: 2026-12-22
- HEAD: 9d1896a (игрови факти, където са цитирани)
- Статус: ЧЕРНОВА ЗА ОДОБРЕНИЕ. Нищо не е публикувано, нищо не е вкарано в играта. Не е платено Patreon съдържание, без линк към играта, без твърдение, че играта е играема/публикувана/издадена, без дата/цена/платформи/награди/достъп.

## Направено / липсва / чака решение

- **Направено:** серия от 5 свързани devlog чернови на английски за по-широкия набор проектирани системи (Ledger/дълг, лоялност на наемници, фракции, bounty, арена, крафтинг, руни, алхимия/готвене, риболов/лов, дом/база, пет, трансмог, корупция, време/сезони, ден/нощ, каравани, случайни срещи, тайни босове, NG+). Всяка част има: конкретен дизайн детайл, изрично „какво още не е решено“, един въпрос към читателите с варианти и правило как отговорът ще се ползва. Без обещания за дати.
- **Разлика спрямо пакет8-101:** пакет8-101 обявяваше деветте решения 9/9 ДА в 3 поста (обявяване; фрагменти/loot/seed; режими + достъпност). Тук решенията не се пререшават и не се обявяват отново. Следващото ниво е работна серия за системите извън тези девет: не „какво решихме“, а „как точно би работило, къде дизайнът още е отворен и какво питаме читателите, преди балансът да затвори въпроса“. Добавени са статус-рамка за всеки пост, анкетни варианти и забрана анкетата да се чете като обещание за имплементация.
- **Липсва:** имплементация и баланс числа за тези системи (съзнателно не са измислени); одобрени визуали, които да показват тези системи като готови; потвърден ред/каденс на публикуване. Имена/числа извън данните няма; работните термини по-долу са ЧЕРНОВА ЗА ОДОБРЕНИЕ.
- **Чака решение:** одобрение на текстовете; дали въпросите към читателите са анкети или отворени коментари; дали серията излиза цяла или част по част след съответната спецификация от блок B на пакет 9; кои вече одобрени визуали (ако има) се прикачват, с надпис „draft/design“.

## Статус-рамка (слага се в началото на всяка част, не се маха)

> **Status, plainly:** the systems in this series are designed and specified on paper. They are not implemented, not balanced, and not shown here as finished features. This post explains the design intent and the open questions. No dates are attached, because a date would be a promise we are not making.

Бележка за екипа: рамката е част от текста, не вътрешна бележка. Ако част от серията някога се публикува без нея, честността на цялата серия пада.

## Как се ползват отговорите на читателите (правило за цялата серия)

> Your answers do not vote a system into the game, and a popular answer is not a promise. They tell us where the design reads clearly, where it reads as punishment, and which trade-off players would rather argue about. The team still decides, and the decision will be reported back in the same plain status language.

---

### Part 1 — The Ledger Is Not a Wallet

*Системи: Ledger/дълг, лоялност на наемници, фракции. Дизайн детайл: дългът като отношение, не като втори портфейл.*

Gold in Thornvael already has a job: wages, potions, resurrections, repairs. The designed Ledger adds the thing gold alone cannot express — owing someone, specifically, and being remembered for it.

The design detail we want to show is separation of accounts. A debt in the Ledger is not a negative gold balance. It has a creditor, a reason, and a temper. Paying late to a patient creditor and paying late to a collector are different design events, even if the amount is identical. Mercenary loyalty sits on the same page: a mercenary who was paid, healed and not left on the road remembers a different employer than one who was hired, spent and replaced. Faction reputation, in the design, is the public version of the same memory — towns and factions keep their own page on you.

What is not decided: exact interest or penalty rules, how fast loyalty moves, whether faction standing can be bought back with gold or only with deeds, and what happens when debt, loyalty and faction pressure all come due in the same town. Those are balance and specification questions, and this post does not invent their answers.

**Question for readers:** when a debt comes due and you cannot pay, which consequence reads fairest to you — (A) the creditor takes a share of future contract pay until it is settled, (B) collectors become a road encounter you can fight, flee or negotiate with, or (C) services in that creditor's town close to you until you settle? Tell us which one you would accept, and which one would make you stop trusting the game.

*Suggested visual (draft, only after team approval): already-approved ledger/town art captioned as design material. No mock Ledger UI presented as a real screen.*

### Part 2 — Making Things Should Cost the Road, Not Just the Menu

*Системи: крафтинг, руни/зачароване, алхимия/готвене. Дизайн детайл: материали по семейства врагове и риск при руните.*

Three designed systems share one principle: making something should send you back onto the road, not keep you in a menu.

Crafting, in the design, is tied to where materials come from. If a recipe needs something that only a certain kind of enemy carries, the recipe is also a route plan. Runes and enchanting carry the opposite pressure: power with a risk line. The design question is not whether a rune is strong, but what failure costs — the rune, the item, the gold, or simply the attempt. Alchemy and cooking sit between them: temporary strength, prepared before a contract, expiring whether you used it well or not. A buff you can hoard forever is not a decision; a meal that spoils is.

What is not decided: recipe lists, material rates, rune failure rules, buff durations and stacking. None of those numbers exist in this post, because none are final.

**Question for readers:** for rune/enchanting failure, which cost feels honest rather than spiteful — (A) you lose only the rune, (B) you lose the rune and the fee, but never the item, or (C) the item can be damaged and must be repaired? And separately: should cooking/alchemy buffs stack with each other, or should one prepared advantage replace the other?

*Suggested visual (draft, only after team approval): approved draft sheets of stations/props, captioned as draft art. No recipe screen mock-up as if it exists.*

### Part 3 — Contracts With a Name on Them

*Системи: bounty контракти (офлайн), арена, тайни босове. Дизайн детайл: цел, модификатор и условие за откриване — без онлайн обещания.*

A contract board is only interesting if the contracts argue with each other. The designed bounty system is offline by design: generated contracts, named targets, rewards weighed against risk, no online board and no other players' contracts. The arena is the controlled version of the same idea — waves and modifiers in a place built for watching — while secret bosses are the uncontrolled version: conditions to discover, ground that punishes the unprepared, and no signpost that turns discovery into a checklist.

The design detail across all three is information. A bounty tells you the name and the price, but not everything about the road. An arena modifier tells you the rule before the gate opens. A secret boss tells you almost nothing, which is exactly why its reward cannot be required for ordinary progress in the design.

What is not decided: bounty generation rules and reward rates, arena ranks and modifier lists, secret-boss unlock conditions and rewards. Secret-boss names, places and conditions are deliberately not listed here.

**Question for readers:** which contract would you sign first — (A) a named bounty with a known reward and an unknown road, (B) an arena run with a harsh modifier and a guaranteed purse, or (C) following a rumour with no promised reward at all? What information would you need before signing?

*Suggested visual (draft, only after team approval): approved bounty-board/arena draft art with a design caption. No secret-boss portrait used as a teaser for a finished encounter.*

### Part 4 — A House, a Companion, and Looking Like Yourself

*Системи: дом/база, пет, трансмог, риболов/лов. Дизайн детайл: място за връщане, без да се превръща в втора игра.*

Not every designed system is about the next fight. The home/base design is a place the ledger can be closed for the night: storage, trophies, upgrades that say where the company has been. A pet, in the design, is company and utility, not a second mercenary and not a damage dealer that makes the hired sword pointless. Transmog is about looking like the hero you meant to play, under strict rules that do not change the hero model. Fishing and hunting are the slow road skills: food, materials and reasons to stop in a place instead of only passing through it.

The shared design risk is scope. A house that becomes a second economy, a pet that out-fights a mercenary, or a fishing game longer than the contract it feeds would all betray the main game. The design intent is smaller: reasons to return, prepare and remember.

What is not decided: home upgrade lists and costs, pet abilities and upkeep, transmog collection rules, fishing/hunting mechanics and yields.

**Question for readers:** which of these would you actually use between contracts — (A) a home with storage and trophies, (B) a pet that helps outside combat, (C) transmog collections, or (D) fishing/hunting for supplies? Which one would you cut first if it threatened the core game?

*Suggested visual (draft, only after team approval): approved interior/pet draft art, captioned as draft. No home UI, pet stats screen or transmog wardrobe shown as built.*

### Part 5 — The World Keeps Its Own Hours

*Системи: корупция, време/сезони, ден/нощ, каравани, случайни срещи, NG+. Дизайн детайл: светът се движи, но правилата остават четими.*

The last group is about a world that does not wait politely. Weather and seasons, in the design, change roads, prices and fights in ways a player can learn. Day and night change who is awake, which shops are open and what walks the road. Caravans move goods and prices between towns, and escorting one is a contract with wheels. Random encounters are the road answering back: choices with prices, not ambushes with a dialogue skin. Corruption is the inward version — power that keeps a meter, thresholds that change what the world offers you and what it asks in return. New Game+ is the long version: the same account, reopened at a higher pressure, with clear rules about what carries over.

The design line through all of them is readability. A season that silently ruins a build, a night that only makes the screen darker, or corruption thresholds nobody can see coming would be weather, not design. If the world moves, the player must be able to read the movement and plan around it.

What is not decided: season/weather effects and calendar, night enemy and shop rules, caravan routes and prices, encounter tables, corruption thresholds and consequences, NG+ scaling and carry-over.

**Question for readers:** which moving part would change how you plan a contract — (A) seasons/weather, (B) day/night, (C) caravans and regional prices, (D) corruption thresholds, or (E) NG+ carry-over rules? And what is the one effect that would feel unfair if it arrived without warning?

*Suggested visual (draft, only after team approval): approved town/season draft art with design caption. No weather, corruption or NG+ UI shown as a finished screen.*

---

## Бележки за екипа (махват се преди публикуване)

- Решенията 9/9 ДА не са пререшавани и не са основна тема тук; споменаването им, ако се наложи при редакция, остава като вече взети решения, не като нова анкета.
- Никой пост не съдържа линк към играта, дата, цена, платформи, обещание за достъп/награди или твърдение за играемост/публикуване. Анкетите изрично не обещават имплементация.
- Act 1 числа (11 главни + 13 странични) не са нужни в тази серия и не са насилвани вътре; ако екипът ги добави, те са 11+13 и нищо друго.
- Vesperion/Ashkarath не са споменати и не им е приписван акт; сверката е задача 1 от пакет 9.
- Всяко бъдещо име/число, добавено при редакция извън данните, се маркира ЧЕРНОВА ЗА ОДОБРЕНИЕ до одобрение.
