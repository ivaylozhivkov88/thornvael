# Thornvael — одит на баланса на босовете: TTK и фази (задача 82, пакет 6)

- Дата: 2026-12-22
- HEAD: 9d1896a (леко копие `~/workspace/thornvael-q52/thornvael`; файлове с `git show HEAD:<path>`, имена с ограничен `git ls-tree --name-only` по папки; без клониране, без пълно сканиране, без пълен grep)
- Честно проверено: `public/data/monsters.json` (44 семейства + 4 актови боса + 5 palette tier-а), четирите `src/worlds/act*-world.map.json` (всички единици с `bossMods`, zone objective-и), четирите boss lair карти `src/missions/{weeping-ossuary,gullet-of-dunes,drowned-choir,cinder-throne}.map.json`, `src/mission.ts` (BUILT_IN регистър и alias-и на актовите карти), `public/data/campaign.json` (50 node-а и техните `map` ключове), `src/sim/combat.ts` (конструктор на поставените единици, `bossTick`, on-hit affix ефекти), `src/sim/super-uniques.ts` (20 дефиниции, `spawnSuperUniqueInPack`, `applyAffixStatBonuses`), `src/sim/data.ts` (`monsterFamilyById`), `src/main.ts` (`authorZoneObjectives`, `updateBossRuntime` — фазовият runtime), `src/missioncontent.ts` (`bossPhaseAtHp`), `public/data/content/bosses.json` (16 поименни боса с фази), `src/data/act2|3|4/bosses.json`, тестовете `boss-balance-probe`, `boss-encounters`, `boss-telegraphs`, `boss-content`, `act3-vesperion-boss`, `act2-super-uniques` (четени, не пускани), и предишния `ivan-difficulty-audit.md`.
- Честно НЕпроверено: не е играно и не е пускана симулация. TTK е аритметичен модел (предположенията са изписани по-долу), не измерване. Не е проверено дали dormant/vip единиците се активират коректно в жив проход, нито respawn/repopulate пътят за super-unique-и извън zone objective-ите (в `main.ts` единственият намерен извикващ на `spawnSuperUniqueInPack` е `authorZoneObjectives`). Telegraph артът е проверен само чрез теста, не визуално.
- Нищо не е вкарано в играта. Всички числа за промяна са предложение за одобрение, старо срещу предложено, без код за директно вкарване.

## Вече одитирано (не се прави втори път)

От `ivan-difficulty-audit.md` се ползват като основа, без повторение: Morvessa 1534 HP и probe измерването ѝ (L8, 43–65 s при победа), Gorrathul 4698 HP като извън скалата, липсващите Vesperion/Ashkarath на актовите world карти, bossMods без стат ефект по поставения път, XP бюджетът и очакваните нива в края на актовете (8 / 10–11 / 12 / 13–14), трите паралелни системи за трудност. Тази задача добавя: поименно потвърждение с числа, TTK по всички босове, фазите (къде реално работят и къде не) и две корекции към предишния одит (lair картите и on-hit ефектите, виж по-долу).

## Модел и предположения за TTK

- HP/щета на поставена единица: `baseHp/baseMin/baseMax` от `monsters.json` × palette tier (HP ×1.0/1.35/1.75/2.25/2.9, щета ×1.0/1.25/1.55/1.9/2.35 за tier 1–5), после bossMods от конструктора в `combat.ts` в реда на картата, със закръгляне на всяка стъпка: `fire/cold_enchanted` HP ×1.15, `extra_fast` ×1.1, `stone_skin` ×1.25, `magic_resistant` ×1.15, `boss` ×1.8 и +5/+8 щета, `spectral_hit` +3/+5, `blessed_aura` +4/+4.
- Super-unique по spawn пътя (`spawnSuperUniqueInPack`): HP = baseHp × palette × 1.45 × `hpMult` (само Thornmaw има 0.78), щета = base × paletteDmg × 1.3, после пълната affix таблица от `applyAffixStatBonuses` (включително `extra_strong` HP ×1.2 и +6/+10, `cursed` +3/+5, `mana_burn` +3/+6, `lightning_enchanted` HP ×1.15 и +2/+8, `teleporting` +5 def).
- Поставен на карта super-unique id като family (само Act 1): `monsterFamilyById` синтезира семейство с baseHp ×1.45 и щета ×1.3 (`superUniqueAsFamilyDef`), после tier и само конструкторските модове. Затова един и същ бос има различни числа по двата пътя.
- Герой: Warrior, очаквано ниво от difficulty одита (Act 1 финал L8, Act 2 L10–11, Act 3 L12, Act 4 L13–14), 3/5 от stat точките в Body, средно оръжие за tier-а, само melee, без заклинания/скилове/аури/наемник. Ефективен DPS за модела: L8 28–40 (котва: Morvessa probe), Act 2 30–40 (срещу Gorrathul 20–30 заради stone_skin + boss def/absorb върху Golem шаблон), Act 3 36–48, Act 4 45–60. TTK = HP / DPS. Който играе с наемник и заклинания, ще е по-бърз; caster без Body точки ще е по-бавен и по-крехък — това вече е записано в difficulty одита и не се повтаря.

## Направено

### 1. Потвърждение поименно: Gorrathul, Vesperion, Ashkarath (+ Morvessa за котва)

Четирите актови боса съществуват като семейства в `monsters.json` (`bosses`): Morvessa 460 HP 16–24, Gorrathul 720 HP 22–34, Vesperion 580 HP 20–30, Ashkarath 980 HP 26–40. Всеки има ДВЕ поставяния в данните — на актовия world (кампанийния път) и/или в отделна 48×48 lair карта — с различни модове и различни числа:

| Бос | Поставяне | Tier / bossMods | HP (сметка) | Щета | TTK модел |
|---|---|---|---|---|---|
| Morvessa | act1-world, m11 objective | t5, `fire_enchanted` | 460×2.9×1.15 = **1534** | 42–62 | 38–55 s при L8 |
| Morvessa | lair `weeping-ossuary` | t5, `extra_fast`, `magic_resistant` | 460×2.9×1.1×1.15 = **1687** | 38–56 | 42–60 s |
| Gorrathul | act2-world, m23 objective | t5, `extra_strong`, `stone_skin`, `boss` | 720×2.9×1.25×1.8 = **4698** | 57–88 | **157–235 s** при L10–11 |
| Gorrathul | lair `gullet-of-dunes` | t5, `cold_enchanted`, `extra_fast` | 720×2.9×1.15×1.1 = **2641** | 55–85 | 78–110 s |
| Vesperion | act3-world | — | **няма единица** | — | — |
| Vesperion | lair `drowned-choir` | t5, `magic_resistant`, `spectral_hit` | 580×2.9×1.15 = **1934** | 50–76 | 40–54 s при L12 |
| Ashkarath | act4-world | — | **няма единица** | — | — |
| Ashkarath | lair `cinder-throne` | t5, `fire_enchanted`, `stone_skin` | 980×2.9×1.15×1.25 = **4085** | 65–100 | **74–102 s** при L13–14 |

Потвърдено от difficulty одита: Gorrathul на кампанийния път е 4698 HP и е извън скалата (3.06× Morvessa при около 2 нива и един tier оръжие напред); Vesperion и Ashkarath ги няма в `act3-world`/`act4-world` (проверено поименно по family на всички единици; най-силните врагове там са 476 HP ironbark и 885 HP silt-colossus, виж т. 3), а Act 3/4 зоните нямат нито един objective.

Корекция/уточнение към предишния одит: Vesperion и Ashkarath не липсват от данните изобщо — поставени са в lair картите `drowned-choir` и `cinder-throne`, регистрирани в `BUILT_IN` в `src/mission.ts` (ключат се с `?mission=drowned-choir` / `cinder-throne`), заедно с lair версии на Morvessa и Gorrathul. Но нито един от 50-те node-а в `campaign.json` не сочи към lair ключ: Act 2–4 мисиите са `m12-128`…`m46-256`, които `actWorldAliases` в `mission.ts` пренасочва към актовите world карти. Тоест по кампанийния път финалните босове на Act 3 и 4 наистина липсват; lair-овете са достижими само ръчно през URL параметър. Също така lair Gorrathul (2641 HP) вече е в диапазона 2200–2600, предложен в difficulty одита за кампанийния — двете поставяния на един бос се разминават с 2057 HP.

Втора корекция: bossMods „без ефект" по поставения път са само без СТАТ ефект. On-hit ефектите работят и за поставени единици (`eliteOnHit` и strike aftermath в `combat.ts`): `cursed` дава 50% шанс за Weaken при удар на боса, `mana_burn` гори 10 мана, `lightning_enchanted` връща 2–5 Air щета при получен удар, `teleporting` веднъж при падане под 1/3 HP лекува до прага и blink-ва. Единственият мод без никакъв ефект по поставения път е `extra_strong` — а той стои точно на Gorrathul (кампания), Skara и Thornmaw (поставената му дублираща единица). Ако конструкторът получи пълната affix таблица, Gorrathul става 4698×1.2 = 5638 HP и 63–98 щета, както вече е отбелязано.

### 2. Останалите босове: поименно, с HP, щета и TTK

**Act 1 поименни (поставени на act1-world, числа по поставения път):**

| Бос | Tier / модове на картата | HP | Щета | TTK |
|---|---|---|---|---|
| Grok'tar (m01 warcamp objective) | t2, `extra_fast`, `fire_enchanted`, `boss` | 239 | 20–32 | 12–17 s |
| Mordred the Ashen | t1 (без tier поле), `boss` | 288 | 17–28 | 10–14 s |
| Krag Ironhide (m09 objective) | t2, `fire_enchanted`, `extra_fast`, `magic_resistant`, `boss` | 616 | 22–37 | 19–28 s |
| Siege Commander Velen | t2, `boss` | 324 | 18–29 | 9–12 s |
| Thornmaw the Ironroot (m01-bluff `su` objective) | spawn път, t5, `extra_strong`, `stone_skin`, `cursed`, hpMult 0.78 | 788 | 40–64 | 30–44 s при L5–6 |
| Malgath, Chanter of the Pyre (m06 `su` objective) | spawn път, t4, `fire_enchanted`, `magic_resistant` | 199 | 16–28 | 7–10 s |
| Krazak, the Volt Stalker | поставен t2, `lightning_enchanted`, `extra_fast` | 90 | 6–13 | 3–5 s |
| Skara, Matron of Frostquills | поставен t2, `cold_enchanted`, `extra_strong` (без стат ефект) | 85 | 12–20 | 3–5 s |

Бележки: Thornmaw и Malgath се трансформират от `authorZoneObjectives` в `main.ts` (zone objective с `su` → `spawnSuperUniqueInPack` върху маркираната единица), затова числата им са по spawn пътя, не по картата. И двамата имат и по една дублираща поставена единица със същото family извън objective-а (Thornmaw t3 с модове = 508 HP 20–33; Malgath t3 = 155 HP 15–25) — два Thornmaw-а и два Malgath-а в един акт. Krazak и Skara нямат `su` objective, затова остават на поставените си числа (90/85 HP), далеч под spawn дефинициите си (174/172 HP). Grok'tar, Mordred, Krag и Velen също нямат `su` objective (kind `boss` или никакъв), затова spawn числата от дефинициите им (346/532/835/580 HP) никога не се прилагат; живи са поставените.

**Act 2 super-unique-и (всичките 4 имат `su` zone objective, spawn път):**

| Бос | Зона | Tier / модове | HP | Щета | TTK |
|---|---|---|---|---|---|
| Vekor, the Arc Carapace | m16 | t4, `lightning_enchanted`, `stone_skin` | 319 | 19–38 | 8–11 s |
| Ssorath, the Venom Patriarch | m17 | t5, `extra_fast`, `lightning_enchanted`, `spectral_hit` | 521 | 36–59 | 13–17 s |
| Khepri, the Sunken Embalmer | m19 | t5, `extra_fast`, `cursed`, `mana_burn` | 509 | 33–57 | 13–17 s |
| Zara, the Crimson Prowler | m22 | t4, `extra_strong`, `cursed`, `fire_enchanted` | 243 | 30–48 | 6–8 s |

**Act 2 поименни от `content/bosses.json` без собствена единица:** Lady Selene (m16) и Matriarch Voss (m19) имат записани `family`/`tier`/`mods` в content данните (witch-doctor t4; maggot-swarm t4) и на картата наистина стоят такива единици с `boss` мод: witch-doctor 376 HP 23–38 (TTK 9–13 s) и maggot-swarm 223 HP 16–27 (TTK 6–7 s). Но family-то им не е `lady-selene`/`matriarch-voss`, затова фазовият runtime не ги намира (виж т. 4).

**Act 3 и Act 4: поименни босове, които съществуват като дефиниции, но не са поставени никъде по кампанийния път:**

- Super-unique дефиниции без zone objective и без единица на картата (spawn числата са хипотетични, ако се вържат): Act 3 — Zulmar, High Hexer of the Mire (389 HP 32–50), Elder Thunderbough (1164 HP 39–66, TTK 24–32 s), Ignisweb, the Burning Matron (260 HP 28–46), Valkor, the Rimewing (141 HP 18–30); Act 4 — Valgor, the Shattered Warden (1198 HP 46–70, TTK 20–27 s), Kragg, the Cinderforge Overseer (1213 HP 52–82, TTK 20–27 s), Lord Varakh, the Seal Keeper (682 HP 50–74), Gorgath, Harvester of Cinders (745 HP 47–72).
- Content босове с фази и мисии, но без единица с това family на съответната карта: Baron Vane (m33), Vesperion (m34), Lord-Captain Korvus (m35), Elder Juggernaut (m32), Arch-Mage Malrik (m39), Arch-Warden Korrath (m45), Ember Overlord Vorak (m46). Ashkarath е вързан към `cinder-throne` — единственият от тази група, чиято мисия сочи към карта, на която наистина стои, но тази мисия не е node в кампанията.
- Най-силното, което реално стои на Act 3/4 картите, са безименни елити с bossMods: Act 3 — 12 единици, max 476 HP 22–35 (ironbark t4, `magic_resistant`+`cold_enchanted`, TTK 10–13 s), нито една с `boss` мод и нито една vip; Act 4 — 12 единици, max 885 HP 37–58 (silt-colossus t5, `fire_enchanted`+`extra_fast`+`magic_resistant`, TTK 15–20 s), също без `boss` мод и без vip. За сравнение Act 1 финалът е 1534 HP, Act 2 финалът 4698 HP: Act 4 „финалът" по кампанийния път е по-слаб от Act 1 финала.

**Не-runtime таблици (вече отбелязани в difficulty одита, тук само за пълнота на фазовата картина):** `src/data/act2|3|4/bosses.json` описват 9 боса с нива 17–40, HP 680–4200 и фази с `hpPct` прагове 100/65/60/55/50/30/25 — нито един от тях (Hexer Saelen, Admiral Vargash, Iron Juggernaut и т.н.) не е поставен и таблицата няма потребител в прочетения runtime.

### 3. Фази, enrage, призовавания, telegraph — какво реално работи

Има три отделни слоя и те не са вързани един за друг:

**Слой А — `bossTick` в `combat.ts` (само 4-те актови боса, по family):** периодични способности на фиксирани тикове (25 тика = 1 s), без HP прагове освен един, без enrage, без windup/telegraph време — ударът е instant `strike` в тика, в който условието съвпадне:

- Morvessa: Brood Hatch — на всеки 80 тика (3.2 s) ИЛИ при HP под 60% събужда до 2 скрити съюзни единици (единственият HP праг в целия `bossTick`; на act1-world обаче до нея стои Velen, не скрити broodlings — призоваването зависи от скрити единици на картата); Poison Spray на 35 тика (1.4 s), до 6 плочки, 12–26 Earth + Poison; Spine Lash на 30 тика (1.2 s), до 1.6 плочки, 22–40 physical + Slow + knockback. Суров входящ DPS при постоянно стоене в обхват: около 13 (spray) + 25 (lash) преди hit chance/resist/absorb.
- Gorrathul: Holy Freeze аура на 25 тика (1 s), радиус 5.5, 4–9 Water + Slow; Subterranean Charge на 50 тика (2 s), от 3–8 плочки се телепортира до целта и удря 25–50 physical + Slow. Сурово около 6.5 + 18.5 DPS. Acid cleave от `role` текста в `monsters.json` няма в кода.
- Vesperion: Ball Lightning на 35 тика, до 7 плочки, 18–38 Air + половин щета на съседи; Soul Siphon на 45 тика (1.8 s) — гори 25 мана, лекува себе си с толкова и удря 14–20 Astral; Frost Nova на 55 тика (2.2 s), радиус 4, 15–31 Water + Slow. Сурово около 39 DPS сборно. Всичко това е мъртъв код по кампанийния път, защото единицата липсва; работи само в lair-а, където Vesperion е kind Golem (melee шаблон, cd 32), въпреки че семейството е caster/ranged.
- Ashkarath: Hellfire Breath на 40 тика (1.6 s) 24–48 Fire + Burn; Fire Ring на 70 тика (2.8 s) 18–36 Fire + Burn в радиус 4; Bone Prison на 90 тика (3.6 s) — Stone статус 45 тика без проверка за дистанция; Red Lightning на 50 тика (2 s) 26–52 Fire + 13–32 Astral. Сурово около 61 DPS сборно преди resist — при TTK 74–102 s това е най-тежкият входящ профил в играта и се носи само с resist/отвари/излизане от обхват, не с HP бар от 480–510.

**Слой Б — фазови прагове от `public/data/content/bosses.json`, изпълнявани от `updateBossRuntime` в `main.ts`:** 16 поименни боса имат `phases` с `hp_pct` прагове (финалните и късните: 100/66/33/10; Act 1 поименните: само 50; Selene 66/33, Voss 60/25, Elder Juggernaut и Malrik 100/50 и 100/40). При пресичане на праг runtime-ът: показва реплика, след 1.2 s показва `telegraph_line` от `special_callouts` (т.е. „телеграфът" идва след началото на фазата, не преди удар), слага Haste и Shield за 600 тика (24 s; щит 20/40/60/80 по индекс на фазата), пуска ring fx и ако героят е до 6 плочки — instant Fire удар 6+p×4 до 10+p×6. Прагът 100 означава, че първата „фаза" се задейства веднага при пълен HP (начална фаза -1), включително щита и удара, ако героят вече е близо. Enrage като механика няма; има само `enrage` реплика в boss-extra данните. Критичното: runtime-ът намира боса по `family === boss.id` (или super-unique id) в текущата мисия. Затова фазите реално работят само за Grok'tar, Mordred, Krag, Velen, Morvessa, Gorrathul (и Ashkarath в lair-а). За Lady Selene, Matriarch Voss, Baron Vane, Vesperion, Lord-Captain Korvus, Elder Juggernaut, Arch-Mage Malrik, Arch-Warden Korrath и Ember Overlord Vorak единица с това family няма — фазите, репликите и callout-ите им никога не се задействат по кампанийния път, въпреки че тестът `act3-vesperion-boss` проверява, че данните са вързани към мисията.

**Слой В — telegraph арт:** `tests/boss-telegraphs.test.ts` проверява 16 файла (4 боса × cone/ring/glyph/line) в `public/boss-telegraphs/` и позиционирането им. В прочетения sim код обаче няма windup състояние, което да показва telegraph преди удар: `bossTick` способностите и фазовият удар са instant. Тоест артът съществува, механиката „виж го, излез от зоната" в данните/кода, които прочетох, липсва. Signature способностите в `super-uniques.ts` и `monster-info.ts` (напр. Thornmaw „telegraphed windup slam", Zara „berserk below 40% health", Gorgath „Ember Fury") са текст за codex/inspect — в `combat.ts` няма код, който да ги изпълнява по super-unique id; super-unique-ите се бият само с affix модовете и шаблона си.

Обобщение за фазите: честното „има фази" важи само за 6 боса по кампанийния път (4 Act 1 поименни с по един праг 50% + Morvessa и Gorrathul с 100/66/33/10), и тези фази са реплика + Haste/Shield + един instant удар, не промяна на способности. Enrage механика липсва навсякъде. Призоваване има само Morvessa (Brood Hatch) и то зависи от скрити единици на картата. Telegraph като предупреждение преди удар липсва в sim-а.

### 4. Работят ли bossMods по поставения път — обобщение

- Конструкторът (`combat.ts`) обработва статовете на 8 мода: `fire_enchanted`, `cold_enchanted`, `extra_fast`, `stone_skin`, `magic_resistant`, `spectral_hit`, `blessed_aura`, `boss`.
- On-hit ефекти работят и за поставени единици: `cursed`, `mana_burn`, `lightning_enchanted`, `teleporting`, плюс `fire_enchanted` експлозия при смърт (4–10 Fire в радиус 1.8).
- Без никакъв ефект по поставения път: само `extra_strong` (статовете му +6/+10 щета, +3 acc, HP ×1.2 съществуват само в `applyAffixStatBonuses` по spawn пътя). На картите го носят: Gorrathul, Skara, Thornmaw-дубликатът, 5 безименни Act 1 елита. Също `cursed`/`mana_burn`/`lightning_enchanted`/`teleporting` нямат СТАТ бонусите си по поставения път (+3/+5, +3/+6, +2/+8 и HP ×1.15, +5 def), само on-hit частта.
- Spawn пътят (`spawnSuperUniqueInPack`) прилага пълната таблица, но се извиква само от `authorZoneObjectives` за `su` objective-и: Thornmaw, Malgath и четирите Act 2 super-unique-а. Всички останали дефиниции (Krazak, Skara, 8-те Act 3/4 super-unique-а, spawn числата на Grok'tar/Mordred/Krag/Velen) са мъртви числа по кампанийния път.

## Липсва

1. Vesperion и Ashkarath по кампанийния път: няма единица на act3/act4 world, няма zone objective, няма campaign node към lair картите им. Същото за Baron Vane, Lord-Captain Korvus, Elder Juggernaut, Arch-Mage Malrik, Arch-Warden Korrath, Ember Overlord Vorak — поименни босове с фази в content данните, без тяло на картата.
2. Act 3/4 zone objective-и изобщо (0 от 13 и 0 от 12 зони), затова и 8-те Act 3/4 super-unique дефиниции нямат път до играта.
3. Enrage механика — липсва; има само реплика.
4. Telegraph/windup механика в sim-а — липсва; има арт файлове и `telegraph_line` реплики след началото на фазата.
5. Фазова промяна на способностите — липсва; фазите дават Haste/Shield и един удар, `bossTick` способностите са еднакви от 100% до 0% HP (освен Morvessa hatch прага 60%).
6. `extra_strong` ефект по поставения път — липсва изцяло.
7. Едно число за един бос: Morvessa 1534 срещу 1687, Gorrathul 4698 срещу 2641 по двете поставяния; Thornmaw 788 (objective) срещу 508 (дубликат); Malgath 199 срещу 155. Кое е „истинският" бос, не е записано никъде.

## Чака решение (предложения само за одобрение, старо → предложено)

1. **Gorrathul кампанийно поставяне:** 4698 HP → около 2400–2700 HP, т.е. да се изравни с lair версията му (2641 HP), която вече е в целевия диапазон от difficulty одита. Най-малката промяна с този ефект е махане на `boss` мода от act2-world единицата (4698 / 1.8 = 2610 HP, щета 52–80) или замяна на модовете с lair комплекта `cold_enchanted`+`extra_fast`. Ако едновременно се даде стат ефект на `extra_strong`, целта трябва да се смята от 5638, не от 4698.
2. **Vesperion и Ashkarath:** или да се вържат lair картите им в кампанията (node след m35 и финален node в Act 4), или единиците да се поставят на act3/act4 world с objective. По числа: Vesperion lair 1934 HP / TTK 40–54 s при L12 е здравословен финал и не иска промяна; Ashkarath lair 4085 HP / 74–102 s при входящи около 61 суров DPS е вторият Gorrathul проблем — предложено целево около 3000–3400 HP (например махане на `stone_skin`: 4085 / 1.25 = 3268 HP, щета 65–100 остава) и/или сваляне на Red Lightning периода от 50 на 70 тика. Суровият tier5+`boss` вариант (3028 / 5116 HP) не се препоръчва за Ashkarath.
3. **Act 3/4 поименни босове без тяло** (Vane, Korvus, Elder Juggernaut, Malrik, Korrath, Vorak, Selene, Voss): или да получат единица с family = boss id (или super-unique трансформация през `su` objective, както Act 2), за да заработят фазите им, или content записите да се маркират като не-runtime. Минимална структура, ако се връзват: един `su` objective на зона за 8-те Act 3/4 super-unique-а (spawn числата им вече са в разумен диапазон: Act 3 max 1164 HP, Act 4 max 1213 HP, TTK 20–32 s) и `boss` objective за поименните content босове с HP в стълбата Morvessa 1534 → Gorrathul ~2600 → Vesperion 1934 → Ashkarath ~3300, като междинните босове стоят на 40–70% от финала на акта си.
4. **Фази — минимална структура като предложение (без код):** прагове 66% и 33% за финалните босове (без 100%, който сега стреля при пълен HP), при всеки праг една видима промяна: нова способност се включва или периодът на съществуваща се скъсява (напр. Vesperion Frost Nova само под 66%, Ashkarath Bone Prison само под 33%), плюс telegraph прозорец 0.8–1.2 s преди тежкия удар, в който зоната се показва и ударът може да се избегне. Enrage под 10–15%: +25% скорост на атака, без допълнителна щета, за да не се превръща краят на битката в стена. Съществуващите Haste/Shield сурджове могат да останат, но щитът 80 при последната фаза на Gorrathul удължава точно най-дългата битка в играта — предложено щитът да е фиксиран 20–30, не растящ.
5. **`extra_strong`:** или конструкторът да ползва същата affix таблица като spawn пътя (заедно с корекция 1, иначе Gorrathul става 5638 HP), или модът да се махне от поставените единици, където не работи. Същото важи за стат частта на `cursed`/`mana_burn`/`lightning_enchanted`/`teleporting`.
6. **Дубликати:** Thornmaw и Malgath да останат по един в Act 1 (objective версията), дублиращите поставени единици да се преименуват/премахнат; Krazak и Skara или да получат `su` objective (spawn числа 174/172 HP), или да се приемат като безименни елити на 90/85 HP и дефинициите им да се маркират като неизползвани.
7. **Една истина за числата на боса:** lair и world поставянето на Morvessa/Gorrathul да носят същите модове, или едното поставяне да се обяви за канонично, за да не се балансира един бос два пъти с различни числа.
