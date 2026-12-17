# Q52 — Tier-5 unique ниша: преглед с числа (2026-12-17)

Метод: същата методика като Q26/Q21 (powerScore тегла от `q26 test`,
200 seeded rare рола на слот срещу t5 база/най-висока база). Guard-ът
(`tests/q26-formula-competition.test.ts` 1b) пази състоянието: 43/172
униката носят rare-unobtainable статистик; по тирове [11, 7, 12, 13, **0**].

## Tier-5 уникатите срещу медианния rare (200 рола)

| Уникат | Слот | Score | Rare median | Δ |
|---|---|---|---|---|
| Caduceus of the Dawn-Bearer | Weapon | 137.5 | 87.0 | +50.5 |
| Scepter of the Howling Void | Weapon | 134.0 | 87.0 | +47.0 |
| Sovereign's Gilded Crest | Helm | 108.0 | 74.8 | +33.2 |
| Obsidian Doom-Maul | Weapon | 107.0 | 87.0 | +20.0 |
| Bulwark of the Unbroken Realm | Armor | 101.5 | 80.1 | +21.4 |
| Slippers of the Spring Rain | Boots | 82.0 | 73.6 | +8.4 |
| Crown of the Primordial Ages | Helm | 73.5 | 74.8 | −1.3 |
| Zephyr-Bough of the Tempest | Weapon | 72.0 | 87.0 | −15.0 |
| Colossus of the Fallen Dynasty | Weapon | 76.0 | 87.0 | −11.0 |
| Mantle of the Storm-Caller | Armor | 74.0 | 80.1 | −6.1 |
| Hammer of the Earth-Breaker | Weapon | 74.0 | 87.0 | −13.0 |
| Talisman of the Prismatic Loom | Amulet | 70.0 | 79.0 | −9.0 |
| Heart of the Ironhide Warlord | Amulet | 56.0 | 79.0 | −23.0 |
| Signet of the Astral Singularity | Ring | 70.5 | 65.5 | +5.0 |
| Loop of the Prismatic Spiral | Ring | 65.0 | 65.5 | −0.5 |
| Bastion of the Sunlit Oath | Shield | 75.0 | 99.0 | −24.0 |
| Boots of the Shadow-Dancer | Boots | 51.0 | 73.6 | −22.6 |
| Ghost-Strider's Treads | Boots | 58.4 | 73.6 | −15.2 |

11 от 18 губят медианната надпревара; нито един от 18 не носи
rare-unobtainable статистик (crit/ias/fcr/lifesteal/crushing/deadly/
openWounds/manasteal/cannotBeFrozen/maxRes).

## Основа за предложенията (t1–t4 носители в данните)

- crit: n=30, медиана 11 (4–20)
- ias: n=7, медиана 12 (6–16)
- fcr: n=3, медиана 12 (6–16)
- lifesteal: n=9, медиана 6 (3–12)
- crushingBlow/deadlyStrike/openWounds/manasteal/cannotBeFrozen/maxRes:
  **нула носители** в целия пул — всяко число там би било измислено,
  затова предложенията ползват само четирите статистик с данни.

## Предложение по уникат (числа = медиани от данните, не са приложени)

| Уникат | Предложена ниша | Защо |
|---|---|---|
| Bastion of the Sunlit Oath (Shield) | crit 11 | рипост гард; най-голям дефицит −24 |
| Heart of the Ironhide Warlord (Amulet) | lifesteal 6 | −23; война сърце тема |
| Boots of the Shadow-Dancer | ias 12 | −22.6; скорост тема |
| Zephyr-Bough of the Tempest | ias 12 | −15; темпест=бързина |
| Ghost-Strider's Treads | ias 12 | −15.2 |
| Hammer of the Earth-Breaker | crit 11 | −13 |
| Colossus of the Fallen Dynasty | lifesteal 6 | −11 |
| Talisman of the Prismatic Loom | fcr 12 | −9; тъкач на заклинания |
| Mantle of the Storm-Caller | crit 11 | −6.1 |
| Crown of the Primordial Ages | crit 11 | −1.3 (почти равен) |
| Loop of the Prismatic Spiral | fcr 12 | −0.5 (почти равен) |

Печелещите седем (Caduceus, Scepter, Crest, Doom-Maul, Bulwark, Slippers,
Signet) не се нуждаят от ниша за баланс, но за консистентност на тира
същият ход (+медианна ниша по тема на слота) би затворил и „0/18“ изречението
в guard-а; guard-ът тогава се пренаписва от pin на изискване (по тирове ≥1
носител на t5).

## Статус

Прегледът е завършен с числа и готови предложения; самите stat промени в
content JSON не са приложени — това е дизайн решение (кой уникат коя ниша
носи) и чака координаторско „да“. Guard-ът в q26 теста пази текущото
състояние ([11,7,12,13,0]) и ще падне за преразглеждане в момента, в който
който и да е t5 уникат получи ниша — както е редно.
