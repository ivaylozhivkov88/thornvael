# Thornvael — пакет 9, задача 52: Диалози наемници — лоялност, лични куестове (следващо ниво)

- **Дата:** 2026-12-22
- **HEAD:** 9d1896a — честно: текстова чернова, НЕ е взета от repo/данните на този HEAD; лоялността и личните куестове не се твърдят за съществуващи в играта.
- **Направено:** 12 номерирани пълни диалогови сцени (52-01 – 52-12): 4 архетипа × 3 етапа (въвеждане/признание → прогрес/избор → завършване или отказ).
- **Липсва:** нищо от поискания минимум 12. Няма канонични имена на наемници в данните — ползват се архетипи и слотове; не е проверено в игра/live.
- **Чака решение:** кои наемници/архетипи са реални, прагове на лоялност, награди-черти, дали отказът затваря куеста за акта.
- **Разлика спрямо пакет 8:** paket8-070 даде 40 единични реплики по състояние на лоялността (растеж/закъсняла заплата/предупреждение/дезертиране/завръщане), а paket8-022 проектира структурата на личния куест (3 етапа, архетипи, прагове) без диалогови текстове. Тук за първи път има **пълни сцени с разклонения** по тази структура; реплики от paket8-070 не се повтарят.
- **Маркировка:** имена/слотове, прагове и награди са **ЧЕРНОВА ЗА ОДОБРЕНИЕ**. Доклад на български, игрови текстове на английски.
- **Термини (paket8-098):** Solo = режим без наемници (одобрено 22.12, не се пререшава); Fragments е валутата от фрагменти, не shard; Act 1 = 11 главни + 13 странични куеста. Нищо не се публикува и не се вкарва в играта.

## Прагове на лоялност (чернова, от paket8-022 §6.1)

| Етап | Отключване [ЧЕРНОВА] | Сцени тук |
|---|---|---|
| 1. Признание | Лоялност ≥ 40 и поне 5 платежни цикъла заедно | 52-01, 52-04, 52-07, 52-10 |
| 2. Пътят | Етап 1 завършен | 52-02, 52-05, 52-08, 52-11 |
| 3. Развръзка | Етап 2 завършен; лоялност до минимум 80 при добър изход [ЧЕРНОВА] | 52-03, 52-06, 52-09, 52-12 |

Лоялност 0–100, старт 20 и морал 0–100 са черновите от paket8-022 §2 и тук не се променят без одобрение. Наградите са характер/черта, не сила (paket8-022 §6.2).

---

## Архетип А — Длъжникът [ЧЕРНОВА]

### Сцена 52-01 — Признание: колекторите го търсят
- **Контекст:** град, след изплатена навреме заплата; лоялност ≥ 40 [ЧЕРНОВА].
- Mercenary: "Captain. A word that is not about the next fight."
- Mercenary: "I owe [ЧЕРНОВА: a name] more than I earn. The Ledger collectors know my face now, and soon they will know yours by association."
- Mercenary: "I am not asking you to pay it. I am asking you not to learn it from them first."
- **Избор:** [Tell me the whole sum] / [We will deal with it together] / [Your debt, your problem] — третият отговор отлага куеста, без да чупи лоялността [ЧЕРНОВА].

### Сцена 52-02 — Пътят: среща с колектора
- **Контекст:** [ЧЕРНОВА място]; колекторът чака наемника, не героя.
- Collector [ЧЕРНОВА]: "Your soldier's page is overdue. Soldiers make poor collateral, but excellent examples."
- Mercenary: "Say the word, Captain, and I will settle this the loud way. Or let me hear what quiet costs."
- **Избор:** [Pay the debt from party gold] / [Fight the collectors] / [Negotiate an errand instead] / [Walk away] — отказът затваря куеста за този акт [ЧЕРНОВА, по paket8-022].

### Сцена 52-03 — Развръзка: чиста страница или белег
- **Контекст:** град, вечерта след развръзката.
- Mercenary (дългът е платен/отработен): "First night in years nobody owns a piece of my sleep. I do not know how to thank you, so I will just stay."
- Mercenary (бой с колекторите): "We won. The page is ash. But ash has a way of being remembered — watch your back as I watch yours."
- Mercenary (отказ): "Understood. It was my debt. I will carry it, and I will still carry your banner. Just… slower."
- **Изход/награда-чернова:** черта „не дезертира при първия ултиматум“ или заплата −10% [ЧЕРНОВА, paket8-022 §6.3]; при отказ — без черта, куестът се затваря за акта.

## Архетип Б — Изгубеният предмет [ЧЕРНОВА]

### Сцена 52-04 — Признание: какво е останало назад
- **Контекст:** лагер, след битка; наемникът чисти оръжие, което не е негово.
- Mercenary: "This blade is borrowed. Mine — my [ЧЕРНОВА: family blade / token / instrument] — is still in [ЧЕРНОВА: a place we fled]."
- Mercenary: "It is worth nothing to a merchant. That is exactly why I cannot stop thinking about it."
- **Избор:** [We go back for it] / [Tell me what happened there] / [Things are replaceable] — последният отговор сваля морал [ЧЕРНОВА], но не затваря куеста веднага.

### Сцена 52-05 — Пътят: предметът е намерен, но не е безстопанствен
- **Контекст:** [ЧЕРНОВА място]; предметът е у друг човек/в руини с пазач.
- Mercenary: "There. That is mine. And that, unfortunately, is the person who thinks it is theirs now."
- Stranger [ЧЕРНОВА]: "Found it fair, kept it safe. Safety has a price, friend."
- **Избор:** [Pay the finder] / [Take it by force] / [Let the mercenary speak] / [Leave it] — говоренето може да разкрие обща история [ЧЕРНОВА].

### Сцена 52-06 — Развръзка: върнат, продаден или оставен
- **Контекст:** лагер, същата вечер.
- Mercenary (върнат): "It fits my hand like the years were a rumour. Whatever comes next, Captain, I am in it."
- Mercenary (продаден от играча): "You sold it. For coin we did not need. I will finish this contract. Do not ask for another."
- Mercenary (оставен по негов избор): "Let it stay buried. Some things are anchors, not heirlooms. Thank you for letting me choose."
- **Изход/награда-чернова:** морал бонус след boss [ЧЕРНОВА]; продажбата = лоялност −30 и край на куеста [ЧЕРНОВА, paket8-022 §6.3].

## Архетип В — Кръвната чест [ЧЕРНОВА]

### Сцена 52-07 — Признание: името, което не ползва
- **Контекст:** град, наемникът чува собственото си фамилно име от глашатай/обява.
- Mercenary: "That name on the board — it was mine, once. [ЧЕРНОВА: a person] made sure it means 'coward' now."
- Mercenary: "I did not run. But a lie repeated in three towns outruns the truth every time."
- **Избор:** [Who spread it?] / [We clear your name] / [Names do not stop blades].

### Сцена 52-08 — Пътят: лицето е намерено
- **Контекст:** [ЧЕРНОВА място]; публично място, свидетели.
- Accuser [ЧЕРНОВА]: "Still alive? The story said you ran. Stories are usually right about people like you."
- Mercenary: "Captain. Whatever you decide, decide it where everyone can hear. That is the whole point."
- **Избор:** [Demand a duel] / [Present the proof] / [Forgive publicly] / [Walk away] — всеки изход има различна сцена 52-09.

### Сцена 52-09 — Развръзка: дуел, прошка или мълчание
- **Контекст:** град, следващата сутрин.
- Mercenary (дуел): "The scar will itch when it rains. Fair trade for a name that no longer itches every day."
- Mercenary (прошка/доказателство): "You cleared it without blood. I did not know that was a weapon. Teach me sometime."
- Mercenary (отказ): "So the story stands. Fine. I will just have to outlive it — preferably in your company, if you will still have me."
- **Изход/награда-чернова:** отключени градски реплики/разговори; дуелът дава белег (козметика), прошката +лоялност [ЧЕРНОВА, paket8-022 §6.3].

## Архетип Г — Последният договор [ЧЕРНОВА]

### Сцена 52-10 — Признание: иска да се пенсионира
- **Контекст:** град, след завършен акт/голяма битка; най-висока лоялност от четирите [ЧЕРНОВА праг].
- Mercenary: "I have buried two captains and outlived three banners. I would like to outlive the fourth — mine."
- Mercenary: "One more act, Captain, then I am done. Unless you can give me a reason that is not coin."
- **Избор:** [You have earned your rest] / [Stay — name your terms] / [Decide after the next fight].

### Сцена 52-11 — Пътят: последната задача
- **Контекст:** [ЧЕРНОВА място]; задача, която наемникът иска да завърши преди да си тръгне (дълг на чест, спасение, сбогуване).
- Mercenary: "There is one thing I will not leave unfinished. Help me close it, and whatever I decide after, I decide clean."
- **Избор:** [Help them finish it] / [Offer a retirement sum — ЧЕРНОВА] / [Refuse — the company needs you] — отказът без помощ сваля лоялност [ЧЕРНОВА].

### Сцена 52-12 — Развръзка: остава или си тръгва с почести
- **Контекст:** град, на портата/в кръчмата; цялата група присъства.
- Mercenary (остава): "Terms accepted, Captain. You bought the rest of my sword arm — and, annoyingly, the rest of me with it."
- Mercenary (тръгва): "No tears. I left you my spare whetstone and every lesson I had. Spend both well."
- Mercenary (отказ от играча по-рано): "Then this is goodbye at a worse hour than it had to be. Pay the others on time, Captain. That is my last order to you."
- **Изход/награда-чернова:** ако остане — лоялност 100, заплата +10% [ЧЕРНОВА, paket8-022 §6.3]; ако тръгне — мемориална бележка в journal-а, без наказание.

---

## Бележки за употреба (чернова)

- Всеки наемник има един личен куест за цялата игра; уволнение/повторен наем не рестартира етапите (paket8-022 §6.2) — сцените са писани за този модел.
- В Solo режим (без наемници) тези сцени не се показват; това следва от одобреното решение, не е ново предложение.
- Ако наемникът умре перманентно по средата, куестът се затваря с мемориална бележка (paket8-022 §6.2); смъртта записва убиеца (решение 9/9).
- Слотове [ЧЕРНОВА: …] се заменят само след одобрение на конкретни наемници/места/предмети.
