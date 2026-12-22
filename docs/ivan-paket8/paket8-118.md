# Thornvael — пакет 8, задача 118: Текстове New Game+ — въведение и промени

- Дата: 2026-12-22
- HEAD: 9d1896a (само за контекста от предишните одити; NG+ текстовете тук са нови чернови)
- Статус: чернова за одобрение. Нищо не е публикувано, нищо не е вкарано в играта, без GitHub/push, без линк към играта. **NG+ тук е дизайн (пакет 8, задача 39), не съществуваща/играема функция** — текстовете не твърдят обратното никъде.

## Направено / липсва / чака решение

- **Направено:** NG+ въвеждащ текст (EN, дълъг и кратък вариант), екран „какво се променя / какво се запазва" (EN, готов за UI), предупреждения и диалог за потвърждение, кратки системни/NPC/наемник реплики за NG+, бележки за взаимодействие с режимите hardcore/solo/speedrun и seed избора (решения от 22.12: всички ДА).
- **Липсва / ограничение:** дизайнът на NG+ е задача 39 от пакет 8 и върви паралелно — по време на писането `paket8-039.md` още не беше в папката, затова текстовете са писани така, че да не противоречат на вероятен дизайн, но **не са сверени с него**. Всички числа са **ЧЕРНОВА ЗА ОДОБРЕНИЕ** и са изписани като плейсхолдъри `{...}`, където UI трябва да покаже реална стойност. От предишния одит на трудността е известно, че в данните има препратки към NG+ цикли/множител — това не е проверено отново тук и не означава, че NG+ е имплементиран или достъпен за играч.
- **Чака решение:** какво точно се запазва/нулира (таблицата в §3 е предложение), дали NG+ се отключва след Act 4 финал или по-рано, как се броят циклите (NG+1, NG+2…), и дали hardcore герой може да влезе в NG+.

## Разлика спрямо пакети 5–7 (да не се повтаря)

- Пакет 7, задача 91 (ending варианти) изрично отбелязва, че NG+/продължение след финала **не е проверено** и вариантите само го предполагат. Тук за първи път се пишат самите NG+ текстове — въведение, екран на промените, предупреждения.
- Пакет 5/6 одити споменават NG+ само като множител в трудността. Тук няма баланс числа за одобрение извън плейсхолдъри и няма повторение на одитните изводи.
- Death текстове (пакет 7) и tutorial/help текстове не се повтарят; репликите в §5 са само NG+-специфични.

## 1. Въвеждащ текст — дълъг вариант (EN)

За екран след финала, преди избор на NG+. Тон: Ledger/присъда, без спойлер за финала.

> **The road ends. The ledger does not.**
>
> You walked the thorn country and the thorn country remembers every step — every debt paid, every debt dodged, every name you carried out of the dark. That memory does not fade. It sharpens.
>
> Begin again, and the road will be the same road, walked by a harder traveller. The thorns will know your name this time. So will everything hiding behind them.
>
> What you earned, you keep. What you were promised, you must earn again. And somewhere past the last page, things that were only rumours will be waiting to see if you came back for them.
>
> **New Game+** is not a second chance. It is a second reading — of a book that reads you back.

## 2. Въвеждащ текст — кратък вариант (EN)

За бутон/карта в менюто за избор на герой, където дългият текст не се събира.

> **New Game+** — Begin the road again with your hero, gear and hard-won strength intact. The world resets; its memory of you does not. Enemies, rewards and old rumours all grow sharper. {cycle_label}

`{cycle_label}` — плейсхолдър за „Cycle {n}" / „NG+{n}"; форматът е ЧЕРНОВА ЗА ОДОБРЕНИЕ.

## 3. Екран „какво се променя / какво се запазва" (EN, UI текст)

Заглавие и подзаглавие:

> **Before you begin again**
> Read this page. The ledger will hold you to it.

### What carries over (предложение — чака одобрение от задача 39)

| UI ред (EN) | Бележка (BG) |
|---|---|
| Your hero: level, skills and attributes | Ниво/скилове се запазват; ако дизайнът реже ниво, редът се пренаписва. |
| Equipped gear and inventory | Вкл. unique/set предмети; quest предмети — виж „resets". |
| Gold and fragments | Фрагмент-валутата е одобрена 22.12; тавани/анти-фарм са задача 4. |
| Mercenaries who survived | Само живите; лоялността е задача 22 — текстът не обещава запазване на лоялност. |
| Achievements and memorial | Мемориалът на падналите (задача 17) не се трие от NG+. |
| Accessibility and display settings | Достъпност опциите са одобрени 22.12; никога не се нулират от NG+. |
| Your chosen seed — or a new one | Seed изборът е одобрен 22.12; UI пита: същия seed или нов. |

### What resets (предложение)

| UI ред (EN) | Бележка (BG) |
|---|---|
| Story and quest progress | Act 1 отново е 11 главни + 13 странични; нищо не се добавя/маха от NG+ текста. |
| Quest items and keys | За да не се чупят тригери; изключенията, ако има, се изброяват поименно от задача 39. |
| Faction standing and debts | Ledger/фракции са задачи 21/23; нулирането е предложение, не факт. |
| Map exploration and opened doors | Скритите зони се затварят отново; слуховете (задача 117) остават верни. |
| Shop stock and prices | Цените може да скалират с цикъла — числото е плейсхолдър, не обещание. |

### What grows sharper (предложение, всички числа = ЧЕРНОВА ЗА ОДОБРЕНИЕ)

| UI ред (EN) | Бележка (BG) |
|---|---|
| Enemies hit harder and endure longer — cycle {n}: {enemy_scaling} | Без конкретен процент в текста; UI вкарва стойността от дизайна. |
| Rewards grow with the danger — cycle {n}: {reward_scaling} | Вкл. злато от Act 1 мисии (одобрено 22.12) и фрагменти. |
| Old rumours may finally answer | Връзка със задача 117/38; не обещава конкретен бос. |
| New rewards for old roads: {ngplus_rewards} | Списъкът идва от задача 39; тук не се измислят предмети. |

## 4. Предупреждения и потвърждение (EN)

Основно предупреждение (показва се винаги, не се скрива с „don't show again" при първи NG+):

> **This cannot be undone for this hero.**
> Starting New Game+ closes the current journey. Quest progress, faction standing and debts will reset as listed above. Your hero, gear and wealth carry over. If you are not ready, walk away — the road will wait.

Диалог за потвърждение:

> **Begin New Game+ {cycle_label}?**
> [Begin again] [Not yet]

Допълнителни предупреждения по режим (показват се само когато са приложими):

- Hardcore: > **Hardcore remains hardcore.** Death in New Game+ is still final, and the memorial will record the killer, the place and the cycle. There is no softer road back.
  - (Смъртта записва убиеца — одобрено 22.12; мемориалът е задача 17.)
- Solo: > **Solo remains solo.** No mercenaries will answer in the new cycle, however sharp the road becomes.
- Speedrun: > **The clock resets. Your best does not.** A New Game+ run is timed separately; your previous personal best is kept and shown beside the new splits.
- Seed: > **Same seed, same road — sharper thorns.** Or choose a new seed and let the road forget its shape. Either way, it will not forget you.
- Незавършени странични мисии: > **Unfinished business will be left behind.** {open_quests} open quest(s) will reset without reward. Finish them first, or let the ledger close the page.
  - `{open_quests}` е плейсхолдър; текстът не измисля брой.

## 5. Кратки реплики (EN)

### Системни (UI/loading, само в NG+)

1. "Cycle {n}. The thorns have read your file."
2. "The ledger opens at the first page. Your name is already written in the margin."
3. "Same road. Sharper welcome."
4. "What was a rumour is now an appointment." (само ако задача 38/117 го потвърди)
5. "Your debts reset. Your reputation for paying them does not." (само ако Ledger нулирането се одобри)

### NPC поздрави в NG+ (първа среща в нов цикъл)

6. Innkeeper: "Back again? Funny — I had a dream about you. You were taller. And the bill was already paid."
7. Blacksmith: "That gear's seen the end of the road, friend. Whatever you're walking into this time, walk in *maintained*."
8. Guard: "Papers. …Huh. Says here you've already been through. Twice. Move along, whatever you are."
9. Merchant: "For you? Prices are prices. But between us — the ugly fragments are worth more this time around. Don't ask why."
10. Priest: "The candles lean toward you now. They didn't, before. Whatever follows you, it follows *closely*."

### Наемник реплики в NG+

11. "You came back. Either you're brave, or the road owes you money. Either way, I'm in."
12. "Last cycle I buried friends on this road. This cycle, we walk it *armed*."
13. "Same thorns, sharper teeth. My price just went up — call it hazard pay for your reputation."
    - (Цената/заплатата е дизайн от задачи 11/22; репликата не задава число.)

### Death screen добавка за NG+ (една линия, под убиеца)

14. "Cycle {n} ends here. The killer's name is written down. So is yours."
    - Съвместимо с решението „смъртта записва убиеца" (22.12); не замества death текстовете от пакет 7.

## 6. Правила за употреба (предложение)

1. Дългият въвеждащ текст се показва веднъж на герой, при първо отключване на NG+; при следващи цикли се показва краткият вариант + екранът на промените.
2. Екранът „какво се променя/запазва" се показва при всеки NG+ старт, защото съдържанието зависи от режим/seed/отворени мисии.
3. Нито един NG+ текст не обещава конкретно число, предмет или бос — всичко променливо е плейсхолдър от дизайна (задача 39).
4. NG+ текстове не се използват в маркетинг/store описания, докато екипът не потвърди, че NG+ е имплементиран; тук са само чернови за играта.
5. Ако задача 39 реши друго запазване/нулиране, таблиците в §3 се пренаписват ред по ред, а тонът и предупрежденията остават.

## 7. Честна бележка за състоянието

- NG+ дизайнът (задача 39) не е видян от автора на този файл; възможно е разминаване в запазване/скалиране/награди, което се оправя след сверка.
- Препратките към NG+ в по-старите одити (цикли, множител в трудността) не са доказателство за достъпна функция и тук не се твърди такова нещо.
- Act 1 числата (11 главни + 13 странични) и решенията от 22.12 (фрагменти, seed, режими, смърт записва убиеца, достъпност) са спазени; всичко извън тях е ЧЕРНОВА ЗА ОДОБРЕНИЕ.
