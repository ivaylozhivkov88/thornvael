# Thornvael — пакет КОРЕКЦИИ, задача 8: Наградата в куест текстовете Act 2–4

- Дата: 2026-12-22 · HEAD: 9d1896a
- **Направено:** за всеки от 125-те куеста Act 2–4 (35 + 46 + 44) е даден ред за награда, съвместим с данните: 90 странични с gold/XP/предмет от `reward` полето, 35 главни без reward поле в данните — при тях редът честно казва, че сума не е записана и не се обещава, вместо да измисля число. Таблица куест → стара реплика → нова реплика по-долу.
- **Липсва:** вкарване в данните/играта — числата и редовете са предложение за екипа; главните мисии искат reward поле от екипа, преди редът да има сума.
- **Чака решение:** суми за главните мисии Act 2–4; дублираната предметна награда; обещаните предмети без запис в данните (§2).
- **Източник:** paket10 блок B задачи 17–19 (награда без сума 35/35, 46/46 и Act 4 еквивалентът; общо 249 текстови дефекта, 27 блокиращи); одитите ivan-quest-texts-act2/3/4.md, откъдето са взети reward числата поименно.
- **Метод и извадка:** 125/125 куеста; числата са от заглавията на одитите, които цитират `reward` полето на същия куест — не са нови числа. Старата реплика е една и съща находка навсякъде („наградата не е в текста“), затова е записана с локацията на куеста в одита вместо с измислен цитат.

## 1. Правилото за реда

Редът се показва преди приемане (briefing/accept) и се повтаря при завършване, със същите числа. Предметната награда се назовава преди изпълнението, не като изненада в complete_line. Където избор променя наградата (twist клонове), двата клона се показват с числата си преди избора — това е отделна корекция от същите одити и не е разписана куест по куест тук, за да не се измислят клонови числа, които данните нямат структурирани.

## 2. Обещани предмети без запис в данните — за вкарване или пренаписване

- **Дублирана награда:** `uniq-sera-bone-saw` е награда в два куеста (sq13 и sq72, Act 3) — отбелязано в таблицата; екипът да даде втори предмет на единия или да го остави поименно като нарочно.
- **Fetch екипировка без награда (Act 2, 19/23):** стъпката иска да донесеш предмет с име на екипировка, а `reward.item` е null. Редът за награда не го оправя; репликата трябва да каже защо предметът не се задържа, или предметът да влезе в данните като награда. Поименно в ivan-quest-texts-act2.md, общ проблем 8.
- **Главни мисии с обещание без поле:** m33 (огромно злато и regalia), m34 (gear и клетва на наемници), m36 (превъоръжаване при Elda), m39 (ключове и тефтер), m45 (Sigil of Order без източник), m46 (Crown of Thorns and Cinder не е в награда) — или обещанието влиза в данните, или репликата се пренаписва без него. Локации: ivan-quest-texts-act3.md (m33, m34), ivan-quest-texts-act4.md:56-109 (m36, m39, m45, m46).
- **sq24 (Act 4):** наградата `uniq-vesperion-organ-pipe` е в данните и редът я назовава; куестът слага Vesperion в Act 4 контекст — по канона (задача 1) Vesperion е Act 3, затова текстът на sq24 иска отделна сверка от екипа (ехо/втора среща или преместване), не е решено тук.

## 3. Таблица куест → стара реплика → нова реплика (125)

| Акт | Куест | Стара реплика | Нова реплика (ред за награда) | Бележка |
|---|---|---|---|---|
| Act 2 | `m12-redmarsh-border` Redmarsh Border | наградата не е в текста (`ivan-quest-texts-act2.md:74`) | Reward: not recorded in the data — no sum is promised here. [за вкарване в данните от екипа, после редът се попълва] | главна мисия без reward поле в данните |
| Act 2 | `m13-twin-passes` Twin Passes | наградата не е в текста (`ivan-quest-texts-act2.md:82`) | Reward: not recorded in the data — no sum is promised here. [за вкарване в данните от екипа, после редът се попълва] | главна мисия без reward поле в данните |
| Act 2 | `m14-scattered-scouts` Scattered Scouts | наградата не е в текста (`ivan-quest-texts-act2.md:90`) | Reward: not recorded in the data — no sum is promised here. [за вкарване в данните от екипа, после редът се попълва] | главна мисия без reward поле в данните |
| Act 2 | `m15-outpost-palisade` Outpost Palisade | наградата не е в текста (`ivan-quest-texts-act2.md:98`) | Reward: not recorded in the data — no sum is promised here. [за вкарване в данните от екипа, после редът се попълва] | главна мисия без reward поле в данните |
| Act 2 | `m16-wardstone-rupture` Wardstone Rupture | наградата не е в текста (`ivan-quest-texts-act2.md:106`) | Reward: not recorded in the data — no sum is promised here. [за вкарване в данните от екипа, после редът се попълва] | главна мисия без reward поле в данните |
| Act 2 | `m17-mire-convoy` Mire Convoy | наградата не е в текста (`ivan-quest-texts-act2.md:114`) | Reward: not recorded in the data — no sum is promised here. [за вкарване в данните от екипа, после редът се попълва] | главна мисия без reward поле в данните |
| Act 2 | `m18-granary-raid` Granary Raid | наградата не е в текста (`ivan-quest-texts-act2.md:122`) | Reward: not recorded in the data — no sum is promised here. [за вкарване в данните от екипа, после редът се попълва] | главна мисия без reward поле в данните |
| Act 2 | `m19-hexer-capture` Hexer's Hollow | наградата не е в текста (`ivan-quest-texts-act2.md:132`) | Reward: not recorded in the data — no sum is promised here. [за вкарване в данните от екипа, после редът се попълва] | главна мисия без reward поле в данните |
| Act 2 | `m20-deep-quarry` Deep Quarry | наградата не е в текста (`ivan-quest-texts-act2.md:140`) | Reward: not recorded in the data — no sum is promised here. [за вкарване в данните от екипа, после редът се попълва] | главна мисия без reward поле в данните |
| Act 2 | `m21-lean-garrison` Lean Garrison | наградата не е в текста (`ivan-quest-texts-act2.md:148`) | Reward: not recorded in the data — no sum is promised here. [за вкарване в данните от екипа, после редът се попълва] | главна мисия без reward поле в данните |
| Act 2 | `m22-fleeing-column` Fleeing Column | наградата не е в текста (`ivan-quest-texts-act2.md:156`) | Reward: not recorded in the data — no sum is promised here. [за вкарване в данните от екипа, после редът се попълва] | главна мисия без reward поле в данните |
| Act 2 | `m23-fork-of-spears` Fork of Spears | наградата не е в текста (`ivan-quest-texts-act2.md:164`) | Reward: not recorded in the data — no sum is promised here. [за вкарване в данните от екипа, после редът се попълва] | главна мисия без reward поле в данните |
| Act 2 | `sq07-the-canyon-audit` The Canyon Audit | наградата не е в текста (`ivan-quest-texts-act2.md:179`) | Reward: 240 gold, 420 XP, and uniq-bram-axle-shield. |  |
| Act 2 | `sq08-rubbings-in-blood` Rubbings in Blood | наградата не е в текста (`ivan-quest-texts-act2.md:189`) | Reward: 280 gold, 490 XP, and uniq-wardstone-shard-focus. |  |
| Act 2 | `sq09-the-bitter-well` The Bitter Well | наградата не е в текста (`ivan-quest-texts-act2.md:199`) | Reward: 210 gold, 380 XP, and uniq-alkali-canteen-amulet. |  |
| Act 2 | `sq10-granary-smokers` Granary Smokers | наградата не е в текста (`ivan-quest-texts-act2.md:209`) | Reward: 310 gold, 540 XP. |  |
| Act 2 | `sq11-canopic-tar` Canopic Tar | наградата не е в текста (`ivan-quest-texts-act2.md:219`) | Reward: 360 gold, 630 XP, and uniq-embalmer-linen-robe. |  |
| Act 2 | `sq12-empty-waterskins` Empty Waterskins | наградата не е в текста (`ivan-quest-texts-act2.md:229`) | Reward: 390 gold, 680 XP. |  |
| Act 2 | `sq29-salt-crust-beacons` Salt-Crust Beacons | наградата не е в текста (`ivan-quest-texts-act2.md:239`) | Reward: 225 gold, 390 XP. |  |
| Act 2 | `sq30-jawbone-wind-chimes` Jawbone Wind-Chimes | наградата не е в текста (`ivan-quest-texts-act2.md:247`) | Reward: 255 gold, 440 XP. |  |
| Act 2 | `sq31-brine-barrel-reckoning` Brine-Barrel Reckoning | наградата не е в текста (`ivan-quest-texts-act2.md:255`) | Reward: 270 gold, 470 XP. |  |
| Act 2 | `sq32-vinegar-for-highgate` Vinegar for Highgate | наградата не е в текста (`ivan-quest-texts-act2.md:263`) | Reward: 295 gold, 510 XP. |  |
| Act 2 | `sq33-quartz-splinter-harvest` Quartz-Splinter Harvest | наградата не е в текста (`ivan-quest-texts-act2.md:271`) | Reward: 325 gold, 560 XP. |  |
| Act 2 | `sq34-pit-prop-timbers` Pit-Prop Timbers | наградата не е в текста (`ivan-quest-texts-act2.md:281`) | Reward: 350 gold, 610 XP. |  |
| Act 2 | `sq35-milestone-dispatch` The Four-Faced Milestone | наградата не е в текста (`ivan-quest-texts-act2.md:289`) | Reward: 380 gold, 660 XP. |  |
| Act 2 | `sq59-whale-rib-rawhide` Rawhide for the Jawbone Gate | наградата не е в текста (`ivan-quest-texts-act2.md:297`) | Reward: 240 gold, 410 XP. |  |
| Act 2 | `sq60-sniper-blind-tallies` Ash from the East Blind | наградата не е в текста (`ivan-quest-texts-act2.md:307`) | Reward: 255 gold, 435 XP. |  |
| Act 2 | `sq61-hoodoo-signal-mirrors` Shattered Heliographs | наградата не е в текста (`ivan-quest-texts-act2.md:317`) | Reward: 270 gold, 460 XP. |  |
| Act 2 | `sq62-arroyo-firepot-oil` Unbroken Naphtha Jars | наградата не е в текста (`ivan-quest-texts-act2.md:327`) | Reward: 285 gold, 490 XP. |  |
| Act 2 | `sq63-copper-horn-capacitors` Leyden Horns of the Monolith | наградата не е в текста (`ivan-quest-texts-act2.md:337`) | Reward: 305 gold, 520 XP. |  |
| Act 2 | `sq64-bitter-well-skimming` Skimming the Milestone Well | наградата не е в текста (`ivan-quest-texts-act2.md:347`) | Reward: 320 gold, 550 XP. |  |
| Act 2 | `sq65-redrock-silver-scales` The Assay-Vault Balances | наградата не е в текста (`ivan-quest-texts-act2.md:357`) | Reward: 340 gold, 580 XP. |  |
| Act 2 | `sq66-megalith-cauldron-soot` Bitumen from the Twelve Stones | наградата не е в текста (`ivan-quest-texts-act2.md:367`) | Reward: 365 gold, 620 XP. |  |
| Act 2 | `sq67-quarry-chain-keys` Iron Keys of the Third Terrace | наградата не е в текста (`ivan-quest-texts-act2.md:377`) | Reward: 385 gold, 650 XP. |  |
| Act 2 | `sq68-milestone-glyph-chisels` Re-Carving the Crossroads | наградата не е в текста (`ivan-quest-texts-act2.md:387`) | Reward: 405 gold, 680 XP. |  |
| Act 3 | `m24-pledge-at-oakhaven` Pledge at Oakhaven | наградата не е в текста (`ivan-quest-texts-act3.md:53`) | Reward: not recorded in the data — no sum is promised here. [за вкарване в данните от екипа, после редът се попълва] | главна мисия без reward поле в данните |
| Act 3 | `m25-cinder-wards` Cinder Wards | наградата не е в текста (`ivan-quest-texts-act3.md:59`) | Reward: not recorded in the data — no sum is promised here. [за вкарване в данните от екипа, после редът се попълва] | главна мисия без reward поле в данните |
| Act 3 | `m26-sundered-ranks` Sundered Ranks | наградата не е в текста (`ivan-quest-texts-act3.md:65`) | Reward: not recorded in the data — no sum is promised here. [за вкарване в данните от екипа, после редът се попълва] | главна мисия без reward поле в данните |
| Act 3 | `m27-field-infirmary` Field Infirmary | наградата не е в текста (`ivan-quest-texts-act3.md:71`) | Reward: not recorded in the data — no sum is promised here. [за вкарване в данните от екипа, после редът се попълва] | главна мисия без reward поле в данните |
| Act 3 | `m28-sunken-citadel` Sunken Citadel | наградата не е в текста (`ivan-quest-texts-act3.md:77`) | Reward: not recorded in the data — no sum is promised here. [за вкарване в данните от екипа, после редът се попълва] | главна мисия без reward поле в данните |
| Act 3 | `m29-hourglass-rescue` Hourglass Rescue | наградата не е в текста (`ivan-quest-texts-act3.md:83`) | Reward: not recorded in the data — no sum is promised here. [за вкарване в данните от екипа, после редът се попълва] | главна мисия без reward поле в данните |
| Act 3 | `m30-starved-bastion` Starved Bastion | наградата не е в текста (`ivan-quest-texts-act3.md:89`) | Reward: not recorded in the data — no sum is promised here. [за вкарване в данните от екипа, после редът се попълва] | главна мисия без reward поле в данните |
| Act 3 | `m31-riverlock-crossing` Riverlock Crossing | наградата не е в текста (`ivan-quest-texts-act3.md:95`) | Reward: not recorded in the data — no sum is promised here. [за вкарване в данните от екипа, после редът се попълва] | главна мисия без reward поле в данните |
| Act 3 | `m32-elder-juggernaut` Elder Juggernaut | наградата не е в текста (`ivan-quest-texts-act3.md:102`) | Reward: not recorded in the data — no sum is promised here. [за вкарване в данните от екипа, после редът се попълва] | главна мисия без reward поле в данните |
| Act 3 | `m33-high-stakes-gambit` High-Stakes Gambit | наградата не е в текста (`ivan-quest-texts-act3.md:108`) | Reward: not recorded in the data — no sum is promised here. [за вкарване в данните от екипа, после редът се попълва] | главна мисия без reward поле в данните |
| Act 3 | `m34-clashing-banners` Clashing Banners | наградата не е в текста (`ivan-quest-texts-act3.md:115`) | Reward: not recorded in the data — no sum is promised here. [за вкарване в данните от екипа, после редът се попълва] | главна мисия без reward поле в данните |
| Act 3 | `m35-burning-harbor` Burning Harbor | наградата не е в текста (`ivan-quest-texts-act3.md:121`) | Reward: not recorded in the data — no sum is promised here. [за вкарване в данните от екипа, после редът се попълва] | главна мисия без reward поле в данните |
| Act 3 | `sq13-the-triage-wagon` The Triage Wagon | наградата не е в текста (`ivan-quest-texts-act3.md:134`) | Reward: 480 gold, 840 XP, and uniq-sera-bone-saw. | ДУБЛИРАНА награда: същият предмет е награда и в другия куест (sq13/sq72) — екипът да даде втори предмет или да го остави поименно. |
| Act 3 | `sq14-the-mountain-convoy` The Mountain Convoy | наградата не е в текста (`ivan-quest-texts-act3.md:141`) | Reward: 550 gold, 960 XP, and uniq-riverlock-sluice-crank. |  |
| Act 3 | `sq15-the-bell-tower-picket` The Bell-Tower Picket | наградата не е в текста (`ivan-quest-texts-act3.md:147`) | Reward: 620 gold, 1080 XP, and uniq-drowned-choir-bell. |  |
| Act 3 | `sq16-low-tide-salvage` Low-Tide Salvage | наградата не е в текста (`ivan-quest-texts-act3.md:154`) | Reward: 420 gold, 750 XP, and uniq-baron-embezzled-signet. |  |
| Act 3 | `sq17-silencing-the-orchard` Silencing the Orchard | наградата не е в текста (`ivan-quest-texts-act3.md:161`) | Reward: 690 gold, 1200 XP. |  |
| Act 3 | `sq18-pitch-for-the-fire-ships` Pitch for the Fire-Ships | наградата не е в текста (`ivan-quest-texts-act3.md:168`) | Reward: 760 gold, 1350 XP. |  |
| Act 3 | `sq36-caulking-oakum` Caulking Oakum | наградата не е в текста (`ivan-quest-texts-act3.md:176`) | Reward: 440 gold, 780 XP. |  |
| Act 3 | `sq37-fumarole-glass` Fumarole Glass | наградата не е в текста (`ivan-quest-texts-act3.md:182`) | Reward: 490 gold, 860 XP. |  |
| Act 3 | `sq38-semaphore-codebooks` Semaphore Codebooks | наградата не е в текста (`ivan-quest-texts-act3.md:188`) | Reward: 540 gold, 940 XP. |  |
| Act 3 | `sq39-undertow-chains` Undertow Chains | наградата не е в текста (`ivan-quest-texts-act3.md:195`) | Reward: 590 gold, 1020 XP. |  |
| Act 3 | `sq40-mill-wheel-grease` Tallow for the Mill-Wheel | наградата не е в текста (`ivan-quest-texts-act3.md:201`) | Reward: 640 gold, 1120 XP. |  |
| Act 3 | `sq41-lodestone-compasses` Lodestone Compasses | наградата не е в текста (`ivan-quest-texts-act3.md:207`) | Reward: 710 gold, 1240 XP. |  |
| Act 3 | `sq42-barons-cellar-keys` The Baron's Cellar Keys | наградата не е в текста (`ivan-quest-texts-act3.md:213`) | Reward: 750 gold, 1320 XP. |  |
| Act 3 | `sq69-salt-crab-carapaces` Brine-Shield Pavises | наградата не е в текста (`ivan-quest-texts-act3.md:224`) | Reward: 420 gold, 740 XP. |  |
| Act 3 | `sq70-fumarole-sulfur-cakes` Yellow Cakes from the Vents | наградата не е в текста (`ivan-quest-texts-act3.md:230`) | Reward: 460 gold, 810 XP. |  |
| Act 3 | `sq71-split-tooth-cages` Chains of the Split Tooth | наградата не е в текста (`ivan-quest-texts-act3.md:236`) | Reward: 510 gold, 890 XP. |  |
| Act 3 | `sq72-chapel-linen-bales` Boiled Linen for the Nave | наградата не е в текста (`ivan-quest-texts-act3.md:242`) | Reward: 560 gold, 970 XP, and uniq-sera-bone-saw. | ДУБЛИРАНА награда: същият предмет е награда и в другия куест (sq13/sq72) — екипът да даде втори предмет или да го остави поименно. |
| Act 3 | `sq73-lighthouse-fresnel-lens` The Drowned Prism | наградата не е в текста (`ivan-quest-texts-act3.md:248`) | Reward: 610 gold, 1060 XP. |  |
| Act 3 | `sq74-shingle-spit-beacons` Tide-Stakes on the Spit | наградата не е в текста (`ivan-quest-texts-act3.md:254`) | Reward: 660 gold, 1150 XP. |  |
| Act 3 | `sq75-orchard-gallows-axes` Felling the Night Orchard | наградата не е в текста (`ivan-quest-texts-act3.md:260`) | Reward: 700 gold, 1220 XP. |  |
| Act 3 | `sq76-capstan-grease-drums` Bronze Gears of Twin-Lock | наградата не е в текста (`ivan-quest-texts-act3.md:266`) | Reward: 730 gold, 1280 XP. |  |
| Act 3 | `sq77-vane-ledger-strongbox` The Baron's Smuggler Ledgers | наградата не е в текста (`ivan-quest-texts-act3.md:272`) | Reward: 765 gold, 1340 XP, and uniq-granary-tithe-seal. |  |
| Act 3 | `sq78-culverin-sponge-rods` Ramrods for the Culverin Wall | наградата не е в текста (`ivan-quest-texts-act3.md:278`) | Reward: 800 gold, 1400 XP. |  |
| Act 3 | `sq-m25-aquifer-valves` Relief Valves on the Cliff | наградата не е в текста (`ivan-quest-texts-act3.md:288`) | Reward: 150 gold, 240 XP. |  |
| Act 3 | `sq-m26-spotter-mirrors` Break the Signal Mirrors | наградата не е в текста (`ivan-quest-texts-act3.md:294`) | Reward: 170 gold, 270 XP. |  |
| Act 3 | `sq-m27-laudanum-crates` Salvage the Apothecary Cart | наградата не е в текста (`ivan-quest-texts-act3.md:299`) | Reward: 190 gold, 300 XP. |  |
| Act 3 | `sq-m28-harbor-charts` Drowned Chart-Room | наградата не е в текста (`ivan-quest-texts-act3.md:305`) | Reward: 210 gold, 330 XP. |  |
| Act 3 | `sq-m29-dropped-quivers` Quivers on the Canyon Trail | наградата не е в текста (`ivan-quest-texts-act3.md:310`) | Reward: 230 gold, 360 XP. |  |
| Act 3 | `sq-m30-orchard-well` Cap the Hidden Spring | наградата не е в текста (`ivan-quest-texts-act3.md:316`) | Reward: 250 gold, 390 XP. |  |
| Act 3 | `sq-m31-toll-strongbox` The Bridge-Warden's Ledger | наградата не е в текста (`ivan-quest-texts-act3.md:321`) | Reward: 280 gold, 420 XP. |  |
| Act 3 | `sq-m32-binding-anchors` Shatter the Anchor Pylons | наградата не е в текста (`ivan-quest-texts-act3.md:328`) | Reward: 310 gold, 450 XP. |  |
| Act 3 | `sq-m33-blackmail-writs` Burn Vane's Debt Writs | наградата не е в текста (`ivan-quest-texts-act3.md:335`) | Reward: 340 gold, 480 XP. |  |
| Act 3 | `sq-m34-salvage-manifest` Reclaim the Stolen Cannon-Parts | наградата не е в текста (`ivan-quest-texts-act3.md:341`) | Reward: 370 gold, 510 XP. |  |
| Act 3 | `sq-m35-drydock-winches` Save the Unfinished Brig | наградата не е в текста (`ivan-quest-texts-act3.md:347`) | Reward: 400 gold, 540 XP. |  |
| Act 4 | `m36-heartland-march` Heartland March | наградата не е в текста (`ivan-quest-texts-act4.md:56`) | Reward: not recorded in the data — no sum is promised here. [за вкарване в данните от екипа, после редът се попълва] | главна мисия без reward поле в данните |
| Act 4 | `m37-shattered-beacons` Shattered Beacons | наградата не е в текста (`ivan-quest-texts-act4.md:61`) | Reward: not recorded in the data — no sum is promised here. [за вкарване в данните от екипа, после редът се попълва] | главна мисия без reward поле в данните |
| Act 4 | `m38-besieged-wall` Besieged Wall | наградата не е в текста (`ivan-quest-texts-act4.md:66`) | Reward: not recorded in the data — no sum is promised here. [за вкарване в данните от екипа, после редът се попълва] | главна мисия без reward поле в данните |
| Act 4 | `m39-flight-of-malrik` Flight of Malrik | наградата не е в текста (`ivan-quest-texts-act4.md:71`) | Reward: not recorded in the data — no sum is promised here. [за вкарване в данните от екипа, после редът се попълва] | главна мисия без reward поле в данните |
| Act 4 | `m40-twofold-assault` Twofold Assault | наградата не е в текста (`ivan-quest-texts-act4.md:76`) | Reward: not recorded in the data — no sum is promised here. [за вкарване в данните от екипа, после редът се попълва] | главна мисия без reward поле в данните |
| Act 4 | `m41-gauntlet-of-iron` Gauntlet of Iron | наградата не е в текста (`ivan-quest-texts-act4.md:81`) | Reward: not recorded in the data — no sum is promised here. [за вкарване в данните от екипа, после редът се попълва] | главна мисия без reward поле в данните |
| Act 4 | `m42-outer-rampart` Outer Rampart | наградата не е в текста (`ivan-quest-texts-act4.md:86`) | Reward: not recorded in the data — no sum is promised here. [за вкарване в данните от екипа, после редът се попълва] | главна мисия без reward поле в данните |
| Act 4 | `m43-three-roads-siege` Three-Roads Siege | наградата не е в текста (`ivan-quest-texts-act4.md:91`) | Reward: not recorded in the data — no sum is promised here. [за вкарване в данните от екипа, после редът се попълва] | главна мисия без reward поле в данните |
| Act 4 | `m44-threshold-choice` Threshold Choice | наградата не е в текста (`ivan-quest-texts-act4.md:96`) | Reward: not recorded in the data — no sum is promised here. [за вкарване в данните от екипа, после редът се попълва] | главна мисия без reward поле в данните |
| Act 4 | `m45-crown-of-order` Crown of Order | наградата не е в текста (`ivan-quest-texts-act4.md:101`) | Reward: not recorded in the data — no sum is promised here. [за вкарване в данните от екипа, после редът се попълва] | главна мисия без reward поле в данните |
| Act 4 | `m46-ember-reckoning` Ember Reckoning | наградата не е в текста (`ivan-quest-texts-act4.md:106`) | Reward: not recorded in the data — no sum is promised here. [за вкарване в данните от екипа, после редът се попълва] | главна мисия без reward поле в данните |
| Act 4 | `sq19-iron-on-the-wall` Iron on the Wall | наградата не е в текста (`ivan-quest-texts-act4.md:113`) | Reward: 850 gold, 1500 XP, and uniq-rowan-siege-helm. |  |
| Act 4 | `sq20-the-unquenched-jaw` The Unquenched Jaw | наградата не е в текста (`ivan-quest-texts-act4.md:118`) | Reward: 1050 gold, 1850 XP, and uniq-anvilmaw-slag-maul. |  |
| Act 4 | `sq21-the-burnt-syllabus` The Burnt Syllabus | наградата не е в текста (`ivan-quest-texts-act4.md:123`) | Reward: 920 gold, 1650 XP, and uniq-threshold-scales-ring. |  |
| Act 4 | `sq22-thunder-on-the-glacis` Thunder on the Glacis | наградата не е в текста (`ivan-quest-texts-act4.md:128`) | Reward: 1150 gold, 2000 XP. |  |
| Act 4 | `sq23-slag-trench-convoy` Slag-Trench Convoy | наградата не е в текста (`ivan-quest-texts-act4.md:133`) | Reward: 1280 gold, 2250 XP. |  |
| Act 4 | `sq24-the-choir-in-the-nave` The Choir in the Nave | наградата не е в текста (`ivan-quest-texts-act4.md:138`) | Reward: 1500 gold, 2800 XP, and uniq-vesperion-organ-pipe. |  |
| Act 4 | `sq43-sulfur-crust-markers` Yellow Crust Markers | наградата не е в текста (`ivan-quest-texts-act4.md:145`) | Reward: 820 gold, 1440 XP. |  |
| Act 4 | `sq44-prism-dust-for-the-anvil` Prism Dust for the Anvil | наградата не е в текста (`ivan-quest-texts-act4.md:150`) | Reward: 900 gold, 1580 XP. |  |
| Act 4 | `sq45-pumice-mortar-breach` Pumice Mortar | наградата не е в текста (`ivan-quest-texts-act4.md:155`) | Reward: 980 gold, 1720 XP. |  |
| Act 4 | `sq46-ashveil-cleft-wardens` Ashveil Cleft-Wardens | наградата не е в текста (`ivan-quest-texts-act4.md:160`) | Reward: 1080 gold, 1900 XP. |  |
| Act 4 | `sq47-magnetic-vein-spikes` Magnetic Vein Spikes | наградата не е в текста (`ivan-quest-texts-act4.md:165`) | Reward: 1220 gold, 2150 XP. |  |
| Act 4 | `sq48-ashes-of-the-first-watch` Ashes of the First Watch | наградата не е в текста (`ivan-quest-texts-act4.md:170`) | Reward: 1380 gold, 2450 XP. |  |
| Act 4 | `sq79-obsidian-glass-blades` Razor-Glass of the Coves | наградата не е в текста (`ivan-quest-texts-act4.md:179`) | Reward: 860 gold, 1500 XP. |  |
| Act 4 | `sq80-highcrest-trench-stakes` Iron Chevaux-de-Frise | наградата не е в текста (`ivan-quest-texts-act4.md:184`) | Reward: 920 gold, 1620 XP. |  |
| Act 4 | `sq81-capacitor-ground-wires` Grounding the West Spire | наградата не е в текста (`ivan-quest-texts-act4.md:189`) | Reward: 1000 gold, 1750 XP. |  |
| Act 4 | `sq82-sallyport-slag-craters` Filling the Glacis Craters | наградата не е в текста (`ivan-quest-texts-act4.md:194`) | Reward: 1070 gold, 1880 XP. |  |
| Act 4 | `sq83-ashveil-charred-grimoires` Grimoires of the Summit Stair | наградата не е в текста (`ivan-quest-texts-act4.md:199`) | Reward: 1150 gold, 2000 XP, and uniq-malrik-unforgiven-tome. |  |
| Act 4 | `sq84-unquenched-slag-billets` Billets from the Unquenched Jaw | наградата не е в текста (`ivan-quest-texts-act4.md:204`) | Reward: 1210 gold, 2120 XP. |  |
| Act 4 | `sq85-portcullis-counterweights` Jamming the Magnetic Narrows | наградата не е в текста (`ivan-quest-texts-act4.md:209`) | Reward: 1280 gold, 2240 XP. |  |
| Act 4 | `sq86-drawbridge-chain-oil` Chains Over the Magma Moat | наградата не е в текста (`ivan-quest-texts-act4.md:214`) | Reward: 1340 gold, 2360 XP. |  |
| Act 4 | `sq87-three-roads-signal-horns` Horns of Three-Roads Watch | наградата не е в текста (`ivan-quest-texts-act4.md:219`) | Reward: 1410 gold, 2480 XP. |  |
| Act 4 | `sq88-anchor-seal-censers` Ash for the Anchor Seals | наградата не е в текста (`ivan-quest-texts-act4.md:224`) | Reward: 1500 gold, 2600 XP, and uniq-first-watch-archon. |  |
| Act 4 | `sq-m36-beacon-cairns` Mark Safe Paths in the Ash | наградата не е в текста (`ivan-quest-texts-act4.md:233`) | Reward: 430 gold, 570 XP. |  |
| Act 4 | `sq-m37-grounded-rods` Salvage the Copper Conductors | наградата не е в текста (`ivan-quest-texts-act4.md:238`) | Reward: 460 gold, 600 XP. |  |
| Act 4 | `sq-m38-mortar-barrels` Haul Quicklime to the Breach | наградата не е в текста (`ivan-quest-texts-act4.md:243`) | Reward: 490 gold, 640 XP. |  |
| Act 4 | `sq-m39-dropped-codices` Malrik's Scattered Folios | наградата не е в текста (`ivan-quest-texts-act4.md:248`) | Reward: 520 gold, 680 XP. |  |
| Act 4 | `sq-m40-leysalt-stores` Flood the Ley-Salt Magazines | наградата не е в текста (`ivan-quest-texts-act4.md:253`) | Reward: 550 gold, 720 XP. |  |
| Act 4 | `sq-m41-golem-cores` Extract the Lodestone Cores | наградата не е в текста (`ivan-quest-texts-act4.md:258`) | Reward: 580 gold, 760 XP. |  |
| Act 4 | `sq-m42-slag-sluices` Choke the Magma Feeders | наградата не е в текста (`ivan-quest-texts-act4.md:263`) | Reward: 610 gold, 800 XP. |  |
| Act 4 | `sq-m43-signal-towers` Cut the Relief Signal Flags | наградата не е в текста (`ivan-quest-texts-act4.md:268`) | Reward: 640 gold, 840 XP. |  |
| Act 4 | `sq-m44-warden-tablets` Read the Threshold Steles | наградата не е в текста (`ivan-quest-texts-act4.md:273`) | Reward: 660 gold, 860 XP. |  |
| Act 4 | `sq-m45-fractured-resonators` Steady the Marble Resonators | наградата не е в текста (`ivan-quest-texts-act4.md:278`) | Reward: 680 gold, 880 XP. |  |
| Act 4 | `sq-m46-quench-braziers` Smother the Oath-Braziers | наградата не е в текста (`ivan-quest-texts-act4.md:283`) | Reward: 700 gold, 900 XP. |  |

## 4. Честни липси

- Числата са от одитите на HEAD 9d1896a, които цитират данните; самите JSON файлове не са четени директно в тази задача.
- Главните мисии нямат reward поле — редът при тях е честен празен ред за попълване от екипа, не измислена сума. Това е съзнателно: корекция без посочен дефект/число от данните не се прави.
- Клоновите награди при избор (twist) не са разписани, защото данните нямат структурирани клонове (paket10 блок B) — първо структура, после редове.
- Всички редове са ЧЕРНОВА ЗА ОДОБРЕНИЕ. Нищо не е публикувано и нищо не е вкарано в играта. Act 1 = 11 главни + 13 странични куеста.
