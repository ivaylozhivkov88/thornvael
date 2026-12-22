> **КОРЕКЦИЯ — пакет КОРЕКЦИИ, задача 1 (2026-12-22).** Канонът е решен от Ивайло: канон = данните — **Vesperion е Act 3, Ashkarath е Act 4**. Този файл е коригирана версия на `thornvael-paket9/paket9-064.md`; оригиналът не е презаписан. Променени са само местата с обратния акт (таблица в korekcii-001.md). Исторически цитати на старата размяна, където са оставени за проследимост, са история, не канон. Механизмите (3 светини при Vesperion, „Пепелен печат“ при Ashkarath) остават при същите босове; менят се само актовете/зоните.

# Thornvael — пакет 9, задача 64: Seed предизвикателства — пълни описания (20)

- Дата: 2026-12-22
- HEAD: 9d1896a (текстова чернова, не от repo — този доклад е писан като текст, без четене/промяна на кода в repo-то)
- Статус: ЧЕРНОВА ЗА ОДОБРЕНИЕ. Всички имена на предизвикателства, обхвати и числа по-долу са чернова. Нищо не е публикувано, нищо не е вкарано в играта, без GitHub/push.
- Решенията 9/9 ДА не се пререшават: избор на seed, Hardcore/Solo/Speedrun режими, смъртта записва убиеца, Fragments, loot таблици по семейство врагове, Filter/Sort, Version в UI, достъпност — тук само се използват като условия на предизвикателства.
- Act 1 = 11 главни + 13 странични куеста. Ако се споменават босове по актове: Vesperion — Act 3, Ashkarath — Act 4 (дизайн пакет8-038; обратното в пакет8-117 е разминаването, което пакет 9 задача 1 поправя).
- Термини по paket8-098: `World Seed` / UI етикет `Seed` (BG „Seed на света“ / „Seed“; не „семе“, не „сийд“), `Hardcore` / `Solo` / `Speedrun` като имена на режими, `Fragments` / „Фрагменти“ (не shard за валутата), `enemy-family loot tables` / „loot таблици по семейство врагове“ (не голо „фамилни таблици“), `Slain by {killer}` / „Убит от {убиец}“, `Version` / „Версия“ в UI (не голо `Build` за версията на играта), `run timer` / „таймер на пробега“, `split` / „сплит“, `Personal Best (PB)` / „личен рекорд (PB)“.

## Направено / Липсва / Чака решение

**Направено:** точно 20 пълни описания на seed предизвикателства на английски, номерирани 1–20. Всяко има име, режим/условия, правила, цел и условие за неуспех, и как се споделя с код по формата от paket8-092.

**Липсва (честно):** системите са проектирани, не е твърдяно, че са имплементирани; не е проверявано в игра дали seed-ът определя всичко, което предизвикателствата предполагат (карта, loot, врагове, магазини), нито дали един и същ seed дава еднакъв свят между различни версии на играта. Няма сървър, акаунти, онлайн класации или автоматична проверка — споделянето е текст, който играчът копира и праща сам.

**Чака решение:** одобрение на имената/обхватите/числата; кои предизвикателства са официални (в играта) и кои са само примери за споделяне между играчи; дали резултатът от предизвикателство се маркира като „предизвикателство“ в мемориала/PB екрана (отвореният въпрос от paket8-092).

## Разлика спрямо пакет 8

- paket8-079: 20 кратки шаблона за споделяне/покана (текст, който играчът копира), без правила на предизвикателство.
- paket8-092: спецификация на формата на кода (`TV1-SEED-…`, `TV1-CHAL-…`, checksum, валидация) и границите на моддинга, без конкретни предизвикателства.
- Тук (следващо ниво): 20 **пълни** предизвикателства — име, условия в кода, правила, цел/неуспех и честно описание какво кодът гарантира и какво не. Шаблоните от paket8-079 остават текстът за покана; форматът от paket8-092 остава транспортът; тук е съдържанието, което се транспортира.

## Честна бележка: checksum ≠ анти-чит (задължителна, не се маха от текстовете)

Checksum-ът в кода (paket8-092) лови грешки при преписване и случайна повреда на кода. Той **не е анти-чит**: без сървър няма истински анти-чит и текстовете не твърдят обратното. Който иска, може да си направи валиден код с какъвто seed иска — изборът на seed е одобрено решение, не измама. Затова предизвикателствата по-долу са честни покани между играчи: условията са в кода, резултатният екран (мемориал/PB) показва същия код за сверка, а сверката е социална — който споделя резултат, споделя и кода. Нито едно описание не обещава награда, публична класация или автоматична проверка.

Игрови текст на бележката (английски, за екран на предизвикателство):

> The code's checksum catches copying mistakes. It is not anti-cheat, and there is no server checking your run. A challenge is an honest agreement: same code, same rules, result shared by hand.

Формат на кодовете по-долу: примери от типа `TV1-CHAL-XXXXXX-…-XXXX` са **илюстрация на формата от paket8-092, ЧЕРНОВА ЗА ОДОБРЕНИЕ** — не са реални кодове и не се обещават на играча като работещи. Условията на предизвикателството са в кода, не в текста около него.

## 20 предизвикателства (игрови текстове на английски)

### 1. First Road, Same Road

- **Mode / scope:** Standard; Act 1 main quests (11) — ЧЕРНОВА ЗА ОДОБРЕНИЕ дали обхватът е само главната линия.
- **Rules:** Enter the shared World Seed exactly as given. No mode flags. Mercenaries allowed. Deaths are allowed and recorded normally.
- **Goal:** Finish the Act 1 main line on this seed.
- **Failure:** None — this is an invitation, not a test. Share where the road stopped you, if it did.
- **Share:** `TV1-SEED-XXXXXX-XXXX` (example format only). Same road, your own walk.

### 2. The Whole Vale of Act 1

- **Mode / scope:** Standard; Act 1 complete — 11 main + 13 side quests.
- **Rules:** Shared World Seed. Every side quest you can reach must be attempted before the final main quest is closed. ЧЕРНОВА ЗА ОДОБРЕНИЕ: какво значи „attempted“ за куест, който стане недостъпен.
- **Goal:** Close Act 1 with no side quest left untouched on this seed.
- **Failure:** Finishing the main line with side quests unattempted ends the challenge as incomplete — say so honestly when you share the result.
- **Share:** `TV1-CHAL-XXXXXX-…-XXXX` (example format only).

### 3. One Life, Shared Road

- **Mode / scope:** Hardcore; Act 1 main quests (11).
- **Rules:** Shared World Seed, Hardcore flag in the code. One life. The memorial records the killer if you fall.
- **Goal:** Finish the Act 1 main line alive.
- **Failure:** Death ends the challenge and writes the memorial line — `Slain by {killer}`, level, seed. Share the line; it is the result.
- **Share:** `TV1-CHAL-XXXXXX-…-XXXX` (example format only). Read the Hardcore warning before you confirm.

### 4. Alone on the Same Seed

- **Mode / scope:** Solo; Act 1 main quests (11).
- **Rules:** Shared World Seed, Solo flag in the code. No mercenaries may be hired at any point in the run.
- **Goal:** Finish the Act 1 main line with no hired help.
- **Failure:** Hiring a mercenary ends the challenge as broken, even if the run continues. Deaths are allowed; the killer is recorded each time.
- **Share:** `TV1-CHAL-XXXXXX-…-XXXX` (example format only).

### 5. Hardcore and Alone

- **Mode / scope:** Hardcore + Solo; Act 1 main quests (11). ЧЕРНОВА ЗА ОДОБРЕНИЕ: дали режимите се комбинират и как се записват в кода.
- **Rules:** Shared World Seed, both flags in the code. One life, no mercenaries.
- **Goal:** Finish the Act 1 main line alive and alone.
- **Failure:** Death ends the run and the challenge. Hiring help breaks the challenge before death can.
- **Share:** `TV1-CHAL-XXXXXX-…-XXXX` (example format only).

### 6. Beat Your Own Clock

- **Mode / scope:** Speedrun; Act 1 main quests (11).
- **Rules:** Shared World Seed, Speedrun flag in the code. The run timer and splits are shown; your Personal Best (PB) on this seed is yours to defend.
- **Goal:** Finish once to set a PB, then finish again faster on the same seed.
- **Failure:** An unfinished run sets no PB. There is no public ranking — compare splits only with whoever you share the code with.
- **Share:** `TV1-CHAL-XXXXXX-…-XXXX` (example format only), plus your time as plain text if you wish.

### 7. The Seed That Ended a Hero

- **Mode / scope:** Hardcore; scope = reach at least the level of the fallen hero named in the invitation. ЧЕРНОВА ЗА ОДОБРЕНИЕ: дали нивото се носи в кода или само в текста на поканата.
- **Rules:** The seed comes from a memorial line: name, level, killer. Enter it in Hardcore and walk the same road.
- **Goal:** Pass the fallen hero's level alive — or finish the act, whichever comes first.
- **Failure:** Death writes your own memorial line beside theirs. Share both lines; that is the honest comparison.
- **Share:** Memorial line + `TV1-CHAL-XXXXXX-…-XXXX` (example format only).

### 8. No Shopping on This Road

- **Mode / scope:** Standard; Act 1 main quests (11). ЧЕРНОВА ЗА ОДОБРЕНИЕ: дали „no shopping“ може да се носи като условие в кода или е само договорка между играчи.
- **Rules:** Shared World Seed. Buy nothing: no gear, no potions. Selling and quest gold rewards are allowed; what the road drops is what you wear.
- **Goal:** Finish the Act 1 main line on found equipment alone.
- **Failure:** A single purchase breaks the challenge. If the code cannot enforce it, say so in the invitation — the checksum will not catch it, and the text must not pretend it will.
- **Share:** `TV1-CHAL-XXXXXX-…-XXXX` (example format only).

### 9. Fragments Only

- **Mode / scope:** Standard; Act 1 (11 main + 13 side quests). ЧЕРНОВА ЗА ОДОБРЕНИЕ: зависи от имплементацията на Fragments валутата.
- **Rules:** Shared World Seed. Spend Fragments where the game allows; hoard gold unspent for the whole act. ЧЕРНОВА ЗА ОДОБРЕНИЕ: дали има изключения (напр. лечение).
- **Goal:** Close Act 1 having spent no gold.
- **Failure:** Spending gold breaks the challenge; earning quest gold does not.
- **Share:** `TV1-CHAL-XXXXXX-…-XXXX` (example format only).

### 10. One Family's Table

- **Mode / scope:** Standard; Act 1 main quests (11). ЧЕРНОВА ЗА ОДОБРЕНИЕ: зависи от имплементацията на enemy-family loot tables.
- **Rules:** Shared World Seed. Choose one enemy family before you begin and name it in your invitation text; equip only loot dropped by that family, plus your starting gear.
- **Goal:** Finish the Act 1 main line dressed by a single family's loot table.
- **Failure:** Equipping another family's drop breaks the challenge. The code carries the seed and mode; the family choice is part of the honest agreement, not the checksum.
- **Share:** Family name + `TV1-CHAL-XXXXXX-…-XXXX` (example format only).

### 11. Retreat Is a Skill

- **Mode / scope:** Hardcore; Act 1 main quests (11).
- **Rules:** Shared World Seed, Hardcore flag in the code. Before every boss attempt, return to safety once to heal and prepare — the challenge rewards the loop: meet strength, withdraw, grow, return.
- **Goal:** Finish the Act 1 main line alive, with no boss attempted on a first meeting.
- **Failure:** Death ends the run. Attacking a boss on first sight breaks the challenge even if you win.
- **Share:** `TV1-CHAL-XXXXXX-…-XXXX` (example format only).

### 12. The Quiet Inventory

- **Mode / scope:** Standard; Act 1 (11 main + 13 side quests). ЧЕРНОВА ЗА ОДОБРЕНИЕ: зависи от имплементацията на Filter/Sort в инвентара.
- **Rules:** Shared World Seed. Before each main quest is closed, sort your inventory with Sort by rarity (ЧЕРНОВА ЗА ОДОБРЕНИЕ: точните опции за сортиране) and sell or store everything the Filter shows as unused. ЧЕРНОВА ЗА ОДОБРЕНИЕ: дефиницията на „unused“.
- **Goal:** Close Act 1 with an inventory you can read at a glance.
- **Failure:** None recorded by the game — this challenge is a discipline, shared by screenshot or not at all. The text does not claim the code can check it.
- **Share:** `TV1-SEED-XXXXXX-XXXX` (example format only).

### 13. Same Seed, Second Hero

- **Mode / scope:** Standard; Act 1 main quests (11), played twice on one seed.
- **Rules:** Finish the act once on the shared World Seed. Then start a new hero on the identical seed and finish again, making different choices where the road allows.
- **Goal:** Two finished runs, one seed, two stories — compare what the seed fixed and what you changed.
- **Failure:** Changing the seed between runs voids the comparison.
- **Share:** `TV1-SEED-XXXXXX-XXXX` (example format only), with both results as plain text.

### 14. Splits Between Friends

- **Mode / scope:** Speedrun; Act 1 main quests (11).
- **Rules:** One shared World Seed, Speedrun flag in the code, agreed by everyone taking part. Each player finishes once and shares their splits by hand.
- **Goal:** Compare split by split where the road is won and lost — not only the final time.
- **Failure:** A run on a different seed or different Version is not comparable; the invitation must state the game Version the seed was generated on, and a mismatch is a warning, not a disqualification.
- **Share:** `TV1-CHAL-XXXXXX-…-XXXX` (example format only) + splits as plain text. No public ranking.

### 15. The Long Way Through Act 2

- **Mode / scope:** Standard; Act 2. ЧЕРНОВА ЗА ОДОБРЕНИЕ: обхватът на Act 2 (брой куестове) не е потвърден в този доклад и не се измисля тук.
- **Rules:** Shared World Seed carried over from a finished Act 1, or a fresh seed agreed in the invitation — state which. Mercenaries allowed.
- **Goal:** Finish Act 2 on the agreed seed.
- **Failure:** Deaths are allowed and recorded; abandoning the seed ends the challenge as unfinished, which is also an honest result to share.
- **Share:** `TV1-CHAL-XXXXXX-…-XXXX` (example format only).

### 16. Ashkarath, One Life

- **Mode / scope:** Hardcore; Act 3, up to and including Vesperion (Act 3 по канона: данните). ЧЕРНОВА ЗА ОДОБРЕНИЕ: точният обхват преди боса.
- **Rules:** Shared World Seed, Hardcore flag in the code. The run begins where the invitation states — state the starting point plainly, because the code carries conditions, not your history.
- **Goal:** Face Ashkarath in Hardcore on this seed and live.
- **Failure:** Death anywhere on the way ends the challenge; the memorial records the killer, boss or not.
- **Share:** `TV1-CHAL-XXXXXX-…-XXXX` (example format only).

### 17. Vesperion, Alone

- **Mode / scope:** Solo; Act 4, up to and including Ashkarath (Act 4 по канона: данните). ЧЕРНОВА ЗА ОДОБРЕНИЕ: точният обхват преди боса.
- **Rules:** Shared World Seed, Solo flag in the code. No mercenaries for the whole stated scope.
- **Goal:** Face Vesperion alone on this seed.
- **Failure:** Hiring help breaks the challenge; death records the killer and may be retried only as a new, honestly labelled attempt.
- **Share:** `TV1-CHAL-XXXXXX-…-XXXX` (example format only).

### 18. Readable Road

- **Mode / scope:** Standard; Act 1 main quests (11), with Accessibility settings on. ЧЕРНОВА ЗА ОДОБРЕНИЕ: зависи от имплементацията на достъпността.
- **Rules:** Shared World Seed. Turn on Colorblind Mode and set Text Size to the largest option (ЧЕРНОВА ЗА ОДОБРЕНИЕ: точните стъпки на настройката) for the whole run, whether you need them or not.
- **Goal:** Finish the act and report honestly what became easier to read and what became harder.
- **Failure:** None — this challenge exists so the settings are tested by many eyes, not only by those who depend on them.
- **Share:** `TV1-SEED-XXXXXX-XXXX` (example format only) + your notes as plain text.

### 19. Version to Version

- **Mode / scope:** Standard; Act 1 main quests (11), replayed after a game update. ЧЕРНОВА ЗА ОДОБРЕНИЕ: зависи от това дали seed-ът дава еднакъв свят между версии.
- **Rules:** Keep a seed code from before the update, with its game Version noted. After updating, enter the same code; if the game warns that the seed is from another Version, continue and observe.
- **Goal:** Report what stayed the same and what changed on the identical seed.
- **Failure:** None — a changed world is a finding, not a broken challenge. Do not claim the seed is version-proof until this has been tested.
- **Share:** Old code + old Version + new Version, as plain text.

### 20. The Memorial Exchange

- **Mode / scope:** Hardcore; open scope agreed in the invitation.
- **Rules:** Each player sends the other a memorial line and its seed code. Each walks the other's road in Hardcore, under the conditions in the code.
- **Goal:** Outlive the other hero's level on their seed — or add your line beneath theirs.
- **Failure:** Death is the expected teacher here; the memorial records the killer, and both lines are shared back. No prize is promised, and none is implied.
- **Share:** Memorial line + `TV1-CHAL-XXXXXX-…-XXXX` (example format only), exchanged by hand.

## Проверка на бройката (машинно)

- Предизвикателства: 20, номерирани 1–20 като заглавия на записите.
- Всяко предизвикателство има режим/обхват, правила, цел, неуспех и споделяне с код.
- Общо: 20. Точно. Бройката е проверена с grep по номерираните заглавия (резултатът е докладван на родителския агент).

## Честни липси / чака решение

- Системите (seed условия в код, Fragments, enemy-family loot tables, Filter/Sort, Accessibility, Version предупреждение) са проектирани в пакет 8, не е твърдяно, че са имплементирани; предизвикателства 9, 10, 12, 18 и 19 зависят пряко от имплементацията и са маркирани на място.
- Не е проверявано дали кодът може да носи всички условия, които текстовете предполагат (напр. „no shopping“ в задача 8 и избор на семейство в задача 10 са честно отбелязани като договорка, не като проверка от кода).
- Checksum ≠ анти-чит — бележката по-горе е част от доставката и не бива да се маха при одобрение на текстовете; без сървър няма автоматична проверка, класация или награда.
- Примерните кодове са илюстрация на формата от paket8-092, ЧЕРНОВА ЗА ОДОБРЕНИЕ, не работещи кодове.
- Нищо не е публикувано и нищо не е вкарано в играта.
