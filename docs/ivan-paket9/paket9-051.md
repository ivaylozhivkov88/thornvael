# Thornvael — пакет 9, задача 51: Диалози Ledger колектори — 20 сцени (следващо ниво)

- **Дата:** 2026-12-22
- **HEAD:** 9d1896a — честно: това е текстова чернова, НЕ е взета от repo/данните на този HEAD; Ledger системата не се твърди за съществуваща в играта.
- **Направено:** точно 20 номерирани сцени (51-01 – 51-20), всяка с контекст, реплики и избор/изход.
- **Липсва:** нищо от поисканата бройка. Не е проверено в игра/live; няма UI поток, тригери в код или баланс.
- **Чака решение:** одобрение на всички имена/суми/срокове/етапи на просрочване; дали изборите са UI бутони или само реплики; последици от всеки изход.
- **Разлика спрямо пакет 8 (paket8-069):** там бяха 20 отделни диалога по тон на колектора (учтив, бюрократ, заплашителен…). Тук е следващо ниво: сцени по **етап на просрочване и събитие** — преди срок, в деня, след срок, запор/гарант/продаден дълг/оспорване/погасяване — с избор и изход за играча. Реплики от paket8-069 не се повтарят.
- **Маркировка:** всички имена, суми, срокове и етапи са **ЧЕРНОВА ЗА ОДОБРЕНИЕ**. Докладът е на български, игровите текстове — на английски.
- **Термини (paket8-098):** валутата от фрагменти е `Fragments`/`Fragment`, не shard (shard = проектил/осколка); златото е `gold`; Act 1 = 11 главни + 13 странични куеста; решенията 9/9 ДА не се пререшават тук. Нищо не се публикува и не се вкарва в играта.

---

## Сцени по етап на просрочване (20)

### Сцена 51-01 — Напомняне преди срока [ЧЕРНОВА име: Collector Liss]
- **Контекст:** [ЧЕРНОВА: 2 дни преди падеж]; първи контакт, без просрочване.
- Collector: "A courtesy visit, nothing more. Your page is still clean."
- Collector: "[ЧЕРНОВА: 90 gold] falls due in [ЧЕРНОВА: two days]. Pay early and the Ledger writes 'reliable' beside your name."
- Collector: "Reliable names borrow cheaper. Remember that when you need us again."
- **Избор/изход:** [Pay now] / [Pay later] / [Ask about a smaller loan] — изход без наказание.

### Сцена 51-02 — Денят на падежа [ЧЕРНОВА име: Collector Marr]
- **Контекст:** падеж днес, в града, до дъската с обяви.
- Collector: "Today is the day your signature grows up."
- Collector: "[ЧЕРНОВА: 120 gold], by [ЧЕРНОВА: nightfall]. After that it is no longer a debt. It is a delay, and delays have their own price."
- **Избор/изход:** [Pay in full] / [Pay part] / [Ask for one day] — отказът стартира етап „просрочен“ [ЧЕРНОВА].

### Сцена 51-03 — Първи ден просрочване [ЧЕРНОВА име: Collector Tomas]
- **Контекст:** [ЧЕРНОВА: 1 ден след падеж]; мек тон, проверка дали е грешка.
- Collector: "I am hoping this is a misunderstanding. Misunderstandings are my favourite kind of debt — they end quickly."
- Collector: "You are [ЧЕРНОВА: one day] late on [ЧЕРНОВА: 75 gold]. Tell me it was the road, the weather, anything but a decision."
- **Избор/изход:** [Pay + late fee — ЧЕРНОВА] / [Explain and ask for grace] / [Refuse] — обяснението може да спре лихвата веднъж [ЧЕРНОВА].

### Сцена 51-04 — Лихвата се начислява [ЧЕРНОВА име: Clerk-Collector Ansel]
- **Контекст:** второ просрочване; показва се сметката ред по ред.
- Collector: "Principal: [ЧЕРНОВА: 100 gold]. Late charge: [ЧЕРНОВА: 10 gold]. My visit: regrettably also billable."
- Collector: "Every [ЧЕРНОВА: three days] of silence adds another line. I do not write these lines. Your absence does."
- **Избор/изход:** [Pay all] / [Pay principal only] / [Dispute the charge] — спорът отваря сцена 51-13.

### Сцена 51-05 — Частично плащане, остатък [ЧЕРНОВА име: Collector Ilya]
- **Контекст:** играчът е платил част; остатъкът е малък, но срокът изтича.
- Collector: "Half a debt paid is half a promise kept. The Ledger applauds with one hand."
- Collector: "[ЧЕРНОВА: 35 gold] remains. Clear it by [ЧЕРНОВА: tomorrow] and I will stamp this page 'settled', not 'settled eventually'."
- **Избор/изход:** [Clear the rest] / [Ask to split again] — второ разделяне е по-скъпо [ЧЕРНОВА].

### Сцена 51-06 — Кредитът в магазините е замразен [ЧЕРНОВА име: Collector Vane]
- **Контекст:** търговец отказва продажба на вересия; колекторът се появява след това.
- Collector: "You felt that, did you not? A door closing politely."
- Collector: "Until your page clears, no shop in this town sells to you on trust. Coin still works. Trust is what you spent."
- **Избор/изход:** [Pay to unfreeze credit] / [Accept coin-only trade] — замразяването е последица-чернова, чака одобрение.

### Сцена 51-07 — Гарантът е потърсен [ЧЕРНОВА име: Collector Old Bren]
- **Контекст:** дълг с гарант [ЧЕРНОВА лице]; гарантът вече е платил част.
- Collector: "Your friend paid [ЧЕРНОВА: 40 gold] of your debt this morning. Quietly. Without telling you."
- Collector: "That is either love or shame. Either way, you now owe two people, and only one of us writes it down."
- **Избор/изход:** [Repay the guarantor first] / [Pay the Ledger first] / [Thank them in person] — изборът мени отношения, не само числа [ЧЕРНОВА].

### Сцена 51-08 — Предмет като залог [ЧЕРНОВА име: Collector Harrow]
- **Контекст:** играчът няма злато; предлага се залог вместо плащане.
- Collector: "No coin? Then we talk about things. That blade, for instance. It has a price even when you do not."
- Collector: "Leave it with us for [ЧЕРНОВА: seven days]. Pay, and it returns oiled. Fail, and it finds a new hand."
- **Избор/изход:** [Pawn an item] / [Refuse and take the late charge] — кои предмети могат да са залог чака решение.

### Сцена 51-09 — Работа срещу дълг, втори етап [ЧЕРНОВА име: Collector Rook]
- **Контекст:** предишна поръчка срещу дълг е изпълнена наполовина.
- Collector: "The errand is half done, so half your debt is half forgiven. Arithmetic is cruel that way."
- Collector: "Finish it, and we are square. Walk away, and the whole sum returns — with interest for the entertainment."
- **Избор/изход:** [Finish the errand] / [Pay the remainder in gold] / [Abandon both].

### Сцена 51-10 — Дългът е продаден на друг кредитор [ЧЕРНОВА име: Collector Sable]
- **Контекст:** нов, по-твърд кредитор е купил дълга; условията се променят.
- Collector: "Your debt changed hands last night. I paid less for it than you owe. That difference is my patience, and it is thin."
- Collector: "Old terms are dead. New terms: [ЧЕРНОВА: full sum in three days], or we discuss your equipment piece by piece."
- **Избор/изход:** [Accept new terms] / [Offer immediate part-payment] / [Refuse] — продажба на дълг е механика-чернова.

### Сцена 51-11 — Колектор съперник [ЧЕРНОВА имена: Collector Rook / Collector Marr]
- **Контекст:** двама колектори спорят чий е дългът; играчът може да използва спора.
- Rook: "He owes my page first. Yours is a copy, and a smudged one."
- Marr: "Then let the debtor choose which of us to disappoint. Choose carefully — one of us forgives interest."
- **Избор/изход:** [Pay Rook] / [Pay Marr] / [Pay neither while they argue] — третият изход печели време, но вдига и двата дълга [ЧЕРНОВА].

### Сцена 51-12 — Плащане във Fragments [ЧЕРНОВА име: Clerk-Collector Ansel]
- **Контекст:** играчът предлага Fragments вместо gold (валутата по paket8-098; не shard).
- Collector: "Fragments. Hmm. The Ledger accepts them, at a rate the Ledger chooses."
- Collector: "[ЧЕРНОВА: курс за одобрение] — and do not haggle. Fragments do not grow on thorns, whatever the songs say."
- **Избор/изход:** [Pay in Fragments] / [Pay in gold] / [Walk away] — курсът е изцяло чернова, без данни.

### Сцена 51-13 — Оспорване на подписа [ЧЕРНОВА име: Collector Lady Fen]
- **Контекст:** играчът твърди, че подписът/сумата е фалшива.
- Collector: "You claim this is not your hand. Very well. The Ledger adores a mystery it can bill for."
- Collector: "Bring proof — a witness, the courier, the true page — and the debt dies. Fail, and the fee for doubting joins the total."
- **Избор/изход:** [Investigate the forgery] / [Pay and drop it] — разследването е куест-чернова.

### Сцена 51-14 — Колекторът иска услуга, не злато [ЧЕРНОВА име: Collector Mother Quill]
- **Контекст:** дългът може да се изчисти с услуга за трето лице.
- Collector: "Coin is not the only ink, child. A widow on the mill road needs her roof mended before the rains."
- Collector: "Do that, and your page closes. The Ledger records kindness at face value, which is more than people do."
- **Избор/изход:** [Do the favour] / [Pay in gold instead] / [Refuse both].

### Сцена 51-15 — Заплатата на наемниците е под запор [ЧЕРНОВА име: Collector Brask]
- **Контекст:** просрочването засяга изплащането към наемници [ЧЕРНОВА връзка с лоялността].
- Collector: "Your mercenaries get paid through the town chest. Guess whose page the chest reads first."
- Collector: "Settle with us, or explain to armed people why their wages shrank. I know which conversation I would pick."
- **Избор/изход:** [Pay the Ledger] / [Pay mercenaries first and take the penalty] — връзката с лоялността чака решение.

### Сцена 51-16 — Публично обявяване на дълга [ЧЕРНОВА име: Collector Rook]
- **Контекст:** име на длъжника е закачено на дъската; репутационен натиск.
- Collector: "See your name up there? Between the lost dog and the well repairs. Fame at last."
- Collector: "Pay, and it comes down today. Wait, and by market day the whole town can recite your balance."
- **Избор/изход:** [Pay and remove the notice] / [Tear it down] / [Ignore it] — късането има последица-чернова.

### Сцена 51-17 — Последен срок преди принудително събиране [ЧЕРНОВА име: Collector Sable]
- **Контекст:** най-късен етап преди бой/конфискация [ЧЕРНОВА]; ясен ултиматум с изход.
- Collector: "At [ЧЕРНОВА: dawn] we stop asking. What we take then will not be chosen by you."
- Collector: "This is the last hour in which paying is still cheaper than refusing. Use it or lose it."
- **Избор/изход:** [Pay everything] / [Offer collateral] / [Refuse and face collection] — дали следва бой чака решение, тук не се твърди.

### Сцена 51-18 — Дълг на починал / наследник [ЧЕРНОВА име: Collector Tomas]
- **Контекст:** дългът е на друг човек; играчът е посочен като наследник/поръчител.
- Collector: "The man who signed is dead. The signature, unfortunately, is in excellent health."
- Collector: "You may pay it, dispute it, or find whoever truly inherited his strongbox. The Ledger is patient with all three."
- **Избор/изход:** [Pay the dead man's debt] / [Dispute it] / [Find the real heir].

### Сцена 51-19 — Опрощаване след услуга на града [ЧЕРНОВА име: Collector Liss]
- **Контекст:** играчът е помогнал на града; част от дълга се опрощава.
- Collector: "The council spoke for you. That almost never happens, so enjoy the sound."
- Collector: "[ЧЕРНОВА: half] of your page is forgiven. The rest remains, because even gratitude keeps books."
- **Избор/изход:** [Accept and pay the rest] / [Ask who spoke for you] — източникът на опрощаването е чернова.

### Сцена 51-20 — Пълно погасяване и чиста страница [ЧЕРНОВА име: Collector Vane]
- **Контекст:** дългът е изплатен изцяло след просрочване; затваряне на арката.
- Collector: "Paid. In full. Late, bruised, but paid."
- Collector: "Your page closes, and the next one starts blank. Try to keep it boring. Boring pages are the only ones nobody reads aloud."
- **Избор/изход:** [Take the stamped receipt] / [Ask about future credit] — разписката като предмет/запис е чернова.

---

## Бележки за употреба (чернова)

- Етапите тук (напомняне → падеж → просрочване → лихва → запор/публичност → принудително събиране → погасяване) са предложение за стълбица; точни дни/лихви няма в данните и всички числа са ЧЕРНОВА ЗА ОДОБРЕНИЕ.
- Fragments се ползва само като валута по paket8-098; shard не се ползва за валута никъде в този файл.
- Сцени 51-07/51-15/51-16 връзват дълга с гарант, наемници и репутация — тези връзки са чернови и не са потвърдени механики.
- Act 1 контекст, ако сцените се слагат там: 11 главни + 13 странични куеста; тук не се добавят куестове към тази бройка.
