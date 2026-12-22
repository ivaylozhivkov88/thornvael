# Thornvael пакет 8, задача 110 — Генератори на имена (EN): фрагменти, руни, петове/компаньони, арена рангове

- Дата: 2026-12-22
- HEAD: `9d1896a` (референтен; за тази задача repo не е отваряно — работата е изцяло външна чернова)
- Статус: **чернова за одобрение. Нищо не е вкарано в играта, нищо не е публикувано, без линк към играта и без твърдение, че е играема/публикувана. Всички имена и числа по-долу са ЧЕРНОВА ЗА ОДОБРЕНИЕ.**

## Направено / липсва / чака решение

- **Направено:** 4 генератора (фрагменти, руни, петове/компаньони, арена рангове), всеки с таблици префикси/корени/суфикси, правила за комбиниране, забранени комбинации и по 30 примерни имена (общо 120). Проверка за сблъсък с известни имена от предишни пакети (виж §5).
- **Липсва:** проверка срещу пълния списък с имена в играта (няма достъп до repo за тази задача); BG преводи (само EN, както е зададено); тестване на генераторите в код — това е спецификация на хартия, не имплементация.
- **Чака решение:** одобрение на регистъра (тъмен/славянски/английски микс), на броя рангове на арената, и дали фрагмент-валутата (одобрена от Ивайло на 22.12) ще ползва един от вариантите в §1.4.

## Контекст и разлика спрямо пакети 5–7

Решенията на Ивайло от 22.12 са всички ДА, включително фрагмент-валута — затова фрагментите тук са валута/материал, не само flavor. Пакет 7, задача 107 (одит на имена) установи: претоварен суфикс „Warden" (48 реда), пет „Matron" без роднинство, двоен регистър (славянски имена до английски), дублирани NPC имена. Този генератор е следващото ниво: той **забранява** тези модели (виж правилата), вместо да добавя още имена в същия стил. Имена от предишни банки (`ivan-names-bank.md` и др.) не се повтарят.

## Общи правила за всички генератори

1. **Един регистър на категория.** Фрагменти и руни — архаично-английски, едносрични корени. Петове — кратки, изговаряеми, 1–2 срички. Арена рангове — титли, не лични имена.
2. **Забранени корени** (вече претоварени или заети, според пакет 7/107): `Warden, Warder, Matron, Matriarch, Thorn-, Ironroot, Briar-, Ford-, Raven-, Ash-` в нови комбинации, както и имената Thornmaw, Ford Warden, Thornwick, Ravenwatch, Ashbrook, Greywood. Целта е новите имена да не се сливат със съществуващите.
3. **Без чужда митология** (урок от Khepri/Selene в пакет 7/107): няма имена на реални богове/герои.
4. **Изговаряемост:** максимум 3 срички, без тройни съгласни, без `x/q/z` в началото (трудни за BG играчи при четене на глас).
5. **Уникалност в рамките на категорията:** една и съща комбинация префикс+корен не се повтаря; генераторът пази списък с вече издадени имена (предложение за екипа, не код).
6. Всички примери по-долу са **ЧЕРНОВА ЗА ОДОБРЕНИЕ** — нито едно не е канон.

---

## 1. Фрагменти (фрагмент-валута и материали)

### 1.1 Структура
`[Префикс] [Корен] Fragment` или слято `[Префикс][корен]shard` за редките. Примерен формат на показване: `Ember Fragment` (обикновен), `Embershard` (рядък) — ЧЕРНОВА ЗА ОДОБРЕНИЕ.

### 1.2 Таблици

| Префикси (произход/стихия) | Корени (материал) | Суфикси (форма) |
|---|---|---|
| Cinder, Ember* , Frost, Grave, Hollow, Salt, Storm, Mire, Bone, Glass, Copper, Velvet, Umbral, Pale, Rust, Honey, Sable, Winter, Summer, Dusk | heart, vein, tooth, eye, wing, root*, seed, tear, scale, horn, claw, feather, pearl, knot, thread, bell, key, crown, mirror, flame | Fragment, Shard, Splinter, Chip, Mote, Relic (само за най-редките) |

\* Ember и root се ползват само в едното от двете места на име и никога заедно с Thorn/Iron (виж забранените корени).

### 1.3 Правила
- Обикновени: `Префикс + Корен + Fragment` (напр. `Salt Tear Fragment`).
- Редки: слято `Префикс+корен+shard` с малка буква на корена.
- Епични: `The [Префикс] [Корен]` без суфикс — максимум една такава форма на стихия.
- Не се комбинират два префикса; не се ползва корен, който вече е име на враг/бос.

### 1.4 Име на самата валута (3 варианта, ЧЕРНОВА ЗА ОДОБРЕНИЕ)
`Fragments` (просто) / `Shards` (кратко за UI) / `Motes` (по-тъмно, по-неясно). Препоръка: UI показва `Shards`, текстът в света казва „fragments" — чака решение.

### 1.5 30 примерни имена (ЧЕРНОВА ЗА ОДОБРЕНИЕ)
1. Cinder Heart Fragment 2. Frost Tear Fragment 3. Salt Vein Fragment 4. Grave Bell Fragment 5. Hollow Eye Fragment 6. Storm Feather Fragment 7. Mire Seed Fragment 8. Bone Key Fragment 9. Glass Wing Fragment 10. Copper Knot Fragment 11. Velvet Thread Fragment 12. Umbral Mirror Fragment 13. Pale Crown Fragment 14. Rust Tooth Fragment 15. Honey Pearl Fragment 16. Sable Claw Fragment 17. Winter Horn Fragment 18. Dusk Scale Fragment 19. Embershard 20. Frostshard 21. Graveshard 22. Stormshard 23. Boneshard 24. Glassshard 25. Saltshard 26. Mireshard 27. The Hollow Flame 28. The Pale Mirror 29. The Winter Bell 30. The Sable Crown

## 2. Руни

### 2.1 Структура
Руните се именуват като знаци, не като предмети: `[Корен] Rune` или слято собствено име от 1–2 срички + значение в скоби при първа среща. ЧЕРНОВА ЗА ОДОБРЕНИЕ.

### 2.2 Таблици

| Начални срички | Средни/крайни срички | Значения (за подзаглавие) |
|---|---|---|
| Ka, Vel, Mor, Sa, Thi, Or, Bran, Hes, Ul, Fen, Gal, Rho, Is, Tar, Wex, Yol, Ash* , Cor, Dra, El | -ath, -ek, -mir, -os, -une, -ar, -ith, -on, -ess, -ur, -ael, -ik, -orn, -esh, -al | Binding, Severing, Hunger, Shelter, Echo, Debt, Passage, Silence, Ember, Frost, Root, Tide, Oath, Veil, Return |

\* Ash само ако екипът приеме близостта до Ashbrook; иначе се маха.

### 2.3 Правила
- Име = начална + крайна сричка, 4–7 букви, задължително гласна във всяка сричка.
- Значението не се повтаря в рамките на един сет руни; едно значение = една руна.
- Без реални рунически имена (Fehu, Uruz и т.н.) — светът е собствен.
- Рядкост се показва с цвят/рамка, не с добавка в името (без „Greater Kaath").

### 2.4 30 примерни имена (ЧЕРНОВА ЗА ОДОБРЕНИЕ)
1. Kaath, Rune of Binding 2. Velmir, Rune of Echo 3. Moros, Rune of Debt 4. Saune, Rune of Shelter 5. Thiar, Rune of Severing 6. Oress, Rune of Passage 7. Branik, Rune of Oath 8. Hesal, Rune of Silence 9. Ulorn, Rune of Frost 10. Fenesh, Rune of Hunger 11. Galael, Rune of Veil 12. Rhoath, Rune of Tide 13. Ismir, Rune of Return 14. Tarek, Rune of Ember 15. Wexos, Rune of Severing 16. Yolune, Rune of Shelter 17. Corath, Rune of Binding 18. Draith, Rune of Hunger 19. Eless, Rune of Echo 20. Kaune, Rune of Passage 21. Velar, Rune of Oath 22. Morik, Rune of Silence 23. Saorn, Rune of Frost 24. Thiesh, Rune of Veil 25. Orael, Rune of Tide 26. Branath, Rune of Debt 27. Hesmir, Rune of Return 28. Ulos, Rune of Ember 29. Fenar, Rune of Binding 30. Galune, Rune of Shelter

Бележка: значенията Binding/Severing/Hunger/Shelter се повтарят в примерите, защото списъкът е 30, а значенията 15 — при реален сет правилото „едно значение = една руна" важи и примерите се редуцират до 15 или значенията се разширяват. Чака решение.

## 3. Петове / компаньони

### 3.1 Структура
Кратко лично име (1–2 срички) + опционален епитет по вид/характер: `Pip`, `Pip the Bold`. Без титли от ранговете на арената и без Warden/Matron.

### 3.2 Таблици

| Начала | Окончания | Епитети (опционални) |
|---|---|---|
| Pip, Bramble* , Moss, Tumble, Nettle, Sorrel, Fennel, Poppy, Wicket, Clover, Burr, Thistle, Marrow, Pudding, Biscuit, Button, Pepper, Socks, Marble, Tansy | (самостоятелно) / -kin / -let / -paw / -nose / -tail | the Bold, the Sleepy, the Loud, the Lucky, the Grumpy, the Small, the Patient, the Thief, the Singer, the Watchful |

\* Bramble е близо до Briar — ползва се само ако екипът го приеме изрично; иначе отпада.

### 3.3 Правила
- Име, което може да се извика в бой: максимум 2 срички, ясна гласна.
- Хранителните имена (Biscuit, Pudding) само за мирни/градски компаньони, не за бойни зверове — регистърът пази тона.
- Епитетът се печели (предложение): сменя се при събитие, не е част от базовото име.

### 3.4 30 примерни имена (ЧЕРНОВА ЗА ОДОБРЕНИЕ)
1. Pip 2. Moss 3. Tumble 4. Nettle 5. Sorrel 6. Fennel 7. Poppy 8. Wicket 9. Clover 10. Burr 11. Thistle 12. Marrow 13. Button 14. Pepper 15. Socks 16. Marble 17. Tansy 18. Pipkin 19. Mosslet 20. Burrpaw 21. Clovernose 22. Thistletail 23. Poppy the Bold 24. Wicket the Lucky 25. Socks the Sleepy 26. Pepper the Loud 27. Marble the Patient 28. Tansy the Singer 29. Burr the Grumpy 30. Clover the Watchful

## 4. Арена рангове

### 4.1 Структура
Ранговете са стълба, не генератор на случайни имена: `[Материал/знак] [Титла]`, възходящо. Случайният елемент е само епитетът на боеца, не рангът.

### 4.2 Таблици

| Стъпало (материал) | Титли | Епитети на боеца (опционални) |
|---|---|---|
| Wood, Bone, Copper, Iron* , Silver, Gold, Glass, Obsidian, Pale, Black | Initiate, Fighter, Duelist, Champion, Master, Grand Champion | the Unbowed, the Patient, the Scarred, the Silent, the Laughing, the Twice-Fallen, the Merciful, the Relentless |

\* Iron е близо до Ironroot — тук е материал, не име; ако екипът иска пълна дистанция, заменя се със Steel. Чака решение.

### 4.3 Правила
- Брой рангове: предложение 10 (по-долу), ЧЕРНОВА ЗА ОДОБРЕНИЕ — числата не са от играта.
- Рангът никога не съдържа Warden/Matron/Thorn (претоварени/заети).
- Hardcore/solo/speedrun режимите (одобрени 22.12) получават отделна маркировка до ранга, не отделни рангове — предложение, чака решение.

### 4.4 30 примерни имена (10 ранга × 3 форми: ранг, с епитет, обръщение) — ЧЕРНОВА ЗА ОДОБРЕНИЕ
1. Wood Initiate 2. Bone Fighter 3. Copper Duelist 4. Iron Duelist 5. Silver Champion 6. Gold Champion 7. Glass Master 8. Obsidian Master 9. Pale Grand Champion 10. Black Grand Champion 11. Wood Initiate, the Unbowed 12. Bone Fighter, the Scarred 13. Copper Duelist, the Laughing 14. Iron Duelist, the Silent 15. Silver Champion, the Patient 16. Gold Champion, the Merciful 17. Glass Master, the Relentless 18. Obsidian Master, the Twice-Fallen 19. Pale Grand Champion, the Silent 20. Black Grand Champion, the Unbowed 21. Initiate of the Wood Ring 22. Fighter of the Bone Ring 23. Duelist of the Copper Ring 24. Duelist of the Iron Ring 25. Champion of the Silver Ring 26. Champion of the Gold Ring 27. Master of the Glass Ring 28. Master of the Obsidian Ring 29. Grand Champion of the Pale Ring 30. Grand Champion of the Black Ring

## 5. Проверка за сблъсъци (доколкото може отвън)

- Проверено срещу: пакет 7 задача 107 (известни имена и претоварени корени), списъка с deliverables от пакети 5–7 в `~/workspace/your_files/` (имена на файлове/теми), и забранените корени в §„Общи правила".
- Резултат: нито едно от 120-те примерни имена не съвпада с Thornmaw, Ford Warden, Thornwick, Ravenwatch, Ashbrook, Greywood, Briar Hound/Matron, Spore Matron и другите имена, цитирани в пакет 7/107. Три близки случая са отбелязани на място: Ember/root (§1), Ash (§2), Bramble (§3), Iron (§4).
- **Непроверено:** пълният списък с NPC/врагове/предмети в играта — без достъп до repo за тази задача не мога да гарантирам липса на сблъсък извън цитираните източници. Екипът да свери преди одобрение.

## Липсва
BG преводи; имплементация на генераторите; сверка с пълния именен списък на играта; решение за име на валутата (§1.4).

## Чака решение
Регистър; брой арена рангове (предложение 10); Iron срещу Steel; Bramble и Ash — остават или отпадат; име на фрагмент-валутата; дали значенията на руните се разширяват до 30.
