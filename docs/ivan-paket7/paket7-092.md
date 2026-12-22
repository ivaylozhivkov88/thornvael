# Thornvael пакет 7, задача 92: Death screen текстове нови

- Дата: 2026-12-22
- HEAD: 9d1896a
- Статус: чернови за одобрение. Нищо не е публикувано, нищо не е вкарано в играта, без GitHub/push. Текстовете по-долу са предложение; екипът ги въвежда само след одобрение.
- Честно проверено / непроверено: прочетени са пакетът (`thornvael-ivan-paket-7.md`, задача 92 и твърдите правила), докладът от пакет 6 за UI смърт/победа/зареждане (`ivan-ui-screens-death-victory.md`, подзаглавие „The thorns claim another.“, бутони Retry / Return to Town / Main Menu като mockup), предишните 20 death текста (`ivan-death-screens.md`), loading съветите и playtest докладът Act 1 от 2026-12-22. **Не е проверено в runtime:** дали death екранът има слот за ротиращ се текст, дали има място за отделен съвет под основния ред, каква е цената на смъртта, откъде тръгва Retry и дали Return to Town е реална опция. Затова нито един текст по-долу не твърди цена на смъртта, точка на връщане или загуба на злато/опит/предмети — тези механики са в „Чака решение“, не в текстовете като факти. Не е играно за тази задача; repo не е сканирано.
- Тон: продължение на „The thorns claim another.“ от пакет 6 — къс, тъмен, счетоводен/трънен, без клишета и без голота/статуи (текстова задача, арт не се предлага тук). Новите редове не повтарят дословно предишните 20.

## Направено

- 24 нови death текста на английски, в 4 групи по 6: общи; силен враг/бос; компания/наемник; урок за цикъла град → екипировка/отвари → по-слаби врагове → връщане.
- Всеки текст е 1–2 къси изречения за основния ред. Където има практически съвет, той е отделен като **Tip:**, за да може да се показва по-малък или да се махне, без да се пипа основният ред.
- Съветите стъпват само на потвърдени неща от предишните доклади/playtest-а: играта не подсказва екипиране след покупка/награда; запис в града и проверка на екипировката преди излизане; малките healing отвари дават повече здраве за злато от greater; в Act 1 монетата идва основно от продаване на loot; само един наемник наведнъж; бронята се износва; skill възел с „No castable skill yet“ не се каства; autosave може да се провали; играта не паузира зад Saves диалога; проходите са тесни и героят може да забие.
- Съветите за известни бъгове/ограничения са маркирани **[bug]** и трябва да се махнат, когато съответният проблем се оправи и се потвърди.
- Няма твърдения, че нещо е оправено; няма playable твърдения и няма линк към играта.

## Липсва

- Потвърждение от runtime: слот за ротация, дължина/шрифт на екрана, дали съветът се побира, дали името на убиеца може да се вмъкне като променлива.
- Цена на смъртта, retry точка и реалните бутони при смърт — без тях екранът не може честно да казва какво губи играчът.
- Варианти по акт/биом/клас, ако екипът иска такива; тук групирането е по ситуация, не по акт.
- Български превод — текстовете са на английски като предишните death/loading текстове; превод след одобрение на английския.

## Чака решение

1. Одобрение на 24-те текста и на тона спрямо „The thorns claim another.“ — дали този ред остава постоянно подзаглавие, а новите се въртят под него, или всички се въртят равноправно.
2. Какво реално се случва при смърт: цена (злато/опит/предмети/нищо), откъде тръгва Retry, дали Return to Town съществува — и дали това да пише на екрана преди избор на бутон. Докато няма решение, текстовете съзнателно не го казват.
3. Дали съветът (**Tip:**) се показва на death екрана, или само основният ред.
4. Дали **[bug]** съветите (autosave, Saves без пауза, „No castable skill yet“, тесни проходи) да влизат в играта, или да чакат поправките.
5. Дали името на убиеца/боса може да се подава като променлива за текстовете от група B.

---

## Пълен текст за одобрение — 24 нови death текста

### A. Общи (6)

1. The thorns do not argue. They only close, and wait for you to learn the shape of the gap.
   **Tip:** Save in town and check your equipment before leaving. Bought gear does nothing until you equip it.

2. Somewhere, a page turned. Your name is still on it, but the ink is wet.
   **Tip [bug]:** A manual save is the safe path; the autosave can fail.

3. The road took its toll in the only coin it trusts: a lesson, paid in full.

4. You did not fall far. That is the insult and the mercy of this place.

5. The dark kept the receipt. Read it before you walk the same road twice.
   **Tip:** Check your pack yourself after every reward and every purchase. The game will not point out the better item sitting in your bag.

6. A crow settles where you fell, patient as a clerk. Even the birds here keep accounts.

### B. Силен враг / бос (6)

7. That one was priced above your gear, and the ledger does not haggle.
   **Tip:** Too strong an enemy is a shopping list: better gear, potions, a level from weaker foes, then return.

8. It did not chase you. It did not need to. You brought the fight to its door.

9. Named things own their ground. You were a guest who stayed past the welcome.
   **Tip:** Clear the escort first when you can. A boss with company is two fights wearing one name.

10. The escort held the door, the master held the room. Next time, take them apart.
    **Tip:** Keep your company together. A mercenary surrounded alone is a wage you are about to stop paying.

11. You read the warning signs as scenery. They were a price list.

12. It will still be there tomorrow, unimpressed. Come back heavier, or do not come back yet.
    **Tip:** Small healing draughts give more health per gold than the greater ones. Stock for the road, not for pride.

### C. Компания / наемник (6)

13. Your hireling's contract did not include dying for a plan nobody said aloud.
    **Tip:** You can field only one mercenary at a time. Hire for the fight you are actually walking into.

14. Everyone beside you is hired, paid, and mortal. The road collects from all three columns.

15. The company broke the way companies break: one step too far apart, then all at once.
    **Tip:** An aura is a standing order. While it is up, everyone in reach fights under its rule — do not outrun your own order.

16. A wage stopped today. Make sure it bought something: ground, time, or knowledge.

17. You led from the front, or from too far back. The ground remembers which.

18. Nobody here is destined to follow you. They are paid to. Spend that coin like it matters, because it does.
    **Tip:** Sell what you will not wear. In Act 1 your coin comes from selling loot, not from the main story.

### D. Урок за цикъла: град → екипировка/отвари → по-слаби врагове → връщане (6)

19. Death is a teacher with one lesson, repeated until it is learned: prepare, then return.
    **Tip:** Run back to town while you still can walk. Buy gear and potions, equip what you bought, then farm weaker enemies for a level before the hard fight.

20. The town was behind you the whole time, with its shops and its beds and its ink. Use it before the road uses you.
    **Tip:** After buying, open your pack and equip the new item yourself. The game does not prompt you to wear what you just paid for.

21. You carried an empty slot into a full fight. The thorns noticed, even if you did not.
    **Tip:** Check helm, shield, boots, gloves, belt, amulet and rings before leaving town, not only the weapon.

22. Pride walked in first. Potions stayed in the pack. Only one of them came back.
    **Tip:** Potions in the pack do not heal you. Keep them where your hand can reach them in a fight.

23. The weaker foes down the road were not beneath you. They were the stairs.
    **Tip:** Farming weaker enemies for a level or a usable skill is not shame. It is how the hard enemy becomes affordable.

24. Get up. Check the pack, check the belt, check the save — then decide whether the road gets a second try today.
    **Tip [bug]:** The game does not pause behind the Saves dialog. Do not save in the middle of a fight expecting time to stop.

### Бележки към текстовете (не са за екрана)

- Текстове 7, 12, 19 и 23 носят цикъла изрично: силен враг → бягане/връщане в града → купуване на предмети/отвари → екипиране след покупка → фармене на по-слаби врагове за level/skills → връщане при трудния враг.
- Текстове 1, 5, 20 и 21 носят двете най-важни практически напомняния от playtest-а: запис в града и проверка/екипиране на екипировката преди излизане, защото играта не го подсказва добре.
- **[bug]** съветите са в текстове 2 и 24. Съветът за „No castable skill yet“ и за тесните проходи съзнателно не е сложен на death екрана тук — те са в tutorial (задача 93) и help/FAQ (задача 94), където играчът може да ги прочете на спокойствие; ако екипът иска и на death екрана, да се добавят след решение по т. 4 от „Чака решение“.
- Нито един текст не казва какво се губи при смърт и откъде се тръгва отново — това чака решение и потвърждение от runtime (виж „Чака решение“, т. 2).
- Ако името на убиеца може да се подава, текстове 8, 9 и 12 от група B могат да го приемат като променлива; останалите са писани да стоят сами.
