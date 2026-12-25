# Paket 23 Compendium Draft Data & Cross-Links (Not Yet Published)

Source: Paket 23 tasks `018`–`021` (kept in `docs/` as drafts; standalone `wiki.html` / `src/wiki/` is NOT published here).

## Rarity Data Table (CSV)

```csv
rarity,rarity_label,colour_name,tint_hex,name_colour_hex,frame_colour_hex,shared_colour_with
magic,Magic,blue,#7FA8FF,#7FA8FF,#7FA8FF,
rare,Rare,golden,#FFE27A,#FFE27A,#FFE27A,
epic,Epic,purple,#C07FFF,#C07FFF,#C07FFF,
legendary,Legendary,orange,#FF9A3C,#FF9A3C,#FF9A3C,
unique,Unique,green,#7CFF8A,#7CFF8A,#7CFF8A,set
set,Set,green,#7CFF8A,#7CFF8A,#7CFF8A,unique
```

## Rarity Data Table (JSON)

```json
[
  { "rarity": "magic", "rarity_label": "Magic", "colour_name": "blue", "tint_hex": "#7FA8FF", "name_colour_hex": "#7FA8FF", "frame_colour_hex": "#7FA8FF", "shared_colour_with": null },
  { "rarity": "rare", "rarity_label": "Rare", "colour_name": "golden", "tint_hex": "#FFE27A", "name_colour_hex": "#FFE27A", "frame_colour_hex": "#FFE27A", "shared_colour_with": null },
  { "rarity": "epic", "rarity_label": "Epic", "colour_name": "purple", "tint_hex": "#C07FFF", "name_colour_hex": "#C07FFF", "frame_colour_hex": "#C07FFF", "shared_colour_with": null },
  { "rarity": "legendary", "rarity_label": "Legendary", "colour_name": "orange", "tint_hex": "#FF9A3C", "name_colour_hex": "#FF9A3C", "frame_colour_hex": "#FF9A3C", "shared_colour_with": null },
  { "rarity": "unique", "rarity_label": "Unique", "colour_name": "green", "tint_hex": "#7CFF8A", "name_colour_hex": "#7CFF8A", "frame_colour_hex": "#7CFF8A", "shared_colour_with": "set" },
  { "rarity": "set", "rarity_label": "Set", "colour_name": "green", "tint_hex": "#7CFF8A", "name_colour_hex": "#7CFF8A", "frame_colour_hex": "#7CFF8A", "shared_colour_with": "unique" }
]
```

## Recommended Compendium Placement & Cross-Links (for next Wiki update)

- Recommended glossary IDs:
  - `glossary/item-rarity-and-colour` -> `docs/WIKI-DRAFT-ITEM-RARITY.md`
  - `glossary/blacksmith-item-upgrades` -> `docs/WIKI-DRAFT-BLACKSMITH-UPGRADES.md`
- Legacy wiki entries to reconcile before publishing:
  - `tip/tip.46` (currently mentions +5 cap and cracking scrap — contradicts +0..+10 never-destroy rule)
  - `tip/help-smithing-temper`, `tip/tip.08`, `tip/tip-058`
  - `src/wiki/wiki.css` & `public/wiki/drop-calculator.html` (Unique gold -> green `#7CFF8A`, add Rare/Epic/Legendary classes)
