# Thornvael пакет 7, задача 94: Help/FAQ текстове

- Дата: 2026-12-22
- HEAD: 9d1896a
- Статус: чернови за одобрение. Нищо не е публикувано, нищо не е вкарано в играта, без GitHub/push. Текстовете по-долу са предложение; екипът ги въвежда само след одобрение.
- Честно проверено / непроверено: прочетени са пакетът (`thornvael-ivan-paket-7.md`, задача 94 и твърдите правила), tutorial подсказките от пакет 6, loading съветите, death текстовете, гайдът за нови играчи и playtest докладът Act 1 от 2026-12-22 (герой Playtest22, Warrior, ниво 4, заседнал при Ford Warden на 101m; Thornmaw стената на 315m не е достигната/претествана). **Не е проверено в runtime:** дали играта има help/FAQ екран, колко текст се побира и дали въпросите могат да се сгъват/разгъват. Не е играно за тази задача; repo не е сканирано.
- Help-ът отразява реалния цикъл на играта: силен враг → бягане в града → купуване на предмети/отвари → екипиране след покупка → фармене на по-слаби врагове за level/skills → връщане при трудния враг. Включени са изрично екипиране след покупка, запис в града и проверка на екипировката преди излизане.

## Направено

- 24 FAQ въпроса с отговори на английски, в 6 групи: започване и цел; градът и цикълът; екипировка и отвари; умения и компания; запис; забиване и известни ограничения.
- Отговорите са къси (2–4 изречения), в тон на играта, но практически: всеки казва какво да направи играчът, не само какво е механиката.
- Честни ограничения от playtest-а са казани направо, без твърдение, че са оправени: проходите са тесни и героят може да забие (съвет за заобикаляне/връщане); мащабът на героя изглежда голям спрямо света; P0 невидимата стена при Thornmaw the Ironroot (objective 315m) още не е потвърдена оправена; Act 2 playtest е заключен и help-ът не твърди, че Act 2 е проверен/игран до края.
- Act 1 е посочен коректно: 11 главни + 13 странични куеста. Няма playable твърдения, няма линк към играта, няма измислени механики.

## Липсва

- Потвърждение дали има help/FAQ екран в играта и какъв е форматът му (списък, търсене, сгъваеми въпроси).
- Цена на смъртта и retry точка — FAQ съзнателно не ги измисля (виж въпрос 22).
- Точни клавиши извън потвърдените от предишните доклади (I за раница, WASD/клик, десен бутон, Esc/Pause, журнал, objective pill).
- Български превод — след одобрение на английския.

## Чака решение

1. Одобрение на 24-те въпроса, отговорите и тона.
2. Дали разделът „Stuck and known limits“ (въпроси 21–24) да се показва на играча като честен списък с известни проблеми, или да остане вътрешен до поправките. Препоръката в черновата е да се показва: играч, който знае, че стената е бъг, не губи час да я решава като пъзел.
3. Какво реално се случва при смърт (цена, retry точка) — отговорът на въпрос 22 трябва да се пренапише с фактите, когато се потвърдят.
4. Кога **[bug]** отговорите се махат/пренаписват — при всяка поправка трябва потвърждение, не само обещание.
5. Дали help-ът живее в играта, извън нея, или и двете — от това зависи дължината на отговорите.

---

## Пълен текст за одобрение — Help/FAQ, 24 въпроса

### Getting started and objectives

**1. What am I supposed to do first?**
Read the journal, then follow the objective pill at the top: it shows your current objective and its distance. Walk the number down. Act 1 holds 11 main quests and 13 side quests, and the main quest is always listed first in the journal.

**2. How do I move?**
Click the ground to walk there, or use WASD. If clicks only turn your hero instead of moving, switch the movement mode in Settings. In WASD mode the S key moves you down; do not expect it to open your spellbook.

**3. It says “You have arrived”, but there is nothing here. Now what?**
“Arrived” means the objective is near, not always visible. Look at your feet and around the marker. Loot labels, enemy labels and panels can hide the thing you came for; step back and let the scene clear before you read the ground.

**4. Which class should a new player pick?**
The Warrior is the most forgiving first hero: you stand where the fighting is thickest and your mercenary fights around you. Mage and Archer fight at range and punish bad positioning. The Necromancer is the strange road, and can also use Mage spells. There is no wrong first choice, but there is a safer one.

### The town loop: strong enemies are a shopping list

**5. This enemy is far too strong. Am I doing something wrong?**
Probably not. A too-strong enemy is the game telling you to prepare: run back to town, buy better gear and potions, farm weaker enemies for a level or a usable skill, then return and take the fight you left. That loop is the heart of Thornvael, not a failure state.

**6. How do I retreat without dying?**
Break off while you can still walk, heal, and put distance between you and the fight. Healing after a retreat is cheaper than resurrection after a rout. The enemy will still be there when you are stronger; pride is the only thing that insists on today.

**7. Where does my gold come from?**
In Act 1 the main story pays in experience, not gold. Your coin comes from selling loot, side work and road events. Sell what you will not wear: unsold loot in the pack pays no wages and buys no potions.

**8. What should I do in town before leaving again?**
Sell what you will not wear, buy the gear and potions the hard fight is asking for, equip what you bought, save in town, and check your equipment before leaving: every slot filled or knowingly empty, potions on the belt, right-button skill set. Then walk out.

### Equipment and potions

**9. I bought a better item, but I do not feel stronger. Why?**
Buying is not wearing. The game does not prompt you to equip what you just bought, and it will not point out the better item sitting in your bag. Open your pack with I, compare what you wear with what you carry, and equip the better piece yourself. Check after every purchase and every reward.

**10. Which slots should I check?**
All of them: weapon, helm, shield, boots, gloves, belt, amulet and rings. An empty slot is lost armour, and it is easy to gain several levels still wearing starting gear because nobody told you. Read the item, not the label: NEW GRAIL also appears on potions and quest items.

**11. Which potions are worth buying?**
Small healing draughts give more health per gold than the greater ones; the big bottle is for pack space, not value. Whatever you buy, keep potions where your hand can reach them in a fight. Potions in the pack do not heal you.

**12. Does my armour wear out?**
Yes. Armour wears down as it takes hits, so a long fight taxes you twice: once in health, once in coin. Budget for repair the way you budget for potions, and do not walk into a named fight in gear that is already failing.

### Skills and company

**13. What does “No castable skill yet” mean? [bug]**
It means that skill node has no execution behind it today: spending the point gives you no button to press. Check the node before you spend, and build around skills you have actually seen fire. A passive you feel in every fight beats a spectacular skill you cannot cast.

**14. What is on my right mouse button?**
Your right mouse button casts the skill shown beside it. Check it before a hard fight: it should fit your class, and if the label and icon disagree, trust neither until you reassign the skill. Archers can also use Warrior spells, and Necromancers can also use Mage spells, so compare everything you can actually cast.

**15. How many mercenaries can I field?**
One at a time. Everyone beside you is hired, paid, and mortal, so hire for the fight you are actually walking into and hire what you can afford to lose. Keep the company together: a mercenary surrounded alone is a wage you are about to stop paying.

**16. My mercenary died. What now?**
A dead mercenary costs real gold to bring back. For a low-rank mercenary, resurrect at the tavern rather than the temple; the temple charges more for the same man. Winning the battle and losing the hireling is still a kind of defeat, so count the cost before the next contract.

### Saves

**17. How does saving work?**
The game autosaves as you play, and you can make manual save slots yourself from the Saves screen. Closing without saving keeps your changes, because the autosave has already written them. A manual slot with a name you recognise is still your real safety net before a boss or a hard choice.

**18. Can I save during a fight? [bug]**
You can open Saves, but the game does not pause behind the Saves dialog. The fight continues while you read. Get safe first, or accept that the battle will move without you. Esc closes dialogs in order, and the Pause key stops the world when reading matters more than fighting.

**19. The autosave failed. Is my progress lost? [bug]**
Do not trust the autosave for that session. Make a manual save, which is the reliable path, and keep playing from there. Save in town before you leave for a hard fight, so a failed autosave costs you a walk, not an evening.

**20. Continue loaded the wrong hero. What do I do? [bug]**
After Select Hero and Continue, check which hero actually loaded before you play on. If it is the wrong one, go to Saves and load that hero's manual slot instead. The hero list can also show a stale level; trust the level you see in game.

### Stuck and known limits (honest list)

**21. My hero is stuck and the distance is growing. What do I do? [bug]**
Passages are narrow and your hero can get stuck in them; this is a known problem, not a puzzle, and it is not confirmed fixed. Stop marching, click a few short steps sideways, go around the pinch, or turn back and take another way. Note where it happened and what the objective distance said.

**22. What happens when I die?**
Honest answer for this draft: the exact cost of death and the point you return to are still being confirmed, so this help does not invent them. What is certain is the lesson the game teaches: prepare in town, equip what you bought, farm weaker enemies, and return stronger. This answer must be rewritten with the real facts once they are confirmed. *(Internal note, not player text: see „Чака решение“, т. 3.)*

**23. I stopped dead on the way to Thornmaw the Ironroot. Is there a trick? [bug]**
No trick. There is a known P0 invisible wall on the way to Thornmaw the Ironroot, with the objective at 315m, and it is not confirmed fixed. If your hero stops dead at an invisible obstacle and Navigate does not help, you have likely hit this bug. Note where you were standing and what the objective distance said; do not spend an hour solving it as a puzzle.

**24. How far does the game go? Is Act 2 done?**
Act 1 holds 11 main quests and 13 side quests. This help does not claim Act 2 has been checked or played to the end: the Act 2 playtest is locked until the P0 wall toward Thornmaw falls and Act 1 has been played through in full. Your hero sprite also looks large next to the world; that is a known visual issue, so read labels and the objective distance rather than judging distance by the sprite alone.

### Бележки към FAQ (не са за екрана)

- Въпроси 5–11 носят цикъла и трите изрични напомняния: бягане в града, купуване, **екипиране след покупка** (въпрос 9), **запис в града** и **проверка на екипировката преди излизане** (въпрос 8), фармене на по-слаби врагове и връщане (въпрос 5).
- **[bug]** отговори: 13 („No castable skill yet“), 18 (Saves без пауза), 19 (autosave провал), 20 (Continue зарежда грешен герой), 21 (тесни проходи/забиване), 23 (P0 стена при Thornmaw, 315m). Всеки се маха/пренаписва при потвърдена поправка.
- Въпрос 22 съзнателно не измисля цена на смъртта/retry точка; вътрешната бележка в него трябва да се махне и отговорът да се пренапише с факти след решение.
- Въпрос 24 казва честно: Act 2 не е твърдян за проверен/игран до края, Act 2 playtest е заключен, мащабът на героя изглежда голям. Няма playable твърдения и няма линк към играта в целия FAQ.
