# Thornvael — пакет 9, задача 63: Hardcore епитафии (40)

- Дата: 2026-12-22
- HEAD: 9d1896a (текстова чернова, не от repo — този доклад е писан като текст, без четене/промяна на кода в repo-то)
- Статус: ЧЕРНОВА ЗА ОДОБРЕНИЕ. Нищо не е публикувано, нищо не е вкарано в играта, без GitHub/push.
- Решенията 9/9 ДА не се пререшават: тук се ползват Hardcore режимът и правилото „смъртта записва убиеца“ (`Slain by {killer}` / „Убит от {убиец}“ по речника paket8-098), не се обсъждат отново.
- Act 1 = 11 главни + 13 странични куеста — спазено като контекст; тук няма нови твърдения за съдържанието му.
- Термини по paket8-098: `Hardcore` (име на режим, без BG превод като име; обяснение „Окончателна смърт: героят се губи завинаги“), `Slain by {killer}`, колона `Killer` / „Убиец“. Не се ползва смесено `killed by`; не се ползва „Без право на грешка“ като име на режим; permadeath не е име на режим.

## Направено / Липсва / Чака решение

**Направено:** точно 40 нови епитафии на английски, номерирани 1–40, групирани по причина на смъртта — бос, капан, DoT (продължителна щета), среда, unknown — по 8 във всяка група. При unknown няма измислен убиец: текстът честно казва, че убиецът не е записан/не е известен.

**Липсва (честно):** не е проверявано в игра как мемориалът изглежда, колко реда побира една епитафия, как се избира текстът (случайно / от играча / според причината) и кои полета реално се показват. Системата е проектирана, не е твърдяно, че е имплементирана.

**Чака решение:** одобрение на тоновете; дали полетата `{place}`, `{mode}`, `{seed}`, `{source}` се показват; дали изборът на епитафия е автоматичен според причината на смъртта (предложението тук) или играчът избира от групата на своята причина.

## Разлика спрямо пакет 8

- paket8-077: 30 епитафии, групирани по тон (тържествени, мрачни, кратки, с надежда, с място/режим/seed, сухи), всички с `{killer}` като общ убиец.
- Тук (следващо ниво): 40 **нови** епитафии, групирани по **причина на смъртта**, защото смъртта вече записва убиеца и текстът трябва да отговаря на записа, а не да е общ. Добавени са групи, които в пакет 8 липсваха като отделни: капан, DoT, среда и unknown без измислен убиец. Нито един текст от paket8-077 не е повторен.

## Полета-placeholder — ЧЕРНОВА ЗА ОДОБРЕНИЕ

- `{name}` — име на героя, въведено от играча.
- `{level}` — ниво при смъртта.
- `{killer}` — убиецът, записан при смъртта (за бос групата и навсякъде, където има конкретен убиец).
- `{source}` — източникът на смъртта, когато не е същество: име/тип на капан, ефект на продължителна щета или опасност от средата. ЧЕРНОВА ЗА ОДОБРЕНИЕ: дали мемориалът има отделно поле за източник, или същата колона `Killer` / „Убиец“ показва източника.
- `{place}` — място на смъртта. ЧЕРНОВА ЗА ОДОБРЕНИЕ дали се показва.
- `{mode}` — режим (напр. Hardcore). ЧЕРНОВА ЗА ОДОБРЕНИЕ дали се показва при епитафия, която по дефиниция е Hardcore.
- За unknown групата съзнателно **няма** `{killer}` и `{source}` — няма какво честно да се впише.

Правила за тон (предложение, ЧЕРНОВА ЗА ОДОБРЕНИЕ): 1–2 реда; без подигравка към играча; без обещание за възкресение или награда; убиецът/източникът се назовава фактологично; при unknown липсата на запис се казва открито, не се запълва с измислено име.

## 40 епитафии (игрови текстове на английски)

### A. Бос — смърт от бос (1–8)

1. {name}, level {level}. Slain by {killer}. The gate was guarded, and the guard remained.
2. Here rests {name}, who reached level {level} and met {killer}. The meeting is recorded; the road beyond is not.
3. {name} stood before {killer} at level {level}. The stone does not say the stand was foolish. It says it was final.
4. Level {level} was as far as {name} came. {killer} decided the rest.
5. In memory of {name}, level {level}. Slain by {killer}, whose name is written here so the next hero reads it first.
6. {name} learned the measure of {killer} at level {level}. The lesson is kept. The hero is not.
7. The memorial holds {name}, level {level}, slain by {killer}. Greater foes keep greater silence.
8. {name}, level {level}. {killer} was not the end of the vale — only the end of this road through it.

### B. Капан — смърт от капан (9–16)

9. {name}, level {level}. The {source} was patient. The hero was not warned twice.
10. Here rests {name}, level {level}. No enemy struck the blow; the {source} simply waited.
11. {name} reached level {level} and fell to a {source}. Read the floor before you trust it.
12. Level {level}. {name}. Ended by a {source} that never learned their name.
13. In memory of {name}, level {level}. The {source} kept its secret until it was sprung.
14. {name} survived every foe on the road to level {level}. The {source} was not a foe. It was enough.
15. The stone records {name}, level {level}, taken by a {source}. Not every death has a face.
16. {name}, level {level}. A {source} closed the account that no blade had managed to close.

### C. DoT — смърт от продължителна щета (17–24)

17. {name}, level {level}. The {source} did not strike once. It stayed, and staying was enough.
18. Here rests {name}, level {level}, worn down by {source} after the fight itself was over.
19. {name} reached level {level}. {source} counted the remaining breaths one by one.
20. Level {level} was {name}'s last. The {source} needed no second blow.
21. In memory of {name}, level {level}. The wound was small; the {source} was patient.
22. {name} walked away from the battle at level {level}. The {source} walked with them, and finished it.
23. The memorial records {name}, level {level}, taken slowly by {source}. There was time to understand. That is the cruelty recorded here.
24. {name}, level {level}. Not felled — emptied, by {source}, drop by drop.

### D. Среда — смърт от средата (25–32)

25. {name}, level {level}. The {source} asked no questions and accepted no surrender.
26. Here rests {name}, level {level}. The vale itself was the last opponent: {source}.
27. {name} reached level {level} before the {source} closed the road for good.
28. Level {level}. {name}. Taken by {source}, which has never needed a reason.
29. In memory of {name}, level {level}. No hand was raised; the {source} was simply there, and the hero was mortal.
30. {name} outlived the enemies of the road to level {level}. The {source} outlived {name}.
31. The stone holds {name}, level {level}, lost to {source}. The thorns were not the only thing growing here.
32. {name}, level {level}. The {source} keeps what it takes, and it took a hero.

### E. Unknown — убиецът не е записан / не е известен (33–40)

33. {name}, level {level}. Killer: not recorded. The memorial writes only what it knows.
34. Here rests {name}, level {level}. How the road ended is unknown, and this stone will not invent it.
35. {name} reached level {level}. The last moment left no name behind it.
36. Level {level} was {name}'s last recorded step. What followed is not recorded.
37. In memory of {name}, level {level}. Slain by — the record is silent, and silence is kept honestly here.
38. {name}, level {level}. No killer is named, because none was witnessed. The absence is part of the record.
39. The memorial holds {name}, level {level}. The end is certain; its author is unknown.
40. {name} walked to level {level} and no further. This stone marks the place where knowledge stops.

## Проверка на бройката (машинно)

- Група A (бос): 8 записа, номерирани 1–8.
- Група B (капан): 8 записа, номерирани 9–16.
- Група C (DoT): 8 записа, номерирани 17–24.
- Група D (среда): 8 записа, номерирани 25–32.
- Група E (unknown): 8 записа, номерирани 33–40.
- Общо: 40. Точно. Бройката е проверена с grep по номерираните редове на епитафиите (резултатът е докладван на родителския агент).

## Честни липси / чака решение

- Не е проверявано в игра: дължина на ред, подреждане на мемориала, дали `{source}`/`{place}`/`{mode}`/`{seed}` съществуват като полета — всичко това е ЧЕРНОВА ЗА ОДОБРЕНИЕ.
- Не е решено дали епитафията се избира автоматично според причината, случайно в групата, или от играча след смъртта (при Hardcore избор след смъртта може да е неподходящ — чака решение на екипа).
- Няма реални имена на герои, босове или места в текстовете — само placeholder полета, за да не се измислят факти. Ако екипът иска варианти с конкретни босове (напр. Ashkarath — Act 3, Vesperion — Act 4, по дизайн задача 38 на пакет 8), те се пишат отделно след одобрение на списъка с босове по актове.
- Нищо не е публикувано и нищо не е вкарано в играта.
