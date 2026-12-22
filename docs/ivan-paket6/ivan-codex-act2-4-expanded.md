# Thornvael — Codex entries, Acts 2–4, expanded: monsters, places, bosses, history (draft)

- Date: 2026-12-22
- HEAD: 9d1896a
- Done: all 48 monster entries from `ivan-codex-act2-4.md` kept with their names and original text, each expanded to six sentences; place sections added per act; a boss section added with honest status notes; a short history per act added without spoiling the ending. No numbers or stats in any entry.
- Missing: confirmed geography and history for most places (the reports name them; they rarely describe them), any confirmed lore for the three final enemies, placed encounters for Vesperion and Ashkarath, and verification that the codex UI has room for entries of this length.
- Awaiting decision: the 15 draft names (Act 3: 4, Act 4: 11) — keep, rename, or drop, checked against the enemy art sheets; whether Vesperion and Ashkarath are placed on their maps or honestly recorded as absent; the tuning of the Gorrathul fight, which the difficulty audit found off the scale of its act; and whether place and history entries unlock in the codex at all, and if so, when.
- Honest status: draft codex texts for approval only. Nothing is published, nothing is entered into the game, and no code, art, sprites, UI styles, or models were touched.
- Checked / sources: `ivan-codex-act2-4.md` read in full and expanded without contradiction — original entry text is preserved verbatim and extended, not rewritten. `ivan-enemies-act2.md`, `ivan-enemies-act3.md`, and `ivan-enemies-act4.md` read in full. `ivan-quest-texts-act2.md`, `ivan-quest-texts-act3.md`, and `ivan-quest-texts-act4.md` read by introductions and headings (main-stage and side-quest titles), not line by line. `ivan-difficulty-audit.md` read for the boss findings. Place names, town names, and stage titles below come only from those reports.
- Not checked: the game data itself in this pass (names from the data vs draft names are carried over from the original codex and its stated check against `public/data/monsters.json` at HEAD 9d1896a); whether the codex UI fits six sentences; and the enemy art sheets, against which the draft names still have to be compared.
- Grouping note, carried over: `monsters.json` has no `act` field. The grouping by act is thematic, by biome and subject, following `docs/MONSTER-BIOME-MATRIX.md` as named in the original task — it is not a field in the data, and the team may move entries between acts without changing the texts. The enemy art sheets for Acts 2–4 list some families that have no entry here and omit some that do; this expansion keeps the codex's 48 and does not silently reconcile the two lists.
- Names from the data: all of Act 2; in Act 3, Hollow King, Dread Knight, Cultist Warden, Frost Bell, Crowned Maw, Frosthorn Bruiser, Night Orchard, Rift Moth, Ironbark, Stormtree, Silt Colossus, and Flintback; in Act 4, Ash Weaver, Redglass Drake, Cinderhorn, Anvilmaw Smith, and Cinder Warder. Draft names, not in the data: the last four entries of Act 3 and the last eleven entries of Act 4, each marked in its heading.
- Style rule: English, five to six sentences per entry, no numbers or stats in the entries, no spoilers for the ending, the ledger metaphor used sparingly. The unknown is written as unknown; no new canonical facts are asserted, and every new name in this expansion is either taken from the reports above or marked as a draft.

## Monsters of Act 2 — desert and bog

### Dune Lurker
The dune lurker does not hide in the sand so much as belong to it, flat and patient under a skin of dust. Caravans learn its ground by the silence: no birds, no wind-blown grit, only a hollow where the dune should slope. When it rises, it rises already striking, and the argument is over before it begins. Walk the ridges, not the hollows, and let the sand keep its secrets. Look for sand that has settled too smoothly, with no track crossing it and no stone breaking its line. A thrown pebble costs nothing, and the hollow that answers it has told you all you need to know.

### Sand Raider
A sand raider fights the way the desert teaches: fast, close, and gone before the heat of the moment fades. Twin blades, wrapped face, feet that never seem to sink — everything about them is made for ground that betrays everyone else. They do not hold roads; they empty them, and charge the survivors for water. If you hear cloth snapping in a windless place, draw steel and face the sun. They respect a guarded camp and a watchful rear guard more than any banner or threat. Keep the baggage in the middle, keep the water under guard, and never let the column stretch beyond sight of itself.

### Dune Scarab
The dune scarab carries its storm under its shell, and you can hear it before you see it, a dry crackling like fat in a pan. It trundles through the ruins unbothered by heat that kills horses, feeding on whatever the sand has preserved. Strike it carelessly and the charge answers for it, leaping to the nearest blade. Ground your weapon, keep your distance, and let the beetle pass like weather. After rain that never quite reaches the ground, the crackling carries farther than seems fair. Follow the sound with your ears before you follow it with your feet, and choose the path that leaves the beetle its road.

### Scale Viper
The scale viper is the colour of old bronze and just as patient, coiled in shade that barely deserves the name. Its lunge covers more ground than a man would credit, and the venom does the slow work afterward, in the walking. Desert guides cut the head off and bury it apart from the body, out of habit older than explanation. Watch the shade of every stone, because the viper already is. Its shed skins turn up in dry wells and under flat stones, pale and whole, like a warning left on purpose. Where you find such a skin, assume the owner is near and merely waiting for the shade to move.

### Dune Beast
Dune beasts hunt the oases the way wolves hunt folds, in loose packs and with long memories for which wells are guarded. They leap rather than charge, coming down out of the glare where a shield is hard to raise in time. A beast that has tasted caravan mule will wait a season for the next caravan. Water is life in the desert, and the beasts have read that ledger too. At night the pack tests a camp by circling just beyond the firelight, patient as creditors. A steady watch and a fire kept high will usually persuade them that easier meat walks elsewhere.

### Maggot Swarm
Where something large has died in the wet ground, the maggot swarm arrives as a single pale appetite with no face to frighten. It does not bite so much as occupy, working into boots, wounds, and anything left still too long. Fire discourages it and dry ground starves it, but neither helps the man already down. In the bog, keep moving, and do not fall where the ground is soft and sweet-smelling. Smoke from a smouldering brand can buy a breathing space, though it will not clear ground already claimed. Drag the fallen clear before you tend them, however hard that order feels in the moment.

### Bog Dartblower
You will not see the bog dartblower; you will feel the dart, a sting so small it seems beneath notice, and that is the design. They hunt from the reeds in painted silence, letting the poison argue their case while they are already elsewhere. Chasing them through the marsh is how strong men drown in water that barely reaches the knee. Mark the reeds that move against the wind, and answer from dry ground. A shield raised toward the reeds is worth more than a sword swung at them. Move between firm tussocks, keep your head down, and let the darts spend themselves on wood and mud.

### Witch Doctor
The witch doctor is elder, healer, and executioner to the bog clans, and the three duties share one pair of hands. Their hexes do not blaze or roar; they settle, like damp into a joint, and worsen with every step you take. The clans leave offerings at the edge of the black water and ask for nothing aloud. Kill the doctor first if you must fight, and expect the bog itself to object. Offerings left at the black water are not to be touched, counted, or joked about within earshot of the reeds. Whatever bargain the clans have made there, a stranger gains nothing by testing its terms.

### Lantern Eel
The lantern eel drifts in the bog channels with a cold light along its spine, beautiful in the way deep water is beautiful. The light is not a lure for men but a warning to everything else, and the wise take it as such. When it strikes, the arc jumps from water to armour faster than thought, and the channel steams. Cross where the current runs clear, and never where the lights gather. Fishermen who know the channels read the lights the way landsmen read weather signs. A light that holds still is a danger marked; a light that begins to move is a danger arriving.

### Bog Leech
The bog leech does not chase, does not threaten, and does not need to; the marsh delivers its meals ankle-deep and unaware. It fastens without pain and feeds without haste, and men have marched a day before noticing the weight of what they carried. Salt, ash, or a heated blade will persuade it to let go. Check your legs at every rest, the way you check your purse in a strange town. The bite itches only after the feeding is done, which is the marsh's idea of a joke. Ash from the campfire, rubbed in before the crossing, is an old precaution and a cheap one.

### Salt Crab
The salt crab wears the shore on its back, a crust of brine and shell that turns blades the way a door turns weather. It guards the salt pans and tide pools with a sideways patience, claws raised like a toll-keeper demanding payment. Flip it, and the pale belly is as soft as any creature's pride. Fight it on dry sand if you can, because in the shallows it is never truly alone. Its shed shells litter the pans like broken crockery, and the gulls keep a respectful distance from the living article. A crab that raises its claws and stops advancing is not retreating; it is choosing its ground.

### Storm Kite
The storm kite rides the hot winds above the dunes and answers thunder before it sounds, wings crackling at the edges. It stoops not to claw but to discharge, and a man in mail makes a fine place for lightning to land. Shepherds watch for its shadow and bring the flock under stone, whatever the sky promises. When the air tastes of copper, get low, get apart, and put the steel away. It nests where the wind is worst, on crags no climber would choose, and the eyrie is best left to its owner. Fallen feathers crackle when handled and are prized by some, which tells you more about people than about the bird.

### Basalt Brute
The basalt brute is a cliff that decided to walk, black stone over old muscle, slow the way a siege is slow. Walls mean little to it and gates mean less, which is why ruined towns in its country are built wide and low. It does not hate you; hatred would require noticing you, and mostly it notices obstacles. Be somewhere else when it arrives, or be the reason it stops, and bring help for the second choice. Old roads in its country bend around places where it likes to rest, and the bends outlast the reasons given for them. If the ground trembles in a steady rhythm, the argument about which way to run is already settled.

### Crypt Embalmer
The crypt embalmer still tends the dead of a kingdom that forgot to finish dying, wrapping, salting, and whispering the old names. What it has prepared, it can wake, and a tomb with an embalmer in it is a barracks that merely looks quiet. Its own wrappings are older than the dynasty it serves, and it does not hurry for the living. Burn the prepared dead before you face their keeper, or face them both. The smell of its work reaches you before the tomb does: salt, resin, and linen kept too long in the dark. Leave grave goods where they lie, for the embalmer keeps an inventory no thief has ever audited.

### Ruin Mite
Ruin mites live in the seams of fallen places, in mortar dust and broken tile, and they come out in a rustling tide when the stones are disturbed. Alone, a mite is a nuisance with teeth; together, they are a reason to abandon a doorway. They fear open sky and dry wind, which is why ruins keep their secrets so well. Shake out your cloak before you sleep, and do not sleep in the ruins. Their rustling stops all at once when a larger predator passes, and that sudden quiet is its own warning. Sweep the doorway with a brand before you enter, and mind where the dust has been disturbed.

### Glasswing
The glasswing is almost not there at all: a shimmer, a wingbeat, a cut appearing where no blade passed. It skims the bright air over salt and sand, too swift to follow and too fragile to forgive a solid hit. Hunters hang nets of fine cord across the passes and collect the wings for charms against fever. If the air starts cutting you, stop swinging at it and wait for the shimmer to commit. At dusk the wings catch what light remains and give the creature away for a heartbeat at a time. A cloak held wide and still will sometimes do what a sword cannot, and end the shimmering altogether.

## Places of Act 2

### Redmarsh Outpost
Redmarsh is the name the road gives to the outpost and to the country around it, and the reports do not always separate them. What is known is narrow: a town stands there, caravans and furnace winds belong to its briefing, and the border country begins beyond it. Whether the outpost guards the desert, the marsh, or the road between them is left unclear by the accounts at hand. That uncertainty is worth keeping, because a codex that guesses at a garrison's purpose will guess at other things too. Until the team settles the geography, Redmarsh should be read as a threshold rather than a map. Travellers pass through it; the country beyond decides what happens next.

### Redmarsh Desert
The desert of Redmarsh is named in the biome reports alongside oasis and marsh, kinds of country sharing an act and a hard road. Dunes, salt, basalt, and ruins belong to its entries, and the creatures of the sand keep their own counsel about all of them. How far the desert reaches, and where it yields to wet ground, is not settled in the material this codex was built from. Caravan habits are clearer than borders: walk the ridges, guard the water, and respect the shade of every stone. The desert does not need to be mapped in the codex to be respected on the road. What is unknown here is the shape of the land, not the danger of crossing it carelessly.

### Lush Oasis
The oasis country is named as a biome of this act, and almost nothing else about it is confirmed in the reports used here. That it is lush is in the name; where it lies, who holds it, and what water it promises are not established facts for this draft. Dune beasts are said to hunt oases and remember which wells are guarded, which suggests the water is worth guarding. Beyond that suggestion, the codex should not invent palms, shrines, or rulers for a place it cannot yet describe honestly. Treat the oasis as a rumour with a name until the team confirms what stands there. In dry country, a rumour of water is still a thing men will kill for, which is reason enough to record it carefully.

### Marsh Bog
The marsh bog is the wet counterpart to the desert, named in the same biome reports and home to the dartblowers, the witch doctors, and the lights in the channels. Black water, reeds, and soft ground that swallows the unwary are the details the entries agree on. The clans of the bog, their offerings, and their boundaries are described only through the creatures and keepers who enforce them. No capital, road, or ruler of the marsh is confirmed in the material behind this draft, and none is invented here. Keep moving, keep to firm ground, and check your legs at every rest. The bog's geography may be unknown, but its rules are not.

### Fork of Spears
The Fork of Spears is named as the closing ground of this act's main road, the place the campaign titles arrive at last. What the fork is — a crossing, a battlefield, a pass, or something older wearing a soldier's name — is not settled in the reports behind this codex. Its association with the act's final enemy is recorded in the boss section, with the honest state of that fight noted there. Beyond the name and its place at the end of the road, this draft claims nothing about its stones or its history. A name like that was earned somehow, and the earning is part of what remains unknown. The codex leaves the fork unadorned until the team says what stands there.

## History of the Act — the Redmarsh road

The chronicle of this act, as far as the campaign titles tell it, begins at a border and ends at a fork, with the country in between refusing to be only desert or only marsh. Passes are forced, scouts are scattered and gathered, and an outpost palisade is held while a wardstone ruptures somewhere along the road. Convoys move through the mire, granaries are raided, a hexer's hollow is entered, and a deep quarry and a lean garrison mark the road's harder miles. A fleeing column suggests that not every stage of the march is an advance, and the codex does not pretend otherwise. What the wardstone was holding, and what its breaking loosened, is not explained in the material behind this draft. The act closes at the Fork of Spears, and what is settled there belongs to the boss section and to the playing.

## Monsters of Act 3 — citadel, coast, and cold

### Hollow King
The hollow king still holds court in the cold halls, and the court still attends, because habit outlives the heart that made it. His crown is real, his throne is real, and the man between them is mostly ceremony and frost. Those who kneel are not spared; they are filed, like petitions nobody will read. Do not accept his hospitality, his titles, or his silence, for all three are the same trap. Petitioners who enter his hall are remembered by the hall, if by nothing else, and the cold follows them home. Speak no oath there, accept no gift there, and leave by the door you entered, whatever other doors appear.

### Dread Knight
The dread knight does not ride at the head of anything; things simply clear a path, the way water clears for a falling stone. Black plate, a heavier tread than the armour accounts for, and a sword that seems to arrive before the arm does. Garrisons that have faced one speak of the cold first and the fighting second. Hold the gate if you must, but do not duel it for honour, because honour is not what it collects. Horses smell it before men see it and will not be ridden toward that smell for love or spur. If the road ahead empties of birdsong and traffic alike, believe the road and take another.

### Cultist Warden
The cultist warden keeps the deep vaults and the rites that seal them, and keeps both with the same unblinking care. Their chanting steadies the things below and unsettles the things above, which is precisely the arrangement intended. A warden does not flee a lost fight; the vault is the fight, and they are its lock. Silence the chanting early, or learn what it was holding shut. The vault doors it guards are sealed from its side, which tells you where the wardens expect the danger to come from. Interrupt the rite and be ready for whatever the rite was politely asking to stay asleep.

### Frost Bell
The frost bell hangs where no tower stands, turning slowly in air that has forgotten how to move. Its tolling is felt in the teeth before it is heard, and each note takes a little warmth out of the world nearby. Travellers in the high cold navigate by avoiding its sound, the way sailors avoid a reef. If your breath starts freezing on your lips, you are already inside the parish it serves. Ice forms on the bell's rim in patterns that melt and reform without any hand touching them. Cover your ears if you must pass, but understand that the tolling is not only a sound.

### Crowned Maw
The crowned maw earned its crown the honest way, by eating everything that disputed it, and the pack remembers. It hunts the cold margins in silence, antlered head low, letting lesser beasts drive prey toward the jaws that matter. Hunters who take its pelt are honoured; hunters who merely wound it are mourned. When the pack goes quiet, look for the crown, because the crown is looking for you. Its territory is marked by bones arranged with a care that lesser beasts never learn. Fresh kills left untouched in its country are not generosity; they are a boundary being explained.

### Frosthorn Bruiser
The frosthorn bruiser comes down from the white heights when hunger outweighs caution, which in hard winters is often. Horns rimed with ice, hide like a frozen door, and a temper that treats fences, carts, and heroes as the same category of problem. It does not stalk or scheme; it arrives, and the village rearranges itself around the fact. Give it the road, the yard, and if necessary the barn, but never a corner to back into. In deep snow it breaks paths that whole villages then use, which earns it a grudging gratitude in lean months. Gratitude, however, is not familiarity, and no one who values their ribs approaches it with feed in hand.

### Night Orchard
The night orchard grows where the citadel's shadow falls longest, black trees bearing pale fruit that ripens only in darkness. Its wardens are the trees themselves, weaving gloom between the rows until paths stop agreeing with memory. The fruit is said to grant dreams of the dead, which is why the living keep picking it. Enter with a rope, a companion, and a reason, and leave before the orchard notices the theft. Fallen fruit should be left where it drops, however sweet the smell and however hungry the road has made you. The orchard counts its harvest in its own way, and it does not accept excuses at the gate.

### Rift Moth
The rift moth comes through where the world is thin, dusted with a light that does not belong to any sky here. It feeds on warmth, memory, and the small magics men carry in their heads, and it feeds without malice, which makes it worse. Lamps gutter as it passes and spells come apart like wet paper. Keep your thoughts plain and your fire covered until the wings have gone elsewhere. Scholars who study the thin places keep their notes in plain language and their lamps shuttered, and still lose pages. If a memory suddenly feels borrowed, stop, sit down, and wait for the wings to pass.

### Ironbark
Ironbark is a tree the way a fortress is a house: technically, and with consequences. Bark like hammered plate, roots through old foundations, and a patience measured in sieges rather than seasons. The citadel's wardens plant their banners in its shade and do not explain to whom the shade belongs. Axes are an insult here; bring fire, time, or a better plan. Birds nest in its upper branches and are never troubled there, which the wardens cite as proof of its favour. Proof or not, the ground beneath is littered with the axes of men who tested the question differently.

### Stormtree
The stormtree stands alone on the high ground and gathers weather the way a miser gathers coin, grudgingly and then all at once. Lightning walks its branches on clear days, and the ground beneath is glassed and black in a wide ring. Nothing nests in it, nothing shelters under it, and shepherds count their flocks from a respectful distance. When its leaves begin to hum, the storm has already chosen where to spend itself. Glass beads from its lightning are gathered by the bold and sold as charms, though no charm has yet argued with the tree. Camp far enough away that its shadow never touches your fire, whatever the hour.

### Silt Colossus
The silt colossus rises from the harbour mud when the citadel's bells ring wrong, river-silt and old masonry given a guardian's shape. It does not pursue and it does not parley; it occupies the gate, the channel, the one place you needed to pass. Armies have waited for it to settle back into the mud, and waiting has usually been the winning move. If you must pass, pass quickly, and do not strike the bells. Harbour folk read the mud for its footprints the way farmers read clouds, and plan their work around what they find. A channel it has occupied is closed until it decides otherwise, and no toll, bribe, or banner changes that.

### Flintback
The flintback carries its armour in plates of living stone, grey as a quarry face and about as easy to argue with. It holds the front of any fight it joins, not from courage but from architecture: there is simply less of it to hurt from the front. Miners swear its plates strike sparks when it shakes off rain. Work around it, work under it, but do not spend your best steel on the part built to receive it. Its plates grow back scarred and darker, so an old flintback carries its battles where everyone can read them. Strike for the joints and the soft ground behind the forelegs, and keep your footing when it shakes.

### Brinebound Acolyte *(draft name — not in the data)*
The brinebound acolyte tends the drowned shrines along the coast, where the offerings are salt, rope, and things the sea returned. Their robes never dry and their prayers are timed to the tide, which answers often enough to keep the faith. They are gentle with shipwrecked men and ruthless with looters of the wrecks. Take nothing from a drowned shrine unless you are prepared to be entered in its accounts. Shipwrecked sailors are fed, dried, and questioned gently about what the sea took and what it gave back. Answer honestly, for the acolytes compare accounts the way harbourmasters compare manifests.

### Saltspire Sentinel *(draft name — not in the data)*
The saltspire sentinel stands where the coast road narrows between cliff and water, a figure crusted white from helm to heel. Whether it was posted there or grew there, the toll it demands is the same: passage, paid in patience or in blood. Gulls nest in its pauldrons and it does not stir for them, only for armed men. Bow, state your business plainly, and do not draw steel on the narrow ground. Travellers leave small offerings at its feet, not from worship but from a wish to be remembered kindly. The offerings are never taken and never scattered, which is answer enough for most who pass.

### Drowned Standard-Bearer *(draft name — not in the data)*
The drowned standard-bearer still marches the shore road under a banner the sea has eaten to ribbons. It carries the colours of a company that went down with its ship and never received the order to stand down. Soldiers who meet it salute before they think, and some fall in behind it before they think again. Let it pass, colours and all, and do not answer if it calls the roll. Its route follows roads that no longer reach the harbours they were built for, and it walks them in all weather. If you hear a drum where no company marches, step off the road and let the silence go by.

### Gull-Maw Scavenger *(draft name — not in the data)*
The gull-maw scavenger works the tideline after storms and battles with the same cheerful industry. Wings too broad, beak too deep, and a gullet that accepts armour buckles, fingers, and other small mistakes. Fisherfolk drive them off with nets and curses and lose the argument whenever the catch is poor. Guard your wounded, guard your supplies, and never leave a corpse unburied near the shore. A carcass stripped by gull-maws is stripped thoroughly, down to buckles, buttons, and the stories told about the dead. Bury your fallen deep or burn them well, and do not leave the choice to the tideline.

## Places of Act 3

### Oakhaven
Oakhaven is the coastal town of this act, set beneath ironwood groves above the Western Sea in the words of its own briefing. Refugees, armoured caravels, and an evacuation being marshalled are the confirmed furniture of the place. Who truly commands there, and whether the harbour or the town matters more to the road ahead, the reports leave tangled. That tangle is recorded here rather than smoothed away, because later entries depend on which Oakhaven the player actually meets. What is clear is the direction of travel: people are being gathered, ships are being readied, and the coast is not expected to hold forever. A town preparing to leave is a different place from a town preparing to fight, and Oakhaven seems to be both.

### Sunken Citadel
The Sunken Citadel is named among the defining places of this act, alongside the Burning Harbor, in the design notes the reports cite. A citadel that has sunk invites invention, and this draft resists it: what sank, how far, and what still holds court or vault below are not confirmed here. The cold halls, deep vaults, and drowned shrines of the monster entries belong to this act's country without a settled address. Assigning each of them to the citadel would be tidier than the evidence allows. What can be said is that the road passes through it and the campaign names it as a stage that matters. The rest is water over stone, and the codex leaves it covered.

### Burning Harbor
The Burning Harbor closes the list of this act's main stages, and its name is nearly all that this draft can honestly repeat. Harbours, fire-ships, pitch, drydocks, and unfinished ships fill the side roads of the act, which suggests a port preparing for a burning it hopes to choose. Whether the harbour burns, is burned, or merely threatens to is an outcome this codex does not spoil and does not know. The reports behind this draft audit texts and titles, not endings. So the entry records the name, the preparations around it, and the uncertainty at its centre. A harbour named for fire is a promise the story has made; how it is kept belongs to the playing, not the codex.

### Riverlock Crossing
The Riverlock Crossing is named as a stage of this act's road, and locks, sluices, chains, and bridge-wardens gather in the titles around it. A crossing that can be locked is a crossing someone intends to hold, tax, or deny. Who holds it, what river it commands, and what passes through it in peacetime are not established in the material used here. The codex therefore records the function implied by the name and leaves the rest to be confirmed. Rivers in wartime are roads that flow, and a lock on such a road is a gate with water for walls. Expect tolls, expect guards, and expect the far bank to be watched.

### Ancient Crypt
The ancient crypt is named as a biome in the monster reports for this act's country, a place of embalmers, prepared dead, and older dynasties. Whether it is one tomb, a field of tombs, or the undercroft of somewhere grander is not settled in the material behind this draft. Its keepers tend the dead of a kingdom that forgot to finish dying, and that sentence is as much history as the codex can honestly offer. Inventing kings, dates, or treasures for the crypt would fill the page and empty it of trust. What is known is practical: what has been prepared there can be woken. Enter accordingly, and leave the grave goods where they lie.

## History of the Act — the coastal evacuation

This act opens with a pledge at Oakhaven, where refugees are marshalled and caravels armoured for an evacuation the town briefing states plainly. Cinder wards, sundered ranks, and a field infirmary follow, the titles of an army learning the cost of the coast it is defending. The road then goes down into the Sunken Citadel, out through a rescue and a starved bastion, and across the Riverlock Crossing. An elder juggernaut, a high-stakes gambit, and clashing banners carry the march toward the Burning Harbor. Which of these stages are victories, and which are merely survivals, the titles do not say and this codex does not guess. The harbour's fire is where the act's road ends, and its outcome is left unspoiled.

## Monsters of Act 4 — lava and ash

### Ash Weaver
The ash weaver works at the edge of the burning fields, drawing grey threads out of the air and knotting them into curses. What it weaves does not burn you at once; it settles on the skin and smoulders, waiting for effort, fear, or running. The ash-folk leave it spindlefuls of their own hair and ask for nothing in return. Cut the threads early if you can see them, and do not let it finish a pattern with your name in it. Its unfinished work hangs in the air like grey cobweb and should be brushed away with a gloved hand, never a bare one. Where the threads are thickest, the weaver is near, and the pattern is nearly done.

### Redglass Drake
The redglass drake nests in the highland vents where the rock runs molten and cools into blades of dark red glass. Its scales catch the light like a forge door opening, and its breath is the reason the passes are marked with warning cairns. It hunts by glare and heat-shimmer, stooping out of a sky too bright to watch. Travel the high passes at dawn, in shadow, and never in a line that looks like a meal. Shed scales from its nesting vents are gathered at great risk and set into hilts by smiths who charge accordingly. The cairns along the passes are not decoration, and the newest ones deserve the closest reading.

### Cinderhorn
The cinderhorn is horn, hide, and furnace, a great beast that breathes through cracks in its own armour and glows when it angers. Herds of lesser things follow it for the warmth and scatter when the warmth turns on them. Old ash-herders say it remembers every brand ever put to its kin, which is why they no longer try. Stand upwind, stand apart, and let its temper spend itself on stone. Its breath fogs the cold air even in summer, and the fog smells of iron and old fires. Herds that follow it grow bold around its warmth and vanish quickly when the warmth turns.

### Anvilmaw Smith
The anvilmaw smith works a forge no one built, in the heart of the cinderfields, hammering shapes that are not quite weapons and not quite tools. Its jaw is the anvil, its breath the bellows, and its patience the patience of a craftsman interrupted. What it finishes, it sets aside in rows, as if awaiting collection by an army that has not arrived. Do not touch the finished work, and do not ask who it is for. The ringing of its work carries across the cinderfields and is used by travellers to judge distance and direction. Follow the sound if you are lost, but stop well short of the forge it comes from.

### Cinder Warder
The cinder warder keeps the wards along the ash roads, redrawing them in soot and salt where the heat has blurred the lines. Its hexes are boundary-marks given teeth, and crossing one uninvited is a debt the road collects itself. Travellers who respect the marks pass unnoticed; those who mock them are remembered by the ground. Step where the warders step, and leave their lines exactly as you found them. A ward line broken by wind or beast is redrawn before nightfall, and the warder knows every break by heart. If you must cross, cross at the worn places where the road itself crosses, and nowhere else.

### Slag Hound *(draft name — not in the data)*
The slag hound runs the cooled lava fields on feet of black glass, leaving prints that smoke after it has gone. It hunts by the smell of unburned things, which in the ash country means you, your pack, and your water skin. Packs of them den in the slag heaps and come out at dusk, when the ground ticks as it cools. Cross the fields by daylight, and never camp where the stones are still warm. Their dens are marked by bones fused into the slag, pale shapes in black stone. A hound that has your scent will test the wind all evening, so choose camp with that patience in mind.

### Ember Widow *(draft name — not in the data)*
The ember widow spins her webs across the vent shafts, where the rising heat keeps them taut and faintly glowing. Her silk does not merely hold; it brands, and struggling only writes the burn deeper. Miners who work the vents carry shears of cold iron and a strict rule about looking up. If the air above you starts to shimmer in threads, back out the way you came. Old webs, long abandoned, still glow faintly when the vent breathes through them. A web that brightens as you watch is not abandoned, whatever the miners' maps may claim.

### Ashfall Revenant *(draft name — not in the data)*
The ashfall revenant walks where the ash falls thickest, a figure grey on grey, leaving no prints the next fall does not erase. It was someone the burning took without ceremony, and it repeats its last road with the patience of weather. Those who follow it hoping for guidance are found sitting down in the drifts, quite calm, quite cold. Do not follow figures in the ashfall, however familiar the walk. It never speaks, never beckons, and never hurries, which makes it harder to refuse than any ghost with a grievance. Turn your face from it, keep to your own road, and count your companions aloud until the ash thins.

### Furnace Acolyte *(draft name — not in the data)*
The furnace acolyte serves the great vents the way temple servants serve an altar, feeding them offerings and reading the smoke for omens. Their hands are scarred in patterns they consider scripture, and their chants keep the lesser fires mannerly. They will guide travellers through the ash country for a price paid in advance and in full. Pay it, keep to the path they walk, and do not improvise near open flame. Their guidance is honestly given and their prices are honestly kept, which is more than the ash country usually offers. What they will not do is explain the offerings, and asking again is remembered.

### Obsidian Sentinel *(draft name — not in the data)*
The obsidian sentinel stands at the passes where the lava cooled mid-flow, black glass from crown to plinth. It does not move for weather, beasts, or armies, only for those who cross its ground carrying open fire. The ash roads are full of its earlier judgements, fused shapes the guides do not discuss. Bank your lanterns, sheath your burning blades, and pass it like a guest in a strict house. Rain runs off it in black threads and pools at its plinth without ever seeming to wet the stone. Guides lower their voices near it from habit, and the habit is worth copying.

### Pyre Moth *(draft name — not in the data)*
The pyre moth is drawn to every flame in the ash country, and unlike lesser moths, it survives the meeting. Its wings carry the fire away in bright dust, seeding new blazes in dry grass, old timber, and unattended packs. Watchmen curse it by name and keep their lanterns shuttered on still nights. If sparks begin drifting against the wind, something with wings is carrying them. A moth in a storehouse can undo a season of careful stacking, which is why watchmen keep water by every door. Catch the drifting sparks early, while they are still only sparks.

### Cinder Wraith *(draft name — not in the data)*
The cinder wraith is what remains when a burning is interrupted: smoke with a grievance, heat with a memory. It drifts through ruined hearths and half-burned halls, finishing fires that were put out too soon. Water angers it and cold disperses it, but neither settles the account it thinks it is owed. Finish what you burn in the ash country, or expect it to come and finish it for you. Hearths it has visited are found warm on cold mornings, with the ash arranged as if someone had been tending them. Scatter that ash, douse it thoroughly, and do not light the next fire in the same place.

### Sootbound Brute *(draft name — not in the data)*
The sootbound brute hauls itself out of the ash pits black from crown to heel, coughing cinders and looking for something to break. It is not clever and does not need to be; the ash country provides it with weight, reach, and a temper like a banked fire. Caravans scatter caltrops of cold iron and pray for rain that rarely comes. Give it room, give it a target that is not you, and do not stand downhill of it. It shakes itself when it rises and the soot comes off in a cloud that blinds everything nearby, including, briefly, itself. That brief moment is the safest one you will be offered, and it does not last.

### Glassfire Serpent *(draft name — not in the data)*
The glassfire serpent slides through the molten channels as other snakes slide through grass, its scales running clear and bright with the heat. On cooling rock it leaves a trail of black glass that cuts boots and betrays its path to anyone who reads ground. It strikes at movement and warmth together, which makes a running man a clear sentence. Freeze when it lifts its head, and let the channel carry it past. Old trails of its glass are prized by trackers as landmarks and cursed by everyone who has to cross them barefoot. Where the glass is still warm, the serpent has passed recently and may not have passed far.

### Charred Herald *(draft name — not in the data)*
The charred herald appears before eruptions and ash-storms, standing on high ground with a voice like a door closing in a burning house. What it announces is never comfort, but it is always accurate, and the ash-folk have learned to listen and move. It does not threaten, bargain, or repeat itself for latecomers. When the herald speaks, do not argue with the message; leave. Ash-folk keep a packed bag by the door for the herald's sake and mock those who do not. The mockery stops, every time, on the day the voice is heard from the high ground.

### Lava Leech *(draft name — not in the data)*
The lava leech clings to the warm rocks at the edge of the flows, a dark ribbon waiting for anything living to pass within reach. It does not drink blood so much as heat, and a man it fastens on grows cold from the inside while his skin blisters. Cold iron and colder water persuade it to let go, if applied before the shaking starts. Check the warm stones before you sit, and never rest where the rock steams. Boots left by the flows overnight are found cold and stiff, drained of a warmth no one knew leather kept. Shake out your gear before you shoulder it, and check the stones again before you sit.

## Places of Act 4

### Highcrest Citadel
Highcrest Citadel is the town of this act in the reports, the place the road returns to while the siege country burns around it. Its other name in the data belongs to a camp, and the gap between camp and citadel is exactly the kind of thing this codex should not paper over. What is confirmed is its role: a stronghold, a mustering point, and the last address of the campaign's long road. Its rulers, walls, and stores are not described in the material used here, and none are invented. A citadel at the end of an ash road is a statement before it is a building. Whether the statement is defiance or desperation is left for the playing to decide.

### Volcanic Wastes
The volcanic wastes are the named biome of this act's burning country, where lava, ash, vents, and cinderfields set the terms of travel. The monster entries of this act belong to that country: weavers, drakes, warders, and smiths at forges no one built. Where the wastes begin, what they were before they burned, and who drew the wards along their roads are not established in the reports behind this draft. The ash-folk, herders, miners, and acolytes of the entries live by rules the land enforces without appeal. Bank your lanterns where the sentinels stand, and step where the warders step. The wastes are unknown in their history and entirely known in their temper.

### Outer Rampart
The outer rampart is named as a stage of this act's siege road, a wall the campaign titles climb toward. A rampart implies a fortress behind it and an enemy in front of it, and the reports confirm the siege without settling whose wall it finally is. Breaches, mortar, glacis, and sallyports fill the surrounding titles, which is the vocabulary of a wall being tested. This draft does not assign the rampart a builder, a banner, or a fate. What can be recorded is its place in the approach: not the last wall, and not the outermost. Men die on outer works so that inner ones can be argued about later, and the codex notes that without ornament.

### Three-Roads
Three-Roads is named in the siege titles and signal-horn errands of this act, a meeting of roads important enough to fight over and to watch. Which roads meet there, where they run, and who held the watch before the siege are not confirmed in the material used here. Crossroads in wartime are never merely geography; they are choices made visible, and armies gather where choices narrow. The codex records the name and the contention around it, and leaves the map unfinished. That restraint is deliberate, because a wrong road drawn confidently is worse than a blank. Until the team settles the ground, Three-Roads stands as a name men signal from and bleed for.

### The Threshold
The threshold is named in this act's titles as a choice, a set of steles, anchor seals, and wardens who keep its marks. What lies across it, what the seals hold, and what the choice costs are matters this codex neither knows nor spoils. Thresholds in the ash country are boundaries with teeth, as the cinder warders' entries already warn. Beyond that warning, this draft claims nothing about the door, the far side, or the price of opening either. An honest blank is better than a decorated guess at the exact place where the story turns. The entry therefore ends where the knowledge ends, at the line itself.

## History of the Act — the siege road

The final act's titles describe a march into the heartland, past shattered beacons, to a besieged wall and the flight of a named man whose story this codex does not summarise. A twofold assault, a gauntlet of iron, the outer rampart, and the siege of Three-Roads mark an approach made wall by wall and road by road. Then the titles turn from siegecraft to a threshold and a choice, and there this history deliberately stops. What is chosen, what is crowned, and what is reckoned are the ending's business, not the codex's. The reports behind this draft audit the texts of these stages without settling their outcomes for the reader. So the chronicle records the approach and leaves the arrival to those who play it.

## Bosses and final enemies

Editorial note, not codex text: the three names below are the act-final enemies named in the difficulty audit. Their status lines are part of this draft's honesty, not part of the in-world text; if the team prefers, the status lines can live in the task report instead of the codex file. No lore is asserted for any of them beyond what the reports confirm.

### Gorrathul
*Act 2 final enemy, placed at the closing stage of the act. Honest note: the difficulty audit found this fight far beyond the scale of the enemies around it, and its tuning is awaiting a team decision; no numbers are given here.*

Gorrathul is the name the records give to the final enemy of the Redmarsh road, met where the act's campaign closes. Beyond the name and the meeting place, the material behind this codex describes almost nothing that can be repeated honestly. No origin, no title, no account of its shape or speech is confirmed in the reports used here, and none is invented to fill the page. What the audit of the fight establishes is a matter of scale rather than story, and it is noted above this entry rather than dressed as lore. A codex that cannot describe a thing should say so plainly, especially about the thing at the end of the road. Until the team settles both the fight and the fiction, Gorrathul stands in these pages as a name, a place, and a warning.

### Vesperion
*Named as the Act 3 final enemy in the data. Honest note: the difficulty audit found no placed unit with this name on the Act 3 map and no trigger that summons it, so no encounter can be described from the current build.*

Vesperion is a name in the records of this act, attached to a final enemy that the current maps do not contain. That absence is the most important fact this entry can offer, and it is stated above rather than hidden in atmosphere. No appearance, lair, rite, or grievance for Vesperion is confirmed in the material behind this draft. Inventing a court of bells or a drowned choir for it would be easy, and would be exactly the kind of canon this codex refuses to counterfeit. If the team places the encounter, this entry should be rewritten from what players can actually meet. Until then, Vesperion is a name awaiting its ground, and the codex leaves the page mostly blank on purpose.

### Ashkarath
*Named as the Act 4 final enemy in the data. Honest note: the difficulty audit found no placed unit with this name on the Act 4 map and no trigger that summons it, so no encounter can be described from the current build.*

Ashkarath is the name the data reserves for the final enemy of the ash country, and the current maps, by the audit's account, do not place it anywhere a player can reach. Everything else a codex would normally say — shape, seat, servants, and the terms of the meeting — is unconfirmed in the material behind this draft. The ash country has heralds, warders, and weavers enough to tempt a writer into furnishing a throne for the name. This entry declines the temptation, because a furnished throne would become a promise the game has not made. If the encounter is placed and tuned, the entry can be written from evidence. Until then, Ashkarath remains a name at the end of a road that does not yet arrive there.

## Counts

- Monsters: Act 2 — 16 entries, none draft; Act 3 — 16 entries, 12 from the data and 4 draft names; Act 4 — 16 entries, 5 from the data and 11 draft names. Total 48, of which 33 from the data and 15 draft.
- Places: Act 2 — 5 (Redmarsh Outpost, Redmarsh Desert, Lush Oasis, Marsh Bog, Fork of Spears); Act 3 — 5 (Oakhaven, Sunken Citadel, Burning Harbor, Riverlock Crossing, Ancient Crypt); Act 4 — 5 (Highcrest Citadel, Volcanic Wastes, Outer Rampart, Three-Roads, The Threshold). Total 15.
- History: 3 entries, one per act, ending before any finale outcome.
- Bosses and final enemies: 3 entries (Gorrathul, Vesperion, Ashkarath), each with an honest status line.
- Grand total: 69 entries.

## Missing / awaiting decision

- Draft names (15): keep, rename, or drop after comparison with the Act 2–4 enemy art sheets; the sheets also list families with no codex entry here, which this expansion did not add.
- Vesperion and Ashkarath: place them on their act maps (with tuning) or record Acts 3 and 4 as having no placed final boss; either way, their codex entries need rewriting from a real encounter before use.
- Gorrathul: tuning decision per the difficulty audit; the entry asserts no lore until the team supplies or approves some.
- Places and history: confirm or correct the geography and chronology, which the source reports name but rarely describe; decide whether these sections unlock in the codex and at what point.
- Codex UI capacity for six-sentence entries: not verified.
