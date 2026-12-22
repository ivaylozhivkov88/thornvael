# Thornvael пакет 9, задача 104 — NG+ маркетинг текстове

- Дата: 2026-12-22
- HEAD: 9d1896a (само за контекста от предишните одити; NG+ тук е дизайн, не проверена функция)
- Статус: ЧЕРНОВА ЗА ОДОБРЕНИЕ. Нищо не е публикувано и нищо не е вкарано в играта. Без линк към играта, без твърдение, че играта/NG+ са играеми, публикувани или достъпни сега. Без GitHub/push, пароли, лични данни, платено Patreon съдържание. Всички числа са плейсхолдъри `{...}` / ЧЕРНОВА ЗА ОДОБРЕНИЕ.

## Направено / Липсва / Чака решение (най-отгоре)

**Направено:**
- NG+ маркетинг текстове за **външна** употреба: store bullet и абзац, 10 социални поста, press kit абзац, трейлър реплики, FAQ отговори, сравнителна таблица „първо минаване / NG+“ с плейсхолдъри, и gate условие за публикуване. Това е следващото ниво спрямо пакет8-118 (виж §1).
- Всички променливи стойности са плейсхолдъри: `{cycle_label}`, `{enemy_scaling}`, `{reward_scaling}`, `{ngplus_rewards}`, `{unlock_point}` — маркетингът не измисля проценти, награди или точка на отключване.
- Взаимодействието с режимите hardcore/solo/speedrun и seed избора (решения 9/9 ДА, не се пререшават) е отразено без нови правила: маркетингът казва само, че режимите остават себе си в NG+, точните правила са на спецификацията пакет9-029.
- Act 1 числата са честни и непроменени: **11 главни + 13 странични куеста**; NG+ не добавя и не маха куестове в текста.

**Липсва (честно):**
- NG+ е **проектиран, не имплементиран** (спецификация пакет9-029, баланс пакет9-081). Нито един текст тук не бива да се публикува преди gate-а в §7.
- Не е сверено ред по ред с пакет9-029 какво точно се запазва/нулира; таблицата в §5 е маркетингова рамка с плейсхолдъри, не обещание. Ако спецификацията реши друго, редовете се пренаписват, не се публикуват на сляпо.
- Няма числа за скалиране/награди и текстът съзнателно не ги измисля; препратките към NG+ цикли/множител в стари одити не са доказателство за достъпна функция.

**Чака решение:**
- Точка на отключване `{unlock_point}` (след финал на кампанията или по-рано) — маркетингът я показва само след решение на екипа.
- Дали броят на циклите има таван и дали таванът се казва публично (тук не се казва).
- Дали hardcore герой влиза в NG+ — докато няма решение, маркетингът не го обещава поименно (виж FAQ).
- Тон: „второ четене“ (литературен, от пакет8-118) срещу „същият път, по-остри тръни“ (къс, за социални мрежи) — по-долу има и двата, екипът избира водещия.

## 1. Разлика спрямо пакет8-118 (следващо ниво, не повторение)

| | Пакет8-118 | Пакет9-104 (тази чернова) |
|---|---|---|
| Къде живее текстът | Вътре в играта: въвеждащ екран, „какво се запазва/нулира“, предупреждения, NPC реплики | Вън: store, социални постове, press kit, трейлър, FAQ |
| Изрично правило там | „NG+ текстове не се използват в маркетинг/store, докато екипът не потвърди имплементация“ | Това правило се спазва чрез gate §7; текстовете се пишат предварително, публикуват се след потвърждение |
| Числа | Плейсхолдъри `{cycle_label}`, `{enemy_scaling}` и др. в UI | Същите плейсхолдъри, пренесени в маркетинга; нито едно число не е „запълнено“ тук |
| Повторение | — | Въвеждащият текст и UI таблиците от 118 не се копират; ползва се само темата (книгата помни, второ четене) |

## 2. Store текстове (EN, gated §7)

**Bullet (за вариант B на пакет9-096):**

> - **New Game+:** begin the road again with the hero you built — the world resets, its memory of you does not {cycle_label}.

**Абзац (дълго описание, след имплементация):**

> When the road ends, the ledger does not. New Game+ deals Thornvael again: your hero, gear and hard-won strength carry over, while the story, the towns and your debts reset to the first page. Enemies and rewards grow sharper with every cycle {enemy_scaling} {reward_scaling}, old rumours may finally answer, and the road you thought you knew reads differently the second time — because this time, it has read you first.

Бележка: изречението за слуховете се публикува само ако дизайнът на тайните босове (пакет9-028) потвърди връзка с NG+; без имена, актове и условия (ограниченията от пакет9-103 важат и тук).

## 3. Социални постове (EN, 10, gated §7)

1. > The road ends. The ledger does not. New Game+ is a second reading of a book that reads you back.
2. > Same thorns. Sharper welcome. Bring the hero you built; the world will bring its memory of you.
3. > You kept the gear. You kept the scars. The towns kept the receipts.
4. > Cycle {n}: the innkeeper swears they have never met you. The bill disagrees.
5. > Hardcore stays hardcore. Solo stays solo. The clock resets; your best does not. New Game+ changes the terms, not the bargain.
6. > Same seed, same road, sharper thorns — or a new seed and a road that forgets its shape. Either way, it will not forget you.
7. > What you earned, you keep. What you were promised, you earn again.
8. > The first time, you learned the road. The second time, the road has learned you.
9. > Debts reset. Reputations do not. Choose your second first impression carefully.
10. > New Game+ is not a second chance. It is a second reading.

Бележки (BG): №5/№6 отразяват режимите и seed от решенията 9/9, без нови правила и без leaderboard/online обещания. №4 ползва плейсхолдър за цикъла. Нито един пост не казва дата, „скоро“ или че функцията е достъпна.

## 4. Press kit и трейлър (EN, gated §7)

**Press kit абзац:**

> Thornvael's design includes New Game+: after {unlock_point}, players can begin again with their hero, equipment and wealth intact while story progress, faction standing and debts reset. Enemy and reward scaling increase per cycle {enemy_scaling} {reward_scaling}, and the mode rules a player chose — Hardcore, Solo, Speedrun, a chosen seed — carry into the new cycle unchanged in spirit. [Editorial note, not for publication: design intent only; send once NG+ is implemented and verified in a build that can be shown. Exact carry-over/reset lists come from the design spec, not from this paragraph.]

**Трейлър реплики (voiceover/текст на екран):**

1. > "You walked the road once." *(pause)* "It remembers."
2. > "Keep the sword. Keep the name. Everything else goes back to page one."
3. > "The thorns have read your file."
4. > "Begin again — sharper."

## 5. Сравнителна таблица за маркетинг/FAQ (плейсхолдъри, ЧЕРНОВА ЗА ОДОБРЕНИЕ)

| | Първо минаване | New Game+ {cycle_label} |
|---|---|---|
| Герой, ниво, умения | От нулата | Запазват се {carry_over_hero} |
| Екипировка и инвентар | Събира се по пътя | Запазват се {carry_over_gear} |
| Злато и фрагменти | Печелят се | Запазват се {carry_over_wealth} |
| История и куестове | Act 1: 11 главни + 13 странични | Нулират се; Act 1 отново е 11 + 13 |
| Фракции и дългове | Изграждат се | Нулират се {reset_standing} |
| Врагове | Базова скала | По-остри: {enemy_scaling} |
| Награди | Базови | Растат с опасността: {reward_scaling}; нови: {ngplus_rewards} |
| Режими/seed | Избор при създаване | Остават в сила; seed: същият или нов {seed_rule} |
| Достъпност/настройки | Избор на играча | Никога не се нулират от NG+ |

Всеки ред се публикува само след потвърждение от спецификацията пакет9-029 и баланс пакет9-081; ред без потвърждение отпада от публичната таблица, не се „омекотява“ с думи.

## 6. FAQ отговори (EN, gated §7)

**Q: What carries over into New Game+?**
> Your hero, your gear and what you earned — the short version. The full list is shown in game before you commit, because the ledger holds you to it. [Пълен списък само от пакет9-029.]

**Q: How much harder is it?**
> Sharper every cycle — enemies endure more and hit harder, and rewards grow with the danger {enemy_scaling} {reward_scaling}. Exact numbers belong in the game, where you can read them before you sign.

**Q: When does New Game+ unlock?**
> {unlock_point} — and not before you are ready. The road will wait. [Не се публикува, докато точката не е решена.]

**Q: Can a Hardcore / Solo / Speedrun hero enter New Game+?**
> The bargain you chose stays the bargain: Hardcore remains one life, Solo remains alone, Speedrun keeps your best and resets the clock. [Публикува се само за режимите, за които спецификацията потвърди NG+ вход; за останалите отговорът е „the ledger declines to comment“, не обещание.]

**Q: Same seed or new seed?**
> Your choice at the start of the cycle: the same road, sharper — or a new deal entirely. Either way, the road remembers you.

**Q: Is there a cycle limit / leaderboard?**
> Cycles are yours; records are local. No leaderboard is promised, because none is designed. [Ако дизайнът се промени, отговорът се пренаписва преди публикуване.]

## 7. Условие за публикуване (gate)

Нито един текст от §2–§6 не се публикува, докато:

1. NG+ е имплементиран по пакет9-029 и проверен в build, който екипът е видял (вкл. запазване/нулиране ред по ред срещу §5).
2. Плейсхолдърите са заменени с одобрени стойности от баланс пакет9-081 или изреченията с тях са махнати — плейсхолдър никога не се публикува.
3. Точката на отключване и входът по режими са решени; FAQ отговорите съвпадат с решението.
4. Няма линк към играта и няма твърдение за играемост/публикуване, освен ако екипът не го одобри отделно за конкретната публикация.
5. Тайни босове, ако се споменават, са само като слух/тема — без имена, актове, условия и без подсказка около Gorrathul (пакет9-103).

## 8. Какво съзнателно НЕ е в текстовете

- Проценти/множители за скалиране, списък на NG+ награди/предмети, таван на циклите, точка на отключване като факт — всичко е плейсхолдър ЧЕРНОВА ЗА ОДОБРЕНИЕ.
- Дата, „скоро“, DLC/платено съдържание, leaderboard, online класации, cloud saves.
- Нови правила за режимите/seed извън решенията 9/9; маркетингът не пререшава дизайна.
- Имена на босове/места извън вече използваните; нови собствени имена няма.

## 9. Бележки за одобрение

- Формулировките са ЧЕРНОВА ЗА ОДОБРЕНИЕ; темата „второ четене / книгата помни“ е наследена от пакет8-118, за да звучат вътрешноигровият и външният текст като една игра.
- Ако балансът (пакет9-081) даде числа, които екипът иска публично, те влизат първо в FAQ §6 и таблицата §5, после в постовете — не обратното.
