/**
 * Paket 21 + 22 — Tier 1 Hero / Heroine 16-direction overlay layers (armor, sword, spear, shield).
 *
 * Pure data + frame/placement/occlusion logic (no pixi.js import so Vitest Node tests
 * import it cleanly).
 *
 * Rules enforced here:
 * 1. Female run body re-registration: raw heroine-run.webp sits at row 298 (+2 px -> 300).
 *    The female run set (paket22-001/002/003: armor, sword, shield) is registered to 300
 *    (0 px offset relative to the re-registered 300 body; baselineShiftY = 6 to ground 306).
 *    Female spear run (paket22-008-female-spear-run) was registered to raw body 298, so it
 *    carries +2 px (baselineShiftY = 8) to align 0 px with the same heroine run body.
 * 2. Spear in hand: never shortened; smaller margin (>= 2 px, 0 overflow) permitted only for spear.
 * 3. Direction mapping BY NAME: layer rows are S, SSE, ..., SSW (DIR16 sector order),
 *    opposite of the Paket 20 body sheet order (S, SSW, ..., SSE).
 * 4. Tier 2 and Tier 3 armor designs are EXCLUDED until explicitly approved.
 */
import layersRaw from '../../public/art/paket22/hero-layers-anim.json' with { type: 'json' };
import { DIR16_SECTORS, type Dir16Sex } from './hero16';
import { PAKET20_HERO_GROUND_OFFSET, PAKET20_HERO_SCALE, type Paket20HeroClipName } from './paket20-hero';

export type HeroLayerSlot = 'armor' | 'sword' | 'spear' | 'shield';
export type HeroLayerClipName = 'walk' | 'run' | 'attack';

export interface Paket21LayerClipManifest {
  file: string;
  task: string;
  cols: number;
  rows: number;
  frames: number;
  registeredBodyBaseline: number;
  nativeBaseline: number;
  baselineShiftY: number;
  minMarginPx: number;
  directionOrder: string[];
}

export interface Paket21HeroLayersManifest {
  version: number;
  pakets: number[];
  actors: Record<
    Dir16Sex,
    {
      actorId: string;
      label: string;
      layers: Record<HeroLayerSlot, Partial<Record<HeroLayerClipName, Paket21LayerClipManifest>>>;
    }
  >;
  directions: number;
  layerDirectionOrder: string[];
  bodyDirectionOrder: string[];
  directionMapping: string;
  cell: [number, number];
  baseline: number;
  scale: number;
  femaleRunRegistration: {
    rawBodyBaseline: number;
    targetBodyBaseline: number;
    bodyShiftPx: number;
    setOffsetPx: number;
    spearRunOffsetPx: number;
    note: string;
  };
  spearMarginRule: {
    noShortening: boolean;
    minMarginPx: number;
    maxOverflowCells: number;
  };
  excludedTiers: string[];
  source: string;
}

export const PAKET21_HERO_LAYERS = layersRaw as unknown as Paket21HeroLayersManifest;

const SPEAR_NAME_RE = /\b(spear|pike|lance|halberd|glaive|partisan|javelin|harpoon|trident)\b/i;

/** True when an equipped weapon belongs to the spear / polearm family (Paket 22 Block B). */
export function isSpearWeapon(item?: { name: string; trueName?: string } | null): boolean {
  if (!item) return false;
  return SPEAR_NAME_RE.test(`${item.name} ${item.trueName ?? ''}`);
}

/** Map a DIR16 sector (0 = S .. 15 = SSW) to the layer sheet row BY DIRECTION NAME. */
export function layerRowForSector(sector: number): number {
  const s = ((Math.round(sector) % 16) + 16) % 16;
  const label = DIR16_SECTORS[s]!.toUpperCase();
  const idx = PAKET21_HERO_LAYERS.layerDirectionOrder.indexOf(label);
  return idx >= 0 ? idx : s;
}

export function paket21LayerClip(
  sex: Dir16Sex,
  slot: HeroLayerSlot,
  clip: HeroLayerClipName,
): Paket21LayerClipManifest | null {
  return PAKET21_HERO_LAYERS.actors[sex].layers[slot]?.[clip] ?? null;
}

export function layerDisplayPlacement(
  clip: Paket21LayerClipManifest,
  scale = PAKET20_HERO_SCALE,
): { x: number; y: number; scale: number; shiftY: number } {
  const pivotX = PAKET21_HERO_LAYERS.cell[0] / 2;
  return {
    x: -pivotX * scale,
    y: PAKET20_HERO_GROUND_OFFSET - (clip.registeredBodyBaseline + 1) * scale,
    scale,
    shiftY: clip.baselineShiftY,
  };
}

/** Choose which Tier 1 layer slots apply for the current body clip and equipped gear. */
export function selectHeroLayerSlots(input: {
  clip: Paket20HeroClipName;
  hasArmor: boolean;
  hasShield: boolean;
  weaponKind: string;
}): HeroLayerSlot[] {
  const { clip, hasArmor, hasShield, weaponKind } = input;
  if (clip !== 'walk' && clip !== 'run' && clip !== 'attack') return [];
  const slots: HeroLayerSlot[] = [];
  if (clip !== 'attack' && hasArmor) slots.push('armor');
  if (clip !== 'attack' && hasShield) slots.push('shield');
  if (weaponKind === 'spear') {
    slots.push('spear');
  } else if (weaponKind !== 'bow' && weaponKind !== 'crossbow' && weaponKind !== 'staff' && weaponKind !== 'wand') {
    slots.push('sword');
  }
  return slots;
}

/**
 * Split active layer slots into `back` (behind hero body) and `front` (in front of hero body)
 * according to facing sector (0=S, 4=E, 8=N, 12=W).
 */
export function layerZOrderForSector(
  sector: number,
  slots: readonly HeroLayerSlot[],
): { back: HeroLayerSlot[]; front: HeroLayerSlot[] } {
  const s = ((Math.round(sector) % 16) + 16) % 16;
  const back: HeroLayerSlot[] = [];
  const front: HeroLayerSlot[] = [];
  const weaponBehind = s >= 7 && s <= 13; // NNW..WSW: right-hand weapon on far side
  const shieldBehind = s >= 3 && s <= 9; // ESE..NNE: left-hand shield on far side
  for (const slot of slots) {
    if (slot === 'armor') {
      front.push(slot);
    } else if (slot === 'shield') {
      (shieldBehind ? back : front).push(slot);
    } else {
      (weaponBehind ? back : front).push(slot);
    }
  }
  // Keep deterministic front ordering: armor -> shield -> weapon
  const rank: Record<HeroLayerSlot, number> = { armor: 0, shield: 1, sword: 2, spear: 2 };
  front.sort((a, b) => rank[a] - rank[b]);
  back.sort((a, b) => rank[a] - rank[b]);
  return { back, front };
}
