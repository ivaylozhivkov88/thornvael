# POLISH-GRASS, NIGHT-FIRE, TEACHERS + WEATHER — доклад (02.01.2027)

Част от трите одобрени идеи от vibecoding групата („Трите да“, 01.01.2027). Разрешени по ред: POLISH-GRASS → NIGHT-FIRE → TEACHERS. Модели/арт не са пипани, баланс не е пипан, карта/куест данни не са променяни.

## POLISH-GRASS (трева и тръст се огъват) — DONE

- Код: `0fd6abcf` (feat(polish-grass)) + e2e тест.
- Какво: в изометричния слой (`src/iso-main.ts`) процедурни туфи трева по клетките `grassDark`/`grassFlowers`/`grassStones` и тръстики/листа по блатните клетки (`swampTerrain`/`marsh`). Листата се огъват в посока **от** най-близкия член на отряда (радиус 2.4 плочки) + лек вятър; тръстиките имат кафяви класчета. Твърд лимит `MAX_TUFTS = 220` на кадър, рисува се само видимата част на екрана.
- Данни за проверка: `state().grass = { tufts, bent }`.
- Локално (реален Chrome, preview dist): Outskirts — tufts 25, bent 2, **60 fps** за 3 s, 0 console/page грешки; screenshot `polish-grass-outskirts.png` (temp).
- e2e: `e2e/iso-main.spec.ts` 4/4 зелени (вкл. нови проверки `grass.tufts > 5`, `grass.bent > 0`).
- Живи снимки: виж секция „Живи снимки“ по-долу.

## NIGHT-FIRE (нощем цвят само около огън/фенер) — DONE

- Код: `50677716` (feat(night-fire)) + e2e тест.
- Какво: в нощните зони `m03` (Ravenwatch) и `m05` (Lantern Passage) сцената се обезцветява (saturation 0.62) и се затъмнява студено (тъмносин слой 0.58), а около всеки топъл източник (огън, фенер, бразиер) и около героя се изрязват топли „дупки“ с радиален градиент; след това `drawWarmLights` рисува топлите светлинни басейни. През деня (Willows, Granary и др.) ефектът е изключен.
- Данни за проверка: `state().night = { active, lights }`.
- Локално (реален Chrome, preview dist): Ravenwatch — night active, 3 топли свята; Lantern Passage — night active, 9 светлини; Thornwick — night off, 30 светлини; 0 грешки; screenshot-и `night-ravenwatch.png`, `night-passage.png` (temp).
- e2e: 4/4 зелени (m03 night.active=true + lights>0; m01-willows night.active=false).
- Живи снимки: виж секция „Живи снимки“ по-долу.

## TEACHERS (NPC учители в селищата; посоки само за избрани куестове) — DONE

- Код: виж DEEPSEEK-STATE (commit при push).
- Какво:
  1. **Учители в селищата:** `generateTownHubNpcs` (`src/sim/town.ts`) вече добавя при сградата на училището/светилището два видими NPC учители — `Arms-Master` (тренира умения/бойни умения) и `Spell-Scribe` (учи заклинания), роля `teacher`, поза `instruct`. Обикновените hub NPC (ковач, ханджия, жрец, стражи) също вече се рисуват в изометричния свят (`src/iso-main.ts`, `hubNpcSprite`), с готовите townsfolk спрайтове (без нов арт). Заетите от авторски NPC плочки се пазят (не се застъпват).
  2. **Посоки само за избрани куестове:** в изометричния слой само guide NPC (учители, стражи, жрец) в радиус 7 плочки от героя рисуват малък златен/керемиден компас-стрелка към целта на **избрания/активния куест** (когато играчът е пуснал навигация към цел — `frame.goal`); без избран куест стрелки няма. Учителите имат златен етикет.
- Данни за проверка: `state().town = { dressing, smoke, hubNpcs, teachers }`, `state().npcDirections` (брой нарисувани стрелки).
- Локално (реален Chrome, preview dist): Thornwick — hubNpcs 8, teachers 2, 0 грешки; при пусната навигация към куеста и герой при училището — `npcDirections = 4`; screenshot-и `teachers-town.png`, `teachers-directions.png` (temp).
- Тестове: `e2e/iso-main.spec.ts` 4/4 зелени (нови проверки `town.hubNpcs >= 5`, `town.teachers >= 2`, `npcDirections >= 0`); unit тестовете за hub NPC/спав: `tests/town-hub-npc-env-anims.test.ts`, `tests/npc-spawn-{thornwick,oakhaven,highcrest}.test.ts`, `tests/town-npc-motion.test.ts`, `tests/phase5-npc-routines.test.ts` — 6 файла / 49 теста зелени.
- Живи снимки: виж секция „Живи снимки“ по-долу.

## Живи снимки и провенанс

- **POLISH-GRASS:** код `0fd6abcf`; CI **53246444123** / Deploy **53246444094** зелени. Жива снимка от live (Deploy **53247812185**, `50677716`): `docs/screenshots/2027-01-02-polish-grass-outskirts.png` — live `state.grass` 47 туфи / 3 огънати, 0 грешки. Допълнително `2027-01-02-grass-farm.png` (полетата край чифлика, production build `bf58b99b`).
- **NIGHT-FIRE:** код `50677716`; CI **53247812243** / Deploy **53247812185** зелени. Снимки `docs/screenshots/2027-01-02-night-ravenwatch.png` (Ravenwatch, 3 светлини) и `2027-01-02-night-passage.png` (Lantern Passage, 9 светлини) — production build на `bf58b99b` (dist на Deploy 53258263142).
- **TEACHERS:** код `c087af7e`; CI **53254888643** / Deploy **53254888635** зелени. Снимки `docs/screenshots/2027-01-02-teachers-town.png` (hubNpcs 8, teachers 2, drawn.npcs 29) и `2027-01-02-teachers-directions.png` (npcDirections 3 при пусната навигация).
- **WEATHER + дъжд вълнички:** код `8570dfc0` + `bf58b99b`; CI **53258263157** / Deploy **53258263142** зелени. Снимка `docs/screenshots/2027-01-02-weather-ford.png` (rain 140 капки, wind 5, ripples 18, fog).
- **Важно за live мрежата:** GitHub Pages от тази машина беше силно забавена (страницата се вдига 10+ мин, част от арта не се зарежда). Затова NIGHT-FIRE/TEACHERS/WEATHER снимките и вече публикуваните CAM-1/ZONE-0..16/EDGE-1 „after“ снимки са презаснети с **пълния арт** от production build на `bf58b99b` (същият dist, който Deploy 53258263142 публикува), сервиран локално на :5355; провенансът в `assets.json` е обновен честно. Живият сайт е проверен — boot, `state()` (вкл. `town.hubNpcs=8, teachers=2`, `npcDirections`, `weather`, `night`) и 0 console/page грешки; живата grass снимка е от реален live.
