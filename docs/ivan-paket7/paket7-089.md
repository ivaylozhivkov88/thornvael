# Thornvael пакет 7, задача 89 — Куест текстове: странични нови Act 1 (предложения)

- Дата: 2026-12-22
- HEAD: 9d1896a
- **Честно проверено:** `Thornvael-Act1-quest-texts.md` (одит на реалните Act 1 куестове на HEAD 9d1896a), `paket7-008.md` (NPC имена — кои имена се срещат в куест текстове и кои са чернови), правилата на пакет 7 (задачи 89–91 и твърдите правила).
- **Честно НЕпроверено:** repo/код не е отварян за тази задача; нищо не е играно; не е сверено дали предложените механики (ескорт с условие, избор с клонове в steps/reward, флагове) се поддържат от текущия engine. P0 невидимата стена при Thornmaw (315m) не е потвърдена оправена; Act 2 playtest е заключен и не е правен.
- Статус: чернови за одобрение. Нищо не е публикувано, нищо не е вкарано в играта, без GitHub/push. Числата и текстовете се вкарват само от екипа след одобрение.

## КРИТИЧНО — какво е това и какво не е

Act 1 има **точно 11 главни + 13 странични куеста** (sq50, sq51, sq53, sq54, sq56, sq57, sq59–sq65). Десетте куеста по-долу **не съществуват в играта**. Те са предложения за бъдещо съдържание или за замяна на съществуващи странични куестове, ако екипът реши. Нито един от тях не бива да се брои към Act 1, докато екипът не го одобри и вкара.

Имената на NPC, които се срещат в съществуващите куест текстове според одита (Garrick, Fenwick, Hobb, Marta, Talia, Aldous, Mara, Mother Tilda, Bren, Vaelen, Marlow, Dunstan, Edda, Sawyer Dobb, Hal, Corporal Vane), се ползват като даващи/участници, но ролята и градът им остават чернови там, където одитът не ги потвърждава. Всички нови имена, места и предмети по-долу са чернови за одобрение. Всички награди (gold/xp/предмет) и бройки са **mockup предложения**, не данни от играта.

Текстовете на куестовете са на английски, както съществуващите. Приложени са уроците от одита на Act 1: бройката и наградата са в текста, не само в steps; изборът казва цената си преди да бъде направен; complete репликата е отделна за всеки клон; не всеки NPC говори с ledger метафора — няколко говорят кратко и грубо, един не знае нещо, един се колебае.

## Направено

10 предложения за нови странични куестове Act 1, всяко с: даващ, предложение за отключване, briefing, accept реплика, objectives с бройка, избор (където има) с цени в текста, complete реплика за всеки клон, mockup награда и бележка какво запълва/заменя. Три от тях (N1, N2, N3) дават истинска задача на Marlow, Dunstan и Vaelen, които според одита имат quest диалози без куест запис; N4 използва трите crosscut blades на Sawyer Dobb от диалога на Edda, които в данните не водят до куест. Останалите шест са нови теми, които не дублират съществуващите 13.

## Липсва

- Не е проверено дали engine поддържа: избор с различни награди по клонове в steps/reward, ескорт с условие за провал, флаг, който променя по-късен диалог, куест без kill стъпка. Всяко предложение, което разчита на такова нещо, е отбелязано.
- Не е сверено кои карти/локации от предложенията съществуват като играеми зони; местата са текстови чернови.
- Балансът на mockup наградите не е смятан срещу икономиката; числата са в диапазона на съществуващите странични награди според одита (5–140 gold), но това е ориентация, не баланс.
- Няма превод на български на куест текстовете — както съществуващите, те са само на английски.

## Чака решение

1. Дали екипът изобщо иска нови странични куестове за Act 1, или предложенията да се ползват само като замяна на най-слабите от съществуващите 13.
2. Кои от десетте се одобряват и с какви id-та (предложените работни кодове N1–N10 не са id-та от данни; свободните числови префикси sq52, sq55, sq58 са отбелязани в одита като липсващи, но дали се ползват е решение на екипа).
3. Дали изборът с различна награда по клон влиза в данните като структурирани клонове, или остава текст.
4. Одобрение на новите имена/места/предмети, отбелязани като чернови.
5. Дали наградата се показва в UI панел — ако да, сумите в репликите могат да се съкратят; ако не, трябва да останат в текста.

---

## Предложенията (10)

### N1. News for Marlow — предложение, не съществуващ куест

- **Даващ:** Marlow (име от quest диалог според одита; роля/град — чернова). Одитът отбелязва, че Marlow има generic „bring me news“ диалог без цел, брой и награда; това предложение му дава конкретна задача.
- **Отключване (предложение):** след m01 Blood at the Ford.
- **Briefing:** "Marlow pays for road news and pays badly, but he pays. Three toll-posts on the ford road have gone quiet. Visit each one, read the post-board, and bring him what is nailed there. If the post is burned, bring the nails."
- **Accept (Marlow):** "Three posts. Boards, not gossip. Sixty gold when I can read all three. If a board is ash, say so — don't invent one."
- **Objectives:** 1. Read the post-board at the first toll-post. 2. Read the post-board at the second toll-post. 3. Read the post-board at the third toll-post. 4. Report to Marlow.
- **Избор:** на третия пост дъската е подменена — прясно дърво, чужд почерк (чернова на детайл). Играчът избира: report the forgery (Marlow плаща 60 и дава флаг-предложение „marlow-warned“), или sell the board to Fenwick (Fenwick плаща 95, Marlow плаща 0 и диалогът му се променя). Цените са казани в prompt-а на избора, не след него.
- **Complete, report:** Marlow: "Forged. Hm. Then somebody wants me reading the wrong road. Sixty, as agreed. And thank you — I don't say that often."
- **Complete, sell:** Fenwick: "Fresh pine and a careful hand. Ninety-five. Marlow will hear of it eventually; see that he hears it from someone else."
- **Mockup награда:** report: 60 gold / 90 xp; sell: 95 gold / 60 xp. Предложение, не данни.
- **Бележка:** няма kill стъпка — ако engine изисква kill във всеки страничен куест, това трябва да се реши преди одобрение. Флагът за по-късен диалог е предложение.

### N2. Dunstan's Road — предложение, не съществуващ куест

- **Даващ:** Dunstan (име от quest диалог според одита; роля/град — чернова). Одитът отбелязва generic „keep roads clear“ диалог без задача; това предложение го конкретизира.
- **Отключване (предложение):** след m02 Whispers in the Fen.
- **Briefing:** "Dunstan walks the fen road with a lantern and a list of names. The willow nests have crept back to the plank-walks. Burn four nests before the fog comes down, and he can walk his round tonight."
- **Accept (Dunstan):** "Four nests. Not five, not 'some'. Four, and seventy gold. The fog does the rest, one way or the other."
- **Objectives:** 1. Burn 4 willow nests on the plank-walks (0/4). 2. Report to Dunstan.
- **Избор:** няма. Не всеки куест трябва да има избор; този е честен kill/работен куест с ясна бройка.
- **Complete:** Dunstan: "Four. Good. I walk tonight, then. Names on my list get their lantern, same as always."
- **Mockup награда:** 70 gold / 95 xp. Предложение, не данни.
- **Бележка:** дублира темата на sq63 (hounds in the peat-cuts) само по локация; врагът и действието са други. Ако екипът смята темата за изчерпана, N2 е първият кандидат за отпадане.

### N3. What Vaelen Saw — предложение, не съществуващ куест

- **Даващ:** Vaelen (име от диалог според одита). Одитът отбелязва, че Vaelen дублира Marta за ember charm-а от sq56. Това предложение му дава собствена задача и маха дублирането, ако екипът го одобри.
- **Отключване (предложение):** след sq56 The Kiln Ember (ако sq56 остане) или след m04 The Sunken Sanctum.
- **Briefing:** "Vaelen does not want the ember charm. He wants to know what the cinder-shamans were feeding. Search the vitrified kilns for three offering bowls and bring them unwashed. What is in them matters more than what they are worth."
- **Accept (Vaelen):** "Three bowls. Don't rinse them, don't sell them, don't pray over them. Eighty gold, and I will tell you one true thing in return."
- **Objectives:** 1. Recover 3 offering bowls from the kilns (0/3). 2. Bring the bowls to Vaelen.
- **Избор:** при връщането Vaelen предлага „one true thing“: играчът избира тема — the traitor, the patron, or the ford (чернови на теми, свързани с m01/m04 според одита). Отговорът е една реплика, не обещание за механика; текстовете на отговорите чакат одобрение на лора и не са написани тук, за да не се измислят факти за историята.
- **Complete:** Vaelen: "Ash, salt, and— ah. So that is what they fed it. Eighty gold. Now ask, and I will not lie. Once."
- **Mockup награда:** 80 gold / 110 xp + една лор реплика по избор. Предложение, не данни.
- **Бележка:** лор отговорите са съзнателно оставени празни — те зависят от решения на екипа за историята, които не са в източниците ми.

### N4. Edda's Three Blades — предложение, не съществуващ куест

- **Даващ:** Edda (име от npc-dialogues според одита). Одитът отбелязва: Edda говори за три crosscut blades на Sawyer Dobb, а куестът sq53 е за ledger — две задачи, един NPC. Това предложение прави blades отделна задача, вместо да виси в диалога.
- **Отключване (предложение):** заедно със sq53 The Greywood Mill Ledger или вместо него — решение на екипа.
- **Briefing:** "Sawyer Dobb owes Edda three crosscut blades and has owed them since spring. The blades are in his saw-pit shed, under the cut timber. Edda wants them back, or she wants to hear him say why not, to her face."
- **Accept (Edda):** "Three blades. Bring them, or bring him. I pay fifty for the blades. If he comes himself and apologises, I pay fifty and he keeps one. Don't tell him that part."
- **Objectives:** 1. Recover 3 crosscut blades from the saw-pit shed (0/3), or speak to Sawyer Dobb. 2. Return to Edda.
- **Избор:** blades (50 gold) или escort Dobb to Edda (50 gold + Dobb запазва една blade; флаг-предложение за по-късен диалог на Edda). Цената е еднаква, разликата е в отношението — казано е в accept репликата, че има втори път, но не и бонусът, защото Edda изрично го крие; това е съзнателен изключение от правилото „цената в текста“ и е отбелязано за одобрение.
- **Complete, blades:** Edda: "Three. Counted twice, they're three. Fifty. He can saw with his teeth now, for all I care."
- **Complete, escort:** Edda: "You brought him. Hm. Say it, Dobb." / Dobb: "…Sorry, Edda." / Edda: "Fifty for you. And he keeps one blade. Don't look so surprised, either of you."
- **Mockup награда:** 50 gold / 80 xp и в двата клона. Предложение, не данни.
- **Бележка:** ескорт клонът разчита на escort механика; ако няма такава, куестът остава само fetch.

### N5. The Bell at Ravenwatch — предложение, не съществуващ куест

- **Даващ:** нов NPC-чернова: „Old Sella, bell-keeper“ (име и роля — чернови за одобрение). Ravenwatch е място от m03 според одита.
- **Отключване (предложение):** след m03 Nightfall at Ravenwatch.
- **Briefing:** "The Ravenwatch bell cracked the night of the totems, or the night before — Sella argues both. A smith can mend it, but the clapper is lost in the pines where the bone totems stood. Find the clapper. The ravens have probably found it first."
- **Accept (Sella):** "One clapper, iron, heavy as a sin. Ravens steal bright things, so look up, not down. Sixty-five gold when the bell speaks again."
- **Objectives:** 1. Search the pine clearing for the bell clapper. 2. Drive off the ravens guarding the nest (kill 5 — бройката е в objective). 3. Bring the clapper to Sella.
- **Избор:** няма морален избор; има ред на стъпките — ако играчът убие гарваните преди да търси, текстът на търсенето се променя с една реплика (предложение, не механика).
- **Complete:** Sella: "There. Hear that? No — wait for it." (bell) "Sixty-five. The watch can sleep in shifts again, like civilised folk."
- **Mockup награда:** 65 gold / 100 xp. Предложение, не данни.
- **Бележка:** враг „ravens“ е чернова; ако няма такъв враг в данните, се заменя със съществуващ вид по решение на екипа — не твърдя, че съществува.

### N6. Waders for the Drowned Months — предложение, не съществуващ куест

- **Даващ:** Aldous (giver в sq62, escort target в sq64 според одита). Одитът отбелязва разминаване waders/greaves и липсващ item в наградата на sq64; това предложение е отделна задача, която честно обещава предмет — ако екипът иска предметна награда в Act 1.
- **Отключване (предложение):** след sq64 Past the Ford Stakes.
- **Briefing:** "Aldous keeps his word the way he keeps his boots: greased and ready. The triple-greased greaves he promised are real, but the straps were cut for a thinner man. Bring him two lengths of harness leather from the ford stakes camp and he will fit them to you himself."
- **Accept (Aldous):** "Two straps, good leather, not the rotten kind. Then the greaves are yours, fitted, and forty gold for your trouble. I don't promise what I don't hand over."
- **Objectives:** 1. Recover 2 harness straps from the ford stakes camp (0/2). 2. Bring the straps to Aldous.
- **Избор:** няма.
- **Complete:** Aldous: "Stand still. There. Triple-greased, as promised — waders in my mouth, greaves on your legs, and now both true. Forty gold. Walk dry."
- **Mockup награда:** предмет-чернова „triple-greased greaves“ + 40 gold / 85 xp. Предложение, не данни; предметът не съществува в данните според одита и трябва да се създаде от екипа, ако се одобри.
- **Бележка:** ако екипът предпочита да оправи sq64 директно (item в наградата), N6 отпада като ненужен.

### N7. The Deserter's Boots — предложение, не съществуващ куест

- **Даващ:** нов NPC-чернова: „Pell, deserter“ (име и роля — чернови за одобрение), срещан извън Thornwick (град от town-thornwick според одита).
- **Отключване (предложение):** след m06 Greywood Supply.
- **Briefing:** "A deserter from Tarn's column is hiding in the Greywood with a pair of boots worth more than he is. He will trade the boots for food and a head start. Garrick will pay better for the man. Both offers are on the table; Pell knows it, and waits to see which one you are."
- **Accept (Pell):** "Boots are yours for two ration packs and one hour's head start. Or drag me to Garrick — he'll pay a hundred, I hear. I'd rather you didn't. That's all I've got."
- **Objectives:** 1. Speak to Pell in the Greywood. 2. Choose: bring Pell 2 ration packs, or escort Pell to Garrick.
- **Избор:** help (предмет-чернова „Tarn's marching boots“ + 0 gold) срещу betray (100 gold, без предмет). Цените са в accept репликата и в prompt-а на избора. Ration packs като предмет са чернова — ако няма такъв предмет, се заменя с плащане от 30 gold, казано в текста.
- **Complete, help:** Pell: "Boots, then. They've marched further than I ever will again. One hour. Don't watch which way I go."
- **Complete, betray:** Garrick: "Pell. The column thought you dead, which was kinder. A hundred gold, as posted. What happens to him is muster business now."
- **Mockup награда:** help: предмет-чернова / 120 xp; betray: 100 gold / 70 xp. Предложение, не данни.
- **Бележка:** ескортът при betray и флагът за по-късна среща с Pell са предложения за механика, не потвърдени възможности.

### N8. Salt for the Refugees — предложение, не съществуващ куест

- **Даващ:** Mother Tilda (escort target в sq61 според одита; ролята билкарка е по escort target име, не потвърдена в данни).
- **Отключване (предложение):** след sq61 See Them Past the Stakes.
- **Briefing:** "The families past the stakes have water, grain, and no salt, and unsalted grain is a slow way to starve. The Salt-Tithe storehouse by the mill holds sacks enough. Tilda is not asking you to steal. She is asking, very carefully, whether the storehouse guard can be persuaded, paid, or avoided."
- **Accept (Tilda):** "Two sacks of salt. Pay the guard his price, talk him round, or go over the back fence — I won't ask which. The families pay what they can: thirty gold and my thanks, which spends better than it sounds."
- **Objectives:** 1. Get 2 sacks of salt from the Salt-Tithe storehouse (0/2). 2. Bring the salt to Mother Tilda.
- **Избор:** pay (guard иска 45 gold — казано от guard-а преди плащането), talk (проверка/диалог — механика-чернова), sneak (без плащане, но ако играчът бъде видян, guard-ът става враг — механика-чернова). Наградата е еднаква; разликата е цената и рискът, и двете са казани предварително.
- **Complete:** Tilda: "Two sacks. Grain will taste like food again. Thirty gold, every coin they had, and don't you dare refuse it — pride is also a kind of salt."
- **Mockup награда:** 30 gold / 130 xp. Предложение, не данни. Ниското злато и високото xp са съзнателни: куестът плаща в репутация, не в монети — ако екипът не иска такава икономика, числата се сменят при одобрение.
- **Бележка:** Salt-Tithe е име от sq53 според одита (купувач на ledger-а); storehouse-ът и guard-ът са чернови.

### N9. The Ferryman's Daughter — предложение, не съществуващ куест

- **Даващ:** Fenwick (strongbox и punt в куест текстовете според одита; ролята фериботчик е по тези детайли, не потвърдена в данни).
- **Отключване (предложение):** след m08 Alder Bridge.
- **Briefing:** "Fenwick's daughter rows the night punt and has not come back from the far bank. He will not say he is worried. He says the punt is overdue, the toll is uncollected, and the river is 'in a mood'. Cross at the stakes, find the punt, and bring back whoever is with it."
- **Accept (Fenwick):** "Far bank, past the stakes. Punt's painted white, can't miss it, unless the river took it. Ninety gold when she— when the punt is back. Ninety."
- **Objectives:** 1. Cross to the far bank and find the white punt. 2. Escort the ferryman's daughter back across the ford (име-чернова: „Wren“). 3. Report to Fenwick.
- **Избор:** на далечния бряг Wren е останала нарочно — събира toll от бежанци, които Fenwick би върнал (чернова на ситуация). Играчът избира: bring her back (90 gold), или leave her and report the punt lost (Wren плаща 50 gold и дава флаг-предложение; Fenwick плаща 0 и вярва, че дъщеря му е мъртва — последица, казана в prompt-а, не скрита).
- **Complete, bring back:** Fenwick: "Wren." / Wren: "Father." / Fenwick: "Ninety gold. The punt. The toll. …Sit down, girl, you're wet through."
- **Complete, leave her:** Fenwick: "Lost, then. Both of them. …The toll book will say what it says. Go on. There's nothing to pay you with."
- **Mockup награда:** bring back: 90 gold / 115 xp; leave her: 50 gold / 115 xp + флаг-предложение. Предложение, не данни.
- **Бележка:** най-тежкият избор от десетте; ако екипът не иска избор с трайна лъжа към NPC, N9 се реже до обикновен ескорт.

### N10. What the River Keeps — предложение, не съществуващ куест

- **Даващ:** Mara (докладване в sq63 според одита; роля/град — чернова).
- **Отключване (предложение):** след m11 Ashbrook Retreat — епилог куест за Act 1, ако екипът иска такъв; иначе след m09 Ironhide Hunt.
- **Briefing:** "After the retreat, the ford gives things back: a helm here, a pay-disk there, a name-board from a wagon. Mara walks the bank at dawn collecting what the river kept. She wants three name-boards, so the families at Ashbrook hear it from a person and not from a list."
- **Accept (Mara):** "Three boards. Read the names before you lift them — that's the whole job, the reading. Seventy-five gold. The river charges more, but it doesn't pay out."
- **Objectives:** 1. Recover 3 wagon name-boards from the ford bank (0/3). 2. Bring the boards to Mara.
- **Избор:** едната дъска е на жив човек — каруцар, който е избягал и се крие при ford-а (чернова). Играчът избира: report him dead (семейството получава дъската, той остава свободен; 75 gold), или bring him back with the boards (75 gold + 25 gold от семейството, казано предварително от Mara като възможност, не като сигурност — „they might pay, they might not“).
- **Complete, report dead:** Mara: "Three names. I'll walk them up myself. Seventy-five. Some of these families will sleep tonight, which is more than the river usually allows."
- **Complete, bring him back:** Mara: "Three boards and a breathing man. Hm. The family paid the extra, like I said they might. A hundred total. He'll have to live with being alive now."
- **Mockup награда:** 75 gold / 140 xp; bring him back: 100 gold / 140 xp. Предложение, не данни.
- **Бележка:** ако се отключва след m11, трябва да е ясно дали играчът изобщо се връща в Act 1 зоната след финала на акта — това не е проверено и е въпрос за екипа.

---

## Обобщение за одобрение

- 10 предложения, 0 съществуващи куеста. Act 1 остава 11 главни + 13 странични, докато екипът не реши друго.
- 3 предложения затварят дупки от одита (Marlow, Dunstan, Vaelen без задача), 1 използва висящ диалог (Edda/Dobb blades), 6 са нови теми.
- 6 от 10 имат избор с цени в текста; 4 са честни работни куестове без избор.
- Всички награди, бройки, нови имена, места и предмети са mockup/чернови за одобрение.
