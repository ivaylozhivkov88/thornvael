# Thornvael пакет 7, задача 85 — NPC диалози Act 3

- Дата: 2026-12-22
- HEAD: 9d1896a
- **Честно проверено:** пакет 7 задача 8 (`paket7-008.md`, кое име е потвърдено и кое е чернова), пакет 6 `ivan-npc-dialogues-act2-4.md` (формат и статус на местата), `ivan-quest-texts-act3.md` (куест даващи, град на акта и имена от briefing-а на града според одита на данните). Act 1 контекст: 11 главни + 13 странични куеста; Act 3 според одита: 12 главни + 34 странични.
- **Честно НЕпроверено:** не е отваряно repo/код за тази задача, не е играно, не е сверено дали тези NPC съществуват в данните като стоящи NPC с магазин/диалог. Диалозите са предложения за NPC, които може да не съществуват в данните като такива. Ролите са чернови, освен където е отбелязано друго.
- Статус: чернови за одобрение. Нищо не е публикувано, нищо не е вкарано в играта, без GitHub/push, без линк към играта и без playable твърдения. Диалозите са на английски; бележките около тях са на български.

## Направено

10 NPC за Act 3, всеки с 5 типа реплики (поздрав / куест / магазин / слух / сбогом) по 2 реплики = 10 реплики на NPC, общо 100 реплики в 50 групи. Пълният текст е по-долу, без съкращения.

Имена: 7 имена от данните според `ivan-quest-texts-act3.md` — куест даващи Sera, Kors, Lyra, Pip и имената от briefing-а на града Bailiff Aldric, Ward-Scholar Elowen, Master-at-Arms Toren (Sera е и Chief Healer в същия briefing според одита). Името е от данните според одита, но ролята извън отбелязаното, мястото и гласът тук са чернова-предложение. 3 имена-чернови от пакет 6 (Maren Holt, Brother Anselm Quire, Petra the Diver) — изрично чернови и в `paket7-008.md`; внимавай: Maren се среща и в куест данните (Wellwright Maren / Pilot Maren според одита) и дали е същият човек не е потвърдено. Градът Oakhaven е потвърден според докладите; Harborwatch се среща в текстове, но отношението му към Oakhaven е неизвестно; селище при Sunken Citadel не е потвърдено. Магазинните реплики говорят само общо за купуване/продаване и не обещават конкретна услуга, асортимент или цена; няма числа за награди и няма измислени механики. Куест репликите са кукички около вече назовани в докладите теми (евакуация, кораби, лауданум/лен, орчард, пристанище, цитадела), не нови куестове с цели и награди.

## Липсва

- Corin, Venn, Tobb, Orin, Mara, Rolf, Odo и безименният harbor pilot (куест даващи според одита) нямат диалози тук; Captain Ysolde Renn (чернова от пакет 6) също е оставена за следваща партида.
- Потвърден списък кои от тези хора са търговци, кои куест даващи и кои само фонови гласове.
- Дали Harborwatch е отделно място от Oakhaven; дали при Sunken Citadel има селище с NPC.
- Фамилии за Sera, Kors, Lyra, Pip, Aldric, Elowen, Toren — в одита са с едно име/титла, тук не са измисляни фамилии. Baron Vane и Admiral Kael се споменават само като слух, защото одитът отбелязва, че текстовете не ги свързват ясно с главните мисии.

## Чака решение

- Одобрение на черновите имена/роли/места или замяна с реалните NPC от данните.
- Дали репликите за хората от данните се приписват на тях, или се прехвърлят на нови фонови NPC.
- Maren: един човек ли е (wellwright / pilot / shipwright's mate) или трима — без решение не се слива.
- Дали Pip говори като mudlark (находка от одита: в sq75 говори като загрижен дървар) — тук гласът му е умишлено уличният.

---

## Диалози — Act 3 (пълен текст)

### 1. Sera — Chief Healer *(име и титла от briefing-а на града според одита; куест даваща според одита; Oakhaven — градът е потвърден)*

Глас: уморена, директна, триаж и в разговора — първо най-тежкото.

**Greeting**
- "If you are bleeding, sit there. If you are not, you are queue-jumping the dying. State which."
- "Sera. Chief Healer, which mostly means I decide who waits. Do not make me decide about you."

**Quest**
- "The triage wagon never reached the orchard road. Laudanum, linen, and my best saw are in it, and the wounded do not care whose fault that is. Bring it back, or bring back what is in it."
- "Fumarole sulfur, yellow cakes, sealed tight. We fumigate the fever tents with it. Yes, it stinks. Fever stinks worse."

**Shop**
- "Bandages, splints, bitter tonics. I sell what keeps people alive until the ships come. Nothing fancy; fancy is for peacetime."
- "Bring me clean linen and I pay fair. Bring me looted linen and I will know. The dead fold theirs differently."

**Rumour**
- "They say the orchard trees fruit at night now and the fruit is warm. My orderlies will not pick there anymore, and I have stopped ordering them to."
- "Refugees whisper that the evacuation list has a second page nobody sees. I have seen the list. The whisper is kinder than the truth: there is no second page."

**Farewell**
- "Wash the wound, then wash your hands, then come back if it weeps. In that order, every time."
- "Stay alive out there. I have enough names for the evening bell."

### 2. Kors — convoy master *(име от куест данни според одита; ролята е чернова; Oakhaven)*

Глас: тежък, практичен, мери всичко в каруци и дни път.

**Greeting**
- "Mind the ropes, mind the crates, mind the mules. In Oakhaven everything is leaving and nothing leaves gently."
- "Kors. If it rolls, floats, or needs pitch, it is probably my problem. Speak."

**Quest**
- "Mountain convoy is two days late and the pass does not forgive late. Ride it, walk it, I do not care — find where my wagons stopped and why."
- "Pitch for the fire-ships, barrels sealed, no leaks. A leaking pitch barrel near a torch is a sermon nobody survives."

**Shop**
- "Oakum, tar, rope, axle grease. The unglamorous things that keep a town afloat — literally, in our case."
- "Salt-crab shell, if you have it, I buy. Pavises from brine-shell turn a blade better than oak and weigh half. Do not ask how I know."

**Rumour**
- "Baron's men were seen buying cellar keys that were never lost. A man buying keys to his own cellar is planning to be locked out of somewhere else."
- "They say Admiral Kael's semaphore towers answer each other at night with no crews. I say crews who desert still light lamps out of habit."

**Farewell**
- "Check your knots twice. The sea checks them a third time."
- "If the road forks, take the one with wheel ruts. Heroes take the other one and become landmarks."

### 3. Lyra — semaphore keeper *(име от куест данни според одита; ролята е чернова; Oakhaven / Harborwatch — отношението на местата е неизвестно)*

Глас: бърза, иронична, мисли в сигнали и кодове.

**Greeting**
- "You are standing in my sight-line. Move two steps left and become a person instead of an obstruction."
- "Lyra. I read flags, bells, and faces. Yours says you want something. Everyone's does."

**Quest**
- "The bell-tower picket went silent mid-signal, which is either treachery or frost bells. Climb up and tell me which. Ring nothing while you are there."
- "Codebooks, the semaphore set, are in hands they should not be in. Recover them unopened if you can. Opened, they are still worth recovering — and worth questions."

**Shop**
- "Signal mirrors, shutters, spare cord, lamp glass. I sell the means to be understood at a distance. Misunderstanding is free and everywhere."
- "Split-tooth cage chain, if the gaolers sent you. I keep a length. Do not ask what the split tooth was."

**Rumour**
- "Frost bells toll under the harbour ice on still nights, one note, always the same. The pickets count them. The count is never the same twice."
- "The Baron's ledgers move by boat now, in strongboxes with granary seals. Grain does not need that much secrecy. Debt does."

**Farewell**
- "If you signal, signal twice. Once is an accident; twice is a message."
- "Watch the towers on your road back. If one is dark that should be lit, walk faster."

### 4. Pip — mudlark and runner *(име от куест данни според одита; ролята е чернова; Oakhaven)*

Глас: уличен, бърз, продава всичко — включително информацията, че няма информация.

**Greeting**
- "Pip. I find things the tide gives up and sell them before it changes its mind. You look like a buyer."
- "Mind the mud, it keeps shoes. Lost three this month. Sold two of them back to their owners."

**Quest**
- "Low tide left a pay-chest in the shingle, Baron's seal and all. I cannot lift it, you cannot open it — together we are almost respectable. Almost."
- "Mill-wheel wants tallow and the miller wants it yesterday. Carry a bucket, dodge the orchard road, and do not ask why the wheel turns at night."

**Shop**
- "Rope ends, fish hooks, a key that opens something, probably. Everything priced to move before the tide does."
- "I buy salvage, no questions. I sell it back, also no questions. Questions are the only thing I am short of."

**Rumour**
- "Undertow chains on the harbour mouth rattle when nothing passes. Old pilot says the drowned choir is tuning up. I say chains rust loud. We are both scared, so."
- "They are felling the night orchard tree by tree and the axes come back notched like they hit bone. Orchard wood is not bone. Probably."

**Farewell**
- "Tide waits for nobody, but it does wait for Pip. Be more like Pip."
- "If you find a left shoe in the mud, it is mine. If you find a right one, also mine. Everything is mine eventually."

### 5. Bailiff Aldric — town bailiff *(име и титла от briefing-а на града според одита; Oakhaven)*

Глас: официален, изтощен, държи реда с хартия и глас.

**Greeting**
- "State your name for the roll. Everyone in Oakhaven is on a roll now — evacuee, crew, or problem."
- "Aldric, bailiff. If it is about berths, stores, or the list, join the queue. If it is about the enemy, skip it."

**Quest**
- "The pledge must hold: caravels armed, refugees embarked, banners seen to agree. Ride the muster points and tell me which captain is lying about his numbers."
- "Debt writs with the Baron's seal are being waved at families on the quay. Paper should not be able to drown people. Find who is handing them out."

**Shop**
- "I do not trade. The town stores do, under seal, at fair weight. Anyone selling town grain privately is selling you a hanging offence with your bread."
- "Permits, passes, and berth chits are issued at my table. They are not for sale. The man by the fish market selling them is not me, whatever he claims."

**Rumour**
- "They say the harbour will burn before it empties. I say we will empty it first and let the enemy burn an empty bowl."
- "Starved bastion, sunken citadel, burning harbour — the scouts name places like gravestones. I would settle for one report with a road and a distance."

**Farewell**
- "Keep your papers dry and your temper drier. The quay is a tinderbox of both."
- "When the bell rings for embarkation, be findable. I will not send men looking for heroes."

### 6. Ward-Scholar Elowen — ward scholar *(име и титла от briefing-а на града според одита; Oakhaven)*

Глас: прецизна, студена любопитност, поправя термините на всички.

**Greeting**
- "You are tracking mud across a ward diagram. It took three days to chalk. Step around, then speak."
- "Elowen. I keep the cinder wards lit and the scholars honest. One of those is going well."

**Quest**
- "Cinder wards need their three circles walked and re-anchored before the next assault. Walk them with me in spirit — which is to say, you walk, I correct."
- "Anchor pylons on the split-tooth shore are resonating wrong. Shatter the false ones before they teach the true ones their note."

**Shop**
- "Chalk, ash-salt, ward wire, and lenses ground true. I do not sell charms. Charms are what people buy instead of understanding."
- "Bring me fumarole glass, unclouded, and I pay in coin or in answers. Answers are worth more; spend wisely."

**Rumour**
- "The hollow king is a title, not a person, whatever the songs say. Titles can be inherited. That should worry you more."
- "Brinebound acolytes were seen at the low-tide shrines again. If the drowned have clergy now, the evacuation is later than I calculated."

**Farewell**
- "Do not touch a ward line to test it. It will pass the test. You will not."
- "Read the diagram before you cross it. The ground here has footnotes."

### 7. Master-at-Arms Toren — master-at-arms *(име и титла от briefing-а на града според одита; Oakhaven)*

Глас: строеви, кратък, оценява стойката на всеки, когото види.

**Greeting**
- "Feet apart, chin down. There. Now you look like someone who might survive the week. Toren."
- "If you are here to enlist, the roll is there. If you are here to watch, the wall is there. Choose quickly."

**Quest**
- "Sundered ranks on the north field — two companies, one banner, no trust. Ride between them before the enemy does it for us."
- "Culverin wall needs sponge rods, ramrods, and crews who have slept. I can forge the first two. The third is your errand."

**Shop**
- "Blades oiled, straps mended, shields re-rimmed. The armoury sells to the muster roll only. Get on the roll or get friendly with Kors."
- "Sell me sound iron and I pay muster price. Sell me looted iron with a town mark and we have a different conversation."

**Rumour**
- "Elder juggernaut on the coast road, they say, walking slow as a siege. Slow is fine. Slow we can plan for. It is the fast ones in the songs that lie."
- "Clashing banners at the riverlock — ours and theirs and a third nobody claims. Third banners are how ambushes introduce themselves."

**Farewell**
- "Drill when you are tired. Battles do not wait for rested men."
- "Come back with your shield or on the list of the missing. There is no third column."

### 8. Maren Holt — shipwright's mate *(име-чернова от пакет 6; Oakhaven — градът е потвърден; Maren в куест данните може да е друг човек — непотвърдено)*

Глас: солена, практична, говори на корабите като на коне. (Нови реплики.)

**Greeting**
- "Mind the pitch pots and the tarred rope. Maren. I keep hulls honest in a town that is leaving by sea."
- "You have the look of a land battle about you. The harbour will fix that, one way or another."

**Quest**
- "The unfinished brig needs winches before the tide window closes, and someone has been stealing cannon-parts off her manifest. Help me launch a ship or catch a thief; I am not proud which."
- "Caulking oakum, bales of it, dry. A caravel that leaks refugees is just a slow drowning with paperwork."

**Shop**
- "Tar, oakum, sailcloth, copper nails. Everything a hull needs and nothing a hero wants, which is why heroes sink."
- "I buy good timber and bad news. Timber I pay for. Bad news arrives free and daily."

**Rumour**
- "Harborwatch and Oakhaven on the same chart, two names, one harbour — the pilots argue it like theology. Sailors just point and say 'there'."
- "They say the sunken citadel bells ring when a ship is owed to the sea. We owe plenty. I caulk faster."

**Farewell**
- "Check the bilge before you check the horizon. Sinking starts low."
- "Fair wind is a rumour. Row anyway."

### 9. Brother Anselm Quire — scribe and refugee registrar *(име-чернова от пакет 6; Oakhaven — градът е потвърден)*

Глас: тих, точен, вярва, че списъкът е форма на милост. (Нови реплики.)

**Greeting**
- "Name, home village, and who will ask after you. Forgive the questions; the list is how we keep the lost findable."
- "Brother Anselm. I register the evacuated and, when needed, the other list. Tea? It is mostly water, like our hopes."

**Quest**
- "Chapel linen for the nave — boiled, baled, blessed if you can manage it. The wounded lie on it either way; clean is a kind of prayer."
- "A family's names were entered twice and another family's not at all. Walk the quay with my copy and find me the missing before the ships do."

**Shop**
- "I sell nothing. I write letters for those who cannot, and read them for those who dare not. A coin for ink is welcome, never required."
- "Parchment, wax, and a steady hand — the registrar's table provides. Forged berth chits it does not, whatever the fish market says."

**Rumour**
- "They say the drowned choir sings the names of the unregistered. I register faster since hearing it. Superstition is just diligence with better stories."
- "The Baron's cellar keys turn up in refugee bundles, one here, one there. Someone is planting exits. Or entrances."

**Farewell**
- "May your name be spelled right on every list that matters."
- "Go with God, and with your papers in oilcloth. Both help in rain."

### 10. Petra the Diver — salvage diver *(име-чернова от пакет 6; подстъпи на Sunken Citadel — селище не е потвърдено в данните)*

Глас: спокойна, диша бавно, говори за дълбокото като за съсед. (Нови реплики.)

**Greeting**
- "You are dry. That makes you either lucky or new. Petra. I dive the citadel approaches and come back, mostly."
- "Mind the chains on the rocks. The undertow collects ankles here."

**Quest**
- "Chart-room of the drowned citadel still holds harbour charts in a sealed case. Bring me the case unopened and I will tell you which channels the wrecks have moved to."
- "A drowned prism from the lighthouse lens lies in the shallows, heavy as a millstone and twice as unlucky. Raise it and the harbour gets its eye back."

**Shop**
- "Salvage: rope, brass, glass, and things with seals I do not break. Prices depend on how deep it slept."
- "I buy air bladders, good cord, and lamp oil that burns in damp. Diving is just shopping, inverted."

**Rumour**
- "Lantern eels nest in the citadel stairwell now, bright as a procession. Pretty. Do not follow a procession downward."
- "They say a hollow king keeps court under the tide and counts ships like coins. I count ships too. Mine come back fewer."

**Farewell**
- "Breathe out slow on the way up. The deep lets go of the patient."
- "If the water goes quiet around you, leave. Quiet is the undertow clearing its throat."

---

Край на задача 85. 10 NPC, 100 реплики, всички чернови за одобрение.
