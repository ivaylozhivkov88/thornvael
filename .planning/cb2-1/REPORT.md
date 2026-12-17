# CB2 — Магазин и respec екрани в жива игра (2026-12-17)

Статус: **сплит** — Skills/respec екранът е видян жив (DONE);
Shop sheet и реална respec покупка са **BLOCKED** (точна причина
долу). Код не е пипан: нищо счупено в разрешената на Ember
повърхност не беше намерено.

## Свеж build (доказателство)

- Build от `0d9d21a1` в чист worktree; сервираният чънк
  `assets/main-CaPxgdvp.js` съвпада с `dist/` (chunk-hash
  проверка). Собствен preview на 4177 (4176 беше зает от мой
  стар preview — убит).

## Видях живо (DONE част)

- **Skills/ClassSkills екран** през бутона Skills (T):
  `docs/screenshots/cb2-1.png` — Warrior Skills, табове
  Berserker/Guardian/Warlord, ред „Town respec: 100 gold",
  tier gates Lv 1/6/12/18/24, Rank Up бутони с „No skill
  points available" на Lv1 герой.
- **Градски диалози**: Market Tanner (ambient bark + Close,
  `docs/screenshots/cb2-2.png`), Sergeant-at-Arms Garrick и
  Cooper Apprentice — текст четен от DOM на живо.
- **Peddler Merrin панел с услуги**: „Missions and tools /
  Mission: Blood at the Ford / Town: Thornwick Market"
  (`docs/screenshots/cb2-3.png` — walk-order toast; панелният
  текст е от DOM четене). Редът Town води през Hale/Fenwick
  карти и create-hero обратно в същия градски изглед.
- Журнал (Chronicle), пауза меню, minimap toggle — живи.
  Walk-orders работят („Walking to the Widow Marta /
  Corporal Vane / Peddler Merrin").

## BLOCKED част — точната причина

Shop sheet (buy/sell), School sheet и покупката на respec
искат разговор със сервизни NPC-и. Според `src/sim/town.ts`
(редове 374–430) те са процедурални („<град> Blacksmith",
Innkeeper, Temple Priest) при центровете на магазин/таверна/
училище — извън видимата зона на тази сцена. Камерата в
градската сцена (URL и кампания) е заключена под
автоматизация: pan със стрелки, зум (+), drag, Space recenter
и WASD дават пикселно еднакви кадри при ~10 опита. Видимите
NPC-и са ambient/куестови. Същото замразено-семейство като
CB1; гейтът на камерата/входа е повърхност на мисионния
флоу, магазин UI — на DeepSeek. Не е моя повърхност за фикс.

## Урок за координатите (важно за следващите живи пасове)

Viewport-ът е 1536×695 CSS px, а скрийншотовете са 864 px
високи — клик координатите за реален/DOM клик трябва да се
мащабират ×0.8044 по Y спрямо видяната картинка. Ранните
пропуснати кликове по южните NPC-и бяха точно от това (и от
HUD лентата), не от играта.

## Deploy статус на HEAD-а (чужд червен)

Изчаках вървящия Deploy на `0d9d21a1` да приключи преди този
push (хигиена т.3): CI `50130302567` **success**, Deploy
`50130302488` **failure** на e2e стъпката — 7 паднали теста,
76 минали. Всичките са в обхвата на Q149b (`cdb75743`,
DeepSeek UI): `hero-equipment:158`, `hero-presentation:14`,
`preferences:3`, `q149b-no-scroll:84` (×2 размера, ред 127 —
controls табове преливат вертикално), `town-fidelity:67`
(ред 93 — очаквани 4 колони на рафта) и `town-fidelity:244`
(ред 259 — хоризонтален overflow на магазина при 390×844).
Това не е от CB2 (нула кодови промени); поправката е на
собственика на Q149b/Q150 повърхността. Записвам точно,
за да не се бърка с „готово за играча" по т.6.

## Корекция на режима (потвърждение)

Прилагам корекцията на координатора от днешния ден изцяло:
без 00:00 стоп, самопродължаване задача след задача, отчет
след всяка, push хигиена (поименно, зелен CI+Deploy на един
HEAD, изчакване на вървящ Deploy), честен BLOCKED.
`docs/MUSE-CORRECTIONS.md` съществува и не е празен —
прочетох го при възобновяването; последните записи са
насочени към DeepSeek и не дават нова Ember задача над
новия работен ред 1–5. Мръсното чуждо копие в дървото не
пипам и не stage-вам.
