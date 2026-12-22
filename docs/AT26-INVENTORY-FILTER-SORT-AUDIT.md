# AT26 — Inventory Filter / Sort Audit

**Worktree:** `d:\ROM 2 clone\_wt-vel2`  
**Scope:** Read-only audit of `src/` and `tests/` for inventory `filter`, `sort`, `sortBy`, and `rarity` filter logic.

## Summary

**No inventory filter or sort logic exists** in the player's backpack/inventory UI (`src/heroui.ts`) or in the town/shop inventory UI (`src/townui.ts`).

Rarity filtering and sorting exist only in **unrelated** subsystems (ground loot drops, ground loot label rendering, the in-game Codex, and the Wiki).

## What Exists

1. **Ground Loot Drop Filter (`src/fx/loot-drop.ts`)**
   - `LootFilterMode = 'all' | 'magic+' | 'rare+' | 'unique'` (with `FILTER_ORDER` and `RARITY_RANK`).
   - `LootDropSystem` exposes `getFilter()`, `setFilter()`, `getBeamFilter()`, `setBeamFilter()`, `toggleFilter()`, `isRarityVisible()`, `isBeamVisible()`, and `passesFilter()`.
   - Currently wired into `src/fx/index.ts` (not into `heroui.ts` or the inventory grid).

2. **Ground Loot Label Sorting (`src/loot-overlay.ts`)**
   - Line 256: `itemsToRender.sort((a, b) => a.sy - b.sy || a.sx - b.sx);` — sorts **on-screen ground loot labels** by screen position only.
   - Reads item rarity via `itemRarity(def)` solely for CSS styling (`relic-loot-${rarity}`).

3. **Codex Filtering (`src/codexui.ts`)**
   - `CodexFilter` tab strip (`all`, `pinned`, item tomes, `chronicles`, `bestiary`, `cinematics`). Filters Codex entries, not hero inventory.

4. **Wiki Rarity Filter (`src/wiki/CategoryPage.tsx`)**
   - `const [rarityFilter, setRarityFilter] = useState('all')` filters wiki catalog entries by `e.tags.rarity`.

5. **Item Rarity Data & Display (`src/sim/item-types.ts`, `src/sim/items.ts`, `src/heroui.ts`)**
   - Item definitions support `rarity?: 'common' | 'normal' | 'magic' | 'rare' | 'set' | 'unique'`.
   - `src/heroui.ts` renders rarity badges (`createRarityBadgeEl(rarity)`) and rarity-colored titles (`rarity-${rarity}`, `root.dataset.rarity = rarity`) on item cards/tooltips.

## What Is Missing

- **Inventory filtering** in `src/heroui.ts` (`renderPack` / `openInventory`): no rarity filter (`all` / `magic+` / `rare+` / `unique`), no category/slot filter (weapon, armor, consumable, quest, etc.), no search box.
- **Inventory sorting** in `src/heroui.ts`: no `sortBy` state or buttons (rarity, type/slot, value/gold, weight, name, tier).
- **Shop/Town inventory filter/sort** in `src/townui.ts`: none found.
- **Dedicated inventory filter/sort tests** in `tests/`: none found (`bag`/`pack`/`inv`/`inventory` have no sort or filter tests).

## Verification

- Ran `npx vitest run tests/loot-drops.test.ts tests/t038-items.test.ts`:
  - `tests/t038-items.test.ts`: 7 passed (7)
  - `tests/loot-drops.test.ts`: 4 passed (4)
  - **Total:** 2 passed (2), 11 passed (11), 727ms.
