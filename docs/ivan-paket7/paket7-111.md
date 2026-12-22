# Thornvael пакет 7, задача 111: Press kit обновен

- Дата: 2026-12-22
- HEAD: 9d1896a
- Статус: чернова за одобрение. Нищо не е публикувано, нищо не е вкарано в играта, без GitHub/push.
- Проверено: пакет 7, задачи 111; предишните версии `ivan-press-kit.md` (по-ранен пакет) и `thornvael-paket6/ivan-press-kit-expanded.md`; честното състояние от блок A в `paket7-020.md` (липси, неодобрени имена/арт/звук, непроверен жив мащаб). Игровите числа по-долу са пренесени от press kit-а на пакет 6, сверен срещу данните на HEAD 9d1896a; в тази задача код/данни не са преотваряни и играта не е играна.
- Непроверено: жив мащаб на героя/спрайтовете; дали някой арт/звук от пакетите е влязъл в играта (не се твърди, че е); контакти, дата, цена, платформи — няма потвърдени такива и не са измислени.

## Направено

Обновен press kit: структура, готови за одобрение текстове (на английски, както в пакет 6), списък активи за одобрение и видими полета за липсващите факти. Текстовете са пренаписани/съкратени, не копирани дословно от пакет 6.

### Промени спрямо предишните версии

1. Спрямо ранния `ivan-press-kit.md` (кратка версия) и разширения от пакет 6: запазени са фактшитът, честната бележка за skill възлите и забраните (без линк, без playable твърдение, без дата/цена/платформи); добавени са изрични статуси „чернова, не е в играта“ за арт/звук/имена след блок A на пакет 7.
2. Добавено честно състояние от `paket7-020.md`: female позите липсват (генераторът е блокирал опита), част от листовете имат фон, който не е точно #FF00FF, имената на NPC/врагове са чернови за одобрение (само малка част потвърдени), аудиото не е слушано от човек, нищо не е нарязано на спрайтове или тествано в играта. Нищо от това не влиза в публичния текст като факт за играта — то е вътрешна бележка за екипа (раздел „Вътрешни бележки“).
3. Активите вече са таблица със статус и условие за пускане (одобрение + сверка с текущия билд + жив мащаб), вместо само списък с placeholder-и.
4. Всички липсващи факти са с еднакво видимо поле: **[за попълване от екипа]**.

---

## Press kit — структура

1. Fact sheet (таблица, само потвърдени факти + полета за липсващите)
2. One-liner и кратко описание (за листинги/превюта)
3. Дълго описание
4. Features (само механики, които ги има в данните на HEAD 9d1896a)
5. Честно състояние на разработката (skill възли; какво не се обещава)
6. Арт / музика / звук — чернови за одобрение, без прикачени файлове
7. Credits — само структура с полета
8. Контакти — само полета
9. Списък активи за одобрение (таблица със статус)
10. FAQ
11. Вътрешни бележки за екипа (махват се преди изпращане)

## 1. Fact sheet

| Поле | Стойност |
|---|---|
| Title | Thornvael |
| Genre | Dark-fantasy tactical RPG; real-time combat, one hero + one hired mercenary at a time |
| Developer | [за попълване от екипа] |
| Publisher | [за попълване от екипа] — или „not announced“, ако екипът реши така |
| Release date | Not announced — [за попълване от екипа], ако/когато се обяви |
| Price | Not announced — [за попълване от екипа] |
| Platforms | Not announced — [за попълване от екипа] |
| Press contact | [за попълване от екипа] |
| Website | [за попълване от екипа] |
| Social | [за попълване от екипа] |

Потвърдени игрови факти (HEAD 9d1896a, от сверката в пакет 6):

- 4 класа: Warrior, Mage, Archer, Necromancer; играе се един герой.
- 50 runtime заклинания; Archer наследява заклинанията на Warrior, Necromancer — на Mage.
- 61 skill възела общо; от 38 активни възела **26 още не могат да се кастват** („No castable skill yet“), 12 могат. Тази бележка остава, докато екипът не потвърди промяна; skill дърветата не се представят като завършени.
- 4 акта; **Act 1: 11 главни + 13 странични куеста**.
- Градове: Thornwick, Ravenwatch, Ashbrook; Greywood е горски регион между тях, не четвърти град.
- Наемници: наемат се за злато в градовете, смъртни са, възкресяват се срещу такса; **един наемник наведнъж** — няма втори слот и не се обещава.
- Босове: именувани босове със собствен терен и придружители. Имена/брой за публикуване: [за попълване от екипа] след сверка кои босове реално са поставени в играта (черновите имена от пакетите не се публикуват като факти).

## 2. One-liner и кратко описание (EN, чернова за одобрение)

> Thornvael is a dark-fantasy tactical RPG where one hero hires a mercenary to survive contracts, debts, and named bosses — a company paid in wages, not chosen by destiny.

> You play a single hero — Warrior, Mage, Archer, or Necromancer — and hire one mercenary at a time across four acts of contracts and debts. Act 1 alone carries 11 main quests and 13 side quests. With 50 spells shared and inherited across the classes, three towns, the Greywood forest, and bosses holding their own ground, every victory is won twice: once in the fight, and once in the ledger.

## 3. Дълго описание (EN, чернова за одобрение)

> In Thornvael you are one person with a sword, a spellbook, or a bow, and a purse that never quite covers the help you need.
>
> You take work in Thornwick, where everything is owed to someone. You hire the mercenary you can afford — and, if you are honest, one you can afford to lose — and walk the contracts out through briar, bog, and burned villages. In Act 1 the main story pays in experience, not coin, so loot, contracts, and bounties are what keep your company equipped and alive. Side quests branch on their rewards — burn it, sell it, return it, keep it — and the numbers are not always shown before you choose.
>
> Combat is real-time and tactical: where you stand, where your one mercenary stands, and when you spend a spell matter as much as the numbers on your gear. Thornvael is plain about what is unfinished: of the 38 active skill nodes, 26 cannot be cast yet. What is described here is what is in the game; what is unfinished is labelled unfinished.
>
> Across four acts — Thornwick, Ravenwatch, Ashbrook, and the Greywood between them — the debts come due. Thornvael is about winning fights, and paying for them.

## 4. Features (EN, чернова за одобрение)

- **One hero, a hired company.** The person beside you is on the payroll. One mercenary at a time makes the choice of companion part of the build; losing one is a line in the ledger, and bringing one back costs gold.
- **Four classes, shared schools.** Warrior, Mage, Archer, Necromancer — the Archer inherits Warrior spells, the Necromancer inherits Mage spells, so builds can borrow against their class fantasy.
- **50 spells, 61 skill nodes — stated honestly.** The spell list is broad; the skill trees are still being finished (26 of 38 active nodes not castable yet at the time of this draft).
- **Gold with consequences.** Loot, contracts, and bounties pay for hires, resurrections, potions, and gear. Nothing refills behind you.
- **Choices with a price.** Side-quest rewards branch, and the game does not always show the numbers first.
- **Named bosses, held ground.** Bosses fight on ground they have chosen, with escorts. Retreating to town, re-equipping, and returning stronger is a legitimate answer.
- **A dark world, plainly told.** Ledger-keepers, tolls, burned granaries, drowned bells — three towns keeping their own accounts, and a forest keeping what they would rather forget.

Не се обещава (няма го в проверените данни): втори наемник, заплати/поддръжка на наемници, hardcore/solo/speedrun режими, завършено skill дърво, фрагмент-валута.

## 5. Честно състояние (за публичния текст, ако екипът реши да го включи)

- Играта е в разработка; този kit не обявява излизане, дата, цена или платформи и не твърди публична достъпност.
- Skill дърветата не са завършени (виж фактшита).
- [за попълване от екипа: дали изобщо се включва публична бележка за състояние и с каква формулировка]

## 6. Арт / музика / звук (чернови за одобрение)

Публичен текст (EN, чернова): „Thornvael's visual direction is dark fantasy told plainly: thorn-choked woods, toll roads, and market towns that look lived in and owed on. [за попълване от екипа: потвърден стил/палитра, само ако екипът иска да се заявява]“

Вътрешно, за екипа (не е публичен факт):

- Арт, музика и звук от пакетите (вкл. пакет 7 блок A) са **чернови за одобрение, не са влезли в играта** и не се представят като финален арт/саундтрак/звукова библиотека.
- Female позите на героинята липсват (блок A, задача 5); част от листовете нямат точен magenta фон #FF00FF; жив мащаб не е проверен — затова никой лист не е готов за press без одобрение и сверка с играта.
- Имената на NPC/врагове от пакетите са чернови (задачи 008–010 на пакет 7 чакат одобрение) и не влизат в press текстовете като факти.
- Аудиото не е слушано от човек; нива/микс в играта не са проверени.
- Композитор/звук кредит: [за попълване от екипа]. Условия за споделяне на трак с пресата: [за попълване от екипа].

## 7. Credits — структура

Само роли и полета; реални имена не се измислят. Ред/роли: [за попълване от екипа].

- Game design — [за попълване от екипа]
- Programming — [за попълване от екипа]
- Writing — [за попълване от екипа]
- Art — [за попълване от екипа]
- Music — [за попълване от екипа]
- Sound design — [за попълване от екипа]
- Production — [за попълване от екипа]
- QA — [за попълване от екипа]
- Additional thanks — [за попълване от екипа]

## 8. Контакти

- Press enquiries — [за попълване от екипа]
- Website — [за попълване от екипа]
- Social — [за попълване от екипа]

Ако канал не съществува, редът се маха, не се измисля. Лични данни (частни имейли, телефони) не влизат.

## 9. Списък активи за одобрение

Нищо от списъка не е прикачено към тази чернова и нищо не се изпраща без одобрение.

| Актив | Какво трябва да е | Статус |
|---|---|---|
| Лого | Финален одобрен вариант, светла/тъмна версия, прозрачен фон | Чернови има; финален вариант [за попълване от екипа] |
| Key art / банер | Широк + квадратен crop, safe areas | Чернови има; не е одобрено за press |
| Screenshots | 6–10 от одобрен билд: град, Greywood, бой, бос, наемане, екрани герой/скилове; без debug UI | Липсват; да се снимат след сверка с билд и жив мащаб |
| Портрети герой/наемници | Само одобрен комплект | Чернови има (female пози липсват); не е одобрено |
| Бос арт | Одобрен портрет/key art + spoiler проверка | Чернови има; имена/поставеност да се сверят |
| Environment / loading арт | Thornwick, Ravenwatch, Ashbrook, Greywood | Чернови има; не е одобрено |
| Трейлър/видео | Само ако се направи и одобри (виж задача 112) | Не е заснето; не се обещава в kit-а |
| Музикален пример | Един одобрен трак + условия за ползване | Чернови има; не е одобрено |
| Fact sheet | Финална версия на този документ с попълнени полета | Чернова — този файл |
| Credits | Попълнен раздел 7 | Само полета |

Условие за всеки актив преди изпращане: одобрение от екипа + сверка, че показва играта такава, каквато е в текущия билд (вкл. мащаб на героя) + пре-проверка на skill бележката.

## 10. FAQ (EN, чернова за одобрение)

**Is Thornvael released?** This kit does not announce a release; the game is presented as in development.
**When is it coming out?** No release date has been announced. [за попълване от екипа, ако се обяви]
**How much will it cost?** No price has been announced. [за попълване от екипа]
**Which platforms?** Platforms have not been announced. [за попълване от екипа]
**Can I play it now / get a review copy?** No public availability or review-copy programme is announced in this kit. Press enquiries: [за попълване от екипа].
**What kind of game is it?** A dark-fantasy tactical RPG with real-time combat; one hero, one hired mercenary at a time.
**Classes?** Warrior, Mage, Archer, Necromancer; Archer inherits Warrior spells, Necromancer inherits Mage spells.
**Spells and skills?** 50 spells, 61 skill nodes; honestly, 26 of 38 active nodes are not castable yet and the trees are still being finished.
**How many mercenaries?** One at a time; hired for gold, mortal, resurrectable for a fee. No second slot.
**Where does it take place?** Four acts; Thornwick, Ravenwatch, Ashbrook, and the Greywood forest. Act 1: 11 main + 13 side quests.
**Bosses?** Named bosses with their own ground and escorts. [за попълване от екипа: имена/брой след сверка]
**Who is making it?** [за попълване от екипа]
**Where can I follow development?** [за попълване от екипа] — докато полето е празно, kit-ът не обявява канал.

## 11. Вътрешни бележки (махват се преди изпращане)

- Без линк към играта, без playable твърдения, без дата/цена/платформи/оценки.
- Черновите арт/звук/имена от пакетите не са в играта и не се представят като влезли; жив мащаб не е проверен.
- Известни проблеми, които press материалът не трябва да прикрива с подвеждащи кадри: P0 невидима стена при Thornmaw (315m) и засядане по проходите (playtest 2026-12-22, Ford Warden 101m), голям мащаб на героя. Screenshot-и се избират честно от одобрен билд.

## Липсва

- Всички полета [за попълване от екипа]: разработчик/издател, контакти, сайт, социални канали, credits, бос имена/брой, арт стил формулировка, условия за музика.
- Одобрени активи: финално лого, key art, screenshots от одобрен билд, портрети, бос арт, музикален пример.
- Одобрение на всеки текст и число; пре-проверка на числата срещу тогавашния билд преди изпращане (особено 26/38 skill бележката).
- Жив мащаб и сверка арт↔игра (slice A) преди какъвто и да е визуален актив да представлява играта.

## Чака решение

1. Попълване на полетата с одобрени публични данни (или изтриване на редовете, за които няма канал).
2. Кои чернови арт/музика/звук, ако изобщо, се одобряват за press и в какви размери/формати.
3. Дали публичният kit включва бележката за честно състояние (раздел 5) и FAQ отговорите за достъпност.
4. Кога се снимат screenshots — преди или след поправката на проходите/стената и проверката на мащаба.
5. Одобрение на имената-чернови, преди което и да е име да влезе в press текст.
