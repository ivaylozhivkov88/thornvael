# Thornvael — пакет 9, задача 60: Случайни срещи — диалози (40)

- Дата: 2026-12-22
- HEAD: 9d1896a (текстова чернова, не от repo — не е сверявано с код/данни в тази задача)
- Статус: чернова за одобрение. Нищо не е публикувано и нищо не е вкарано в играта.
- Всички имена, цени, шансове и награди: **ЧЕРНОВА ЗА ОДОБРЕНИЕ**. Числата в изборите са чернови примери за видимата цена, не баланс факти.
- Act 1 = 11 главни + 13 странични куеста; срещите не са куестове и не ги заместват. Решенията 9/9 ДА не се пререшават тук.
- Термини: приложен е речникът от `paket8-098.md` (Fragments / Фрагменти, World Seed / Seed, Hardcore / Solo / Speedrun, Slain by / Убит от, Version / Версия, Accessibility / Достъпност, enemy-family loot tables / loot таблици по семейство врагове).

## Направено / Липсва / Чака решение

**Направено:** точно 40 нови номерирани срещи на английски. Всяка има диалог (реплика на NPC) и 3 избора, като всеки избор показва цената и наградата/риска преди клик, по правилото от `paket8-037.md` §2.2: цена, награда и шанс са изписани в самия бутон; няма скрита смърт и няма тайна загуба на уникален предмет; винаги има безплатен изход. Шансовете са в диапазона, който 037 задава като чернова рамка, и са изписани, не скрити.

**Липсва (честно):** няма честота, зони, нива, тригери, cooldown или проверка в игра — това е дизайнът от `paket8-037.md` и имплементацията от пакет 9 задача 27, не този текст. Няма арт/звук за срещите. Репутационните оси са черновите от 037 („Села“ / „Пътници и търговци“), не потвърдена система.

**Чака решение:** одобрение на темите и числата; кои срещи са еднократни, кои се повтарят; дали репутацията е една ос или две; дали срещите влизат в дневник/кодекс.

## Разлика спрямо пакет 8

- `paket8-076.md` даде 40 пътни сцени с избори, но предимно описателни, с кратки последици и без диалог. Тук всяка среща е диалогова сцена: NPC говори, героят отговаря чрез избора, а цената е във формата „Cost → Reward/risk“ директно в бутона, както изисква дизайнът от `paket8-037.md`.
- Темите не повтарят нито 076 (врани мито, ферибот, вълци по здрач, камбана на празно село и т.н.), нито таблицата от 037 (счупена каруца, засада в канавка, изгубен куриер, мост с такса и т.н.). Проверено по заглавия и ситуации срещу двата файла.
- Ново спрямо 076: няколко срещи ползват одобрените системи честно — Fragments като валута, World Seed като нещо, за което NPC може да пита, Accessibility като текстов избор без таймер — без да твърдят, че системите са имплементирани.

## Правила за изборите (по paket8-037)

- Бутонът показва: цена (злато/предмет/HP/репутация/време), награда и шанс при риск — преди потвърждение.
- Ако играчът няма нужното злато/предмет, бутонът е неактивен и показва липсващото; безплатният изход винаги остава.
- Среща никога не убива директно; в Hardcore щетата спира на 1 HP и смърт идва само от бой с видим избор, а екранът при смърт записва Slain by {killer}.
- В Solo изборите, изискващи наемник, се заменят или срещата се пропуска от пула. При World Seed редът на срещите се определя от Seed-а.
- Accessibility: без таймер за реакция, избори с клавиши 1/2/3, не само цвят (Colorblind Mode, Text Size).

---

### 01. The Map-Eraser
A cartographer sits by the road, carefully erasing a village from his map. "It burned last spring," he says. "Maps should not lie. But people keep walking there, hoping. Shall I erase the road to it as well?"
- **A.** "Erase the road. Spare them the walk." — Cost: 0 gold → Reward: +2 reputation (Villages, draft); the village marker leaves your map.
- **B.** "Leave the road. Hope is not your business." — Cost: 0 gold → Reward: +1 reputation (Travellers, draft); the road stays marked.
- **C.** "Show me where it was." — Cost: 10 gold (draft) → Reward: the ruin is marked on your map; no reputation change.

### 02. A Wedding Needs a Witness
A wedding procession has stopped in the road. The bride, furious and radiant, points at you. "Our witness ran off with the fiddler. You. Stand there, say you saw it, and there is cake."
- **A.** Stand witness. — Cost: 1 hour (draft) → Reward: +2 reputation (Villages, draft), 1× wedding cake ration (draft).
- **B.** Witness, but ask for coin. — Cost: 1 hour (draft) → Reward: 15 gold (draft), −1 reputation (Villages, draft).
- **C.** "I saw nothing." Walk on. — Cost: 0 → Reward: none; the bride curses your future wedding, cheerfully.

### 03. One Pallbearer Short
Four men carry a coffin down the road; a fifth walks beside, holding his shoulder. "Dropped a corner on his foot," the lead bearer says. "Take the weight to the churchyard? The dead man was generous. His widow still is."
- **A.** Take the corner. — Cost: −10 stamina (draft), 1 hour → Reward: 20 gold (draft), +2 reputation (Villages, draft).
- **B.** Carry it free, for the road's sake. — Cost: −10 stamina (draft), 1 hour → Reward: +3 reputation (Villages, draft), the widow's blessing (draft).
- **C.** Step aside and bow your head. — Cost: 0 → Reward: none; the procession passes in silence.

### 04. The Tooth-Puller
A travelling tooth-puller has set up a chair, a basin, and a string of extracted teeth like a necklace. "Yours ache?" he asks. "Everyone's ache. Sit. I am gentle. The screaming is traditional."
- **A.** Sit and be treated. — Cost: 8 gold (draft) → Reward: remove 1 minor ailment (draft); 75% painless, 25% −5 HP (draft, shown before you sit).
- **B.** Buy his clove oil instead. — Cost: 12 gold (draft) → Reward: 1× clove oil (draft consumable).
- **C.** "My teeth are fine." — Cost: 0 → Reward: none; he shrugs. "They always say that. Then winter."

### 05. The Puppet Rehearsal
A puppet troupe is rehearsing by a milestone. The hero puppet has your cloak's colour. "We heard a traveller passed this way," the puppeteer says. "We are deciding how he dies. Care to vote?"
- **A.** "He doesn't. He buys the troupe dinner." — Cost: 15 gold (draft) → Reward: +2 reputation (Travellers, draft); the play ends with the hero alive.
- **B.** "He dies bravely, obviously." — Cost: 0 → Reward: +1 reputation (Travellers, draft); a song about you spreads (draft).
- **C.** Walk on before the vote. — Cost: 0 → Reward: none; behind you, the puppets argue about your ending.

### 06. Counting Sheep, One Extra
A shepherd is counting his flock through a gate, lips moving, then stops. "Forty-one. I own forty." A sheep looks at you with unusual patience. "You count," he says. "Maybe it likes you."
- **A.** Count the flock with him. — Cost: 30 minutes (draft) → Reward: +1 reputation (Villages, draft); the extra sheep is found — or is not (draft).
- **B.** "Sell me the extra one." — Cost: 20 gold (draft) → Reward: 1× sheep (draft, follows to next village); the shepherd looks relieved and guilty.
- **C.** "Not my flock." — Cost: 0 → Reward: none; he starts counting again, slower.

### 07. The Miller's Singing Stone
A miller stands outside his mill, listening. The millstone hums a low, steady note. "It sings when the grain is good," he says. "Today it sings wrong. Taste the flour. Tell me if I am mad."
- **A.** Taste the flour. — Cost: 0 → Reward: learn whether the grain is spoiled (draft); 80% fine, 20% −5 HP and the miller owes you (draft, shown first).
- **B.** "Trust the stone. Burn the batch." — Cost: 0 → Reward: +2 reputation (Villages, draft); the miller loses a batch and thanks you.
- **C.** "I am no miller." — Cost: 0 → Reward: none; the stone hums on, wrong.

### 08. The Road-Menders' Union
A crew of road-menders has dug up half the road and is eating lunch in the hole. Their foreman raises a cup. "Toll is a sandwich," she says. "Or help us tamp the stones. Or the long way round, hero."
- **A.** Share your food. — Cost: 1 ration (draft) → Reward: pass at once, +1 reputation (Travellers, draft).
- **B.** Help tamp stones. — Cost: −15 stamina (draft), 1 hour → Reward: pass, +2 reputation (Villages, draft), road lore (draft).
- **C.** Take the long way round. — Cost: +2 hours travel (draft) → Reward: none; the crew waves, unhurried.

### 09. Seconds Wanted
Two duellists stand back to back, arguing over their shoulders about who insulted whom first. "We need a second," one calls. "Someone honest. You look honest. Stand there and count to ten."
- **A.** Count, and talk them down at seven. — Cost: 0 → Reward: 60% they shake hands (+2 reputation Travellers, draft), 40% the duel proceeds and you may leave (draft, shown first).
- **B.** Count faithfully to ten. — Cost: 0 → Reward: the duel happens off-road; the winner pays you 10 gold (draft) for honesty.
- **C.** "Count your own duel." — Cost: 0 → Reward: none; they resume arguing, which may be the point.

### 10. The Census Taker
A census taker with a huge ledger blocks the path politely. "Name, occupation, and how many of you there are," she says, eyeing your party. "The count must be exact. The count is never exact, but we try."
- **A.** Answer truthfully. — Cost: 10 minutes (draft) → Reward: +1 reputation (Villages, draft); your name enters the ledger.
- **B.** Give a false name and trade. — Cost: 0 → Reward: 70% accepted, 30% she notes the lie (−1 reputation Villages, draft, shown first).
- **C.** "Count me as passing through." — Cost: 0 → Reward: none; she writes something down anyway.

### 11. Unlabelled Bottles
An apothecary's apprentice kneels in the road among a dozen fallen bottles, labels scattered like leaves. "One is cough syrup. One is rat poison. The rest are… in between," she says. "Help me sort, and I will tell you which is which."
- **A.** Help sort by smell and colour. — Cost: 30 minutes (draft) → Reward: 2× identified potions (draft), +1 reputation (Travellers, draft).
- **B.** Buy the whole crate, unsorted. — Cost: 25 gold (draft) → Reward: 4× unidentified bottles (draft); each is labelled only after use or identification.
- **C.** Step around the bottles. — Cost: 0 → Reward: none; she begins sniffing, bravely.

### 12. The Falcon's Wrong Letter
A falconer whistles at the sky, furious. His hawk circles with a message tube. "She delivers to whoever wears red," he says. "You are wearing red. That letter is not for you, but she insists."
- **A.** Take the letter and hand it back unopened. — Cost: 0 → Reward: +2 reputation (Travellers, draft), 10 gold (draft) for honesty.
- **B.** Open and read it first. — Cost: 0 → Reward: a rumour about a hidden place (draft, no exact location); −2 reputation (Travellers, draft) if the seal shows — it will.
- **C.** Change out of red / walk on. — Cost: 0 → Reward: none; the hawk follows you a mile, hopeful.

### 13. Ice in Summer
A carter is racing a load of ice blocks wrapped in straw, water streaming from the cart. "For the lord's table, if it lasts," he pants. "Help me push the hill, and the meltwater is yours. Coldest drink on the road."
- **A.** Push the cart uphill. — Cost: −15 stamina (draft) → Reward: restore stamina (draft), +1 reputation (Travellers, draft).
- **B.** Buy a block of ice. — Cost: 6 gold (draft) → Reward: 1× ice block (draft, melts by nightfall).
- **C.** Let him race the sun alone. — Cost: 0 → Reward: none; the cart leaves a shining trail.

### 14. The Cracked Bell
A bell-founder's wagon carries a new church bell, and the bell is cracked. He taps it; it sighs. "They will hear that crack every Sunday for a hundred years," he says. "Melt it, or hang it? You decide. I cannot."
- **A.** "Hang it. A cracked bell still calls." — Cost: 0 → Reward: +1 reputation (Villages, draft); the village gains a flawed, beloved bell (draft).
- **B.** "Melt it. Do it properly." — Cost: 0 → Reward: +1 reputation (Travellers, draft); he loses a season's work and respects you.
- **C.** Offer to buy the cracked bell cheap. — Cost: 40 gold (draft) → Reward: 1× cracked bell (draft, heavy, sellable); he laughs, then considers.

### 15. The Haunted Scarecrow
A farmer points at his scarecrow. It has turned to face the farmhouse. Again. "Exorcist wants thirty," he says. "You look cheaper. Or braver. Talk to it. It listens to strangers."
- **A.** Talk to the scarecrow. — Cost: 0 → Reward: 65% it stays turned to the field (+2 reputation Villages, draft), 35% it turns to face you instead (draft, shown first).
- **B.** Burn it and build a new one. — Cost: 1 torch (draft), 1 hour → Reward: 15 gold (draft), +1 reputation (Villages, draft).
- **C.** "Hire the exorcist." — Cost: 0 → Reward: none; the scarecrow watches you leave. Probably.

### 16. The River Dredger
A dredger hauls a chain from the river, hand over hand. Something heavy rises: an anchor, a strongbox, or a coffin — the mud keeps the secret. "Half of whatever it is, if you pull," she says.
- **A.** Pull the chain with her. — Cost: −15 stamina (draft) → Reward: half the find (draft: 15–40 gold or a trade item).
- **B.** Pay her to pull alone and watch. — Cost: 10 gold (draft) → Reward: see the find; first refusal to buy it (draft).
- **C.** "Rivers keep what they keep." — Cost: 0 → Reward: none; the chain creaks on without you.

### 17. The Chimney Sweep
A sweep sits on a cottage roof, legs dangling, soot to the elbows. "Chimney's blocked with a nest, a brick, and somebody's wedding ring," she calls down. "Hold my ladder and the ring's story is yours."
- **A.** Hold the ladder. — Cost: 30 minutes (draft) → Reward: +1 reputation (Villages, draft), a true story about the ring (draft lore).
- **B.** Climb up and clear it yourself. — Cost: −10 stamina (draft) → Reward: 12 gold (draft); 80% clean, 20% soot in the eyes, −5 HP (draft, shown first).
- **C.** Wave and walk on. — Cost: 0 → Reward: none; she whistles down the chimney, and something whistles back.

### 18. The Leech Collector
In the marsh, a leech collector wades barefoot, jars at her belt. "For the surgeons," she says. "They pay by the jar. Stand in the water a while — you are excellent bait, no offence."
- **A.** Stand as bait. — Cost: −5 HP (draft), 30 minutes → Reward: 18 gold (draft), +1 reputation (Travellers, draft).
- **B.** Buy a jar of leeches. — Cost: 9 gold (draft) → Reward: 1× leeches (draft, field medicine).
- **C.** Keep your boots dry. — Cost: 0 → Reward: none; she shrugs. "The leeches will miss you."

### 19. Fragile Cargo
A glassblower's cart creeps along, packed in straw, every bottle chiming. "One pothole and I am a sand merchant," he whispers. "Walk ahead and call the holes. Slowly. Please."
- **A.** Walk ahead calling potholes. — Cost: +1 hour travel (draft) → Reward: 1× fine glass bottle (draft), +1 reputation (Travellers, draft).
- **B.** Ride on the cart as ballast. — Cost: 0 → Reward: 70% the load survives (+15 gold, draft), 30% a bottle breaks and you pay 10 gold (draft, shown first).
- **C.** Pass wide and quietly. — Cost: 0 → Reward: none; the chiming fades behind you.

### 20. The Eclipse Seller
An astrologer has set up a stall of smoked-glass viewers. "Eclipse at noon," she announces. "Look through these, or look away like everyone else. Knowledge is five gold. Blindness is free."
- **A.** Buy a viewer and watch. — Cost: 5 gold (draft) → Reward: witness the eclipse (draft lore, morale); no harm.
- **B.** Ask what the eclipse means. — Cost: 10 gold (draft) → Reward: a rumour, honestly labelled as a rumour (draft).
- **C.** Keep your eyes on the road. — Cost: 0 → Reward: none; at noon the light goes strange, briefly, for everyone.

### 21. The Sour Vintage
A vintner sits beside barrels that smell of vinegar and regret. "One barrel turned," he says. "Or all of them. Taste, and tell me true. My own tongue has given up."
- **A.** Taste and judge honestly. — Cost: 0 → Reward: +1 reputation (Travellers, draft); 75% you name the bad barrel, 25% −5 HP and a free good bottle (draft, shown first).
- **B.** Buy the doubtful barrels cheap. — Cost: 20 gold (draft) → Reward: vinegar and wine in unknown proportion (draft trade goods).
- **C.** "I drink water on the road." — Cost: 0 → Reward: none; he tastes again himself, wincing.

### 22. The Mule Auction
At a crossroads, a mule is being auctioned by a man who clearly loves her. "She kicks strangers, carries anything, and knows the way home from anywhere," he says. "Bid, or just admire her. She prefers admiration."
- **A.** Bid for the mule. — Cost: 60 gold (draft) → Reward: a pack mule (draft, carries supplies); she kicks you once, for form.
- **B.** Admire her, loudly and well. — Cost: 0 → Reward: +1 reputation (Travellers, draft); the owner lowers the price for the next traveller.
- **C.** Walk on, muleless. — Cost: 0 → Reward: none; she watches you go, unimpressed.

### 23. An Ending, Wanted
A storyteller at a milestone is stuck. "The hero stands before the door," she says. "Behind it: treasure, a monster, or his mother. I have told it three ways. The road decides. You are the road."
- **A.** "Treasure. The road owes him." — Cost: 0 → Reward: +1 reputation (Travellers, draft); the tale spreads with a hopeful ending.
- **B.** "His mother. Obviously." — Cost: 0 → Reward: +2 reputation (Villages, draft); the tale spreads and villages feed you better (draft).
- **C.** "Tell it true: nobody knows." — Cost: 0 → Reward: a rumour with no ending (draft); she writes your answer down.

### 24. The Apprentice in the Hay
A hay cart passes, and the hay sneezes. A face appears. "I am running away to be a hero," the apprentice whispers. "Or a baker. Do not tell my master. He is driving."
- **A.** Hide the apprentice better. — Cost: 0 → Reward: +1 reputation (Villages, draft); 70% undiscovered, 30% the master stops and argues, and you may walk away (draft, shown first).
- **B.** Talk the apprentice into going home. — Cost: 15 minutes (draft) → Reward: +2 reputation (Villages, draft); the master pays 8 gold (draft).
- **C.** Pretend the hay did not sneeze. — Cost: 0 → Reward: none; the cart rolls on, sneezing occasionally.

### 25. The Gravedigger's Measure
A gravedigger leans on his spade and looks you up and down, professionally. "Six feet, generous shoulders," he says. "I dig ahead, for travellers. Reserve yours now and rest easy. Or don't, and rest anyway."
- **A.** Reserve a plot. — Cost: 25 gold (draft) → Reward: a morbid receipt (draft); +1 reputation (Villages, draft) for foresight.
- **B.** Ask who else has reserved. — Cost: 0 → Reward: local lore and one worrying name (draft rumour).
- **C.** "I plan to be buried by admirers." — Cost: 0 → Reward: none; he nods. "They all plan that."

### 26. The Inland Lighthouse
A lighthouse stands in a wheat field, lamp lit, keeper polishing the lens. "The sea moved," he says, "or the map lied. Either way, the light stays. Ships or no ships, someone might be lost."
- **A.** Climb and look from the lamp room. — Cost: 30 minutes (draft) → Reward: reveal nearby map points (draft); the view is honest and wide.
- **B.** Leave oil for the lamp. — Cost: 1× oil (draft) or 8 gold (draft) → Reward: +2 reputation (Travellers, draft); the light burns another season.
- **C.** "There is no sea here." — Cost: 0 → Reward: none; he smiles. "Not yet."

### 27. Fishing the Dry Lake
An old fisher sits in a boat on cracked mud, line cast into a dry lakebed. "The fish are patient," he says. "So am I. Sit. Something always bites eventually. Usually memory."
- **A.** Sit and fish the mud with him. — Cost: 1 hour (draft) → Reward: a true story of the lake (draft lore), +1 reputation (Villages, draft).
- **B.** Dig where his line lands. — Cost: −10 stamina (draft) → Reward: 60% a buried cache (draft, 15–35 gold), 40% only mud (draft, shown first).
- **C.** Wish him tight lines. — Cost: 0 → Reward: none; he reels in slowly, just in case.

### 28. The Silent Monk's Slate
A monk under a vow of silence holds up a slate: "ROAD CLOSED AHEAD. OR OPEN. I FORGET." He shrugs, apologetic, and offers the chalk. "YOUR TURN," he writes.
- **A.** Write a question on the slate. — Cost: 10 minutes (draft) → Reward: a written answer: which way is truly open (draft, honest).
- **B.** Write a joke on the slate. — Cost: 0 → Reward: +1 reputation (Travellers, draft); the monk laughs silently for a full minute.
- **C.** Nod and choose your own road. — Cost: 0 → Reward: none; he writes "GOOD LUCK" and holds it up until you are out of sight.

### 29. The Money-Changer's Scales
A money-changer weighs coins on brass scales at a folding table. "Gold is gold," she says, "but Fragments — Fragments have opinions. I change both ways. The rate is written here, before you ask. Always before."
- **A.** Exchange gold for Fragments. — Cost: {exchange_rate} gold per Fragment (draft placeholder, shown on the button) → Reward: 1 Fragment per full rate paid; remainder returned.
- **B.** Exchange Fragments for gold. — Cost: 1 Fragment → Reward: {exchange_rate} gold (draft placeholder, shown on the button).
- **C.** "My purse stays shut." — Cost: 0 → Reward: none; she nods. "The rate will still be written here tomorrow."

### 30. The Bitter Tea Ceremony
A tea merchant brews a pot beside the road and pours two cups, one for you. "It is bitter," she warns. "It is honest. Everything after it tastes sweeter, including bad news. Drink?"
- **A.** Drink the bitter tea. — Cost: 4 gold (draft) → Reward: clear-headed (draft buff), and one piece of road news, honestly sourced.
- **B.** Buy tea for the road instead. — Cost: 10 gold (draft) → Reward: 2× bitter tea (draft consumable).
- **C.** Decline politely. — Cost: 0 → Reward: none; she drinks both cups, unbothered.

### 31. The Mirror Seller
A cart of mirrors, each wrapped in cloth. The seller unwraps one: you, older, with a scar you do not have. "They show the road's opinion," she says. "Buy one, or ask it a question. Questions are cheaper."
- **A.** Ask the mirror a question. — Cost: 12 gold (draft) → Reward: an answer in image, not words (draft rumour, honestly vague).
- **B.** Buy a small mirror. — Cost: 30 gold (draft) → Reward: 1× road mirror (draft item, sellable).
- **C.** Cover the mirror and go. — Cost: 0 → Reward: none; your reflection is a moment slow to leave.

### 32. Choir Practice in the Ruin
Singing rises from a roofless ruin: a village choir rehearsing, conductor and all. "We need one more voice for the low part," the conductor calls. "You. Yes, you. The ruin has excellent acoustics and no judgement."
- **A.** Sing the low part. — Cost: 30 minutes (draft) → Reward: +2 reputation (Villages, draft), morale (draft); talent not required, shown honestly.
- **B.** Listen from the doorway. — Cost: 15 minutes (draft) → Reward: +1 reputation (Villages, draft); the song stays with you.
- **C.** Walk on, humming. — Cost: 0 → Reward: none; the choir sings you out of earshot.

### 33. The Locksmith Without Keys
A locksmith sits by the road with a ring of picks and no keys at all. "Keys are just locks that gave up," she says. "Bring me a story with a locked door in it, and I will open it. Or bring a real lock. Those cost."
- **A.** Tell her a story with a locked door. — Cost: 15 minutes (draft) → Reward: she tells you how the door opens (draft lore); +1 reputation (Travellers, draft).
- **B.** Have a real lock picked. — Cost: 18 gold (draft) → Reward: one carried lock opened (draft); contents unchanged, shown before she starts.
- **C.** "My doors stay shut." — Cost: 0 → Reward: none; she picks her own padlock for practice, sighing.

### 34. The Invisible Ink Seller
A child at a milestone sells blank paper. "Invisible ink," she says. "Write your secret, it vanishes. Read it later by moonlight. Or firelight. Or belief. Five gold. No refunds on belief."
- **A.** Buy a sheet and write a secret. — Cost: 5 gold (draft) → Reward: 1× secret sheet (draft); the writing truly vanishes.
- **B.** Ask her to demonstrate. — Cost: 0 → Reward: 50% the demonstration works and you learn a trick (draft), 50% she admits it is just paper and gives you a sheet free (draft, shown first).
- **C.** "My secrets travel light." — Cost: 0 → Reward: none; she nods like a professional.

### 35. The Old Soldier's Drill
An old soldier drills an imaginary squad in a field, shouting at nobody. He spots you. "You! Posture! The road is a parade and you are letting it down. Ten minutes of drill and you will march like a banner."
- **A.** Submit to drill. — Cost: −10 stamina (draft), 10 minutes → Reward: marching pace (draft buff), +1 reputation (Travellers, draft).
- **B.** Ask about his wars instead. — Cost: 20 minutes (draft) → Reward: true, unglamorous lore (draft); he stands straighter telling it.
- **C.** Salute and march on. — Cost: 0 → Reward: none; he salutes back, sharply, to nobody.

### 36. The Goat on the Ledge
A goat stands on a narrow ledge path, facing you, entirely unwilling to reverse. Its herder, far below, shouts: "She negotiates! Offer something! She respects salt and insults!"
- **A.** Offer salt. — Cost: 1× salt (draft) or 3 gold (draft) → Reward: the goat steps aside with dignity; pass at once.
- **B.** Insult the goat, formally. — Cost: 0 → Reward: 55% she respects it and moves, 45% she headbutts your pack, −5 HP (draft, shown first).
- **C.** Back up and take the lower path. — Cost: +1 hour travel (draft) → Reward: none; the goat keeps the ledge and the victory.

### 37. Snail Racing
A snail farmer has chalked a tiny track on a flat stone. "Champions," he says of two snails. "Bet a coin. It takes a while. That is the pleasure. Everything else on this road is in a hurry."
- **A.** Bet on the striped snail. — Cost: 5 gold (draft) → Reward: 50% win 10 gold, 50% lose the stake (draft, shown before the race); either way, 30 minutes pass.
- **B.** Watch without betting. — Cost: 30 minutes (draft) → Reward: restore stamina (draft); the farmer narrates like a herald.
- **C.** "I am the hurry on this road." — Cost: 0 → Reward: none; the snails race on, indifferent.

### 38. The Umbrella Mender in Drought
An umbrella mender works under a sky that has not rained in weeks, surrounded by broken umbrellas. "It will rain," she says. "It always rains. The question is whether you are ready, or merely wet."
- **A.** Have your cloak/umbrella mended. — Cost: 7 gold (draft) → Reward: rain-ready gear (draft); the next storm costs you less.
- **B.** Ask when the rain comes. — Cost: 0 → Reward: an honest forecast with its uncertainty stated (draft).
- **C.** Trust the drought. — Cost: 0 → Reward: none; she mends on. Somewhere, thunder clears its throat.

### 39. The Dowser
A dowser walks the roadside with a forked branch that dips and trembles. "Water under here," she says. "Or a grave. Or a cellar. The branch does not specify. Digging specifies. Care to?"
- **A.** Dig where the branch dips. — Cost: −15 stamina (draft), 1 hour → Reward: 45% water (refill, draft), 35% an old cache (draft, 10–30 gold), 20% only roots (draft, all shown first).
- **B.** Mark the spot and move on. — Cost: 0 → Reward: a map mark (draft) to return to, or avoid.
- **C.** "The branch is guessing." — Cost: 0 → Reward: none; she smiles. "So is everyone. Mine admits it."

### 40. The Lamp-Lighter at Dawn
At dawn a lamp-lighter walks the village edge, snuffing lamps one by one. One lamp will not go out. "It does this when someone is coming home," he says. "Or leaving forever. Help me decide which."
- **A.** Leave the lamp burning. — Cost: 0 → Reward: +2 reputation (Villages, draft); someone, eventually, comes home by it (draft).
- **B.** Snuff it together. — Cost: 0 → Reward: +1 reputation (Travellers, draft); the road takes the hint.
- **C.** Ask whose lamp it is. — Cost: 10 minutes (draft) → Reward: a true, small story (draft lore), and then the choice above, unchanged.

---

## Проверка на броя

- Срещи 01–40, всяка с диалог и 3 избора с видима цена преди клик.
- **Общо: 40 номерирани срещи.** Машинна проверка: `grep -c '^### [0-9]' paket9-060.md` трябва да даде 40.
