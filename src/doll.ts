import { Cls, kitCls } from './sim/item-types';
import extraLayersJson from './doll-layers.json';

/** Paperdoll: painted overlay layers on a painted base body. Layers are cut from our own
 * generated renders (tools/make-doll-layers.py or tools/extract-layer.py). Percent boxes are relative to the base image, or full-canvas (inset: 0).
 * `rot` rotates the layer about (`ox`,`oy`) percent of its own box - the anatomical point a
 * fitted layer pivots on, e.g. a weapon's grip or a helmet's brim. */
export interface DollLayer { file: string; dir?: string; x: number; y: number; w: number; h: number; full?: boolean; rot?: number; ox?: number; oy?: number; clip?: number[]; armFile?: string; eraserFile?: string; cutFile?: string; bowCutFile?: string; paintedSkin?: boolean }
export interface DollSet { gripHand: 'left' | 'right'; base: string; baseFilter?: string; layerFilter?: string; layers: Record<string, DollLayer> }

const EXTRA_LAYERS = extraLayersJson as Record<'warrior-m' | 'warrior-f' | 'mage-m' | 'mage-f', Record<string, DollLayer>>;

/** Draw order of the worn slots, lowest first. The slot a layer belongs to is the only thing
 * that decides what covers what; there is no per-layer z and no silent fallback.
 *
 *   boots < armor < gloves (free hand) < shield / offhand-mage < helm < weapon < gripping glove
 *
 * A shield stays under the helm (a raised helm never sinks into the shield), a weapon stays over
 * the helm (it is held in front of the chest and may cross the face), and the gripping glove is
 * the topmost worn piece so the fist visibly wraps the shaft on every body.
 *
 * `back` and `front` are deliberately absent. `buildDoll` paints every overlay over the base
 * body, so a "behind the body" slot cannot be drawn at all (it would sit on top of the torso),
 * and a "front" slot above the weapon would cover the face and the helm. Both are refused by
 * `npm run check:doll` instead of being silently ordered somewhere. */
export const LAYER_ORDER: Readonly<Record<string, number>> = {
  arm_eraser: 5,
  boots: 10,
  weapon_arm: 15,
  armor: 20,
  gloves: 30,
  shield: 40,
  'offhand-mage': 40,
  helm: 50,
  weapon: 60,
};

/** Level of the gripping hand's glove: the only layer painted over the weapon. */
export const GRIP_GLOVE_ORDER = 65;

/** Key prefix -> base slot, for layers that exist only as a variant of a slot. */
const SLOT_ALIASES: ReadonlyArray<readonly [RegExp, string]> = [
  [/^arm-eraser/, 'arm_eraser'],
  [/^boots-[lr]$/, 'boots'],
  [/^weapon-arm/, 'weapon_arm'],
  [/^robe-/, 'armor'],
  [/^gloves-[lr]$/, 'gloves'],
  [/^shield-/, 'shield'],
  [/^offhand-mage-/, 'offhand-mage'],
  [/^weapon-/, 'weapon'],
];

/** Base slot of a layer key ('shield-kite:Name' -> 'shield'), or null for a key that has no
 *  slot at all (a typo, or a `back`/`front` overlay that cannot be drawn). */
export function dollSlotOf(key: string): string | null {
  const raw = key.split(':')[0]!;
  for (const [re, slot] of SLOT_ALIASES) if (re.test(raw)) return slot;
  return raw in LAYER_ORDER ? raw : null;
}

/** 'left'/'right' for a half layer ('gloves-r', 'boots-l'), else null. */
export function dollSideOf(key: string): 'left' | 'right' | null {
  const raw = key.split(':')[0]!;
  return /-l$/.test(raw) ? 'left' : /-r$/.test(raw) ? 'right' : null;
}

/** Paint order of one layer key. A layer with no known slot is an error (`check:doll` fails on
 * it); at runtime it is painted last so the mistake is visible instead of hidden under the body. */
export function dollLayerOrder(key: string, gripHand: 'left' | 'right'): number {
  const slot = dollSlotOf(key);
  if (!slot) return GRIP_GLOVE_ORDER;
  const level = LAYER_ORDER[slot]!;
  if (slot === 'gloves' && dollSideOf(key) === gripHand) return GRIP_GLOVE_ORDER;
  return level;
}

/** Archers carry no shield, so they reuse the warrior body and armour without the base-set
 * shield layer that now lives in the same table. */
function withoutBaseShield(layers: Record<string, DollLayer>): Record<string, DollLayer> {
  const { shield, ...rest } = layers;
  void shield;
  return rest;
}

/** Non-sword warrior weapons are fitted like every other layer and live in doll-layers.json
 * alongside the rest; the runtime only reads that table. */
const SETS: Record<string, DollSet> = {
  'warrior-m': {
    gripHand: 'left',
    base: 'doll-new/warrior-m-base.png',
    layers: { ...EXTRA_LAYERS['warrior-m'] },
  },
  'warrior-f': {
    gripHand: 'left',
    base: 'doll-new/warrior-f-base.png',
    layers: { ...EXTRA_LAYERS['warrior-f'] },
  },
  'mage-m': {
    gripHand: 'left',
    base: 'doll-new/warrior-m-base.png',
    layers: { ...EXTRA_LAYERS['mage-m'] },
  },
  'mage-f': {
    gripHand: 'right',
    base: 'doll-new/warrior-f-base.png',
    layers: { ...EXTRA_LAYERS['mage-f'] },
  },
  'archer-m': {
    gripHand: 'left',
    base: 'doll-new/warrior-m-base.png',
    baseFilter: 'hue-rotate(85deg) saturate(0.85) brightness(0.95)',
    layerFilter: 'hue-rotate(70deg) saturate(0.8) brightness(0.95)',
    layers: withoutBaseShield(EXTRA_LAYERS['warrior-m']),
  },
  'archer-f': {
    gripHand: 'left',
    base: 'doll-new/warrior-f-base.png',
    baseFilter: 'hue-rotate(85deg) saturate(0.85) brightness(0.95)',
    layerFilter: 'hue-rotate(70deg) saturate(0.8) brightness(0.95)',
    layers: withoutBaseShield(EXTRA_LAYERS['warrior-f']),
  },
  'necromancer-m': {
    gripHand: 'left',
    base: 'doll-new/warrior-m-base.png',
    baseFilter: 'saturate(0.45) contrast(1.12) brightness(0.85)',
    layerFilter: 'saturate(0.4) contrast(1.1) brightness(0.85)',
    layers: { ...EXTRA_LAYERS['mage-m'] },
  },
  'necromancer-f': {
    gripHand: 'right',
    base: 'doll-new/warrior-f-base.png',
    baseFilter: 'saturate(0.45) contrast(1.12) brightness(0.85)',
    layerFilter: 'saturate(0.4) contrast(1.1) brightness(0.85)',
    layers: { ...EXTRA_LAYERS['mage-f'] },
  },
};

export function dollSet(cls: number, female: boolean): DollSet | null {
  const names = ['warrior', 'mage', 'archer', 'necromancer'] as const;
  const role = names[cls] ?? (kitCls(cls) === Cls.Mage ? 'mage' : 'warrior');
  return SETS[`${role}-${female ? 'f' : 'm'}`] ?? null;
}

const SLOT_KEY = ['weapon', 'shield', 'helm', 'armor', 'boots', null, null, null] as const;

const WEAPON_KINDS: Array<[string, RegExp]> = [
  // Word-bounded spear/pike/lance: "Spiked Cudgel" must stay a mace, not a pike.
  ['spear', /\b(spear|pike|lance|halberd|glaive)s?\b/],
  ['bow', /bow|arbalest|windpiercer/],
  ['axe', /axe|cleaver|decapitator/],
  ['mace', /mace|cudgel|morningstar|hammer|maul|club|flail/],
  ['dagger', /dagger|stiletto|rondel|poignard|gauche|dirk|needle|knife/],
  // Q82: magic implements (named wands/focuses/scepters, staves/branches) must land on the
  // anchored wand/staff layer instead of the generic fallback (which on mage was the old
  // lantern-staff box and on warrior an upside-down sword).
  ['wand', /\b(wand|focus|scepter|sceptre|spire|rod|twig|baton)s?\b/],
  ['staff', /\b(staff|stave|crozier|crosier|bough|branch|pillar)s?\b/],
];

/** Weapon family by item name; null keeps the set's default painted weapon (sword or staff). */
export function weaponKind(name: string): string | null {
  const n = name.toLowerCase();
  return WEAPON_KINDS.find(([, re]) => re.test(n))?.[0] ?? null;
}

/** Non-plate armour reuses the painted plate shapes with a material colouring. */
export function materialFilter(name: string): string {
  const n = name.toLowerCase();
  if (/leather|hide|jerkin/.test(n)) return 'sepia(.85) saturate(1.7) brightness(.68)';
  if (/cloth|robe|tunic|padded|gambeson|quilted|silk|linen/.test(n)) return 'sepia(.55) saturate(.7) brightness(1.18) contrast(.8)';
  if (/chain|\bmail\b|ringmail/.test(n)) return 'grayscale(.5) brightness(.76) contrast(1.35)';
  return '';
}

const SHIELD_KINDS: Array<[string, RegExp]> = [
  ['buckler', /buckler/],
  ['kite', /kite/],
  ['targe', /targe/],
  ['tower', /tower|pavise|bulwark|bastion/],
  ['heater', /heater|knight/],
  ['round', /round|iron shield|aegis|galley/],
  ['spiked', /spiked|barbarian/],
  ['bone', /bone|necro/],
];

/**
 * Q150: base headgear that should reuse an already approved painted head layer instead of the
 * generic plate sallet. Keys are the layer names that exist in every figure table; only the
 * layer key changes, no art is edited.
 */
const HELM_LAYER_ALIASES: Readonly<Record<string, string>> = {
  'Leather Cap': 'helm:Thorn-Thicket Cap',
  'Scholar Hat': 'helm:Conclave Grounding Hat',
  'Wizard Hat': "helm:Hedge-Tutor's Hat",
  'Apprentice Circlet': "helm:High Assayer's Diadem",
  'Archmage Diadem': "helm:High Assayer's Diadem",
  'Sage Cowl': 'helm:Midge-Veil Hood',
  'Stalker Hood': 'helm:Midge-Veil Hood',
  'Shadow Mask': 'helm:Inquisition Sight-Veil',
};

const OFFHAND_KINDS: Array<[string, RegExp]> = [
  ['orb', /orb|sphere/],
  ['tome', /tome|notes|codex|grimoire/],
  ['mirror', /mirror|astrolabe/],
  ['focus', /focus|prism|lens|eye|scales/],
];

/** Layer key for a slot: a unique item with its own painted look ('slot:Item Name') wins over the generic slot look. */
export function lookFor(set: DollSet, slot: number, _tier: number, name?: string): string | null {
  const k = SLOT_KEY[slot];
  if (!k) return null;
  if (name && set.layers[`${k}:${name}`]) return `${k}:${name}`;
  // Item boots are fitted per foot and only exist as the two halves; the pair key is the
  // logical name of the item, which wornDoll expands into 'boots-l:' and 'boots-r:'.
  if (name && k === 'boots' && set.layers[`boots:${name}`]) return `boots:${name}`;
  if (name && k === 'boots' && set.layers[`boots-l:${name}`] && set.layers[`boots-r:${name}`]) return `boots:${name}`;
  if (name && k === 'helm') {
    const alias = HELM_LAYER_ALIASES[name];
    if (alias && set.layers[alias]) return alias;
  }
  if (k === 'shield' && name) {
    if (set.layers[`offhand-mage:${name}`]) return `offhand-mage:${name}`;
    const n = name.toLowerCase();
    const sk = SHIELD_KINDS.find(([, re]) => re.test(n))?.[0];
    if (sk && set.layers[`shield-${sk}`]) return `shield-${sk}`;
    const ok = OFFHAND_KINDS.find(([, re]) => re.test(n))?.[0];
    if (ok && set.layers[`offhand-mage-${ok}`]) return `offhand-mage-${ok}`;
  }
  const kind = k === 'weapon' && name ? weaponKind(name) : null;
  if (kind && set.layers[`weapon-${kind}`]) return `weapon-${kind}`;
  return set.layers[k] ? k : null;
}

/** Tier tint (item tier 1..5): rusty bronze, plain steel, bright, gilded, mystic violet. Layers stay shared. */
const TIER_FILTER: Record<number, string> = {
  1: 'sepia(.45) saturate(.8) brightness(.9)',
  3: 'saturate(1.1) brightness(1.06)',
  4: 'sepia(.35) saturate(1.8) hue-rotate(-12deg) brightness(1.1)',
  5: 'saturate(1.5) hue-rotate(230deg) brightness(1.1)',
};
export const tierFilter = (tier: number): string => TIER_FILTER[tier] ?? '';

export type DollKey = { key: string; tier: number; filter?: string; slot?: number };

/** Q151 live equip effect: when an item is equipped/unequipped/swapped, the new layer pops into
 *  the hand with a short flash instead of a silent static repaint. The portrait DOM is rebuilt
 *  on every render, so this animates the freshly-built layers in place (no extra re-render).
 *  Returns true when an animation ran. No-op (false) when nothing changed or the platform has
 *  no Web Animations API (tests/old engines). */
export function dollSwapEffect(box: HTMLElement, prevEq: readonly number[], eq: readonly number[], duration = 340): boolean {
  const changed: number[] = [];
  for (let s = 0; s < Math.max(prevEq.length, eq.length); s++) if ((prevEq[s] ?? -1) !== (eq[s] ?? -1)) changed.push(s);
  if (!changed.length) return false;
  const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return false;
  let ran = false;
  box.classList?.add('doll-swap');
  for (let i = 0; i < changed.length; i++) {
    const slot = changed[i]!;
    const layers = Array.from(box.querySelectorAll<HTMLElement>(`[data-layer="${slot}"]`));
    for (let n = 0; n < layers.length; n++) {
      const layer = layers[n]!;
      if (typeof layer.animate !== 'function') continue;
      const delay = i * 55 + n * 35;
      layer.animate([
        { opacity: 0.15, transform: 'translateY(10px) scale(1.07)', filter: 'brightness(2.2) saturate(1.4)' },
        { opacity: 1, transform: 'translateY(-2px) scale(0.985)', filter: 'brightness(1.18)', offset: 0.68 },
        { opacity: 1, transform: 'none', filter: 'brightness(1)' },
      ], { duration, delay, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
      ran = true;
    }
  }
  // Golden spell-flash + sweep over the whole figure; inline styles and WAAPI only (no CSS files).
  const flash = document.createElement('div');
  flash.className = 'doll-swap-flash';
  flash.setAttribute('aria-hidden', 'true');
  flash.style.cssText = 'position:absolute;inset:0;pointer-events:none;mix-blend-mode:screen;border-radius:10px;' +
    'background:linear-gradient(180deg,rgba(255,255,255,0) 30%,rgba(255,236,170,.42) 48%,rgba(255,196,80,.12) 62%,rgba(255,196,80,0) 74%),' +
    'radial-gradient(ellipse at 50% 44%,rgba(255,238,180,.5),rgba(255,196,80,0) 68%);';
  box.append(flash);
  if (typeof flash.animate === 'function') {
    const sweep = flash.animate([
      { opacity: 0, transform: 'translateY(-14%) scale(0.98)' },
      { opacity: 0.95, transform: 'translateY(0) scale(1)', offset: 0.35 },
      { opacity: 0, transform: 'translateY(10%) scale(1.02)' },
    ], { duration: Math.round(duration * 1.35), easing: 'ease-out' });
    sweep.addEventListener?.('finish', () => flash.remove());
    ran = true;
  } else {
    flash.remove();
  }
  return ran;
}

/** The painted figure wearing what `defAt` reports per equipment slot. */
export function wornDoll(set: DollSet, defAt: (slot: number) => { name: string; tier?: number } | undefined, base: string): HTMLElement {
  const keys: DollKey[] = [];
  // Slot-by-slot wear; the paint order is decided by `dollLayerOrder`, not by this list.
  for (const slot of [3, 4, 7, 0, 1, 2]) {
    const def = defAt(slot);
    if (!def) continue;
    if (slot === 7 && set.layers[`gloves-l:${def.name}`] && set.layers[`gloves-r:${def.name}`]) {
      const t = def.tier ?? 1;
      const f = materialFilter(def.name);
      keys.push({ key: `gloves-l:${def.name}`, tier: t, filter: f, slot });
      keys.push({ key: `gloves-r:${def.name}`, tier: t, filter: f, slot });
      continue;
    }
    // Item boots are fitted per foot, so the pair key never exists on its own.
    if (slot === 4 && set.layers[`boots-l:${def.name}`] && set.layers[`boots-r:${def.name}`]) {
      const t = def.tier ?? 1;
      keys.push({ key: `boots-l:${def.name}`, tier: t, filter: '', slot });
      keys.push({ key: `boots-r:${def.name}`, tier: t, filter: '', slot });
      continue;
    }
    const key = lookFor(set, slot, def.tier ?? 1, def.name);
    if (key) keys.push({ key, tier: def.tier ?? 1, filter: slot > 1 ? materialFilter(def.name) : '', slot });
  }
  return buildDoll(set, keys, base);
}

export function buildDoll(set: DollSet, keys: Array<string | DollKey>, base: string): HTMLElement {
  const box = document.createElement('div');
  box.className = 'doll-stack';
  const img = document.createElement('img');
  img.src = `${base}townart/${set.base}`;
  img.alt = '';
  if (set.baseFilter) img.style.filter = set.baseFilter;
  box.append(img);
  type RenderEntry = { key: string; layer: DollLayer; file: string; order: number; slot?: number; tier: number; filter: string; paintedArm?: boolean };
  const expanded: RenderEntry[] = [];
  // Dual-Z: an item holding the weapon in a bent arm stores the old hanging forearm of the base
  // body as an eraser silhouette. Instead of painting an opaque dark blob over the scene, the
  // base image is swapped for a cutout of itself with that arm (and the little impasto where an
  // old hand overlapped the hip) already removed, so the background shows through cleanly under
  // armour, robes and on the bare body alike.
  let cutDir: string | undefined;
  let cutLeft = false;
  let cutRight = false;
  let hasFittedBow = false;
  let hasFittedCrossbow = false;
  const hasOffhand = keys.some((e) => {
    const slot = dollSlotOf(typeof e === 'string' ? e : e.key);
    return slot === 'shield' || slot === 'offhand-mage';
  });
  // Pass 1: which hanging arms must be cut out of the base (and matching armour cutouts).
  for (const e of keys) {
    const k = typeof e === 'string' ? e : e.key;
    const l = set.layers[k];
    if (!l?.eraserFile) continue;
    cutDir = l.dir;
    if (l.eraserFile.includes('_left_arm')) cutLeft = true;
    if (l.eraserFile.includes('_right_arm')) cutRight = true;
    if (l.armFile?.startsWith('bow-') && l.armFile.endsWith('--fit--arm.png')) hasFittedBow = true;
    if (l.armFile?.startsWith('crossbow-') && l.armFile.endsWith('--fit--arm.png')) hasFittedCrossbow = true;
  }
  // Q82: when a shield removes the hanging arm from the base, the armour/robe painting of that
  // same sleeve must go too — otherwise a floating gauntlet/sleeve pokes out around the shield
  // rim (and its anti-aliased edge blends with the old arm). `cutFile` is the derived cutout of
  // the same approved layer with the erased-arm mask zeroed.
  const useArmorCut = cutLeft && hasOffhand;
  for (const e of keys) {
    const k = typeof e === 'string' ? e : e.key;
    const l = set.layers[k];
    if (!l) continue;
    const tier = typeof e === 'string' ? 1 : e.tier;
    const filter = typeof e === 'string' ? '' : e.filter || tierFilter(e.tier);
    const slot = typeof e === 'string' ? undefined : e.slot;
    if (l.armFile) {
      // A bow/crossbow arm is painted under armour sleeves (z=15); when a shield is also worn,
      // the gripping hand/arm must stay above the shield so it does not poke through its face.
      const armOrder = hasOffhand ? LAYER_ORDER.shield! + 1 : LAYER_ORDER.weapon_arm!;
      expanded.push({ key: k, layer: l, file: l.armFile, order: armOrder, slot, tier, filter, paintedArm: true });
    }
    const mainFile = hasFittedBow && !hasOffhand && l.bowCutFile ? l.bowCutFile : useArmorCut && l.cutFile ? l.cutFile : l.file;
    expanded.push({ key: k, layer: l, file: mainFile, order: dollLayerOrder(k, set.gripHand), slot, tier, filter, paintedArm: Boolean(l.armFile || l.paintedSkin) });
  }
  if ((cutLeft || cutRight) && cutDir) {
    const cut = cutLeft && cutRight ? '_both_arm_cutout.png' : cutLeft ? (hasFittedBow ? '_left_arm_bow_fit_cutout.png' : '_left_arm_cutout.png') : (hasFittedCrossbow ? '_right_arm_crossbow_fit_cutout.png' : '_right_arm_cutout.png');
    img.src = `${base}townart/${cutDir}/${cut}`;
  }
  expanded.sort((a, b) => a.order - b.order);
  for (const { layer: l, file, slot, filter, paintedArm } of expanded) {
    const o = document.createElement('img');
    o.className = 'doll-layer';
    if (slot !== undefined) o.dataset.layer = String(slot);
    o.src = `${base}townart/${l.dir ?? 'doll'}/${file}`;
    o.alt = '';
    // Dual-Z and fitted melee art include exposed skin in their weapon layers.
    // Match the body colouring so tier tints cannot change the colour of the gripping hand.
    const filters = paintedArm ? (set.baseFilter ?? '') : [set.layerFilter ?? '', filter].filter(Boolean).join(' ');
    const pos = l.full || (l.x === 0 && l.y === 0 && l.w === 100 && l.h === 100)
      ? 'inset:0;width:100%;height:100%;'
      : `left:${l.x}%;top:${l.y}%;width:${l.w}%;height:${l.h}%;`;
    const rot = l.rot ?? 0;
    const spin = rot ? `transform:rotate(${rot}deg);transform-origin:${l.ox ?? 50}% ${l.oy ?? 50}%;` : '';
    // A boot pair is one painting used twice: each half is cut out with a clip so the two
    // worn boots stay independent without duplicating the art file.
    const cut = l.clip ? `clip-path:inset(0 ${l.clip[1]}% 0 ${l.clip[0]}%);` : '';
    o.style.cssText = `${pos}${spin}${cut}background:transparent;border:none;box-shadow:none;outline:none;${filters ? `filter:${filters};` : ''}`;
    box.append(o);
  }
  return box;
}
