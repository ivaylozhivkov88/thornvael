# Thornvael пакет 8 — задача 7: Фамилни loot таблици за Act 2–4

- **Дата:** 2026-12-22
- **HEAD:** 9d1896a (семействата са взети с `git show HEAD:public/data/monsters.json`; биоми/школи от `docs/MONSTER-BIOME-MATRIX.md`; ilvl диапазони от `docs/design/loot-and-skills.md`)
- **Направено:** матрици за Act 2 (batch C, 10 семейства), Act 3 (batch D, 8 семейства) и Act 4 (batch E, 9 семейства) + редки изключения и трите актови боса. Заедно със задача 6 това покрива всички 44 семейства от `monsters.json` (17+10+8+9=44) и 4-те боса.
- **Липсва / честно отбелязано:** актовете 2–4 **не са в данните** като поставяне на семейства — `monsters.json` няма поле `act` за семейства (само босовете носят акта в ролята си: Gorrathul Act 2, Vesperion Act 3, Ashkarath Act 4). Затова групирането тук е **тематично по биом и batch прогресия**: batch C → Desert/Oasis (Act 2), batch D → Crypt/Highlands/Coast (Act 3), batch E → Volcanic/ендгейм (Act 4). Това е чернова за одобрение, не извлечен факт.
- **Чака решение:** всички тегла/проценти и самото групиране са **ЧЕРНОВА ЗА ОДОБРЕНИЕ**; нищо не се вкарва в играта.

> Разлика спрямо пакети 5–7 и задача 6: задача 6 покрива Act 1 и P0 затварянето; тук са останалите актове с по-висок ilvl, по-голям дял на редки материали и изключенията, които не бива да се случват в Act 1 (set/unique whitelist-и, ендгейм фрагменти IV).

## Общи правила (същите като задача 6, накратко)

Фамилната таблица избира **слот/тип**, никога конкретен предмет; базата идва само от обикновените бази за слота и ilvl диапазона на акта (Act 2: 12–24, Act 3: 24–36, Act 4: 36–50); set/unique идват само от своя регистър при успешно хвърляне за рядкост, с fallback надолу (unique → rare), никога настрани към базите — така P0 изтичането остава затворено и в късните актове. Афикс bias-ът е към школата (`elem`) на семейството. Теглата по редове сумират 100%.

Разлики спрямо Act 1, умишлени: (1) материалната колона носи фрагменти II–III вместо само I (по спецификацията от задача 4); (2) gold делът остава малък (5%) — късната икономика трябва да се държи на продажба и куести, не на фамилен gold; (3) set предмети стават реално възможни от ilvl 11+ (tier 2) нагоре по съществуващата set таблица, затова whitelist изключенията по-долу започват от Act 2.

## Act 2 — Desert/Oasis (batch C, ilvl 12–24)

| Семейство | Школа / роля (от monsters.json) | Основен тип | Втори тип | Трети тип | Материал/консуматив | Gold | Афикс bias |
|---|---|---|---|---|---|---|---|
| Hollow Knight (`hollow-knight`) | Physical; Disciplined blade | едноръчно melee оръжие — 40% | щит — 30% | тежка броня/шлем — 10% | фрагмент I (Physical) / отвари — 15% | 5% | damage/accuracy, без елементален bias |
| Spore Matron (`spore-matron`) | Earth/Poison; Earth poison hexer | жезъл/тояга — 40% | амулет — 30% | лека броня/шлем — 10% | фрагмент I–II (Earth/Poison) / gem от същата школа — 15% | 5% | Earth/Poison damage/resist афикси ×2 тегло |
| Dune Lurker (`dune-lurker`) | Physical; Ambush striker | ботуши — 40% | ръкавици — 25% | лека броня/кинжал — 15% | фрагмент I (Physical) / отвари — 15% | 5% | damage/accuracy, без елементален bias |
| Storm Kite (`storm-kite`) | Air/Lightning; Lightning ranged kite | жезъл или лък — 40% | пръстен — 30% | ботуши/лека броня — 10% | фрагмент I–II (Air/Lightning) / gem от същата школа — 15% | 5% | Air/Lightning damage/resist афикси ×2 тегло |
| Basalt Brute (`basalt-brute`) | Earth/Poison; Siege breaker giant | тежка броня — 45% | щит — 25% | шлем/дворъчно оръжие — 10% | фрагмент I–II (Earth/Poison) / gem от същата школа — 15% | 5% | Earth/Poison damage/resist афикси ×2 тегло |
| Sand Raider (`sand-raider`) | Physical; Dual-scimitar desert speedster | едноръчно melee оръжие — 40% | щит — 30% | тежка броня/шлем — 10% | фрагмент I (Physical) / отвари — 15% | 5% | damage/accuracy, без елементален bias |
| Dune Scarab (`dune-scarab`) | Air/Lightning; Lightning discharge beetle | жезъл или лък — 40% | пръстен — 30% | ботуши/лека броня — 10% | фрагмент I–II (Air/Lightning) / gem от същата школа — 15% | 5% | Air/Lightning damage/resist афикси ×2 тегло |
| Scale Viper (`claw-viper`) | Earth/Poison; Venomous desert lunger | ботуши — 40% | ръкавици — 25% | лека броня/кинжал — 15% | фрагмент I–II (Earth/Poison) / gem от същата школа — 15% | 5% | Earth/Poison damage/resist афикси ×2 тегло |
| Dune Beast (`dune-beast`) | Physical; Oasis leaper & pack prowler | ботуши — 40% | ръкавици — 25% | лека броня/кинжал — 15% | фрагмент I (Physical) / отвари — 15% | 5% | damage/accuracy, без елементален bias |
| Maggot Swarm (`maggot-swarm`) | Earth/Poison; Toxic burrowing larva swarm | ботуши — 40% | ръкавици — 25% | лека броня/кинжал — 15% | фрагмент I–II (Earth/Poison) / gem от същата школа — 15% | 5% | Earth/Poison damage/resist афикси ×2 тегло |

Бележка: `hollow-knight` и `spore-matron` са batch C, но тематично са Crypt/Marsh, не Desert. Оставени са в Act 2 по batch прогресия; ако поставянето им е в Act 1/3 зони, редовете се местят без промяна на теглата. Това е точно типът несъответствие, което липсата на `act` поле в данните създава — препоръка: при вкарване на таблиците да се добави `act`/`biome` поле на семействата, за да не се гадае отново.

| Бос | Школа / роля | Гарантирано | Основен тип | Втори тип | Материал |
|---|---|---|---|---|---|
| Gorrathul, the Sand Glutton (`gorrathul`) | Water/Cold; Act 2 Final Boss: Gullet of Dunes | 1 предмет rare или по-добър, никога common | тежка броня/щит — 45% | шлем/дворъчно оръжие — 30% | 2× фрагмент III + 1× фрагмент IV (Water/Cold) — 25% |

## Act 3 — Crypt/Highlands/Coast (batch D, ilvl 24–36)

| Семейство | Школа / роля (от monsters.json) | Основен тип | Втори тип | Трети тип | Материал/консуматив | Gold | Афикс bias |
|---|---|---|---|---|---|---|---|
| Lantern Eel (`lantern-eel`) | Air/Lightning; Bog arc striker | жезъл или лък — 40% | пръстен — 30% | ботуши/лека броня — 10% | фрагмент I–II (Air/Lightning) / gem от същата школа — 15% | 5% | Air/Lightning damage/resist афикси ×2 тегло |
| Ash Weaver (`ash-weaver`) | Fire; Flame curse caster | жезъл/тояга — 40% | амулет — 30% | лека броня/шлем — 10% | фрагмент I–II (Fire) / gem от същата школа — 15% | 5% | Fire damage/resist афикси ×2 тегло |
| Pale Burrower (`pale-burrower`) | Earth/Poison; Quarry tunneler | ботуши — 40% | ръкавици — 25% | лека броня/кинжал — 15% | фрагмент I–II (Earth/Poison) / gem от същата школа — 15% | 5% | Earth/Poison damage/resist афикси ×2 тегло |
| Ironbark (`ironbark`) | Earth/Poison; Ancient ward treant | тежка броня — 45% | щит — 25% | шлем/дворъчно оръжие — 10% | фрагмент I–II (Earth/Poison) / gem от същата школа — 15% | 5% | Earth/Poison damage/resist афикси ×2 тегло |
| Rift Moth (`rift-moth`) | Astral; Astral drain flyer | жезъл или лък — 40% | пръстен — 30% | ботуши/лека броня — 10% | фрагмент I–II (Astral) / gem от същата школа — 15% | 5% | Astral damage/resist афикси ×2 тегло |
| Crypt Embalmer (`greater-mummy`) | Earth/Poison; Ancient crypt embalmer & reviver | жезъл/тояга — 40% | амулет — 30% | лека броня/шлем — 10% | фрагмент I–II (Earth/Poison) / gem от същата школа — 15% | 5% | Earth/Poison damage/resist афикси ×2 тегло |
| Hollow King (`hollow-king`) | Water/Cold; Undead monarch lord | едноръчно melee оръжие — 40% | щит — 30% | тежка броня/шлем — 10% | фрагмент I–II (Water/Cold) / gem от същата школа — 15% | 5% | Water/Cold damage/resist афикси ×2 тегло |
| Frosthorn Bruiser (`wendigo-bruiser`) | Water/Cold; Heavy freezing yeti brawler | тежка броня — 45% | щит — 25% | шлем/дворъчно оръжие — 10% | фрагмент I–II (Water/Cold) / gem от същата школа — 15% | 5% | Water/Cold damage/resist афикси ×2 тегло |

| Бос | Школа / роля | Гарантирано | Основен тип | Втори тип | Материал |
|---|---|---|---|---|---|
| Vesperion, the Hollow Choir (`vesperion`) | Air/Lightning; Act 3 Final Boss: Drowned Choir | 1 предмет rare или по-добър, никога common | жезъл/тояга или амулет — 45% | лека броня/шлем — 30% | 2× фрагмент III + 1× фрагмент IV (Air/Lightning) — 25% |

## Act 4 — Volcanic/ендгейм (batch E, ilvl 36–50)

| Семейство | Школа / роля (от monsters.json) | Основен тип | Втори тип | Трети тип | Материал/консуматив | Gold | Афикс bias |
|---|---|---|---|---|---|---|---|
| Crowned Maw (`crowned-maw`) | Physical; Apex pack hunter | ботуши — 40% | ръкавици — 25% | лека броня/кинжал — 15% | фрагмент I (Physical) / отвари — 15% | 5% | damage/accuracy, без елементален bias |
| Frost Bell (`frost-bell`) | Water/Cold; Chilling astral bell | жезъл/тояга — 40% | амулет — 30% | лека броня/шлем — 10% | фрагмент I–II (Water/Cold) / gem от същата школа — 15% | 5% | Water/Cold damage/resist афикси ×2 тегло |
| Silt Colossus (`silt-colossus`) | Earth/Poison; Titanic citadel guardian | тежка броня — 45% | щит — 25% | шлем/дворъчно оръжие — 10% | фрагмент I–II (Earth/Poison) / gem от същата школа — 15% | 5% | Earth/Poison damage/resist афикси ×2 тегло |
| Redglass Drake (`redglass-drake`) | Fire; Highland fire drake | жезъл или лък — 40% | пръстен — 30% | ботуши/лека броня — 10% | фрагмент I–II (Fire) / gem от същата школа — 15% | 5% | Fire damage/resist афикси ×2 тегло |
| Night Orchard (`night-orchard`) | Astral; Dark ward weaver | жезъл/тояга — 40% | амулет — 30% | лека броня/шлем — 10% | фрагмент I–II (Astral) / gem от същата школа — 15% | 5% | Astral damage/resist афикси ×2 тегло |
| Stormtree (`stormtree`) | Air/Lightning; Charged lightning colossus | тежка броня — 45% | щит — 25% | шлем/дворъчно оръжие — 10% | фрагмент I–II (Air/Lightning) / gem от същата школа — 15% | 5% | Air/Lightning damage/resist афикси ×2 тегло |
| Dread Knight (`doom-knight`) | Physical; Heavy armored hell vanguard | едноръчно melee оръжие — 40% | щит — 30% | тежка броня/шлем — 10% | фрагмент I (Physical) / отвари — 15% | 5% | damage/accuracy, без елементален bias |
| Cinderhorn (`cinderhorn`) | Fire; Inferno-breathing megademon | жезъл или лък — 40% | пръстен — 30% | ботуши/лека броня — 10% | фрагмент I–II (Fire) / gem от същата школа — 15% | 5% | Fire damage/resist афикси ×2 тегло |
| Anvilmaw Smith (`anvilmaw-smith`) | Fire; Cinderforge anvil titan | тежка броня — 45% | щит — 25% | шлем/дворъчно оръжие — 10% | фрагмент I–II (Fire) / gem от същата школа — 15% | 5% | Fire damage/resist афикси ×2 тегло |

| Бос | Школа / роля | Гарантирано | Основен тип | Втори тип | Материал |
|---|---|---|---|---|---|
| Ashkarath, the Cinder King (`ashkarath`) | Fire; Act 4 Final Boss: Cinder Throne | 1 предмет rare или по-добър, никога common; най-висок unique шанс по съществуващата boss таблица | жезъл/тояга или амулет — 45% | лека броня/шлем — 30% | 2× фрагмент III + 1× фрагмент IV (Fire) — 25% |

## Редки изключения (важат само където е посочено)

Всички изключения са **ЧЕРНОВА ЗА ОДОБРЕНИЕ** и са изключения от фамилната таблица, не от P0 правилото — unique/set пак идват само от регистъра си.

| Изключение | Къде | Правило (чернова) |
|---|---|---|
| Set whitelist по клас | Act 2+ (ilvl 11+) | При set хвърляне се тегли само set за класа на героя или неутрален set; чуждокласов set не пада. Ако няма валиден set за ilvl — fallback към rare. |
| Бос unique whitelist | 4-те актови боса | Всеки бос има собствен списък от 2–3 unique предмета (чернова, имената не са тук); бос unique не пада от обикновени врагове, а обикновен unique не замества босовия при босово хвърляне. |
| Named/elite „подпис“ | Act 3–4 named врагове | Named враг има 1 слот, който винаги е неговият подпис (напр. hollow-king → шлем), с рядкост поне magic; останалият drop е по фамилната таблица. |
| Ендгейм фрагмент IV | Act 4, Veteran/Doomed | Повтаряеми босове/арени дават фрагмент IV само на Veteran+ и с седмичен/сесиен таван (числото е в задача 4, §10 — чака решение). На Normal повторен бос дава III, не IV. |
| Astral семейства | rift-moth, night-orchard, gloom-stag, cultist-warden | Дават Astral фрагменти, които по задача 4 не се харчат директно, а само конвертират нагоре; ако това се отхвърли, те са обикновена шеста школа и редовете не се променят. |
| Swarm таван | maggot-swarm, ruin-mite и подобни | Материалният дял е повишен (25%), но фрагментният шанс на обикновен индивид е половин (задача 4, анти-фарм §7.3) — двете правила се прилагат заедно, не се изключват. |
| Празен регистър fallback | всички актове | Ако set/unique регистърът няма запис за ilvl/слот/клас, рядкостта пада една степен. Никога не се генерира unique от обикновена база и никога не се тегли база от unique регистъра. |

## Бележки и честни липси

- Групирането по актове е тематично (биом + batch), защото данните нямат `act` за семейства. Босовете са единствените сигурни актови котви и те съвпадат с групирането (Desert бос за Act 2, Choir за Act 3, Cinder за Act 4).
- 13-те непоставени семейства от предишния одит не са идентифицирани тук — от `monsters.json` alone не се вижда кои са поставени в зони и кои не. Всички 44 са включени в матриците, така че непоставените ще имат таблица в момента, в който бъдат поставени; но кое семейство в кой акт реално стои, трябва да дойде от зоновите данни.
- `speed`/`element` в боя: element влиза тук през афикс bias и фрагментна школа; speed остава неизползван и е бойна задача извън този пакет.
- Не е тествано в игра; проектен отчет отвън, числата са чернова за одобрение.
