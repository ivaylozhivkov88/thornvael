# Thornvael пакет 7, задача 84 — NPC диалози Act 2

- Дата: 2026-12-22
- HEAD: 9d1896a
- **Честно проверено:** пакет 7 задача 8 (`paket7-008.md`, кое име е потвърдено и кое е чернова), пакет 6 `ivan-npc-dialogues-act2-4.md` (формат и статус на местата), `ivan-quest-texts-act2.md` (куест даващи и град на акта според одита на данните). Act 1 контекст: 11 главни + 13 странични куеста; Act 2 според одита: 12 главни + 23 странични.
- **Честно НЕпроверено:** не е отваряно repo/код за тази задача, не е играно, не е сверено дали тези NPC съществуват в данните като стоящи NPC с магазин/диалог. Диалозите са предложения за NPC, които може да не съществуват в данните като такива. Ролите са чернови, освен където е отбелязано друго.
- Статус: чернови за одобрение. Нищо не е публикувано, нищо не е вкарано в играта, без GitHub/push, без линк към играта и без playable твърдения. Диалозите са на английски; бележките около тях са на български.

## Направено

10 NPC за Act 2, всеки с 5 типа реплики (поздрав / куест / магазин / слух / сбогом) по 2 реплики = 10 реплики на NPC, общо 100 реплики в 50 групи. Пълният текст е по-долу, без съкращения.

Имена: 6 имена, срещащи се като куест даващи в данните според `ivan-quest-texts-act2.md` (Bram, Zahra, Tull, Hale, Tomas, Nira) — името е от данните според одита, но ролята/мястото/гласът тук са чернова-предложение. 4 имена-чернови от пакет 6 (Sefra Nal, Old Bracken, Corporal Ilya Venn, Tamri Osk) — изрично чернови и в `paket7-008.md`. Градът Redmarsh Outpost е потвърден според докладите; Highgate Watch е име от мисия, град не е потвърден; Saltmere Hollow е име-чернова, не е потвърдено в данните. Магазинните реплики говорят само общо за купуване/продаване и не обещават конкретна услуга, асортимент или цена; няма числа за награди и няма измислени механики. Куест репликите са кукички около вече назовани в докладите теми (кладенец, гранар, кариера, палисада, солници), не нови куестове с цели и награди.

## Липсва

- Yannic и Ovric (куест даващи според одита, по 1 страничен куест) нямат диалози тук — за следваща партида, ако се одобри подходът.
- Потвърден списък кои от тези хора са търговци, кои куест даващи и кои само фонови гласове; затова „магазин“ репликите са общи.
- Потвърждение дали Highgate Watch и Saltmere Hollow съществуват като селища с NPC.
- Фамилии/титли за Bram, Zahra, Tull, Hale, Tomas, Nira — в одита са само с едно име, тук не са измисляни фамилии.

## Чака решение

- Одобрение на черновите имена/роли/места или замяна с реалните NPC от данните.
- Дали репликите за куест даващите от данните (Bram, Zahra, Tull, Hale, Tomas, Nira) се приписват на тях, или се прехвърлят на нови фонови NPC, за да не се променя гласът на съществуващи герои без решение.
- Един глас ли остава за всички даващи (находка от одита на Act 2), или тези различни гласове се приемат като посока.

---

## Диалози — Act 2 (пълен текст)

### 1. Bram — quartermaster *(име от куест данни според одита; ролята е чернова по id-то в одита; Redmarsh Outpost — градът е потвърден)*

Глас: сух, брои всичко два пъти, не вярва на „горе-долу“.

**Greeting**
- "Name, company, and what you are short of. In that order, and keep it short — the queue behind you is real."
- "You look like a requisition form that learned to walk. State your business."

**Quest**
- "The granary tally is off by eleven sacks and nobody here eats eleven sacks in secret. Someone is feeding a second storehouse. Find it before I start opening doors at random."
- "Canyon markers keep coming back rubbed clean, like someone wants the road forgotten. I want rubbings of what is left, and I want them before the wind finishes the job."

**Shop**
- "Gear, straps, lamp oil, salt pork. If it is on the list, it has a price. If it is not on the list, do not ask twice."
- "Sell me sound kit and I pay sound coin. Sell me a cracked blade dressed as new and you will hear about it at every muster."

**Rumour**
- "They say the wardstone sang the night it cracked. Stones do not sing. Men under stones do, and that is worse."
- "Fork of Spears got its name honest, whatever the scouts claim. Two roads, both watched. Pick the one with fewer crows."

**Farewell**
- "Sign nothing you have not read. Out here that includes the sky."
- "Come back with the tally right, or come back with a name. Either one closes the page."

### 2. Zahra — scholar of wardstones *(име от куест данни според одита; ролята е чернова; Redmarsh Outpost)*

Глас: точна, любопитна, поправя хората по средата на изречението.

**Greeting**
- "Careful where you step — that is not dirt, that is three centuries of somebody's warning. Now, who are you?"
- "If you have come about the stones, sit. If you have come about anything else, sit anyway; the stones are more interesting."

**Quest**
- "Rubbings, I need rubbings. The glyphs on the canyon markers are being erased in sequence, which means someone is reading them in order. Bring me copies before the last one goes blank."
- "Tar from the old burial jars, unbroken seals, no scraping. The dead here were sealed against something specific, and I intend to know what."

**Shop**
- "Ink, parchment, charcoal, lenses. And yes, I buy curios — but I pay for provenance, not for shine."
- "That shard in your pack is humming at a pitch I can almost name. Name your price before I start naming it for you."

**Rumour**
- "Glasswings gather where the ward-lines thin. Pretty, yes. Also a map, if you know how to read wings."
- "The hexer in the hollow was a ward-keeper once, or so the oldest scout swears. People do not fall that far without being pushed."

**Farewell**
- "Write down what you see. Memory is a liar with good manners."
- "If a stone starts answering you, stop talking to it and come find me. In that order."

### 3. Tull — water-seller and well-keeper *(име от куест данни според одита; ролята е чернова; Redmarsh Outpost)*

Глас: бавен, мери думите като вода — малко и без разливане.

**Greeting**
- "Thirsty, or just passing through my shade? Both cost something here."
- "Sit. Drink slow. The well is bitter, but it is honest bitter."

**Quest**
- "Well tastes of alkali stronger every week. Something upstream is bleeding into it, or something downstream is pulling. Either way, my buckets come up wrong."
- "Empty waterskins keep walking off the drying racks. Not full ones — empty. Whoever steals emptiness is planning a long road."

**Shop**
- "Water, salt, dried figs, and skins that do not leak. I check every seam myself; my grandfather drowned trusting another man's stitching."
- "Your coin spends. Your promises do not. We learned that in the dry year."

**Rumour**
- "Brine barrels down at the flats were counted twice and came up short twice. Salt does not walk. Men carrying salt do."
- "They say the mire convoy bells ring under the water on still nights. I say the mire keeps what it is given, bells included."

**Farewell**
- "Drink before you are thirsty. After is just begging your own body."
- "Fill both skins. The road only looks short from the well."

### 4. Hale — beacon watchman *(име от куест данни според одита; ролята е чернова; място-чернова по пътищата на Act 2)*

Глас: кратък, гледа хоризонта докато говори, брои нощи.

**Greeting**
- "You are the third shape on that ridge today. First two were raiders. Talk fast and friendly."
- "Hale. Beacons, milestones, and bad news delivered early. Which are you?"

**Quest**
- "Salt-crust beacons along the flats have gone dark in a line, one a night, walking toward us. Relight them, or find what is putting them out. Preferably both, in that order."
- "The four-faced milestone was turned a quarter in the night. Now every road it points to is a lie. I need it set true and the turner found."

**Shop**
- "Torches, oil, signal mirrors, spare flint. I sell light. What you do in the dark with it is your confession."
- "Rawhide, cord, and waxed thread, if the gate crews sent you. They always send someone. It is never them."

**Rumour**
- "Jawbone chimes on the east blind rang with no wind last night. The snipers there stopped joking about it, which tells you plenty."
- "Scouts scattered past the twin passes are coming back in ones, not pairs. Nobody will say where the other half went."

**Farewell**
- "If you see a beacon flare twice, do not run toward it. Run from whatever it is warning about."
- "Roads are honest. It is the turnings that lie. Watch the turnings."

### 5. Tomas — quarry foreman *(име от куест данни според одита; ролята е чернова; Deep Quarry е мисия според одита, селище не е потвърдено)*

Глас: тежък, говори на смени и подпори, смее се рядко и силно.

**Greeting**
- "Mind the edge, friend. The quarry does not give back what it catches."
- "Tomas. I keep the pit open and the men in it breathing. Mostly in that order, some days reversed."

**Quest**
- "Pit props are coming up short and the third terrace is groaning. Timber, good timber, before the mountain decides to sit down on us."
- "Chain keys for the terrace gates have gone missing — iron keys, heavy as sin. Whoever took them wants a gate open that I want shut."

**Shop**
- "Rope, wedges, lamp brackets, boot nails. Stone I give free to anyone fool enough to carry it."
- "Buy a helmet. Not from me — from anyone. Just buy one before the pit teaches you why."

**Rumour**
- "Deep down the rock changes colour and the picks ring wrong. Old hands call it the listening layer. They do not dig it. Neither do I."
- "Gloom-stags have been seen at the pit rim at dusk, watching. Deer do not watch like that. Those are not deer anymore."

**Farewell**
- "Watch your footing and your shadow both. Down here the second one moves first."
- "Come up before dark. The pit keeps the night shift for itself."

### 6. Nira — ley-line surveyor *(име от куест данни според одита; ролята е чернова; Redmarsh Outpost)*

Глас: бърза, разсеяна, довършва чужди изречения с числа.

**Greeting**
- "Hold still — no, there, you are standing on a ley crossing and the needle likes you. Nira. Surveyor. Mostly."
- "If you are lost, I can tell you exactly where you are. Whether that helps is another survey."

**Quest**
- "Copper horns on the monolith are holding a charge they should not hold. Leyden jars with antlers, basically. I need them drained, capped, and not sung to."
- "Soot from the twelve-stone cauldron, scraped clean, in a sealed pot. Bitumen tells me what burned there. Everything out here burned something."

**Shop**
- "Compasses that point north, compasses that point elsewhere, and one that points at trouble. That one is not for sale. Probably."
- "Quartz splinters, copper wire, grounding rods. The flats bite; I sell the gloves."

**Rumour**
- "The wardstone rupture did not just crack a stone, it bent every line through the marsh. Compasses here have opinions now."
- "Signal mirrors on the hoodoos flash at noon with nobody up there. Reflections should not keep a schedule."

**Farewell**
- "Ground yourself before storms. The sky out here collects debts."
- "If your compass starts agreeing with your fears, believe the compass."

### 7. Sefra Nal — water-seller *(име-чернова от пакет 6; Redmarsh Outpost — градът е потвърден)*

Глас: кратка, суха, цени водата над учтивостта. (Репликите са запазени/леко преработени от пакет 6, за да не се губят при одобрение; нови са при Ilya Venn и Tamri Osk.)

**Greeting**
- "Shade is for customers. Water is for coin. Standing there doing neither is a third thing, and I do not sell it."
- "Redmarsh. Half desert, half marsh, all of it thirsty. What are you buying?"

**Quest**
- "Causeway crews found their skins slit again last night — drained, not stolen. Someone wants that road dry and desperate. Walk it awake and tell me what you see."
- "A mule went missing off the salt flats with two full skins on it. Find the mule and I will pretend I never doubted you."

**Shop**
- "Water, salt, dried meat, and no credit. Credit died in the dry year; I attended the funeral."
- "Haggle if you must. Thirst haggling against thirst — we both know how it ends."

**Rumour**
- "Dune lurkers sleep under warm sand and wake for footsteps. Walk on stone, and let the sand keep its secrets."
- "A glasswing came through my awning yesterday. Beautiful. Lethal. Out here the two words travel together."

**Farewell**
- "Drink before you are thirsty. Thirsty is already late."
- "Come back with full skins and dry boots. One of the two will do."

### 8. Old Bracken — bog fisher *(име-чернова от пакет 6; Redmarsh Outpost — градът е потвърден)*

Глас: бавен, суеверен, говори с блатото като със съсед. (Репликите са запазени от пакет 6.)

**Greeting**
- "Mind the planks, friend. The marsh likes a new face. It keeps them."
- "Sit, sit. Eels are biting and the midges are only mostly hungry today."

**Quest**
- "Something is taking my traps whole — rope, cage and all. Salt crabs are thieves, but they are not that tidy."
- "If you cross the mire, keep an eye out for my brother's lantern. He went looking for it years ago. The lantern may still be waiting."

**Shop**
- "Fish when the marsh allows, stories when it does not. Today it is stories, and they are cheap."
- "Buy a charm off the caravan folk if you like. I keep a hook and a prayer. The hook works more often."

**Rumour**
- "Lantern eels glow brighter before a storm, or before something worse. I have never stayed to learn which."
- "The reed doctors do not curse people, whatever the outpost says. They just stop helping them. Out here that is curse enough."

**Farewell**
- "Step where the reeds bend, not where they stand. The standing ones are lying."
- "May the marsh forget your name, friend. It remembers the tasty ones."

### 9. Corporal Ilya Venn — palisade guard *(име-чернова от пакет 6; Highgate Watch — име от мисия, град не е потвърден)*

Глас: военен, уморен, брои нощи вместо овце. (Нови реплики.)

**Greeting**
- "Halt. Name, business, and whether the warbands sent you. They never send anyone polite."
- "Another sword for the wall? Good. The wall is tired of being the bravest thing here."

**Quest**
- "Palisade stakes on the north run are rotting from the inside — vinegar and pitch would save them, if a drover ever arrived with either."
- "Our garrison is lean enough to count on two hands, and the passes do not care. Walk the twin passes and tell me which one the raiders favour now."

**Shop**
- "I do not sell. The quartermaster sells. I point at him and look stern; it is a whole system."
- "Spare arrows, spare boots, spare courage — the first two you can buy inside. The third we issue and it never fits."

**Rumour**
- "Scattered scouts are trickling in with stories that do not match each other. That frightens me more than if they matched."
- "They say the hexer's hollow smokes on windless days. I say smoke needs a fire, and fires need hands."

**Farewell**
- "Sleep inside the stakes. Outside, the night does the counting."
- "If the horn sounds twice, come running. If it sounds three times, run the other way and do not look back."

### 10. Tamri Osk — salt-scraper and beggar *(име-чернова от пакет 6; Saltmere Hollow — място-чернова, не е потвърдено в данните)*

Глас: остър хумор, проси с достойнство, знае всичко за солниците.

**Greeting**
- "Spare a coin for a woman who scrapes salt so your meat keeps? No? Then spare a story. I collect those too."
- "You walk like someone whose boots still fit. The flats fix that. Sit, I will tell you how."

**Quest**
- "Scrapers are vanishing off the far pans — tools left neat, footprints stopping mid-crust. The outpost calls it desertion. Deserters take their tools."
- "My brother owed the brine-barrel counters money and now the barrels owe him a grave, near enough. Find what the tally hides and I will owe you instead. I pay better."

**Shop**
- "Salt by the twist, brine by the cup, gossip by the hour. The gossip is the freshest thing I sell."
- "Buy salt from me and the wardens tax it twice in their heads. Buy it from them and I starve politely. Choose your sin."

**Rumour**
- "Salt crabs are nesting in the old pans this year, big as shields. Crack one and the whole crust sings. The scrapers do not sing back anymore."
- "They say the hollow under the flats is where the first wardstone was cut. They also say do not dig there. Guess which saying the young ones hear."

**Farewell**
- "Walk the white crust at dawn, not noon. Noon is when the flats lie about distance."
- "Come back with coin or come back with news. Either feeds me."

---

Край на задача 84. 10 NPC, 100 реплики, всички чернови за одобрение.
