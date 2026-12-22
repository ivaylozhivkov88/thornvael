# Thornvael — rewritten quest texts, Act 3 (drafts for approval)

- **Date:** 2026-12-22
- **HEAD:** 9d1896a
- **Package:** 6, task 72. **This is a new Package 6 file with rewritten texts. It is a different file from the Package 4 audit of the same name** (`~/workspace/your_files/ivan-quest-texts-act3.md`, dated 2026-12-21), which was read as the source list and was **not overwritten or modified**.
- **Honest status — done:** all 46 Act 3 quests rewritten in English (12 main, m24–m35; 34 side: sq13–sq18, sq36–sq42, sq69–sq78, sq-m25–sq-m35), checked against the Package 4 audit and the data at HEAD 9d1896a (`campaign.json`, `side-quests.json`, `side-quests-2.json`, `side-quests-3.json`, `side-quests-4.json`, read via `git show` from the light copy; no new clone). Every quest states its goal with its count in the text itself, states its reward with numbers in the text where the data has one, and states both branches with their price in the text where the data has a choice.
- **Honest status — missing / not checked:** nothing was played; runtime UI was not checked (whether `twist`/`objectives` are shown raw to the player is still unknown). Main missions have **no `reward` field in `campaign.json`** — each one below says so plainly instead of inventing a sum. Item display names are not in the quest data, only ids (e.g. `uniq-sera-bone-saw`); readable names below are derived from those ids and need the team's confirmation.
- **Waiting on decisions (not smoothed over in the text):** (1) `uniq-sera-bone-saw` is the reward in **two** quests, sq13 and sq72; (2) raw `loc-` ids in the objectives of sq69–sq78 — rewritten below as place names, but the data still needs fixing if objectives are shown raw; (3) three parallel side-quest sets with three reward scales in one act (sq-m25–sq-m35: 150–400 gold; sq13–sq42: 420–760; sq69–sq78: 420–800) — kept as-is, flagged, not rebalanced; (4) branch gold in the 8 choices (+200/+300/+450/+350/+220/+300) is in the `twist` notes only, **not** in the `reward` field — the texts state it as the branch price, but whether it is scripted needs a decision; (5) main-mission rewards, Harborwatch vs Oakhaven naming, and the duplicated/repeated tasks listed at the end.
- **Rules kept:** drafts for approval only. Nothing published, nothing entered into the game, no items promised beyond the data.

**Format per quest:** Briefing (goal + count + reward in the text) · Accept (giver's voice) · Choice A/B with price (only where the data has a choice) · Complete (branch-aware where there is a choice) · Data note (honest flags only).

---

## Main missions (12)

All 12: **no reward in data — needs decision** (`campaign.json` has no `reward` field). The rewrites therefore promise no gold, XP, or items; the old win-text promises (doubled hull construction in m29, immense fortune and regalia in m33, surrendered gear and obedience in m34) are removed, not repeated.

### m24-pledge-at-oakhaven — "Pledge at Oakhaven"

- **Briefing:** "Raider packs are starving Oakhaven's timber frontier while Kors armors the evacuation fleet. Take iron from Toren's armory, then relieve Captain Bram at the Northern Watch Post. Swear it plainly: Oakhaven does not fall alone."
- **Win:** "Bram's torn standard rises over the pass again. The northern gateway to the Iron Coast holds."
- **Lose:** "The watch post falls. Oakhaven's shipyards and refugees lie open to the raiders."
- **Reward:** no reward in data — needs decision.

### m25-cinder-wards — "Cinder Wards"

- **Briefing:** "Three corrupted rune-circles are shearing Oakhaven's cliffs into the sea. Shatter the west, north, and east circles first — all three — then break the Central Altar Warden. Elowen is certain of the order; do not test it."
- **Win:** "The altar shatters. The cliff wards settle back to a steady blue hum."
- **Lose:** "The cinder-wards rupture, and the granite cliffs shear into the boiling sea."
- **Reward:** no reward in data — needs decision.

### m26-sundered-ranks — "Sundered Ranks"

- **Briefing:** "Two fortified camps cover the cliff road with interlocking crossbow fire. A frontal assault down the center is slaughter. Take both flanking camps first, then the command tent on the central spire."
- **Win:** "Both camps are broken and the spire is taken. Their coastal signals go dark."
- **Lose:** "Caught in the crossfire, your ranks are shredded on the rocky approach."
- **Reward:** no reward in data — needs decision.
- **Data note:** the data never names whose camps these are — needs decision if the player is meant to know.

### m27-field-infirmary — "Field Infirmary"

- **Briefing:** "Sera's infirmary holds dozens of burned borderers under canvas in the ironwood glade. Three raider warbands are converging. Hold the shield wall on every side until all three break."
- **Win:** "All three warbands break against the wall. Sera's wounded get out alive."
- **Lose:** "Raiders overrun the pavilions and take Sera and the wounded."
- **Reward:** no reward in data — needs decision.
- **Data note:** old win text sent the wounded to "Harborwatch" without saying where that is relative to Oakhaven; dropped here — naming needs decision (see end).

### m28-sunken-citadel — "Sunken Citadel"

- **Briefing:** "A sunken fortress bars the coastal road, its lower courtyards flooding at high tide. Breach the outer water-gate, storm the twin ramparts, and kill the Citadel Castellan before the tide cuts off your retreat."
- **Win:** "The citadel is breached and the ramparts secured. The coastal highway is open."
- **Lose:** "The tide traps your company against the basalt walls, under fire, drowning in the surf."
- **Reward:** no reward in data — needs decision.
- **Data note:** whether the tide is a real timer and whether the Castellan is mandatory is not stated in the data — needs decision.

### m29-hourglass-rescue — "Hourglass Rescue"

- **Briefing:** "Imperial inquisitors have locked Lyra and Oakhaven's shipwrights in tidal vaults as the water rises. Break every barricade and get them out before the vaults drown."
- **Win:** "The locks burst open in time. Lyra and the shipwrights walk out breathing."
- **Lose:** "The tide takes the lower vaults. Oakhaven's shipwrights drown in the dark."
- **Reward:** no reward in data — needs decision. The old win text promised doubled hull construction; that effect is not in the data and is not promised here — needs decision if it is scripted.

### m30-starved-bastion — "Starved Bastion"

- **Briefing:** "The bastion at the valley head lives on two supply convoys from the mountain depots. Intercept both convoys on the switchback trails, starve the garrison, then assault its weakened walls."
- **Win:** "Starved of food and arrows, the bastion surrenders. The valley road is ours."
- **Lose:** "Both convoys slip past your pickets. Resupplied, the garrison sallies out and routs your lines."
- **Reward:** no reward in data — needs decision.
- **Data note:** no partial-success text exists (one convoy taken, bastion stormed) — needs decision if that outcome is possible.

### m31-riverlock-crossing — "Riverlock Crossing"

- **Briefing:** "A deep gorge cuts the frontier, crossed only by the West and East Riverlock bridges. The enemy works the floodgates and can drown either bridge at will. Seize the sluice controls on the island redoubt, lock both bridges open, then cross in force."
- **Win:** "The riverlocks are ours and the bridges locked open. The gorge is crossed — the deep harbor is within reach."
- **Lose:** "The sluices open under your vanguard. The river takes them."
- **Reward:** no reward in data — needs decision.
- **Data note:** old win text secured the riverlocks "under imperial control" although the empire is the enemy elsewhere (m29) — corrected to "ours" here; faction naming needs decision.

### m32-elder-juggernaut — "Elder Juggernaut"

- **Briefing:** "An ancient stone colossus guards the mountain approach, shrugging off iron and leveling formations with seismic shockwaves. Break it with armor-piercing magic — or first find what feeds it, and cut that."
- **Win:** "The Juggernaut crumbles into boulders. The mountain path to the coast is clear."
- **Lose:** "Its stomps shatter your formations on the ridge. The company does not come down."
- **Reward:** no reward in data — needs decision.
- **Data note:** sq-m32 says three pylons feed its regeneration; the main briefing never did. The last clause above now points at that without naming it — whether the main text should name the pylons needs decision.

### m33-high-stakes-gambit — "High-Stakes Gambit"

- **Briefing:** "Baron Vane has sold himself to the shadow coven, and two guarded vaults flank his keep. Breach the keep before his treasurers flee with the war-chests into the catacombs."
- **Win:** "The keep is stormed and the vaults taken. Vane's war-chests will not hire mercenaries against Oakhaven."
- **Lose:** "Halberdiers bog down your thrust. Vane escapes with the gold, and your company is left depleted."
- **Reward:** no reward in data — needs decision. The old win text promised "an immense fortune in gold and ancient magical regalia"; no such reward is in the data, so it is not promised here. If a scripted reward exists elsewhere, its numbers belong in this text — needs decision.
- **Data note:** Vane is named here to match sq42/sq77/sq-m33; whether both vaults are mandatory or a bonus is not stated in the data — needs decision.

### m34-clashing-banners — "Clashing Banners"

- **Briefing:** "Two rival mercenary legions — the Ironclad Banner and the Ashen Banner — are tearing at each other over the spoils of fallen towns. Advance while they clash and crush both before they unite against you."
- **Win:** "Both banners lie trampled in the mud. The coastal hills are quiet, and the road to the harbor is open."
- **Lose:** "The banners stop fighting each other and turn on you together. Flanked, your troops are cut down."
- **Reward:** no reward in data — needs decision. The old win text promised surrendered gear and pledged obedience; neither is in the data and neither is promised here — needs decision if scripted.

### m35-burning-harbor — "Burning Harbor"

- **Briefing:** "Ash falls over Harborwatch as mutineers breach the seawall. Clear the Burning Plaza, hold the Western Evacuation Pier beside Marshal Veyra until the last caravel sails, then kill Lord-Captain Korvus on the Eastern War Pier."
- **Win:** "Korvus topples into the black surf and the evacuation fleet sails untouched. East, then — with Veyra."
- **Lose:** "Veyra falls on the burning quay, and torches take the last evacuation ships."
- **Reward:** no reward in data — needs decision.
- **Data note:** old win text named the "Obsidian Caldera" while the unlocks are `town-ironcamp` and `m36-heartland-march`; the place name is dropped here — needs decision. Veyra and Harborwatch still arrive unintroduced; see naming note at the end.

---

## Side quests (34)

Reward numbers below are the data's `reward` (gold + XP, plus item where present), now stated in the text. Branch prices are the data's `twist` numbers, now stated in the text; branch gold is **not** in the `reward` field (flagged per quest).

### sq13–sq18 (side-quests.json) — choices, previously no accept/complete lines

#### sq13-the-triage-wagon — "The Triage Wagon" (giver: Sera)

- **Briefing:** "Sera's ambulance wagon is bogged in axle-deep shingle, twelve amputees and all of Oakhaven's laudanum inside, Cinderlings closing on the fever-heat. Defend the one wagon until the ox-team drags it behind the palisade. Pay is 480 gold and Sera's bone saw — but know this before you start: the wagon may not carry both the men and the medicine."
- **Accept (Sera):** "Twelve men, one crate, no time. Keep the little burners off my wagon and I'll keep your people stitched."
- **Choice A — save the wounded, jettison the laudanum:** the soldiers live; in Act 4 Rowan's post at Ironcamp gains 2 extra veteran guards and mercenary hiring costs 20% less, but Sera's healing in Act 3 costs 25% more.
- **Choice B — abandon the back litter, save the medicine chest:** Sera's shop prices in Oakhaven drop 20%, but her greeting turns cold — "We saved the bottles, didn't we?" — and 2 Hollow Knights appear at the Starved Bastion (m30).
- **Complete A (Sera):** "They'll live. The bottles won't. Healing will cost you more now — laudanum doesn't grow on the palisade. 480 gold, and my saw. You've earned both."
- **Complete B (Sera):** "We saved the bottles, didn't we? Take your 480 gold and the saw. Don't ask me to smile about it."
- **Data note:** reward 480 gold, 840 XP, `uniq-sera-bone-saw` — **the same unique item is also the reward in sq72; needs decision.** Objective is `defend`, count 1; how long the defence lasts is not in the data.

#### sq14-the-mountain-convoy — "The Mountain Convoy" (giver: Kors)

- **Briefing:** "Kors cannot brace the harbor boom-chains without mountain ironbark, and the timber sledges are three days overdue. Escort the surviving timber-wright and his two ox-sledges down the pass to the shipyard gates. Pay is 550 gold and a riverlock sluice crank. Every beam diverted on the way will be missed at the boom."
- **Accept (Kors):** "Two sledges, one wright, frosthorns on the switchbacks. Bring me my ironbark whole."
- **Choice A — deliver all the ironbark to Kors:** the harbor chains hold at the Burning Harbor (m35), 1 fewer redglass drake spawns there, and Kors upgrades your shields (no number in data — needs decision).
- **Choice B — divert half the timber to Lyra's bell-tower barricades:** Lyra pays +200 gold and gives extra traps at the Starved Bastion (m30), but Kors refuses to speak to you and 2 extra Ash Weavers board from the sea at m35.
- **Complete A (Kors):** "Whole beams. Good. The boom will hold, and your shields get my best iron. 550 gold, and the crank — you'll want it at the riverlocks."
- **Complete B (Kors):** "Half a boom is no boom. Take your 550 gold and the crank, and don't darken my slipway."
- **Data note:** reward 550 gold, 960 XP, `uniq-riverlock-sluice-crank` — item arrives before the riverlock mission (m31) unlocks and does not match a timber convoy thematically; flagged, not hidden. Branch +200 gold is not in `reward`.

#### sq15-the-bell-tower-picket — "The Bell-Tower Picket" (giver: Lyra)

- **Briefing:** "Three Frost Bells have anchored in the sea-fog around the riverlock watchtower, and their tolling cracks the floodgate mortar and freezes sentries to their crossbows. Shatter the bells — all three, or leave one cracked and hanging as a ward, and pay for it. Pay is 620 gold and a drowned choir bell."
- **Accept (Lyra):** "Three bells, Warden's orders: silence them. What you do with the last one, you answer for."
- **Choice A — melt the bronze shards for Lyra's watchmen:** her pickets get cold-forged bolts, and allied archers assist your flank at Clashing Banners (m34).
- **Choice B — leave one cracked bell hanging as a ward:** rift-moths stay out of the Riverlock Crossing (m31), but the freezing chime drives two of Lyra's sentries mad and town guard bribe/toll costs rise 15%.
- **Complete A (Lyra):** "Quiet tower, cold bolts, steady men. 620 gold — and the choir bell we hauled from the drowned chapel. Keep it muffled."
- **Complete B (Lyra):** "One bell still tolls, and two of my sentries hear it in their sleep. The ward had better be worth it. 620 gold, and the choir bell."
- **Data note:** reward 620 gold, 1080 XP, `uniq-drowned-choir-bell` — the item is not prepared by the task (the bells here are enemies to shatter); flagged. Objective kill count is 3, which contradicts Choice B leaving one standing — needs decision in data. Unlocks after m31, yet Choice B affects m31 — timing needs decision.

#### sq16-low-tide-salvage — "Low-Tide Salvage" (giver: Pip)

- **Briefing:** "At neap tide the mudflats glint with pay-chests from the first evacuation, and Salt Crabs have crusted over the wrecks. Pip knows where the strongboxes sank — and expects his half. Collect five barnacle-welded strongboxes before the tide returns. Pay is 420 gold and a baron's embezzled signet found among the chests."
- **Accept (Pip):** "Five boxes, half the payroll mine, that's the deal, yeah? Crabs don't negotiate, so bring a hammer."
- **Choice A — split the payroll 50/50 with Pip, as promised:** Pip opens his black-market curio stash in Oakhaven at 25% discount and tips you to a hidden chest at the Elder Juggernaut (m32).
- **Choice B — confiscate the strongboxes for the garrison, via Lyra:** +300 gold commendation from Lyra, but Pip vanishes from Oakhaven permanently and his fence shop is locked out.
- **Complete A (Pip):** "Half and half, clean as a cut purse. 420 gold your way, signet too — and my stash is open to you, friend prices."
- **Complete B (Lyra):** "The garrison thanks you: 420 gold, the signet, and 300 more for doing it by the book. Pip won't be troubling the docks again."
- **Data note:** reward 420 gold, 750 XP, `uniq-baron-embezzled-signet` — whose signet and why it is in pay-chests is not in the data; flagged. Branch +300 gold is not in `reward`.

#### sq17-silencing-the-orchard — "Silencing the Orchard" (giver: Sera)

- **Briefing:** "Above the bastion, ash-fed apple trees walk as Night Orchards, skulls chattering dead men's names in the fog. Cut down the two eldest so the garrison can sleep — then decide what to do with the skulls. Pay is 690 gold."
- **Accept (Sera):** "Men who can't sleep make mistakes, and I bury mistakes. Two trees. Then the skulls are your problem."
- **Choice A — burn the skull-fruit in quicklime, as Sera asks:** garrison morale steadies; your party gains +10 mind at High-Stakes Gambit (m33).
- **Choice B — harvest the glowing skull-lanterns:** in Act 4 the forgemaster Vok at Ironcamp buys them for +450 gold, but Sera will say nothing but one disgusted line to you for the rest of Act 3.
- **Complete A (Sera):** "Quiet ramparts. The men slept. 690 gold — spend it on something that doesn't scream."
- **Complete B (Sera):** "You kept them. Of course you kept them. 690 gold. We're done talking."
- **Data note:** reward 690 gold, 1200 XP, no item. Branch +450 gold (Act 4) is not in `reward`. Same orchard task repeats in sq75 and sq-m30 — see end.

#### sq18-pitch-for-the-fire-ships — "Pitch for the Fire-Ships" (giver: Kors)

- **Briefing:** "Kors is packing three cogs with oil and sulfur to ram the dread-fleet, but Ash Weavers have spun flame-threads through the rigging. Reach the three fire-ships on the outer jetty and cut the burning webs. Pay is 760 gold. When they launch is your call — and it will cost someone."
- **Accept (Kors):** "Three ships, three webs, one spark too early and we all learn to fly. Cut clean."
- **Choice A — launch early into the narrow channel:** they sink the enemy vanguard barge, removing 2 doom-knights from the Burning Harbor (m35), but the burning slick destroys Kors's lower boathouse and his repair costs rise 20%.
- **Choice B — hold until the merchant barges clear the mole:** the merchants pay +350 gold in Act 4 at Ironcamp, but 1 extra cinderhorn lands on the docks at m35.
- **Complete A (Kors):** "Barge sunk, boathouse gone. Repairs cost more now — that's arithmetic, not spite. 760 gold."
- **Complete B (Kors):** "Ships held, merchants clear, and one more horned bastard coming ashore for your trouble. 760 gold."
- **Data note:** reward 760 gold, 1350 XP, no item. Branch +350 gold (Act 4) is not in `reward`. Objective `reach` count 3; what counts as a cut web is not defined in the data.

### sq36–sq42 (side-quests-2.json) — previously no accept/complete lines

#### sq36-caulking-oakum — "Caulking Oakum" (giver: Kors)

- **Briefing:** "Kors has planks aplenty and no tarred oakum to seal the troop barges. Three wrecked cogs on the Greywash flats still hold dry hemp bales, guarded by Mire Crocs. Bring back four bales. Pay is 440 gold."
- **Accept (Kors):** "Four bales, dry ones. Wet oakum sinks barges and my temper with them."
- **Complete (Kors):** "Dry, tarred, enough to seal the seams. 440 gold. The barges float another week."
- **Data note:** reward 440 gold, 780 XP, no item, no choice in data.

#### sq37-fumarole-glass — "Fumarole Glass" (giver: Sera)

- **Briefing:** "The Cinder Wards fused beach sand into sterile volcanic glass — clean enough for Sera's lancets. Kill the eight Cinderlings nesting among the fumaroles and bring back four unshattered panes. Pay is 490 gold."
- **Accept (Sera):** "Eight of the little burners, four panes whole. Cracked glass cuts the wrong people."
- **Complete (Sera):** "Four clean panes. Boils lanced, no rust fever. 490 gold."
- **Data note:** reward 490 gold, 860 XP, no item, no choice. Objective is kill 8 only — the four panes are in the text but not collectable in the data; needs decision. Same fumaroles/Cinderlings as sq70.

#### sq38-semaphore-codebooks — "Semaphore Codebooks" (giver: Lyra)

- **Briefing:** "A signal-corporal has bolted with the coastal cipher tables. If they reach Admiral Kael, every beacon becomes an enemy guidepost. Kill his escort — ten raiders — and take the tables. Then decide: burned, as Lyra ordered, or kept. Pay is 540 gold."
- **Accept (Lyra):** "Ten escorts, one deserter, one set of tables. Bring me ashes or bring me the tables — but know the price of each."
- **Choice A — burn the cipher tables on the cliff, as ordered:** enemy naval bombardment accuracy drops 20% at the Burning Harbor (m35).
- **Choice B — keep the tables to decode enemy supply signals:** +220 gold from intercepted smugglers, but Korvus's pier batteries target your flank more accurately at m35 (no number in data — needs decision).
- **Complete A (Lyra):** "Ashes. Good. Their gunners shoot blind at the harbor now. 540 gold."
- **Complete B (Lyra):** "You kept them. The smugglers' gold is yours — 540, plus 220 — and Korvus's batteries will thank you for it."
- **Data note:** reward 540 gold, 940 XP, no item. Objective target is `sand-raider` ×10 while the old text said "Coastal Privateers"; text above says raiders to match the data — enemy naming needs decision. Branch +220 gold is not in `reward`. Admiral Kael is introduced here and in sq73/sq-m35 but in no main briefing — see end.

#### sq39-undertow-chains — "Undertow Chains" (giver: harbor pilot, unnamed in data)

- **Briefing:** "Submerged harbor-chains will rip the keels off Oakhaven's transports at low water. Reach the three submerged chain-winches on the reef and guard the sappers while they file through the three anchor-shackles, before the tide floods back. Pay is 590 gold."
- **Accept (pilot):** "Three winches, one tide. You watch the water and whatever's in it; my sappers do the filing."
- **Complete (pilot):** "Chains cut. Transports keep their keels. 590 gold, well drowned-earned."
- **Data note:** reward 590 gold, 1020 XP, no item, no choice. Giver is the unnamed `field-harbor-pilot` (also sq41, sq73) — naming needs decision. Objective is `reach` ×3; the sapper-guarding in the text has no objective — needs decision.

#### sq40-mill-wheel-grease — "Tallow for the Mill-Wheel" (giver: Pip)

- **Briefing:** "Oakhaven's tidal mill can grind hardtack again, but its axle is bone-dry. Pip spotted two casks of whale-tallow in a smugglers' cove guarded by Bog Lurkers. Escort his one handcart back without spilling a drop. Pay is 640 gold."
- **Accept (Pip):** "Two casks, one cart, lurkers in the wet bits. You walk point, I push, nobody spills my tallow."
- **Complete (Pip):** "Not a drop spilled. Mill turns, bellies fill. 640 gold — pleasure doing business."
- **Data note:** reward 640 gold, 1120 XP, no item, no choice. Grease task repeats in sq76.

#### sq41-lodestone-compasses — "Lodestone Compasses" (giver: harbor pilot, unnamed in data)

- **Briefing:** "Magnetic ore on the pine ridge spins compass needles in circles — death in the volcanic fog. Bring the pilot four fist-sized lodestones to set the fleet's compasses right. Pay is 710 gold."
- **Accept (pilot):** "Four stones, fist-sized. Smaller and the needles still lie; bigger and you'll carry them yourself."
- **Complete (pilot):** "Needles steady. The fleet can find north again. 710 gold."
- **Data note:** reward 710 gold, 1240 XP, no item, no choice. Same unnamed pilot as sq39/sq73.

#### sq42-barons-cellar-keys — "The Baron's Cellar Keys" (giver: Pip)

- **Briefing:** "Baron Vane's bailiffs locked forty barrels of salted herring and twelve crates of crossbow strings in his flooded sea-cellar, and nine Hollow Knights have nested in the brine. Clear the vault — then decide who eats. Pay is 750 gold."
- **Accept (Pip):** "Nine knights, forty barrels, one very wet cellar. I found it, you clear it, we argue about the herring after."
- **Choice A — distribute the herring to Oakhaven's dockworkers:** they volunteer for the fire-brigades at the Burning Harbor (m35), +15% pier durability.
- **Choice B — sell the rations to privateer captains in the bay:** +300 gold immediately, but Oakhaven's dockworkers jeer your vanguard (no number in data — needs decision).
- **Complete A (Pip):** "Dockers fed, strings strung, knights rusting. 750 gold — and the pier crews owe you."
- **Complete B (Pip):** "Privateers paid, dockers spitting. 750 gold, plus 300 for the herring. Spend it somewhere dry."
- **Data note:** reward 750 gold, 1320 XP, no item. Branch +300 gold is not in `reward`. Title promises cellar keys; no keys exist in the data or text — title needs decision.

### sq69–sq78 (side-quests-3.json) — raw `loc-` ids in objectives

Block note: every objective in this set carries a raw location id in the data (`loc-greywash-mudflats`, `loc-cinder-fumaroles`, `loc-split-tooth-spire`, `loc-chapel-triage-nave`, `loc-citadel-lighthouse`, `loc-shingle-spit`, `loc-cider-orchard`, `loc-twin-lock-island`, `loc-vane-catacomb-lift`, `loc-harborwatch-seawall`). The rewrites use place names in the text; **if objectives are shown raw, the data still needs fixing — needs decision.** Counts below are the objectives' counts, now in the text. No choices in this set's data.

#### sq69-salt-crab-carapaces — "Brine-Shield Pavises" (giver: Kors)

- **Briefing:** "Salt Crabs on the Greywash flats grow meter-wide shields of calcified salt. Kill six and harvest four intact claws for Kors's boarding parties. Pay is 420 gold."
- **Accept (Kors):** "Bolts glance off those shells. Six crabs, four claws whole — cheaper than iron, harder too."
- **Complete (Kors):** "Heavy as oak doors. My marines will thank you on the gangplanks. 420 gold."
- **Data note:** reward 420 gold, 740 XP, no item. Salt Crabs already in sq16.

#### sq70-fumarole-sulfur-cakes — "Yellow Cakes from the Vents" (giver: Sera)

- **Briefing:** "Cinderlings hoard pure sulfur crusts in the cliffside fumaroles, and Sera burns them to fumigate gangrene wards. Kill seven Cinderlings and gather five sulfur cakes. Pay is 460 gold."
- **Accept (Sera):** "Seven burners, five cakes. Nothing kills trench-rot like sharp sulfur smoke."
- **Complete (Sera):** "Clean yellow brimstone. We smoke out the lower tents before nightfall. 460 gold."
- **Data note:** reward 460 gold, 810 XP, no item. Same fumaroles/Cinderlings as sq37, different collectable.

#### sq71-split-tooth-cages — "Chains of the Split Tooth" (giver: Lyra)

- **Briefing:** "Privateers strung rusted gibbet-cages across the Split Tooth pass. Cut down all three cages and clear the four Hollow Knights guarding them — recruits should not march past swinging bones. Pay is 510 gold."
- **Accept (Lyra):** "Three cages, four knights. I will not march powder-haulers under the dead."
- **Complete (Lyra):** "Pass is clear and quiet. Let the dead rest under turf, not iron. 510 gold."
- **Data note:** reward 510 gold, 890 XP, no item.

#### sq72-chapel-linen-bales — "Boiled Linen for the Nave" (giver: field surgeon / Apothecary Linn)

- **Briefing:** "Apothecary Linn is tearing up altar-cloths to bind stump-wounds in the ruined chapel. Kill the eight Bog Dartblowers in the bracken and deliver four bales of boiled linen to the nave. Pay is 560 gold and a bone saw."
- **Accept (Linn):** "Eight dartblowers picking off my stretcher-bearers, and I'm down to altar-cloths. Four bales, clean and boiled."
- **Complete (Linn):** "Dry, sealed bales. The wounded get another week of life. 560 gold, and the saw — may you need it less than I do."
- **Data note:** reward 560 gold, 970 XP, `uniq-sera-bone-saw` — **duplicate of sq13's reward, and the giver here is not Sera; needs decision** (which quest keeps the saw, what replaces it in the other). Where the linen bales come from is not in the data.

#### sq73-lighthouse-fresnel-lens — "The Drowned Prism" (giver: harbor pilot, unnamed in data)

- **Briefing:** "The Drowned Lighthouse held a brass-mounted prism that pierces coastal fog. Kill the six Lantern Eels nesting in it and bring the one lens back unbroken. Pay is 610 gold."
- **Accept (pilot):** "Six eels, one prism, no scratches. With that lens up, Kael's fire-ships can't sneak in under fog."
- **Complete (pilot):** "Not a scratch on the crystal. It'll be bolted in by midnight. 610 gold."
- **Data note:** reward 610 gold, 1060 XP, no item. Old complete line named "Pilot Maren" while Maren in sq-m25 is a wellwright and the giver here is unnamed — name dropped; pilot naming needs decision (see end). The mounted-lens effect is a promise the data does not script — flagged.

#### sq74-shingle-spit-beacons — "Tide-Stakes on the Spit" (giver: salt corporal, unnamed in data)

- **Briefing:** "Storm surges washed away the depth-markers on Hourglass Shingle Spit, and armored pickets drown when the tide turns. Drive in four iron tide-gauges at low water — and defeat the three Frost Bells haunting the surf. Pay is 660 gold."
- **Accept (corporal):** "Four gauges, three bells. Thirty pounds of breastplate turns knee-deep surf into a grave."
- **Complete (corporal):** "White paint clear above the foam, and the surf is quiet. No marine drowns blind on that gravel now. 660 gold."
- **Data note:** reward 660 gold, 1150 XP, no item. Frost Bells already a whole quest in sq15. Giver `field-salt-corporal` is unnamed — needs decision.

#### sq75-orchard-gallows-axes — "Felling the Night Orchard" (giver: Pip)

- **Briefing:** "Gallows-trees on the High-Orchard Terraces bombard the timber crews with screaming skull-fruit. Burn four Night Orchards to ash and bring back three charred heartwood cores. Pay is 700 gold."
- **Accept (Pip):** "Four trees throwing skulls, crews won't go near. Burn 'em, grab three cores from the ash — cores sell, trust Pip."
- **Complete (Pip):** "Smoking stumps, three warm cores. Terraces belong to the living again. 700 gold."
- **Data note:** reward 700 gold, 1220 XP, no item — the three cores are collected but are not a reward and their fate is not in the data; needs decision. Orchard task also in sq17 and sq-m30.

#### sq76-capstan-grease-drums — "Bronze Gears of Twin-Lock" (giver: Lock-Keeper Orin)

- **Briefing:** "Salt corrosion is seizing the eastern floodgate ratchets at Twin-Lock. Slay the five Spore Matrons on the island and pack three graphite grease-drums into the capstan pits. Pay is 730 gold."
- **Accept (Orin):** "Five matrons, three drums. If those ratchets rust solid, spring runoff floods every drydock in Oakhaven."
- **Complete (Orin):** "Turned clean on the test crank. Those gates hold through winter. 730 gold."
- **Data note:** reward 730 gold, 1280 XP, no item. Grease task already in sq40. Orin also gives sq-m32 (artificer there, lock-keeper here) — role naming needs decision.

#### sq77-vane-ledger-strongbox — "The Baron's Smuggler Ledgers" (giver: Lyra)

- **Briefing:** "Baron Vane kept coded bribe ledgers in an iron strongbox at his catacomb lift. Defeat the two Hollow Kings guarding it and bring Lyra the one strongbox — every traitor who opened sea-gates for Kael is named inside. Pay is 765 gold and a granary tithe seal found in the box."
- **Accept (Lyra):** "Two kings, one box. Every signature inside is a traitor I intend to collect."
- **Complete (Lyra):** "Half the harbor guild is named here. The gallows will be busy. 765 gold, and the seal is yours."
- **Data note:** reward 765 gold, 1340 XP, `uniq-granary-tithe-seal` — a grain-tithe seal in smuggler ledgers does not match the task; flagged, needs decision. Ledger here is literal subject matter, kept deliberately and sparingly.

#### sq78-culverin-sponge-rods — "Ramrods for the Culverin Wall" (giver: harbor firewarden, unnamed in data)

- **Briefing:** "Harborwatch's bronze guns are fouling with powder residue while Frosthorn Bruisers batter the seawall stairs. Slay four bruisers and deliver five wet sheepskin sponge-rods to the gunners. Pay is 800 gold."
- **Accept (firewarden):** "Four bruisers, five rods. One glowing ember left in a barrel blows the whole gun-crew over the parapet."
- **Complete (firewarden):** "Barrels swabbed and cooled — every culverin on the wall is barking again. 800 gold."
- **Data note:** reward 800 gold, 1400 XP, no item — the act's highest side-quest pay, with no in-text reason it beats sq-m35's 400; reward-scale decision (see end). Where the rods come from is not in the data. Harborwatch naming — see end.

### sq-m25–sq-m35 (side-quests-4.json) — tied to main missions, lowest reward scale

Block note: cleanest format in the act; rewrites mainly put the reward and counts into the text. Pay here is 150–400 gold against 420–800 in the other two sets for similar work — **three reward scales, kept as data, needs decision.**

#### sq-m25-aquifer-valves — "Relief Valves on the Cliff" (giver: Maren, wellwright; tied to m25)

- **Briefing:** "Trapped steam could burst Oakhaven's lower cistern pipes unless three bronze pressure valves are cranked open — west cliff, central vent, eastern basalt. Pay is 150 gold."
- **Accept (Maren):** "Three valves, and wrap wet wool over your hands — those wheels take skin off palms."
- **Complete (Maren):** "Hear that whistle? Pipes won't burst now. 150 gold, and a dry cellar when you need one."
- **Data note:** reward 150 gold, 240 XP, no item, no choice. Maren is a wellwright here, a pilot in sq73's old text — naming needs decision.

#### sq-m26-spotter-mirrors — "Break the Signal Mirrors" (giver: Corin, scout; tied to m26)

- **Briefing:** "Hidden spotters flash polished tin mirrors to guide arbalest volleys onto the infantry. Smash the two signal mirrors — west ridge and east granite post — and clear the one spotter perch above the coastal road. Pay is 170 gold."
- **Accept (Corin):** "Two mirrors, one perch. Every glint on that granite is a volley in our teeth."
- **Complete (Corin):** "No more flashes from the crags. Their arbalests shoot blind now. 170 gold."
- **Data note:** reward 170 gold, 270 XP, no item, no choice.

#### sq-m27-laudanum-crates — "Salvage the Apothecary Cart" (giver: Sera; tied to m27)

- **Briefing:** "An overturned cart holds Sera's last laudanum crate and clean linen bales where raider hounds prowl. Fight through the pack, recover the one strapped crate, and haul the bales back before rain ruins them. Pay is 190 gold."
- **Accept (Sera):** "Wounded on planks and I'm down to torn shirts. One crate, the linen, before the rain — go."
- **Complete (Sera):** "Dry linen and full bottles. Half these lads keep their legs. 190 gold."
- **Data note:** reward 190 gold, 300 XP, no item, no choice. Third laudanum/linen task in the act (sq13, sq72) at the lowest pay — 190 against sq13's 480 for similar work; reward-scale/repetition decision.

#### sq-m28-harbor-charts — "Drowned Chart-Room" (giver: Venn, pilot; tied to m28)

- **Briefing:** "Pilot Venn wants the reef soundings locked in the Sunken Citadel's sea-level chart-room, before the lower ward floods chin-deep. Force the swollen door, retrieve the oiled-leather charts, and get out before the tide rises. Pay is 210 gold."
- **Accept (Venn):** "Those soundings mark every hidden fang to Harborwatch. Grab them before the sea does."
- **Complete (Venn):** "Oiled leather kept the ink crisp. Our ships keep their keels. 210 gold."
- **Data note:** reward 210 gold, 330 XP, no item, no choice. Harborwatch naming — see end.

#### sq-m29-dropped-quivers — "Quivers on the Canyon Trail" (giver: Lyra; tied to m29)

- **Briefing:** "Lyra's relief runners were cut down on the canyon track, leaving three iron-bound bolt chests behind the roadblocks. Recover the chests and deliver the quarrels to Iron-Gate Watchtower. Pay is 230 gold."
- **Accept (Lyra):** "Three chests of bolts on that track. Fourteen bolts won't hold a goat-pen — bring every shaft."
- **Complete (Lyra):** "Chests recovered, tower stocked. Let the raiders try the gate again. 230 gold."
- **Data note:** reward 230 gold, 360 XP, no item, no choice. Summary says three chests; objectives list two recoveries plus delivery — third chest unaccounted in data, needs decision. Old complete line promised "two hundred steel bodkins," which is not in the reward; not promised here.

#### sq-m30-orchard-well — "Cap the Hidden Spring" (giver: Tobb, sapper; tied to m30)

- **Briefing:** "High-Orchard's garrison sneaks water-bearers down a wooded gully to a hidden springhouse after dark. Clear the water-bearers, collapse the springhouse culvert with a powder charge, and block the path back to the redoubt. Pay is 250 gold."
- **Accept (Tobb):** "One spring, one charge, no water. Thirst opens that gate faster than rams."
- **Complete (Tobb):** "Not a drop left for their kettles. They'll chew dry chalk by supper. 250 gold."
- **Data note:** reward 250 gold, 390 XP, no item, no choice. Orchard theme third time in the act (sq17, sq75), here as place, not enemy.

#### sq-m31-toll-strongbox — "The Bridge-Warden's Ledger" (giver: Bram; tied to m31)

- **Briefing:** "The riverlock's turncoat warden taxed our own wagons twice and bolted three seasons of tolls in his western toll-booth. Breach the booth, kill the toll-collector, and take the one strongbox — the bridge needs timber more than he needs silver. Pay is 280 gold."
- **Accept (Bram):** "He taxed our supply wagons twice over. One booth, one chest, while the gears are jammed."
- **Complete (Bram):** "Silver pennies and forged receipts — enough for fresh bridge timber, and 280 gold for you."
- **Data note:** reward 280 gold, 420 XP, no item, no choice. Where the 280 gold comes from if the silver pays for timber is not in the data; text above splits it, but the source needs decision. Third strongbox/ledger quest in the act (sq16, sq77); ledger kept literal and sparing.

#### sq-m32-binding-anchors — "Shatter the Anchor Pylons" (giver: Orin, artificer; tied to m32)

- **Briefing:** "Three rune-pylons along the pine ridge feed regeneration into the Elder Juggernaut's core — while they stand, its granite seams knit shut. Shatter all three — west, center, east — before you face it. Pay is 310 gold."
- **Accept (Orin):** "Three pylons knitting that beast back together. Crack them, and it stays cracked."
- **Complete (Orin):** "The hum in the pine needles just died. Now hit its core before it cools. 310 gold."
- **Data note:** reward 310 gold, 450 XP, no item, no choice. Complete line assumes this is done before m32; if done after, it makes no sense — ordering needs decision. Main m32 text now points at the pylons (see m32 note).

#### sq-m33-blackmail-writs — "Burn Vane's Debt Writs" (giver: Mara; tied to m33)

- **Briefing:** "Baron Vane keeps a box of signed debt-writs in his study, holding dozens of coastal shipwrights hostage to his treason. Force the study door, seize the one iron-bound coffer, and burn the writs in the manor hearth. Pay is 340 gold."
- **Accept (Mara):** "Gold buys sellswords, but paper owns shipwrights. Torch those writs before Vane slips away."
- **Complete (Mara):** "Nothing in the grate but black curl and melted wax. The shipwrights owe Vane nothing. 340 gold."
- **Data note:** reward 340 gold, 480 XP, no item, no choice. Vane now named in m33 as well, so the link reads.

#### sq-m34-salvage-manifest — "Reclaim the Stolen Cannon-Parts" (giver: Rolf, gunner; tied to m34)

- **Briefing:** "The two mercenary bands are fighting over harbor salvage that holds three bronze trunnions meant for the seawall. Secure all three crates — northern mudbank, eastern camp, and the hollow — before either band hauls them off. Pay is 370 gold."
- **Accept (Rolf):** "Three trunnions, and those idiots are bashing skulls over gun-mounts they can't even cast."
- **Complete (Rolf):** "All three accounted for. The seawall batteries will bark again. 370 gold."
- **Data note:** reward 370 gold, 510 XP, no item, no choice. Id says `salvage-manifest`, title says cannon-parts, no manifest exists in the data — id/title needs decision. Old texts mixed "Oakhaven's seawall" and "Harborwatch's seawall" in one quest; place name dropped here pending the naming decision.

#### sq-m35-drydock-winches — "Save the Unfinished Brig" (giver: Odo, shipwright; tied to m35)

- **Briefing:** "A half-planked brig sits in the drydock as burning pitch-pots rain down. Clear the pitch-throwers on the catwalk, cut the port keel-chocks, and knock free the starboard wedges — slide her into safe water before the fire takes her. Pay is 400 gold."
- **Accept (Odo):** "Six months of seasoned oak on those blocks. Knock the wedges loose before Kael's fire catches her."
- **Complete (Odo):** "She hit the water with a hiss and not a scorch on her ribs. 400 gold — best launch I ever saw."
- **Data note:** reward 400 gold, 540 XP, no item, no choice. Tied to the m35 finale, so the launch happens mid-battle; Kael is the threat here, Korvus in m35 — both namings need decision. Title says winches, objectives say chocks/wedges — title needs decision.

---

## Count check

- Main: **12** (m24, m25, m26, m27, m28, m29, m30, m31, m32, m33, m34, m35) — matches the audit.
- Side: **34** = 6 (sq13–sq18) + 7 (sq36–sq42) + 10 (sq69–sq78) + 11 (sq-m25–sq-m35) — matches the audit.
- Total rewritten: **46**. Choices with both branches and prices in the text: **8** (sq13, sq14, sq15, sq16, sq17, sq18, sq38, sq42). Quests stating a numeric reward in the text: **34/34 side**; main **0/12**, because the data has none.

## Gaps and decisions waiting (not fixed by these texts)

1. **Main-mission rewards:** no `reward` field for m24–m35 in `campaign.json`. Decide the numbers (or confirm rewards live elsewhere and put them in the text). Until then every main briefing honestly promises nothing — including m33, whose old text promised a fortune.
2. **Duplicated unique item:** `uniq-sera-bone-saw` in sq13 and sq72. Decide which quest keeps it and what replaces it in the other.
3. **Raw `loc-` ids** in sq69–sq78 objectives (10 quests, listed above). If objectives reach the player raw, the data needs place names; the rewrites only fix the prose.
4. **Three reward scales** for one act: sq-m25–sq-m35 pay 150–400 gold, sq13–sq42 pay 420–760, sq69–sq78 pay 420–800. Same work, different money (laudanum: 190 in sq-m27 vs 480 in sq13; highest pay sq78 at 800 with no stated reason). Rebalance or justify in text — decision, not done here.
5. **Branch gold not in `reward`:** +200 (sq14), +300 (sq16), +450 Act 4 (sq17), +350 Act 4 (sq18), +220 (sq38), +300 (sq42) exist only in `twist` notes. The texts state them as branch prices; whether they are scripted needs confirmation. Same for unnumbered branch effects: shield upgrade (sq14 A), extra traps (sq14 B), flank targeting (sq38 B), jeering dockworkers (sq42 B), mounted lens (sq73).
6. **Item/task mismatches kept visible, not hidden:** sluice crank from a timber convoy (sq14), choir bell from shattering bells (sq15), baron's signet in pay-chests (sq16), granary tithe seal in smuggler ledgers (sq77), bone saw for linen (sq72). Decide whether items move to matching quests.
7. **Objective/text mismatches in data:** sq15 objective kill 3 vs Choice B leaving one bell; sq15 unlocks after m31 but Choice B affects m31; sq37 four panes not collectable; sq38 `sand-raider` vs "Coastal Privateers"; sq39 sapper-guarding without an objective; sq-m29 three chests vs two recovery objectives; sq75 three cores collected, fate unknown; sq13 defence duration undefined; m28 tide timer/Castellan mandatory undefined; m30 partial success has no text; m33 vaults mandatory vs bonus undefined; sq-m32 ordering vs m32.
8. **Naming:** Harborwatch vs Oakhaven as the act's harbor (m27, m35, sq73, sq78, sq-m28, sq-m34, sq-m35); three pilots (unnamed `field-harbor-pilot` ×3, Venn, "Pilot Maren") and two Marens (wellwright sq-m25, pilot sq73); Orin as lock-keeper (sq76) and artificer (sq-m32); Admiral Kael in sq38/sq73/sq-m35 but no main briefing, while the act boss is Korvus; Veyra introduced only in m35; "imperial control" in old m31 win text vs empire-as-enemy; m35's "Obsidian Caldera" vs unlocks `town-ironcamp`/`m36-heartland-march`; titles without their subject (sq42 keys, sq-m34 manifest, sq-m35 winches); `town-oakhaven` still has no `arrival_scene` (outside the 46, noted in the audit, not rewritten here).
9. **Repeated tasks in one act** (texts now differ in voice, but the work repeats): laudanum/linen sq13 + sq72 + sq-m27 (+ sq70 fumigation), orchard sq17 + sq75 + sq-m30, Frost Bells sq15 + sq74, Cinderlings/fumaroles sq37 + sq70, Salt Crabs sq16 + sq69, strongbox/ledger sq16 + sq77 + sq-m31, grease sq40 + sq76, fire-ships sq18 + sq73. Decide whether repeats are cut, merged, or acknowledged in text.
10. **Not checked:** runtime UI, `npc-dialogues`, whether any branch effect is scripted, item display names (only ids in data), balance of any number above. Numbers are the data's own, moved into the text — not rebalanced.
