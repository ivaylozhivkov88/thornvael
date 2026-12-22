# Thornvael пакет 7, задача 96 — Имена генератори: градове / хора / предмети

- Дата: 2026-12-22
- HEAD: 9d1896a
- **Честно проверено:** сверено със стила и дублите в блок A — `paket7-008.md` (NPC имена), `paket7-009.md` (врагове Act 1–2), `paket7-010.md` (врагове Act 3–4) — и с пакет 6 `ivan-names-bank.md` (48 селища, 48 кръчми, 80 unique предмета, всички чернови), за да не се повтарят готови имена от банката като „нови“. Act 1 контекст: 11 главни + 13 странични куеста.
- **Честно НЕпроверено:** не е отваряно repo/код, не е играно, не е сверено с пълните данни кои градове/хора/предмети реално съществуват. Затова всяко генерирано име тук е **чернова за одобрение** и не се твърди, че съществува в данните. Единствените имена, маркирани като потвърдени, са тези, които използваните доклади изрично записват като такива (виж раздел „Потвърдени имена — не са генераторни“); и те са потвърдени само според доклада, не независимо тук.
- Статус: чернова за одобрение. Нищо не е публикувано, нищо не е вкарано в играта, без GitHub/push. Генераторът е таблица за ръчно сглобяване от екипа, не код за директно вкарване.

## Направено

Три генератора с компоненти за сглобяване (представки/корени/наставки) и примери:

| Генератор | Компоненти | Примери-чернови |
|---|---:|---:|
| Градове/селища | 108 (4 акта × (12 първи + 12 втори елемента) + 12 уточнители) | 32 |
| Хора | 92 (20 начала + 16 окончания на лично име + 20 корена + 16 окончания на фамилия + 20 роли за прякор) | 40 |
| Предмети | 84 (24 материала/качества + 24 базови предмета + 20 „of“-фрази + 16 епитета) | 40 |
| **Общо** | **284 компонента** | **112 примера** |

## Липсва

- Потвърден пълен списък на съществуващите градове, NPC и unique предмети от данните — без него случайно съвпадение на генерирано име със съществуващо не може да се изключи; преди употреба екипът филтрира срещу данните.
- Решение за именния регистър (виж „Чака решение“): блок A отбелязва, че славянският именен пласт и английският регистър стоят един до друг без обяснение в източниците.
- Кръчми/ханове генератор — не е поискан тук; пакет 6 `ivan-names-bank.md` вече има 48 имена на кръчми-чернови.

## Чака решение

- Един регистър ли важи за всички градове, или славянският пласт е култура на конкретен град/акт — генераторът за хора по-долу е в английския регистър на Thornwick/Ravenwatch; славянски вариант не е правен, докато това не се реши.
- Кои компоненти/примери се одобряват, кои се пазят за бъдещи актове и кои отпадат.
- Дали генерираните имена се връзват към конкретни градове/NPC/предмети от данните или остават банка.

---

## Пълен текст

### Стилови правила, изведени от блок A (задачи 8–10)

1. **Градове:** две части „природа/материал + място“ (Thornwick, Ravenwatch, Ashbrook, Greywood — черново разпределение според задача 8), по култура на акта: Act 1 трън/брод/мито, Act 2 сол/дюна/блато, Act 3 саламура/камбана/пристанище, Act 4 пепел/шлака/пещ.
2. **Хора:** кратко лично име + фамилия от материал/занаят/място (Bell, Pell, Hart, Rook, Stone, Ash, Quill, Silt, Holt) или прякор „the + роля“ / „of the + място“ (Fenwick the Tollkeeper, Marta of the Kiln Ember — предложения-чернови от задача 8). Описателен прякор пред името (Jovial Tam, Bowl-Beggar Ansel) се избягва — звучи като етикет на арт клетка.
3. **Предмети:** „материал/място + базов предмет“ или „предмет of the + фраза за дълг/мито/място“, ledger темата пестеливо (както в пакет 6 names-bank).
4. **Черен списък за нови имена** (дубли/претоварени от блок A): Marta, Tam, Wren, Silas, Vane, Edda, Ivo, Pell, Durn, Tilda, Petra, Ansel/Anselm, Maren, Ysolde; Fenwick не се ползва за град (вече е човек в куест текстове според задача 8). За епитети се избягват претоварените Warden, Matron, Sentinel, Revenant, Brute.
5. **Филтър след сглобяване:** всяко сглобено име се проверява срещу данните и срещу пакет 6 names-bank, преди да се предложи за вкарване. Генераторът може да възпроизведе съществуващо име (напр. Thorn + wick) — това е съвпадение за отхвърляне, не ново име.

### Потвърдени имена — не са генераторни

Маркирани само според използваните доклади, не независимо проверени тук:

- **[потвърден град според доклад, задача 8]:** Redmarsh Outpost, Oakhaven, Ironcamp / Highcrest Citadel. NPC-тата, разпределени там в задача 8, пак са чернови.
- **[черново разпределение, задача 8]:** Thornwick, Ravenwatch, Ashbrook, Greywood. **[непотвърдени места, задача 8]:** Highgate Watch, Saltmere Hollow, Harborwatch, Obsidian Caldera, Ashveil Camp.
- **[имена в куест текстове според `ivan-quest-texts.md`, чрез задача 8]:** Garrick, Fenwick, Hobb, Marta, Merrin, Talia, Aldous, Mara, Mother Tilda, Bren, Vaelen, Durn. Роля/град за повечето: липсва/неизвестно.
- Всичко останало в този файл, включително всички 112 примера, е **[чернова за одобрение]**, не съществуващо в данните според наличните източници.

---

## Генератор 1 — Градове и селища

**Формула:** [уточнител, по избор] + [първи елемент] + [втори елемент], елементите се избират от един акт/култура, не се смесват между актове. Теоретично 12 × 12 = 144 комбинации на акт преди уточнителите и филтъра за дубли.

### Компоненти по акт

| Act / култура | Първи елементи (12) | Втори елементи (12) |
|---|---|---|
| Act 1 — трън, брод, мито | Thorn, Briar, Fen, Mire, Ash, Raven, Grey, Mill, Toll, Ford, Silt, Bramble | wick, ford, marsh, hollow, gate, bridge, market, watch, brook, row, stead, crossing |
| Act 2 — сол, дюна, блато | Salt, Dune, Dry, Mire, Bog, Silt, Flint, Lantern, Cracked, Sunken, Reed, Bone | pan, wells, landing, hollow, market, camp, fen, oasis, stilt, causeway, flats, shrine |
| Act 3 — саламура, камбана, пристанище | Brine, Gull, Salt, Tide, Drowned, Seawall, Harbor, Bell, Chain, Corsair, Sunken, Wet | gate, watch, spire, court, steps, market, quay, row, harbor, docks, undertown, bell |
| Act 4 — пепел, шлака, пещ | Cinder, Ash, Slag, Pyre, Obsidian, Ember, Furnace, Glassfire, Soot, Caldera, Redglass, Char | fall, market, gate, toll, deep, hollow, camp, village, steps, rest, forge, pit |

**Уточнители (12, по избор, пред името или след него):** Upper, Lower, Old, New, North, South, East, West, Little, Great, High, Low.

### Примери — 32 имена-чернови [чернова за одобрение]

| Act | Примери |
|---|---|
| Act 1 (8) | Mirehollow, Ravenford, Greybridge, Millstead, Tollcrossing, Siltmarsh, Bramble Hollow, Thornrow |
| Act 2 (8) | Saltflats, Dunewells, Dryfen, Boglanding, Reedcauseway, Bone Flats, Cracked Wells, Lantern Landing |
| Act 3 (8) | Brinecourt, Gullsteps, Tidequay, Bellrow, Chainharbor, Wetmarket, Seawall Docks, Corsair Steps |
| Act 4 (8) | Cinderforge, Ashdeep, Pyrehollow, Emberfall, Furnacegate, Sootrest, Caldera Pit, Char Village |

Бележка: примерите са сверени срещу 48-те селища от пакет 6 names-bank и не повтарят готово име оттам; срещу данните не са сверени (виж „Липсва“).

---

## Генератор 2 — Хора (NPC / наемници-чернови)

**Формули:** [начало + окончание] за лично име; [корен + окончание] за фамилия; прякор по избор: „the + роля“ или „of the + място/предмет“. Английски регистър; славянският пласт от задача 8 не е включен до решение за регистъра.

### Компоненти

| Част | Компоненти |
|---|---|
| Начала на лично име (20) | Ael, Bram, Cor, Dun, Ed, Fal, Gor, Hal, Is, Jor, Kel, Lor, Mar, Nel, Os, Per, Ren, Sel, Tor, Wil |
| Окончания на лично име (16) | a, an, ard, as, ek, en, ic, in, is, o, on, or, us, y, ette, ina |
| Корени на фамилия (20) | Ash, Beck, Brook, Cole, Farr, Flint, Gale, Holt, Kiln, Lark, Marsh, Moss, Quill, Reed, Rook, Salt, Stone, Thorn, Vale, Wick |
| Окончания на фамилия (16) | (без окончание), e, er, es, ett, ey, ford, gate, ham, ley, man, ner, son, stead, ton, worth |
| Роли за прякор „the …“ (20) | smith, innkeeper, scribe, herbalist, miller, baker, cooper, tanner, weaver, potter, carter, fisher, beekeeper, gravedigger, crier, midwife, brewer, cobbler, rat-catcher, ferryman |

### Примери — 40 имена-чернови [чернова за одобрение]

1. Aela Beck
2. Braman Cole
3. Corin Farr
4. Dunek Moss
5. Edina Lark
6. Falon Reed
7. Gorard Vale
8. Halis Wick
9. Isen Thorn
10. Jorina Gale
11. Kelan Brook
12. Lorette Marsh
13. Maras Kiln
14. Nela Salt
15. Osric Flint
16. Perin Mossley
17. Renard Beckford
18. Sela Thornley
19. Torin Ashworth
20. Wilan Coley
21. Aelan Galeman
22. Bramy Reedman
23. Coras Stoneham
24. Dunina Larkey
25. Edard Farrworth
26. Falette Gale
27. Gorus Kilner
28. Halon Beckett
29. Isina Vale
30. Jorek Rooker
31. Kelina Marshgate
32. Loran Holtstead
33. Maron Quillson
34. Nelis Saltman
35. Osina Brookey
36. Peras Thornworth
37. Renina Wickham
38. Selard Ashford
39. Torina Galeton
40. Wilina Reedworth

Примери с прякор по същата формула (не се броят отделно, показват шаблона): Aela Beck the ferryman; Corin Farr of the Kiln; Sela Thornley the beekeeper; Osric Flint the cooper; Nela Salt of the Narrow Ford.

Бележка: примерите избягват черния списък от блок A (Marta, Tam, Wren, Silas, Edda, Ivo, Pell, Durn, Tilda, Petra, Maren, Ysolde и др.) и не повтарят пълно име от таблицата на задача 8; всички примери са сглобени само от компоненти в таблиците по-горе.

---

## Генератор 3 — Предмети (unique и обикновени)

**Формули:** [материал/качество] + [базов предмет]; [базов предмет] of the + [„of“-фраза]; по избор епитет пред името за unique: [епитет] + [име]. Ledger/мито темата — пестеливо, не във всяко име.

### Компоненти

| Част | Компоненти |
|---|---|
| Материали/качества (24) | Ashen, Briar, Brine, Cinder, Cracked, Drowned, Ember, Flint, Glassfire, Hedgerow, Iron, Kiln, Lantern, Mire, Obsidian, Peat, Pyre, Raven, Redglass, Salt, Slag, Sootbound, Thorn, Toll |
| Базови предмети (24) | amulet, axe, belt, boots, bow, cloak, cudgel, dagger, gloves, greaves, helm, knife, lantern, mace, ring, robe, scales, shield, signet, spear, staff, sword, talisman, crown |
| „Of“-фрази (20) | the Second Toll, the Narrow Ford, the Open Gate, the Dry Road, the Torn Purse, Counted Debts, the Shallow Well, the Cracked Cistern, the Sunken Court, the Harbor Ropes, the First Tollgate, the Warm Slag, the Market Dust, the Salt Road, the Wet Steps, the Open Account, the Ford Watch, the Mire Lantern, the Reed Harvest, the Kiln Hearth |
| Епитети за unique (16) | Broken, Borrowed, Counted, Forgotten, Gilded, Hollow, Last, Lost, Paid, Quiet, Rusty, Sealed, Silent, Unpaid, Watchful, Widowed |

### Примери — 40 имена-чернови [чернова за одобрение]

1. Ashen Mace
2. Briar Lantern
3. Brine Signet
4. Cinder Greaves
5. Cracked Kiln Helm
6. Drowned Amulet
7. Ember Scales
8. Flint Cudgel
9. Glassfire Dagger
10. Hedgerow Cloak
11. Iron Toll Shield
12. Kiln Gloves
13. Lantern of the Mire Lantern — съзнателно слаб пример: повторение, за отхвърляне при филтъра
14. Mire Boots
15. Obsidian Signet
16. Peat Robe
17. Pyre Crown
18. Raven Knife
19. Redglass Talisman
20. Salt Belt
21. Slag Axe
22. Sootbound Staff
23. Thorn Bow
24. Toll Scales
25. Sword of the Second Toll
26. Amulet of the Narrow Ford
27. Shield of the Open Gate
28. Boots of the Dry Road
29. Belt of the Torn Purse
30. Ring of Counted Debts
31. Helm of the Shallow Well
32. Cloak of the Cracked Cistern
33. Crown of the Sunken Court
34. Greaves of the Harbor Ropes
35. Sword of the First Tollgate
36. Greaves of the Warm Slag
37. Cloak of the Market Dust
38. Spear of the Salt Road
39. Signet of the Wet Steps
40. Scales of the Open Account

С епитет (шаблон, не се броят отделно): the Sealed Sword of the Second Toll; the Unpaid Ring of Counted Debts; the Quiet Lantern of the Mire Lantern — последният пак е за отхвърляне заради повторението.

Бележка: примерите са сверени програмно срещу готовите имена в пакет 6 names-bank и след поправка няма дословно съвпадение с име от банката; темата (мито/дълг/брод) е същата, компонентите са нови формулировки. Пример 13 е съзнателно слаб (повторение Lantern … Lantern) и е маркиран за отхвърляне при филтъра — показва защо филтърът е задължителен.

---

## Броене за проверка

- Градове: 4 × (12 + 12) + 12 = 108 компонента; примери 8 × 4 = 32.
- Хора: 20 + 16 + 20 + 16 + 20 = 92 компонента; примери 40.
- Предмети: 24 + 24 + 20 + 16 = 84 компонента; примери 40.
- Общо: 284 компонента, 112 примера-чернови. Потвърдените имена от докладите са изброени отделно и не влизат в броя на примерите.
