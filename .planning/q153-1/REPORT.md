# Q153.1 — Опис на важните NPC без роля (2026-12-17)

Метод: преброяване от данните днес — `public/data/content/field-npcs.json`
и NPC записите в световните карти `src/worlds/act{1..4}-world.map.json`
(четене за одит; без редакции). „Роля" = поле `role` и/или титулна/
професионална дума в показваното име.

## Field NPCs (`field-npcs.json`): 46 общо, 0 без `role`

По актове: Act I — 13, Act II — 11, Act III — 11, Act IV — 11.
Всеки има непусто `role` поле (gate-sentry, tax-clerk, guide, …).
Имена с професия/титла в самото име: почти всички (Watchman Joren,
Clerk Oswin, Peat-Cutter Mara, Runner Talia, Sawyer Dobb, …).
Епитетни имена без професия (2): Kaelo the Free (Act III),
Vex the Ash-Runner (Act IV).

## Градски NPC в световните карти: 85 записа, без `role` поле

Act I — 31: Reeve Marlow, Edda the Miller, North Gate Watchman,
North Gate Pikeman, East Gate Watchman, East Gate Lookout,
Market Tanner, Cooper Apprentice, Academy Scribe, Smithy
Bellows-Boy, Granary Carter, Orlen the Grave-Tender, Stable Hound,
Dockside Fisher, Sergeant-at-Arms Garrick, Widow Marta, Master
Hobb, Old Fenwick, Clerk Oswin, Peat-Cutter Mara, Watchman Joren,
Runner Talia, Sawyer Dobb, Surveyor Hal, Foreman Durn,
Ferryman Garren, Peddler Merrin, Corporal Vane, Mother Tilda,
Brother Aldous, Tinker Pip.

Act II — 23: Quartermaster Bram, Cask-Master Tull, Chronicler
Zahra, North Gate Salt-Guard, North Gate Lookout, East Gate
Caravan-Sentry, East Gate Dune-Slinger, Caravan Drover, Cistern
Water-Bearer, Salt-Scale Apprentice, Outpost Outrider, Mule-Train
Handler, Warden Hale, Miner Tomas, Alkali Drover Yannic, Surveyor
Nira, Cistern Guard Ovric, Digger Marn, Old Reed-Eyes, Master
Corvus, Surveyor Fenwick, Raker Nell, Penitent Garr.

Act III — 18: Bailiff Aldric, Ward-Scholar Elowen, Master-at-Arms
Toren, Chief Healer Sera, Armorer Brecht, Quartermistress Ysolde,
North Gate Halberdier, North Gate Arbalest, West Pier Watchman,
East Pier Bosun, Seawall Lantern-Keeper, Ironwood Shipwright,
Diver Sal, Raker Orin, Kaelo the Free, Warden Mirella, Old Barto,
Keeper Torin.

Act IV — 13: Marshal Vance, Harbor Marshal Veyra, Weaponsmith
Elda, Archivist Orla, North Gate Sentinel, North Gate Halberdier,
South Gate Bombardier, South Gate Lookout, Ash-Cup Mess Steward,
Siege Powder-Sergeant, Granite Bastion Quartermaster, Caldera
Cistern-Tender, Vex the Ash-Runner.

## Извод за Q153.2+

- Картовите NPC нямат отделно `role` поле; ролята се носи само от
  името (професия/титла). Имена без професия: Old Fenwick,
  Old Reed-Eyes, Old Barto, Widow Marta (статус, не професия),
  Kaelo the Free, Vex the Ash-Runner — 6 от 85.
- Deck: стандартът (Q153.2) трябва да реши дали име-професията
  стига за „Име — роля, място" или трябва отделно поле.
