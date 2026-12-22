# Thornvael — NPC диалози Act 2–4 (чернова)

- Дата: 2026-12-22
- HEAD: 9d1896a
- Пакет 6, задача 68. Диалозите са на английски; бележките около тях са на български.
- **Направено:** 12 NPC — по 4 за Act 2, Act 3 и Act 4. За всеки: поздрав / куест / магазин / слух / сбогом, по 2 реплики на тип, общо 10 реплики на NPC и 120 реплики. Същият подход като Act 1 (`ivan-npc-dialogues.md`): различни гласове, чернови имена, нищо не се публикува и нищо не се вкарва в играта.
- **Липсва:** потвърдени NPC имена за тези места в използваните доклади няма; затова всички имена на хора по-долу са чернови. Няма потвърден списък с магазини/услуги по градове в източниците, затова „магазин“ репликите говорят само общо за купуване/продаване на екипировка и отвари и не обещават конкретна услуга, асортимент или цена. Няма числа за награди и няма измислени механики. Куест репликите са кукички/настроение около вече назовани в докладите места и врагове, не нови куестове с цели и награди.
- **Чака решение:** кои от черновите имена и места остават; дали непотвърдените места изобщо съществуват като градове/селища; дали тези NPC са търговци, куест даващи или само фонови гласове; дали куест кукичките се връзват към съществуващи куестове или отпадат.
- **Източници (само предишни доклади в `~/workspace/your_files/`):** `ivan-npc-dialogues.md` (формат), `ivan-codex-act2-4.md`, `ivan-quest-texts-act2.md`, `ivan-quest-texts-act3.md`, `ivan-quest-texts-act4.md` (уводи/заглавия/назовани места), `ivan-enemies-act2.md`, `ivan-enemies-act3.md`, `ivan-enemies-act4.md`, `ivan-economy-audit.md`. Не е отварян код на играта за тази задача и не е играно.

## Какво е потвърдено и какво е чернова

**Изрично: новите градове/места по-долу НЕ са потвърдени в данните, освен където е отбелязано обратното.** От докладите:

| Акт | Място в този файл | Статус според докладите |
|---|---|---|
| Act 2 | Redmarsh Outpost | Потвърден град: `town-redmarsh` в доклада за Act 2. Пустиня/блато едновременно — самият доклад отбелязва, че географията се колебае между двете. |
| Act 2 | Highgate Watch | Името се среща в мисия (m15, палисада); дали е град с NPC/магазини — **не е потвърдено**. Тук е използван като място-чернова. |
| Act 2 | Saltmere Hollow | **Измислено име-чернова.** Такъв град не е потвърден в данните. |
| Act 3 | Oakhaven | Потвърден град: `town-oakhaven` в доклада за Act 3 (бряг, евакуация, кораби). |
| Act 3 | Harborwatch | Името се среща в текстове на Act 3, но докладът отбелязва, че Harborwatch и Oakhaven се редуват като пристанището без обяснение кое кое е. Отношението им е **неизвестно**. |
| Act 3 | The Sunken Citadel (подстъпи) | Цитаделата е мисия (m28); селище/град при нея **не е потвърдено**. Тук е място-чернова. |
| Act 4 | Ironcamp / Highcrest Citadel | Потвърден град: `town-ironcamp` (Highcrest Citadel) в доклада за Act 4. |
| Act 4 | Obsidian Caldera | Името се среща в win текст на Act 3, но отключеното е `town-ironcamp`; дали е отделен град — **не е потвърдено**. Тук е място-чернова. |
| Act 4 | Ashveil Camp | Ashveil се среща като име (Ashveil Gorge); лагер/град с това име **не е потвърден**. Тук е място-чернова. |

Всички имена на NPC са чернови и не са взети от куест даващите в докладите, за да не се приписват реплики на съществуващи герои без решение на екипа. Враговете и мотивите (dune lurker, salt crab, lantern eel, glasswing; hollow king, dread knight, frost bell, brinebound acolyte — последното е черново име и в кодекса; ash weaver, cinderhorn, anvilmaw smith, redglass drake) са от кодекса и докладите за врагове; където кодексът маркира име като черново, тук то се ползва само като слух, не като факт за света.

Ledger мотивът е използван пестеливо — веднъж, при писаря в Act 3.

---

## Act 2 — пустиня / блато

### 1. Sefra Nal — water-seller, Redmarsh Outpost *(име-чернова; градът е потвърден)*

Глас: кратка, суха, цени водата над учтивостта.

**Greeting**
- "You are standing in my shade. Either buy water or move."
- "Redmarsh. Sand in your boots, marsh in your lungs. Pick your poison, stranger."

**Quest**
- "The causeway crews keep finding their skins cut open in the night. If you are walking that way anyway, walk awake."
- "Sand raiders took a mule off the salt flats. The mule I miss. The raiders, less."

**Shop**
- "Water, salt, dried meat. I do not sell courage; the outpost ran out long ago."
- "Your coin is welcome. Your haggling is not. Thirst makes poor bargainers of us both."

**Rumour**
- "They say dune lurkers sleep under the warm sand and wake for footsteps. I say walk on stone and stop listening to 'they'."
- "A glasswing came through my awning yesterday. Pretty thing. Deadly thing. Most pretty things here are."

**Farewell**
- "Drink before you are thirsty. Out there, thirsty is already late."
- "Come back with your skin full and your boots dry. One of the two will do."

### 2. Old Bracken — bog fisher, Redmarsh Outpost *(име-чернова; градът е потвърден)*

Глас: бавен, суеверен, говори с блатото като със съсед.

**Greeting**
- "Mind the planks, friend. The marsh likes a new face. It keeps them."
- "Sit, sit. The eels are biting and the midges are only mostly hungry."

**Quest**
- "Something has been taking my traps whole — rope, cage and all. Salt crabs are thieves, but they are not that tidy."
- "If you cross the mire, keep an eye out for my brother's lantern. He went looking for it years ago. The lantern may still be waiting."

**Shop**
- "I sell fish when the marsh allows and stories when it does not. Today it is stories."
- "Buy a charm off the caravan folk if you like. I keep a hook and a prayer. The hook works more often."

**Rumour**
- "Lantern eels glow brighter before a storm, or before something worse. I have never stayed to learn which."
- "The witch doctors out in the reeds do not curse people, whatever the outpost says. They just stop helping them. Out here that is curse enough."

**Farewell**
- "Step where the reeds bend, not where they stand. The standing ones are lying."
- "May the marsh forget your name, friend. It remembers the tasty ones."

### 3. Corporal Ilya Venn — palisade guard, Highgate Watch *(име-чернова; мястото е назовано в мисия, град не е потвърден)*

Глас: военен, уморен, брои нощи вместо овце.

**Greeting**
- "Halt. Name, business, and whether the warbands sent you. They never send anyone polite."
- "Another sword for the wall? Good. The wall is tired of being the bravest thing here."

**Quest**
- "Ladders in the creek beds again last night. If you patrol beyond the palisade, burn what you find leaning."
- "Our beacon crew has not answered since dusk. I am not ordering you out there. I am asking, which is worse."

**Shop**
- "The quartermaster sells what the caravans bring and apologises for the rest. Potions go fast after a bad night."
- "Sell your spare blades here if you must. Half the watch is armed with other men's leavings already."

**Rumour**
- "They say the dune beasts have stopped fearing fire. I say hungry things stop fearing everything, eventually."
- "A scout swears the basalt brutes gather where the old road stones stand. Scouts swear a lot of things. That one I believed."

**Farewell**
- "Back before dark, or back with news. Those are the two kinds of returning I accept."
- "Keep your shield up on the catwalk. The wind here has a sense of humour."

### 4. Tamri Osk — salt-scraper and beggar, Saltmere Hollow *(име-чернова; **градът не е потвърден в данните**)*

Глас: весела на пук на всичко, търгува с клюки.

**Greeting**
- "Welcome to Saltmere, jewel of nowhere! Mind the crust, it bites bare feet."
- "A visitor! We get so few. The marsh eats the invitations."

**Quest**
- "My scraping pan went down a sinkhole with half my winter in it. Reach it, and the salt is yours to argue over."
- "The maggot swarms have found the fish racks again. Shoo them, burn them, lecture them — I am past caring how."

**Shop**
- "Salt for your meat, salt for your wounds, salt for luck. I sell one kind; you decide the use."
- "Coin, bread, a dry pair of socks — I accept all currencies, including gossip."

**Rumour**
- "Scale vipers shed their skins on the warm stones, and the skins keep the shape of the snake. Step on one and you will jump like the rest of us."
- "People say a crypt embalmer still works the old tombs beyond the flats. People also say I am rich. Judge accordingly."

**Farewell**
- "Walk the white ground, love. The dark ground is where the marsh keeps its mouth."
- "Come back and tell me the world. I will trade you salt for every lie in it."

---

## Act 3 — цитадела / бряг

### 5. Maren Holt — shipwright's mate, Oakhaven *(име-чернова; градът е потвърден)*

Глас: практична, мирише на катран, мери хората в работни ръце.

**Greeting**
- "If you can hold a hammer, you are hired. If you can only hold a sword, stand where the raiders land."
- "Oakhaven. Timber, tide and too many people waiting on too few ships."

**Quest**
- "Ironbark for the hulls is stacked beyond the palisade and the raiders know it. Walk with the haulers, if your sword arm is idle."
- "A caravel grounded on the shingle last tide. Guard the salvage crews and the sea may give some of her back."

**Shop**
- "Rope, pitch, sailcloth, lamp oil. If it floats or burns, someone here sells it."
- "Sell me good timber and I will bless your name. Sell me green wood and I will remember it longer."

**Rumour**
- "They say the hollow king's knights do not drown, they just wait under the water for the tide to bring them company."
- "Frost bells rang from the citadel side last night. No wind. The whole yard stopped work to listen, which tells you everything."

**Farewell**
- "Mind the tide tables on your way out. The sea here collects the careless."
- "Come back before the fleet sails, hero. There is a plank with your name on it, one way or another."

### 6. Brother Anselm Quire — scribe and refugee registrar, Oakhaven *(име-чернова; градът е потвърден)*

Глас: тих, точен, пази имена като други пазят хляб.

**Greeting**
- "Name, home, and who should be told if the sea takes you. Forgive the order of my questions; the queue is long."
- "Sit a moment. Even the evacuation can spare a breath, whatever the bailiff says."

**Quest**
- "Families were separated on the coast road and my lists do not match. If you pass the watch posts, ask after the names I give you."
- "The chapel linen went to bandages, as it should. What I need now is ink, and ink is guarded like gold."

**Shop**
- "I sell nothing. But the woman by the gate sells bread, and she has not raised her price once. Remember her kindly."
- "If you are buying potions, buy them before the muster bell. After it, the queue is all elbows and fear."

**Rumour**
- "A brinebound acolyte was seen blessing the harbour chains, or cursing them. At this distance, blessing and cursing look much alike."
- "They say the dread knights keep their old oaths under the rust. I write names down so that someone, someday, can check."

**Farewell**
- "Go with your name spelled right, at least. It is a small armour, but it is mine to give."
- "If you return, tell me who did not. Someone should write it down gently."

### 7. Captain Ysolde Renn — harbour watch, Harborwatch *(име-чернова; мястото е назовано, отношението му към Oakhaven е неизвестно)*

Глас: рязка, морска, не търпи паника.

**Greeting**
- "State your business and keep off the wet stone. The harbour has buried better boots than yours."
- "You picked a fine day to visit. The gulls are screaming, which means weather or war."

**Quest**
- "Mutineers have been testing the seawall stairs at night. Walk them with my watch and make the testing expensive."
- "A signal lantern on the far pier answers when no one lights it. I want eyes on it, and I want them yours."

**Shop**
- "Chandlers by the plaza sell oil, rope and hard bread. Buy before the tide turns; prices turn with it."
- "Sell your salvage at the harbour office, not to the boys on the pier. The boys pay in promises and stolen fish."

**Rumour**
- "Gull-maws have grown bold since the burning started up the coast. Bold gulls, bold men — the harbour is losing its manners."
- "Old sailors swear a crowned maw circles where the deep water meets the wall. Old sailors swear many things. I still post a watch there."

**Farewell**
- "Keep to the lit stairs. The dark ones belong to the tide and worse tenants."
- "Fair wind, stranger. If it turns foul, you know where the wall is."

### 8. Petra the Diver — salvage diver, the Sunken Citadel approaches *(име-чернова; **селище при цитаделата не е потвърдено в данните**)*

Глас: суха, безстрашна, шегува се с удавянето.

**Greeting**
- "You are either lost, brave or shopping for a drowning. The citadel offers all three."
- "Mind the water-gate steps. They are slick, and the tide does not negotiate."

**Quest**
- "My brother's tools went down with the last salvage boat. Bring up what you can and I will not ask what else you found."
- "Something nests in the flooded ramparts and objects to divers. Object back, if you are going in anyway."

**Shop**
- "I buy what the water gives up: buckles, blades, rings with no fingers in them. Usually."
- "Want a potion? The camp pedlar has them. Want the truth about the vaults? That costs a story, not coin."

**Rumour**
- "The castellan's bell still tolls under the water when the tide is right. Or the current moves it. Choose the version that lets you sleep."
- "Rift moths gather where the citadel walls weep light. Pretty. Do not follow pretty things down here."

**Farewell**
- "Breathe while you can, hero. It is the local custom and I recommend it."
- "If the tide takes your retreat, climb. The citadel respects climbers more than swimmers."

---

## Act 4 — лава / пепел

### 9. Varga Holt — forge-runner, Ironcamp / Highcrest Citadel *(име-чернова; градът е потвърден)*

Глас: бърза, саждива, говори на кратки изблици като на ковачница.

**Greeting**
- "Mind the slag carts! Mind the sparks! Mind me, I am carrying both."
- "Ironcamp. If it is not burning, it is cooling. If it is cooling, someone will reheat it."

**Quest**
- "The ash road crews keep losing tools to slag hounds — or to things with the same manners. Walk the road, keep them honest."
- "A cinderhorn has taken to sleeping by the lower gate. Nobody wants to be the one to wake it. Be somebody."

**Shop**
- "Blades, shields, potions for the burns the blades cannot prevent. The forge stalls sell all of it, dear and worth it."
- "Sell your scrap iron here. In Ironcamp even a broken sword is just a sword that has not been reborn yet."

**Rumour**
- "Ash weavers nest where the chimneys smoke thickest. The smiths leave them be. Luck, they say. Cowardice, I say. Same silk."
- "They say an anvilmaw smith still hammers in the old foundry under the citadel. On quiet nights, the whole camp hears the rhythm and pretends not to."

**Farewell**
- "Watch where the ground glows, hero. Glowing ground is a door you do not want."
- "Come back with your eyebrows. It is how we tell the lucky ones."

### 10. Old Mother Cress — ash-sifter and beggar, Ironcamp / Highcrest Citadel *(име-чернова; градът е потвърден)*

Глас: бавна, пепелно-философска, вижда всичко от ръба на лагера.

**Greeting**
- "Sit by my sifter, child. The ash is warm and the company is honest about being poor."
- "Another bright sword for the caldera. The ash has seen so many. It keeps the shapes."

**Quest**
- "My sifting pan cracked and the good ash goes to waste. Find me a whole one and I will tell you which paths the patrols avoid."
- "Children have been daring each other toward the cinder vents. Scare them home, gently. The vents will not be gentle."

**Shop**
- "I sell ash for gardens that do not exist yet. People buy hope by the handful here."
- "Buy your potions from the forge stalls, not the camp followers. Watered potions and watered courage taste the same."

**Rumour**
- "Ember widows spin in the burned orchards, or so the scouts say. Scouts see widows everywhere since the war. Still, I do not walk there."
- "The redglass drakes circle lower every season. Or we built higher. The ash does not say, and I have stopped asking."

**Farewell**
- "Shake the ash off your cloak before you sleep, child. It dreams, and the dreams are not yours."
- "Go on, then. The fire is patient. Try not to be."

### 11. Keeper Joren Ash — vent-keeper, Obsidian Caldera *(име-чернова; **град тук не е потвърден в данните**)*

Глас: ритуален, пестелив, пази вентите като олтари.

**Greeting**
- "You stand on thin stone, stranger. Speak softly. The caldera listens with its whole body."
- "Few come up here willingly. Fewer come up twice. Which are you?"

**Quest**
- "A vent has choked on fallen rock and the pressure sings through the ground. Clear it, if your hands are steady and your prayers are current."
- "Pyre moths have gathered at the shrine vents again. Drive them off before the keepers call it an omen. Omens make men stupid."

**Shop**
- "We sell nothing the mountain did not lend us: obsidian, pumice, water from the cold spring. Pay what the climb was worth."
- "If you need steel, go down to Ironcamp. Up here we mend with stone and patience, and patience is running low."

**Rumour**
- "A charred herald was seen on the rim at dawn, they say, announcing nothing to no one. The mountain does that sometimes. We do not answer."
- "Cinder wraiths walk where the lava cooled too fast, where the stone remembers being fire. Walk slow there, and do not call out."

**Farewell**
- "Descend by the marked stones. The unmarked ones are the mountain's own business."
- "May the ground hold you, stranger. It is the only blessing we trust up here."

### 12. Nilsa Brand — deserter and camp pedlar, Ashveil Camp *(име-чернова; **лагерът не е потвърден в данните**)*

Глас: нервна, остроумна, винаги с едно око на пътя.

**Greeting**
- "Buying, selling, or arresting? I price the first two and run from the third."
- "Ashveil Camp, finest hole in the ash. Population: whoever the patrols have not counted lately."

**Quest**
- "My pack mule bolted toward the gorge with everything I own. Everything I own is not much, which is why I need it back."
- "Sootbound brutes have been shadowing the camp fires. Scare them off and the camp drinks to you. Cheaply, but sincerely."

**Shop**
- "Potions, bandages, dried meat, a cloak with only one burn hole. Everything a hero needs, nothing a quartermaster would sign for."
- "I buy loot, no questions. I sell it on, no answers. It is a system."

**Rumour**
- "They say a glassfire serpent slides through the old lava tubes and leaves the walls shining. Shining walls, empty tubes, dead pedlars. I keep to the surface."
- "Word is the furnace acolytes are recruiting again. Word is also that I am a duchess. Believe the one that pays you."

**Farewell**
- "If the patrols ask, you never saw me. If the ash asks, same answer."
- "Luck, hero. Spend it slow. Out here it is the only coin that does not melt."

---

## Бележки за одобрение

- 12 NPC, по 4 на акт; 5 типа реплики × 2 = 10 на NPC; общо 120 реплики. Гласове: продавачка на вода, рибар, страж, просякиня-соларка; корабна чирачка, писар, пристанищен капитан, водолазка; ковачничка бегачка, пепелна просякиня, пазител на венти, дезертьорка-търговка.
- Потвърдени градове от докладите: Redmarsh Outpost (Act 2), Oakhaven (Act 3), Ironcamp / Highcrest Citadel (Act 4). **Всички останали места — Highgate Watch като град, Saltmere Hollow, Harborwatch като отделно пристанище, селище при Sunken Citadel, Obsidian Caldera като град, Ashveil Camp — не са потвърдени в данните** и са маркирани като чернови при всеки NPC и в таблицата горе. Неизвестно остава и отношението Harborwatch ↔ Oakhaven, което докладът за Act 3 изрично оставя необяснено.
- Нито една реплика не обещава сума, предмет-награда, услуга или механика. „Магазин“ репликите не твърдят, че конкретният NPC има магазин в играта; при нетърговците те насочват към общи продавачи или отказват търговия. Ако екипът реши кои NPC реално продават, репликите на останалите трябва да се прегледат.
- Куест репликите са настроение/кукички около назовани в докладите врагове и места (пристанище, палисада, цитадела, пепелни пътища), не нови куестове: без бройки, без цели, без награди. Ако се връзват към съществуващи куестове, екипът трябва да каже кои.
- Ledger мотивът се среща веднъж (писарят в Oakhaven говори за списъци/имена, не за счетоводство); останалите гласове са вързани за вода, блато, прилив, катран, пепел и огън.
- Чака решение: имена на NPC и места; съществуват ли непотвърдените места; кои NPC са търговци/куест даващи/фон; дали черновите имена на врагове от кодекса (напр. brinebound acolyte) остават в слухове, ако самите врагове отпаднат.
