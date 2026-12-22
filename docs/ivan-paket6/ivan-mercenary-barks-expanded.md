# Thornvael — Mercenary barks, expanded (draft for approval)

- Date: 2026-12-22
- HEAD: 9d1896a
- Package / task: пакет 6, задача 69
- Source for names, classes and characters: `ivan-mercenaries.md` (24 draft mercenaries, read for this task)
- Done: 24 mercenaries × 6 categories (combat, victory, wounded, town, boss, low HP) = 144 short bark lines in English, each in a distinct voice drawn from that mercenary's class and past. Count verified by counting the labelled lines in this file (see Verification at the end).
- Not done / not checked: it has **not** been checked whether the game has a bark system, bark slots, triggers, or display space for these six categories. No code was read for bark support in this task, nothing was tested in game, and no line was entered into the game. These are drafts for approval only.
- Awaiting decision: approval of the lines and voices; whether a bark system with these categories should exist at all; rate-limit / cooldown values and priority rules (see below); whether one line per category is enough or variants are wanted later.
- Nothing is published and nothing is inserted into the game. The team enters approved text only after approval.
- Mechanics respected in the wording: the runtime has no wages/upkeep, the cap is 1 mercenary at a time, and mercenaries are mortal and revived for gold — so no line promises ongoing pay, a company of hired companions, or permanent death. No invented mechanic numbers are stated. The ledger theme is used sparingly, only where the character already carries it.

## Rate-limit note (required before any implementation)

Combat already has Hasted/aura text spam (finding from playtest Q10 and from the accessibility audit). Barks must therefore ship with a rate limit / cooldown and a priority order, or they will simply add more spam on top of an already noisy combat log. Suggested priority: **low HP and boss above town and combat**, with wounded and victory in between; town and combat lines should be the first to be suppressed when text is already flooding. Exact cooldown values are a team decision and are not proposed as numbers here, because they need in-game testing against the existing Hasted/aura spam.

## Barks

### 1. Bram Tolliver — Warrior, Thornwick
- **Combat:** "Plant your feet. Sacks don't swing back — these do."
- **Victory:** "Still standing. That's the whole job, done."
- **Wounded:** "Hit me where the sack strap sits. Hurts worse there."
- **Town:** "Market smells like smoke. I know that smell too well."
- **Boss:** "Big one. I'll hold the weight — you cut it loose."
- **Low HP:** "Knees going. Someone take this load off me."

### 2. Sella Marrow — Necromancer, the peat-cuts
- **Combat:** "Ground's soft here. It remembers everyone."
- **Victory:** "They'll settle. Peat keeps what it's given."
- **Wounded:** "Blood in the cut. The bog will notice."
- **Town:** "Too many roofs. The dead prefer open sky."
- **Boss:** "That one's been buried wrong. I can tell."
- **Low HP:** "Not yet. My brothers would laugh."

### 3. Odo Fenwick — Archer, the ford
- **Combat:** "Not a Fenwick! Aim first, genealogy later!"
- **Victory:** "See? Worth the toll. Almost worth the toll."
- **Wounded:** "Ow. Add it to what I owe, apparently."
- **Town:** "If the toll-keeper asks, you never saw me."
- **Boss:** "That thing could cross the ford without paying."
- **Low HP:** "Tell the ferry I tried. Tell it nicely."

### 4. Marta Quill — Mage, Ravenwatch
- **Combat:** "Names first, then numbers. Yours just changed."
- **Victory:** "Strike them from the roll. All of them."
- **Wounded:** "Ink would hurt less. Note that down."
- **Town:** "Promises again. I have a drawer for those."
- **Boss:** "That one isn't on any roll I copied."
- **Low HP:** "I'm becoming a footnote. Prevent that."

### 5. Henric Voss — Warrior, Greywood
- **Combat:** "Checked twice. Now we fell it."
- **Victory:** "Down clean. No one under it this time."
- **Wounded:** "Heard the crack before I felt it."
- **Town:** "Mill's still docking me. Road's better company."
- **Boss:** "Marked safe once. Never again. Watch it."
- **Low HP:** "Leaning wrong. Like a tree about to go."

### 6. Pella Rusk — Archer, Ashbrook
- **Combat:** "Loose stone underfoot — use it, don't trip."
- **Victory:** "Fast feet, paid on time. Mother approves."
- **Wounded:** "Wall-runner's luck ran out mid-step."
- **Town:** "Gate rent's due soon. Let's not linger unpaid."
- **Boss:** "I know every stone here. That thing knows none."
- **Low HP:** "Can't run messages like this. Carry me?"

### 7. Corvin Ash — Mage, the kilns
- **Combat:** "Kiln-hot, coming up. Mind your eyebrows."
- **Victory:** "Fired clean. No faces this time."
- **Wounded:** "Cracked, not shattered. Keep me out of rain."
- **Town:** "Nobody buys my pots. Fire sells better."
- **Boss:** "That face — I've pulled it from clay."
- **Low HP:** "Fire's guttering. Stoke me or lose me."

### 8. Dunstan Hale — Warrior, Ravenwatch
- **Combat:** "Shield up! Like Ravenwatch, only colder!"
- **Victory:** "Wait till you hear how I tell this one."
- **Wounded:** "Bailey winter never hit like that."
- **Town:** "One winter on that wall, nine years telling it."
- **Boss:** "Bigger than my story. I'll need a new one."
- **Low HP:** "Story's ending early. Someone rewrite it."

### 9. Ivo Silt — Necromancer, the fen
- **Combat:** "Fen rules: pole deep, don't look down."
- **Victory:** "Cargo delivered. Nobody ask where."
- **Wounded:** "Leaking. Boat or me, same problem."
- **Town:** "Roads ask questions. Water doesn't."
- **Boss:** "That one's cargo that never paid me."
- **Low HP:** "Going under. Throw a rope, not prayers."

### 10. Agnes Thorne — Archer, Thornwick
- **Combat:** "Name it, then I'll shoot it."
- **Victory:** "Fox, tax man, monster — all fall same."
- **Wounded:** "Geese bite worse. Mostly."
- **Town:** "Tax man's hat still missing. Good."
- **Boss:** "Big goose. Ugly goose. Shooting anyway."
- **Low HP:** "Honk for help, someone. I'm serious."

### 11. Pell Durn — Warrior, the ford
- **Combat:** "Stake's firm. Stand where the water's shallow."
- **Victory:** "Pulled another cart out. Metaphorically."
- **Wounded:** "Drowned-cart work hurts less than this."
- **Town:** "Ford's quiet. Debts aren't."
- **Boss:** "That'll need more than stakes to hold."
- **Low HP:** "Sinking. And I know sinking professionally."

### 12. Ysolde Marr — Mage, Ashbrook
- **Combat:** "Your figures lie. My fire doesn't."
- **Victory:** "Tallied. Burned. Balanced."
- **Wounded:** "Write it down: I bled for this price."
- **Town:** "Granary ash still follows me here."
- **Boss:** "That harvest was never going to be honest."
- **Low HP:** "Price was fixed. Dying wasn't included."

### 13. Tam Wick — Archer, Greywood
- **Combat:** "Deer move quieter. This'll be easy."
- **Victory:** "Skin it, sell it, eat first."
- **Wounded:** "Warden never shot back like that."
- **Town:** "Feed me before the honest warden finds us."
- **Boss:** "That's no deer. Still edible? Asking."
- **Low HP:** "Hungry and bleeding. Fix one, please."

### 14. Rook Sallow — Necromancer, Greywood
- **Combat:** "Shallow graves here. Watch your step."
- **Victory:** "Quiet now. As it should be."
- **Wounded:** "I've dug for less. Continue."
- **Town:** "Churchyard's slower than this place."
- **Boss:** "That grave was dug too shallow. Now we know."
- **Low HP:** "Don't dig mine yet. Too shallow anyway."

### 15. Edda Karg — Warrior, the kilns
- **Combat:** "Shoulders first. Arguments end early."
- **Victory:** "Hauled heavier. Barely noticed."
- **Wounded:** "Cracked firing hurt less. Keep going."
- **Town:** "Kilns owe me. Towns owe everyone."
- **Boss:** "Big load. I don't drop loads."
- **Low HP:** "Back's giving. Twelve years old again."

### 16. Silas Pence — Mage, Thornwick
- **Combat:** "Clause three: you burn now."
- **Victory:** "Contract fulfilled. Interest applies to survivors."
- **Wounded:** "That wasn't in the confiscated books."
- **Town:** "Spring debt's coming. Spend while I'm ahead."
- **Boss:** "That asset wasn't listed. Dangerous omission."
- **Low HP:** "My apprenticeship debt outlives me? Unacceptable."

### 17. Wren Hallow — Archer, the peat-cuts
- **Combat:** "Quick now — eel-quick, rabbit-quick."
- **Victory:** "Gone before they knew my name."
- **Wounded:** "Trapped, not caught. There's a difference."
- **Town:** "Use my real name here. It feels strange."
- **Boss:** "Husband was scarier. Barely. Shoot it."
- **Low HP:** "Don't let him hear I died here."

### 18. Berric Stone — Warrior, Ashbrook
- **Combat:** "Planted. Road doesn't move, neither do I."
- **Victory:** "That stretch held. Like my roadwork."
- **Wounded:** "Stone chips. Still stone."
- **Town:** "See that paving? Hasn't sunk. Mine."
- **Boss:** "That'll sink the whole road if it falls."
- **Low HP:** "Cracking at the base. Prop me up."

### 19. Odile Fenn — Necromancer, Ravenwatch
- **Combat:** "I washed worse than you. Proceed."
- **Victory:** "I'll remember what they carried. Discreetly."
- **Wounded:** "List that: one wound, no valuables lost."
- **Town:** "Questions with warrants travel fast. Move."
- **Boss:** "That one was buried with something. I listed it."
- **Low HP:** "Wash me gently if it comes to that."

### 20. Casper Lint — Archer, the fen
- **Combat:** "Mist practice paid off. Watch this."
- **Victory:** "Hit something that didn't shoot back. Progress."
- **Wounded:** "Reeds cut less. Winter hurts more."
- **Town:** "Summer prices, winter debts. Story of me."
- **Boss:** "That shot back once. I remember."
- **Low HP:** "Season's ending early for Casper."

### 21. Hulda Brask — Mage, Greywood
- **Combat:** "Slow fire. Wood first, then you."
- **Victory:** "Burned clean. Eyebrows intact, mostly."
- **Wounded:** "Charcoal pits taught me worse burns."
- **Town:** "Tax men never made charcoal. Remember that."
- **Boss:** "Big timber. Burns slow, falls hard."
- **Low HP:** "Patience burned out. So am I, nearly."

### 22. Fenwick's Nephew — Warrior, the ford
- **Combat:** "No name, no mercy. Convenient."
- **Victory:** "Pay coin. No names needed."
- **Wounded:** "Papers burned, blood's real enough."
- **Town:** "Half this road thinks I owe them."
- **Boss:** "That thing knows my name. Kill it first."
- **Low HP:** "Bury me nameless. Cheaper that way."

### 23. Maren Quist — Necromancer, Ashbrook
- **Combat:** "Bees are listening. Be gentle, be quick."
- **Victory:** "Hives will hum about this. Softly."
- **Wounded:** "Sting hurts less when it's mine."
- **Town:** "Honey won't sell where dead are counted."
- **Boss:** "That one's hive is empty inside."
- **Low HP:** "Tell the bees I was kind."

### 24. Aldo Pruitt — Archer, Ravenwatch
- **Combat:** "Eyes open! Dream later, shoot now!"
- **Victory:** "Saw it fall. Wasn't sleeping. Probably."
- **Wounded:** "Wake-up call. Unnecessarily sharp."
- **Town:** "No tower, just eyes for hire."
- **Boss:** "Saw that coming from my tower. Wish I hadn't."
- **Low HP:** "Fading like a good dream. Help."

## Verification

Counted in this file after writing (grep on the labelled lines): 24 mercenary headings (`### 1.` … `### 24.`) and 144 labelled bark lines in total — Combat: 24, Victory: 24, Wounded: 24, Town: 24, Boss: 24, Low HP: 24 (24 × 6 = 144).
