# Thornvael — follow-up проверка на скиловете/заклинанията (задача 83, пакет 6)

- Дата: 2026-12-22
- HEAD: `9d1896a` (пълен: `9d1896a4c2aaf3d3b4d1a111e14cac3c5dcf429d`, 2026-12-21, „art(sprites): market props 16 town props (Muse) part 2/6") — проверен с `git rev-parse --short HEAD` в лекото копие `~/workspace/thornvael-q52/thornvael`.
- Източник: `src/skills/trees.ts` от HEAD, прочетен с `git show HEAD:src/skills/trees.ts`; предишна основа: `ivan-skill-descriptions.md` и `ivan-spell-descriptions.md` (и двата също на HEAD `9d1896a`).
- Честно проверено: реалният HEAD; броят и поименният състав на active/passive node-овете в `trees.ts`; наличието/липсата на `legacyId` при всеки active node; tree mana/stamina и cooldownTicks от същия файл (секунди при 25 ticks = 1s, както в предишния доклад).
- Честно НЕпроверено: runtime поведение в игра (задачата е без игра), живо UI показване на „No castable skill yet", legacy изпълнението на 12-те castable (mana/cooldown срещу tree стойностите) и `public/data/spells.json` наново — при същия HEAD това би било повторение на баланс одита, затова не е правено втори път.

## Извод накратко — непроменено

HEAD е същият `9d1896a`, на който е правен баланс одитът. **Непроменено спрямо одита: 12 от 38 active node-а са castable (с `legacyId`), 26 от 38 остават не-castable (без `legacyId`), включително всички 7 tier-5 active apex-а.** Числата не се вкарват отново и одитът не се прави втори път; по-долу е само потвърденият поименен списък на оставащите.

Проверка на броя от данните (`src/skills/trees.ts`): общо 61 node-а (Warrior 15, Mage 16, Archer 15, Necromancer 15); 38 active, 23 passive; точно 12 реда `legacyId:` при node-ове (останалите срещания на думата във файла са коментарът и функцията `skillNodeForHeroSkill` в края). Самият файл го казва в коментара си: active node-ове без `legacyId` „have no cast path yet and are marked as such in the skill-tree UI tooltip".

Разпределение на не-castable по клас: Warrior 6, Mage 7, Archer 7, Necromancer 6 (= 26). Castable по клас: по 3 на всеки клас (= 12).

## Направено

- Потвърден HEAD `9d1896a` — същият като при баланс одита и при `ivan-skill-descriptions.md` / `ivan-spell-descriptions.md`; следователно няма какво да се сравнява старо срещу ново.
- Преброени от `trees.ts`: 38 active, от които 12 с `legacyId` (castable) и 26 без (не-castable); съвпада точно с одита (26/38, 12 castable).
- Изброени поименно по-долу всички 26 оставащи не-castable active node-а с клас, клон, tier, node id и tree цена/cooldown; при всички `legacyId` липсва.
- Потвърдени и 12-те castable поименно с техните `legacyId` стойности (таблица по-долу), за да е списъкът пълен и проверим.

### Оставащи не-castable active node-ове (26, всички без `legacyId` в `src/skills/trees.ts`)

| Node id | Име | Клас | Клон | Tier | legacyId | Tree цена | Tree cooldown |
|---|---|---|---|---|---|---|---|
| war_ber_2 | Cleaving Arc | Warrior | Berserker | 1 | няма | 8 stamina | 75 ticks (3.00s) |
| war_ber_5 | Executioner's Blow | Warrior | Berserker | 4 | няма | 20 mana | 200 ticks (8.00s) |
| war_wrl_1 | Battle Cry | Warrior | Warlord | 1 | няма | 12 mana | 250 ticks (10.00s) |
| war_wrl_3 | War Banner | Warrior | Warlord | 3 | няма | 25 mana | 450 ticks (18.00s) |
| war_wrl_4 | Rallying Roar | Warrior | Warlord | 4 | няма | 28 mana | 500 ticks (20.00s) |
| war_ber_6 | Ironheart Reckoning | Warrior | Berserker | 5 (apex) | няма | 26 mana | 240 ticks (9.60s) |
| mag_pyr_2 | Cinder Bolt | Mage | Pyromancer | 1 | няма | 8 mana | 30 ticks (1.20s) |
| mag_pyr_4 | Fireball Volley | Mage | Pyromancer | 3 | няма | 20 mana | 100 ticks (4.00s) |
| mag_pyr_5 | Meteor Shower | Mage | Pyromancer | 4 | няма | 36 mana | 250 ticks (10.00s) |
| mag_cry_3 | Ice Armor | Mage | Cryomancer | 2 | няма | 18 mana | 300 ticks (12.00s) |
| mag_cry_4 | Glacial Spike | Mage | Cryomancer | 3 | няма | 22 mana | 112 ticks (4.48s) |
| mag_shd_3 | Soul Siphon | Mage | Shadowcaller | 2 | няма | 18 mana | 150 ticks (6.00s) |
| mag_pyr_6 | Caldera Conduit | Mage | Pyromancer | 5 (apex) | няма | 30 mana | 220 ticks (8.80s) |
| arc_mrk_5 | Piercing Longshot | Archer | Marksmanship | 4 | няма | 18 mana | 140 ticks (5.60s) |
| arc_mrk_3 | Heartseeker Volley | Archer | Marksmanship | 5 (apex) | няма | 24 mana | 185 ticks (7.40s) |
| arc_trp_3 | Snare Line | Archer | Trapper | 2 | няма | 12 mana | 95 ticks (3.80s) |
| arc_trp_4 | Caltrop Volley | Archer | Trapper | 4 | няма | 21 mana | 150 ticks (6.00s) |
| arc_trp_5 | Deadfall Cage | Archer | Trapper | 5 (apex) | няма | 25 mana | 190 ticks (7.60s) |
| arc_wnd_3 | Windcut Bolt | Archer | Windrunner | 2 | няма | 11 mana | 85 ticks (3.40s) |
| arc_wnd_5 | Tempest Fusillade | Archer | Windrunner | 5 (apex) | няма | 26 mana | 195 ticks (7.80s) |
| nec_oss_4 | Osseous Lance | Necromancer | Ossuary | 4 | няма | 19 mana | 135 ticks (5.40s) |
| nec_plg_3 | Blight Bolt | Necromancer | Plaguecraft | 2 | няма | 12 mana | 90 ticks (3.60s) |
| nec_plg_4 | Rot Bloom | Necromancer | Plaguecraft | 4 | няма | 20 mana | 145 ticks (5.80s) |
| nec_plg_5 | Plague of Tithes | Necromancer | Plaguecraft | 5 (apex) | няма | 25 mana | 190 ticks (7.60s) |
| nec_thr_4 | Threshold Toll | Necromancer | Threshold | 2 | няма | 11 mana | 88 ticks (3.52s) |
| nec_thr_2 | Rite of Ash | Necromancer | Threshold | 5 (apex) | няма | 28 mana | 190 ticks (7.60s) |

Бележка за tier 5: активните tier-5 node-ове са точно 7 (Ironheart Reckoning, Caldera Conduit, Heartseeker Volley, Deadfall Cage, Tempest Fusillade, Plague of Tithes, Rite of Ash) и нито един няма `legacyId`. Осмият tier-5 node, Ossuary Vault (Necromancer · Ossuary), е passive и не влиза в active броя.

### Castable active node-ове (12, с `legacyId` в `src/skills/trees.ts`) — за пълнота

| Node id | Име | Клас | Клон | Tier | legacyId | Tree цена | Tree cooldown |
|---|---|---|---|---|---|---|---|
| war_ber_4 | Whirlwind | Warrior | Berserker | 3 | `whirlwind` | 18 mana | 150 ticks (6.00s) |
| war_grd_2 | Shield Charge | Warrior | Guardian | 1 | `shield_charge` | 14 mana | 175 ticks (7.00s) |
| war_grd_4 | Iron Bulwark | Warrior | Guardian | 3 | `iron_bulwark` | 22 mana | 350 ticks (14.00s) |
| mag_cry_2 | Frost Nova | Mage | Cryomancer | 1 | `frost_nova` | 16 mana | 150 ticks (6.00s) |
| mag_shd_2 | Phase Blink | Mage | Shadowcaller | 1 | `teleport` | 16 mana | 175 ticks (7.00s) |
| mag_shd_4 | Chain Arc | Mage | Shadowcaller | 3 | `chain_lightning` | 24 mana | 125 ticks (5.00s) |
| arc_mrk_2 | Barbed Volley | Archer | Marksmanship | 2 | `barbed_volley` | 13 mana | 90 ticks (3.60s) |
| arc_trp_1 | Weir Snares | Archer | Trapper | 3 | `weir_snares` | 16 mana | 125 ticks (5.00s) |
| arc_wnd_1 | Gale Pin | Archer | Windrunner | 4 | `gale_pin` | 20 mana | 150 ticks (6.00s) |
| nec_oss_2 | Grave Chill | Necromancer | Ossuary | 2 | `grave_chill` | 14 mana | 100 ticks (4.00s) |
| nec_plg_1 | Quicklime Cloud | Necromancer | Plaguecraft | 3 | `quicklime_cloud` | 18 mana | 130 ticks (5.20s) |
| nec_thr_1 | Bone Splinter | Necromancer | Threshold | 4 | `bone_splinter` | 22 mana | 155 ticks (6.20s) |

## Липсва

- Cast път за 26-те node-а от първата таблица: в HEAD няма `legacyId` при нито един от тях, т.е. по собствения коментар във файла те нямат cast path и UI ги маркира като такива („No castable skill yet" според одита; живо UI тук не е проверявано).
- Всички 7 tier-5 active apex-а са в липсващите — върхът на всяко дърво все още не се ползва.
- Цели клонове са почти изцяло не-castable: Warrior Warlord (3 от 3 active), Mage Pyromancer (4 от 4 active). Това е наблюдение от списъка, не ново число за вкарване.
- От `ivan-spell-descriptions.md` (също HEAD `9d1896a`, непроверено наново тук): tooltip разминаванията при Healing (данни 20–28 срещу tooltip 30–45) и Healing Rain (данни 12–18 срещу tooltip 14–22) остават отворени според онзи доклад.

## Чака решение

- Дали и в какъв ред екипът ще имплементира cast пътищата за 26-те node-а (и дали apex-ите са приоритет) — това е тяхно решение; тук нищо не е вкарано, променено или публикувано.
- Дали tree mana/cooldown стойностите ще се изравнят с legacy изпълнението при 12-те castable (одитът отбеляза разминавания, напр. Whirlwind tree 18 mana / 6.00s) — при същия HEAD състоянието е същото като при одита и не е преизмервано.
- Предупрежденията от одита остават в сила при същия HEAD, без да се повтарят като нови числа: Cleaving Arc струва stamina (не mana) и е node-ът от playtest Q10 с похарчена точка без изпълнение; Cinder Bolt при 8 mana / 1.20s би бил spam, ако стане castable както е записан.
- Следваща смислена follow-up проверка е едва при нов HEAD, различен от `9d1896a`; тогава сравнението старо срещу ново поименно има смисъл.
