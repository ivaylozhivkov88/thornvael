# Thornvael пакет 8, задача 105 — Wiki страници: фрагменти / loot / seed / режими

- Дата: 2026-12-22
- HEAD: 9d1896a (за игровите факти от данните/предишните доклади)
- Статус: ЧЕРНОВА ЗА ОДОБРЕНИЕ. Wiki НЕ се създава и НЕ се публикува. Нищо не е вкарано в играта. Без линк към играта, без твърдение, че играта е играема/публикувана/издадена, без дата.

## Направено / Липсва / Чака решение (най-отгоре)

**Направено:**
- Йерархия на новите wiki страници за четирите одобрени на 22.12 системи: фрагмент-валута, фамилни loot таблици, избор/споделяне на seed, hardcore/solo/speedrun режими.
- Черново съдържание на EN за всяка страница (структура + текст, който не измисля числа).
- Шаблони и таблици за попълване след баланс/спецификации, с изрично поле „източник“ за всяка стойност.
- Карта на връзките между новите страници и съществуващата структура от пакет 5/6 (`ivan-wiki-structure.md`, пакет 6 задача 103 `ivan-wiki-full-structure.md`).
- Списък какво се чака от спецификациите в блокове A/B/E на пакет 8, преди която и да е страница да стане публикуема.

**Липсва (честно):**
- Системите не са проверени като имплементирани на HEAD 9d1896a; решенията от 22.12 са всички ДА за дизайн, не доказателство за готов build. Страниците по-долу описват одобрен дизайн, не наблюдавана игра.
- Няма баланс числа: drop шансове, фрагмент цени/доходи, seed формат, точни правила на режимите. Всички таблици са празни по дизайн и се попълват само от одобрени спецификации/данни.
- Няма избрана wiki платформа, хостинг, редактори или data export (отворено още от пакет 5/6).

**Чака решение:**
- Дали wiki-то публикува точни числа (drop %, цени) или само качествени описания — отворено от пакет 6; таблиците тук поддържат и двата варианта (колона „публикуемо?“).
- Дали seed примери/споделени seed-ове от играчи имат място на wiki-то (модерация, spoiler по акт) — препоръка по-долу: не на официалните страници.
- Кога страниците минават от „design draft“ към публикуеми: препоръка — само след имплементация + одобрен баланс + проверка срещу build с видима версия (одобрено 22.12: версия на build-а в UI).

## Разлика спрямо пакет 5/6 wiki структурата

Пакет 5 (`ivan-wiki-structure.md`) изрично забраняваше: „No hardcore/solo/speedrun pages, no fragment currency, no inventory filter or sort, until those exist and are approved.“ Пакет 6 разшири категориите/шаблоните, но запази принципа „механика, която я няма, няма страница“.

На 22.12 одобрението дойде (всички ДА), но имплементацията не е проверена. Затова тази задача е междинното ниво, което предишните пакети нямаха: **страниците съществуват като чернови с ясен статус „design — not yet in a verified build“, с празни таблици и с входни условия за публикуване.** Принципът не се отменя; добавя се състояние преди него. Нито една страница по-долу не бива да се публикува в този вид.

## Йерархия (къде влизат новите страници)

Съществуващите категории от пакет 6 остават. Нови страници, с родителска категория:

```
Getting started
└── Game modes            ← НОВА (hub: hardcore / solo / speedrun / standard)
    ├── Hardcore mode     ← НОВА
    ├── Solo mode         ← НОВА
    └── Speedrun mode     ← НОВА
Economy
├── Gold                  (съществуваща категория; страницата се допълва: Act 1 мисии дават злато)
├── Fragments             ← НОВА
└── Loot                  ← НОВА (hub)
    ├── Loot by family    ← НОВА (фамилни loot таблици)
    └── (Items / Rarity / Sets / Uniques — съществуващи от пакет 6)
Getting started / Saves
└── Seeds                 ← НОВА (избор, споделяне, какво точно фиксира seed-ът)
Reference
└── Death and the ledger  ← НОВА/допълнение (смъртта записва убиеца; връзка към режимите)
```

Правила за йерархията:
- Hub страниците (Game modes, Loot) не повтарят числа от подстраниците; те само насочват. Число живее на точно едно място (принцип от пакет 5/6: генерира се или го няма).
- Всяка нова страница носи статус ред най-отгоре, докато системата не е проверена в build: `Status: design approved 2026-12-22 — page is a draft, values pending.` [ЧЕРНОВА ЗА ОДОБРЕНИЕ за формулировката]
- Spoiler тагове по акт остават: loot таблици и seed примери могат да издават съдържание от по-късни актове и се тагват според най-късния акт, който споменават.

## Шаблони

### Шаблон A: страница за режим (hardcore / solo / speedrun)

```markdown
# {Mode name}
Status: {draft / verified in build X.Y — версията се взима от UI на build-а}
Act spoiler: none / Act N

## What changes
{Едно изречение: кое правило се променя спрямо стандартната игра.}
## What does not change
{Списък: класове, куестове, наемник/без наемник, икономика — само потвърденото от спецификацията.}
## Starting a {mode} run
{Къде се избира режимът; може ли да се комбинира с други режими/seed — само от спецификацията.}
## Death in {mode}
{Какво се случва при смърт; запис на убиеца; какво се запазва/губи — празно до спецификация.}
## Rewards and recognition
{Само ако спецификацията предвижда; иначе секцията се изтрива, не се запълва с предположения.}
## See also
{Връзки: Game modes, Seeds, Fragments, Death and the ledger}
```

### Шаблон B: страница за валута (Fragments; приложим и за Gold)

```markdown
# {Currency}
Status: ...
## What it is
## How you get it        ← таблица източници (долу)
## How you spend it      ← таблица разходи (долу)
## Limits and conversion ← само ако спецификацията казва; иначе „No conversion is documented.“
## See also
```

### Шаблон C: loot таблица по семейство

Една таблица на семейство врагове; редовете се генерират от данните, когато фамилните таблици съществуват в данни, а не се пишат на ръка.

| Family | Act(s) | Item / category | Rarity | Drop chance | Fragments | Source (spec/data version) | Publishable? |
|---|---|---|---|---|---|---|---|
| — | — | — | — | TBD after balance | TBD | — | No |

### Шаблон D: seed страница

```markdown
# Seeds
Status: ...
## What a seed fixes     ← списък само от спецификацията (карта? loot? врагове? — не се предполага)
## What a seed does not fix
## Choosing a seed
## Sharing a seed        ← формат TBD; без измислен примерен код
## Seeds and game modes  ← комбинации hardcore/solo/speedrun + seed, само от спецификацията
## See also
```

## Черново съдържание (EN) — страници

Текстът по-долу е готов за редакторска работа, но НЕ за публикуване: липсват стойности и проверка срещу build. Квадратните скоби са места за спецификацията, не за редактора.

### Game modes (hub)

> Thornvael can be played under different rules. The standard game is one hero and one hired mercenary at a time, with death recorded in the ledger. Three additional modes change the bargain: **Hardcore**, **Solo**, and **Speedrun**. Each mode page states exactly what changes and — just as important — what does not.
>
> Modes are chosen when a hero is created [confirm against spec: creation only, or changeable later]. A mode can be combined with a chosen seed [confirm which combinations are allowed].
>
> - Hardcore — one life, and the ledger records who took it.
> - Solo — no mercenary. Every mistake is yours.
> - Speedrun — the same road, against the clock [confirm whether the timer is part of the mode or a display option].

### Hardcore mode

> In Hardcore, death is final for that hero [confirm exact rule: hero deleted / run ended / other]. The death record names the killer, as it does in the standard game [confirm: same record, or extended].
>
> What does not change: [classes, quests, economy — from spec]. What changes besides death: [from spec; if nothing, say so plainly].
>
> Hardcore is a rule you choose before the road, not a difficulty slider you move during it [confirm].

### Solo mode

> In Solo, you hire no mercenary. The tavern is still there; the contract is not [confirm: mercenary offers hidden, disabled, or simply refused]. Classes that lean on a companion feel this first, and the mode page for each class says how [link to Classes].
>
> What does not change: [quests, loot, economy — from spec, including whether gold/fragments income is adjusted; do not assume compensation].

### Speedrun mode

> Speedrun is the same road under time pressure. [Confirm: timer start/stop conditions, what counts as finishing an act/run, whether death ends or penalises the run, whether pausing stops the clock.]
>
> A speedrun on a shared seed is the fairest comparison the game offers: same road, same deal, different hands [only if seed determinism is verified — see Seeds]. No leaderboard is documented here unless the team approves one [do not promise online features].

### Fragments

> Fragments are a second currency beside gold. Gold is earned from quests — including Act 1 missions — and contracts, and pays for gear, potions and survival. Fragments come from [sources — from spec] and are spent on [sinks — from spec].
>
> The two currencies are not interchangeable unless this page says so with a rate from approved data. [Confirm: conversion, caps, whether fragments survive death / persist between heroes / are mode-specific.]

Таблица източници (празна до баланс):

| Source | Act | Amount / chance | Mode restrictions | Source (spec/data) | Publishable? |
|---|---|---|---|---|---|
| TBD | — | TBD after balance | — | — | No |

Таблица разходи (празна до баланс):

| Purchase / use | Cost (fragments) | Where | Source (spec/data) | Publishable? |
|---|---|---|---|---|
| TBD | TBD after balance | — | — | No |

### Loot (hub) и Loot by family

> What falls from an enemy is not pure chance. Each enemy family has its own loot table: what it can drop, at what rarity, and whether fragments are part of the deal [confirm fragment drops per family]. This page explains how to read those tables; the tables themselves live under Loot by family and are generated from game data, so they cannot drift from the build they describe.
>
> How to read a row: family, act, item or category, rarity, drop chance [if the team approves publishing chances], and the data version the row came from. A row without a data version is a draft and should not be quoted.

Фамилна таблица: шаблон C по-горе, по една секция на семейство, с act spoiler таг на секцията. Семейства без потвърдена таблица в данните нямат секция — празна секция с „TBD“ е покана за измислици и не се публикува.

### Seeds

> A seed is the deal the road is dealt from. Choosing a seed means choosing that deal on purpose; sharing a seed means another player can be dealt the same one.
>
> What a seed fixes: [from spec — map layout, enemy placement, loot rolls, quest availability: list only what is verified]. What it does not fix: [from spec — your class, your choices, your mistakes].
>
> To share a seed: [format and steps — from spec; no example code is shown until the format is final]. A shared seed is also a spoiler decision: it can reveal what a road contains before you walk it, so seed examples on this wiki are tagged by act.

### Death and the ledger (допълнение)

> When a hero dies, the game records who killed them [confirm exact fields: killer name/family, place, act, mode, seed]. In Hardcore that record is the end of the run; in the standard game it is part of the ledger the towns keep. [Confirm what, if anything, carries over after death in each mode.]

## Връзки между страниците (link map)

| От | Към | Защо |
|---|---|---|
| Game modes | Hardcore / Solo / Speedrun; Seeds | Hub → правила; комбинация режим+seed |
| Hardcore | Death and the ledger; Seeds | Смърт и запис на убиец; същият seed, нов опит |
| Solo | Mercenaries (пакет 6); Classes | Какво точно се отказва; кои класове го усещат |
| Speedrun | Seeds; Quests (Act 1: 11+13) | Справедливо сравнение; какво се брои за завършване |
| Fragments | Economy/Gold; Loot by family; Items | Двете валути; източници от loot; разходи |
| Loot by family | Monsters (по акт); Items/Rarity/Uniques; Fragments | Семейство → таблица → предмет/валута |
| Seeds | Game modes; Saves/Continue/Select Hero (пакет 6) | Къде живее seed-ът в save-а |
| Death and the ledger | Hardcore; Lore/the ledger (пакет 6) | Механика ↔ тема, без да се смесват |

Правило: всяка връзка към страница, която още няма проверено съдържание, се пише като текст без линк, докато целевата страница не мине входните условия. Мъртъв линк към чернова е по-лош от липсващ линк.

## Какво се чака от спецификациите в блокове A/B/E

Без тези входове страниците остават чернови. Списъкът е за координатора/екипа, не предположение какво съдържат блоковете:

1. **Режими (спецификация):** точни правила за hardcore (какво се губи), solo (как се блокира наемникът, компенсация ако има), speedrun (таймер, старт/стоп, смърт, пауза); позволени комбинации режим×режим и режим×seed; кога се избира режимът.
2. **Seed (спецификация):** какво точно фиксира seed-ът и какво не; формат за въвеждане/споделяне; детерминизъм — проверен ли е същият seed → същият старт; seed в save формата.
3. **Фрагменти (спецификация + баланс):** източници, разходи, лимити, конверсия към злато (да/не), поведение при смърт и между герои/режими; числата — след баланс.
4. **Фамилни loot таблици (данни + баланс):** списък семейства с таблици в данните; drop шансове и фрагмент добив; версия на данните за всяка таблица; решение дали шансове се публикуват.
5. **Смърт/убиец (спецификация):** кои полета се записват и къде се показват; разлики по режим.
6. **Общи:** версия на build-а, срещу който се проверява всяка страница; одобрение кои числа са публични; wiki платформа (отворено от пакет 5/6).

## Входни условия за публикуване (на страница)

Страница става публикуема само когато: (1) системата е в build, който екипът е одобрил за показване; (2) текстът е сверен срещу този build и версията е записана на страницата; (3) всяка стойност в таблиците има източник (спецификация/данни + версия) и „Publishable? = Yes“ от екипа; (4) няма платено съдържание, вътрешни одити или неодобрени имена (правило от пакет 5/6, без промяна); (5) spoiler тагът отговаря на най-късния споменат акт.

## Бележки за одобрение

- Нови имена/числа извън данните: няма. Имената на режимите и „Fragments/Seeds“ са от решенията на 22.12; формулировките на EN текста са ЧЕРНОВА ЗА ОДОБРЕНИЕ.
- Act 1 е посочен само като 11 главни + 13 странични куеста, където е нужно; други актове не се броят тук.
- Тази задача не създава wiki, акаунти, страници или линкове навън.
