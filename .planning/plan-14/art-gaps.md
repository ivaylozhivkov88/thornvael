# Art and content gaps (check:art-style), 2026-12-01

## Act I
- DONE: 8 chronicle item icons (earlier run). Data added: 6 gear items in `public/data/content/uniques-act1-chronicle.json` (quest-only, via `jsonUnique(id)`; not in drop pool), ledger + courier tube as lore entries in `act1-chronicle-names.json`.
- DONE: 4 Thornwick NPCs (Marlow, Edda, Dunstan, Vaelen) now have greeting + lines (text only; no Kokoro voice clips yet).
- DONE: 6 villager variants in town NPC atlas (`villager-a..f`, procedural, atlas fallback path only).
- DONE: Vaelen arcanist + Siege Commander portraits (`public/townart/portraits/npc-vaelen-*.jpg`), soft because Canva preview was 150x199. Regenerate larger.
- DONE: chronicle names (Siege Commander Vaelen, Vaelen Twins, Mercenary Camp, Garrison Bounty Board) in `public/data/content/act1-chronicle-names.json`; `check:lore` 0 missing.
- OPEN: portraits for Marlow, Edda, Dunstan (not in portraits dir); item icons for the 6 gear items exist, but no doll layers (`src/doll-layers.json`) for them.
- OPEN: unit-art (16-direction) villagers; needs Blender pipeline (models/, tools/render-unit.py are off-limits this run).
- OPEN: Necromancer attack sprites (check:atlases passes now; see .planning notes), doll armor front-view layers not wired.
- OPEN: voice clips for the 4 NPCs' new lines (do not run generate-all-voices.py --skip-tts).
## Acts II-IV
- Not audited this run; Acts II-IV quests lack step lists (quest validator), 16 Act III-IV missions without scripted reward, 264 voice clips missing.
