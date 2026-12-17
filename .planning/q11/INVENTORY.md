# Q11 — Инвентар на куестовете (срез 1, 2026-12-16)

Източници: `public/data/campaign.json`, `public/data/content/side-quests*.json`,
`public/data/content/quest-specs.json`, `src/sim/super-uniques.ts`, `src/sim/town.ts` (QuestType).
Броят е от данните на 2026-12-16, не от памет. Всеки ред с ID е checklist елемент на Q11.

## Обобщение

| Източник | Брой |
|---|---|
| Campaign мисии (kind=mission) | 46 |
| Campaign градове (kind=town) | 4 |
| Stepped side куестове (4 файла) | 103 |
| Quest specs (машинни цели/бонуси) | 99 |
| Super-unique босове (bounty пул) | ~42 (super-uniques.ts) |
| Генерирани tavern куестове (QuestType) | 13 типа (Slay..Guard) |

## Campaign мисии по актове

### Акт 1 (11)

- [ ] `m01-blood-at-the-ford` — Blood at the Ford
- [ ] `m02-whispers-in-the-fen` — Whispers in the Fen
- [ ] `m03-nightfall-at-ravenwatch` — Nightfall at Ravenwatch
- [ ] `m04-the-sunken-sanctum` — The Sunken Sanctum
- [ ] `m05-lantern-passage` — Lantern Passage
- [ ] `m06-greywood-supply` — Greywood Supply
- [ ] `m07-split-vanguard` — Split Vanguard
- [ ] `m08-alder-bridge` — Alder Bridge
- [ ] `m09-ironhide-hunt` — Ironhide Hunt
- [ ] `m10-undervault-links` — Undervault Links
- [ ] `m11-ashbrook-retreat` — Ashbrook Retreat

### Акт 2 (12)

- [ ] `m12-redmarsh-border` — Redmarsh Border
- [ ] `m13-twin-passes` — Twin Passes
- [ ] `m14-scattered-scouts` — Scattered Scouts
- [ ] `m15-outpost-palisade` — Outpost Palisade
- [ ] `m16-wardstone-rupture` — Wardstone Rupture
- [ ] `m17-mire-convoy` — Mire Convoy
- [ ] `m18-granary-raid` — Granary Raid
- [ ] `m19-hexer-capture` — Hexer's Hollow
- [ ] `m20-deep-quarry` — Deep Quarry
- [ ] `m21-lean-garrison` — Lean Garrison
- [ ] `m22-fleeing-column` — Fleeing Column
- [ ] `m23-fork-of-spears` — Fork of Spears

### Акт 3 (12)

- [ ] `m24-pledge-at-oakhaven` — Pledge at Oakhaven
- [ ] `m25-cinder-wards` — Cinder Wards
- [ ] `m26-sundered-ranks` — Sundered Ranks
- [ ] `m27-field-infirmary` — Field Infirmary
- [ ] `m28-sunken-citadel` — Sunken Citadel
- [ ] `m29-hourglass-rescue` — Hourglass Rescue
- [ ] `m30-starved-bastion` — Starved Bastion
- [ ] `m31-riverlock-crossing` — Riverlock Crossing
- [ ] `m32-elder-juggernaut` — Elder Juggernaut
- [ ] `m33-high-stakes-gambit` — High-Stakes Gambit
- [ ] `m34-clashing-banners` — Clashing Banners
- [ ] `m35-burning-harbor` — Burning Harbor

### Акт 4 (11)

- [ ] `m36-heartland-march` — Heartland March
- [ ] `m37-shattered-beacons` — Shattered Beacons
- [ ] `m38-besieged-wall` — Besieged Wall
- [ ] `m39-flight-of-malrik` — Flight of Malrik
- [ ] `m40-twofold-assault` — Twofold Assault
- [ ] `m41-gauntlet-of-iron` — Gauntlet of Iron
- [ ] `m42-outer-rampart` — Outer Rampart
- [ ] `m43-three-roads-siege` — Three-Roads Siege
- [ ] `m44-threshold-choice` — Threshold Choice
- [ ] `m45-crown-of-order` — Crown of Order
- [ ] `m46-ember-reckoning` — Ember Reckoning

### Градове (town възли)

- [ ] `town-thornwick` (town, act 1)
- [ ] `town-redmarsh` (town, act 2)
- [ ] `town-oakhaven` (town, act 3)
- [ ] `town-ironcamp` (town, act 4)

## Stepped side куестове

### side-quests.json (18)

- [ ] `sq07-the-canyon-audit` — The Canyon Audit (act 2)
- [ ] `sq08-rubbings-in-blood` — Rubbings in Blood (act 2)
- [ ] `sq09-the-bitter-well` — The Bitter Well (act 2)
- [ ] `sq10-granary-smokers` — Granary Smokers (act 2)
- [ ] `sq11-canopic-tar` — Canopic Tar (act 2)
- [ ] `sq12-empty-waterskins` — Empty Waterskins (act 2)
- [ ] `sq13-the-triage-wagon` — The Triage Wagon (act 3)
- [ ] `sq14-the-mountain-convoy` — The Mountain Convoy (act 3)
- [ ] `sq15-the-bell-tower-picket` — The Bell-Tower Picket (act 3)
- [ ] `sq16-low-tide-salvage` — Low-Tide Salvage (act 3)
- [ ] `sq17-silencing-the-orchard` — Silencing the Orchard (act 3)
- [ ] `sq18-pitch-for-the-fire-ships` — Pitch for the Fire-Ships (act 3)
- [ ] `sq19-iron-on-the-wall` — Iron on the Wall (act 4)
- [ ] `sq20-the-unquenched-jaw` — The Unquenched Jaw (act 4)
- [ ] `sq21-the-burnt-syllabus` — The Burnt Syllabus (act 4)
- [ ] `sq22-thunder-on-the-glacis` — Thunder on the Glacis (act 4)
- [ ] `sq23-slag-trench-convoy` — Slag-Trench Convoy (act 4)
- [ ] `sq24-the-choir-in-the-nave` — The Choir in the Nave (act 4)
### side-quests-2.json (20)

- [ ] `sq29-salt-crust-beacons` — Salt-Crust Beacons (act 2)
- [ ] `sq30-jawbone-wind-chimes` — Jawbone Wind-Chimes (act 2)
- [ ] `sq31-brine-barrel-reckoning` — Brine-Barrel Reckoning (act 2)
- [ ] `sq32-vinegar-for-highgate` — Vinegar for Highgate (act 2)
- [ ] `sq33-quartz-splinter-harvest` — Quartz-Splinter Harvest (act 2)
- [ ] `sq34-pit-prop-timbers` — Pit-Prop Timbers (act 2)
- [ ] `sq35-milestone-dispatch` — The Four-Faced Milestone (act 2)
- [ ] `sq36-caulking-oakum` — Caulking Oakum (act 3)
- [ ] `sq37-fumarole-glass` — Fumarole Glass (act 3)
- [ ] `sq38-semaphore-codebooks` — Semaphore Codebooks (act 3)
- [ ] `sq39-undertow-chains` — Undertow Chains (act 3)
- [ ] `sq40-mill-wheel-grease` — Tallow for the Mill-Wheel (act 3)
- [ ] `sq41-lodestone-compasses` — Lodestone Compasses (act 3)
- [ ] `sq42-barons-cellar-keys` — The Baron's Cellar Keys (act 3)
- [ ] `sq43-sulfur-crust-markers` — Yellow Crust Markers (act 4)
- [ ] `sq44-prism-dust-for-the-anvil` — Prism Dust for the Anvil (act 4)
- [ ] `sq45-pumice-mortar-breach` — Pumice Mortar (act 4)
- [ ] `sq46-ashveil-cleft-wardens` — Ashveil Cleft-Wardens (act 4)
- [ ] `sq47-magnetic-vein-spikes` — Magnetic Vein Spikes (act 4)
- [ ] `sq48-ashes-of-the-first-watch` — Ashes of the First Watch (act 4)
### side-quests-3.json (43)

- [ ] `sq50-peat-spade-salvage` — Silt and Sorrow (act 1)
- [ ] `sq51-cellar-tally-books` — The Cellar Tally Books (act 1)
- [ ] `sq53-crosscut-blades` — The Greywood Mill Ledger (act 1)
- [ ] `sq54-sleet-cairn-oil` — The Sleet Cairn Theodolite (act 1)
- [ ] `sq56-green-slag-cullets` — The Kiln Ember (act 1)
- [ ] `sq57-turnip-ditch-relics` — Turnip-Ditch Pay-Disks (act 1)
- [ ] `sq59-whale-rib-rawhide` — Rawhide for the Jawbone Gate (act 2)
- [ ] `sq60-sniper-blind-tallies` — Ash from the East Blind (act 2)
- [ ] `sq61-hoodoo-signal-mirrors` — Shattered Heliographs (act 2)
- [ ] `sq62-arroyo-firepot-oil` — Unbroken Naphtha Jars (act 2)
- [ ] `sq63-copper-horn-capacitors` — Leyden Horns of the Monolith (act 2)
- [ ] `sq64-bitter-well-skimming` — Skimming the Milestone Well (act 2)
- [ ] `sq65-redrock-silver-scales` — The Assay-Vault Balances (act 2)
- [ ] `sq66-megalith-cauldron-soot` — Bitumen from the Twelve Stones (act 2)
- [ ] `sq67-quarry-chain-keys` — Iron Keys of the Third Terrace (act 2)
- [ ] `sq68-milestone-glyph-chisels` — Re-Carving the Crossroads (act 2)
- [ ] `sq69-salt-crab-carapaces` — Brine-Shield Pavises (act 3)
- [ ] `sq70-fumarole-sulfur-cakes` — Yellow Cakes from the Vents (act 3)
- [ ] `sq71-split-tooth-cages` — Chains of the Split Tooth (act 3)
- [ ] `sq72-chapel-linen-bales` — Boiled Linen for the Nave (act 3)
- [ ] `sq73-lighthouse-fresnel-lens` — The Drowned Prism (act 3)
- [ ] `sq74-shingle-spit-beacons` — Tide-Stakes on the Spit (act 3)
- [ ] `sq75-orchard-gallows-axes` — Felling the Night Orchard (act 3)
- [ ] `sq76-capstan-grease-drums` — Bronze Gears of Twin-Lock (act 3)
- [ ] `sq77-vane-ledger-strongbox` — The Baron's Smuggler Ledgers (act 3)
- [ ] `sq78-culverin-sponge-rods` — Ramrods for the Culverin Wall (act 3)
- [ ] `sq79-obsidian-glass-blades` — Razor-Glass of the Coves (act 4)
- [ ] `sq80-highcrest-trench-stakes` — Iron Chevaux-de-Frise (act 4)
- [ ] `sq81-capacitor-ground-wires` — Grounding the West Spire (act 4)
- [ ] `sq82-sallyport-slag-craters` — Filling the Glacis Craters (act 4)
- [ ] `sq83-ashveil-charred-grimoires` — Grimoires of the Summit Stair (act 4)
- [ ] `sq84-unquenched-slag-billets` — Billets from the Unquenched Jaw (act 4)
- [ ] `sq85-portcullis-counterweights` — Jamming the Magnetic Narrows (act 4)
- [ ] `sq86-drawbridge-chain-oil` — Chains Over the Magma Moat (act 4)
- [ ] `sq87-three-roads-signal-horns` — Horns of Three-Roads Watch (act 4)
- [ ] `sq88-anchor-seal-censers` — Ash for the Anchor Seals (act 4)
- [ ] `sq59-two-pence-short` — Two Pence Short (act 1)
- [ ] `sq60-iron-for-the-muster` — Iron for the Muster (act 1)
- [ ] `sq61-see-them-past-the-stakes` — See Them Past the Stakes (act 1)
- [ ] `sq62-kiln-row-reliquary` — The Kiln-Row Reliquary (act 1)
- [ ] `sq63-peat-cut-hounds` — Hounds in the Peat-Cuts (act 1)
- [ ] `sq64-pilgrim-past-the-ford` — Past the Ford Stakes (act 1)
- [ ] `sq65-tithe-vault-seals` — The Tithe-Vault Seals (act 1)
### side-quests-4.json (22)

- [ ] `sq-m25-aquifer-valves` — Relief Valves on the Cliff (act 3)
- [ ] `sq-m26-spotter-mirrors` — Break the Signal Mirrors (act 3)
- [ ] `sq-m27-laudanum-crates` — Salvage the Apothecary Cart (act 3)
- [ ] `sq-m28-harbor-charts` — Drowned Chart-Room (act 3)
- [ ] `sq-m29-dropped-quivers` — Quivers on the Canyon Trail (act 3)
- [ ] `sq-m30-orchard-well` — Cap the Hidden Spring (act 3)
- [ ] `sq-m31-toll-strongbox` — The Bridge-Warden's Ledger (act 3)
- [ ] `sq-m32-binding-anchors` — Shatter the Anchor Pylons (act 3)
- [ ] `sq-m33-blackmail-writs` — Burn Vane's Debt Writs (act 3)
- [ ] `sq-m34-salvage-manifest` — Reclaim the Stolen Cannon-Parts (act 3)
- [ ] `sq-m35-drydock-winches` — Save the Unfinished Brig (act 3)
- [ ] `sq-m36-beacon-cairns` — Mark Safe Paths in the Ash (act 4)
- [ ] `sq-m37-grounded-rods` — Salvage the Copper Conductors (act 4)
- [ ] `sq-m38-mortar-barrels` — Haul Quicklime to the Breach (act 4)
- [ ] `sq-m39-dropped-codices` — Malrik's Scattered Folios (act 4)
- [ ] `sq-m40-leysalt-stores` — Flood the Ley-Salt Magazines (act 4)
- [ ] `sq-m41-golem-cores` — Extract the Lodestone Cores (act 4)
- [ ] `sq-m42-slag-sluices` — Choke the Magma Feeders (act 4)
- [ ] `sq-m43-signal-towers` — Cut the Relief Signal Flags (act 4)
- [ ] `sq-m44-warden-tablets` — Read the Threshold Steles (act 4)
- [ ] `sq-m45-fractured-resonators` — Steady the Marble Resonators (act 4)
- [ ] `sq-m46-quench-braziers` — Smother the Oath-Braziers (act 4)

## Quest specs (99) — машинни цели

- `any`: sq07-the-canyon-audit, sq08-rubbings-in-blood, sq09-the-bitter-well, sq10-granary-smokers, sq11-canopic-tar, sq12-empty-waterskins, sq13-the-triage-wagon, sq14-the-mountain-convoy, sq15-the-bell-tower-picket, sq16-low-tide-salvage, sq17-silencing-the-orchard, sq18-pitch-for-the-fire-ships, sq19-iron-on-the-wall, sq20-the-unquenched-jaw, sq21-the-burnt-syllabus, sq22-thunder-on-the-glacis, sq23-slag-trench-convoy, sq24-the-choir-in-the-nave, sq29-salt-crust-beacons, sq30-jawbone-wind-chimes, sq31-brine-barrel-reckoning, sq32-vinegar-for-highgate, sq33-quartz-splinter-harvest, sq34-pit-prop-timbers, sq35-milestone-dispatch, sq36-caulking-oakum, sq37-fumarole-glass, sq38-semaphore-codebooks, sq39-undertow-chains, sq40-mill-wheel-grease, sq41-lodestone-compasses, sq42-barons-cellar-keys, sq43-sulfur-crust-markers, sq44-prism-dust-for-the-anvil, sq45-pumice-mortar-breach, sq46-ashveil-cleft-wardens, sq47-magnetic-vein-spikes, sq48-ashes-of-the-first-watch
- `m01`: sq50-peat-spade-salvage, sq59-two-pence-short, sq60-iron-for-the-muster, sq61-see-them-past-the-stakes
- `m03`: sq51-cellar-tally-books
- `m04`: sq56-green-slag-cullets
- `m06`: sq53-crosscut-blades
- `m07`: sq54-sleet-cairn-oil
- `m09`: sq57-turnip-ditch-relics
- `m12`: sq59-whale-rib-rawhide
- `m13`: sq60-sniper-blind-tallies
- `m14`: sq61-hoodoo-signal-mirrors
- `m15`: sq62-arroyo-firepot-oil
- `m16`: sq63-copper-horn-capacitors
- `m17`: sq64-bitter-well-skimming
- `m18`: sq65-redrock-silver-scales
- `m19`: sq66-megalith-cauldron-soot
- `m20`: sq67-quarry-chain-keys
- `m21`: sq68-milestone-glyph-chisels
- `m24`: sq69-salt-crab-carapaces
- `m25`: sq70-fumarole-sulfur-cakes, sq-m25-aquifer-valves
- `m26`: sq71-split-tooth-cages, sq-m26-spotter-mirrors
- `m27`: sq72-chapel-linen-bales, sq-m27-laudanum-crates
- `m28`: sq73-lighthouse-fresnel-lens, sq-m28-harbor-charts
- `m29`: sq74-shingle-spit-beacons, sq-m29-dropped-quivers
- `m30`: sq75-orchard-gallows-axes, sq-m30-orchard-well
- `m31`: sq76-capstan-grease-drums, sq-m31-toll-strongbox
- `m32`: sq-m32-binding-anchors
- `m33`: sq77-vane-ledger-strongbox, sq-m33-blackmail-writs
- `m34`: sq-m34-salvage-manifest
- `m35`: sq78-culverin-sponge-rods, sq-m35-drydock-winches
- `m36`: sq79-obsidian-glass-blades, sq80-highcrest-trench-stakes, sq-m36-beacon-cairns
- `m37`: sq81-capacitor-ground-wires, sq-m37-grounded-rods
- `m38`: sq82-sallyport-slag-craters, sq-m38-mortar-barrels
- `m39`: sq83-ashveil-charred-grimoires, sq-m39-dropped-codices
- `m40`: sq84-unquenched-slag-billets, sq-m40-leysalt-stores
- `m41`: sq85-portcullis-counterweights, sq-m41-golem-cores
- `m42`: sq86-drawbridge-chain-oil, sq-m42-slag-sluices
- `m43`: sq87-three-roads-signal-horns, sq-m43-signal-towers
- `m44`: sq88-anchor-seal-censers, sq-m44-warden-tablets
- `m45`: sq-m45-fractured-resonators
- `m46`: sq-m46-quench-braziers

## Автоматично покритие (съществуващи тестове)

Файлове в `tests/`, които вече минават куестове автоматично (проверени с vitest в Q11 срез 1):

- `act1-book-givers.test.ts`
- `act1-choice-effects.test.ts`
- `act1-dialogues.test.ts`
- `act1-economy.test.ts`
- `act1-epilogue.test.ts`
- `act1-maps-reachable.test.ts`
- `act1-node-exits.test.ts`
- `act1-progress.test.ts`
- `act1-quest-offers.test.ts`
- `act1-quests-integration.test.ts`
- `act1-quests.test.ts`
- `act1-single-map.test.ts`
- `act1-wiki.test.ts`
- `act1-world-exits.test.ts`
- `act1-world.test.ts`
- `act1-xp.test.ts`
- `act1-zone-clear.test.ts`
- `act2-boss-names.test.ts`
- `act2-boss-units.test.ts`
- `act2-bosses.test.ts`
- `act2-cutscenes.test.ts`
- `act2-large-maps.test.ts`
- `act2-quest-offers.test.ts`
- `act2-quests-gloves.test.ts`
- `act2-quests-ledger.test.ts`
- `act2-quests.test.ts`
- `act2-real-choices.test.ts`
- `act2-signet-redmarsh.test.ts`
- `act2-super-uniques.test.ts`
- `act2-unlock.test.ts`
- `act2-zone-clear.test.ts`
- `act3-arrival-manifest.test.ts`
- `act3-cutscenes.test.ts`
- `act3-large-maps.test.ts`
- `act3-ledger.test.ts`
- `act3-quests-ledger.test.ts`
- `act3-real-choices.test.ts`
- `act3-story-beats.test.ts`
- `act3-vane-boss.test.ts`
- `act3-vesperion-boss.test.ts`
- `act4-cutscenes.test.ts`
- `act4-ending-recap.test.ts`
- `act4-large-maps.test.ts`
- `act4-ledger.test.ts`
- `act4-real-choices.test.ts`
- `act4-side-quests.test.ts`
- `campaign-act1.test.ts`
- `campaign-act2.test.ts`
- `campaign-act3.test.ts`
- `campaign-act4.test.ts`
- `city-quest-barks.test.ts`
- `quest-chains.test.ts`
- `quest-content-gate.test.ts`
- `quest-item-reward.test.ts`
- `quest-progress-baseline.test.ts`
- `quest-talk.test.ts`
- `quest-validate.test.ts`
- `questlog.test.ts`
- `sidequests-adapter.test.ts`
- `sidequests-runtime.test.ts`
- `thornwick-content.test.ts`
- `thornwick-exit-gate.test.ts`
- `thornwick-quests.test.ts`
- `thornwick-town.test.ts`

## Бележки за плейтеста

- Town-генерираните куестове (13 типа) се покриват от `tests/town.test.ts` ("every quest type is paid") и Q4 икономическите guard-ове.
- Bounty договорите (super-uniques) се покриват от `tests/veterancy-bounties-runewords.test.ts`.
- Ръчният проход на всеки куест (приемане→цели→награда→save/load) остава за следващите Q11 срезове; този файл е checklist-ът.

## Резултат от автоматизирания проход (срезове 1–6, 2026-12-17)

Проходът е изпълнен на runtime ниво през истинските in-game пътища (не през памет):

- **47 stepped куеста** (`tests/q11-adapter-pass.test.ts`, срез 6): приемане с разговор при giver-а точно както в `main.ts` (`SteppedQuestAdapter.talk`), всяка цел по ред през собствения ѝ тригер чрез adapter API (`onFoeKilled`/`resolvePendingCollects`/`onCollectItem`/`onEscortSafe`/`choose`), насоки на всяка стъпка (`takenQuests.task` + журнал), награди събрани през `onAdvance` и сверени с `state.totalGold`, пост-състояние (completed, giver без маркер, повторен разговор не предлага отново). Choice-куестовете са минати по двата клона. Отказ: няма decline/abandon API в runtime-а (talk = приемане); walk-away е проверен — разговор с непознат NPC не приема нищо и `!` маркерът остава. Провал: само escort-куестовете имат провал (fall-behind) — 4-те са минати през reset → re-arm при giver → завършване. Save/load по средата: `save()` → нов adapter със запазеното → довършване; златото и completedStepIds съвпадат с непрекъснатия run за всеки от 47-те.
- **56 декларативни + всички 99 spec-а** (`tests/q11-spec-pass.test.ts`, срез 6b): през mission-keyed системата `startSideQuests`/`sqTrack`/`sqFinish` — всеки spec е достижим през собствения си mission ключ или generic pick; целите (kill_family/kill_any/hold_gold/win_mission) са подадени и spec-ът завършва само при победа, никога при загуба; бонусът е в Q4 тавана 250.
- **46 campaign мисии**: smoke проход на всички 90 карти (срез 3) + campaign-act1..4 тестове (180 теста в батча със smoke/gate/adapter/runtime) — зареждане, chain-гейтове, act transitions, zone→node резолюция.
- **Gap (a) затворен** (`734d3273`): 8-те sq-m* giver-а вече са записи в `npcs.json`.

**Честно непроверено (НЕ е минато):** визуалният in-game проход през браузър — пикселите на маркерите (`!`/`?` са проверени като логика в adapter-а, не като рендер), journal панелът на екран и усещането от играта. В тази среда няма интерактивна браузър сесия за ръчен клик-проход; посоченото по-горе е покрито на кодово ниво през същите функции, които UI извиква. Куест не е отбелязан за визуално минат без доказателство.
