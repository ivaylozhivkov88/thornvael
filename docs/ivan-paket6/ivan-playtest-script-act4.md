# Thornvael — Playtest скрипт Act 4 (чернова, заключен)

- Дата: 2026-12-22
- HEAD: 9d1896a за имената, реда и наградите от данните (`campaign.json`, `side-quests*.json`)
- **ЗАКЛЮЧЕНО:** този скрипт се изпълнява чак след P0 фикса на невидимата стена и след като Act 1 е минат докрай. Първо стената пада, после Act 1 докрай, чак тогава Act 2; Act 3 и Act 4 след предходния акт. Не започвай по-рано без изрична дума от Иван/Ивайло.
- Честен статус: скрипт-чернова за одобрение, не е изпълняван. Act 4 не е игран за този файл. Очакваният резултат е от данните, не от жива игра; където данните нямат награда/клон, това е отбелязано като проверка, не като факт.
- Обхват: 11 главни мисии + 33 странични куеста, град: Highcrest Citadel (town-ironcamp).

## Преди старта

1. Запиши герой, клас, трудност, ниво, злато, екипировка, наемник, RMB скил в началото на акта.
2. Ръчен сейв с име `playtest-act4-start` на безопасно място. Не пипай чужди сейвове.
3. Играй по куестовете, не направо към боса. Всеки бъг: какво направи, какво очакваше, какво стана, скрийншот.
4. При всяка мисия запиши време, смърти, отвари, злато/ниво преди и след.

## Проверки за бъгове при всяка стъпка

1. Засядане/тесен проход: спри, запиши цел+разстояние, скрийншот, опитай WASD/стрелки/клик/Navigate/заобикаляне. Не форсирай.
2. Черен свят/невидим герой, NEW GRAIL застъпване, етикети върху боя: скрийншот + какво беше скрито.
3. Щета/злато/ниво без видим бой или екран за награда: запиши числа преди/след.
4. Autosave failed toast: точен текст + кога; ръчен сейв само на безопасно място, име с act+mission.
5. Избор без числа в игралния текст (twist само в данните): запиши какво видя играчът срещу цената в данните.
6. Сурови id-та в UI (npc-/loc-/flag_/mXX-): скрийншот, точен низ.
7. Спрайт без оръжие / кукла с оръжие извън ръката / мащаб на героя: скрийншот в свят и в inventory.
8. RMB скил: клас-подходящ ли е, етикет=икона ли е, active node castable ли е или 'No castable skill yet'.
9. Екипировка: падна ли екипируем предмет, подсказа ли играта по-добър предмет в раницата.
10. Спътник/наемник изчезва без съобщение; играта паузира ли зад Saves (не тествай в бой, ако е опасно).

## Главни мисии по ред

### 1. m36-heartland-march — Heartland March
- Стъпка: влез в мисията от картата/журнала, следвай objective pill-а до края, завърши я без да пропускаш диалог.
- Очакван резултат: победа отключва ['m37-shattered-beacons']; журналът показва следващата цел; награда/злато/XP се виждат на екран или се записва, че не се виждат (главните мисии нямат поле reward в данните).
- Къде бъг: briefing/result мета етикети или сурови id-та в UI; 'arrived' без видима цел; бос/враг недостижим или невидим; победа без екран за награда; отключване на грешна/никаква следваща мисия.

### 2. m37-shattered-beacons — Shattered Beacons
- Стъпка: влез в мисията от картата/журнала, следвай objective pill-а до края, завърши я без да пропускаш диалог.
- Очакван резултат: победа отключва ['m38-besieged-wall']; журналът показва следващата цел; награда/злато/XP се виждат на екран или се записва, че не се виждат (главните мисии нямат поле reward в данните).
- Къде бъг: briefing/result мета етикети или сурови id-та в UI; 'arrived' без видима цел; бос/враг недостижим или невидим; победа без екран за награда; отключване на грешна/никаква следваща мисия.

### 3. m38-besieged-wall — Besieged Wall
- Стъпка: влез в мисията от картата/журнала, следвай objective pill-а до края, завърши я без да пропускаш диалог.
- Очакван резултат: победа отключва ['m39-flight-of-malrik']; журналът показва следващата цел; награда/злато/XP се виждат на екран или се записва, че не се виждат (главните мисии нямат поле reward в данните).
- Къде бъг: briefing/result мета етикети или сурови id-та в UI; 'arrived' без видима цел; бос/враг недостижим или невидим; победа без екран за награда; отключване на грешна/никаква следваща мисия.

### 4. m39-flight-of-malrik — Flight of Malrik
- Стъпка: влез в мисията от картата/журнала, следвай objective pill-а до края, завърши я без да пропускаш диалог.
- Очакван резултат: победа отключва ['m40-twofold-assault']; журналът показва следващата цел; награда/злато/XP се виждат на екран или се записва, че не се виждат (главните мисии нямат поле reward в данните).
- Къде бъг: briefing/result мета етикети или сурови id-та в UI; 'arrived' без видима цел; бос/враг недостижим или невидим; победа без екран за награда; отключване на грешна/никаква следваща мисия.

### 5. m40-twofold-assault — Twofold Assault
- Стъпка: влез в мисията от картата/журнала, следвай objective pill-а до края, завърши я без да пропускаш диалог.
- Очакван резултат: победа отключва ['m41-gauntlet-of-iron']; журналът показва следващата цел; награда/злато/XP се виждат на екран или се записва, че не се виждат (главните мисии нямат поле reward в данните).
- Къде бъг: briefing/result мета етикети или сурови id-та в UI; 'arrived' без видима цел; бос/враг недостижим или невидим; победа без екран за награда; отключване на грешна/никаква следваща мисия.

### 6. m41-gauntlet-of-iron — Gauntlet of Iron
- Стъпка: влез в мисията от картата/журнала, следвай objective pill-а до края, завърши я без да пропускаш диалог.
- Очакван резултат: победа отключва ['m42-outer-rampart']; журналът показва следващата цел; награда/злато/XP се виждат на екран или се записва, че не се виждат (главните мисии нямат поле reward в данните).
- Къде бъг: briefing/result мета етикети или сурови id-та в UI; 'arrived' без видима цел; бос/враг недостижим или невидим; победа без екран за награда; отключване на грешна/никаква следваща мисия.

### 7. m42-outer-rampart — Outer Rampart
- Стъпка: влез в мисията от картата/журнала, следвай objective pill-а до края, завърши я без да пропускаш диалог.
- Очакван резултат: победа отключва ['m43-three-roads-siege']; журналът показва следващата цел; награда/злато/XP се виждат на екран или се записва, че не се виждат (главните мисии нямат поле reward в данните).
- Къде бъг: briefing/result мета етикети или сурови id-та в UI; 'arrived' без видима цел; бос/враг недостижим или невидим; победа без екран за награда; отключване на грешна/никаква следваща мисия.

### 8. m43-three-roads-siege — Three-Roads Siege
- Стъпка: влез в мисията от картата/журнала, следвай objective pill-а до края, завърши я без да пропускаш диалог.
- Очакван резултат: победа отключва ['m44-threshold-choice']; журналът показва следващата цел; награда/злато/XP се виждат на екран или се записва, че не се виждат (главните мисии нямат поле reward в данните).
- Къде бъг: briefing/result мета етикети или сурови id-та в UI; 'arrived' без видима цел; бос/враг недостижим или невидим; победа без екран за награда; отключване на грешна/никаква следваща мисия.

### 9. m44-threshold-choice — Threshold Choice
- Стъпка: влез в мисията от картата/журнала, следвай objective pill-а до края, завърши я без да пропускаш диалог.
- Очакван резултат: победа отключва ['m45-crown-of-order', 'm46-ember-reckoning']; журналът показва следващата цел; награда/злато/XP се виждат на екран или се записва, че не се виждат (главните мисии нямат поле reward в данните).
- Къде бъг: briefing/result мета етикети или сурови id-та в UI; 'arrived' без видима цел; бос/враг недостижим или невидим; победа без екран за награда; отключване на грешна/никаква следваща мисия.
- Специално: изборът на олтар е финалният избор. Запиши дали играта показва цена/последица преди стъпката, дали е обратим, дали има предупреждение и сейв точка. Не обещавай финал в доклада; запиши само какво видя играчът.

### 10. m45-crown-of-order — Crown of Order
- Стъпка: влез в мисията от картата/журнала, следвай objective pill-а до края, завърши я без да пропускаш диалог.
- Очакван резултат: победа отключва нищо (край/клон); журналът показва следващата цел; награда/злато/XP се виждат на екран или се записва, че не се виждат (главните мисии нямат поле reward в данните).
- Къде бъг: briefing/result мета етикети или сурови id-та в UI; 'arrived' без видима цел; бос/враг недостижим или невидим; победа без екран за награда; отключване на грешна/никаква следваща мисия.
- Специално: финален клон. Запиши дали другият клон остава достъпен, дали епилогът се показва цял, дали кредитите/краят се зареждат, дали сейвът след финала е използваем. Без спойлер обещания извън видяното.

### 11. m46-ember-reckoning — Ember Reckoning
- Стъпка: влез в мисията от картата/журнала, следвай objective pill-а до края, завърши я без да пропускаш диалог.
- Очакван резултат: победа отключва нищо (край/клон); журналът показва следващата цел; награда/злато/XP се виждат на екран или се записва, че не се виждат (главните мисии нямат поле reward в данните).
- Къде бъг: briefing/result мета етикети или сурови id-та в UI; 'arrived' без видима цел; бос/враг недостижим или невидим; победа без екран за награда; отключване на грешна/никаква следваща мисия.
- Специално: финален клон. Запиши дали другият клон остава достъпен, дали епилогът се показва цял, дали кредитите/краят се зареждат, дали сейвът след финала е използваем. Без спойлер обещания извън видяното.

## Странични куестове (чеклист)

За всеки: приеми от giver-а, изпълни objectives по ред, върни се, запиши наградата на екран срещу данните по-долу, изборът с цена ли е показан на играча или само в twist данните.

| id | заглавие | giver | награда в данните | отключва се след | проверка за бъг |
|---|---|---|---|---|---|
| sq43-sulfur-crust-markers | Yellow Crust Markers | field-ash-scout | 820 gold, 1440 xp | m36-heartland-march | награда не е в текста; бройка само в objectives |
| sq44-prism-dust-for-the-anvil | Prism Dust for the Anvil | npc-vok-forgemaster | 900 gold, 1580 xp | m37-shattered-beacons | награда не е в текста; бройка само в objectives |
| sq45-pumice-mortar-breach | Pumice Mortar | field-siege-sapper | 980 gold, 1720 xp | m38-besieged-wall | избор без цена в текста; сурови id-та |
| sq46-ashveil-cleft-wardens | Ashveil Cleft-Wardens | npc-elias-penitent | 1080 gold, 1900 xp | m39-flight-of-malrik | награда не е в текста; бройка само в objectives |
| sq47-magnetic-vein-spikes | Magnetic Vein Spikes | npc-rowan-commander | 1220 gold, 2150 xp | m41-gauntlet-of-iron | избор без цена в текста; сурови id-та |
| sq48-ashes-of-the-first-watch | Ashes of the First Watch | npc-elias-penitent | 1380 gold, 2450 xp | m43-three-roads-siege | награда не е в текста; бройка само в objectives |
| sq79-obsidian-glass-blades | Razor-Glass of the Coves | field-ash-scout | 860 gold, 1500 xp | — | награда не е в текста; бройка само в objectives; няма unlocks_after в данните |
| sq80-highcrest-trench-stakes | Iron Chevaux-de-Frise | npc-rowan-commander | 920 gold, 1620 xp | — | награда не е в текста; бройка само в objectives; няма unlocks_after в данните |
| sq81-capacitor-ground-wires | Grounding the West Spire | field-siege-sapper | 1000 gold, 1750 xp | — | награда не е в текста; бройка само в objectives; няма unlocks_after в данните |
| sq82-sallyport-slag-craters | Filling the Glacis Craters | field-greystone-sentry | 1070 gold, 1880 xp | — | награда не е в текста; бройка само в objectives; няма unlocks_after в данните |
| sq83-ashveil-charred-grimoires | Grimoires of the Summit Stair | npc-elias-penitent | 1150 gold, 2000 xp, uniq-malrik-unforgiven-tome | — | награда не е в текста; бройка само в objectives; няма unlocks_after в данните |
| sq84-unquenched-slag-billets | Billets from the Unquenched Jaw | field-foundry-stoker | 1210 gold, 2120 xp | — | награда не е в текста; бройка само в objectives; няма unlocks_after в данните |
| sq85-portcullis-counterweights | Jamming the Magnetic Narrows | npc-rowan-commander | 1280 gold, 2240 xp | — | награда не е в текста; бройка само в objectives; няма unlocks_after в данните |
| sq86-drawbridge-chain-oil | Chains Over the Magma Moat | field-siege-sapper | 1340 gold, 2360 xp | — | награда не е в текста; бройка само в objectives; няма unlocks_after в данните |
| sq87-three-roads-signal-horns | Horns of Three-Roads Watch | npc-rowan-commander | 1410 gold, 2480 xp | — | награда не е в текста; бройка само в objectives; няма unlocks_after в данните |
| sq88-anchor-seal-censers | Ash for the Anchor Seals | field-threshold-penitent | 1500 gold, 2600 xp, uniq-first-watch-archon | — | награда не е в текста; бройка само в objectives; няма unlocks_after в данните |
| sq-m36-beacon-cairns | Mark Safe Paths in the Ash | field-ash-scout | 430 gold, 570 xp | m36-heartland-march | награда не е в текста; бройка само в objectives |
| sq-m37-grounded-rods | Salvage the Copper Conductors | field-siege-sapper | 460 gold, 600 xp | m37-shattered-beacons | награда не е в текста; бройка само в objectives |
| sq-m38-mortar-barrels | Haul Quicklime to the Breach | field-greystone-sentry | 490 gold, 640 xp | m38-besieged-wall | награда не е в текста; бройка само в objectives |
| sq-m39-dropped-codices | Malrik's Scattered Folios | field-disgraced-scribe | 520 gold, 680 xp | m39-flight-of-malrik | награда не е в текста; бройка само в objectives |
| sq-m40-leysalt-stores | Flood the Ley-Salt Magazines | field-ash-collector | 550 gold, 720 xp | m40-twofold-assault | награда не е в текста; бройка само в objectives |
| sq-m41-golem-cores | Extract the Lodestone Cores | field-foundry-stoker | 580 gold, 760 xp | m41-gauntlet-of-iron | награда не е в текста; бройка само в objectives |
| sq-m42-slag-sluices | Choke the Magma Feeders | field-siege-sapper | 610 gold, 800 xp | m42-outer-rampart | награда не е в текста; бройка само в objectives |
| sq-m43-signal-towers | Cut the Relief Signal Flags | field-siege-deserter | 640 gold, 840 xp | m43-three-roads-siege | награда не е в текста; бройка само в objectives |
| sq-m44-warden-tablets | Read the Threshold Steles | field-threshold-penitent | 660 gold, 860 xp | m44-threshold-choice | награда не е в текста; бройка само в objectives |
| sq-m45-fractured-resonators | Steady the Marble Resonators | field-cinder-apothecary | 680 gold, 880 xp | m45-crown-of-order | награда не е в текста; бройка само в objectives |
| sq-m46-quench-braziers | Smother the Oath-Braziers | field-mad-prophet | 700 gold, 900 xp | m46-ember-reckoning | награда не е в текста; бройка само в objectives |
| sq19-iron-on-the-wall | Iron on the Wall | npc-rowan-commander | 850 gold, 1500 xp, uniq-rowan-siege-helm | m38-besieged-wall | избор без цена в текста; сурови id-та |
| sq20-the-unquenched-jaw | The Unquenched Jaw | npc-vok-forgemaster | 1050 gold, 1850 xp, uniq-anvilmaw-slag-maul | m40-twofold-assault | избор без цена в текста; сурови id-та |
| sq21-the-burnt-syllabus | The Burnt Syllabus | npc-elias-penitent | 920 gold, 1650 xp, uniq-threshold-scales-ring | m41-gauntlet-of-iron | избор без цена в текста; сурови id-та |
| sq22-thunder-on-the-glacis | Thunder on the Glacis | npc-rowan-commander | 1150 gold, 2000 xp | m42-outer-rampart | избор без цена в текста; сурови id-та |
| sq23-slag-trench-convoy | Slag-Trench Convoy | npc-vok-forgemaster | 1280 gold, 2250 xp | m43-three-roads-siege | избор без цена в текста; сурови id-та |
| sq24-the-choir-in-the-nave | The Choir in the Nave | npc-elias-penitent | 1500 gold, 2800 xp, uniq-vesperion-organ-pipe | m44-threshold-choice | избор без цена в текста; сурови id-та |

## Край на акта

1. Запиши ниво, злато, екипировка, наемник, неизхарчени skill точки, завършени/незавършени куестове поименно.
2. Ръчен сейв `playtest-act4-end`. Continue след затваряне зарежда ли същия герой на същото място?
3. Честно: какво не е проверено (недостигнати куестове, градски търговци, бягане от силен враг и връщане, наемане).
4. Финал: запиши кой клон беше изигран, дали другият беше тестван от сейв преди m44, епилог текст на екран дословно, кредити, състояние на сейва след края. Не твърди каноничен финал.
