# Thornvael пакет 9, задача 95: Wiki страници — нови системи (черново съдържание и таблици за след баланс)

- Дата: 2026-12-22
- HEAD: 9d1896a (за игровите факти от данните/предишните доклади)
- Статус: ЧЕРНОВА ЗА ОДОБРЕНИЕ. Wiki НЕ се създава и НЕ се публикува. Нищо не е вкарано в играта. Без линк към играта, без твърдение, че играта е играема/публикувана/издадена, без дата. Новите системи са проектирани, не имплементирани.

## Направено / липсва / чака решение

- **Направено:** йерархия и черново EN съдържание за wiki страници на по-широкия набор проектирани системи (Ledger, лоялност, фракции, bounty, арена, крафтинг, руни, алхимия/готвене, риболов/лов, дом/база, пет, трансмог, корупция, време/сезони, ден/нощ, каравани, случайни срещи, тайни босове, NG+), шаблони по тип система, таблици за попълване след баланс с поле „източник“ и „публикуемо?“, редакционен работен поток и входни условия за публикуване.
- **Разлика спрямо пакет8-105:** пакет8-105 създаде чернови страници за четирите теми от решенията 9/9 (фрагменти, фамилни loot таблици, seed, режими) плюс death/ledger допълнение. Тук следващото ниво е: (1) покритие на останалите проектирани системи, без да се повтаря съдържанието за фрагменти/loot/seed/режими; (2) статус таксономия на страница и на ред в таблица, не само общ статус ред; (3) шаблони по тип (икономика, отношение/репутация, активност, свят/време, мета режим); (4) редакционен поток с роли и проверка срещу build версия; (5) правила за тайни босове и случайни срещи, където самото изброяване е spoiler.
- **Липсва:** имплементация и баланс числа за всички системи по-долу; wiki платформа/хостинг/редактори/data export; одобрени имена/списъци (рецепти, модификатори, прагове, маршрути). Таблиците са празни по дизайн.
- **Чака решение:** дали wiki-то публикува точни числа или само качествени описания; кои системи изобщо получават публична страница и кои остават само codex/вътрешни; spoiler политика за тайни босове и случайни срещи; кога страница минава от design draft към публикуема.

## Статус таксономия (задължителна за всяка страница и всеки ред)

| Статус | Значение | Може ли да се публикува |
|---|---|---|
| `design` | Проектирано/специфицирано на хартия, не имплементирано | Не |
| `implemented-unverified` | Има в build, но не е сверено срещу одобрен build | Не |
| `verified` | Сверено срещу build с записана версия от UI | Да, ако числата са одобрени за публикуване |
| `deprecated` | Било е вярно за стара версия, вече не е | Само с изрична версия и дата на отпадане |

Правило: статусът на страницата е най-ниският статус на твърденията в нея. Едно `design` изречение прави цялата страница непроверима за публикуване, докато не се махне или не се верифицира.

## Йерархия (допълнение към пакет8-105, без повторение)

```
Economy
├── Ledger and debt          ← НОВА
├── Bounty contracts         ← НОВА (офлайн)
└── Caravans and prices      ← НОВА
Companions
├── Mercenary loyalty        ← НОВА (допълва Mercenaries)
├── Pets                     ← НОВА
└── Home and base            ← НОВА
Crafting and preparation
├── Crafting                 ← НОВА
├── Runes and enchanting     ← НОВА
├── Alchemy and cooking      ← НОВА
└── Fishing and hunting      ← НОВА
World
├── Factions                 ← НОВА
├── Weather and seasons      ← НОВА
├── Day and night            ← НОВА
├── Random encounters        ← НОВА (spoiler правила долу)
└── Corruption               ← НОВА
Activities and meta
├── Arena                    ← НОВА
├── Secret bosses            ← НОВА (spoiler правила долу)
├── Transmog                 ← НОВА
└── New Game+                ← НОВА (допълва Game modes от пакет8-105)
```

Правила: hub страниците не повтарят числа; число живее на точно едно място; връзка към страница със статус `design` се пише като текст без линк; spoiler тагът е по най-късния споменат акт. Vesperion/Ashkarath не се споменават тук и не им се приписва акт, докато задача 1 от пакет 9 не свери актовете.

## Шаблони по тип

### Шаблон E: икономическа система (Ledger, bounty, каравани, крафтинг)

```markdown
# {System}
Status: design — not implemented, values pending
## What it is
## How value enters        ← таблица източници
## How value leaves        ← таблица разходи/рискове
## Limits, caps, failure   ← само от спецификацията
## See also
```

### Шаблон F: отношение/репутация (лоялност, фракции, корупция)

```markdown
# {System}
Status: design — not implemented, values pending
## Who remembers what
## What raises it / what lowers it   ← качествено до баланс
## Thresholds and consequences       ← таблица, празна до спецификация
## How it can be repaired, if at all
## See also
```

### Шаблон G: активност (арена, риболов/лов, случайни срещи)

```markdown
# {Activity}
Status: design — not implemented, values pending
## Where and how it starts
## Rules and modifiers     ← таблица, празна до спецификация
## Rewards and costs       ← таблица, празна до баланс
## Failure / walking away
## See also
```

### Шаблон H: свят/време (сезони, ден/нощ)

```markdown
# {System}
Status: design — not implemented, values pending
## Cycle / calendar        ← само от спецификацията
## Effects by context      ← таблица: бой / цени / пътуване / магазини
## How the player reads it ← UI сигнали, само ако съществуват в build
## See also
```

### Шаблон I: мета/колекция (дом, пет, трансмог, NG+, тайни босове)

```markdown
# {System}
Status: design — not implemented, values pending
## What it is / what it is not
## Unlocking / starting    ← без spoiler детайли за тайни босове
## What carries over / what does not
## Lists                   ← генерират се от данни, не се пишат на ръка
## See also
```

## Черново съдържание (EN) — страници

Текстът е за редакторска работа, не за публикуване. Квадратните скоби са места за спецификацията/баланса, не за редактора.

### Ledger and debt

> The Ledger records what you owe, to whom, and why. A debt is not a negative gold balance: it has a creditor, and different creditors collect differently [confirm collection rules per creditor type]. Gold still pays wages, potions and resurrections; the Ledger is the account that remains when the gold runs out.
>
> [Confirm: how debt is taken on, interest or penalties if any, what happens at each stage of non-payment, whether debt survives death or carries into New Game+.]

| Creditor type | How debt starts | Penalty / interest | Collection stages | Source (spec/data) | Status | Publishable? |
|---|---|---|---|---|---|---|
| TBD | TBD | TBD after balance | TBD | — | design | No |

### Mercenary loyalty

> A mercenary remembers the employer: pay kept or missed, healing given or withheld, ground held or abandoned [confirm tracked events]. Loyalty is designed to change what a mercenary will accept, refuse or ask for [confirm effects], not to turn a hired sword into a pet or a second hero.
>
> [Confirm: loyalty range, gain/loss events, desertion rules if any, personal quests and their gating.]

| Event | Loyalty change | Threshold effects | Source (spec/data) | Status | Publishable? |
|---|---|---|---|---|---|
| TBD | TBD after balance | TBD | — | design | No |

### Factions

> Factions keep their own page on you. Territory, reputation and war pressure are designed to change prices, services, contracts and road danger by region [confirm which effects exist]. Standing is earned and lost by deeds [confirm whether gold can repair standing, and at what limit].
>
> No faction is assigned territory or an act in this draft beyond verified material.

| Faction | Region | Standing effects | Rewards / penalties | Source (spec/data) | Status | Publishable? |
|---|---|---|---|---|---|---|
| TBD | TBD | TBD | TBD after balance | — | design | No |

### Bounty contracts

> Bounty contracts are offline by design: generated contracts with named targets and rewards weighed against risk. There is no online board, no other players' contracts and no leaderboard documented here. A contract states the name and the purse [confirm what else is shown]; the road is not guaranteed.
>
> [Confirm: generation rules, refresh, failure/expiry, reward formula.]

| Contract tier | Target type | Reward | Risk modifiers | Source (spec/data) | Status | Publishable? |
|---|---|---|---|---|---|---|
| TBD | TBD | TBD after balance | TBD | — | design | No |

### Arena

> The arena is a controlled ground: waves, announced modifiers and ranks [confirm rank structure]. The modifier is known before the gate opens; that honesty is the difference between the arena and the road.
>
> [Confirm: entry cost, wave composition, modifier list, rewards, death rules inside the arena.]

| Rank | Waves | Modifiers | Reward | Source (spec/data) | Status | Publishable? |
|---|---|---|---|---|---|---|
| TBD | TBD | TBD | TBD after balance | — | design | No |

### Crafting

> Crafting turns what the road drops into what the next contract needs. Recipes are designed around where materials come from, so a recipe is also a route plan [confirm material families]. [Confirm: stations, success rules if any, quality tiers if any.]
>
> Recipe lists are generated from game data when they exist; they are not maintained by hand on this page.

| Recipe | Materials | Station | Result | Source (spec/data) | Status | Publishable? |
|---|---|---|---|---|---|---|
| TBD | TBD | TBD | TBD | — | design | No |

### Runes and enchanting

> Runes and enchanting add power with a risk line. The central rule to be specified is the cost of failure: [confirm — rune only / rune and fee / item damage]. Until that rule is verified in a build, this page quotes no chances and no prices.
>
> [Confirm: slots, removal rules, stacking, schools.]

| Rune | School | Effect | Failure cost | Price | Source (spec/data) | Status | Publishable? |
|---|---|---|---|---|---|---|---|
| TBD | TBD | TBD | TBD after spec | TBD after balance | — | design | No |

### Alchemy and cooking

> Alchemy and cooking prepare temporary strength before a contract. Prepared advantages expire [confirm durations]; whether they stack or replace each other is a specification question [confirm], and this page does not assume either answer.
>
> [Confirm: ingredient sources, buff list, duration, stacking, spoilage.]

| Preparation | Ingredients | Effect | Duration | Stacks? | Source (spec/data) | Status | Publishable? |
|---|---|---|---|---|---|---|---|
| TBD | TBD | TBD | TBD after balance | TBD | — | design | No |

### Fishing and hunting

> Fishing and hunting are slow road skills: food, materials and reasons to stop in a place instead of only passing through it [confirm mechanics and yields]. They feed preparation; they are not designed to replace contracts as income [confirm economy guardrails].

| Activity | Where | Yield | Time cost | Source (spec/data) | Status | Publishable? |
|---|---|---|---|---|---|---|
| TBD | TBD | TBD after balance | TBD | — | design | No |

### Home and base

> A home is where the account can be closed for the night: storage, trophies and upgrades that record where the company has been [confirm upgrade list and costs]. It is not a second economy and it does not field a second mercenary.
>
> [Confirm: location rules, storage limits, trophy rules, upgrade effects.]

| Upgrade | Cost | Effect | Source (spec/data) | Status | Publishable? |
|---|---|---|---|---|---|---|
| TBD | TBD after balance | TBD | — | design | No |

### Pets

> A pet is company and utility outside combat [confirm abilities]. It is not a second mercenary and is not designed to out-fight one. [Confirm: acquisition, upkeep/feeding, death rules, mode restrictions including Solo.]

| Pet | Ability | Upkeep | Source (spec/data) | Status | Publishable? |
|---|---|---|---|---|---|---|
| TBD | TBD | TBD after balance | — | design | No |

### Transmog

> Transmog changes how the hero looks, under rules that do not change the hero model [confirm collection and slot rules]. Appearance is not armour: stats come from what is worn, not what is shown [confirm wording against spec].

| Collection | Pieces | How obtained | Source (spec/data) | Status | Publishable? |
|---|---|---|---|---|---|---|
| TBD | TBD | TBD | — | design | No |

### Corruption

> Corruption keeps a meter. Thresholds are designed to change what the world offers you and what it asks in return [confirm threshold effects and visibility]. This page quotes no thresholds until they are specified, balanced and verified.
>
> [Confirm: gain/loss sources, threshold list, repair/removal, ending or quest effects if any.]

| Threshold | Effect | How reached | How reversed | Source (spec/data) | Status | Publishable? |
|---|---|---|---|---|---|---|
| TBD | TBD | TBD after balance | TBD | — | design | No |

### Weather and seasons

> Weather and seasons are designed to change roads, prices and fights in ways a player can learn and plan around [confirm calendar and effects]. An effect the player cannot read in advance is weather, not design, and is not documented as a feature here.

| Season / weather | Combat effect | Price effect | Travel effect | Source (spec/data) | Status | Publishable? |
|---|---|---|---|---|---|---|
| TBD | TBD | TBD | TBD after balance | — | design | No |

### Day and night

> Day and night change who is awake, which shops are open and what walks the road [confirm cycle length, enemy changes, shop hours]. [Confirm: resting rules, night visibility/accessibility options, contract timing.]

| Phase | Enemies | Shops/services | Dangers | Source (spec/data) | Status | Publishable? |
|---|---|---|---|---|---|---|
| TBD | TBD | TBD | TBD after spec | — | design | No |

### Caravans and prices

> Caravans move goods between towns, and prices move with them [confirm routes and price rules]. Escorting a caravan is a contract with wheels [confirm escort rules and failure]. No route or price is quoted in this draft.

| Route | Goods | Price effect | Escort reward | Source (spec/data) | Status | Publishable? |
|---|---|---|---|---|---|---|
| TBD | TBD | TBD after balance | TBD | — | design | No |

### Random encounters

> Random encounters are the road answering back: choices with prices, not ambushes with a dialogue skin [confirm generation and choice structure]. This page explains how encounters work; it does not list every encounter, because a full list turns discovery into a checklist and spoils later acts.
>
> Spoiler rule: individual encounters, if documented at all, live behind act spoiler tags and are added only after verification.

| Encounter type | Choice structure | Cost/reward type | Act spoiler | Source (spec/data) | Status | Publishable? |
|---|---|---|---|---|---|---|
| TBD | TBD | TBD after balance | TBD | — | design | No |

### Secret bosses

> Some bosses are found, not assigned. This page documents that secret bosses exist as a design, how discovery is intended to feel, and the rule that their rewards are not required for ordinary progress [confirm]. It does not list names, places, conditions or rewards.
>
> Spoiler rule: names/conditions, if ever documented, require explicit team approval, act spoiler tags, and verification in a build. No boss is assigned to an act on this page.

| Entry | Condition | Reward | Act spoiler | Source (spec/data) | Status | Publishable? |
|---|---|---|---|---|---|---|
| Withheld by design | Withheld | Withheld | — | — | design | No |

### New Game+

> New Game+ reopens the account at higher pressure [confirm scaling]. The page's central table is carry-over: what the hero keeps, what the world resets, and what the ledger remembers [confirm each row]. Until that table is specified and verified, no carry-over is promised here.
>
> Act 1 quest counts, where referenced for completion rules, are 11 main quests and 13 side quests; other acts are not counted in this draft.

| Item | Carries over? | Reset / scaled how | Source (spec/data) | Status | Publishable? |
|---|---|---|---|---|---|
| Gear / gold / debt / reputation / home / pet / transmog | TBD per row | TBD after spec | — | design | No |

## Връзки между страниците (link map, допълнение)

| От | Към | Защо |
|---|---|---|
| Ledger and debt | Economy/Gold, Factions, Bounty contracts, New Game+ | Кредитори, изплащане, пренасяне на дълг |
| Mercenary loyalty | Mercenaries, Pets, Home and base | Какво се отказва/помни; петът не е наемник |
| Factions | Caravans and prices, Bounty contracts, Weather and seasons | Цени и контракти по регион |
| Crafting / Runes / Alchemy | Loot by family (пакет8-105), Fishing and hunting | Материали по източник |
| Arena / Secret bosses | Game modes (пакет8-105), Death and the ledger | Правила при смърт по активност |
| Corruption | Factions, Random encounters, New Game+ | Прагове и последствия |
| Weather/Day-night | Caravans, Random encounters, Shops | Четимост на света |
| New Game+ | Game modes, Ledger, Home, Transmog | Carry-over таблица |

## Редакционен работен поток

1. **Автор** пише/обновява чернова със статус `design` и празни таблици; не измисля числа.
2. **Спецификация/баланс** попълва източника на всеки ред (документ/данни + версия); без източник редът остава `design`.
3. **Верификатор** сверява срещу build, записва версията от UI на страницата и вдига статуса на `verified` само за проверените твърдения.
4. **Екип** решава `Publishable?` за всяко число и spoiler таговете; едва тогава страницата излиза.
5. **Поддръжка:** при нов build страниците с числа се преглеждат; остарелите редове стават `deprecated` с версия, не се трият мълчаливо.

## Входни условия за публикуване (на страница)

Страница става публикуема само когато: (1) системата е в build, одобрен от екипа за показване; (2) текстът и всеки ред са сверени срещу този build и версията е записана; (3) всяка стойност има източник и `Publishable? = Yes`; (4) няма платено съдържание, вътрешни одити или неодобрени имена; (5) spoiler тагът отговаря на най-късния споменат акт; (6) за тайни босове — изрично одобрение за всяко разкрито име/условие.

## Бележки за одобрение

- Нови имена/числа извън данните няма; EN формулировките са ЧЕРНОВА ЗА ОДОБРЕНИЕ, имената на системите са от пакет 9 блок B.
- Решенията 9/9 ДА не се пререшават; страниците за фрагменти/loot/seed/режими остават в пакет8-105 и тук само се свързват.
- Тази задача не създава wiki, акаунти, страници или линкове навън.
