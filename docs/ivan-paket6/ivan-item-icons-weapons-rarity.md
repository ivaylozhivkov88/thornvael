# Thornvael пакет 6, задача 49: икони оръжия по рядкост

Дата: 2026-12-22
HEAD: 9d1896a

Чернови за одобрение. Нищо не е публикувано и нищо не е вкарано в играта.

Проверено визуално: и двата листа са отворени с muse.read — 4x4 (16 клетки), плътен magenta фон, без текст/букви, без UI рамки около клетките, всяка икона центрирана, блясъкът расте common → magic (син) → rare (жълт/златен) → unique (оранжев огнен).
Не е проверено: изрязване на отделните клетки, ключване/премахване на magenta фона, четимост в реален UI размер в играта, съответствие с конкретни предмети от данните.

## Направено

Генерирани 2 листа 4x4 с media.image_gen, magenta #FF00FF фон, без текст и без рамки около клетките, тъмно фентъзи стил. Рядкостта се чете от блясъка/аурата и орнаментиката около самото оръжие: common — сив/обикновен вид без блясък, magic — син блясък, rare — жълт/златен блясък, unique — оранжев огнен блясък и най-орнаментирана форма.

Това са стилови варианти по рядкост, не конкретни предмети от данните на играта.

Рядкостните цветове следват играта: normal сиво-бяло, magic синьо, rare жълто, set зелено, unique оранжево. Забележка: в тази задача колоните са common/magic/rare/unique, затова зелен set вариант не е включен в тези два листа.

### Лист 1: `item-weapons-rarity1.webp`

- R1: short sword common, short sword magic, short sword rare, short sword unique
- R2: long sword common, long sword magic, long sword rare, long sword unique
- R3: battle axe common, battle axe magic, battle axe rare, battle axe unique
- R4: war hammer common, war hammer magic, war hammer rare, war hammer unique

### Лист 2: `item-weapons-rarity2.webp`

- R1: dagger common, dagger magic, dagger rare, dagger unique
- R2: longbow common, longbow magic, longbow rare, longbow unique
- R3: staff common, staff magic, staff rare, staff unique
- R4: crossbow common, crossbow magic, crossbow rare, crossbow unique

Файлове:
- `~/workspace/your_files/thornvael-paket6/item-weapons-rarity1.webp`
- `~/workspace/your_files/thornvael-paket6/item-weapons-rarity2.webp`
- `~/workspace/your_files/thornvael-paket6/ivan-item-icons-weapons-rarity.md`

## Липсва

- Зелен set вариант за всяко оръжие (не е поискан в колоните на тази задача; при нужда — отделен лист или пета колона).
- Изрязани отделни икони и вариант с прозрачен фон — не са правени, листовете са сурови чернови върху magenta.
- Привързване към конкретни предмети/ID от данните — съзнателно не е правено, това са стилови варианти.

## Чака решение

- Одобрение на стила и силата на блясъка, особено unique: оранжевият огън е много силен и може да доминира в инвентара; при желание може да се приглуши.
- Честна забележка от визуалната проверка: short sword (R1) и long sword (R2) на лист 1 са почти еднаква дължина — разликата къс/дълъг меч се чете слабо.
- Дали да се добави set (зелен) вариант и дали иконите да се режат/ключват за вкарване, или остават само референция за стил.
