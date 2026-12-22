# Thornvael пакет 7, задача 87 — Наемници реплики нови

- Дата: 2026-12-22
- HEAD: 9d1896a
- **Честно проверено:** пакет 7, задача 87 и твърдите правила; пакет 6 `ivan-mercenaries-extra.md` (16 допълнителни наемници-чернови с клас/произход/минало — те нямат реплики в предишните файлове), `ivan-mercenary-barks-expanded.md` (24-те по-ранни наемници вече имат по 6 реплики: combat/victory/wounded/town/boss/low HP) и по-ранните `ivan-mercenaries.md`, `ivan-mercenary-barks.md` (60 общи реплики по категории). Act 1 контекст: 11 главни + 13 странични куеста.
- **Честно НЕпроверено:** не е проверено в данните/кода дали играта има bark система, слотове или тригери за наемане/битка/ниско HP/смърт/победа, нито дали тези 16 наемници съществуват в данните — в източника те са изрично чернови, а runtime наемниците според същия източник са 4 безименни оферти с таван 1 наемник и без заплати/upkeep. Не е играно за тази задача, не е отварян repo. Дали наемниците имат каквато и да е фаза/механика за реплики в данните не е проверено — репликите по-долу са предложения.
- Статус: чернови за одобрение. Нищо не е публикувано, нищо не е вкарано в играта, без GitHub/push. Имената, класовете и произходът са чернови от пакет 6, не потвърдени факти от данните.

## Направено

Нови реплики за 16-те допълнителни наемници-чернови от пакет 6 (`ivan-mercenaries-extra.md`), защото 24-те по-ранни вече имат разширени реплики в пакет 6 и повторение не е правено. Всеки наемник: 5 ситуации × 2 реплики = 10 реплики; общо 16 наемници × 10 = 160 реплики. Ситуации: наемане, битка, ниско HP, смърт, победа. Репликите са на английски, както предишните bark файлове; гласът следва миналото/класа от черновата. Без обещания за заплати/upkeep, без втори наемник, без числа за механики; репликите за смърт не обещават нито перманентна смърт, нито съживяване — това е решение на екипа (виж „Чака решение“).

Бележка за употреба (предложение, не факт): ако репликите влязат, да се rate-limit-ват — в предишните файлове е отбелязан Hasted/aura текстови спам в битка; приоритет ниско HP/смърт над битка/победа, наемане само при наемане.

## Липсва

- Потвърждение дали 16-те наемници-чернови изобщо влизат в играта; без това репликите висят без носител.
- Проверка в данните/кода за bark слотове и тригери (наемане, ниско HP праг, смърт, победа) — не е правена за тази задача.
- Реплики за град/бос/отстъпление за тези 16 (24-те по-ранни имат town/boss; тук са само 5-те ситуации от задачата).
- Озвучаване/локализация — не е предмет на задачата.

## Чака решение

- Одобрение/корекция на имената, класовете, произхода и репликите.
- Дали смъртта на наемник е перманентна или има съживяване срещу злато (в предишен файл е записано съживяване срещу злато като контекст, тук не е потвърждавано от данни) — от това зависи дали репликите за смърт са последни думи или „падане“.
- Дали да има bark система и с какъв rate-limit/приоритет.
- Цени/условия за наемане в числа — тук няма числа, само реплики.

## Реплики (пълен текст)

### 1. Garrick Holt — Warrior, каменно село край стар път (чернова)
- **Наемане:**
  - "You need a shield that stays. Mine stays."
  - "Coin up front, and I stand where you point. Even if I argue first."
  - "Behind me! That's the whole arrangement!"
  - "Hold the road — roads are won by holding!"
- **Битка:**
  - "Shield's cracked and so am I. Don't waste either."
  - "I'm going down slow. Make it count for something."
- **Ниско HP:**
  - "Tell them the road... held..."
  - "One more step. Just... one..."
- **Смърт:**
  - "Road's clear. We walk it like we own it."
  - "Nobody fell behind my shield today. Good day."

### 2. Mira Solace — Mage, град с кула на заклинатели (чернова)
- **Наемане:**
  - "The school threw me out. Their loss is itemised — shall I read it?"
  - "Pay first. Curiosity is free; fire is not."
  - "Stand back. This spell was never approved, for good reason!"
  - "You wanted proof? Watch closely!"
- **Битка:**
  - "My hands are shaking. That's not part of the spell."
  - "If I faint, drag me somewhere with fewer witnesses."
- **Ниско HP:**
  - "Tell the tower... I was right..."
  - "It worked. Whatever it was... it worked..."
- **Смърт:**
  - "There. Put that in a textbook and sign my name."
  - "Expelled, unpaid by scholars, and still standing. Lovely."

### 3. Tobin Reed — Archer, ловджийско селище край блата (чернова)
- **Наемане:**
  - "Cheap, quiet, and I know where the mud eats boots."
  - "Hire me and I'll shoot what you point at. Probably first try."
  - "Through the reeds — I see you!"
  - "One arrow, one problem less!"
- **Битка:**
  - "I'm hit... mud's getting warm under me."
  - "Don't leave me in the marsh. It keeps things."
- **Ниско HP:**
  - "Tell Ma the cottage... nearly paid..."
  - "Should've stayed... in the reeds..."
- **Смърт:**
  - "Down it goes. Marsh rules: quiet wins."
  - "We live, and the cottage gets closer. Good."

### 4. Vera Kaine — Necromancer, изоставено гробищно градче (чернова)
- **Наемане:**
  - "I don't bargain. The dead taught me what things cost."
  - "Hire me, and don't ask who taught me."
  - "Rise. Work is work, even now."
  - "They feared me alive. Wait until they meet my company."
- **Битка:**
  - "Blood... mine, for once. Keep them off me."
  - "If I fall here, bury me shallow. I have habits."
- **Ниско HP:**
  - "At last... quiet company..."
  - "Don't mourn. Listen instead..."
- **Смърт:**
  - "Rest now. You've earned it twice."
  - "They're down. The living may applaud quietly."

### 5. Joren Pike — Warrior, рибарско пристанище (чернова)
- **Наемане:**
  - "I don't run from fires, orders, or much else. Ask my old captain."
  - "Young, cheap, and stubborn. Two of those are virtues."
  - "Pike forward! Nobody gets past!"
  - "Come on then — I was dismissed for less!"
- **Битка:**
  - "I'm bleeding but I'm not backing up. Someone decide for me."
  - "Knees... harbour knees. Hold me upright."
- **Ниско HP:**
  - "Didn't run... tell them... didn't run..."
  - "Second chance... spent well..."
- **Смърт:**
  - "We held! Someone write that down somewhere official!"
  - "Still standing, still hired. Best day in months."

### 6. Elowen Hart — Mage, стара дъбова гора (чернова)
- **Наемане:**
  - "At my age, curiosity is the only wage I still chase."
  - "Hire an old woman, dear. We notice what young eyes skip."
  - "Roots remember. So do I — duck!"
  - "Slowly, now. Old magic dislikes being hurried."
- **Битка:**
  - "Oh dear. That was meant for someone younger."
  - "Help me sit before I fall with dignity intact."
- **Ниско HP:**
  - "The oaks... will tell it..."
  - "Students... I outlived... enough..."
- **Смърт:**
  - "There we are. Tea would improve this considerably."
  - "Alive, and the forest approves. I can tell."

### 7. Sarka Venn — Archer, гранична крепост (чернова)
- **Наемане:**
  - "My fortress was sold. My aim wasn't."
  - "Wall-trained, road-tested. Price is fair and final."
  - "Range marked. Loosing!"
  - "From the wall to the wild — same shot!"
- **Битка:**
  - "Hit. Still shooting, but slower. Cover the gap."
  - "If I drop, take the crossbow. It's paid for."
- **Ниско HP:**
  - "The wall... held longer..."
  - "Sold once... not twice..."
- **Смърт:**
  - "Ground held. That's all a wall ever asks."
  - "Clean work. No one sold us out today."

### 8. Dorian Graves — Necromancer, потънал манастир (чернова)
- **Наемане:**
  - "The dead speak to me. The living mostly pay me to leave."
  - "Hire me, and the voices get quieter. Usually."
  - "Brothers, sisters — one more service."
  - "Peace is coming. Hold still for it."
- **Битка:**
  - "The voices are loud. That means I'm close."
  - "Pray if you like. I'll listen either way."
- **Ниско HP:**
  - "Silence... at last, silence..."
  - "Tell them... I heard them..."
- **Смърт:**
  - "Rest, all of you. Living included."
  - "Quiet again. Blessed, temporary quiet."

### 9. Hilda Brandt — Warrior, северно миньорско село (чернова)
- **Наемане:**
  - "Axe first, questions after. Price reflects both."
  - "I dug ore for years. Now I dig graves for other people's enemies."
  - "Open sky, open swing — move!"
  - "Mine-deep strength, surface temper!"
- **Битка:**
  - "That cut deep. Deeper than the mine, almost."
  - "Drag me out or prop me up. Choose fast."
- **Ниско HP:**
  - "Tell the mine... Hilda saw sky..."
  - "Axe... bury it standing..."
- **Смърт:**
  - "Down! Fresh air and victory — best shift ever."
  - "We live. Drinks taste better above ground."

### 10. Cassian Low — Mage, пазарен град на кръстопът (чернова)
- **Наемане:**
  - "Cheap, charming, and only mildly accused of fraud."
  - "Every spell guaranteed. Terms and conditions apply to survival."
  - "No refunds on this one!"
  - "Watch closely — no sleight of hand, I promise!"
- **Битка:**
  - "That was not in the brochure. Help."
  - "If I die, the fair owes me money. Collect it."
- **Ниско HP:**
  - "Tell them... the trick was real..."
  - "No refunds... even now..."
- **Смърт:**
  - "Ta-da! And not a single complaint filed."
  - "Victory, honestly earned. Mostly honestly."

### 11. Finn Orell — Archer, планински проход (чернова)
- **Наемане:**
  - "I know passes the maps gave up on."
  - "Hire me and the mountain argues with someone else."
  - "High ground, clear shot!"
  - "Wind's with me. You're not."
- **Битка:**
  - "Leg's gone numb. Mountain's claiming me early."
  - "Don't leave me on the pass. Weather finishes people."
- **Ниско HP:**
  - "The pass... keeps its guides..."
  - "Nearly home... nearly..."
- **Смърт:**
  - "Trail's clear. Mountain lets us pass today."
  - "We live. The peaks noticed, I think."

### 12. Livia Morne — Necromancer, крайречен град с чумен квартал (чернова)
- **Наемане:**
  - "I tended the dying nobody touched. Hiring me is easier."
  - "My gift isn't a curse. It's just badly timed, usually."
  - "Gently now — even this can be gentle."
  - "I know how bodies fail. Watch me prove it."
- **Битка:**
  - "I'm hurt. I know exactly how badly. That's worse."
  - "Hold my hand or hold them off. Either helps."
- **Ниско HP:**
  - "Tell them... someone stayed..."
  - "No one... dies alone... not now..."
- **Смърт:**
  - "It's over. Let me check who's still breathing."
  - "We live. That's the whole prayer, answered."

### 13. Rurik Dane — Warrior, изгоряло рицарско имение (чернова)
- **Наемане:**
  - "My house has no land. My sword has no equal. One of those matters."
  - "Hire the name, get the blade. Both are older than they look."
  - "For the house that was!"
  - "Stand and be measured!"
- **Битка:**
  - "Wounded... but a Dane does not kneel to pain."
  - "If I fall, the name falls with me. Prevent it."
- **Ниско HP:**
  - "The house... ends standing..."
  - "Bury the sword... with honour..."
- **Смърт:**
  - "Victory. The old name breathes another day."
  - "Well fought. Even my ancestors approve, probably."

### 14. Noor Haddad — Mage, южен оазисен град (чернова)
- **Наемане:**
  - "Sun and sand taught me. Your north is still teaching me."
  - "Pay in advance, and I'll show you southern weather."
  - "Feel the desert, northerner!"
  - "Light first — then fire!"
- **Битка:**
  - "Cold... your cold gets into wounds. Help me."
  - "My sun is setting early today."
- **Ниско HP:**
  - "Tell the caravan... Noor saw snow..."
  - "Sand... take me home..."
- **Смърт:**
  - "Bright and finished. The sun approves."
  - "We live, and the north is almost warm."

### 15. Petra Lusk — Archer, село край трънливи хълмове (чернова)
- **Наемане:**
  - "Fast bow, red scarf, fair price. Questions slow us down."
  - "Hire me before someone cheaper and slower does."
  - "Too slow!"
  - "Scarf's the last thing you'll see!"
- **Битка:**
  - "Hit — still faster than them, barely."
  - "Catch me if I sway. Don't make it a story."
- **Ниско HP:**
  - "Tell home... Petra ran far..."
  - "Scarf... keep it flying..."
- **Смърт:**
  - "Done and dusted. Money goes home tonight."
  - "We live! Race you to the tavern."

### 16. Emmerich Vane — Necromancer, аристократичен градски дом (чернова)
- **Наемане:**
  - "Expensive, particular, and worth every awkward silence."
  - "My family lost everything except taste. Hire accordingly."
  - "How vulgar. Allow me to end it elegantly."
  - "The dead have better manners than you."
- **Битка:**
  - "I am bleeding on excellent cloth. Intervene."
  - "If I must fall, somewhere clean, please."
- **Ниско HP:**
  - "The library... burn the good parts last..."
  - "Vane... ends... uncensored..."
- **Смърт:**
  - "Victory, with style. You're welcome."
  - "Alive, and still the best-dressed here."

## Проверка на броя

- Наемници: 16; ситуации на наемник: 5; реплики на ситуация: 2; общо реплики: 160.
- Дубли с `ivan-mercenary-barks.md` и `ivan-mercenary-barks-expanded.md`: няма умишлени повторения; тези 16 наемници нямат предишни реплики в проверените файлове.
