# Thornvael пакет 6, задача 10 — Act 3 врагове: attack анимация (чернови за одобрение)

- Дата: 2026-12-22
- HEAD: 9d1896a
- Статус: ЧЕРНОВИ ЗА ОДОБРЕНИЕ. Нищо не е публикувано, нищо не е вкарано в играта/репото.
- Тема: Sunken Citadel / Burning Harbor, тъмно фентъзи.
- Мащаб (от standing листа): лист 1600×1600, клетка 400×400, мрежа 4×4, плосък magenta фон #FF00FF, без текст, без рамки, еднакъв мащаб/pivot/baseline, цяла фигура в клетката.

## Честно: проверено / непроверено

- ПРОВЕРЕНО визуално: `enemies-act3-attack-impact.webp` — отворен и разгледан цял. Размерът е потвърден и програмно: 1600×1600.
- НЕПРОВЕРЕНО / ЛИПСВА: `enemies-act3-attack-windup.webp` — НЕ е генериран. Първият опит за генерация беше отхвърлен от генератора с rate limit („Too many images were requested in a short time") и в тази задача не беше повторен. Windup листът трябва да се генерира отделно по prompt-а по-долу.
- Не е проверявано как листовете се изрязват/импортират в играта, нито съвпадението на pivot/baseline спрямо standing листа пикел по пикел — оценката е само визуална по готовия лист.

## Направено

### `enemies-act3-attack-impact.webp` (готов, 1600×1600, ~598 KB)

Момент на удара: оръжие/нокти/тяло напред, без жертва, без кръвни ефекти извън клетката. Визуална проверка:

- 16 фигури в 4×4, редът по клетки съвпада със зададения (виж таблицата по-долу).
- Фонът е плосък magenta #FF00FF, без текст, без рамки/линии на мрежата.
- Всички фигури са цели в клетките си и четими като силуети; baseline-ът е приблизително общ, мащабът е близък, но не идеално еднакъв (Ruin Mite и Rift Moth са по-ниски/летящи спрямо хуманоидите).
- Забележки за одобрение (не са поправяни):
  - Няколко оръжия/ефекти стигат почти до ръба на клетката: мечът на Hollow King, пепелните нишки на Ash Weaver, копието на Citadel Sentinel, стрелата на Seawall Archer, дръжката на тризъбеца на Tide Warden (ляв ръб). При изрязване по 400×400 да се провери за отрязване.
  - Seawall Archer е по-скоро с опънат лък и стрела все още на тетивата, отколкото с пусната стрела — позата е близка до windup.
  - Harbor Brute държи котвата ниско напред, не в пълен замах; Drowned Bell-Keeper има звукови пръстени около камбаната, чукът е близо до нея.
  - Ash Corsair: сабя + античен flintlock-стил пистолет с дулен пламък, без модерно оръжие — както е зададено.

## Липсва

### `enemies-act3-attack-windup.webp` (НЕ е генериран — rate limit)

Подготовка за удар: оръжие/нокти/тяло назад, напрежение. За да се довърши без загуба на заданието, точният prompt, който беше подаден и отхвърлен:

> A single square game sprite sheet image, exactly a 4x4 grid of 16 equal cells, 1600x1600 overall, each cell 400x400, solid flat magenta #FF00FF background filling the entire image, no text, no labels, no frames, no borders, no grid lines, no ground, no shadows on background. Dark fantasy tactical RPG enemy sprites, Sunken Citadel / Burning Harbor theme, consistent painterly game-art style, same scale, same pivot and same baseline in every cell, each full figure completely inside its own cell with magenta margin around it, nothing crossing into neighbouring cells. ATTACK WINDUP / preparation pose for every enemy: weapon, claws or body pulled BACK, coiled tension, about to strike, facing slightly right toward an unseen target.
>
> Exactly 16 different enemies, one per cell, in this exact order row by row, left to right:
>
> ROW 1: 1) Hollow Knight — empty rusted knight armor, long sword pulled back over shoulder for a heavy swing; 2) Hollow King — larger crowned empty royal armor with tattered cape, greatsword raised back high; 3) Greater Mummy — tall ancient mummy, clawed arms pulled back, loose bandages trailing behind; 4) Ruin Mite — small many-legged ruin insect beast, body crouched back, jaws open preparing to bite-lunge.
> ROW 2: 5) Night Orchard — gnarled dark tree creature with fruit-like glowing orbs, branch arms pulled back like whips; 6) Rift Moth — large moth with torn glowing wings pulled back, dust gathering around it; 7) Dread Knight — blackened knight with horned helm, dark sword drawn back; 8) Ash Weaver — gaunt robed figure pulling glowing ash threads back between its hands like a web.
> ROW 3: 9) Tide Warden — seaweed-and-bronze guardian, trident pulled back, water swirling around the prongs; 10) Corsair Raider — ragged sea raider, curved saber pulled back for a slash; 11) Harbor Brute — huge harbor brute hauling a heavy anchor back over his shoulder, other fist clenched; 12) Brine Revenant — ghostly drowned sailor spirit, translucent spectral claws pulled back.
> ROW 4: 13) Seawall Archer — hooded archer on a seawall theme, bow raised and arrow being drawn back, string taut; 14) Drowned Bell-Keeper — drowned keeper with a small bronze harbor bell, heavy hammer pulled back to strike the bell; 15) Ash Corsair — ash-covered corsair, saber pulled back and an old flintlock-style pistol (antique, no modern firearm) raised back; 16) Citadel Sentinel — stone-and-bronze citadel guardian, long spear pulled back, large shield braced in front.
>
> All 16 figures distinct, readable silhouettes, full body visible in each cell, consistent size across cells, windup tension in every pose, flat magenta #FF00FF background only.

## Имена по клетки (ред по ред, ляво → дясно)

8 реални (от данните) + 8 чернови имена:

| Клетка | Враг | Произход | Оръжие / атака |
|---|---|---|---|
| Ред 1, кол. 1 | Hollow Knight | от данните | меч |
| Ред 1, кол. 2 | Hollow King | от данните | голям меч |
| Ред 1, кол. 3 | Greater Mummy | от данните | нокти / бинтове |
| Ред 1, кол. 4 | Ruin Mite | от данните | захапване |
| Ред 2, кол. 1 | Night Orchard | от данните | клони |
| Ред 2, кол. 2 | Rift Moth | от данните | крила / прах |
| Ред 2, кол. 3 | Dread Knight | от данните | меч |
| Ред 2, кол. 4 | Ash Weaver | от данните | пепелни нишки |
| Ред 3, кол. 1 | Tide Warden | чернова име | тризъбец / вода |
| Ред 3, кол. 2 | Corsair Raider | чернова име | сабя |
| Ред 3, кол. 3 | Harbor Brute | чернова име | котва / юмрук |
| Ред 3, кол. 4 | Brine Revenant | чернова име | призрачни нокти |
| Ред 4, кол. 1 | Seawall Archer | чернова име | лък опънат / стрела |
| Ред 4, кол. 2 | Drowned Bell-Keeper | чернова име | камбана / чук |
| Ред 4, кол. 3 | Ash Corsair | чернова име | сабя и flintlock-стил пистолет (без модерно оръжие) |
| Ред 4, кол. 4 | Citadel Sentinel | чернова име | копие / щит |

## Чака решение

1. Да се генерира липсващият windup лист по prompt-а по-горе (след като мине rate limit-ът) и да се провери визуално.
2. Одобрение на impact листа като чернова, включително забележките за оръжия до ръба на клетката и позата на Seawall Archer.
3. Одобрение/замяна на 8-те чернови имена (редове 3–4).
4. Едва след одобрение: изрязване по клетки и вкарване в играта от екипа — тук нищо не е вкарвано и нищо не е публикувано.

## Файлове

- `enemies-act3-attack-impact.webp` — готов, проверен визуално, 1600×1600.
- `enemies-act3-attack-windup.webp` — ЛИПСВА (rate limit при генерация; prompt-ът е записан по-горе).
- `ivan-enemies-act3-anim-attack.md` — този доклад.

## Допълнение 2026-12-22 — windup генериран
`enemies-act3-attack-windup.webp` беше генериран след rate limit-а, 1600x1600, и проверен визуално цял: 4x4, magenta #FF00FF, без текст/рамки, 16 фигури в зададения ред в windup поза. Забележки: някои оръжия стигат близо до ръба на клетката (меч Hollow Knight/Hollow King, тризъбец Tide Warden); Seawall Archer е с опънат лък. Липсва вече само одобрение.
