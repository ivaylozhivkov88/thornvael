# Q150 — Item ↔ icon audit, class-restricted shop/loot, doll mapping

Date: 2026-12-17 (Sofia). Scope: runtime item icons (inventory, shop, codex), class restriction in shop/loot/gamble, doll layer mapping. No new art was generated; every fix redirects to existing approved files (`public/itemicons/tvitem-*`, `sh-*`, `orb.png`, `mirror-of-the-astral-veil.png`) and never to the 317 rejected placeholders in `src/data/bad-itemicons.json`.

## 1. Numbers

| Metric | Value |
|---|---:|
| Registry `ITEMS` (runtime) | 246 |
| Gear items | 188 |
| Gear with dedicated approved PNG in `own-item-icons.json` | 49 |
| Gear on shared approved pool / explicit alias | 139 |
| Non-gear items (potions, scrolls, tomes) | 58 → code-drawn `itemIcon()` SVG (was raster amulet pool) |
| Runtime gear icons pointing at a BAD slug | 0 |
| Catalog unique/set/armory entries with missing or BAD icon file | 0 |
| Live codex sheet | 601 cards, 543 `<img>` loaded, 0 broken, 58 SVG |

## 2. Item ↔ icon audit (found → fixed)

Root causes were in `src/codex.ts` (`generatedIconForItemDef`, `sharedIconForName`) and the pool tables in `src/data/generated-item-icons.json`, plus `iconForItemDef` falling through to the `charm` pool for non-gear.

| Item(s) | Before | Problem | After |
|---|---|---|---|
| Spiked Cudgel | `tvitem-galvanic-assaying-staff.png` | `/spear\|lance\|pike/` matched "s**pike**d"; cudgel missing from mace regex → staff shown on a mace | `tvitem-crown-forged-greatmaul.png` (mace/hammer pool) |
| Rusty/Iron/Steel/Knight Sword, Thorn Blade | `border-picket-broadsword` **or** `redmarsh-reavers-cleaver` | `sword-long` pool contained the cleaver painting → half the swords showed a cleaver | `tvitem-border-picket-broadsword.png` |
| Executioner Blade, Flamberge, Claymore, Bastard Greatsword, Zweihander | cleaver / mixed broadsword | greatsword pool mixed 1h sword and cleaver | `tvitem-foundry-quenched-flamberge.png` |
| Woodcutter Handaxe, Bearded Battleaxe, Tempered War Axe, Crescent Broadaxe, Berserker Decapitator | cleaver (axe) or broadsword for Decapitator | name regex missed "decapitator" | `tvitem-redmarsh-reavers-cleaver.png` (axe) |
| Flanged Mace, Heavy Morningstar, Steel Warhammer | warhammer | already mace-like; kept in hammer/mace pool | `tvitem-slag-quenched-warhammer.png` |
| Adamantium Needle | broadsword | fast agility needle treated as sword | `tvitem-canva-dirk.png` (dagger) |
| Chain Mail, Interlocking Ring Mail | `fissure-tempered-plate.png` / full plate | mail shown as plate | `tvitem-muster-roll-ring-mail.png` (`mail` pool) |
| Cloth Robe, Weaver Robe, Mage Robe, Star Robe, Mystic Velvet Mantle | robe pool (ok) | verified robe art, not armour | unchanged (robe pool) |
| Leather Cap | `tvitem-copper-threaded-scholar-hat.png` | leather cap shown as arcane wizard hat | `sh-hat.png` (approved shared hat) |
| Wizard Hat / Scholar Hat | scholar hat (ok) | kept | `tvitem-copper-threaded-scholar-hat.png` |
| Apprentice Circlet, Archmage Diadem | scholar hat | arcane headgear shown as hat | diadem/circlet pool (`astral-sovereigns-diadem`, `refracting-diamond-diadem`, `boreal-circlet`) |
| Sage Cowl | `redmarsh-reavers-visage.png` | metal mask on a cloth cowl | `tvitem-peat-stained-stalker-cowl.png` (hood pool without visage/mask) |
| Shadow Mask | `peat-stained-stalker-cowl.png` | mask shown as cowl | `tvitem-redmarsh-reavers-visage.png` (`mask` pool) |
| Steel Basinet, Dread Crest Helm, Iron Helm, Steel Helm | diadem / mixed | `helm` pool contained two diadems (crowns) | proper helm pool (`alder sallet`, `crown great-helm`, `ditch kettle-helm`, `soot dread-helm`) |
| Wooden Buckler, Mithril Gale Buckler, Iron Shield, Knight Shield, Steel Kite Shield, Tower Shield, Aegis of the Citadel | one mixed `shield` pool (kite/tower/aegis) | kite items could roll a tower shield and vice versa | name-based pools: `shield-kite` → alder kite, `shield-tower` → iron tower, `shield-heater`/`shield-buckler` → citadel aegis |
| Novice Glass Focus, Chiseled Quartz Focus, Astral Sphere, Eye of the Cosmos | kite/tower/aegis shield | mage off-hand focus/orb shown as warrior shield | explicit alias → `itemicons/orb.png` |
| Radiant Spell-Mirror | kite shield | mage mirror shown as shield | explicit alias → `itemicons/mirror-of-the-astral-veil.png` |
| Ember Charm, Stone Charm, Life Charm | `tvitem-ember-weavers-focus.png` | amulets borrowed the Ember-Weaver focus **weapon** painting | amulet pool = `astral-sovereigns-eye`, `heart-of-cinders` |
| Potions, scrolls, tomes (58 items) | `tvitem-astral-sovereigns-eye.png` / `heart-of-cinders.png` | non-gear fell into the `charm` amulet pool → potions/scrolls showed amulets | `iconForItemDef` returns `''` for non-gear; `itemIconEl` and codex use the existing code-drawn `itemIcon()` SVG (healing/mana/elixir/scroll/tome with school tones) |
| Gems, keys, Portal/Identify scrolls (SPECIAL_ITEMS) | amulet pool / empty fallback | no category in SVG | added `gem` and `key` code-drawn SVG cases; Portal/Identify scroll use the `scroll` drawing |
| Crown-Forged Full Plate / Greatmaul / Greaves / Great-Helm | were listed in the `crown` pool | pooling them under `crown` could show plate/maul/greaves on a circlet-name item | removed from `crown` pool; kept in `armor` / `hammer` / `boots` / `helm` pools and `byName` entries |
| Warden's Seal-Wand (unique, no dedicated PNG) | `tvitem-boreal-frost-weavers-band.png` | "Seal" matched ring before wand → unique wand shown as a ring | catalog fallback uses the base item (Astral Archon Wand) → `tvitem-drowned-belfry-yew-wand.png`; also `sharedIconForName` now checks weapon words before ring/amulet |
| Ruptured Spire Lens (unique, no dedicated PNG) | `tvitem-heart-of-cinders.png` | off-hand lens shown as an amulet | base item Chiseled Quartz Focus → `orb.png` |
| Tollkeeper's Receipt, Tax-Collector's Recurve, Ash-Draft Greatbow, Redrock Misericorde, Gale-Rigging Composite, Whispering Dirk of the Fen-Strider | base/fallback | verified by base item type | remain: cleaver (base handaxe), `ash-shortbow.png`, `windpiercer-greatbow.png`, `canva-dirk.png`, `composite-war-bow.png`, `canva-dirk.png` |

`src/data/generated-item-icons.json`: `byName` stays 54 entries (provenance test pinned); `byCategory` updated/added `mail`, `mask`, `shield-kite`, `shield-tower`, `shield-heater`, `shield-buckler`.

## 3. Shop / pack / loot class rule

- Added `itemClassAllowed(def, cls)` in `src/sim/item-types.ts` — the same `wearMaskForCls` rule the equip blocker uses; non-gear and items without class restriction (including high-stat-only requirements) stay allowed.
- `rollStock` (`src/sim/town.ts`): filters `pool`, `byTier` and `setPool` before rolling; shelf slots, RNG draw count and tier bands are unchanged, so tier distribution and determinism tests pass. Warrior's shelf never contains Cloth Robe / Mage Robe / Star Robe / Weaver Robe / Mystic Velvet Mantle; Mage never sees warrior-only swords.
- Shop `buy`/`deal`: rejects shelf slots whose gear is class-restricted for the hero (covers stale pre-Q150 saves); `townui.renderShop` also skips them when rendering.
- Mystery gamble (`town.ts`): unique/set/rare/magic/fallback candidate pools filter by hero class.
- Loot (`rollLoot` in `src/sim/items.ts` + `dropLoot` in `src/sim/hero.ts`): optional `clsMask` filters gear base picks; `dropLoot` passes `wearMaskForCls(sim.hero.cls)`. `rollLoot` without a mask keeps old behavior for tooling/tests.
- Starting pack: verified per class — `START_WEAPONS` and draughts are already class-appropriate; test pins it.

## 4. Doll mapping (equipped ↔ shown)

- `src/doll.ts` `WEAPON_KINDS`: word-bounded spear/pike/lance/halberd/glaive — **Spiked Cudgel was rendered as a spear on the doll** (same `/pike/` substring bug); now `weapon-mace` (`weapon--rune-mace.png`).
- `SHIELD_KINDS`: added `bastion` → `shield-tower`. **Bastion of the Sunlit Oath** previously resolved to no layer on archer figures (archer sets omit the generic `shield` key); now it renders on all eight figures. Every base shield now resolves on every figure.
- `HELM_LAYER_ALIASES` in `lookFor`: base headgear reuses existing approved layers instead of the generic plate sallet:
  - Leather Cap → `helm:Thorn-Thicket Cap`
  - Scholar Hat → `helm:Conclave Grounding Hat`
  - Wizard Hat → `helm:Hedge-Tutor's Hat`
  - Apprentice Circlet / Archmage Diadem → `helm:High Assayer's Diadem`
  - Sage Cowl / Stalker Hood → `helm:Midge-Veil Hood`
  - Shadow Mask → `helm:Inquisition Sight-Veil`
- Robes already resolved to `armor:<name>` → `robe-*.png` (`Cloth Robe` → robe-apprentice, `Mage Robe` → robe-fire-mage, `Star Robe` → robe-astral-master, `Weaver Robe` → robe-water-mage, `Mystic Velvet Mantle` → robe-air-archmage); test pins it.
- No base models, approved part files or doll art files were touched.

## 5. Verification

- New guard `tests/q150-item-icons-shop-doll.test.ts` (14 tests): gear icon files exist and are non-BAD; explicit fixed-mapping table; unique base-type icons; shop class filter over 4 classes × 3 difficulty bands × 40 restocks; forced foreign item cannot be bought; starter pack; class-filtered loot; gamble; doll layer/file/slot for every equippable item × 8 figures; weapon family; shield on archer; unique layer files exist.
- Existing tests updated deliberately for the non-gear SVG behaviour: `tests/generated-item-icons.test.ts` (non-gear no raster), `tests/q98-item-icons-wiring.test.ts` (armory non-gear rows may have `icon: ''` when `baseId` exists).
- Tests run 3×: q150 + q98 + generated-item-icons + townicons + codex + codex-holy-grail + doll + q29-doll-fit + shop-equip-paperdoll + town + town-economy + shop-enchant + q15 + q17 + q24 + q55 + hero + loot tests + campaign-balance/holdings + heroui/item-card + playtest-shop (list in final report).
- `npx tsc --noEmit` clean; `npm run build` clean; Biome lint on edited TS 0 errors.
- Live dev (`http://localhost:5173/thornvael/`, Playwright + Chrome):
  - `docs/screenshots/q150-warrior-inventory.png` — Warrior with Spiked Cudgel (greatmaul icon, mace on doll), Chain Mail (ring-mail icon), Leather Cap (`sh-hat` icon, thorn cap on doll), Iron Shield; potions/scrolls drawn as SVG; 0 broken images.
  - `docs/screenshots/q150-mage-inventory.png` — Mage with Cloth Robe (constellation robe icon, robe-apprentice doll layer), Wizard Hat (scholar hat icon, witchhat-belt doll layer), Novice Glass Focus (`orb.png`, offhand-mage layer); 0 broken images.
  - `docs/screenshots/q150-warrior-shop.png` — Thornwick Market shop as Warrior: shelf includes Padded Jerkin, Ash Shortbow, Rusty Sword, Woodcutter Handaxe, scrolls (SVG), no mage-only robes; 0 broken images.
  - `docs/screenshots/q150-codex.png` — Codex opened with 601 cards, 543 `<img>` loaded, 0 broken, 58 SVG.

## 6. Honest remaining gaps (no approved art exists; not invented)

- 139 gear items still use the approved shared pool / aliases because their own slug is in `bad-itemicons.json` or has no PNG (Q98 fixture `gearMissing` remains pinned). Visual approximations that are still shared, not dedicated:
  - Bucklers/round shields share the citadel aegis painting; tower shields share `iron-wardens-tower`; kite shields share `alder-plank-kite-shield`.
  - Helmets share 4 tvitem helm paintings; boots share 3; rings share 1 band; amulets share 2; robes share 6; weapons share the type pools above.
  - Mage off-hand focuses/spheres use the generic `orb.png`; the spell mirror reuses `mirror-of-the-astral-veil.png`.
- 8 uniques have no dedicated PNG (pinned by Q98): mapped to base-item/shared approved art as listed in §2; a true dedicated painting is still missing for each.
- Static wiki JSON (`src/wiki/data/{index,items,uniques}.json`) was regenerated (`npm run wiki:data`, 3 one-line files, 2401 entries, 0 placeholders) so gear icons there follow the new mapping. The wiki builder still uses its raster `sharedFor` pool for non-gear rows (scrolls/potions/runes show the shared amulet art there); the live game uses the code-drawn SVG. A real per-type wiki icon set for non-gear is still missing.
- Full `npx vitest run` (354 files): 352 passed; the only 2 failures are unrelated to Q150 — `tests/offline.test.ts` (manifest size mismatch from another session's modified `public/townart/doll-probe-limbs/.../robe-*.png`, not touched by Q150) and `tests/q57-loot-codex.test.ts` (unique list count 184 vs 172 in the current shared HEAD, caused by content/catalog changes that predate Q150's uncommitted edits; Q150 does not modify unique counts).
- 67 approved dedicated PNGs from the Q98 fixture (`nonItemDedicated`: 34 paperdoll batch icons with arm edges, 28 removed-glove leftovers, 5 Act I chronicle icons) remain unwired intentionally.

## 7. Follow-up 2026-12-17 21:00 Sofia — approved icons only (no code-drawn SVG)

Owner feedback on a phone screenshot of Inventory & Equipment: the PACK showed code-drawn SVG potions/scrolls and some gear did not use the approved paintings. Fix:

- **Approved art** = `public/itemicons/*.png` that is NOT in `src/data/bad-itemicons.json` (the 353 old 64x64 procedural placeholders). That covers the 239 active `own-item-icons.json` illustrations, the 34 Q9/paperdoll batch icons (`robe-*`, `shield-*`, `boots-*`, `shoes-*`, `bow-*`, `crossbow-*`), the 8 chronicle icons and the approved shared pools `tvitem-*` (62) and `sh-*` (24, Canva shared categories).
- **New alias table** `src/data/item-icon-aliases.json` (shared by game + wiki builder):
  - base gear now uses the dedicated batch/own paintings by real type: Cloth Robe → `robe-apprentice`, Mage Robe → `robe-fire-mage`, Star Robe → `robe-astral-master`, Weaver Robe → `robe-water-mage`, Mystic Velvet Mantle → `robe-air-archmage`; Wooden Buckler → `shield-round-wood`, Iron Shield → `shield-round-bronze`, Knight Shield → `shield-heater-knight`, Tower Shield → `shield-tower-pavise`, Steel Kite Shield → `shield-kite-guard`, Mithril Gale Buckler → `shield-buckler-iron`; Sandals → `shoes-peasant`, Leather Boots → `boots-leather`, Iron Boots → `boots-metal`, Swift Boots / Windrunner Striders → `boots-ranger`, Steel Greaves → `boots-plate-gold`, Juggernaut War Greaves → `tvitem-iron-wardens-greaves`, Tracker Treads → `boots-fur`, Scholar Slippers → `shoes-mage`, Astral Walkers → `tvitem-threshold-astral-walkers`; Leather Cap → `thorn-thicket-cap` (no longer `sh-hat`), Wizard Hat → `hedge-tutors-hat`; Spiked Cudgel / Heavy Morningstar → `harbor-boom-morningstar`, Flanged Mace → `basalt-splitter-maul`, Steel Warhammer → `tvitem-crown-forged-greatmaul`, Wyrmscale Cuirass → `sovereign-wyrmscale`.
- **Non-gear (58 items: 8 potions/elixirs + 50 scrolls/tomes)** has NO approved dedicated art: all `healing-draught.png`, `scroll-of-*.png`, `tome-of-*.png` are in `bad-itemicons.json` (old procedural placeholders). Per the rule (no self-drawn SVG, no unapproved art) they now show the approved shared pool fallback `itemicons/sh-material.png` in inventory, shop, codex and wiki. Exact missing list = the 58 non-gear `ITEMS` defs in `public/data/items.json` (8 potions/elixirs + 10 tomes + 40 scrolls; pinned by the Q150 guard test).
- **Removed runtime SVG for item icons**: `iconForItemDef` returns an approved PNG for every item; `itemIconEl` always returns an `<img>` (final fallback = approved shared PNG, never `itemIcon()` SVG); drag ghost in `src/paperdoll.ts` uses `itemIconEl`. Pools in `generated-item-icons.json` (`robe`, `shield*`, `boots`, `hat`, `mace`, `hammer`, `bow`, `crossbow`) now point at the better approved icons too.
- **Wiki**: `tools/build-wiki-data.mjs` reads the same alias table; non-gear rows use `itemicons/sh-material.png`; `npm run wiki:data` regenerated 20 files / 2401 entries.
- **Tests**: `tests/q150-item-icons-shop-doll.test.ts`, `tests/generated-item-icons.test.ts`, `tests/q98-item-icons-wiring.test.ts` updated for raster-only icons + alias guards; 5 files 40 tests ×2 pass; `npx tsc --noEmit` clean; biome lint 0; `npm run build` clean. (`tests/q57-loot-codex.test.ts` 2 failures are the pre-existing LOOT_RULES/unique-count mismatch documented in section 6, unrelated to icons.)
- **Live new build** (`vite preview` port 4181, Playwright Chrome, 1366×900):
  - `docs/screenshots/q150-approved-icons-inventory.png` — Warrior equipment 5/5 loaded (Spiked Cudgel `harbor-boom-morningstar`, Chain Mail `tvitem-muster-roll-ring-mail`, Leather Cap `thorn-thicket-cap`, Iron Shield `shield-round-bronze`, Iron Boots `boots-metal`), PACK 10/10 loaded (all `sh-material`), 0 broken, 0 item SVG. Mage equipment/pack cross-check 5/5 + 6/6 loaded, 0 broken, 0 item SVG.
  - `docs/screenshots/q150-approved-icons-shop.png` — Thornwick Market shelf + pack 31/31 icons loaded, 0 broken, 0 item SVG.
  - `docs/screenshots/q150-approved-icons-codex.png` — Armory tab 246/246 cards loaded, 0 broken, 0 icon SVG.
