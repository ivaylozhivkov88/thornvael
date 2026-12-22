# Thornvael — NPC диалози Act 1 (задача 67, пакет 6)

- Дата: 2026-12-22
- HEAD: `9d1896a`
- Направено: 16 NPC, по 4 за Thornwick / Ravenwatch / Greywood / Ashbrook; за всеки 5 типа реплики — greeting (2 варианта), quest, shop, rumor, farewell — общо 96 реплики на английски. Роли: търговец, ковач, ханджия, стража, просяк, писар, билкар, свещеник, лихвар, пазач на портата, данъчна събирачка, касапин, врачка, конярче, информаторка, гробар.
- Липсва / неизвестно: кои NPC реално съществуват в данните с тези имена и роли, кой от тях е търговец с магазин в играта, и кой дава кой куест — в източниците това не е потвърдено. Затова имената и разпределението по градове са чернови (виж по-долу), quest репликите са насочващи фрази към съществуващи Act 1 теми, не нови куестове и без обещани награди, а shop репликите при нетърговци са коментар за търговията, не твърдение, че NPC-то продава.
- Чака решение: одобрение на имената и градовете; дали NPC от портретите и NPC от предишната чернова `ivan-npc-dialogues.md` (20 NPC, други имена) са едни и същи хора или два отделни списъка; дали репликите влизат в играта и в какъв формат (ротация, условие, брой варианти).
- Източници: `ivan-npc-dialogues.md` (20 NPC по 5 реплики, имената чернови), `ivan-npc-portraits.md` (имената-чернови от портретите, ползвани тук), `ivan-quest-texts.md` (Act 1 куестове m01–m11, sq50–sq65), `ivan-economy-audit.md` (цени и наемници), `ivan-codex.md` (местата). Нищо не е публикувано и нищо не е вкарано в играта; текстовете чакат одобрение.

## Правила, спазени в репликите

- Няма заплати и upkeep за наемници: наемът е еднократен, таванът е 1 наемник едновременно (`MERC_CAP = 1`, цени 60/60/80/140 gold според одита). Никоя реплика не обещава втори наемник или дневна заплата.
- Act 1 главната линия не плаща злато (m01–m11 дават само XP, стартова кесия 300). Никоя реплика не обещава злато от главна мисия.
- Gamble е отрицателен по дизайн (под 250 gold, EV около 218). Репликата за него предупреждава, не примамва.
- Продажната цена е половината от покупната; Healing Draught е 30 gold. Само тези две числа се споменават в реплики и са от одита на икономиката при HEAD `9d1896a`; ако цените се променят, репликите трябва да се поправят.
- Ledger стилът е пестелив: счетоводната метафора е само при търговеца, лихваря и данъчната. Останалите говорят просто, кратко или грубо, всеки със свой глас.

---

## Thornwick

### 1. Old Merrick — merchant, Thornwick *(draft name and placement)*
Voice: slow, precise, counts everything twice.

- **Greeting:** "Morning. Mind the scales, they bite liars." / "Back again? Good. Regulars get the honest shelf."
- **Quest:** "The tollhouse at the ford burned, and half the town lost something in it. Ask at the gate who still needs hands."
- **Shop:** "I buy at half what I sell for. Same rule for kings and beggars, that is why both keep coming."
- **Rumor:** "Fenwick's strongbox is worth more than the man guarding it. Nobody says that where Fenwick can hear."
- **Farewell:** "Count your change on the road, not at my stall. I already counted it twice."

### 2. Jovial Tam — innkeeper, Thornwick *(draft name and placement)*
Voice: loud, warm, laughs before the joke lands.

- **Greeting:** "Ha! A face that pays! Sit, sit, the bench missed you." / "You look half drowned. Stew first, story after."
- **Quest:** "Cellar work, road work, ford work — everyone is hiring and nobody is paying well. Check the board, then check your boots."
- **Shop:** "Beds, stew, ale. Potions I do not sell; the stall by the well does, thirty for the small red one."
- **Rumor:** "A hireling drank here last night and paid in advance. Advance! Either he is rich or he does not expect to come back."
- **Farewell:** "Off you go. Come back with all your fingers and I will pretend I never doubted."

### 3. Herbalist Lida — herbalist, Thornwick *(draft name and placement)*
Voice: quiet, exact about plants, vague about people.

- **Greeting:** "Hands out. Let me see if the briar got you." / "You smell of fen water. Sit down before it settles in your chest."
- **Quest:** "Mother Tilda needs seeing past the stakes to the weir. I cannot leave the stall. You look like you can walk and watch at once."
- **Shop:** "Poultices, teas, dried roots. For a draught that works in a fight, buy the bottled kind; mine work overnight."
- **Rumor:** "The hounds in the hedge are not hungry, they are taught. Somebody feeds them where the road bends."
- **Farewell:** "Boil your water past the ford. Whatever you think you saw in it, you saw."

### 4. Bowl-Beggar Ansel — beggar, Thornwick *(draft name and placement)*
Voice: cheerful on the surface, sharp underneath.

- **Greeting:** "A coin, a crust, a kind word — I take all three, in that order." / "Hero! The bowl remembers you. The bowl remembers everyone who pays."
- **Quest:** "Six hounds ran off with a strongbox's worth of coin, or so the bailiff cries. Dogs do not spend. Men who follow dogs might."
- **Shop:** "Me? Sell? Friend, I am the last stop of every shop in Thornwick. Everything ends in the bowl."
- **Rumor:** "The market watch looks at the stalls, never at the alleys. Remember that when your purse feels light."
- **Farewell:** "Go well. If you die rich, I will say a prayer. If you die poor, I will say two."

---

## Ravenwatch

### 5. Guardswoman Sefa — town guard, Ravenwatch *(draft name and placement)*
Voice: clipped orders, no small talk.

- **Greeting:** "Name. Business. Weapon stays sheathed." / "You again. Wall is still standing. So am I."
- **Quest:** "Hounds got into the cellar, eight by the count. Clear them and bring the scribe's ring to Garrick."
- **Shop:** "Garrison buys first, town second. If the provision stall looks bare, that is not theft, that is order."
- **Rumor:** "Ravens left the pines at noon and came back at dusk. Something walked under them both times."
- **Farewell:** "Gate shuts at dark. Be on the right side of it."

### 6. Branka the Smith — smith, Ravenwatch *(draft name and placement)*
Voice: blunt, judges people by their tools.

- **Greeting:** "Put it on the anvil. Whatever it is, it needs work." / "Cold hands, hot forge. Stand closer or speak faster."
- **Quest:** "The kilns past Greywood have shamans in them, three, cinder-touched. Their charm would pay for better iron than I have."
- **Shop:** "I mend, I sharpen, I shoe. New blades cost what new blades cost; scrap brings the price down, promises do not."
- **Rumor:** "Gate hinges came back bent from the inside. Think about that before you sleep soundly."
- **Farewell:** "Oil the edge. Rust is just a slow enemy that never misses."

### 7. Scribe Petyr — scribe, Ravenwatch *(draft name and placement)*
Voice: careful, writes while he talks, distrusts memory.

- **Greeting:** "Spell it slowly. If it is not written, it did not happen." / "Sit. Ink first, then whatever brought you."
- **Quest:** "Four muster-rolls are missing with that cellar ring. Paper matters. Dead men cannot correct a roll."
- **Shop:** "Letters, contracts, copies. A witnessed page costs more than a true one, and lasts longer."
- **Rumor:** "Orders arrive sealed and leave spoken. Somewhere between, they change. I file both versions."
- **Farewell:** "Take the copy. Originals burn, drown, and get eaten by history."

### 8. One-Eyed Radek — gate watchman, Ravenwatch *(draft name and placement)*
Voice: old soldier, dry humour, watches the tree line, not you.

- **Greeting:** "One eye on you, one on the pines. Guess which one worries me." / "Still alive? The wall approves."
- **Quest:** "Hold the wellhead if the night goes bad, that is the whole plan. Dawn does the rest, if we last to meet it."
- **Shop:** "Buy salt pork and lamp oil before snow argues with the road. After that, prices learn to shout."
- **Rumor:** "Wellhead sang last still night, low, like a throat clearing. I did not answer. Neither should you."
- **Farewell:** "Walk in the middle of the road. Edges are where things wait."

---

## Greywood

### 9. Blind Mother Vesa — seer, Greywood *(draft name and placement)*
Voice: slow, speaks of the wood as a neighbour, never explains.

- **Greeting:** "I heard your boots before the trees did. Sit." / "You carry iron and questions. Both are heavy here."
- **Quest:** "The mill ledger sits under cut timber, and boars guard the cut. Burn it or sell it — the wood does not care, men do."
- **Shop:** "I sell nothing. Leave bread if you want, take a warning if you need. Warnings are fresher."
- **Rumor:** "Paths moved after the rain. Anyone selling you a map of Greywood is selling you a story."
- **Farewell:** "Out before dark. If the trees use your name, do not answer with it."

### 10. Stable Boy Milo — stable boy, Greywood *(draft name and placement)*
Voice: young, fast, talks to horses better than to people.

- **Greeting:** "Mind the mule, she kicks strangers and apologises to nobody." / "You riding or walking? Walking is cheaper and the mule likes you already."
- **Quest:** "Pay-disks got scattered in the turnip ditch, rootbound and all. Crew wants them back. Hobb wants them counted. Pick who you disappoint."
- **Shop:** "Feed, shoeing, a dry corner for the night. For a hireling with a sword, the tavern boards decide, not me — and only one rides with you, that is the rule everywhere."
- **Rumor:** "Kiln row glows on nights nobody fires the kilns. Cinderlings, gran says. I stay by the horses."
- **Farewell:** "Brush her down if you borrow her. She tells me everything."

### 11. Wren the Informant — informant, Greywood *(draft name and placement)*
Voice: low, quick, prices every sentence before saying it.

- **Greeting:** "You are looking for someone, or hiding from someone. Both cost the same." / "Quiet feet. Good. Talk costs extra when the wood listens."
- **Quest:** "Tithe-vault seals, down the farm road. Break them and farms eat; leave them and the bailiff smiles. I know which road is watched."
- **Shop:** "News is my stock. Old news is cheap because it is usually wrong."
- **Rumor:** "Salt-Tithe pays for paper nobody should sell. That is all the rumor you get for free."
- **Farewell:** "Forget my face. I have already forgotten yours, for a price I will remember."

### 12. Gravedigger Casimir — gravedigger, Greywood *(draft name and placement)*
Voice: calm, unhurried, treats death as weather.

- **Greeting:** "Mind the fresh earth. It is not settled and neither is he." / "You are standing straight. Good start, around here."
- **Quest:** "Bone rings and a stone charm in the kiln row, if the cinderlings left them. Aldous asks. I only dig where I am told."
- **Shop:** "I sell plots, not goods. Yours would be cheap today and dearer after a battle, that is the whole market."
- **Rumor:** "Churchyard book has names nobody buried. Pell writes them anyway. Ask him why, he enjoys it."
- **Farewell:** "Walk soft. Some of them are only resting, and I do not wake customers."

---

## Ashbrook

### 13. Moneylender Silas Vane — moneylender, Ashbrook *(draft name and placement)*
Voice: soft, patient, every kindness has a date on it.

- **Greeting:** "Sit. Debts are easier sitting down." / "You have the look of a man whose purse argues with his plans."
- **Quest:** "Strapping for the muster, ninety gold, Hobb's price. Pay it, promise it, or take it — each road costs a different man."
- **Shop:** "I do not sell goods, I sell time. And do not gamble at the tables to pay me; the house keeps more than it returns, always, that is arithmetic, not luck."
- **Rumor:** "Wagons are being counted at the gate. When a town counts wagons, it is deciding what to abandon."
- **Farewell:** "Come back before the date we agreed. After it, we discuss different numbers."

### 14. Father Ondrej — priest, Ashbrook *(draft name and placement)*
Voice: tired, gentle, no sermons unless asked.

- **Greeting:** "Come in out of the wind. The roof holds, mostly." / "You are not here to pray. That is fine. Most are not."
- **Quest:** "Families need the north road clear more than they need blessings. Hold the gate, load the wagons, then we will talk of souls."
- **Shop:** "Candles and burial cloth, that is my whole shop. Healing in a fight comes in bottles, not prayers, whatever the desperate tell you."
- **Rumor:** "People confess what they plan to carry out of Ashbrook, and what they plan to leave. The second list is longer."
- **Farewell:** "Go with what light there is. Come back and I will light the rest."

### 15. Taxwoman Irina — tax collector, Ashbrook *(draft name and placement)*
Voice: exact, unsentimental, immune to pleading.

- **Greeting:** "Name, holding, arrears. In that order, and do not improvise." / "You are not on my list. Enjoy it while it lasts."
- **Quest:** "Tithe seals, farmsteads, a bailiff who wants them whole. Paper against hunger. I collect either way; you choose which."
- **Shop:** "I take coin, grain, and timber at the assessed rate. I do not haggle, and neither does the winter."
- **Rumor:** "Three farms paid twice this season and said nothing. Fear pays faster than I can write."
- **Farewell:** "Keep your receipt. Without it, you have paid a story, not a tax."

### 16. Butcher Goran — butcher, Ashbrook *(draft name and placement)*
Voice: big laugh, plain speech, judges character by appetite.

- **Greeting:** "Hungry? You look hungry. Everyone in Ashbrook looks hungry, it saves asking." / "Mind the block, it has seniority over both of us."
- **Quest:** "Boars in the Greywood cut, hounds in the peat, cinderlings in the kiln row — everything with teeth wants this town. Pick a direction and thin them."
- **Shop:** "Salt pork, smoked ribs, bones for broth. Fresh meat is a rumour until the road opens."
- **Rumor:** "A wagon merchant sold a man his own gate timber and got thanked. That is where we are, friend."
- **Farewell:** "Eat before the wall tonight. Hungry men make brave mistakes."

---

## Бележки за одобрение

- Брой: 16 NPC (Thornwick 4, Ravenwatch 4, Greywood 4, Ashbrook 4), 96 реплики: greeting 32 (по 2 варианта), quest 16, shop 16, rumor 16, farewell 16.
- Имената са взети от `ivan-npc-portraits.md` и са чернови; разпределението по градове е мое предложение, не данни от играта. Предишната чернова `ivan-npc-dialogues.md` има други имена за същите роли (Marta Bell, Odo Pell, Sella Hart и др.) — чака решение кой списък важи, или дали двата се сливат.
- Quest репликите сочат към съществуващи Act 1 теми от `ivan-quest-texts.md`: горящият tollhouse и strongbox (m01/sq59), осемте хрътки и пръстенът в мазето (sq51), тримата cinder-shamans в пещите (sq56), mill ledger под дървата (sq53), pay-disks в канавката (sq57), tithe-vault seals (sq65), strapping за 90 gold (sq60), Mother Tilda (sq61), kiln row (sq62), wellhead през нощта (m03), портата и вагоните (m11). Не са нови куестове и не обещават награди; кой NPC реално дава кой куест е неизвестно от източниците и не се твърди тук.
- Shop репликите при нетърговци (просяк, врачка, свещеник, гробар, информаторка, стража, пазач) са коментар, не магазин. Кои NPC имат реален магазин в играта е неизвестно от източниците.
- Механики, честно: няма заплати/upkeep, таван 1 наемник, Act 1 главна линия без злато, gamble с отрицателна очаквана стойност. Числата в реплики са само две: Healing Draught 30 gold и продажба на половин цена, плюс 90 gold за strapping от sq60 — всички от одитите при HEAD `9d1896a`.
- Липсва: варианти според напредъка (преди/след куест, Act 1 край), реплики при отказ и при провал, озвучаване. Не са писани, защото няма данни как диалоговата система ги избира.
- Чака решение: имена и градове, сливане с предишната чернова, брой варианти на тип, и дали числата да останат в репликите или да се махнат срещу риск от разминаване с цените.
