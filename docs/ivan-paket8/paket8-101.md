# Thornvael пакет 8, задача 101: Patreon devlog — решения 9/9 (3 чернови)

- Дата: 2026-12-22
- HEAD: 9d1896a (игрови факти, където са цитирани)
- Статус: чернови за одобрение. Нищо не е публикувано, нищо не е вкарано в играта. Не е платено Patreon съдържание, без линк към играта, без твърдение, че играта е играема/публикувана/издадена, без дата/цена/платформи/награди/достъп.

## Направено / липсва / чака решение

- **Направено:** 3 devlog чернови на английски с различни ъгли: (1) обявяване на 9-те решения, (2) дълбок поглед върху фрагменти / фамилни loot таблици / избор на seed, (3) режими + достъпност. Всяка изрично казва, че това са дизайн-решения и спецификации, а не готови/вградени системи.
- **Разлика спрямо пакети 5–7:** проверени `paket7-109.md` (5 devlog-а за празни клетки, арт мащаб, аудио одит, имена-чернови, честни липси), маркетинг черновите от по-ранните пакети (`ivan-marketing-drafts.md`: градски props, босове/музика, наемници, баланс, ledger, уникални предмети) и ранния press kit, който изрично казваше, че няма hardcore/solo/speedrun, фрагмент-валута и inventory filter/sort, а Act 1 главните мисии плащат опит, не злато. Решенията на Ивайло от 22.12 обръщат точно тези точки и са всички ДА — това е новото ниво тук: обявяване на решения, не повторение на арт/аудио/баланс темите.
- **Липсва:** конкретният списък на 9-те опции за достъпност не е в данните, с които работя — в Devlog 3 те са описани само като одобрен комплект, без измислени имена на опции. Няма потвърдени числа за фрагменти, loot шансове или seed формат — никакви числа не са измислени. Няма одобрени скрийншотове/визуали за тези системи (системите са спецификация, визуал не може да показва готово UI).
- **Чака решение:** одобрение на текстовете преди публикуване; дали екипът иска да назове 9-те опции за достъпност поименно; дали фрагмент-валутата получава име в света на играта (всяко име извън данните = ЧЕРНОВА ЗА ОДОБРЕНИЕ и тук съзнателно не е предложено като факт); ред на публикуване на трите поста.

## Решенията (9/9, всички ДА, 22.12 — не се пререшават)

1. Фрагмент-валута. 2. Фамилни loot таблици. 3. Избор на seed. 4. Режими hardcore / solo / speedrun. 5. Filter/sort в инвентара. 6. Версия на build-а в UI. 7. Смъртта записва убиеца. 8. Act 1 мисии дават злато. 9. Опции за достъпност (9/9).

---

### Devlog 1 — Nine Decisions, All Yes

*Angle: the announcement. What changed, and what it does not mean yet.*

Every project has a list of questions that sit open for too long. Ours had nine. This week we closed all nine — and the answer to every one of them was yes.

Yes to a fragment currency. Yes to family loot tables, so what an enemy drops depends on what kind of enemy it was. Yes to choosing your seed. Yes to hardcore, solo and speedrun modes. Yes to filter and sort in the inventory. Yes to showing the build version in the UI, where anyone reporting a problem can see it. Yes to the game recording what killed you. Yes to Act 1 missions paying gold. And yes to a full set of accessibility options — nine of nine, not the easy half.

We want to be plain about what this announcement is. These are design decisions and specifications. They are the rules we have committed to building toward; they are not finished systems sitting in the game today, and this post is not a release announcement of any kind. Some of them are small and practical, like the build version in the UI. Some of them change how the whole economy breathes, like Act 1 missions paying gold in a game where gold is wages, resurrections and survival.

Why announce decisions instead of waiting until everything is built? Because the decisions themselves shape the game you will eventually judge. A Thornvael where death names your killer is a different game from one where it does not. A Thornvael where a seed can be chosen and shared is a different game from one where every run is private weather. We would rather show you the ledger while we are still writing in it.

Over the next posts we will take the bigger items one at a time: fragments, loot families and seeds first, then the modes and accessibility. No dates attached — just the reasoning, honestly labelled as design until the day it is more than that.

*Suggested image (draft, only after team approval): none showing finished UI for these systems — a text/ledger-style graphic or an already-approved piece of world art. Do not mock up the new systems as if they exist.*

### Devlog 2 — Fragments, Families, Seeds

*Angle: deep dive on three systems. Design/specification only — none of this is presented as built or balanced.*

Three of our nine decisions belong together, because together they decide what a run of Thornvael feels like from the inside: fragments, family loot tables, and seed choice.

**Fragments.** Gold in Thornvael is spent fast and owed faster — wages, potions, resurrections. A second currency, fragments, gives the game a slower account alongside the fast one: something earned and held for longer-term purposes rather than tonight's payroll. The design intent is separation. Gold answers "can I afford to survive this contract?" Fragments answer a different question, and mixing the two would make both of them worse. Exact sources, sinks and rates are specification work still ahead of us, and we will not quote numbers we have not tested.

**Family loot tables.** Until now, loot could too easily feel like weather: things fell, and where they fell from mattered less than it should. Family loot tables tie drops to the kind of enemy that carried them. Hunt a family, learn its table, and a route through the world becomes a decision instead of a dice roll. It also makes the ledger honest: if you need a particular kind of reward, you should be able to reason about where it lives and what it will cost you to go and take it.

**Seed choice.** Letting players choose a seed turns a run into something that can be shared, compared and argued about. The same world, the same pressures, two different companies and two different ledgers. For speedrun and hardcore players especially, a chosen seed is the difference between a story and a record. It also helps us: a reported problem with a seed attached is a problem we can actually reproduce.

None of these three is a finished, balanced system today. They are approved directions with design work in front of them, and the numbers will earn their place by testing, not by announcement. What we can promise is the intent: an economy with two tempos, loot you can reason about, and runs you can share.

*Suggested image (draft, only after team approval): an already-approved loot/item draft sheet clearly captioned as draft art, or no image. No invented fragment icon presented as final.*

### Devlog 3 — Hardcore, Solo, Speedrun — and Room for More Players

*Angle: modes plus accessibility. Design/specification only.*

The last group of decisions is about who Thornvael is for, and how hard it is allowed to be on them.

**Three modes.** Hardcore, for players who want a death to be the end of the account. Solo, for players who want to find out what one hero can do without a hired company — in a game built around mercenaries, that is a genuinely different argument. And speedrun, for players who treat the ledger as a clock. These modes are approved design, not finished features, and each one has to be specified carefully: what exactly ends a hardcore run, what solo forbids and permits, what a speedrun timer counts. We would rather write those rules down plainly than improvise them.

**Accessibility, nine of nine.** Alongside the modes we approved the full set of accessibility options put in front of us — all nine, not a token subset. We are not listing them here until the team confirms the final wording for each one, because an accessibility promise with the wrong name on it helps nobody. The commitment itself is the news: these options are part of the design now, not a patch we might get to later.

There is a deliberate pairing here. Hardcore says: this game can be as unforgiving as you ask it to be. Accessibility says: unforgiving should be a choice, never an accident of the interface. Both are the same principle — the difficulty of Thornvael should come from its debts, its bosses and its decisions, not from fighting the game itself.

Two smaller decisions belong in this post too. When you die, the game will record what killed you — a name for the ledger, and useful information for the next attempt. And the build version will be visible in the UI, so any report, screenshot or argument about balance can say exactly which version it belongs to. Small lines, both of them. Ledgers are made of small lines.

*Suggested image (draft, only after team approval): already-approved world art only. No mock UI showing mode selection or accessibility menus as if built.*

---

## Бележки за екипа (махват се преди публикуване)

- Никой пост не съдържа линк към играта, дата, цена, платформи, обещание за достъп/награди или твърдение за играемост/публикуване.
- Числа извън данните няма; Act 1 числа (11 главни + 13 странични) не са нужни в тези три поста и не са насилвани вътре.
- Ако екипът одобри поименен списък на 9-те опции за достъпност, Devlog 3 се допълва с него; дотогава списъкът не се измисля.
