/**
 * 16-direction hero sprite sets (`public/art/sprites/<set>-16/`): pure logic.
 *
 * Each set is one equipment slot layer drawn together with the others, so a
 * sword/axe/bow swaps only the weapon layer and never removes armor/robe,
 * helmet, shield or boots. Weapon sets are full-body figures with the weapon;
 * armor/robe/helmet/shield/boots sets are full-body figures wearing only that
 * item. A hero is composed as ONE full-body base set plus derived overlay
 * pieces (`public/sprites/hero16/`, cut offline by tools/make-hero16-pieces.mjs)
 * for every other equipped slot, in the same 512x512 cell and pose.
 *
 * Direction order is the asset README's clockwise-from-south order:
 * S, SSE, SE, ESE, E, ENE, NE, NNE, N, NNW, NW, WNW, W, WSW, SW, SSW.
 * On screen (+y down) sector `k` faces `90deg - k * 22.5deg` (0 = east).
 */

export const DIR16_SECTORS = [
  's', 'sse', 'se', 'ese', 'e', 'ene', 'ne', 'nne',
  'n', 'nnw', 'nw', 'wnw', 'w', 'wsw', 'sw', 'ssw',
] as const;
export type Dir16Sector = (typeof DIR16_SECTORS)[number];
export type Dir16Sex = 'male' | 'female';
export const DIR16_SEXES: readonly Dir16Sex[] = ['male', 'female'];

/** Side of the original sprite cell in manifest.json. */
export const DIR16_CELL = 512;
/**
 * Shared pivot X in the cell: the figures are generated centred in the cell
 * (alpha feet centroid 239-272 and body centroid 250-262 across all frames),
 * while the bbox centre swings with the weapon — so the cell centre keeps the
 * body still and the bbox centre would make it jump on turns.
 */
export const DIR16_PIVOT_X = 256;
/** Display pixels per 512-cell pixel in the 64px hero cell space (460px figure -> 46px, same as the old 96px hero body). */
export const DIR16_DISPLAY_SCALE = 0.1;
/** Old hero feet sit at y=87 of the 96px cell (anchor 0.85*96=81.6): 5.4 * 64/96 below the container origin. */
export const DIR16_GROUND_OFFSET = 3.6;

/** New-set sector index (0..15, S..SSW) for the sim's direction index (0 = east, 4 = south, 12 = north). */
export function dir16SectorForSimDir(dir: number): number {
  const d = ((Math.round(dir) % 16) + 16) % 16;
  return (4 - d) & 15;
}

/** New-set sector index for a screen-space angle in radians (0 = east, +y down). */
export function dir16SectorFromAngle(angleRad: number): number {
  const k = Math.round((Math.PI / 2 - angleRad) / (Math.PI / 8));
  return ((k % 16) + 16) % 16;
}

export function dir16SectorName(sector: number): Dir16Sector {
  return DIR16_SECTORS[((Math.round(sector) % 16) + 16) % 16]!;
}

export type HeroWeaponKind = 'sword' | 'axe' | 'bow' | 'crossbow' | 'staff' | 'wand' | 'mace';
export interface HeroWeaponInfo {
  name: string;
  cls?: number;
}

/**
 * Canonical hero weapon classifier (render.ts re-exports this as `classifyHeroWeapon`).
 * Kept name-based to match the existing presentation, in this order: axe words,
 * crossbows/arbalests, bows, wands/siphons/focuses, staffs, maces/hammers/cudgels,
 * then any remaining mage-bound weapon (cls mask 2, not a dagger) as a staff,
 * everything else is a sword.
 */
export function classifyHeroWeaponKind(itemDef?: HeroWeaponInfo | null): HeroWeaponKind {
  if (!itemDef) return 'sword';
  const name = itemDef.name.toLowerCase();
  if (name.includes('axe') || name.includes('hatchet') || name.includes('cleaver') || name.includes('halberd') || name.includes('decapitator')) return 'axe';
  if (name.includes('crossbow') || name.includes('arbalest') || name.includes('latchet') || name.includes('gastraphetes') || name.includes('repeater')) return 'crossbow';
  if (name.includes('bow') || name.includes('arrow') || name.includes('windpiercer')) return 'bow';
  if (name.includes('wand') || name.includes('siphon') || name.includes('focus')) return 'wand';
  if (name.includes('staff')) return 'staff';
  if (name.includes('mace') || name.includes('hammer') || name.includes('cudgel') || name.includes('maul') || name.includes('morningstar') || name.includes('flail')) return 'mace';
  if (itemDef.cls === 2 && !name.includes('dagger')) return 'staff';
  return 'sword';
}

/** Body-slot (Slot.Armor) garment kind: mage-bound robes/mantles and robe-named pieces use robe-16, the rest armor-16. */
export function classifyBodyArmorKind(itemDef?: { name: string; cls?: number } | null): 'armor' | 'robe' {
  if (!itemDef) return 'armor';
  if (itemDef.cls === 2) return 'robe';
  return /robe|vestment|raiment|shroud|gown|dress/i.test(itemDef.name) ? 'robe' : 'armor';
}

export type Hero16Slot = 'weapon' | 'armor' | 'robe' | 'helmet' | 'shield' | 'boots';

export interface Dir16SetDef {
  id: string;
  slot: Hero16Slot;
  /** Weapon kind drawn by a weapon set; other slots omit it. */
  kind?: HeroWeaponKind;
  /** Folder under public/art/sprites/. */
  folder: string;
  manifest: string;
  /** File stem: `<sex>-<prefix>-<sector>-trimmed.png`. */
  prefix: string;
  /** True when tools/make-hero16-pieces.mjs also ships a derived overlay piece for this slot. */
  piece?: boolean;
}

/**
 * Registry of shipped 16-direction sets. Adding a new weapon set is one entry
 * here (+ the decoded PNGs, manifest.json, assets.json rows); non-weapon sets
 * additionally get a piece extractor in tools/make-hero16-pieces.mjs.
 */
export const HERO16_SET_LIST: readonly Dir16SetDef[] = [
  { id: 'sword-16', slot: 'weapon', kind: 'sword', folder: 'sword-16', manifest: 'manifest.json', prefix: 'sword' },
  { id: 'axe-16', slot: 'weapon', kind: 'axe', folder: 'axe-16', manifest: 'manifest.json', prefix: 'axe' },
  { id: 'mace-16', slot: 'weapon', kind: 'mace', folder: 'mace-16', manifest: 'manifest.json', prefix: 'mace' },
  { id: 'bow-16', slot: 'weapon', kind: 'bow', folder: 'bow-16', manifest: 'manifest.json', prefix: 'bow' },
  { id: 'crossbow-16', slot: 'weapon', kind: 'crossbow', folder: 'crossbow-16', manifest: 'manifest.json', prefix: 'crossbow' },
  { id: 'staff-16', slot: 'weapon', kind: 'staff', folder: 'staff-16', manifest: 'manifest.json', prefix: 'staff' },
  { id: 'wand-16', slot: 'weapon', kind: 'wand', folder: 'wand-16', manifest: 'manifest.json', prefix: 'wand' },
  { id: 'armor-16', slot: 'armor', folder: 'armor-16', manifest: 'manifest.json', prefix: 'armor', piece: true },
  { id: 'robe-16', slot: 'robe', folder: 'robe-16', manifest: 'manifest.json', prefix: 'robe', piece: true },
  { id: 'helmet-16', slot: 'helmet', folder: 'helmet-16', manifest: 'manifest.json', prefix: 'helmet', piece: true },
  { id: 'shield-16', slot: 'shield', folder: 'shield-16', manifest: 'manifest.json', prefix: 'shield', piece: true },
  { id: 'boots-16', slot: 'boots', folder: 'boots-16', manifest: 'manifest.json', prefix: 'boots', piece: true },
];
export const HERO16_SETS: Readonly<Record<string, Dir16SetDef>> = Object.freeze(
  Object.fromEntries(HERO16_SET_LIST.map((set) => [set.id, set])),
);

/** Derived overlay manifest path (public/sprites/hero16/pieces.json). */
export const HERO16_PIECES_PATH = 'sprites/hero16/';

function findSet(sets: Readonly<Record<string, Dir16SetDef>>, pred: (set: Dir16SetDef) => boolean): Dir16SetDef | undefined {
  return Object.values(sets).find(pred);
}

/** Set id for the equipped weapon, or null to keep the legacy body (no weapon, staff, or set not shipped). */
export function hero16WeaponSet(
  weaponDef?: HeroWeaponInfo | null,
  sets: Readonly<Record<string, Dir16SetDef>> = HERO16_SETS,
): string | null {
  if (!weaponDef) return null;
  const kind = classifyHeroWeaponKind(weaponDef);
  return findSet(sets, (set) => set.slot === 'weapon' && set.kind === kind)?.id ?? null;
}

export interface HeroLayerEntry {
  slot: Hero16Slot;
  setId: string;
  def: Dir16SetDef;
  sex: Dir16Sex;
  /** True = derived overlay piece (item region only); false = full-body base set. */
  piece: boolean;
}

export interface HeroLayerInput {
  sex: Dir16Sex;
  weapon?: HeroWeaponInfo | null;
  /** Slot.Armor item (cuirass or robe; classified by classifyBodyArmorKind). */
  armor?: { name: string; cls?: number } | null;
  helmet?: { name: string } | null;
  shield?: { name: string } | null;
  boots?: { name: string } | null;
}

/**
 * Active 16-direction layers for one hero, in draw order: exactly one full-body
 * base set (weapon > body armor/robe > boots > helmet > shield) followed by the
 * overlay pieces of every other equipped slot (body, boots, helmet, shield last
 * because the kite shield sits in front of the body in west-facing sectors).
 *
 * Invariants:
 * - Equipping/changing a weapon replaces only the weapon layer; armor/robe,
 *   helmet, shield and boots stay in the stack.
 * - A weapon whose kind has no shipped set keeps the legacy atlas body so the
 *   held item stays visible (returns []).
 * - Bow/crossbow fills both hands (the game's equip rules already strip the
 *   off-hand shield); a stale bow/crossbow + shield pair draws the ranged weapon
 *   and skips the shield.
 * - Armor and robe are alternatives of the same body slot; never both at once.
 */
export function resolveHeroLayers(
  input: HeroLayerInput,
  sets: Readonly<Record<string, Dir16SetDef>> = HERO16_SETS,
): HeroLayerEntry[] {
  const weaponSet = input.weapon ? findSet(sets, (set) => set.slot === 'weapon' && set.kind === classifyHeroWeaponKind(input.weapon)) : undefined;
  if (input.weapon && !weaponSet) return [];
  const twoHanded = weaponSet?.kind === 'bow' || weaponSet?.kind === 'crossbow';
  const bodySlot: Hero16Slot = input.armor && classifyBodyArmorKind(input.armor) === 'robe' ? 'robe' : 'armor';
  const bodySet = input.armor ? findSet(sets, (set) => set.slot === bodySlot) : undefined;
  const helmetSet = input.helmet ? findSet(sets, (set) => set.slot === 'helmet') : undefined;
  const bootsSet = input.boots ? findSet(sets, (set) => set.slot === 'boots') : undefined;
  const shieldSet = input.shield && !twoHanded ? findSet(sets, (set) => set.slot === 'shield') : undefined;
  const baseSet = weaponSet ?? bodySet ?? bootsSet ?? helmetSet ?? shieldSet;
  if (!baseSet) return [];
  const layers: HeroLayerEntry[] = [{ slot: baseSet.slot, setId: baseSet.id, def: baseSet, sex: input.sex, piece: false }];
  const overlay = (set?: Dir16SetDef) => {
    if (set && set !== baseSet) layers.push({ slot: set.slot, setId: set.id, def: set, sex: input.sex, piece: true });
  };
  overlay(bodySet);
  overlay(bootsSet);
  overlay(helmetSet);
  overlay(shieldSet);
  return layers;
}

export interface Dir16FrameMeta {
  sector: Dir16Sector;
  bbox: readonly [number, number, number, number];
  trimmedSize: readonly [number, number];
  /** Ground line y in the 512 cell (source frame feet y1); defaults to bbox[3]. */
  groundY?: number;
}

export interface Dir16SetManifest {
  sex: Dir16Sex;
  frames: Record<Dir16Sector, Dir16FrameMeta>;
}

function asNumbers(value: unknown, length: number, label: string): number[] {
  if (!Array.isArray(value) || value.length !== length || !value.every((n) => typeof n === 'number' && Number.isFinite(n))) {
    throw new Error(`hero16 manifest: ${label} must be ${length} numbers`);
  }
  return value as number[];
}

function toFrameMeta(sector: Dir16Sector, bboxRaw: unknown, trimmedRaw: unknown, groundY?: number): Dir16FrameMeta {
  const bbox = asNumbers(bboxRaw, 4, `bbox ${sector}`) as [number, number, number, number];
  const trimmed = asNumbers(trimmedRaw, 2, `trimmed_size ${sector}`) as [number, number];
  if (bbox[0] < 0 || bbox[1] < 0 || bbox[2] > DIR16_CELL || bbox[3] > DIR16_CELL || bbox[2] <= bbox[0] || bbox[3] <= bbox[1]) {
    throw new Error(`hero16 manifest: bbox ${sector} outside the ${DIR16_CELL} cell`);
  }
  if (trimmed[0] !== bbox[2] - bbox[0] || trimmed[1] !== bbox[3] - bbox[1]) {
    throw new Error(`hero16 manifest: trimmed_size ${sector} disagrees with bbox`);
  }
  const meta: Dir16FrameMeta = { sector, bbox, trimmedSize: trimmed };
  if (groundY !== undefined) {
    if (!Number.isFinite(groundY) || groundY <= bbox[1] || groundY > DIR16_CELL) throw new Error(`hero16 manifest: invalid groundY ${sector}`);
    meta.groundY = groundY;
  }
  return meta;
}

/**
 * Normalise one sex block of a set manifest. The shipped sets use three shapes:
 * - `sword-16`: `{ male: [{ short, file, bbox_in_cell, trimmed_size }] }`
 * - `axe-16`: `{ male: { s: { bbox_in_cell, trimmed_size } } }`
 * - `bow-16` / `armor-16` / `shield-16`: `{ male: { s: { bbox, trimmed_size } } }`
 * - `helmet-16` / `boots-16` / `robe-16` / `mace-16` / `crossbow-16` / `staff-16` / `wand-16`:
 *   `{ sprites: { male: { s: { bbox_in_cell, trimmed_size, cell } } } }`
 * All read the same here and must cover all 16 sectors with bbox/trimmed agreement.
 */
export function normalizeDir16Manifest(raw: unknown, sex: Dir16Sex): Dir16SetManifest {
  if (!raw || typeof raw !== 'object') throw new Error('hero16 manifest: not an object');
  const root = raw as Record<string, unknown>;
  const block = root.sprites && typeof root.sprites === 'object'
    ? (root.sprites as Record<string, unknown>)[sex]
    : root[sex];
  if (!block || typeof block !== 'object') throw new Error(`hero16 manifest: missing ${sex}`);
  const rows: { short: unknown; bbox: unknown; trimmed: unknown }[] = [];
  if (Array.isArray(block)) {
    for (const item of block) {
      if (!item || typeof item !== 'object') throw new Error('hero16 manifest: invalid entry');
      const row = item as Record<string, unknown>;
      rows.push({ short: row.short, bbox: row.bbox_in_cell ?? row.bbox, trimmed: row.trimmed_size });
    }
  } else {
    for (const [short, item] of Object.entries(block as Record<string, unknown>)) {
      if (!item || typeof item !== 'object') throw new Error(`hero16 manifest: invalid entry ${short}`);
      const row = item as Record<string, unknown>;
      rows.push({ short, bbox: row.bbox_in_cell ?? row.bbox, trimmed: row.trimmed_size });
    }
  }
  const frames = {} as Record<Dir16Sector, Dir16FrameMeta>;
  for (const row of rows) {
    if (typeof row.short !== 'string' || !(DIR16_SECTORS as readonly string[]).includes(row.short)) {
      throw new Error(`hero16 manifest: unknown sector ${String(row.short)}`);
    }
    const sector = row.short as Dir16Sector;
    if (frames[sector]) throw new Error(`hero16 manifest: duplicate sector ${sector}`);
    frames[sector] = toFrameMeta(sector, row.bbox, row.trimmed);
  }
  const missing = DIR16_SECTORS.filter((sector) => !frames[sector]);
  if (missing.length) throw new Error(`hero16 manifest: missing sectors ${missing.join(', ')}`);
  return { sex, frames };
}

/** Normalise `public/sprites/hero16/pieces.json` for one slot key ("armor", "helmet", ...) and sex. */
export function normalizeDir16PiecesManifest(raw: unknown, pieceKey: string, sex: Dir16Sex): Dir16SetManifest {
  if (!raw || typeof raw !== 'object') throw new Error('hero16 pieces: not an object');
  const sets = (raw as Record<string, unknown>).sets;
  const slot = sets && typeof sets === 'object' ? (sets as Record<string, unknown>)[pieceKey] : undefined;
  const block = slot && typeof slot === 'object' ? (slot as Record<string, unknown>)[sex] : undefined;
  if (!block || typeof block !== 'object') throw new Error(`hero16 pieces: missing ${pieceKey}/${sex}`);
  const frames = {} as Record<Dir16Sector, Dir16FrameMeta>;
  for (const sector of DIR16_SECTORS) {
    const entry = (block as Record<string, unknown>)[sector];
    if (!entry || typeof entry !== 'object') throw new Error(`hero16 pieces: missing ${pieceKey}/${sex}/${sector}`);
    const row = entry as Record<string, unknown>;
    if (typeof row.groundY !== 'number') throw new Error(`hero16 pieces: missing groundY ${pieceKey}/${sex}/${sector}`);
    frames[sector] = toFrameMeta(sector, row.bbox, row.trimmed_size, row.groundY);
  }
  return { sex, frames };
}

export function dir16TrimmedFile(setDef: Dir16SetDef, sex: Dir16Sex, sector: Dir16Sector): string {
  return `${sex}-${setDef.prefix}-${sector}-trimmed.png`;
}

export function dir16PieceFile(sex: Dir16Sex, slot: Hero16Slot, sector: Dir16Sector): string {
  return `${sex}-${slot}-${sector}.png`;
}

export interface Dir16FramePlacement {
  /** Top-left of the trimmed PNG relative to the shared pivot, in 512-cell pixels. */
  offsetX: number;
  offsetY: number;
  width: number;
  height: number;
  /** Pivot inside the restored 512x512 frame: cell centre x, ground line (feet bottom y1). */
  pivotX: number;
  pivotY: number;
}

/** Restores the trimmed frame onto the uniform 512 cell with pivot (256, ground line). */
export function dir16FramePlacement(meta: Dir16FrameMeta): Dir16FramePlacement {
  const [x0, y0, x1, y1] = meta.bbox;
  const groundY = meta.groundY ?? y1;
  return {
    offsetX: x0 - DIR16_PIVOT_X,
    offsetY: y0 - groundY,
    width: x1 - x0,
    height: y1 - y0,
    pivotX: DIR16_PIVOT_X,
    pivotY: groundY,
  };
}

/** Top-left position (64px hero-cell display pixels) for a frame drawn under a UnitSprite anchor. */
export function dir16DisplayPlacement(
  meta: Dir16FrameMeta,
  scale = DIR16_DISPLAY_SCALE,
): { x: number; y: number; width: number; height: number } {
  const p = dir16FramePlacement(meta);
  return {
    x: p.offsetX * scale,
    y: p.offsetY * scale + DIR16_GROUND_OFFSET,
    width: p.width * scale,
    height: p.height * scale,
  };
}
