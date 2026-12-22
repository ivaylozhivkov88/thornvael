# Thornvael — Patreon Devlogs (10 Drafts, English)

- **Дата на черновите:** 2026-12-22
- **HEAD / commit:** 9d1896a
- **Задача:** Пакет 6, задача 98 — маркетинг, английски

## Честно: направено / липсва / чака решение

**Направено:** 10 дълги devlog чернови на английски, подредени хронологично — от ранната концепция към сегашното състояние и честния план напред. Всяка чернова има заглавие, date-placeholder, тяло от няколко абзаца и `[screenshot: ...]` места. При всяка е ясно разделено кое е предвидено за платено ниво (секция **Patron-only**) и кое за публично показване (секция **Public excerpt**).

**Важно уточнение:** Това са чернови-шаблони за одобрение. В тях няма никакво действително платено Patreon съдържание, няма линкове, няма обещания за награди и няма цени на нива. Секциите „Patron-only“ показват само къде и какъв тип материал би стоял след одобрение от екипа — нищо от написаното не е публикувано и не е обвързано с платен достъп.

**Липсва / не е включено съзнателно:** линк към играта; твърдение, че играта е playable или издадена; дата на издаване; цена; обещания за награди, нива или срокове; реални скрийншоти (само placeholders); реално платено съдържание.

**Чака решение:** одобрение на тона и дължината от екипа; кои теми да останат за платено ниво и кои да се показват публично; реални дати за публикуване; избор и одобрение на скрийншоти; дали и кога изобщо да се публикува каквото и да е.

**Честни числа, използвани в черновите:** Act 1 — 11 + 13 quests; 50 spells; 61 nodes; 26/38 active spells are not yet castable. Тези числа се повтарят там, където са релевантни, без да се закръглят нагоре.

---

## How to read these drafts

Each devlog below follows the same structure:

1. **Title** and a **date placeholder** — `[YYYY-MM-DD]` — to be filled in only when the team decides to publish.
2. **Patron-only** — the longer, more detailed draft text intended for a paid tier, if and when the team approves such a tier. This is draft material written for review; it is not existing paid content.
3. **Public excerpt** — a shorter version of the same topic, written so it can stand on its own in public without giving away the detailed material.
4. **`[screenshot: ...]` placeholders** — descriptions of images to be selected and approved later. No images are attached to these drafts.

Nothing in this document is a release announcement. Thornvael is in development. Where a plan is mentioned, it is a plan, not a promise, and it carries no date.

---

## Devlog 1 — Where Thornvael Began: A Ledger, Not a Legend

**Date:** [YYYY-MM-DD]

### Patron-only

Every dark-fantasy world wants to begin with a prophecy. Thornvael began with a ledger.

That is not a metaphor we added later for flavour. Early in development, when the world was still a handful of names and a mood — thorn-choked roads, towns that survive by counting what they have left, people who owe more than they can repay — we kept coming back to a practical question: what does it cost to live here? Not in abstract lore terms, but in food, in repairs, in a hired sword for one dangerous road, in a potion you cannot quite afford before a fight you cannot quite avoid. The ledger became our way of thinking. If a place exists in Thornvael, someone is keeping count of something there, and someone else is behind on the count.

That idea shaped the game more than any single story beat. Thornvael is a tactical RPG, which means decisions are supposed to matter in small, readable ways: where you stand, what you spend, whom you bring with you, what you leave behind. A ledger fits that. It is a record of choices and consequences. It does not forgive, but it is fair in its own cold way — everything written down can be read back. We liked the tension between that fairness and a world that is not fair at all.

In the earliest notes, the shape of the game was already there in rough form: a hero moving through a hostile region, towns as places of relative safety and hard bargaining, hired help with their own price and limits, and enemies that are sometimes simply stronger than you — strong enough that the right answer is to retreat, re-equip, grow, and come back. That loop was not designed on a whiteboard in one sitting. It emerged from asking, again and again, what a player should do when they meet something they cannot beat yet. Our answer was never "the game should quietly scale down." It was: the world keeps its ledger, and so should you.

This first devlog is deliberately about beginnings rather than features, because the beginning still explains decisions we make now. When we argue about a price, a quest reward, or whether a road should be wider, we are usually arguing about the same thing we argued about at the start: whether the cost is readable, whether the consequence is honest, and whether the player can look at the ledger afterwards and understand why things went the way they did.

[screenshot: early concept notes / world sketch — to be selected and approved]

[screenshot: a town street in the current build, for contrast with the early concept — to be selected and approved]

### Public excerpt

Thornvael began with a ledger, not a prophecy. From the earliest notes, we asked what it costs to live in this world — food, repairs, a hired sword, a potion you can barely afford — and that question still shapes the game today. Thornvael is a dark-fantasy tactical RPG in development, built around readable costs and honest consequences: sometimes the right answer to a stronger enemy is to retreat, re-equip, grow, and return.

[screenshot: a town street in the current build — to be selected and approved]

---

## Devlog 2 — Classes: Who You Are When the Ledger Comes Due

**Date:** [YYYY-MM-DD]

### Patron-only

A class in Thornvael is not just a set of abilities. It is an answer to a question the world keeps asking: when things go wrong — and they will — what do you fall back on?

We built the classes around different relationships to risk. A front-line fighter trusts armour, positioning, and the discipline to hold a narrow place while others work. A spellcaster trusts preparation: the right spell, chosen in advance, spent at the right moment, with nothing left over if the moment was misjudged. Other paths lean on mobility, on ranged pressure, on sustaining a group that would otherwise fold. None of these is meant to be the "correct" way through the game. Each one changes which costs you pay. One class pays in health, another in mana, another in time and distance, another in the gold it takes to keep equipment and supplies at the level the class demands.

That last point matters to us. In many RPGs, class choice is a choice of spectacle. In Thornvael we want it to also be a choice of economy. A class that depends on consumables feels different in a poor town than a class that depends on a single well-maintained weapon. A class that can protect hired companions makes mercenaries a better investment; a class that fights alone may spend that same gold elsewhere. We do not claim this balance is finished — it is not, and a later devlog in this series is devoted entirely to auditing it — but the intent has been there from the start.

We also resisted the idea that a class should solve every problem. Tactical games are at their best when a strength creates a corresponding weakness somewhere else on the field. If a hero can hold a choke point, something should be able to punish standing still. If a hero can strike from far away, something should close the distance. If a hero can restore the group, that restoration should cost a resource the player feels. The ledger again: every entry has two columns.

Where do the classes stand right now? They exist in the build we test internally, and Thornvael remains in development. What we can say honestly is that class identity is one of the things we keep returning to in balance work, because small number changes move class feel more than almost anything else. A few points of damage or defence can turn a cautious class into a reckless one, or a sturdy class into a statue.

[screenshot: class selection / character sheet draft — to be selected and approved]

[screenshot: two classes in the same encounter, showing different positioning — to be selected and approved]

### Public excerpt

In Thornvael, a class is an answer to a hard question: when things go wrong, what do you fall back on? Armour and positioning, prepared spells, mobility, ranged pressure, keeping a group alive — each path pays its costs in a different currency: health, mana, distance, or gold. No class is meant to solve every problem, and class balance remains an active part of development.

[screenshot: class selection / character sheet draft — to be selected and approved]

---

## Devlog 3 — Mercenaries: Help Has a Price

**Date:** [YYYY-MM-DD]

### Patron-only

If the ledger is Thornvael's founding idea, mercenaries are where it becomes personal.

A mercenary is not a party member who joins because destiny says so. A mercenary joins because the terms are acceptable. That single difference changes how a group feels. You are not collecting companions; you are making arrangements. Some arrangements are good value. Some are desperate. Some look cheap until you realise what keeping that person equipped, healed, and alive actually costs across a long road.

We wanted mercenaries to sit at the centre of the game's core loop. The loop, as we describe it internally, goes like this: you meet an enemy stronger than you; you flee or fall back to a town; you buy gear and potions, and perhaps hire help; you farm weaker enemies to gain levels and skills; then you return and settle the account. Mercenaries belong in the middle of that loop, at the moment of decision in town. Do you spend your gold on a better weapon for yourself, on supplies, or on another sword beside you? There should not be one always-correct answer. It should depend on your class, your level, the road ahead, and how much risk you are willing to carry.

Designing that honestly is harder than it sounds. If mercenaries are too strong, the hero becomes a manager watching hired help win fights. If they are too weak, hiring one feels like throwing gold into a ditch. If they are too cheap, the decision disappears; if too expensive, nobody hires them and a whole system sits unused. We have moved these numbers more than once, and we expect to move them again. What we will not do is pretend a final balance exists before the whole of Act 1 has been played through end to end in testing — that full pass is still ahead of us, and mercenary value can only really be judged across a whole act, not a single fight.

There is also a writing side to mercenaries that we care about. A hired sword in a thorn-choked, debt-ridden region has reasons. Not grand ones, necessarily — debts, obligations, a town they cannot go back to, a skill that only pays when someone is in danger. We would rather a mercenary feel like a person with a price than a stat block with a portrait. The portrait matters too, and art sheets get their own devlog later in this series.

For now, the honest summary is this: mercenaries are a core system, they are central to how we think about difficulty and economy, and their numbers are still being audited like everything else. Help has a price in Thornvael. Our job is to make sure the price is interesting.

[screenshot: mercenary hiring screen / roster draft — to be selected and approved]

[screenshot: a mercenary portrait sheet — to be selected and approved]

### Public excerpt

Mercenaries in Thornvael do not join for destiny — they join because the terms are acceptable. Hiring help is one of the central decisions in town: spend gold on gear, on potions, or on another sword beside you? Their strength and price are still being balanced, because help should have a price, and the price should be interesting.

[screenshot: mercenary hiring screen / roster draft — to be selected and approved]

---

## Devlog 4 — Act 1 Towns: Where the Counting Happens

**Date:** [YYYY-MM-DD]

### Patron-only

Towns in Thornvael are not rest stops between the real game. In many ways, they are the real game — or at least the place where the real game's decisions get made.

Act 1 is structured around 11 + 13 quests, and its towns are where those quests gather, where rewards are spent, where mercenaries are hired, and where a beaten hero comes back to count what is left. We think of each town as a different answer to the same question: how do people survive here? One place survives by trade and keeps its gates open and its prices high. Another survives by closing ranks and trusting nobody. Another survives by serving whoever holds power this season. The differences should be visible in more than architecture — in what is for sale, in what work is offered, in what people ask of you and what they are afraid to ask.

That is the ambition. The honest state of development is that towns are also where a great deal of unfinished work concentrates. A town touches almost every system: quests, economy, mercenaries, dialogue, art, music, and the simple physical question of whether streets and passages are wide enough for a hero to move through without getting stuck. That last point sounds mundane, and it is exactly the kind of mundane detail that decides whether a place feels good or feels broken. We have had direct feedback in testing that passages need to be wider or the hero gets stuck, and that the hero's scale relative to the world reads too large. We take that seriously. A town you cannot walk through comfortably is not atmospheric; it is just frustrating.

So this devlog is partly a promise to ourselves, written down: towns will be judged by walking through them, buying in them, hiring in them, and returning to them hurt and short of gold — not by screenshots. The screenshots below, when we select them, should show streets a hero can actually move through, shops a player can actually read, and people worth talking to. If a screenshot looks good but the street behind it does not work, the street wins and the screenshot waits.

Act 1's 11 + 13 quests give the towns their rhythm: work that sends you out, and reasons to come back. Until Act 1 has been played through in full in testing, we will keep describing its towns as what they are — built, populated, and still being corrected.

[screenshot: an Act 1 town street, wide passage, hero for scale — to be selected and approved]

[screenshot: a shop or hiring interior in an Act 1 town — to be selected and approved]

### Public excerpt

Act 1's towns are where Thornvael's decisions get made: quests gather there, rewards are spent there, mercenaries are hired there, and a beaten hero returns there to count what is left. Act 1 is structured around 11 + 13 quests. Towns are still being corrected in development — including practical things like passage width and hero scale — because a town you cannot walk through comfortably is not atmospheric, just frustrating.

[screenshot: an Act 1 town street — to be selected and approved]

---

## Devlog 5 — Bosses and Music: The Weight of a Door Closing

**Date:** [YYYY-MM-DD]

### Patron-only

A boss in a tactical RPG is a locked door with a personality. It says: everything you have learned so far, prove it here, all at once, with what you have brought.

We design bosses as examinations, not walls of health. A good boss fight should ask questions the game has already taught the player to answer — positioning, resource discipline, knowing when to retreat and return stronger — and then ask them faster, together, under pressure. A bad boss fight asks a question the player was never taught, or simply checks whether their numbers are big enough. We have seen both kinds in our own testing, and the difference is obvious the moment a fight stops being tense and starts being arithmetic.

Honesty requires a specific admission here, because it shapes our current priorities. In testing, progress through Act 1 has been blocked by what we call the P0 invisible wall — a point, associated with a major Act 1 encounter, where the hero cannot get through as intended. We are not going to dress that up. A blocker is a blocker. It sits at the top of our list, ahead of later content, because nothing after it can be honestly tested until it falls. The order we have set for ourselves is plain: first the wall falls, then Act 1 is played to the end, and only then does Act 2 testing begin. That order is a plan, not a promise with a date attached, and we will keep repeating it until it is done.

Music belongs in the same devlog as bosses because, in practice, they do the same work: they tell the player how much something weighs. A boss theme that starts too early makes a fight feel important before it has earned it. A town theme that is too grand makes a poor, frightened place feel like a capital city. We think about music the way we think about prices — as information. The player should be able to hear the difference between safety, danger, and the particular silence of a place where something has already gone wrong.

We are deliberately not attaching audio or naming tracks in this draft. When music is ready to be shared, it will be shared properly, with the team's approval, rather than described into existence in a devlog. The same goes for boss art and animation: scale and readability in the live game come first, and presentation follows from that, not the other way around.

[screenshot: a boss encounter arena, hero and companions for scale — to be selected and approved]

[screenshot: a quiet town interior, the visual counterpart to a town theme — to be selected and approved]

### Public excerpt

Bosses in Thornvael are examinations, not walls of health: they ask the questions the game has taught — positioning, resource discipline, knowing when to retreat and return — all at once, under pressure. In current testing, a blocker we call the P0 invisible wall stands ahead of later Act 1 progress, and fixing it comes first, before a full Act 1 pass and any Act 2 testing. Music, for us, is information too: the player should hear the difference between safety and danger.

[screenshot: a boss encounter arena — to be selected and approved]

---

## Devlog 6 — The Balance Audit: Counting What We Actually Built

**Date:** [YYYY-MM-DD]

### Patron-only

This is the least glamorous devlog in the series, and possibly the most important one.

At some point in development, every team has to stop describing the game it intends to make and count the game it has actually made. For Thornvael, that counting produced numbers we now use as our honest baseline, and we would rather publish the baseline than a prettier version of it. Here it is: **50 spells** in total. **61 nodes** in the progression structure. And of the active spells, **26/38 active spells are not yet castable** — they exist in the design and the data, but a player character cannot cast them yet.

Sit with that last number for a moment, because we had to. It means that a large share of what looks like a finished spell list is, in practice, a list of intentions. That is not a scandal; it is a normal state for a game in development. But it changes what honest communication looks like. We cannot write devlogs that celebrate fifty spells as if all fifty were in a player's hands. We can say: fifty spells are designed and counted, thirty-eight of them are active spells, and twenty-six of those thirty-eight are not yet castable. The work remaining is exactly the distance between those numbers.

The audit covered more than spells. It is the same discipline we apply to Act 1's 11 + 13 quests — counted, not estimated — and to mercenary prices, quest rewards, and enemy strength along the roads between towns. Auditing is slow, unglamorous work: lists, comparisons, old value against new value, and a written reason for every change. It is also the work that makes the difference between a game that feels fair and a game that merely feels hard. Hard is easy. Fair is an audit.

One rule we set for ourselves during the audit deserves to be stated publicly, in the patron version at least: numbers are proposed, reviewed, and only then entered by the team. Nothing gets changed in the game because a devlog said so, and nothing gets announced in a devlog before it is true in the build we test. If a future devlog reports that the castable count has improved, it will be because we counted again — not because we rounded up.

If you take one thing from this devlog, take the method rather than the numbers: count what exists, say what does not work yet, and let the gap between the two be the roadmap. The numbers will change. The method should not.

[screenshot: spell list / audit table excerpt, redacted as needed — to be selected and approved]

[screenshot: progression nodes overview — to be selected and approved]

### Public excerpt

We counted what we actually built, and here is the honest baseline: 50 spells, 61 progression nodes, and 26/38 active spells are not yet castable. That gap between designed and castable is not a scandal — it is a normal state for a game in development — but it is exactly the work remaining, and we would rather state it plainly than round it up.

[screenshot: progression nodes overview — to be selected and approved]

---

## Devlog 7 — Economy: Gold In, Gold Out, No Miracles

**Date:** [YYYY-MM-DD]

### Patron-only

An RPG economy fails in one of two directions. Either gold becomes meaningless — the player is rich, prices are decoration, and every decision in a shop is trivial — or gold becomes a punishment, and the player is always one potion short of the fight the game insists they take. Thornvael's economy is designed to live between those failures, in the uncomfortable middle where gold is always useful and never quite enough.

The sources of gold are the obvious ones: quest rewards across Act 1's 11 + 13 quests, loot from enemies, and selling what you do not need. The sinks are equally deliberate: gear, potions and supplies, mercenary terms, and the quiet recurring costs of staying alive on dangerous roads. The interesting part is not the list; it is the ratio. How many weaker enemies should a player farm to afford the gear that makes a stronger enemy fair? How much of a quest reward should survive the trip back to town, after healing and restocking? If the answer is "all of it, easily," the ledger has no teeth. If the answer is "none of it, ever," the player stops believing the ledger can be balanced.

Our intended loop depends on getting this right. Meet a strong enemy. Flee to town. Buy gear and potions. Farm weaker enemies for levels and skills. Return. Every step of that loop is an economic step. Fleeing costs time and pride but saves supplies. Farming earns gold and experience but risks wear and consumables. Returning too early wastes resources; returning too late wastes momentum. When players tell us the loop feels right, they are usually telling us the prices are right. When they tell us it feels like a grind, they are usually telling us the prices are wrong — even if they never mention a number.

We audit prices the way we audit spells: counted, compared, old against new, with reasons written down. And we hold ourselves to the same rule as everywhere else — proposed numbers are reviewed and entered by the team, not announced into existence. This devlog therefore contains no price list. A price list in a devlog would be out of date the moment the next audit pass lands, and we would rather explain the thinking than publish numbers we are about to change.

What we can say is where the pressure points are. Mercenary terms are the most sensitive single number in the economy, because they compete directly with gear and supplies for the same gold. Potion prices are second, because they decide how punishing a failed attempt feels. Quest rewards are third, because they set the player's sense of whether the world pays fairly for dangerous work. Those three, in that order, are where our economy work concentrates.

[screenshot: a shop interface with prices visible — to be selected and approved]

[screenshot: inventory / supplies after returning to town — to be selected and approved]

### Public excerpt

Thornvael's economy is designed to live in the uncomfortable middle: gold always useful, never quite enough. The core loop — meet a strong enemy, flee to town, buy gear and potions, farm weaker enemies for levels and skills, return — is an economic loop at every step. Mercenary terms, potion prices, and quest rewards are the pressure points we audit most, because they decide whether the game feels fair or merely hard.

[screenshot: a shop interface — to be selected and approved]

---

## Devlog 8 — Art Sheets: Portraits, Sprites, and Honest Scale

**Date:** [YYYY-MM-DD]

### Patron-only

Art in a tactical RPG has a job beyond looking good: it has to be readable at the speed of a decision. A player glancing at a crowded field needs to know, instantly, who is theirs, who is hired, who is hostile, and who is about to become a problem. Portraits carry identity; sprites carry position and threat. When either one lies — when a gentle portrait belongs to a brutal mercenary, or a huge sprite turns out to be harmless — the player's trust in the game's information erodes.

Our art work proceeds in sheets: sets of portraits and sprites produced together so that style, palette, and scale can be judged side by side rather than one image at a time. Mercenary portraits are a good example. A sheet lets us ask whether these people look like they belong to the same hard region, whether their differences read at small size, and whether any one face accidentally promises a personality the writing does not deliver. Sheets are also where consistency problems are cheapest to fix. One portrait redrawn is an afternoon; a whole cast redrawn because nobody compared them is a season.

Scale is the recurring argument, and we will be honest about it here as we have been in testing feedback: the hero's sprite scale currently reads too large relative to the world, and passages need to be wider or the hero gets stuck. Those two observations are connected. A hero who is too big for the streets makes every town feel cramped and every doorway feel like a negotiation. Fixing scale is not a cosmetic preference; it changes how towns are built, how encounters are spaced, and how large a boss needs to be to feel like a boss.

That is also why some presentation work waits. Enemy and boss animation, for example, only makes sense once live scale is established — animating at the wrong size means animating twice. We would rather say that plainly than show impressive-looking material that the actual game cannot use. The order of operations matters: scale first, then the work that depends on scale.

When art sheets are shared in a devlog, they will be shared as what they are — working sheets, selected and approved by the team — not as final key art and not as a promise that every face on the sheet will appear in the game exactly as drawn. Some will change. That is what sheets are for.

[screenshot: a mercenary portrait sheet — to be selected and approved]

[screenshot: hero sprite beside a doorway / street, showing current scale — to be selected and approved]

### Public excerpt

Art in Thornvael has to be readable at the speed of a decision: portraits carry identity, sprites carry position and threat. We work in sheets so style and scale can be judged side by side. Honest feedback from testing says the hero's sprite scale reads too large and passages need to be wider — scale comes first, and work that depends on scale, like enemy and boss animation, waits until scale is settled.

[screenshot: a mercenary portrait sheet — to be selected and approved]

---

## Devlog 9 — Accessibility: Hard Game, Clear Information

**Date:** [YYYY-MM-DD]

### Patron-only

Thornvael is meant to be hard. It is not meant to be unclear. Those are different things, and keeping them separate is most of what accessibility means for a game like ours.

A tactical RPG asks a lot of a player's attention. Positions, ranges, resources, turn order, status effects, prices, quest states — the information load is the game. Accessibility work, for us, starts with asking which parts of that load are the intended challenge and which parts are accidental friction. Deciding whether to spend your last potion is intended challenge. Squinting to tell two similar icons apart is accidental friction. Choosing to retreat from a stronger enemy is intended challenge. Getting stuck in a passage that is too narrow for the hero is accidental friction — and, as earlier devlogs in this series have admitted, a real issue we are correcting, along with hero scale.

That distinction gives us a practical checklist rather than a slogan. Text should be legible at the sizes players actually use. Important states — whose turn it is, who is hurt, who is hired help and who is hostile — should not depend on a single subtle colour difference. Menus that handle gold, gear, and mercenary terms should make the cost of a decision visible before the decision is confirmed, because the ledger only works if the player can read it. Controls should forgive the occasional misclick in a way that a boss fight does not forgive a bad position. None of this makes the game easier in the sense we care about. It makes the difficulty come from the enemy, not from the interface.

We also want to be honest about the limits of what we can claim. Accessibility is an area where good intentions are cheap and verification is expensive. We can describe the principles we design by, and we can list the concrete issues testing has already surfaced — passage width, hero scale, readability — but we should not publish a checklist of features as if each one were finished and tested with the players who need it. Where a feature is planned rather than present, a devlog should say "planned." Where it is present but untested, it should say that too.

There is a deeper reason we care about this, beyond obligation. Thornvael's whole design rests on the player understanding costs and consequences. A player who cannot read the information cannot make the decision, and a decision the player could not really make cannot fairly be charged to their ledger. Clarity is not a concession we make to accessibility; it is the same value as fairness, seen from another angle. Hard game, clear information — that is the standard we are trying to hold.

[screenshot: interface / menu text at a readable size — to be selected and approved]

[screenshot: an encounter showing turn and status information — to be selected and approved]

### Public excerpt

Thornvael is meant to be hard, not unclear. Accessibility for us means separating intended challenge — spending your last potion, retreating from a stronger enemy — from accidental friction, like illegible text, look-alike icons, or passages too narrow for the hero. Costs should be visible before a decision is confirmed, and where a feature is planned rather than present, we will say so plainly.

[screenshot: interface / menu text at a readable size — to be selected and approved]

---

## Devlog 10 — What Comes Next: The Wall, the Act, Then the Road Beyond

**Date:** [YYYY-MM-DD]

### Patron-only

This last devlog in the series is about order. Not features, not dates — order. Because the most honest thing we can tell you about Thornvael's future is the sequence in which we intend to do the work, and the reasons that sequence is not negotiable.

First, the P0 invisible wall falls. In testing, progress through Act 1 is blocked at a point associated with a major encounter, where the hero cannot get through as intended. Until that blocker is fixed, everything beyond it is untested territory, and untested territory cannot support honest claims. So it goes first, ahead of new content, ahead of presentation work, ahead of anything that would look good in a devlog. A blocker is not glamorous. It is simply first.

Second, Act 1 is played to the end. All of it: the 11 + 13 quests, the towns, the mercenary terms, the economy, the bosses, the loop of meeting a stronger enemy, falling back, re-equipping, farming, and returning. A full pass is the only way to judge the things this series has discussed — whether class costs feel right across an act rather than a fight, whether gold stays useful without becoming meaningless, whether the 26/38 active spells that are not yet castable are shrinking at a pace that matters, whether passages are wide enough and the hero's scale sits comfortably in the streets. Partial testing produces partial truths. We have enough of those.

Third, and only then, Act 2. We know the temptation to talk about what lies beyond Act 1 — new places, new dangers, new entries in the ledger. We are resisting it, deliberately. Act 2 testing begins after the wall falls and Act 1 has been played through in full. That is the order we set, we have repeated it to ourselves more than once, and repeating it here is a way of holding ourselves to it. Anything said about Act 2 before then would be decoration on an untested foundation.

What this devlog does not contain is just as deliberate. No release date. No price. No promise that any particular feature, spell, or face from an art sheet will appear in a particular form. Thornvael is in development, and development means some of what we have described in this series will change as testing teaches us things. What will not change is the method: count honestly — 50 spells, 61 nodes, 26/38 active spells not yet castable, 11 + 13 quests in Act 1 — say what is blocked, fix blockers before building on top of them, and let the ledger be readable by everyone, including us.

If you have read this far, through ledgers and audits and price pressure points, thank you. This is the game we are making: hard, counted, and honest about its own unfinished edges. The next devlog, whenever the team decides to publish one, should be able to report movement on the first item in the order above. Until then, the wall is first. It was always going to be first.

[screenshot: the blocked Act 1 passage / encounter area, as it stands in testing — to be selected and approved]

[screenshot: an Act 1 road leading out of town, the way onward — to be selected and approved]

### Public excerpt

What comes next for Thornvael is a matter of order. First, the P0 invisible wall that blocks Act 1 progress in testing gets fixed. Second, Act 1 — its 11 + 13 quests, towns, mercenaries, and economy — is played through to the end. Third, and only then, Act 2 testing begins. That is a plan, not a promise, and it comes with no date attached. Hard, counted, and honest about its unfinished edges: that is the game we are making.

[screenshot: an Act 1 road leading out of town — to be selected and approved]

---

## Closing note for the team (not for publication)

- All 10 texts above are drafts for approval. Nothing has been published, and no paid content exists in this file — the "Patron-only" sections are draft material showing intended placement only.
- No game link, no playable/released claim, no release date, no price, no reward or tier promises appear anywhere in the drafts.
- Honest numbers used throughout: Act 1 — 11 + 13 quests; 50 spells; 61 nodes; 26/38 active spells are not yet castable.
- Every `[screenshot: ...]` placeholder and every `[YYYY-MM-DD]` date placeholder must be replaced with team-approved material before any publication decision.
- Awaiting decision: tone and length approval; patron/public split per topic; screenshot selection; whether and when to publish anything at all.
