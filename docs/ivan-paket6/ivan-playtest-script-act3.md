# Thornvael — Playtest скрипт Act 3 (чернова, заключен)

- Дата: 2026-12-22
- HEAD: 9d1896a за имената, реда и наградите от данните (`campaign.json`, `side-quests*.json`)
- **ЗАКЛЮЧЕНО:** този скрипт се изпълнява чак след P0 фикса на невидимата стена и след като Act 1 е минат докрай. Първо стената пада, после Act 1 докрай, чак тогава Act 2; Act 3 и Act 4 след предходния акт. Не започвай по-рано без изрична дума от Иван/Ивайло.
- Честен статус: скрипт-чернова за одобрение, не е изпълняван. Act 3 не е игран за този файл. Очакваният резултат е от данните, не от жива игра; където данните нямат награда/клон, това е отбелязано като проверка, не като факт.
- Обхват: 12 главни мисии + 34 странични куеста, град: Oakhaven Bastion (town-oakhaven).

## Преди старта

1. Запиши герой, клас, трудност, ниво, злато, екипировка, наемник, RMB скил в началото на акта.
2. Ръчен сейв с име `playtest-act3-start` на безопасно място. Не пипай чужди сейвове.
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

### 1. m24-pledge-at-oakhaven — Pledge at Oakhaven
- Стъпка: влез в мисията от картата/журнала, следвай objective pill-а до края, завърши я без да пропускаш диалог.
- Очакван резултат: победа отключва ['m25-cinder-wards']; журналът показва следващата цел; награда/злато/XP се виждат на екран или се записва, че не се виждат (главните мисии нямат поле reward в данните).
- Къде бъг: briefing/result мета етикети или сурови id-та в UI; 'arrived' без видима цел; бос/враг недостижим или невидим; победа без екран за награда; отключване на грешна/никаква следваща мисия.

### 2. m25-cinder-wards — Cinder Wards
- Стъпка: влез в мисията от картата/журнала, следвай objective pill-а до края, завърши я без да пропускаш диалог.
- Очакван резултат: победа отключва ['m26-sundered-ranks']; журналът показва следващата цел; награда/злато/XP се виждат на екран или се записва, че не се виждат (главните мисии нямат поле reward в данните).
- Къде бъг: briefing/result мета етикети или сурови id-та в UI; 'arrived' без видима цел; бос/враг недостижим или невидим; победа без екран за награда; отключване на грешна/никаква следваща мисия.

### 3. m26-sundered-ranks — Sundered Ranks
- Стъпка: влез в мисията от картата/журнала, следвай objective pill-а до края, завърши я без да пропускаш диалог.
- Очакван резултат: победа отключва ['m27-field-infirmary']; журналът показва следващата цел; награда/злато/XP се виждат на екран или се записва, че не се виждат (главните мисии нямат поле reward в данните).
- Къде бъг: briefing/result мета етикети или сурови id-та в UI; 'arrived' без видима цел; бос/враг недостижим или невидим; победа без екран за награда; отключване на грешна/никаква следваща мисия.

### 4. m27-field-infirmary — Field Infirmary
- Стъпка: влез в мисията от картата/журнала, следвай objective pill-а до края, завърши я без да пропускаш диалог.
- Очакван резултат: победа отключва ['m28-sunken-citadel']; журналът показва следващата цел; награда/злато/XP се виждат на екран или се записва, че не се виждат (главните мисии нямат поле reward в данните).
- Къде бъг: briefing/result мета етикети или сурови id-та в UI; 'arrived' без видима цел; бос/враг недостижим или невидим; победа без екран за награда; отключване на грешна/никаква следваща мисия.

### 5. m28-sunken-citadel — Sunken Citadel
- Стъпка: влез в мисията от картата/журнала, следвай objective pill-а до края, завърши я без да пропускаш диалог.
- Очакван резултат: победа отключва ['m29-hourglass-rescue']; журналът показва следващата цел; награда/злато/XP се виждат на екран или се записва, че не се виждат (главните мисии нямат поле reward в данните).
- Къде бъг: briefing/result мета етикети или сурови id-та в UI; 'arrived' без видима цел; бос/враг недостижим или невидим; победа без екран за награда; отключване на грешна/никаква следваща мисия.

### 6. m29-hourglass-rescue — Hourglass Rescue
- Стъпка: влез в мисията от картата/журнала, следвай objective pill-а до края, завърши я без да пропускаш диалог.
- Очакван резултат: победа отключва ['m30-starved-bastion']; журналът показва следващата цел; награда/злато/XP се виждат на екран или се записва, че не се виждат (главните мисии нямат поле reward в данните).
- Къде бъг: briefing/result мета етикети или сурови id-та в UI; 'arrived' без видима цел; бос/враг недостижим или невидим; победа без екран за награда; отключване на грешна/никаква следваща мисия.

### 7. m30-starved-bastion — Starved Bastion
- Стъпка: влез в мисията от картата/журнала, следвай objective pill-а до края, завърши я без да пропускаш диалог.
- Очакван резултат: победа отключва ['m31-riverlock-crossing']; журналът показва следващата цел; награда/злато/XP се виждат на екран или се записва, че не се виждат (главните мисии нямат поле reward в данните).
- Къде бъг: briefing/result мета етикети или сурови id-та в UI; 'arrived' без видима цел; бос/враг недостижим или невидим; победа без екран за награда; отключване на грешна/никаква следваща мисия.

### 8. m31-riverlock-crossing — Riverlock Crossing
- Стъпка: влез в мисията от картата/журнала, следвай objective pill-а до края, завърши я без да пропускаш диалог.
- Очакван резултат: победа отключва ['m32-elder-juggernaut']; журналът показва следващата цел; награда/злато/XP се виждат на екран или се записва, че не се виждат (главните мисии нямат поле reward в данните).
- Къде бъг: briefing/result мета етикети или сурови id-та в UI; 'arrived' без видима цел; бос/враг недостижим или невидим; победа без екран за награда; отключване на грешна/никаква следваща мисия.

### 9. m32-elder-juggernaut — Elder Juggernaut
- Стъпка: влез в мисията от картата/журнала, следвай objective pill-а до края, завърши я без да пропускаш диалог.
- Очакван резултат: победа отключва ['m33-high-stakes-gambit']; журналът показва следващата цел; награда/злато/XP се виждат на екран или се записва, че не се виждат (главните мисии нямат поле reward в данните).
- Къде бъг: briefing/result мета етикети или сурови id-та в UI; 'arrived' без видима цел; бос/враг недостижим или невидим; победа без екран за награда; отключване на грешна/никаква следваща мисия.

### 10. m33-high-stakes-gambit — High-Stakes Gambit
- Стъпка: влез в мисията от картата/журнала, следвай objective pill-а до края, завърши я без да пропускаш диалог.
- Очакван резултат: победа отключва ['m34-clashing-banners']; журналът показва следващата цел; награда/злато/XP се виждат на екран или се записва, че не се виждат (главните мисии нямат поле reward в данните).
- Къде бъг: briefing/result мета етикети или сурови id-та в UI; 'arrived' без видима цел; бос/враг недостижим или невидим; победа без екран за награда; отключване на грешна/никаква следваща мисия.

### 11. m34-clashing-banners — Clashing Banners
- Стъпка: влез в мисията от картата/журнала, следвай objective pill-а до края, завърши я без да пропускаш диалог.
- Очакван резултат: победа отключва ['m35-burning-harbor']; журналът показва следващата цел; награда/злато/XP се виждат на екран или се записва, че не се виждат (главните мисии нямат поле reward в данните).
- Къде бъг: briefing/result мета етикети или сурови id-та в UI; 'arrived' без видима цел; бос/враг недостижим или невидим; победа без екран за награда; отключване на грешна/никаква следваща мисия.

### 12. m35-burning-harbor — Burning Harbor
- Стъпка: влез в мисията от картата/журнала, следвай objective pill-а до края, завърши я без да пропускаш диалог.
- Очакван резултат: победа отключва ['town-ironcamp', 'm36-heartland-march']; журналът показва следващата цел; награда/злато/XP се виждат на екран или се записва, че не се виждат (главните мисии нямат поле reward в данните).
- Къде бъг: briefing/result мета етикети или сурови id-та в UI; 'arrived' без видима цел; бос/враг недостижим или невидим; победа без екран за награда; отключване на грешна/никаква следваща мисия.

## Странични куестове (чеклист)

За всеки: приеми от giver-а, изпълни objectives по ред, върни се, запиши наградата на екран срещу данните по-долу, изборът с цена ли е показан на играча или само в twist данните.

| id | заглавие | giver | награда в данните | отключва се след | проверка за бъг |
|---|---|---|---|---|---|
| sq36-caulking-oakum | Caulking Oakum | npc-kors-shipwright | 440 gold, 780 xp | m24-pledge-at-oakhaven | награда не е в текста; бройка само в objectives |
| sq37-fumarole-glass | Fumarole Glass | npc-sera-healer | 490 gold, 860 xp | m25-cinder-wards | награда не е в текста; бройка само в objectives |
| sq38-semaphore-codebooks | Semaphore Codebooks | npc-lyra-warden | 540 gold, 940 xp | m26-sundered-ranks | избор без цена в текста; сурови id-та |
| sq39-undertow-chains | Undertow Chains | field-harbor-pilot | 590 gold, 1020 xp | m28-sunken-citadel | награда не е в текста; бройка само в objectives |
| sq40-mill-wheel-grease | Tallow for the Mill-Wheel | npc-pip-mudlark | 640 gold, 1120 xp | m31-riverlock-crossing | награда не е в текста; бройка само в objectives |
| sq41-lodestone-compasses | Lodestone Compasses | field-harbor-pilot | 710 gold, 1240 xp | m32-elder-juggernaut | награда не е в текста; бройка само в objectives |
| sq42-barons-cellar-keys | The Baron's Cellar Keys | npc-pip-mudlark | 750 gold, 1320 xp | m33-high-stakes-gambit | избор без цена в текста; сурови id-та |
| sq69-salt-crab-carapaces | Brine-Shield Pavises | npc-kors-shipwright | 420 gold, 740 xp | — | награда не е в текста; бройка само в objectives; няма unlocks_after в данните |
| sq70-fumarole-sulfur-cakes | Yellow Cakes from the Vents | npc-sera-healer | 460 gold, 810 xp | — | награда не е в текста; бройка само в objectives; няма unlocks_after в данните |
| sq71-split-tooth-cages | Chains of the Split Tooth | npc-lyra-warden | 510 gold, 890 xp | — | награда не е в текста; бройка само в objectives; няма unlocks_after в данните |
| sq72-chapel-linen-bales | Boiled Linen for the Nave | field-oakhaven-surgeon | 560 gold, 970 xp, uniq-sera-bone-saw | — | награда не е в текста; бройка само в objectives; няма unlocks_after в данните |
| sq73-lighthouse-fresnel-lens | The Drowned Prism | field-harbor-pilot | 610 gold, 1060 xp | — | награда не е в текста; бройка само в objectives; няма unlocks_after в данните |
| sq74-shingle-spit-beacons | Tide-Stakes on the Spit | field-salt-corporal | 660 gold, 1150 xp | — | награда не е в текста; бройка само в objectives; няма unlocks_after в данните |
| sq75-orchard-gallows-axes | Felling the Night Orchard | npc-pip-mudlark | 700 gold, 1220 xp | — | награда не е в текста; бройка само в objectives; няма unlocks_after в данните |
| sq76-capstan-grease-drums | Bronze Gears of Twin-Lock | field-riverlock-keeper | 730 gold, 1280 xp | — | награда не е в текста; бройка само в objectives; няма unlocks_after в данните |
| sq77-vane-ledger-strongbox | The Baron's Smuggler Ledgers | npc-lyra-warden | 765 gold, 1340 xp, uniq-granary-tithe-seal | — | награда не е в текста; бройка само в objectives; няма unlocks_after в данните |
| sq78-culverin-sponge-rods | Ramrods for the Culverin Wall | field-harbor-firewarden | 800 gold, 1400 xp | — | награда не е в текста; бройка само в objectives; няма unlocks_after в данните |
| sq-m25-aquifer-valves | Relief Valves on the Cliff | npc-wellwright-maren | 150 gold, 240 xp | m25 | награда не е в текста; бройка само в objectives |
| sq-m26-spotter-mirrors | Break the Signal Mirrors | npc-corin-scout | 170 gold, 270 xp | m26 | награда не е в текста; бройка само в objectives |
| sq-m27-laudanum-crates | Salvage the Apothecary Cart | npc-sera-healer | 190 gold, 300 xp | m27 | награда не е в текста; бройка само в objectives |
| sq-m28-harbor-charts | Drowned Chart-Room | npc-venn-pilot | 210 gold, 330 xp | m28 | награда не е в текста; бройка само в objectives |
| sq-m29-dropped-quivers | Quivers on the Canyon Trail | npc-lyra-warden | 230 gold, 360 xp | m29 | награда не е в текста; бройка само в objectives |
| sq-m30-orchard-well | Cap the Hidden Spring | npc-tobb-sapper | 250 gold, 390 xp | m30 | награда не е в текста; бройка само в objectives |
| sq-m31-toll-strongbox | The Bridge-Warden's Ledger | npc-bram-quartermaster | 280 gold, 420 xp | m31 | награда не е в текста; бройка само в objectives |
| sq-m32-binding-anchors | Shatter the Anchor Pylons | npc-orin-artificer | 310 gold, 450 xp | m32 | награда не е в текста; бройка само в objectives |
| sq-m33-blackmail-writs | Burn Vane's Debt Writs | npc-mara-captain | 340 gold, 480 xp | m33 | награда не е в текста; бройка само в objectives |
| sq-m34-salvage-manifest | Reclaim the Stolen Cannon-Parts | npc-rolf-gunner | 370 gold, 510 xp | m34 | награда не е в текста; бройка само в objectives |
| sq-m35-drydock-winches | Save the Unfinished Brig | npc-odo-shipwright | 400 gold, 540 xp | m35 | награда не е в текста; бройка само в objectives |
| sq13-the-triage-wagon | The Triage Wagon | npc-sera-healer | 480 gold, 840 xp, uniq-sera-bone-saw | m27-field-infirmary | избор без цена в текста; сурови id-та |
| sq14-the-mountain-convoy | The Mountain Convoy | npc-kors-shipwright | 550 gold, 960 xp, uniq-riverlock-sluice-crank | m29-hourglass-rescue | избор без цена в текста; сурови id-та |
| sq15-the-bell-tower-picket | The Bell-Tower Picket | npc-lyra-warden | 620 gold, 1080 xp, uniq-drowned-choir-bell | m31-riverlock-crossing | избор без цена в текста; сурови id-та |
| sq16-low-tide-salvage | Low-Tide Salvage | npc-pip-mudlark | 420 gold, 750 xp, uniq-baron-embezzled-signet | m28-sunken-citadel | избор без цена в текста; сурови id-та |
| sq17-silencing-the-orchard | Silencing the Orchard | npc-sera-healer | 690 gold, 1200 xp | m30-starved-bastion | избор без цена в текста; сурови id-та |
| sq18-pitch-for-the-fire-ships | Pitch for the Fire-Ships | npc-kors-shipwright | 760 gold, 1350 xp | m34-clashing-banners | избор без цена в текста; сурови id-та |

## Край на акта

1. Запиши ниво, злато, екипировка, наемник, неизхарчени skill точки, завършени/незавършени куестове поименно.
2. Ръчен сейв `playtest-act3-end`. Continue след затваряне зарежда ли същия герой на същото място?
3. Честно: какво не е проверено (недостигнати куестове, градски търговци, бягане от силен враг и връщане, наемане).
