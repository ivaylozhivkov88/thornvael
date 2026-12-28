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
import {
  dir4AttackTimelineFrame,
  walkFrameForDistance,
  type AttackPhase,
} from './combat-smoothness';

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

/** 4-direction attack animation rows (S, E, N, W — 90 degree sectors). */
export const DIR4_SECTORS = ['s', 'e', 'n', 'w'] as const;
export type Dir4Sector = (typeof DIR4_SECTORS)[number];
export const DIR4_FRAMES = [1, 2, 3, 4] as const;
export type Dir4Frame = (typeof DIR4_FRAMES)[number];

/** Map a 16-sector index (0 = S, 4 = E, 8 = N, 12 = W) onto the 4 attack animation rows. */
export function dir4SectorForDir16Sector(sector: number): Dir4Sector {
  const k = ((Math.round(sector) % 16) + 16) % 16;
  return DIR4_SECTORS[Math.round(k / 4) % 4]!;
}

/** Map a sim direction index (0 = E, 4 = S, 8 = W, 12 = N) onto the 4 attack animation rows. */
export function dir4SectorForSimDir(dir: number): Dir4Sector {
  return dir4SectorForDir16Sector(dir16SectorForSimDir(dir));
}

/** 4-frame attack swing progression: age 0-7 ticks -> frames 1 (windup), 2 (raise), 3 (strike), 4 (follow-through). */
export function dir4FrameForAttackAge(age: number): Dir4Frame {
  return Math.min(4, 1 + Math.floor(Math.max(0, age) / 2)) as Dir4Frame;
}

/** Impact-aligned 4-dir attack timeline from CombatAnimation poses (windup -> strike 3 -> recovery). */
export function dir4FrameForAttackTimeline(age: number, phase?: AttackPhase): Dir4Frame {
  return dir4AttackTimelineFrame(age, phase);
}

export function dir4FrameIndex(sector: Dir4Sector, frame: Dir4Frame | number): number {
  return DIR4_SECTORS.indexOf(sector) * 4 + Math.max(0, Math.min(3, Math.round(frame) - 1));
}

export type HeroWeaponKind = 'sword' | 'dagger' | 'axe' | 'bow' | 'crossbow' | 'staff' | 'wand' | 'mace';
/** Attack-pose kinds match carrying weapon kinds (daggers have their own carry and attack sets). */
export type HeroAttackKind = HeroWeaponKind;
export interface HeroWeaponInfo {
  name: string;
  cls?: number;
  /** Original base name when a drop is unidentified (masked `name` + `trueName`). */
  trueName?: string;
}

/**
 * Canonical hero weapon classifier (render.ts re-exports this as `classifyHeroWeapon`).
 * Kept name-based to match the existing presentation, in this order: axe words,
 * crossbows/arbalests/prods, bows, wands/siphons/focuses, staffs, maces/hammers/cudgels,
 * then any remaining mage-bound weapon (cls mask 2, not a dagger) as a staff,
 * everything else is a sword. Both `name` and `trueName` are matched, like
 * isTwoHandedRanged in items.ts, so unidentified drops keep their base kind.
 */
export function classifyHeroWeaponKind(itemDef?: HeroWeaponInfo | null): HeroWeaponKind {
  if (!itemDef) return 'sword';
  const name = `${itemDef.name} ${itemDef.trueName ?? ''}`.toLowerCase();
  if (name.includes('axe') || name.includes('hatchet') || name.includes('cleaver') || name.includes('halberd') || name.includes('decapitator')) return 'axe';
  if (name.includes('crossbow') || name.includes('arbalest') || name.includes('latchet') || name.includes('gastraphetes') || name.includes('repeater') || /\bprod\b/.test(name)) return 'crossbow';
  if (name.includes('bow') || name.includes('arrow') || name.includes('windpiercer') || /wind-reader|poacher's yew|gale-rigging|recurve|willow-creek string|zephyr-bough|turnkey of the north gate/.test(name)) return 'bow';
  if (name.includes('wand') || name.includes('siphon') || name.includes('focus')) return 'wand';
  if (name.includes('staff')) return 'staff';
  if (name.includes('mace') || name.includes('hammer') || name.includes('cudgel') || name.includes('maul') || name.includes('morningstar') || name.includes('flail')) return 'mace';
  if (/dagger|\bdirk\b|stiletto|main-gauche|misericord|\bshiv\b|\bknife\b|\bkris\b/.test(name)) return 'dagger';
  if (itemDef.cls === 2) return 'staff';
  return 'sword';
}

/** Attack-pose kind: daggers swing with dagger-attack sets, every other kind matches its carrying kind. */
export function classifyHeroAttackKind(itemDef?: HeroWeaponInfo | null): HeroAttackKind | null {
  return itemDef ? classifyHeroWeaponKind(itemDef) : null;
}

export type HeroBodyKind = 'armor' | 'robe' | 'lava-armor' | 'roman-armor' | 'veil-robe';

export interface HeroBodyInfo {
  name: string;
  /** Class mask: 1 warrior, 2 mage, 3 both (mage-bound items are robes). */
  cls?: number;
  /** Item tier 1..5. */
  tier?: number;
  /** Item rarity ('normal' | 'magic' | 'rare' | 'set' | 'unique' ...). */
  rarity?: string;
}

/**
 * Body-slot (Slot.Armor) garment kind → set slot:
 * - Robes (mage class mask 2 or robe/vestment/shroud/habit/... names) use the
 *   hooded `veil-robe` at tier >= 4 or rare/set/unique rarity (Boreal/Star robes,
 *   unique cassocks and shawls), otherwise the plain `robe`.
 * - Non-robes: `roman-armor` (golden cuirass) for Roman/vanguard-themed pieces
 *   (incl. Alder Vanguard's Brigandine), `lava-armor` (cracked dark plate with
 *   lava veins) for tier-5 or fire/forge/fissure-named plates (Gothic Full Plate,
 *   Wyrmscale Cuirass, Crown-Forged, Vok's Fissure-Plate, Cinder-Wing Mantle),
 *   otherwise `armor`.
 */
export function classifyBodyArmorKind(itemDef?: HeroBodyInfo | null): HeroBodyKind {
  if (!itemDef) return 'armor';
  const name = itemDef.name.toLowerCase();
  const robe = itemDef.cls === 2 || /robe|vestment|raiment|shroud|gown|dress|cassock|habit|winding sheet|veil/i.test(name);
  if (robe) {
    const rareOrHigh = (itemDef.tier ?? 0) >= 4 || /^(rare|set|unique)$/i.test(itemDef.rarity ?? '');
    return rareOrHigh ? 'veil-robe' : 'robe';
  }
  if (/roman|legion|centurion|praetor|imperial|aurelian|eagle|laurel|gladiator|vanguard/i.test(name)) return 'roman-armor';
  if ((itemDef.tier ?? 0) >= 5 || /lava|magma|volcan|ember|cinder|pyre|flame|fire|molten|forge|fissure|ashen/i.test(name)) return 'lava-armor';
  return 'armor';
}

export type Hero16Slot = 'weapon' | 'weapon-attack' | 'weapon-attack-4dir' | 'armor' | 'robe' | 'lava-armor' | 'roman-armor' | 'veil-robe' | 'helmet' | 'shield' | 'boots' | 'body-anim';

/** 4-direction full-body animation sets (walk / cast / hit-flinch / block-parry / death). */
export type HeroBodyAnim = 'walk' | 'cast' | 'hit-flinch' | 'block-parry' | 'death';
export const HERO_BODY_ANIMS: readonly HeroBodyAnim[] = ['walk', 'cast', 'hit-flinch', 'block-parry', 'death'];
export const HERO_BODY_FRAMES = [1, 2, 3, 4] as const;
export const BODY_DIR_LONG: Readonly<Record<Dir4Sector, string>> = { s: 'south', e: 'east', n: 'north', w: 'west' };

/** Geometry of a paket12/13/14 4x4 sheet (16 dirs, S..SSW row-major), `file` relative to public/. */
export interface Dir16SheetDef {
  file: string;
  cell: readonly [number, number];
  pivot: readonly [number, number];
  /** Uniform figure scale around the feet pivot (headwear sheets normalised to the canonical height). */
  scale?: number;
}

export interface Dir16SetDef {
  id: string;
  slot: Hero16Slot;
  /** Weapon kind drawn by a weapon carry/attack set; other slots omit it. */
  kind?: HeroAttackKind;
  /** Body animation kind for `body-anim` sets. */
  anim?: HeroBodyAnim;
  /** Folder under public/art/sprites/ (or under public/ for derived body weapon pieces). */
  folder: string;
  manifest: string;
  /** File stem: `<sex>-<prefix>-<sector>-trimmed.webp`. */
  prefix: string;
  /** True when tools/make-hero16-pieces.mjs also ships a derived overlay piece for this slot. */
  piece?: boolean;
  /** 4x4 sheet layer (paket12-150 hero gear): one webp, 16 cells, axes scaled into the 512 cell space. */
  sheet?: Dir16SheetDef;
}

/**
 * Registry of shipped 16-direction sets. Adding a new weapon set is one entry
 * here (+ the decoded PNGs, manifest.json, assets.json rows); non-weapon sets
 * additionally get a piece extractor in tools/make-hero16-pieces.mjs.
 */
export const HERO16_SET_LIST: readonly Dir16SetDef[] = [
  { id: 'sword-16', slot: 'weapon', kind: 'sword', folder: 'sword-16', manifest: 'manifest.json', prefix: 'sword' },
  { id: 'sword-attack-16', slot: 'weapon-attack', kind: 'sword', folder: 'sword-attack-16', manifest: 'manifest.json', prefix: 'sword-attack' },
  { id: 'sword-attack-4dir', slot: 'weapon-attack-4dir', kind: 'sword', folder: 'sword-attack-4dir', manifest: 'manifest.json', prefix: 'sword-attack' },
  { id: 'dagger-16', slot: 'weapon', kind: 'dagger', folder: 'dagger-16', manifest: 'manifest.json', prefix: 'dagger' },
  { id: 'dagger-attack-16', slot: 'weapon-attack', kind: 'dagger', folder: 'dagger-attack-16', manifest: 'manifest.json', prefix: 'dagger-attack' },
  { id: 'dagger-attack-4dir', slot: 'weapon-attack-4dir', kind: 'dagger', folder: 'dagger-attack-4dir', manifest: 'manifest.json', prefix: 'dagger-attack' },
  { id: 'axe-16', slot: 'weapon', kind: 'axe', folder: 'axe-16', manifest: 'manifest.json', prefix: 'axe' },
  { id: 'axe-attack-16', slot: 'weapon-attack', kind: 'axe', folder: 'axe-attack-16', manifest: 'manifest.json', prefix: 'axe-attack' },
  { id: 'axe-attack-4dir', slot: 'weapon-attack-4dir', kind: 'axe', folder: 'axe-attack-4dir', manifest: 'manifest.json', prefix: 'axe-attack' },
  { id: 'mace-16', slot: 'weapon', kind: 'mace', folder: 'mace-16', manifest: 'manifest.json', prefix: 'mace' },
  { id: 'mace-attack-16', slot: 'weapon-attack', kind: 'mace', folder: 'mace-attack-16', manifest: 'manifest.json', prefix: 'mace-attack' },
  { id: 'mace-attack-4dir', slot: 'weapon-attack-4dir', kind: 'mace', folder: 'mace-attack-4dir', manifest: 'manifest.json', prefix: 'mace-attack' },
  { id: 'bow-16', slot: 'weapon', kind: 'bow', folder: 'bow-16', manifest: 'manifest.json', prefix: 'bow' },
  { id: 'bow-attack-16', slot: 'weapon-attack', kind: 'bow', folder: 'bow-attack-16', manifest: 'manifest.json', prefix: 'bow-attack' },
  { id: 'bow-attack-4dir', slot: 'weapon-attack-4dir', kind: 'bow', folder: 'bow-attack-4dir', manifest: 'manifest.json', prefix: 'bow-attack' },
  { id: 'crossbow-16', slot: 'weapon', kind: 'crossbow', folder: 'crossbow-16', manifest: 'manifest.json', prefix: 'crossbow' },
  { id: 'crossbow-attack-16', slot: 'weapon-attack', kind: 'crossbow', folder: 'crossbow-attack-16', manifest: 'manifest.json', prefix: 'crossbow-attack' },
  { id: 'crossbow-attack-4dir', slot: 'weapon-attack-4dir', kind: 'crossbow', folder: 'crossbow-attack-4dir', manifest: 'manifest.json', prefix: 'crossbow-attack' },
  { id: 'staff-16', slot: 'weapon', kind: 'staff', folder: 'staff-16', manifest: 'manifest.json', prefix: 'staff' },
  { id: 'staff-attack-16', slot: 'weapon-attack', kind: 'staff', folder: 'staff-attack-16', manifest: 'manifest.json', prefix: 'staff-attack' },
  { id: 'staff-attack-4dir', slot: 'weapon-attack-4dir', kind: 'staff', folder: 'staff-attack-4dir', manifest: 'manifest.json', prefix: 'staff-attack' },
  { id: 'wand-16', slot: 'weapon', kind: 'wand', folder: 'wand-16', manifest: 'manifest.json', prefix: 'wand' },
  { id: 'wand-attack-16', slot: 'weapon-attack', kind: 'wand', folder: 'wand-attack-16', manifest: 'manifest.json', prefix: 'wand-attack' },
  { id: 'wand-attack-4dir', slot: 'weapon-attack-4dir', kind: 'wand', folder: 'wand-attack-4dir', manifest: 'manifest.json', prefix: 'wand-attack' },
  { id: 'armor-16', slot: 'armor', folder: 'armor-16', manifest: 'manifest.json', prefix: 'armor', piece: true },
  { id: 'robe-16', slot: 'robe', folder: 'robe-16', manifest: 'manifest.json', prefix: 'robe', piece: true },
  { id: 'lava-armor-16', slot: 'lava-armor', folder: 'lava-armor-16', manifest: 'manifest.json', prefix: 'lava-armor', piece: true },
  { id: 'roman-armor-16', slot: 'roman-armor', folder: 'roman-armor-16', manifest: 'manifest.json', prefix: 'roman-armor', piece: true },
  { id: 'veil-robe-16', slot: 'veil-robe', folder: 'veil-robe-16', manifest: 'manifest.json', prefix: 'veil-robe', piece: true },
  { id: 'helmet-16', slot: 'helmet', folder: 'helmet-16', manifest: 'manifest.json', prefix: 'helmet', piece: true },
  { id: 'shield-16', slot: 'shield', folder: 'shield-16', manifest: 'manifest.json', prefix: 'shield', piece: true },
  { id: 'boots-16', slot: 'boots', folder: 'boots-16', manifest: 'manifest.json', prefix: 'boots', piece: true },
];
export const HERO16_SETS: Readonly<Record<string, Dir16SetDef>> = Object.freeze(
  Object.fromEntries(HERO16_SET_LIST.map((set) => [set.id, set])),
);

/**
 * Hero body animation sets (`<sex>-<anim>-4dir/`): 4 directions (south/east/north/west)
 * x 4 frames of the bare body, no weapon/armour/helmet/shield/boots baked in. At runtime
 * the equipped slot pieces (weapon body-piece, body armour/robe, boots, helmet, shield)
 * are stacked on top so every equipped item stays visible in every animation.
 */
export const HERO_BODY_SET_LIST: readonly Dir16SetDef[] = HERO_BODY_ANIMS.flatMap((anim) =>
  DIR16_SEXES.map((sex) => ({
    id: `${sex}-${anim}-4dir`,
    slot: 'body-anim' as const,
    anim,
    folder: `${sex}-${anim}-4dir`,
    manifest: 'manifest.json',
    prefix: anim,
  })),
);
export const HERO_BODY_SETS: Readonly<Record<string, Dir16SetDef>> = Object.freeze(
  Object.fromEntries(HERO_BODY_SET_LIST.map((set) => [set.id, set])),
);

/** Body animation set for one animation + sex. */
export function heroBodySet(anim: HeroBodyAnim, sex: Dir16Sex): Dir16SetDef | undefined {
  return HERO_BODY_SETS[`${sex}-${anim}-4dir`];
}

/** Derived 4-direction weapon overlay set (public/sprites/hero16/body-weapons/). */
export const HERO_BODY_WEAPONS_PATH = 'sprites/hero16/body-weapons/';
export const HERO_BODY_WEAPONS_MANIFEST = 'body-weapons.json';
export function heroBodyWeaponSet(kind: HeroAttackKind): Dir16SetDef {
  return {
    id: `body-weapon-${kind}`,
    slot: 'weapon',
    kind,
    folder: HERO_BODY_WEAPONS_PATH,
    manifest: HERO_BODY_WEAPONS_MANIFEST,
    prefix: kind,
    piece: true,
  };
}

/**
 * Active layers while a body animation plays, in draw order: the bare body animation
 * base first, then every equipped item as an overlay piece — weapon, body armour/robe,
 * boots, helmet, shield last (the shield overlays the raised forearm during block/parry).
 * Bow/crossbow fill both hands, so a stale shield is skipped exactly like the carrying
 * and attack stacks. Armour/robe are alternatives of the same body slot.
 */
export function resolveHeroBodyLayers(input: {
  anim: HeroBodyAnim;
  sex: Dir16Sex;
  weapon?: HeroWeaponInfo | null;
  armor?: HeroBodyInfo | null;
  helmet?: { name: string } | null;
  shield?: { name: string } | null;
  boots?: { name: string } | null;
}): HeroLayerEntry[] {
  const base = heroBodySet(input.anim, input.sex);
  if (!base) return [];
  const layers: HeroLayerEntry[] = [{ slot: 'body-anim', setId: base.id, def: base, sex: input.sex, piece: false }];
  const overlay = (set: Dir16SetDef | undefined) => {
    if (set) layers.push({ slot: set.slot, setId: set.id, def: set, sex: input.sex, piece: true });
  };
  const kind = input.weapon ? classifyHeroWeaponKind(input.weapon) : undefined;
  if (kind) overlay(heroBodyWeaponSet(kind));
  if (input.armor) overlay(findSet(HERO16_SETS, (set) => set.slot === classifyBodyArmorKind(input.armor)));
  if (input.boots) overlay(findSet(HERO16_SETS, (set) => set.slot === 'boots'));
  if (input.helmet) overlay(findSet(HERO16_SETS, (set) => set.slot === 'helmet'));
  const twoHanded = kind === 'bow' || kind === 'crossbow';
  if (input.shield && !twoHanded) overlay(findSet(HERO16_SETS, (set) => set.slot === 'shield'));
  return layers;
}

/** Body animation chosen for a hero pose: walk while moving, cast/hit/block/death clips; idle & attack keep the 16-dir sets. */
export function heroBodyAnimFor(clip: string, moving: boolean): HeroBodyAnim | null {
  if (clip === 'die') return 'death';
  if (clip === 'block') return 'block-parry';
  if (clip === 'cast') return 'cast';
  if (clip === 'hurt') return 'hit-flinch';
  if (clip === 'walk' || (clip === 'stand' && moving)) return 'walk';
  return null;
}

/**
 * Frame 1..4 of a body animation. Walk advances by distance travelled when the
 * pose carries it (fixed-point tiles; cadence then follows real speed), with
 * the legacy tick cadence as fallback. Cast/hit/block advance on clip age;
 * death holds frame 4 (no loop).
 */
export function heroBodyFrame(
  anim: HeroBodyAnim,
  age: number,
  tick: number,
  haste = false,
  walkDistFP?: number,
): Dir4Frame {
  const a = Math.max(0, age);
  const t = Math.max(0, tick);
  switch (anim) {
    case 'walk':
      if (walkDistFP !== undefined) return (walkFrameForDistance(Math.max(0, walkDistFP), 4) + 1) as Dir4Frame;
      return ((Math.floor(t / (haste ? 2 : 3)) % 4) + 1) as Dir4Frame;
    case 'cast':
      return Math.min(4, 1 + Math.floor(a / 2)) as Dir4Frame;
    case 'hit-flinch':
      return Math.min(4, 1 + Math.floor((a * 4) / 6)) as Dir4Frame;
    case 'block-parry':
      return Math.min(4, 1 + Math.floor(a / 2)) as Dir4Frame;
    case 'death':
      return Math.min(4, 1 + Math.floor(a / 3)) as Dir4Frame;
  }
}

/** Derived overlay manifest path (public/sprites/hero16/pieces.json). */
export const HERO16_PIECES_PATH = 'sprites/hero16/';

function findSet(sets: Readonly<Record<string, Dir16SetDef>>, pred: (set: Dir16SetDef) => boolean): Dir16SetDef | undefined {
  return Object.values(sets).find(pred);
}

/** Set id for the equipped weapon, or null to keep the legacy body (no weapon or set not shipped). */
export function hero16WeaponSet(
  weaponDef?: HeroWeaponInfo | null,
  sets: Readonly<Record<string, Dir16SetDef>> = HERO16_SETS,
): string | null {
  if (!weaponDef) return null;
  const kind = classifyHeroWeaponKind(weaponDef);
  return findSet(sets, (set) => set.slot === 'weapon' && set.kind === kind)?.id ?? null;
}

/** 16-direction attack-pose set id (`<weapon>-attack-16`), or null when none shipped yet. */
export function hero16AttackSet(
  weaponDef?: HeroWeaponInfo | null,
  sets: Readonly<Record<string, Dir16SetDef>> = HERO16_SETS,
): string | null {
  if (!weaponDef) return null;
  const kind = classifyHeroAttackKind(weaponDef);
  return findSet(sets, (set) => set.slot === 'weapon-attack' && set.kind === kind)?.id ?? null;
}

/** 4-direction, 4-frame attack animation set id (`<weapon>-attack-4dir`), preferred over the static 16-dir attack set. */
export function hero16Attack4Set(
  weaponDef?: HeroWeaponInfo | null,
  sets: Readonly<Record<string, Dir16SetDef>> = HERO16_SETS,
): string | null {
  if (!weaponDef) return null;
  const kind = classifyHeroAttackKind(weaponDef);
  return findSet(sets, (set) => set.slot === 'weapon-attack-4dir' && set.kind === kind)?.id ?? null;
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
  /** True while the hero is in the attack/cast pose: swap the weapon base to `<weapon>-attack-16` when shipped. */
  attack?: boolean;
  /** Slot.Armor item (cuirass or robe; classified by classifyBodyArmorKind). */
  armor?: HeroBodyInfo | null;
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
 * - While `attack` is set, the equipped weapon kind's 4-direction 4-frame
 *   animation (`*-attack-4dir`, rows S/E/N/W, frames 1..4) wins if shipped;
 *   otherwise its static 16-direction `*-attack-16` pose is the full-body base.
 *   The equipped body/boots/helmet/shield overlay pieces are still stacked on
 *   top of that attack base (shield skipped for two-handed bow/crossbow), so
 *   armour does not vanish during the attack clip.
 */
export function resolveHeroLayers(
  input: HeroLayerInput,
  sets: Readonly<Record<string, Dir16SetDef>> = HERO16_SETS,
): HeroLayerEntry[] {
  const kind = input.weapon ? classifyHeroWeaponKind(input.weapon) : undefined;
  const bodyKind = input.armor ? classifyBodyArmorKind(input.armor) : undefined;
  const bodySet = bodyKind ? findSet(sets, (set) => set.slot === bodyKind) : undefined;
  const helmetSet = input.helmet ? findSet(sets, (set) => set.slot === 'helmet') : undefined;
  const bootsSet = input.boots ? findSet(sets, (set) => set.slot === 'boots') : undefined;
  const shieldSet = input.shield ? findSet(sets, (set) => set.slot === 'shield') : undefined;
  const stack = (base: Dir16SetDef | undefined, allowShield: boolean): HeroLayerEntry[] => {
    if (!base) return [];
    const layers: HeroLayerEntry[] = [{ slot: base.slot, setId: base.id, def: base, sex: input.sex, piece: false }];
    const overlay = (set?: Dir16SetDef) => {
      if (set && set !== base) layers.push({ slot: set.slot, setId: set.id, def: set, sex: input.sex, piece: true });
    };
    overlay(bodySet);
    overlay(bootsSet);
    overlay(helmetSet);
    if (allowShield) overlay(shieldSet);
    return layers;
  };
  if (input.weapon && input.attack) {
    const attackKind = classifyHeroAttackKind(input.weapon);
    const allowShield = attackKind !== 'bow' && attackKind !== 'crossbow';
    const attack4Set = findSet(sets, (set) => set.slot === 'weapon-attack-4dir' && set.kind === attackKind);
    if (attack4Set) return stack(attack4Set, allowShield);
    const attackSet = findSet(sets, (set) => set.slot === 'weapon-attack' && set.kind === attackKind);
    if (attackSet) return stack(attackSet, allowShield);
  }
  const weaponSet = input.weapon ? findSet(sets, (set) => set.slot === 'weapon' && set.kind === kind) : undefined;
  if (input.weapon && !weaponSet) return [];
  const twoHanded = weaponSet?.kind === 'bow' || weaponSet?.kind === 'crossbow';
  const baseSet = weaponSet ?? bodySet ?? bootsSet ?? helmetSet ?? shieldSet;
  return stack(baseSet, !twoHanded);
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
 * - `sword-attack-16` / `mace-attack-16` / `dagger-attack-16` / `bow-attack-16` / `crossbow-attack-16` / `staff-attack-16` / `wand-attack-16`:
 *   `{ male: [{ short, direction, file, bbox_in_cell, trimmed_size }] }`
 * - `dagger-16`: `{ sprites: { male: [{ short, file, trimmed_file, bbox_in_cell, trimmed_size }] } }`
 * - `helmet-16` / `boots-16` / `robe-16` / `lava-armor-16` / `roman-armor-16` / `veil-robe-16` /
 *   `mace-16` / `crossbow-16` / `staff-16` / `wand-16` / `axe-attack-16`:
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
      rows.push({ short: row.short ?? row.direction, bbox: row.bbox_in_cell ?? row.bbox, trimmed: row.trimmed_size });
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

/**
 * Normalise a 4-direction attack-animation manifest:
 * `{ sprites: { male|female: [{ direction, short, frame, phase, trimmed_file, bbox_in_cell, trimmed_size }] } }`
 * into 16 frames ordered S1..S4, E1..E4, N1..N4, W1..W4.
 */
export function normalizeDir4AttackManifest(raw: unknown, sex: Dir16Sex): Dir4AttackManifest {
  if (!raw || typeof raw !== 'object') throw new Error('hero16 4dir manifest: not an object');
  const root = raw as Record<string, unknown>;
  const block = root.sprites && typeof root.sprites === 'object'
    ? (root.sprites as Record<string, unknown>)[sex]
    : root[sex];
  if (!Array.isArray(block)) throw new Error(`hero16 4dir manifest: missing ${sex} array`);
  const frames: Dir4FrameMeta[] = [];
  const seen = new Set<string>();
  for (const item of block) {
    if (!item || typeof item !== 'object') throw new Error('hero16 4dir manifest: invalid entry');
    const row = item as Record<string, unknown>;
    const direction = row.short;
    if (typeof direction !== 'string' || !(DIR4_SECTORS as readonly string[]).includes(direction)) {
      throw new Error(`hero16 4dir manifest: unknown direction ${String(direction)}`);
    }
    const frame = Number(row.frame);
    if (!Number.isInteger(frame) || frame < 1 || frame > 4) throw new Error(`hero16 4dir manifest: invalid frame ${String(row.frame)}`);
    const key = `${direction}:${frame}`;
    if (seen.has(key)) throw new Error(`hero16 4dir manifest: duplicate frame ${key}`);
    seen.add(key);
    const bbox = asNumbers(row.bbox_in_cell ?? row.bbox, 4, `bbox ${key}`) as [number, number, number, number];
    const trimmed = asNumbers(row.trimmed_size, 2, `trimmed_size ${key}`) as [number, number];
    if (bbox[0] < 0 || bbox[1] < 0 || bbox[2] > DIR16_CELL || bbox[3] > DIR16_CELL || bbox[2] <= bbox[0] || bbox[3] <= bbox[1]) {
      throw new Error(`hero16 4dir manifest: bbox ${key} outside the ${DIR16_CELL} cell`);
    }
    if (trimmed[0] !== bbox[2] - bbox[0] || trimmed[1] !== bbox[3] - bbox[1]) {
      throw new Error(`hero16 4dir manifest: trimmed_size ${key} disagrees with bbox`);
    }
    frames.push({
      direction: direction as Dir4Sector,
      frame: frame as Dir4Frame,
      phase: typeof row.phase === 'string' ? row.phase : '',
      bbox,
      trimmedSize: trimmed,
    });
  }
  for (const dir of DIR4_SECTORS) {
    for (const frame of DIR4_FRAMES) {
      if (!seen.has(`${dir}:${frame}`)) throw new Error(`hero16 4dir manifest: missing ${dir}:${frame}`);
    }
  }
  frames.sort((a, b) => dir4FrameIndex(a.direction, a.frame) - dir4FrameIndex(b.direction, b.frame));
  return { sex, frames };
}

export function dir4TrimmedFile(setDef: Dir16SetDef, sex: Dir16Sex, direction: Dir4Sector, frame: Dir4Frame): string {
  return `${sex}-${setDef.prefix}-${direction}-${frame}-trimmed.webp`;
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
  return `${sex}-${setDef.prefix}-${sector}-trimmed.webp`;
}

export function dir16PieceFile(sex: Dir16Sex, slot: Hero16Slot, sector: Dir16Sector): string {
  return `${sex}-${slot}-${sector}.webp`;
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

export interface Dir4FrameMeta {
  direction: Dir4Sector;
  frame: Dir4Frame;
  phase: string;
  bbox: readonly [number, number, number, number];
  trimmedSize: readonly [number, number];
  /** Ground line y in the 512 cell; defaults to bbox[3]. */
  groundY?: number;
}

export interface Dir4AttackManifest {
  sex: Dir16Sex;
  /** 16 frames in atlas index order: S1..S4, E1..E4, N1..N4, W1..W4. */
  frames: Dir4FrameMeta[];
}

/** Restores the trimmed frame onto the uniform 512 cell with pivot (256, ground line). */
export function dir16FramePlacement(meta: Pick<Dir16FrameMeta, 'bbox'> & { groundY?: number }): Dir16FramePlacement {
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
  meta: Pick<Dir16FrameMeta, 'bbox'> & { groundY?: number },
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

/**
 * Normalise a 4-direction body-animation manifest:
 * `{ cell: 512, rows: { south|east|north|west: { frames: [{ frame, bbox, trimmed_size }] } } }`
 * into 16 frames ordered S1..S4, E1..E4, N1..N4, W1..W4.
 */
export function normalizeDir4BodyManifest(raw: unknown): Dir4AttackManifest {
  if (!raw || typeof raw !== 'object') throw new Error('hero16 body manifest: not an object');
  const rows = (raw as Record<string, unknown>).rows;
  if (!rows || typeof rows !== 'object') throw new Error('hero16 body manifest: missing rows');
  const longToShort: Record<string, Dir4Sector> = { south: 's', east: 'e', north: 'n', west: 'w' };
  const frames: Dir4FrameMeta[] = [];
  const seen = new Set<string>();
  for (const [long, direction] of Object.entries(longToShort)) {
    const row = (rows as Record<string, unknown>)[long];
    const list = row && typeof row === 'object' ? (row as Record<string, unknown>).frames : undefined;
    if (!Array.isArray(list)) throw new Error(`hero16 body manifest: missing row ${long}`);
    for (const item of list) {
      if (!item || typeof item !== 'object') throw new Error(`hero16 body manifest: invalid entry ${direction}`);
      const entry = item as Record<string, unknown>;
      const frame = Number(entry.frame);
      if (!Number.isInteger(frame) || frame < 1 || frame > 4) throw new Error(`hero16 body manifest: invalid frame ${String(entry.frame)}`);
      const key = `${direction}:${frame}`;
      if (seen.has(key)) throw new Error(`hero16 body manifest: duplicate frame ${key}`);
      seen.add(key);
      const bbox = asNumbers(entry.bbox_in_cell ?? entry.bbox, 4, `bbox ${key}`) as [number, number, number, number];
      const trimmed = asNumbers(entry.trimmed_size, 2, `trimmed_size ${key}`) as [number, number];
      if (bbox[0] < 0 || bbox[1] < 0 || bbox[2] > DIR16_CELL || bbox[3] > DIR16_CELL || bbox[2] <= bbox[0] || bbox[3] <= bbox[1]) {
        throw new Error(`hero16 body manifest: bbox ${key} outside the ${DIR16_CELL} cell`);
      }
      if (trimmed[0] !== bbox[2] - bbox[0] || trimmed[1] !== bbox[3] - bbox[1]) {
        throw new Error(`hero16 body manifest: trimmed_size ${key} disagrees with bbox`);
      }
      frames.push({ direction, frame: frame as Dir4Frame, phase: '', bbox, trimmedSize: trimmed });
    }
  }
  for (const dir of DIR4_SECTORS) {
    for (const frame of DIR4_FRAMES) {
      if (!seen.has(`${dir}:${frame}`)) throw new Error(`hero16 body manifest: missing ${dir}:${frame}`);
    }
  }
  frames.sort((a, b) => dir4FrameIndex(a.direction, a.frame) - dir4FrameIndex(b.direction, b.frame));
  return { sex: 'male', frames };
}

/** Trimmed WebP file of a 4-direction body animation frame: `<sex>-<prefix>-<south|east|north|west>-0N-trimmed.webp`. */
export function dir4BodyTrimmedFile(setDef: Dir16SetDef, sex: Dir16Sex, direction: Dir4Sector, frame: Dir4Frame): string {
  const long = BODY_DIR_LONG[direction];
  return `${sex}-${setDef.prefix}-${long}-0${frame}-trimmed.webp`;
}

/**
 * Normalise the derived 4-direction weapon overlay manifest
 * (`public/sprites/hero16/body-weapons/body-weapons.json`):
 * `{ sets: { <kind>: { male|female: { s|e|n|w: { file, bbox, groundY, trimmed_size } } } } }`.
 */
export function normalizeBodyWeaponManifest(raw: unknown, kind: string, sex: Dir16Sex): Record<Dir4Sector, Dir4FrameMeta & { file: string }> {
  if (!raw || typeof raw !== 'object') throw new Error('hero16 body weapons: not an object');
  const sets = (raw as Record<string, unknown>).sets;
  const kindBlock = sets && typeof sets === 'object' ? (sets as Record<string, unknown>)[kind] : undefined;
  const block = kindBlock && typeof kindBlock === 'object' ? (kindBlock as Record<string, unknown>)[sex] : undefined;
  if (!block || typeof block !== 'object') throw new Error(`hero16 body weapons: missing ${kind}/${sex}`);
  const out = {} as Record<Dir4Sector, Dir4FrameMeta & { file: string }>;
  for (const dir of DIR4_SECTORS) {
    const entry = (block as Record<string, unknown>)[dir];
    if (!entry || typeof entry !== 'object') throw new Error(`hero16 body weapons: missing ${kind}/${sex}/${dir}`);
    const row = entry as Record<string, unknown>;
    if (typeof row.file !== 'string') throw new Error(`hero16 body weapons: missing file ${kind}/${sex}/${dir}`);
    const bbox = asNumbers(row.bbox, 4, `weapon bbox ${kind}/${sex}/${dir}`) as [number, number, number, number];
    const trimmed = asNumbers(row.trimmed_size, 2, `weapon trimmed_size ${kind}/${sex}/${dir}`) as [number, number];
    if (bbox[0] < 0 || bbox[1] < 0 || bbox[2] > DIR16_CELL || bbox[3] > DIR16_CELL || bbox[2] <= bbox[0] || bbox[3] <= bbox[1]) {
      throw new Error(`hero16 body weapons: bbox ${kind}/${sex}/${dir} outside the ${DIR16_CELL} cell`);
    }
    if (trimmed[0] !== bbox[2] - bbox[0] || trimmed[1] !== bbox[3] - bbox[1]) {
      throw new Error(`hero16 body weapons: trimmed_size ${kind}/${sex}/${dir} disagrees with bbox`);
    }
    const groundY = typeof row.groundY === 'number' && Number.isFinite(row.groundY) ? row.groundY : bbox[3];
    out[dir] = { direction: dir, frame: 1, phase: '', bbox, trimmedSize: trimmed, groundY, file: row.file };
  }
  return out;
}
