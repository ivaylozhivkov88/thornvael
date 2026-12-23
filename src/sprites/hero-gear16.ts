/**
 * Hero 16-direction gear sheets from paket 12/13/14 (hero units 120-150).
 *
 * The paket sheets are full-body 16-direction drawings (4x4, S..SSW) of a hero wearing a
 * specific item combination, with optional action poses (focus cast, shield block,
 * two-handed sword / crossbow attack-hit-death-special, masked headwear pieces).
 * They sit on top of the legacy slot-layer registry (`resolveHeroLayers`) as an override:
 * when the equipped gear matches a paket sheet, that sheet replaces the base layer;
 * otherwise `resolveHeroGearLayers` returns null and the legacy stack stays untouched.
 *
 * Rules kept from the game:
 * - Focus items (Novice Glass Focus .. Eye of the Cosmos) occupy the shield slot but are
 *   NOT shields: they never draw block/shield-bash art and `heroHasShield` rejects them.
 * - Headwear (120-131) is a masked head-region piece sheet stacked on any base layer.
 * - Named shields (132-135) use their block sheet for the block clip and their block sheet
 *   as the carry base while a sword/empty hand is held (full-body sword+shield art).
 * - Weapon gear sets (141-150) bake weapon + armour/robe (+ shield/quiver/orb) and keep
 *   the same geometry in every clip, so armour never drops during attack.
 * - Pure module (no pixi import) so tests and `shield-rule` can import it in node.
 */
import {
  DIR16_CELL,
  HERO16_SETS,
  resolveHeroLayers,
  type Dir16SetDef,
  type Dir16Sex,
  type Hero16Slot,
  type HeroLayerEntry,
  type HeroLayerInput,
} from './hero16';
import { GEAR16_SHEETS, type Gear16SheetData } from './hero-gear16-data';

export interface HeroGearInput extends HeroLayerInput {
  /** Animation clip from CombatAnimation ('stand' | 'walk' | 'attack' | 'cast' | 'hurt' | 'block' | 'die') or 'special'. */
  clip?: string;
}

interface WeaponGearRule {
  set: string;
  kind: string;
  test: (name: string) => boolean;
}

/** Ordered weapon → paket sheet rules (first match wins). */
const WEAPON_GEAR_RULES: readonly WeaponGearRule[] = [
  { set: 'sword-shield', kind: 'sword-shield', test: (n) => /warden'?s arming blade/.test(n) },
  { set: 'axe-shield', kind: 'axe-shield', test: (n) => /quarry-splitting axe/.test(n) },
  { set: 'mace-shield', kind: 'mace-shield', test: (n) => /foundry sledge mace/.test(n) },
  { set: 'spear', kind: 'spear', test: (n) => /\bspear\b|\bpike\b|\blance\b|\bhalberd\b|\bglaive\b|\bpartisan\b|\bjavelin\b|\bharpoon\b|\btrident\b/.test(n) },
  { set: 'claymore', kind: 'claymore', test: (n) => /claymore|greatsword|two-handed|two handed|zweihander/.test(n) },
  { set: 'crossbow', kind: 'crossbow', test: (n) => /crossbow|arbalest|latchet|gastraphetes|repeater|\bprod\b/.test(n) },
  { set: 'bow', kind: 'bow', test: (n) => /bow|arrow|windpiercer|wind-reader|poacher's yew|gale-rigging|recurve|willow-creek string|zephyr-bough|turnkey of the north gate/.test(n) },
  { set: 'wand', kind: 'wand', test: (n) => /wand|siphon|focus/.test(n) },
  { set: 'staff', kind: 'staff', test: (n) => /staff/.test(n) },
  { set: 'dagger', kind: 'dagger', test: (n) => /dagger|\bdirk\b|stiletto|main-gauche|misericord|\bshiv\b|\bknife\b|\bkris\b/.test(n) },
];

/** Exact helmet names (public/data/items.json) → masked headwear piece set. */
export const HEAD_GEAR_SETS: Readonly<Record<string, string>> = Object.freeze({
  'iron helm': 'head-120',
  'steel helm': 'head-121',
  'steel basinet': 'head-122',
  'dread crest helm': 'head-123',
  'leather cap': 'head-124',
  'scholar hat': 'head-125',
  'wizard hat': 'head-126',
  'apprentice circlet': 'head-127',
  'sage cowl': 'head-128',
  'archmage diadem': 'head-129',
  'stalker hood': 'head-130',
  'shadow mask': 'head-131',
});

/** Exact shield-slot names → paket sheet set; `focus` marks mage offhand focuses (not shields). */
export const SHIELD_GEAR_SETS: Readonly<Record<string, { set: string; focus: boolean }>> = Object.freeze({
  'wooden buckler': { set: 'sh-wooden-buckler', focus: false },
  'iron shield': { set: 'sh-iron', focus: false },
  'tower shield': { set: 'sh-tower', focus: false },
  'knight shield': { set: 'sh-knight', focus: false },
  'mithril gale buckler': { set: 'sh-mithril-buckler', focus: false },
  'steel kite shield': { set: 'sh-steel-kite', focus: false },
  'aegis of the citadel': { set: 'sh-aegis', focus: false },
  'novice glass focus': { set: 'fc-novice-glass', focus: true },
  'chiseled quartz focus': { set: 'fc-chiseled-quartz', focus: true },
  'astral sphere': { set: 'fc-astral-sphere', focus: true },
  'radiant spell-mirror': { set: 'fc-radiant-mirror', focus: true },
  'eye of the cosmos': { set: 'fc-eye-cosmos', focus: true },
});

const norm = (name: string | undefined | null): string => (name ?? '').trim().toLowerCase();

/** True when the shield-slot item is a mage focus (sphere/mirror), never a real shield. */
export function isFocusOffhandName(name: string | undefined | null): boolean {
  return norm(name) in SHIELD_GEAR_SETS && SHIELD_GEAR_SETS[norm(name)]!.focus;
}

/** Paket weapon gear set id for an equipped weapon name, or null for legacy weapons. */
export function gear16WeaponSet(item?: { name: string; trueName?: string } | null): string | null {
  if (!item) return null;
  const name = `${item.name} ${item.trueName ?? ''}`.toLowerCase();
  return WEAPON_GEAR_RULES.find((rule) => rule.test(name))?.set ?? null;
}

/** Headwear piece set id for an equipped helmet name, or null when the legacy helmet overlay applies. */
export function gear16HeadSet(helmet?: { name: string } | null): string | null {
  if (!helmet) return null;
  return HEAD_GEAR_SETS[norm(helmet.name)] ?? null;
}

/** Shield-slot paket sheet info (real shield or focus), or null. */
export function gear16ShieldInfo(shield?: { name: string } | null): { set: string; focus: boolean } | null {
  if (!shield) return null;
  return SHIELD_GEAR_SETS[norm(shield.name)] ?? null;
}

/** Which sheet clip backs a requested animation clip for a gear set (null = no sheet for that clip). */
export function gear16SheetClip(setId: string, clip: string): string | null {
  const clips = GEAR16_SHEETS[setId];
  if (!clips) return null;
  const order: Record<string, readonly string[]> = {
    stand: ['carry', 'piece'],
    walk: ['carry', 'piece'],
    attack: ['attack', 'carry'],
    cast: ['cast', 'attack', 'carry'],
    hurt: ['hit'],
    die: ['death'],
    special: ['special', 'carry'],
    block: ['block', 'cast', 'carry'],
    'shield-bash': ['shield-bash', 'block', 'cast'],
  };
  for (const c of order[clip] ?? []) if (clips[c]) return c;
  return null;
}

/** Build the Dir16SetDef for one sheet layer (geometry comes from the generated data module). */
export function gear16SheetDef(setId: string, clip: string, sex: Dir16Sex, slot: Hero16Slot): Dir16SetDef | null {
  const data: Gear16SheetData | undefined = GEAR16_SHEETS[setId]?.[clip]?.[sex];
  if (!data) return null;
  return {
    id: `${setId}@${clip}`,
    slot,
    folder: 'sprites/hero16/paket/',
    manifest: '',
    prefix: setId,
    sheet: { file: data.file, cell: data.cell, pivot: data.pivot, scale: data.scale },
  };
}

function sheetLayer(setId: string, clip: string, sex: Dir16Sex, slot: Hero16Slot): HeroLayerEntry | null {
  const def = gear16SheetDef(setId, clip, sex, slot);
  return def ? { slot, setId: def.id, def, sex, piece: false } : null;
}

/** 512-cell pixel placement width/height of a sheet frame (for guard tests). */
export function gear16SheetFrameSize(data: Gear16SheetData): { width: number; height: number } {
  const extra = data.scale ?? 1;
  return {
    width: (DIR16_CELL / data.cell[0]) * data.cell[0] * extra,
    height: (DIR16_CELL / data.cell[1]) * data.cell[1] * extra,
  };
}

/** Legacy stack with the focus shield overlay dropped and/or the helmet piece swapped for new headwear. */
function legacyWithGear(input: HeroGearInput, headSet: string | null, dropShieldOverlay: boolean): HeroLayerEntry[] | null {
  const legacy = resolveHeroLayers(input, HERO16_SETS);
  if (!legacy.length) return null;
  const head = headSet ? sheetLayer(headSet, 'piece', input.sex, 'helmet') : null;
  const out = legacy.flatMap((entry) => {
    if (dropShieldOverlay && entry.slot === 'shield') return [];
    if (head && entry.slot === 'helmet') return [head];
    return [entry];
  });
  if (head && !out.some((entry) => entry.slot === 'helmet')) {
    // Insert the headwear piece right before the shield overlay (or at the end).
    const shieldIdx = out.findIndex((entry) => entry.slot === 'shield');
    if (shieldIdx >= 0) out.splice(shieldIdx, 0, head);
    else out.push(head);
  }
  return out;
}

/**
 * Resolve the active 16-direction hero layers for the current clip, preferring the paket
 * gear sheets when the equipped combo matches one. Returns null when nothing from paket
 * applies, so the caller keeps the legacy `resolveHeroLayers` / body-anim path.
 */
export function resolveHeroGearLayers(input: HeroGearInput): HeroLayerEntry[] | null {
  const clip = input.clip ?? (input.attack ? 'attack' : 'stand');
  const sex = input.sex;
  const headSet = gear16HeadSet(input.helmet);
  const shieldInfo = gear16ShieldInfo(input.shield);
  const weaponSet = gear16WeaponSet(input.weapon);

  // Focus in the shield slot = offhand casting focus (never a shield). On cast it shows
  // its focus sheet (orb / spell-mirror / eye raised) with whatever weapon is held.
  if (shieldInfo?.focus && clip === 'cast') {
    const focusCast = sheetLayer(shieldInfo.set, 'cast', sex, 'shield');
    if (focusCast) return [focusCast];
  }

  if (weaponSet) {
    // Walking always uses the 4-dir body-animation strip (plus gear-adapted overlays).
    if (clip === 'walk') return null;
    const sheetClip = gear16SheetClip(weaponSet, clip);
    if (sheetClip && !(sheetClip === 'carry' && (clip === 'hurt' || clip === 'die'))) {
      const base = sheetLayer(weaponSet, sheetClip, sex, 'weapon');
      if (base) {
        const layers = [base];
        if (headSet) {
          const head = sheetLayer(headSet, 'piece', sex, 'helmet');
          if (head) layers.push(head);
        }
        return layers;
      }
    }
    // No paket sheet for this clip (hurt/die without hit/death art): fall back to the legacy
    // body animation / stack; render adapts that stack through `adaptHeroBodyLayers` /
    // `legacyWithGear` so the new headwear and the focus rule still apply.
    if (clip === 'hurt' || clip === 'die') return null;
    return legacyWithGear(input, headSet, shieldInfo?.focus === true);
  }

  if (shieldInfo) {
    if (shieldInfo.focus) {
      // Focus = offhand casting focus, never a shield: cast pose uses the focus sheet,
      // every other clip keeps the legacy stack minus the (wrong) shield overlay.
      if (clip === 'cast') {
        const cast = sheetLayer(shieldInfo.set, 'cast', sex, 'shield');
        if (cast) return [cast];
      }
      if (clip === 'walk' || clip === 'block') return null;
      return legacyWithGear(input, headSet, true);
    }
    if (clip === 'block' || clip === 'shield-bash') {
      const sheetClip = gear16SheetClip(shieldInfo.set, clip) ?? 'block';
      const block = sheetLayer(shieldInfo.set, sheetClip, sex, 'shield');
      if (block) return headSet ? [block, ...(sheetLayer(headSet, 'piece', sex, 'helmet') ? [sheetLayer(headSet, 'piece', sex, 'helmet')!] : [])] : [block];
    }
    // Named shield carried with a sword (or empty hand): the block sheet is the sword+shield
    // art and doubles as the standing carry base. Other weapons keep the legacy overlays.
    const weaponName = input.weapon ? `${input.weapon.name} ${input.weapon.trueName ?? ''}`.toLowerCase() : '';
    const swordLike = !input.weapon || /sword|blade|arming/.test(weaponName);
    if (clip === 'stand' && swordLike) {
      const carry = sheetLayer(shieldInfo.set, 'block', sex, 'shield');
      if (carry) {
        const layers = [carry];
        if (headSet) {
          const head = sheetLayer(headSet, 'piece', sex, 'helmet');
          if (head) layers.push(head);
        }
        return layers;
      }
    }
  }

  if (clip === 'walk' || clip === 'block') return null;
  if (headSet || shieldInfo?.focus) return legacyWithGear(input, headSet, shieldInfo?.focus === true);
  return null;
}

/**
 * Adapt the 4-dir body-animation stack (`resolveHeroBodyLayers`) to paket gear: drop the
 * shield overlay for focus items (they are not shields) and swap the old helmet overlay
 * for the matching paket headwear piece. The bare body-anim base comes first and is kept.
 */
export function adaptHeroBodyLayers(layers: readonly HeroLayerEntry[], input: HeroGearInput): HeroLayerEntry[] {
  if (!layers.length) return [];
  const headSet = gear16HeadSet(input.helmet);
  const focus = gear16ShieldInfo(input.shield)?.focus === true;
  if (!headSet && !focus) return [...layers];
  const head = headSet ? sheetLayer(headSet, 'piece', input.sex, 'helmet') : null;
  const out = layers.flatMap((entry) => {
    if (focus && entry.slot === 'shield') return [];
    if (head && entry.slot === 'helmet') return [head];
    return [entry];
  });
  if (head && !out.some((entry) => entry.slot === 'helmet')) {
    const shieldIdx = out.findIndex((entry) => entry.slot === 'shield');
    if (shieldIdx >= 0) out.splice(shieldIdx, 0, head);
    else out.push(head);
  }
  return out;
}
