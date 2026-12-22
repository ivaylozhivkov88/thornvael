# Thornvael — Act 4 quest texts: final choices with prices (draft)

- Date: 2026-12-22
- HEAD: 9d1896a for quest ids, rewards and choice effects from the data (`campaign.json`, `side-quests*.json`)
- Honest status: draft texts for approval, nothing is published and nothing is entered into the game. This file is the package-6 version in `thornvael-paket6/`; it does not overwrite the package-4 Act 4 quest audit. Act 4 has not been played for these texts.
- Rule followed: every final choice shows its price in the player-facing text before the player commits. No raw ids (`npc-…`, `flag_…`, `m44-…`), no meta labels ("Penultimate Mission", "Ending A/B"), no spoiler promises: no line below promises who lives, who rules, or how the story ends.

## The problem in the data

In HEAD the Act 4 choices live only in the dev `twist` field, never in briefing or dialogue. The numbers exist inside the twist, which is an improvement over Act 1, but the player never sees them, and the twist text contains raw ids and spoilers. The main missions have no `reward` field at all (11/11 in Act 4), so the final choice at m44 is presented with no stated price. The drafts below move the price into the text the player reads, using the exact numbers from the data.

## m44 — Threshold Choice (the final choice)

Problem lines in the data: the briefing opens with the meta label "Penultimate Mission" and tells the player to step onto an altar "to decide Thornvael's fate" with no price, no warning that the step is irreversible, and no save point named.

Draft briefing, price first:

> "Beneath the sundered bailey lies the Threshold Chamber, where fire and frost hang in silent balance. Defeat the Threshold Wardens. Then you will choose, and the choice will not unmake itself: the West Altar of Order, or the East Altar of Ember. Read both prices before you step. Save first, if you want the other road open."

Draft altar prompts, shown before committing:

> West Altar of Order: "Step here and the road of Order opens. The road of Ember closes behind you. There is no step back. [Step] [Not yet]"

> East Altar of Ember: "Step here and the road of Ember opens. The road of Order closes behind you. There is no step back. [Step] [Not yet]"

Note for approval: neither prompt promises an ending. If the team wants a mechanical price as well (a fee, a sacrifice, a stat cost), it must be added to the data first; these drafts do not invent one.

## m45 / m46 — final branch entries

Problem lines in the data: both briefings open with meta labels ("Final Chapter — Path of Order (Ending A)") and the win texts promise a specific ending. Draft entries keep the task, drop the label and the promise:

> m45 entry: "Inside the frozen marble Crown Vault, sunder the West and East Resonance Anchors with the Sigil of Order, then face the Arch-Warden. What the vault holds after that, the vault will say."

> m46 entry: "Inside the blazing Furnace Heart, demolish the West and East Obsidian Conduit Pillars, then face the Ember Overlord. What the furnace holds after that, the furnace will say."

## Act 4 side-quest choices, price in the text

Each draft below is the choice prompt the player should see, with the exact price from the twist data. Base rewards are unchanged and are listed so the choice can be read against them.

### sq45-pumice-mortar-breach — Pumice Mortar (base 980 gold, 1720 xp)

> "Hold the ledge until the mortar cures, and Greystone's garrison will stand behind you: +10% armour for your infantry at the Gauntlet. Pull the sappers back now and salvage their bronze cauldrons for +280 gold, but Greystone's east wall stays fragile. Choose before the mortar sets."

### sq47-magnetic-vein-spikes — Magnetic Vein Spikes (base 1220 gold, 2150 xp)

> "Ground the canyon wall cleanly, and your ranged accuracy rises by +15% for the rest of the act. Overload the spikes instead and take +350 gold in raw magnetic ore, but falling rock will injure two sappers. The wall will not wait."

### sq19-iron-on-the-wall — Iron on the Wall (base 850 gold, 1500 xp, siege helm)

> "Use the captured black-iron banners to reinforce the breach-gates, and the Outer Rampart starts with gates at +30% durability, with Rowan's elite reserve armory open to you. Stake the Dread Knights' armour along the glacis as a warning instead, and the hell-vanguard will answer: two extra doom-knight champions at the Gauntlet, each carrying rune-iron worth about +400 gold."

### sq20-the-unquenched-jaw — The Unquenched Jaw (base 1050 gold, 1850 xp, slag maul)

> "Bolt the demon jaws into Vok's forge and his crafting and upgrade prices fall by 25% in Highcrest, though the cursed soot costs you −5 cold resistance. Quench the jaws in holy salt first, as Elias begs: no discount, and Vok will call you a superstitious fool, but Elias blesses the company with +15 fire resistance for the rest of the act."

### sq21-the-burnt-syllabus — The Burnt Syllabus (base 920 gold, 1650 xp, threshold ring)

This is the hidden-price choice from the audit: in the data, selling the cylinders costs Elias his life off-screen. That price must be visible before the player chooses, or the choice is a trap, not a choice.

> "Let Elias melt the cylinders in the brazier, and he will grant the company +8 mind and +10 mana regeneration, permanently. Sell the theorems to Vok instead for +600 gold and fire-damage affixes in his stock — and know the price plainly: Elias will not survive it, and his services in Highcrest end with him. Choose with your eyes open."

Note for approval: if the team does not want the death stated outright, the minimum honest version is "Elias will not forgive it, and you will lose him." What cannot stay is silence.

### sq22-thunder-on-the-glacis — Thunder on the Glacis (base 1150 gold, 2000 xp)

> "Ground the lightning into the bedrock, and the catapults survive to bombard Three-Roads Siege, removing two basalt brutes from that field. Channel the charge into the camp palisade instead, and melee enemies striking the gates there take lightning damage — but the surge kills three sappers, and Rowan deducts 300 gold in blood-compensation."

### sq23-slag-trench-convoy — Slag-Trench Convoy (base 1280 gold, 2250 xp)

> "Deliver the bolts to the forward battery, and the ballistae will pin the sky: two fewer redglass drakes on the final road. Detonate the powder dray in the Cinderhorn breeding pit instead, and no cinderhorns will spawn at the Threshold — but Vok loses his iron dray and raises his repair fees by 30%."

### sq24-the-choir-in-the-nave — The Choir in the Nave (base 1500 gold, 2800 xp, organ pipe)

> "Shatter the bone pipe-organ, and the trapped souls disperse; the final fight loses its spectral choir shield and becomes direct. Bind the main bone-pipe into your standard as a war-horn instead, and the company gains +15% lifesteal and terror over lesser enemies — but Rowan and Elias will refuse to stand near you in Highcrest, and men will call you the new Prelate of Ash."

## Epilogue variants (no spoiler promises)

Draft variants written to follow either final road without naming an outcome. They must be checked against the ending that actually ships before use.

Variant 1, ledger close:

> "The account is not settled. Accounts never are. But the page turns, the company is paid or buried, and the road out of Highcrest is open in the morning. Walk it like someone whose name is spelled right in the book."

Variant 2, town close:

> "In Highcrest they argue about what you did, the way towns argue about weather. The gates hold or they do not; the market opens either way. Someone writes your name in the ledger, under debts, under payments, and closes the cover."

Variant 3, company close:

> "Whoever still stands beside you counts their coin twice and says nothing about the Threshold. That is the company's way of saying it was there. The next contract is already pinned to the board."

## Notes for approval

- Prices above are the exact numbers from the twist data at HEAD 9d1896a; if the data changes, these texts must change with it.
- Complete lines in the data still assume one branch or are missing at choice quests (Act 4: 12/33 side quests have no accept/complete line). Each choice above needs two complete lines, one per branch, before it ships.
- Side quests sq79–sq88 carry raw `loc-` ids in objectives and have no `unlocks_after`; sq-m45/sq-m46 unlock after the finale while their text speaks as if the finale is still ahead. Both are recorded in the package-4 audit and are not fixed by these drafts.
- Nothing here is entered into the game. The team enters approved texts only.
