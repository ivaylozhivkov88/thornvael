/**
 * Paket 22 Block D (15 tintable item base icons, with Paket 23 task 022 fixed staff/wand)
 * + Paket 23 Block B (Blacksmith / Upgrade UI assets) + Paket 23 rarity tint palette.
 *
 * Pure data + path resolution (no pixi.js / DOM dependency).
 */
import iconsRaw from '../../public/art/paket22/icons-manifest.json' with { type: 'json' };
import forgeRaw from '../../public/art/paket23/forge-manifest.json' with { type: 'json' };
import { CLS_MAGE, Ik, Slot, type ItemDef } from '../sim/items';

export type Paket22IconCategory =
  | 'sword'
  | 'axe'
  | 'mace'
  | 'bow'
  | 'staff'
  | 'dagger'
  | 'spear'
  | 'shield'
  | 'helmet'
  | 'armor'
  | 'boots'
  | 'gloves'
  | 'belt'
  | 'amulet'
  | 'ring';

export type Paket23ForgeAssetId =
  | 'plus10Glow'
  | 'stars1'
  | 'stars2'
  | 'stars3'
  | 'wardActive'
  | 'wardInactive'
  | 'hammerSuccess'
  | 'hammerFailure'
  | 'uiFrame'
  | 'anvilIcon'
  | 'hammerIcon'
  | 'goldCoinsIcon';

export type Paket23RarityId = 'magic' | 'rare' | 'epic' | 'legendary' | 'unique' | 'set';

export const PAKET23_RARITY_TINTS: Readonly<Record<Paket23RarityId, string>> = Object.freeze({
  magic: '#7FA8FF',
  rare: '#FFE27A',
  epic: '#C07FFF',
  legendary: '#FF9A3C',
  unique: '#7CFF8A',
  set: '#7CFF8A',
});

export interface Paket22IconsManifest {
  version: number;
  pakets: number[];
  staffSource: string;
  excludedOldStaff: string;
  rarities: Record<Paket23RarityId, { label: string; colour: string; hex: string; sharedWith?: string }>;
  icons: Record<Paket22IconCategory, { file: string; task: string; size: [number, number]; minMarginPx: number }>;
}

export interface Paket23ForgeManifest {
  version: number;
  paket: number;
  tasks: string[];
  excludedTiers: string[];
  assets: Record<Paket23ForgeAssetId, { file: string; task: string; size: [number, number]; minMarginPx: number }>;
}

export const PAKET22_ICONS_MANIFEST = iconsRaw as unknown as Paket22IconsManifest;
export const PAKET23_FORGE_MANIFEST = forgeRaw as unknown as Paket23ForgeManifest;

export function paket22IconPath(category: Paket22IconCategory): string {
  return PAKET22_ICONS_MANIFEST.icons[category].file;
}

export function paket22IconPathForItem(def: Pick<ItemDef, 'kind' | 'slot' | 'cls' | 'name' | 'trueName'>): string | null {
  if (def.kind !== Ik.Gear) return null;
  const lower = `${def.name} ${def.trueName ?? ''}`.toLowerCase();
  switch (def.slot) {
    case Slot.Weapon:
      if (/\b(spear|pike|lance|halberd|glaive|partisan|javelin|harpoon|trident)\b/.test(lower)) return paket22IconPath('spear');
      if (/wand|siphon|focus|staff|\brod\b|crozier|scepter/.test(lower) || def.cls === CLS_MAGE) {
        return paket22IconPath('staff'); // Uses fixed Paket 23 task 022 art/paket23/icons/staff.webp
      }
      if (/bow|crossbow|arbalest|\bprod\b|latchet|gastraphetes/.test(lower)) return paket22IconPath('bow');
      if (/axe|hatchet|cleaver|seax|francisca|voulge|decapitator/.test(lower)) return paket22IconPath('axe');
      if (/mace|hammer|maul|sledge|cudgel|club|bludgeon|truncheon|pernach|morningstar|flail/.test(lower)) return paket22IconPath('mace');
      if (/dagger|dirk|stiletto|poignard|misericorde|kriss|kris|rondel|main-gauche|knife|needle/.test(lower)) return paket22IconPath('dagger');
      return paket22IconPath('sword');
    case Slot.Shield:
      return paket22IconPath('shield');
    case Slot.Helm:
      return paket22IconPath('helmet');
    case Slot.Armor:
      return paket22IconPath('armor');
    case Slot.Boots:
      return paket22IconPath('boots');
    case Slot.Ring:
      return paket22IconPath('ring');
    case Slot.Amulet:
      return paket22IconPath('amulet');
    default:
      if (/gloves|gauntlet|grips|handwrap/.test(lower)) return paket22IconPath('gloves');
      if (/belt|girdle|cincture|sash/.test(lower)) return paket22IconPath('belt');
      return null;
  }
}

export function paket23RarityTintHex(rarity: string | undefined | null): string | null {
  if (!rarity) return null;
  const key = rarity.trim().toLowerCase() as Paket23RarityId;
  return PAKET23_RARITY_TINTS[key] ?? null;
}

export function paket23ForgeAssetPath(id: Paket23ForgeAssetId): string {
  return PAKET23_FORGE_MANIFEST.assets[id].file;
}

/** Star mark asset for upgraded items (+8 -> 1 star, +9 -> 2 stars, +10 -> 3 stars; null below +8). */
export function starsAssetForUpgradeLevel(level: number): string | null {
  if (level >= 10) return paket23ForgeAssetPath('stars3');
  if (level === 9) return paket23ForgeAssetPath('stars2');
  if (level === 8) return paket23ForgeAssetPath('stars1');
  return null;
}

/** Glow asset is reserved strictly for +10 upgraded items. */
export function glowAssetForUpgradeLevel(level: number): string | null {
  return level >= 10 ? paket23ForgeAssetPath('plus10Glow') : null;
}
