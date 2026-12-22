# Thornvael — пренаписани куест текстове, Act 2 (пакет 6, задача 71)

**Дата:** 2026-12-22
**HEAD:** 9d1896a
**Статус:** чернови на английски за одобрение. Нищо не е публикувано и нищо не е вкарано в играта; числата и текстовете се въвеждат от екипа само след одобрение.

**ВАЖНО — два файла с едно име:** този файл е **новият пакет 6 файл с пренаписани текстове** (`thornvael-paket6/ivan-quest-texts-act2.md`). Той е различен от **пакет 4 одита** със същото име (`your_files/ivan-quest-texts-act2.md`, 2026-12-21), който не е презаписван и не е променян за тази задача.

**Какво е направено:** пренаписани са всички **35 куеста на Act 2 — 12 главни (m12–m23) + 23 странични** (sq07–sq12, sq29–sq35, sq59–sq68), бройката е проверена самостоятелно в данните на HEAD 9d1896a (`public/data/campaign.json`, `side-quests.json`, `side-quests-2.json`, `side-quests-3.json`; `side-quests-4.json` няма act 2) и съвпада с пакет 4 одита. За всеки куест: ясна цел с бройка в самия текст, числа от данните, награда с числа в текста, и при избор — двата клона с цената/последицата на всеки от `twist` данните. Предметна награда се обещава само където `reward.item` не е null (4/23 странични; четирите предмета съществуват в `uniques.json` и са назовани с имената си оттам). Тонът е dark-fantasy, текстовете са по-кратки от оригиналите, NPC-тата имат различни гласове, ledger метафората е пестелива.

**Какво липсва / чака решение (честно, още тук):**
- **12/12 главни мисии нямат поле `reward` в данните** — за тях е записано „no reward in data — needs decision“ и не е измислена сума. Ако наградата живее другаде (UI, друга таблица), числата трябва да се дадат и да влязат в текста.
- **Изборът в m18 (coin срещу grain) и пътят в m23 (west marsh срещу east guns) нямат числа в данните** — клоновете са назовани, цената не е измислена.
- **8/23 странични имат избор само в `twist`, без клонове в `steps`/`reward`** — текстовете по-долу назовават избора и цената му, но данните още не го изпълняват; при няколко клона Б не е ясно дали базовата награда пак се плаща (отбелязано поименно накрая).
- Няколко fetch предмета не вършат работата от заглавието (sq59, sq60, sq62, sq63, sq65, sq66, sq68 и др.) — текстовете не твърдят, че несъществуваща стъпка е свършена; решението е дизайнерско и е изброено накрая.

**Как да се чете:** при главните — `Briefing / Win / Lose / Reward`. При страничните — `Briefing / Accept / Choice` (само където има избор) `/ Complete` (при избор: отделни реплики за клон А и Б) `/ Reward`. Редът `Reward:` е текст за журнал/UI панел с точните числа от данните; gold-ът и предметът се обещават и в репликата на NPC-то преди изпълнението, XP-то стои само в `Reward:` реда, защото NPC не говори в XP.

---

# Main quests (12)

## m12-redmarsh-border — Redmarsh Border

**Briefing:** "Raiders cut the supply road at the border causeway and hold the outposts beyond it. Take the causeway, clear the outposts, hold the far bank. No bridgehead, no Redmarsh campaign."
**Win:** "The causeway is ours and the far bank holds. The Twin Passes are next."
**Lose:** "Bogged down in the salt mire under the causeway. The road stays cut."
**Reward:** no reward in data — needs decision.

## m13-twin-passes — Twin Passes

**Briefing:** "Two passes through the escarpment, both barricaded, archers in stone blinds above each. Kill the lookouts first or bleed on the climb. Open both passes — the scouts beyond them are already cut off."
**Win:** "Both passes stand open. Our sentinels hold the crest; the scouts in Bracken Basin are still waiting."
**Lose:** "Pinned against the cliff under plunging arrows. The passes stay shut."
**Reward:** no reward in data — needs decision.

## m14-scattered-scouts — Scattered Scouts

**Briefing:** "Three scout squads are ringed in Bracken Basin, arrows running out. Reach all three before they fall, then break the warband around them. What they saw out there is worth more than the ground."
**Win:** "The surviving scouts are out. They report the desert clans digging at ancient wardstones in the northern crags."
**Lose:** "Too late. The rings are broken, the scouts are dead, and we march blind."
**Reward:** no reward in data — needs decision.

## m15-outpost-palisade — Outpost Palisade

**Briefing:** "Highgate Watch, nightfall. Three warbands with scaling ladders and firepots are crossing the dry creek beds. Hold the palisade until dawn. If the wall burns, the frontier burns with it."
**Win:** "Dawn, and Highgate still stands. The palisade is charred, not breached."
**Lose:** "Firepots took the timber wall. Highgate is ash and the frontier is open."
**Reward:** no reward in data — needs decision.

## m16-wardstone-rupture — Wardstone Rupture

**Briefing:** "Blood sorcerers cracked three wardstones, and the storms off them are killing the settlements. Break each of the three ritual circles, kill the ward-breakers, re-attune the stones. Leave one circle standing and the plateau dies anyway."
**Win:** "The three stones hum true again and the dust squalls die. The roads across the plateau are open."
**Lose:** "The stones rupture. Sand and arcane fire take the plateau, and us with it."
**Reward:** no reward in data — needs decision.

## m17-mire-convoy — Mire Convoy

**Briefing:** "Bram's convoy — steel, medicine, ammunition — has to cross the sunken causeway to the forward camp. Ambushes are waiting in the mudbanks. Keep the wagons rolling; lose them and the front starves."
**Win:** "The convoy is through. The forward camp has steel and medicine again, and the granary canyon is next."
**Lose:** "Wagons overturned and burning in the mud. The front goes without."
**Reward:** no reward in data — needs decision. (The old win text promised "fresh steel, restorative potions, and ammunition" — supplies for the garrison, not a reward in any data field; the rewrite does not promise them to the player.)

## m18-granary-raid — Granary Raid

**Briefing:** "Stolen imperial grain sits in a box canyon behind thorn-smoke trenches. Breach the ditch, stay upwind of the Granary Smokers, and take the storehouses. Then choose what they are worth: the raiders' coin for your company, or the grain for the refugee camps. One or the other — not both."
**Choice:** A — take the coin. B — send the grain to the refugee camps. **No numbers in data — needs decision:** the data names neither the coin amount nor the grain's effect, and has no reward branches. The amounts must be set by design and shown in this choice text before the player picks.
**Win:** "The canyon is quiet and the raiders will not eat this winter. What left in the wagons — coin or grain — was your call."
**Lose:** "Bottled up at the canyon mouth and butchered in the trenches. The grain stays stolen."
**Reward:** no reward in data — needs decision (see Choice).

## m19-hexer-capture — Hexer's Hollow

**Briefing:** "Matriarch Voss rots our wounded from her stone circle, leagues away, and the ritual is still running. Cross her wards, weather her poison, and bring her down. Dead or bound, it ends tonight — but it ends."
**Win:** "Voss is down and her circles are cold. The wounded stop rotting in their beds."
**Lose:** "Her miasma takes the vanguard before the stone ring. The ritual goes on."
**Reward:** no reward in data — needs decision. (Note: the id says "capture", the old text said "bring down" — the rewrite keeps both open; design should decide which one the map actually requires.)

## m20-deep-quarry — Deep Quarry

**Briefing:** "Imperial captives dig black ironstone in the Deep Quarry under guard and ballista fire. Fight down terrace by terrace, break the slave-pens, free the miners. Every terrace you skip shoots you in the back."
**Win:** "The pens are broken and the ironstone stops flowing to enemy forges. Crossroads Redoubt is next, and it is held thin."
**Lose:** "Pinned on the upper ledge. The captives stay chained in the dark."
**Reward:** no reward in data — needs decision. (The old win text promised the miners "join your auxiliary ranks" — no recruit reward exists in data, so the rewrite does not promise it.)

## m21-lean-garrison — Lean Garrison

**Briefing:** "Crossroads Redoubt is held by a skeleton garrison, and the enemy scout columns know it. Dig in behind the revetments and hold the junction until the assault breaks. There is no relief column coming — you are it."
**Win:** "The redoubt holds and the road south stays ours. Vorn is already running for Spearwind Gorge."
**Lose:** "The redoubt falls and the road is cut in two."
**Reward:** no reward in data — needs decision.

## m22-fleeing-column — Fleeing Column

**Briefing:** "Commander Vorn is fleeing up Spearwind Gorge with maps of Ironheart's defenses. Catch him before the fortress gates — him, not just his retinue. If he gets through, surprise is gone for good."
**Win:** "Vorn is down and the maps are ours. Ironheart Bastion has flaws, and now we know where."
**Lose:** "Vorn slips through the gates. Ironheart will be waiting, doubled and ready."
**Reward:** no reward in data — needs decision.

## m23-fork-of-spears — Fork of Spears

**Briefing:** "Ironheart Bastion bars the road north. Two causeways reach its gates: the west through treacherous marsh, the east under artillery fire from the cliff redoubts. Pick one, break the redoubts over it, and breach the main gate."
**Choice:** A — west causeway, through the marsh. B — east causeway, under the guns. **No numbers in data — needs decision:** the data does not say what each route costs (turns, damage, enemy count), or whether both must be crossed. The price of each road must be in this text before the player commits.
**Win:** "Ironheart falls. The Redmarsh campaign is done; the road down to the Iron Coast is open."
**Lose:** "Broken on the causeways under catapult fire. The bastion keeps the road."
**Reward:** no reward in data — needs decision.

---

# Side quests (23)

## sq07-the-canyon-audit — The Canyon Audit (Quartermaster Bram)

**Briefing:** Three mule-trains vanished between the Twin Passes and the palisade, and Bram thinks the drivers staged it. Gloom-stags have trampled the wreck where the tally-clerk's seal-ring lies.
**Accept (Bram):** "Six stags down, and the clerk's seal-ring out of the wreck. 240 gold and my old shield, the Iron Wheel of Wagon Four, when the count matches. And whatever you find about the drivers — you tell me straight, or you don't tell me."
**Choice:** A — report the drivers' desertion honestly: Bram hangs the surviving driver's brother, his shop adds heavy bolts at −10% price, but 2 extra sand-raider mercs join the enemy at the Deep Quarry (m20) for revenge. B — falsify the audit and blame the burrowers: the driver's kin pays you 180 gold hush-money, but Bram runs short on iron and pulls every shield from his store.
**Complete A (Bram):** "Ring unbroken, count matches. The brother hangs at dawn. Take the 240 and the shield — you earned both."
**Complete B (Bram):** "Burrowers. Hm. The ring matches, so the ledger closes. 240 gold and the shield. Don't spend the rest where I can see it."
**Reward:** 240 gold, 420 XP, Iron Wheel of Wagon Four (`uniq-bram-axle-shield`). Branch B adds 180 gold hush-money — needs decision: does the base 240 + shield still pay on branch B? The data does not say.

## sq08-rubbings-in-blood — Rubbings in Blood (Chronicler Zahra)

**Briefing:** A burst wardstone drained a peat cutting and left pre-dynastic boundary steles humming in the open. Cinderlings are chewing the glyphs to chalk dust.
**Accept (Zahra):** "Six cinderlings off the steles. Then the ward-charm from the tall stele's socket, whole, and nothing else touched. 280 gold, and the Splinter of the Third Monolith — it was cut from the same stone. Bring me the charm intact and I will also teach your healer to shrug off poison: +10 poison resistance, and one glasswing pack fewer at Hexer's Hollow."
**Choice:** A — give Zahra the charm intact: +10 poison resistance for your healer, one glasswing pack removed from m19. B — sell the charm to a Salt-Scale broker for 220 gold: the steles crumble, one extra glasswing pack joins m19, and Zahra stops sharing her translations.
**Complete A (Zahra):** "Whole, and cold to the hand. The cadence holds. 280 gold, the Splinter, and the poison lesson — as agreed."
**Complete B (Zahra):** "You sold a ward to a broker. The stones are already slumping. We are done trading words, you and I."
**Reward:** 280 gold, 490 XP, Splinter of the Third Monolith (`uniq-wardstone-shard-focus`). Branch B pays 220 gold from the broker instead — needs decision: is any of the base reward still paid, and does the fetch step still route through Zahra?

## sq09-the-bitter-well — The Bitter Well (Cask-Master Tull)

**Briefing:** Glasswings burrowed through the cistern's broken filter-grate and nested around the storm-charm in the town's only sweet water.
**Accept (Tull):** "Smell that? Copper and rot, out of my own cistern. Five glasswings dead, and the storm-charm out of the filter. 210 gold and the Deserter's Tin Canteen. And mind the eggs in the grate — flush them and water stays cheap; harvest them and we all drink rot."
**Choice:** A — clean the grate and flush the eggs: Tull's potion and flask prices drop −20% in Redmarsh, and clean water reaching Oakhaven grants your party +15 max HP at the Field Infirmary (Act 3, m27). B — harvest the shock-eggs for sale: +300 gold from lightning-salts, but Tull's prices rise +20%, his water stays brackish, and 2 extra maggot-swarm packs appear at the Lean Garrison (m21).
**Complete A (Tull):** "Charm whole, grate clean. Masons reset the limestone by dusk. 210 gold and the canteen — drink deep, it's sweet again."
**Complete B (Tull):** "You took the eggs and left me the rot. The charm's back, so here's your 210 and the canteen. Water costs more now. So does everything."
**Reward:** 210 gold, 380 XP, Deserter's Tin Canteen (`uniq-alkali-canteen-amulet`). Branch B adds 300 gold — needs decision: does the base reward still pay in full on branch B?

## sq10-granary-smokers — Granary Smokers (Quartermaster Bram)

**Briefing:** Salt-crabs burrowed under the half-empty barley silos and are gnawing the mortar out. The silo-clerk's copper tally-band is in the flooded cellar. Laborers are trapped in the lower vaults.
**Accept (Bram):** "Six crabs, and the tally-band off the clerk's wrist in the cellar. 310 gold. Hear this before you go down: men are trapped below. Vent the silos early and they live, but a third of the barley spoils and I dock 80 gold. Keep the iron doors barred till every crab is dead and there's a 90 gold bonus — and dead men in the grain. Decide now, not down there."
**Choice:** A — vent early: two laborers survive and join the garrison, removing two glasswing packs from m21; pay drops by 80 gold (230 total). B — keep the doors barred: full pay plus 90 gold bonus (400 total); the town eats grain that smells of smoke and dead men.
**Complete A (Bram):** "Band and count together, and two men breathing who shouldn't be. 230 gold. The barley loss is on both of us."
**Complete B (Bram):** "Band, count, every crab dead. 400 gold, bonus included. Don't ask what went into the smoked grain. I won't."
**Reward:** 310 gold, 540 XP, no item. Branch A: 230 gold. Branch B: 400 gold.

## sq11-canopic-tar — Canopic Tar (Chronicler Zahra)

**Briefing:** Quarry blasting broke into a salt-brick burial gallery. Glasswings nest in the bitumen pitch of the sealed jars, and their hum is cracking the seals.
**Accept (Zahra):** "Five glasswings, and the stone seal-charm off the master jar. Jars unbroken — that pitch is the last unspoiled funerary stock in the marsh. 360 gold and the pitch-steeped Winding Sheet. Bring it clean and I teach your healer +10 poison resistance. Crack the jars for the gold tongue-plates inside and you'll pocket 220 gold — and the fumes will draw worse things after you."
**Choice:** A — deliver the charm with the jars intact: +10 poison resistance for your healer. B — crack the jars for the tongue-plates: +220 gold, but the released fumes draw two extra glasswing packs into the Sunken Citadel (Act 3, m28).
**Complete A (Zahra):** "Seal sound, jars sound. 360 gold, the Winding Sheet, and the poison lesson. You have steadier hands than most."
**Complete B (Zahra):** "I can smell what you did from here. Take your tongue-plate gold. When the fumes follow you into the dark, remember you chose them."
**Reward:** 360 gold, 630 XP, pitch-steeped Winding Sheet (`uniq-embalmer-linen-robe`). Branch B adds 220 gold — needs decision: does the base reward still pay if the jars are cracked? (Note: the +10 poison resistance is also offered in sq08 — the data does not say whether the two stack.)

## sq12-empty-waterskins — Empty Waterskins (Cask-Master Tull)

**Briefing:** A fleeing column abandoned its brass water-wagons in the scrub. Gloom-stags scent the sweet water and are goring the tanks open. Stragglers from the column are hiding in the rocks.
**Accept (Tull):** "Six stags off the wagons, and my mother's bronze locket off the lead wagon's valve-chain. 390 gold. One more thing: stragglers in the rocks, half-dead of thirst. Leave them two full tanks and you're a hundred gold lighter in valves — but they'll mark the enemy paths for you. Drain every tank and I pay in full. They die. Your call, and make it before the herd comes back."
**Choice:** A — leave two tanks: pay drops by 100 gold (290 total), survivors mark enemy paths and three salt-crab packs are removed from m23. B — drain every tank: full 390 gold and Tull cuts his flask prices (amount not in data — needs decision), but the stragglers die of thirst and three extra gloom-stags join m23.
**Complete A (Tull):** "Locket, still on its chain. And word came in — your stragglers lived. 290 gold. Worth it, maybe. Don't tell them I said so."
**Complete B (Tull):** "Locket's back and every tank's stripped. 390 gold, and flasks cheaper for you. The rocks are quiet now. Too quiet, some would say."
**Reward:** 390 gold, 680 XP, no item. Branch A: 290 gold. Branch B: 390 gold plus a flask price cut with no percentage in data.

## sq29-salt-crust-beacons — Salt-Crust Beacons (Warden Hale)

**Briefing:** Gloom-stags chew the salt crust off Hale's signal-brazier tripods and knock them flat. Alkali fog blinds any column that strays off the causeway.
**Accept (Hale):** "Stags topple my braziers for the salt. Kill six. Bring the ember-charm from the lead pan so I can relight it tonight. 225 gold, and the causeway stays lit."
**Complete (Hale):** "Charm's still warm. Fog won't take the road tonight. 225 gold — counted, exact."
**Reward:** 225 gold, 390 XP, no item.

## sq30-jawbone-wind-chimes — Jawbone Wind-Chimes (Chronicler Zahra)

**Briefing:** Raiders strung hollowed femur-flutes across the Twin Passes to shriek in a north wind. Glasswings roost inside them and set the whole ridge screaming.
**Accept (Zahra):** "That is not wind. That is a dead man's thighbone with glasswings in the marrow. Six of them off the ledges, and the bone clapper-ring from the highest chime. 255 gold. And hear the rest: bring the flutes down whole and I decode the wind-cadence — your party moves 10% faster across Redmarsh. Smash them on the rocks and the caravans pay a 120 gold bonus for the quiet. I will call it vandalism, because it is."
**Choice:** A — give Zahra the intact bone-flutes: party moves 10% faster across Redmarsh missions (m14–m23). B — smash the flutes: +120 gold caravan bonus, but Zahra stops sharing her notes.
**Complete A (Zahra):** "A clapper-ring, not a decoration — they tuned the pass like an instrument. 255 gold. Now listen; the cadence goes like this."
**Complete B (Zahra):** "Splinters. A chapter of the old world, splinters. Take the caravans' 120. My notes stay closed to you."
**Reward:** 255 gold, 440 XP, no item. Branch B adds 120 gold — needs decision: does the base 255 still pay on branch B, and no step currently collects the flutes themselves, only the ring.

## sq31-brine-barrel-reckoning — Brine-Barrel Reckoning (Cask-Master Tull)

**Briefing:** Three casks of distilled sweet water slid off a pack-lizard in the basin. Gloom-stags can smell clean water a league off, and they are goring the staves.
**Accept (Tull):** "Three casks, six stags working them over. Kill the six, bring the frost-charm from the lead cask's lid — that charm is what keeps the water sweet. 270 gold. The casks come home after, with my crew. Not your problem."
**Complete (Tull):** "Still cold, still sweet. That charm was worth more than the casks. 270 gold, and tell no one where the basin is."
**Reward:** 270 gold, 470 XP, no item.

## sq32-vinegar-for-highgate — Vinegar for Highgate (Quartermaster Bram)

**Briefing:** Highgate has no vinegar left to cool blistered shields. Bram's drover got four carboys as far as the palisade ditch before glasswings stung the mules into a bog.
**Accept (Bram):** "Five glasswings off that cart, and the receipt seal-ring out of the clerk-box. No ring, no delivery — Highgate won't sign without it. 295 gold when they do. The drover gets nothing; wasps drank my vinegar on his watch."
**Complete (Bram):** "Ring, seals, four carboys. Highgate eats pickled greens for another month. 295 gold — spend it before the next firepot lands."
**Reward:** 295 gold, 510 XP, no item. (Data note: the fetch target is named `Ring of the Scribe`, the same item name as sq07's seal-ring — two different rings, one name. Needs decision if item names are shown to the player.)

## sq33-quartz-splinter-harvest — Quartz-Splinter Harvest (Chronicler Zahra)

**Briefing:** The ruptured wardstones shed charged quartz splinters across the plateau, and glasswings are chipping them to grit for the taste of the hum. The garrison alchemist renders them into static-salve for the vanguard's boots.
**Accept (Zahra):** "Six glasswings off the scree. Then the surveyor's ring — quartz-set, still humming. It came off a dead man's hand, so mind the bones. 325 gold from my own purse. The ring proves the scree is clear and still charged; the alchemist's crews gather the splinters after."
**Complete (Zahra):** "Still charged. The salve gets made and the vanguard marches without burning their feet. 325 gold — spend it on something that lasts."
**Reward:** 325 gold, 560 XP, no item. (The fetch ring, `Ring of Insight` in data, is returned to Zahra; it is not the reward and the text does not promise the player can keep it.)

## sq34-pit-prop-timbers — Pit-Prop Timbers (Miner Tomas)

**Briefing:** Two lower galleries stand under unsupported basalt, with the rescued miners' tools and dead still inside. Salt-crabs are chewing out the shale props under the fault arch.
**Accept (Tomas):** "Five crabs out from under the arch, and the shift-boss's life-charm from the fall — it marks where the old props stood. 350 gold. And listen: hold the gallery while we pull out our dead and tools, and I'll drill your pioneers and melee myself — +15% physical damage at the Fork of Spears. Or collapse the tunnel early, bury the crabs, walk out clean with 150 gold in salvaged ore. The dead stay unburied. Choose before the roof does."
**Choice:** A — hold the gallery: pioneer and melee units gain +15% physical damage in m23. B — collapse the tunnel: no casualties and +150 gold in salvaged ore, but the dead are left unburied.
**Complete A (Tomas):** "Charm, chalk marks, and our dead carried out. 350 gold, and my drill-yard is yours before the Fork."
**Complete B (Tomas):** "Tunnel's down, crabs buried, ore salvaged. 350 and the 150. My boys are still under there. Don't expect me to thank you twice."
**Reward:** 350 gold, 610 XP, no item. Branch B adds 150 gold.

## sq35-milestone-dispatch — The Four-Faced Milestone (Warden Hale)

**Briefing:** Raiders chipped the glyphs off the crossroads milestone and salted false trail-cairns to lure supply trains into alkali sinkholes. Gloom-stags trample the cairns and wander the trails.
**Accept (Hale):** "Six stags off the trails. Clay ward-token off the last decoy cairn — it's the proof of which road is false. 380 gold, and the baggage column marches the true road at dawn."
**Complete (Hale):** "Raider clay, same as Twin Passes. Column marches right. 380 gold. Earned."
**Reward:** 380 gold, 660 XP, no item.

## sq59-whale-rib-rawhide — Rawhide for the Jawbone Gate (Warden Hale)

**Briefing:** The leviathan-bone gate hangs on rawhide lashings split to the last strand. Gloom-stags gore what remains, and their leader dragged the gate-captain's studded harness into its nest.
**Accept (Hale):** "Five stags off the timbers. Captain's harness out of their nest — he needs it back before he stands a watch. 240 gold. My crew re-lashes the gate with fresh rawhide once the herd's gone; that's our work, not yours."
**Complete (Hale):** "Harness back, herd gone. Gate gets re-lashed by dark. 240 gold."
**Reward:** 240 gold, 410 XP, no item. (The harness, `Studded Leather Armor` in data, goes back to the captain; the text does not promise the player can keep it. No step collects rawhide — see decisions list.)

## sq60-sniper-blind-tallies — Ash from the East Blind (Chronicler Zahra)

**Briefing:** Sand-clan spotters cut caravan schedules and clan-marks into the East Blind's lintel. Gloom-stags took the blind for a wallow and gored half the carvings to rubble.
**Accept (Zahra):** "Every notch on that lintel says which water-hole they hit next. Six gloom-stags out of the blind, and the last chronicler's cowl off its peg — the tallies are stitched in its lining. 255 gold. The cowl is the copy that survives; the stone is already half gone."
**Complete (Zahra):** "The stitching matches what the stags left of the stone, notch for notch. Now we know their watering order. 255 gold."
**Reward:** 255 gold, 435 XP, no item. (The cowl, `Sage Cowl` in data, is Zahra's evidence, not a reward.)

## sq61-hoodoo-signal-mirrors — Shattered Heliographs (Drover Yannic)

**Briefing:** Raider scouts flashed ambush signals from bronze heliographs in the Twin Passes. Glasswings nested in the frames and shattered every plate but one; mules still die whenever a shard catches the sun.
**Accept (Yannic):** "Every time copper winks off those red pillars, an arrow finds one of my wheel-mules. Six glasswings out of the frames, and the last unbroken mirror in your hand — proof the pass has gone blind. 270 gold, and my drivers breathe between squalls."
**Complete (Yannic):** "No more flashes in the grit. That mirror hangs in the drovers' hall now. 270 gold, and my thanks with it."
**Reward:** 270 gold, 460 XP, no item. (The mirror, `Radiant Spell-Mirror` in data, is hung in the hall; the text does not promise the player can keep or use it.)

## sq62-arroyo-firepot-oil — Unbroken Naphtha Jars (Quartermaster Bram)

**Briefing:** Unexploded clay firepots from the Highgate assault lie half-buried in the granary yard. Salt-crabs cracked three jars for the salt crust, and naphtha is running into the chaff.
**Accept (Bram):** "Six salt-crabs off the jars, and the fire-warden's iron helm out of the cache — his mark on it is what lets my crews move the pots. 285 gold. Touch the stoppers like eggshells. One dropped jar turns that yard into a kiln."
**Complete (Bram):** "Crabs dead, helm in hand. Crews seal and haul the pots at first light. 285 gold."
**Reward:** 285 gold, 490 XP, no item. (The helm, `Iron Helm` in data, is the fire-warden's, not a reward. No step seals or moves the jars — see decisions list.)

## sq63-copper-horn-capacitors — Leyden Horns of the Monolith (Surveyor Nira)

**Briefing:** Cinderlings at the Wardstone Rupture grew forked copper horns that drink the monolith's static. Nira's quartz focus is still lashed to the monolith's base, inside their nest.
**Accept (Nira):** "Six cinderlings around the rupture — dead, they stop carrying the static into my instruments. And my quartz focus from the base of the stone. 305 gold. With the focus back I can ground the perimeter and read the stone without losing my eyebrows."
**Complete (Nira):** "Focus intact. Now I ground the whole perimeter and read the stone properly. 305 gold — well earned, whatever the stone says."
**Reward:** 305 gold, 520 XP, no item. (The old briefing asked for six horns as a collect; no step collects horns, so the rewrite does not ask for them. If horns should be a collect step, that is a data decision — see list. Nira also no longer speaks of herself in the third person.)

## sq64-bitter-well-skimming — Skimming the Milestone Well (Cistern Guard Ovric)

**Briefing:** Glasswings skimmed the Bitter Milestone Well until the water is a skin of wing-dust and egg-cases. Ten leagues of vanguard chew dry salt-beef because no one dares dip a cup.
**Accept (Ovric):** "Five glasswings off the well-head, and the well-shrine's charm up out of the silt. 320 gold. Charm comes up clean, I can prove the water sweet and the column drinks. Charm stays down there, nobody trusts the well."
**Complete (Ovric):** "Scum skimmed, charm clean. By noon tomorrow this water runs sweet. 320 gold."
**Reward:** 320 gold, 550 XP, no item. (The charm is `Life Charm` in data, the same item name as sq34's fetch; the text does not promise the player can keep it.)

## sq65-redrock-silver-scales — The Assay-Vault Balances (Cask-Master Tull)

**Briefing:** Caravan masters cheat Tull two ounces a bar on filed-down pocket scales. The imperial assay-vault still holds the true balance-beams and the assayer's signet — and gloom-stags have made a wallow of the weighing room.
**Accept (Tull):** "Six stags out of the weighing room, and the assayer's signet off the vault floor. 340 gold. The signet certifies my weights; the beams stay bolted where they are until a crew can haul them. Let them try palming lead slugs after that."
**Complete (Tull):** "Signet in hand, stags gone. True weights again — stamped, sealed, mine. 340 gold."
**Reward:** 340 gold, 580 XP, no item. (The signet, `Signet of Unbroken Vigor` in data, certifies Tull's scales; it is not a reward. No step moves the balance-beams — see decisions list.)

## sq66-megalith-cauldron-soot — Bitumen from the Twelve Stones (Surveyor Nira)

**Briefing:** Hex-workers boil marsh bitumen at the Twelve Stones and daub it over the megaliths to smother the ward-hum. Cinderlings nest in the boiling pots.
**Accept (Nira):** "That pitch smothers the ward-hum, and I cannot read a stone I cannot hear. Six cinderlings out of the hollow, and the bloodstone pendant they seed the pots with. 365 gold. The pendant dates the hex-work; then I know what I'm scraping off, and how."
**Complete (Nira):** "Rotted willow, snake-bile, ironblood in the pendant. Old hex-work, older than the outpost. 365 gold — now I date it, then I read the stones."
**Reward:** 365 gold, 620 XP, no item. (No step cleans the stones; the rewrite does not claim they are read yet.)

## sq67-quarry-chain-keys — Iron Keys of the Third Terrace (Miner Tomas)

**Briefing:** Two hundred sledgehammers and crowbars sit behind the Deep Quarry tool-crib bars. Salt-crabs dragged the overseer's iron key-ring into their clutch on the flooded third terrace.
**Accept (Tomas):** "Two hundred hammers behind those bars, and my men down to bare fists. Five crabs off the third terrace, key-ring in my hand. 385 gold. Simple as that, if the roof behaves."
**Complete (Tomas):** "Every lock turns. Hammers back in quarry hands where they belong. 385 gold — and the shift owes you their necks."
**Reward:** 385 gold, 650 XP, no item. (Data note: the fetch target is named `Ring of Calm`, a magic ring, not an iron key-ring. If item names are shown, this needs renaming in data — see decisions list.)

## sq68-milestone-glyph-chisels — Re-Carving the Crossroads (Warden Hale)

**Briefing:** The four-faced milestone at the Fork of Spears still lacks legible league-marks. Gloom-stags gored the stone and scattered the stone-cutter's tools across the crossing.
**Accept (Hale):** "One wrong turn in alkali fog marches a company into salt-quicksand. Six stags off the crossing, and the cutter's padded jerkin from where the herd trampled his tool-roll — it tells my mason where the man fell and where his kit lies. 405 gold. Glyphs re-cut before the next column marches."
**Complete (Hale):** "Jerkin found, crossing clear. Mason's on the stone by dusk; league-marks legible at a gallop after that. 405 gold."
**Reward:** 405 gold, 680 XP, no item. (The jerkin, `Padded Jerkin` in data, is evidence for the mason, not a reward. This quest unlocks after m23, the act finale — see decisions list.)

---

# What is missing / needs a decision

## Quests with no reward in data
- **All 12 main quests (m12–m23):** `campaign.json` has no `reward` field for any of them. No gold/XP/item is promised in the rewrites. Decision needed: add reward data (and put the numbers in the briefing), or confirm the reward is shown in a UI panel outside these texts.
- All 23 side quests do have `reward` data; 19/23 have `reward.item: null`, and the rewrites promise no item for those 19.

## Choices with no numbers in data
- **m18-granary-raid:** coin vs. grain — neither amount nor effect exists in data, and there are no reward branches. The choice text cannot state a price until design sets one.
- **m23-fork-of-spears:** west marsh vs. east artillery — no cost for either route in data, and it is unclear whether one route or both must be crossed.
- **sq12 branch B:** Tull "cuts his flask prices" — no percentage in data (branch A and the other price changes do have numbers: sq07 −10%, sq09 ±20%).
- **sq08 / sq11:** both offer +10 poison resistance; data does not say whether they stack.

## Choices that exist only in `twist`, with no branches in `steps`/`reward` (8/23)
sq07, sq08, sq09, sq10, sq11, sq12, sq30, sq34. The rewrites state both branches and their prices in the accept/choice text and give a complete line per branch, but the data still runs one linear path. Until branches exist in `steps`/`reward`, the player cannot actually choose. Open sub-questions:
- Does the base reward still pay on branch B in sq07 (240 + shield vs. 180 hush-money), sq08 (280 + Splinter vs. 220 broker gold), sq09 (+300 on top of 210 + canteen?), sq11 (+220 on top of 360 + robe?), sq30 (+120 on top of 255)? The rewrites flag each; sq10, sq12 and sq34 state their branch arithmetic explicitly because the twist does.
- sq30: no step collects the bone-flutes the choice is about — only the clapper-ring is fetched.
- sq11: the old complete line mentioned returning pitch that no step collects; the rewrite drops the pitch claim. If pitch should be delivered, it needs a step.

## Promised items / work outside the reward and steps
- **m17:** old win text promised steel, potions and ammunition; no such reward in data. Removed from the rewrite.
- **m20:** old win text promised miners joining as auxiliaries; no recruit reward in data. Removed.
- **Fetch items that look like equipment but are not rewards (19/23 with `reward.item: null`):** e.g. `Ring of Insight` (sq33), `Sage Cowl` (sq60), `Radiant Spell-Mirror` (sq61), `Iron Helm` (sq62), `Studded Leather Armor` (sq59), `Padded Jerkin` (sq68), `Signet of Unbroken Vigor` (sq65), `Ring of Calm` (sq67). The rewrites give each a reason to be handed over (proof, evidence, the owner's property) and never promise the player can keep it. If fetch item names are shown in UI, several need renaming to match the fiction — worst is sq67 (`Ring of Calm` for an iron key-ring).
- **Duplicate fetch names:** `Ring of the Scribe` in both sq07 and sq32; `Life Charm` in both sq34 and sq64. Two different objects, one name each pair.
- **Work the title/briefing promised but no step performs:** rawhide for the gate (sq59), copying the lintel tallies (sq60 — rewrite makes the cowl the surviving copy), sealing/moving naphtha jars (sq62), collecting six copper horns (sq63 — rewrite drops the horn collect), moving the balance-beams (sq65), cleaning/reading the stones (sq66), gathering quartz splinters (sq33), re-carving the milestone (sq68). The rewrites do not claim this work is done; either add steps or accept the narrower objective.
- **sq68 unlocks after m23**, the act finale, and sends the player back to the sq35 milestone with no explanation. The rewrite keeps the quest as-is; placement/timing is a design decision.
- **Duplicate numeric prefixes sq59–sq65** exist in both act 1 and act 2 in `side-quests-3.json` (from the package 4 audit). Any reference to "sq62" alone is ambiguous; the rewrites use full ids throughout.
- **m19 capture vs. kill:** the id says capture, the text said "bring down". The rewrite leaves both open; the map's actual win condition should decide the final wording.
