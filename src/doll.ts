import { Cls, kitCls } from './sim/item-types';
import extraLayersJson from './doll-layers.json';

/** Paperdoll: painted overlay layers on a painted base body. Layers are cut from our own
 * generated renders (tools/make-doll-layers.py or tools/extract-layer.py). Percent boxes are relative to the base image, or full-canvas (inset: 0).
 * `rot` rotates the layer about (`ox`,`oy`) percent of its own box - the anatomical point a
 * fitted layer pivots on, e.g. a weapon's grip or a helmet's brim. */
export interface DollLayer { file: string; x: number; y: number; w: number; h: number; full?: boolean; rot?: number; ox?: number; oy?: number; clip?: number[]; z?: number }
interface DollSet { base: string; baseFilter?: string; layerFilter?: string; layers: Record<string, DollLayer> }

const EXTRA_LAYERS = extraLayersJson as Record<'warrior-m' | 'warrior-f', Record<string, DollLayer>>;

const LAYER_ORDER: Readonly<Record<string, number>> = {
  back: 0,
  boots: 1,
  armor: 2,
  'armor-sleeve-l': 2,
  'armor-sleeve-r': 2,
  gloves: 3,
  'gloves-l': 3,
  'gloves-r': 3,
  shield: 4,
  'offhand-mage': 4,
  helm: 5,
  weapon: 6,
  front: 7,
};

function layerOrderOf(key: string): number {
  const raw = key.split(':')[0]!;
  // A layer split into its two halves ('boots-l', 'gloves-r') sorts as its base slot.
  const slot = /^(boots|gloves)-[lr]$/.test(raw) ? raw.replace(/-[lr]$/, '') : raw;
  return LAYER_ORDER[slot] ?? 6;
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
/** One painted body per sex. Every class wears the same body and the same fitted equipment -
 * the class only decides the portrait on the hero screen, as in the game it follows. */
const SETS: Record<string, DollSet> = {
  'warrior-m': {
    base: 'warrior-m-base.jpg',
    layers: { ...EXTRA_LAYERS['warrior-m'] },
  },
  'warrior-f': {
    base: 'warrior-f-base.jpg',
    layers: { ...EXTRA_LAYERS['warrior-f'] },
  },
  'mage-m': {
    base: 'warrior-m-base.jpg',
    layers: { ...EXTRA_LAYERS['warrior-m'] },
  },
  'mage-f': {
    base: 'warrior-f-base.jpg',
    layers: { ...EXTRA_LAYERS['warrior-f'] },
  },
  'archer-m': {
    base: 'warrior-m-base.jpg',
    layers: withoutBaseShield(EXTRA_LAYERS['warrior-m']),
  },
  'archer-f': {
    base: 'warrior-f-base.jpg',
    layers: withoutBaseShield(EXTRA_LAYERS['warrior-f']),
  },
  'necromancer-m': {
    base: 'warrior-m-base.jpg',
    layers: { ...EXTRA_LAYERS['warrior-m'] },
  },
  'necromancer-f': {
    base: 'warrior-f-base.jpg',
    layers: { ...EXTRA_LAYERS['warrior-f'] },
  },
};

export function dollSet(cls: number, female: boolean): DollSet | null {
  const names = ['warrior', 'mage', 'archer', 'necromancer'] as const;
  const role = names[cls] ?? (kitCls(cls) === Cls.Mage ? 'mage' : 'warrior');
  return SETS[`${role}-${female ? 'f' : 'm'}`] ?? null;
}

const SLOT_KEY = ['weapon', 'shield', 'helm', 'armor', 'boots', null, null, 'gloves'] as const;

const WEAPON_KINDS: Array<[string, RegExp]> = [
  ['spear', /spear|pike|lance|halberd|glaive/],
  ['bow', /bow|arbalest|windpiercer/],
  ['axe', /axe|cleaver|decapitator/],
  ['mace', /mace|cudgel|morningstar|hammer|maul|club|flail/],
  ['dagger', /dagger|stiletto|rondel|poignard|gauche|dirk|needle|knife/],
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
  ['tower', /tower|pavise/],
];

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
  if (name && k === 'boots' && set.layers[`boots-l:${name}`] && set.layers[`boots-r:${name}`]) return `boots:${name}`;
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

/** The painted figure wearing what `defAt` reports per equipment slot. */
export function wornDoll(set: DollSet, defAt: (slot: number) => { name: string; tier?: number } | undefined, base: string): HTMLElement {
  const keys: DollKey[] = [];
  // draw order: armor, boots, gloves, weapon, shield, helm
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
    if (key) {
      const t = def.tier ?? 1;
      const f = slot > 1 ? materialFilter(def.name) : '';
      keys.push({ key, tier: t, filter: f, slot });
      // An armour is painted as a breastplate plus two sleeves, each cut onto the body's own
      // arm (tools/fit-doll-layers.mjs). The sleeves carry the chest item's name and are drawn
      // just above it, below the gloves.
      if (slot === 3 && key.startsWith('armor:')) {
        const name = key.slice('armor:'.length);
        for (const side of ['l', 'r']) {
          const sk = `armor-sleeve-${side}:${name}`;
          if (set.layers[sk]) keys.push({ key: sk, tier: t, filter: f, slot });
        }
      }
    }
  }
  return buildDoll(set, keys, base);
}

export function buildDoll(set: DollSet, keys: Array<string | DollKey>, base: string): HTMLElement {
  const box = document.createElement('div');
  box.className = 'doll-stack';
  const img = document.createElement('img');
  img.src = `${base}townart/doll/${set.base}`;
  img.alt = '';
  if (set.baseFilter) img.style.filter = set.baseFilter;
  box.append(img);
  const sorted = [...keys].sort((a, b) => {
    const ka = typeof a === 'string' ? a : a.key;
    const kb = typeof b === 'string' ? b : b.key;
    // A gripping glove can opt above the weapon (z) so the hand visibly wraps the shaft.
    const oa = set.layers[ka]?.z ?? layerOrderOf(ka);
    const ob = set.layers[kb]?.z ?? layerOrderOf(kb);
    return oa - ob;
  });
  for (const e of sorted) {
    const k = typeof e === 'string' ? e : e.key;
    const l = set.layers[k];
    if (!l) continue;
    const o = document.createElement('img');
    o.className = 'doll-layer';
    if (typeof e !== 'string' && e.slot !== undefined) o.dataset.layer = String(e.slot);
    o.src = `${base}townart/doll/${l.file}`;
    o.alt = '';
    const f = typeof e === 'string' ? '' : e.filter || tierFilter(e.tier);
    const filters = [set.layerFilter ?? '', f].filter(Boolean).join(' ');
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
