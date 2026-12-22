# Thornvael пакет 7, задача 90 — Куест текстове: Act 2 странични (предложения)

- Дата: 2026-12-22
- HEAD: 9d1896a
- **Честно проверено:** `ivan-quest-texts-act2.md` (одит на Act 2 куест текстовете от данни на HEAD 9d1896a: 12 главни m12–m23 + 23 странични sq07–sq12, sq29–sq35, sq59–sq68, плюс town-redmarsh като град, не мисия), `paket7-008.md` (NPC имена чернови), правилата на пакет 7 (задачи 89–91 и твърдите правила).
- **Честно НЕпроверено:** repo/код не е отварян за тази задача; **Act 2 не е игран и не е проверяван в игра** — playtest-ът на Act 2 е заключен, докато P0 невидимата стена при Thornmaw (315m) не падне и Act 1 не се мине докрай; стената не е потвърдена оправена. Всичко за Act 2 тук идва от текстовия одит на данните, не от игра. Не е сверено дали предложените механики се поддържат от engine-а.
- Статус: чернови за одобрение. Нищо не е публикувано, нищо не е вкарано в играта, без GitHub/push. Числата и текстовете се вкарват само от екипа след одобрение.

## КРИТИЧНО — какво е това и какво не е

Act 2 има според одита на данните **12 главни + 23 странични куеста**. Десетте куеста по-долу **не съществуват в играта**. Те са предложения за бъдещо съдържание или за замяна на съществуващи странични куестове, ако екипът реши. Нито един от тях не бива да се брои към Act 2, докато екипът не го одобри и вкара.

Даващите Bram, Zahra, Tull, Hale, Tomas, Nira, Ovric, Yannic са имена от съществуващите Act 2 странични куестове според одита; ролите им тук следват одита там, където той ги назовава (Bram — quartermaster, Tull — water-seller, Hale — guard, Tomas — miner, Yannic — surveyor според одита; за Zahra, Nira, Ovric одитът не дава сигурна роля и тук не се измисля). Всички нови имена, места и предмети са чернови за одобрение. Всички награди и бройки са **mockup предложения**, не данни.

Текстовете са на английски, както съществуващите. Приложени са уроците от одита на Act 2: наградата се обещава в accept репликата със сума (в съществуващите 23 сумата не е в текста при 23/23); изборът живее в репликите с цени, не само в twist поле (в съществуващите 8 избора цените са само в twist); complete репликата е отделна за всеки клон (в съществуващите 5/8 complete реплики противоречат на клон Б); бройката е в briefing, accept и objectives едновременно; шаблонът talk → kill → fetch → talk (23/23 в съществуващите) се чупи съзнателно — тук има ескорт, защита, куест без kill, куест, който започва с избор, и куест с две локации. Fetch предметът никога не изглежда като екипировка, която играчът не може да задържи, без текстът да каже защо.

Географията на Redmarsh в одита е едновременно пустиня и блато; предложенията по-долу държат едното или другото в рамките на един куест и отбелязват къде екипът трябва да реши кое е вярно за акта.

## Направено

10 предложения за Act 2 странични куестове, всяко с: даващ, предложение за отключване (вързано към главни мисии m12–m23 от одита), briefing, accept реплика със сума, objectives с бройка, избор с цени в текста (където има), complete реплика за всеки клон, mockup награда и бележка какво запълва/заменя и коя механика предполага. Четирима даващи носят 17/23 от съществуващите според одита (Zahra 5, Bram 4, Tull 4, Hale 4); тук разпределението е нарочно по-широко — Tomas, Nira, Ovric и Yannic получават по един куест с глас, различен от останалите, и един куест дава нов NPC-чернова.

## Липсва

- Act 2 не е игран (заключен playtest, P0 стена при Thornmaw 315m не е потвърдена оправена) — не знам как текстовете изглеждат в UI, дали twist полето се показва, дали наградата има отделен панел. Ако наградата се показва в UI, сумите в репликите могат да се съкратят при одобрение.
- Не е проверено дали engine поддържа: ескорт с условие за провал, защита на точка с вълни, избор с различни награди по клонове, флагове между куестове, куест без kill стъпка, две локации в един куест. Всяко предложение, което разчита на такова нещо, е отбелязано.
- Балансът на mockup наградите не е смятан; числата са в диапазона на съществуващите Act 2 странични награди според одита (210–405 gold, 380–680 xp) като ориентация, не като баланс.
- Враговете в предложенията са само видове, назовани в одита (gloom-stag, glasswing, salt-crab, cinderling), плюс desert raiders/marsh beetles от главните мисии според одита; не твърдя, че други видове съществуват в данните.

## Чака решение

1. Дали екипът иска нови странични куестове за Act 2, или предложенията да заменят част от шаблонните sq59–sq68 (одитът: 10/23 без никакво споменаване на плащане в текста).
2. Redmarsh: пустиня, блато или съзнателно и двете с обяснение в света. Предложенията са написани така, че всяко да работи при едното решение, но не и при липса на решение.
3. Дали изборът с различна награда по клон влиза в данните като структурирани клонове в steps/reward, или остава само текст — от това зависи дали complete репликите по клонове изобщо могат да се покажат правилно.
4. Одобрение на новите имена/места/предмети, отбелязани като чернови.
5. Дали sq68, който според одита се отключва след финалната m23, остава — ако да, предложенията с отключване след m23 (A10) трябва да се преразгледат заедно с него.

---

## Предложенията (10)

### A1. Water for Highgate — предложение, не съществуващ куест

- **Даващ:** Tull (water-seller според одита; даващ на sq09, sq12, sq31, sq65 според одита).
- **Отключване (предложение):** след m15 Outpost Palisade (Highgate Watch според одита).
- **Briefing:** "Highgate held the palisade and lost the well — a firepot down the shaft, Tull says, or a dead mule; the garrison argues. Either way the watch drinks from skins now, and skins run out. Tull will pay for a water cart escorted up the creek bed, and pay more if it arrives full."
- **Accept (Tull):** "One cart, creek bed road, salt-crabs in the shallows. Two hundred sixty gold if the cart arrives. Three hundred twenty if it arrives with both barrels unbroken. Spill it and we both go thirsty, understand?"
- **Objectives:** 1. Escort Tull's water cart to Highgate Watch. 2. Keep both barrels unbroken (bonus). 3. Report to Tull.
- **Избор:** няма морален избор; има бонус условие с цена, казана предварително — нещо, което според одита липсва в съществуващите ескорти (m17 няма условие за провал в текста).
- **Complete, both barrels:** Tull: "Full. Both of them. Three hundred twenty, and the watch drinks tonight because of you. Don't let it go to your head; water does that enough."
- **Complete, one barrel:** Tull: "One barrel. Two hundred sixty, as agreed. The other one's in the creek, I suppose. The crabs drink well tonight."
- **Complete, cart lost:** Tull: "No cart. No gold. I won't pretend otherwise. Highgate rations what it has, and I find another fool with a sword. No offence."
- **Mockup награда:** 260 gold / 430 xp; бонус 320 gold / 470 xp; провал 0. Предложение, не данни.
- **Бележка:** разчита на ескорт с измеримо условие (бъчви/вагон). Ако engine не мери това, куестът се свежда до обикновен ескорт и бонусът отпада.

### A2. Zahra's Rubbings, Second Wall — предложение, не съществуващ куест

- **Даващ:** Zahra (даваща на 5 от съществуващите според одита; роля — не е сигурна в одита, не се измисля тук).
- **Отключване (предложение):** след sq08 Rubbings in Blood, ако sq08 остане; иначе след m16 Wardstone Rupture.
- **Briefing:** "The first wall gave Zahra rubbings. The second wall, deeper in the canyon, gives her an argument: two inscriptions, one over the other, and the lower one is older than the wardstones. She wants both copied before the blood sorcerers' leavings hatch, whatever that means."
- **Accept (Zahra):** "Two walls, two rubbings, charcoal and patience. Gloom-stags nest in the shade there — six of them, last count. Three hundred gold. And if the lower inscription is what I think it is, I will tell you. That is worth more than the gold, and we both know it."
- **Objectives:** 1. Kill 6 gloom-stags at the second wall (0/6). 2. Take a rubbing of the upper inscription. 3. Take a rubbing of the lower inscription. 4. Bring both rubbings to Zahra.
- **Избор:** долният надпис е предупреждение, не история (чернова на детайл). Играчът избира: give Zahra both rubbings (300 gold + лор реплика), или keep the lower rubbing (Zahra плаща 180 за горния и казва, че знае; флаг-предложение). Цените са в prompt-а на избора.
- **Complete, both:** Zahra: "Both. Good. Then hear it plainly: the wardstones were not built to keep the storms out. They were built to keep something in. Three hundred. Sleep well."
- **Complete, keep lower:** Zahra: "One rubbing, and your hand shakes on the charcoal. A hundred eighty. Whatever you read down there, carry it carefully. It is heavier than paper."
- **Mockup награда:** both: 300 gold / 520 xp; keep: 180 gold / 520 xp + флаг-предложение. Предложение, не данни.
- **Бележка:** лор твърдението за wardstones е чернова за одобрение и противоречи/допълва m16 според решението на екипа; ако лорът е друг, репликата се пренаписва, структурата на куеста остава.

### A3. Bram's Missing Axle — предложение, не съществуващ куест

- **Даващ:** Bram (quartermaster според одита; даващ на sq07, sq10, sq32, sq62 според одита).
- **Отключване (предложение):** след m17 Mire Convoy.
- **Briefing:** "Bram's convoy made it through the mire with every wagon but one axle. The axle, the spare wheel, and the driver who swore he could fix both are still on the sunken causeway. Bram wants the iron back. The driver, he says, can walk, if walking is still an option for him."
- **Accept (Bram):** "Causeway, half a day back. One axle, one wheel, one driver named Colm — name's a draft, quartermaster's memory isn't. Two hundred forty gold for the iron. If Colm walks in with you, two hundred ninety. If he doesn't walk, bring his tally-stick and I'll pay the two forty and drink to him."
- **Objectives:** 1. Recover the axle and spare wheel from the sunken causeway. 2. Find the driver. 3. Return to Bram.
- **Избор:** Colm е жив, но кракът му е счупен (чернова). Играчът избира: carry him out (по-бавно, marsh beetles по пътя — механика-чернова; 290 gold), или leave him with water and send help (Bram плаща 240 и праща хора; Colm оцелява, ако екипът иска флаг, или не — решението е на екипа и текстът не го предрешава).
- **Complete, carried out:** Bram: "Axle, wheel, and Colm. Two hundred ninety. Colm, you're on light duty and heavy soup until that leg sets."
- **Complete, left with water:** Bram: "Iron's back. Colm's waiting with a waterskin and my word. Two hundred forty now; the rest of what I owe goes to the men I send for him. Pray the beetles are lazy."
- **Mockup награда:** 240 gold / 440 xp; с Colm: 290 gold / 480 xp. Предложение, не данни.
- **Бележка:** името Colm е чернова, отбелязано и в репликата на Bram като работно — при одобрение се заменя или се потвърждава. Ескорт/носене е механика-предложение.

### A4. Hale's Night Watch — предложение, не съществуващ куест

- **Даващ:** Hale (guard според одита; даващ на sq29, sq35, sq59, sq68 според одита).
- **Отключване (предложение):** след m13 Twin Passes.
- **Briefing:** "The passes are open and the beacons are lit, and Hale still does not sleep. Raiders probe the salt-crust beacons at night, he says, counting the watch. He wants one night stood properly: you on the ridge, him on the road, and whatever comes up the scree in the dark dealt with before it counts anything."
- **Accept (Hale):** "One night. Three probes, if the pattern holds — raiders, five or six at a time. Two hundred eighty gold at dawn. If no one comes, you still get paid. Boredom is also work."
- **Objectives:** 1. Hold the beacon ridge through the night (3 waves). 2. Report to Hale at dawn.
- **Избор:** няма. Защитен куест с вълни и бройка в текста — структура, която според одита липсва сред страничните (всичките 23 са talk → kill → fetch → talk).
- **Complete:** Hale: "Three probes. You counted right and so did they, which means they'll count differently next time. Two hundred eighty. Sleep. I'll watch the road a while."
- **Mockup награда:** 280 gold / 500 xp. Предложение, не данни.
- **Бележка:** разчита на защита на точка с вълни в страничен куест; ако engine го поддържа само в главни мисии, A4 отпада или става главна.

### A5. Tomas and the Third Terrace — предложение, не съществуващ куест

- **Даващ:** Tomas (miner според одита; даващ на sq34 и sq67 според одита).
- **Отключване (предложение):** след m20 Deep Quarry.
- **Briefing:** "The quarry's third terrace is Tomas's, by custom if not by paper, and something has moved into the old workings: cinderlings, nesting in the props. Tomas does not want them dead, exactly. He wants them gone before the props burn and the terrace comes down on his crew. Fire, he points out, is the one tool he cannot use."
- **Accept (Tomas):** "Five cinderlings in the props. Kill them cold — steel, not flame, or the whole terrace goes. Three hundred forty gold. And Tomas pays his debts, ask anyone. Anyone alive."
- **Objectives:** 1. Kill 5 cinderlings in the third terrace workings (0/5). 2. Report to Tomas.
- **Избор:** ограничение вместо избор: ако играчът ползва огнени умения/предмети в зоната (механика-чернова), props-ите се запалват и наградата пада на 150 gold — казано е в accept репликата и в objective, не е скрита изненада.
- **Complete, cold:** Tomas: "Five, and the props standing. Three hundred forty. Crew goes back down tomorrow. You're welcome in the mess tent, which is more than most get."
- **Complete, burned:** Tomas: "Props burned, terrace half-down, cinderlings dead anyway. A hundred fifty, because a deal's a deal, but don't come to the mess tent."
- **Mockup награда:** 340 gold / 560 xp; изгорено: 150 gold / 400 xp. Предложение, не данни.
- **Бележка:** ограничението „без огън“ е механика-предложение; ако engine не следи вид щета по зона, куестът остава обикновен kill с бройка и complete репликата за изгорено отпада.

### A6. Nira's Glasswing Apiary — предложение, не съществуващ куест

- **Даващ:** Nira (даваща на sq63 и sq66 според одита; роля — не е сигурна в одита, не се измисля тук).
- **Отключване (предложение):** след m14 Scattered Scouts.
- **Briefing:** "Nira keeps glasswings the way other people keep bees, in wicker frames above the Bracken Basin scrub, and someone has been cutting her frames down at night. Not stealing — cutting. She wants the cutter found, and she wants to know why before she decides what it costs them."
- **Accept (Nira):** "Three frames cut this week. Follow the resin trail, find who holds the knife, and bring me the why of it. Two hundred fifty gold for the answer. If you just bring me a corpse, two hundred, and I will be disappointed in both of us."
- **Objectives:** 1. Examine the 3 cut frames (0/3). 2. Follow the resin trail. 3. Confront the cutter. 4. Report to Nira.
- **Избор:** cutter-ът е scout от разбитите отряди на m14, който реже frames за resin за ранените (чернова на ситуация). Играчът избира: let him go and report the truth (250 gold, Nira праща resin на отряда — флаг-предложение), kill him (200 gold, казано предварително), или bring him to Nira (250 gold + сцена, в която Nira го наема — флаг-предложение).
- **Complete, truth:** Nira: "Resin for wounds. Hm. Then the frames were never the point. Two hundred fifty, and tell the scouts the next frame is a gift, if they ask like people."
- **Complete, killed:** Nira: "A corpse and no why. Two hundred, as agreed. The frames will be cut again, by someone else, for some other reason. That is what not knowing costs."
- **Complete, brought in:** Nira: "You brought him breathing. Good. He cuts resin for me now, properly, with a wage. Two hundred fifty. Curiosity pays better than knives, most days."
- **Mockup награда:** 250 gold / 470 xp; убит: 200 gold / 420 xp. Предложение, не данни.
- **Бележка:** разследваща структура без задължителен kill — чупи шаблона от одита. Trail/следване е механика-предложение; ако няма такава, стъпките стават talk точки.

### A7. Ovric's Scales — предложение, не съществуващ куест

- **Даващ:** Ovric (даващ на sq64 според одита; роля — не е сигурна в одита, не се измисля тук).
- **Отключване (предложение):** след sq65 Redrock Silver Scales, ако sq65 остане; иначе след m18 Granary Raid.
- **Briefing:** "The assay-vault balances were set right, and now every merchant in Redmarsh wants his weights checked against them, and half of them are lying. Ovric has three sets of merchant weights that do not agree with the vault, the merchants, or each other. He wants them tested at the vault, in public, where lying is harder."
- **Accept (Ovric):** "Three sets of weights, one vault, no privacy. Carry them in, weigh them where people can see, carry the verdict out. Two hundred thirty gold. If a merchant offers you more to lose a weight on the road, that is between you and your conscience — and I will know. I always know."
- **Objectives:** 1. Collect 3 sets of merchant weights (0/3). 2. Weigh them at the assay vault. 3. Report the verdicts to Ovric.
- **Избор:** по пътя един търговец предлага 120 gold да „загуби“ едното тегло (чернова). Играчът избира: refuse (230 gold от Ovric), или take the bribe (120 gold сега + Ovric плаща 0 и го казва в complete репликата — последицата е обещана в accept репликата, не е изненада).
- **Complete, refused:** Ovric: "Three verdicts, all public, all true. Two hundred thirty. Redmarsh cheats a little less this week. A little."
- **Complete, bribed:** Ovric: "Two sets weighed true and one set 'lost'. I told you I would know. The merchant keeps his weight, you keep his coin, and I keep my gold. We are all exactly as honest as we look."
- **Mockup награда:** refuse: 230 gold / 450 xp; bribe: 120 gold / 300 xp. Предложение, не данни.
- **Бележка:** куест без kill. Разчита на избор с различни награди по клонове в данните; ако това не се поддържа, изборът остава само текст и наградата е фиксирана — тогава текстът трябва да се промени, за да не обещава числа, които данните не дават (точно проблемът от одита).

### A8. Yannic's Second Survey — предложение, не съществуващ куест

- **Даващ:** Yannic (surveyor според одита; даващ на sq61 според одита).
- **Отключване (предложение):** след m22 Fleeing Column.
- **Briefing:** "Yannic surveyed the column's road once, for the army, and the army marched it and bled on it. Now he surveys it again, for himself, because his first map had a well where there is no well. He wants the road walked with him, marker by marker, and the truth written down this time."
- **Accept (Yannic):** "Four markers, one road, no shortcuts. Gloom-stags at the second marker, glasswings at the third — that part of the map was right. Three hundred sixty gold when the map is true. I do not pay for the old map's lies. I pay to stop telling them."
- **Objectives:** 1. Escort Yannic to marker 1. 2. Escort Yannic to marker 2 (kill 4 gloom-stags). 3. Escort Yannic to marker 3 (kill 4 glasswings). 4. Escort Yannic to marker 4. 5. Report to Yannic.
- **Избор:** на четвъртия маркер кладенецът липсва, но има пресен гроб с армейски маркер (чернова). Играчът избира: mark the grave on the map (Yannic плаща 360 и добавя име — лор чернова), или leave it off (Yannic плаща 360 и мълчи; флаг-предложение за по-късен диалог). Наградата е еднаква; изборът е за паметта, не за златото, и текстът го казва.
- **Complete, grave marked:** Yannic: "There. Well: none. Grave: one, name unknown, marked. Three hundred sixty. The map is true now. It is a worse map and a better one."
- **Complete, grave left off:** Yannic: "Well: none. The rest… the rest is not survey work. Three hundred sixty. Thank you for walking it with me. Both times."
- **Mockup награда:** 360 gold / 600 xp и в двата клона. Предложение, не данни.
- **Бележка:** дълъг ескорт с две локации/етапа; ако ескортът в engine е само точка-до-точка, куестът се дели на два по-къси.

### A9. The Granary Widow — предложение, не съществуващ куест

- **Даващ:** нов NPC-чернова: „Sefa, granary widow“ (име и роля — чернови за одобрение). Връзка с m18 Granary Raid и избора там според одита (монети като обект на избор, без сума в текста).
- **Отключване (предложение):** след m18 Granary Raid, независимо от клона там — текстът е написан така, че да не твърди кой клон е избран.
- **Briefing:** "Whatever happened at the granary, Sefa's husband did not come home from it, and his name is on no list — not the dead, not the paid, not the fled. She wants the lists checked: the garrison roll, the granary ledger, and the refugee tally at the gate. Three lists, one name, any answer."
- **Accept (Sefa):** "Three lists. His name is Dain — draft name, widow's memory is sure, mine is not. Two hundred ten gold, all I have. If he is dead, say dead. If he ran, say ran. Do not say 'probably'. I have had probably."
- **Objectives:** 1. Check the garrison roll. 2. Check the granary ledger. 3. Check the refugee tally. 4. Report to Sefa.
- **Избор:** името е в refugee tally-то, под чуждо име, с бележка за плащане (чернова на ситуация). Играчът избира: tell her everything (210 gold, сцена), tell her he is dead (210 gold, лъжа, която тя може да разбере по-късно — флаг-предложение), или find him first and let him choose (допълнителна стъпка, 210 gold + 40 gold от него, казано от него преди избора).
- **Complete, truth:** Sefa: "Alive. Paid. Renamed. …Two hundred ten, as agreed. I will decide what to do with a husband who is a rumour. That part is mine."
- **Complete, lie:** Sefa: "Dead, then. Thank you for saying it plainly. Two hundred ten. The lists can close now. So can I."
- **Complete, found him:** Sefa: "He sent you. Of course he sent you — sending people is what he does instead of coming. Two hundred fifty, his coin and mine. Tell him the door is a door. It opens both ways."
- **Mockup награда:** 210 gold / 490 xp; found him: 250 gold / 530 xp. Предложение, не данни.
- **Бележка:** куест без kill, изцяло разговор и проверка на списъци. Имената Sefa/Dain са чернови. Ако m18 изборът се промени при одобрение, briefing-ът трябва да се свери отново, за да не твърди нещо за клона.

### A10. After the Fork — предложение, не съществуващ куест

- **Даващ:** Hale (guard според одита) или нов NPC-чернова по решение на екипа.
- **Отключване (предложение):** след m23 Fork of Spears — епилог куест за Act 2. Одитът отбелязва, че sq68 вече се отключва след m23 без обяснение; това предложение е написано като съзнателен епилог с обяснение в текста, и ако се одобри, sq68 трябва да се преразгледа заедно с него.
- **Briefing:** "The Fork of Spears is behind you and Act III is ahead, and Redmarsh is still here, which surprises everyone. Hale walks the outpost wall one last time before the company marches, counting who is left to hold it. He wants the count done properly, with you, because your company is the reason the number is not zero."
- **Accept (Hale):** "One round of the wall. Three posts, three names to hear, no fighting unless the marsh insists. Two hundred twenty gold — the outpost's money, not mine, so spend it without guilt. Then you march, and we hold, and that is the whole arrangement."
- **Objectives:** 1. Visit the three wall posts with Hale (0/3). 2. Hear the three post reports. 3. Report to Hale.
- **Избор:** на третия пост докладът е, че постът е празен — стражът е тръгнал с бежанците (чернова). Играчът избира: report the post empty (Hale плаща 220 и затваря поста), или leave a mercenary behind (ако наемникът е жив и екипът одобри механиката; Hale плаща 220 + предмет-чернова „Redmarsh wall-token“, наемникът остава — последица, казана в prompt-а).
- **Complete, report empty:** Hale: "Two posts held, one empty, and the wall still standing. Two hundred twenty. March well. If Act III asks who held Redmarsh, tell them: whoever was left."
- **Complete, leave mercenary:** Hale: "Your man on my wall. Hm. Two hundred twenty and the wall-token, so Redmarsh remembers the debt. March well. We'll keep the road behind you."
- **Mockup награда:** 220 gold / 460 xp; с наемник: + предмет-чернова. Предложение, не данни.
- **Бележка:** оставянето на наемник е механика-предложение с големи последици; ако не се поддържа или не се иска, клонът отпада и куестът остава епилог разговор.

---

## Обобщение за одобрение

- 10 предложения, 0 съществуващи куеста. Act 2 остава 12 главни + 23 странични според одита на данните, докато екипът не реши друго. Act 2 не е игран; playtest-ът е заключен зад P0 стената при Thornmaw (315m), която не е потвърдена оправена.
- Структури: 2 ескорта с условие, 1 защита с вълни, 2 без kill, 1 разследване, 1 ограничение без огън, 1 епилог, останалите — kill/fetch с бройка и цена в текста. Шаблонът talk → kill → fetch → talk не се повтаря като единствена форма.
- 8 от 10 имат избор или бонус условие с цени в репликите; complete репликата е отделна за всеки клон.
- Всички награди, бройки, нови имена, места и предмети са mockup/чернови за одобрение.
