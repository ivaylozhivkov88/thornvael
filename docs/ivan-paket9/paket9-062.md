# Thornvael — пакет 9, задача 62: NG+ въвеждащи текстове (с мек таван на златото)

- Дата: 2026-12-22
- HEAD: 9d1896a (текстова чернова, не от repo — не е сверявано с код/данни в тази задача)
- Статус: чернова за одобрение. Нищо не е публикувано и нищо не е вкарано в играта. NG+ е проектиран (пакет 8, задача 39), не е твърдяна имплементирана/играема функция.
- Всички числа в игровите текстове са плейсхолдъри `{...}`; където се цитират числа от дизайна, те са **ЧЕРНОВА ЗА ОДОБРЕНИЕ**.
- Act 1 = 11 главни + 13 странични куеста, и в NG+ също. Решенията 9/9 ДА не се пререшават тук.
- Термини: приложен е речникът от `paket8-098.md` (Fragments / Фрагменти, World Seed / Seed, Hardcore / Solo / Speedrun, Slain by / Убит от, Version / Версия, Accessibility / Достъпност, Colorblind Mode, Text Size, enemy-family loot tables / loot таблици по семейство врагове).

## Направено / Липсва / Чака решение

**Направено:** 14 номерирани текстови блока на английски: дълго и кратко въведение, екран „запазва се / нулира се / става по-остро“, отделен панел за мекия таван на златото и обмяната във Fragments, потвърждение в две стъпки, предупреждения по режим (Hardcore / Solo / Speedrun / Seed), реплики на NPC и наемници за нов цикъл, ред за екран при смърт и правила за показване. Екранът е сверен с дизайна от `paket8-039.md`, не само с текстовете от `paket8-118.md`.

**Липсва (честно):** NG+ не е проверен в игра; save системата, скалирането и наградите не са тествани. Остатъкът при обмяната на злато (сума над тавана, която не стига за цял Fragment) не е решен в дизайна от `paket8-039.md` — тук е плейсхолдър и въпрос за решение, не измислено правило. Арт/емблеми за NG+ са друга задача.

**Чака решение:** числата за мек таван и курс (черновите от 039 са 5 000 злато и 500:1); какво става с остатъка под един Fragment; мъртвите наемници в нормален режим (връщат се на базово ниво или остават мъртви — отворено още в 039); backup слот „преди NG+1“; смяна на режим само надолу по строгост.

## Разлика спрямо пакет 8

- `paket8-118.md` написа въведение и екран „какво се запазва/нулира“, но честно отбеляза, че дизайнът от задача 39 още не беше видян, и затова **мекият таван на златото и обмяната във Fragments липсваха** — там пишеше само „Gold and fragments“ като запазващи се. Тук това е поправено: панелът в запис 04 показва тавана, излишъка, курса и резултата преди потвърждение, по `paket8-039.md` §5.1, без тиха загуба.
- Спрямо 118 таблиците са приведени към 039: кодекс/силуети и постижения се запазват, ключовите предмети за тайни се печелят наново, репутацията се нулира, пулът от случайни срещи се ресетва, мъртвите наемници в Hardcore остават мъртви.
- Въвеждащите текстове са нови, не копие на 118; тонът (Ledger/присъда) е запазен като посока, изреченията са други.
- Скалирането е само с плейсхолдъри; множителите от 039 §4 не са вписани като обещание в игров текст.

## Правила за екрана (чернова)

- Видима цена преди клик, както при случайните срещи: играчът вижда какво се запазва, какво се нулира, какво става по-остро и точно колко злато се обменя във Fragments — преди бутона за потвърждение, не след него.
- Потвърждение в две стъпки; отказът пази завършения save. Accessibility: екранът е изцяло текстов, без таймер, четим при голям Text Size и в Colorblind Mode; настройките за Accessibility никога не се нулират от NG+.
- Цикълът, режимът и Seed-ът се показват в UI заедно с Version на играта; в текст за играча не се пише голо „Build“ за версията.
- Никой текст не обещава конкретен бос, предмет или число извън плейсхолдър от дизайна.

---

### 01. Long introduction — shown once, at first NG+ unlock (EN)
> **The road remembers the shape of your boots.**
>
> You finished the walking. Nobody finishes the thorn country; they only reach the place where it stops arguing and starts keeping accounts.
>
> Begin again, and it will not pretend you are a stranger. The gates will open the same way. The hands on the latches will shake a little more. What you carried out of the dark, you carry back in. What the dark lent you, it will ask for again — with interest, and in writing.
>
> **New Game+** is the same road, read by someone the road has already read.

### 02. Short introduction — menu card (EN)
> **New Game+ {cycle_label}** — Begin again with your hero, gear and Fragments. The story resets; the thorns do not. Enemies, rewards and old rumours all grow sharper.

### 03. Screen title and instruction (EN)
> **Before you begin again**
> Read this page the way you would read a contract. The ledger will.

### 04. Gold soft cap and exchange panel — the part missing from paket8-118 (EN, placeholders)
> **Your gold, honestly counted**
>
> You carry **{gold_carried} gold**. Into the new cycle you may carry **{gold_soft_cap} gold** (draft). Gold above the cap is not lost: it is exchanged here, in front of you, into **Fragments**.
>
> - Gold carried over: **{gold_kept}**
> - Gold above the cap: **{gold_excess}**
> - Exchange rate: **{gold_per_fragment} gold = 1 Fragment** (draft)
> - Fragments you will receive: **{fragments_gained}**
> - Remainder below one Fragment: **{gold_remainder}** — {remainder_rule}
>
> Nothing is exchanged until you confirm. If you walk away, your gold stays exactly as it is.
- *Бележка (BG):* черновите числа от дизайна `paket8-039.md` §5.1 са мек таван 5 000 злато при влизане в NG+1 и курс 500:1 — ЧЕРНОВА ЗА ОДОБРЕНИЕ, затова в игровия текст са плейсхолдъри. Пример само за проверка на аритметиката, не игров текст: при 7 500 злато и черновите числа се запазват 5 000, излишъкът е 2 500, обмяната дава 5 Fragments, остатък 0.
- *Отворено:* `{remainder_rule}` чака решение — остатъкът се връща като злато над тавана, закръгля се нагоре до Fragment, или се губи с изричен ред на екрана. Текстът не избира вместо екипа; който и вариант се одобри, той се изписва тук преди потвърждение, без тиха загуба.

### 05. What carries over (EN, UI list)
> **What carries over**
> - Your hero: level, skills and attributes
> - Equipped gear and inventory, including the transmog collection
> - Gold up to the soft cap, and all your Fragments (see the exchange above)
> - The codex: secrets found, silhouettes filled, achievements earned
> - Mercenaries who survived, with their levels and gear
> - Your memorial of the fallen — NG+ does not tear out pages
> - Accessibility and display settings, always
> - Your World Seed — the same one, or a new one; you choose on the next screen

### 06. What resets (EN, UI list)
> **What resets**
> - Story and quest progress — Act 1 is again 11 main and 13 side quests
> - Quest items and keys, including keys to secret places; they are earned again
> - Faction standing, debts and reputation — the road judges you fresh
> - Map exploration, opened doors, chests and the pool of random encounters
> - Shop stock and prices
> - Temporary blessings and effects
- *Бележка (BG):* мъртвите наемници в Hardcore остават мъртви и записът Slain by {killer} се пази през циклите; за нормален режим въпросът е отворен още от 039 и тук не е решен в текста.

### 07. What grows sharper (EN, UI list, placeholders)
> **What grows sharper**
> - Enemies endure longer and hit harder — cycle {n}: {enemy_scaling}
> - Rewards grow with the danger — cycle {n}: {reward_scaling}
> - Loot from enemy-family loot tables reaches higher tiers — cycle {n}: {loot_tier_bonus}
> - Old rumours may finally answer, and answered rumours may ask again, sharper
> - New rewards for old roads: {ngplus_rewards}
- *Бележка (BG):* стойностите идват от дизайна/баланса; текстът не вписва множителите от `paket8-039.md` §4 като обещание. Gorrathul не е еталон за скалиране и не се споменава в игровия текст.

### 08. Main warning (EN, always shown at first NG+)
> **This closes the current journey.**
> Starting New Game+ resets quest progress, standing and debts exactly as listed above, and exchanges gold above the soft cap exactly as counted above. Your hero, gear and Fragments carry over. There is no undo for this hero. If you are not ready, walk away — the road will wait, and so will your finished journey.

### 09. Confirmation, two steps (EN)
> **Begin New Game+ {cycle_label}?**
> You will keep {gold_kept} gold and gain {fragments_gained} Fragments from the exchange.
> [Begin again] [Not yet]
>
> **Are you certain?** The current journey closes when you confirm.
> [Close it and begin] [Go back]

### 10. Mode warnings (EN, shown only when applicable)
> **Hardcore remains Hardcore.** Death in the new cycle is still final. The memorial will record Slain by {killer}, the place, and the cycle. Nothing that died comes back.
>
> **Solo remains Solo.** No mercenaries will answer in the new cycle, however sharp the road becomes.
>
> **The clock resets. Your Personal Best (PB) does not.** This cycle is timed separately; your splits and PB from the last cycle are kept beside the new ones.
>
> **Same World Seed, same road — sharper thorns.** Or choose a new Seed and let the road forget its shape. Either way, it will not forget you.
>
> **Unfinished business stays unfinished.** {open_quests} open quest(s) will reset without reward. Finish them first, or let the ledger close the page.

### 11. System lines for a new cycle (EN, loading/UI)
> - "Cycle {n}. The thorns have read your file and taken notes."
> - "The ledger opens at the first page. Your name is already in the margin, in your own hand."
> - "Same road. The welcome has been sharpened."
> - "Your debts reset. Your reputation for paying them walked in ahead of you."

### 12. NPC greetings, first meeting in a new cycle (EN)
> - Innkeeper: "Have we met? I had a dream where you paid in advance. Sit down, whoever you are. The good table is free, and I do not know why I am offering it."
> - Blacksmith: "That gear has seen the end of the road. Whatever you are walking back into, walk in maintained. I will not have my work blamed for your optimism."
> - Guard: "Papers. …These say you have already been through. In a previous — huh. Move along. The road can explain itself."
> - Merchant: "Gold is gold, friend, but Fragments keep their value across… seasons. Bring me the ugly ones. I pay honest rates, written down before you ask."
> - Priest: "The candles leaned toward the door before you opened it. They remember you. I am still deciding whether that is a comfort."

### 13. Mercenary lines for a new cycle (EN)
> - "You came back. Either the road owes you money, or you owe the road a rematch. Either way, I am packed."
> - "Last cycle we buried friends on this road. This cycle we walk it armed, and we walk it together."
> - "Same thorns, sharper teeth. My price reflects your reputation now. Hazard pay, hero. You earned the hazard."

### 14. Death screen line for NG+ (EN)
> "Slain by {killer}. Cycle {n} ends here. The killer's name is written down. So is yours, and the ledger keeps both."
- *Бележка (BG):* съвместимо с решението „смъртта записва убиеца“ и речника (`Slain by {killer}`); не замества death текстовете от предишните пакети.

---

## Проверка на броя

- Текстови блокове 01–14, включително панела за мек таван/обмяна (04) и трите списъка запазва се / нулира се / става по-остро (05–07).
- **Общо: 14 номерирани блока.** Машинна проверка: `grep -c '^### [0-9]' paket9-062.md` трябва да даде 14.
