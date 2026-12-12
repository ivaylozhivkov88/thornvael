/**
 * T-024 — which staged spell frame to draw when the sim reports a cast.
 *
 * The approved art ships 18 animated effects and 16 static auras (see
 * `tools/stage-spells.py`); the game knows ~50 spells. Every spell name maps to
 * one of the 18 clips, and anything not listed here falls back to its school, so
 * a spell added later still gets an effect instead of nothing.
 *
 * This module is pure data so both the renderer and the tests can use it without
 * touching Pixi.
 */
export const SPELL_ANIM_CLIPS = [
  'arcane_shield',
  'bone_armor',
  'bone_spear',
  'chain_lightning',
  'corpse_explosion',
  'curse_iron_maiden',
  'enchant_weapon',
  'fireball_explosion',
  'flame_wall',
  'frost_nova',
  'healing_wave',
  'ice_shard',
  'level_up_pillar',
  'life_drain',
  'meteor_impact',
  'poison_nova',
  'static_field',
  'teleport',
] as const;

export type SpellAnimClip = (typeof SPELL_ANIM_CLIPS)[number];

export const SPELL_STATIC_EFFECTS = [
  'arcane-shield',
  'bone-bolt',
  'cast-ring',
  'chain-lightning',
  'curse-sigil',
  'ember-sparks',
  'fire-explosion',
  'fireball',
  'flame-ring',
  'frost-nova',
  'healing-wave',
  'ice-shard',
  'level-up',
  'necro-summon',
  'poison-cloud',
  'shock-impact',
] as const;

export type SpellStaticEffect = (typeof SPELL_STATIC_EFFECTS)[number];

/** Spell name (lower-case, as authored in `public/data/spells.json`) -> animated clip. */
const CLIP_BY_SPELL: Readonly<Record<string, SpellAnimClip>> = {
  'fire bolt': 'fireball_explosion',
  fireball: 'fireball_explosion',
  'flame burst': 'flame_wall',
  ignite: 'flame_wall',
  'frost bolt': 'ice_shard',
  'ice storm': 'frost_nova',
  'chain frost': 'frost_nova',
  healing: 'healing_wave',
  'healing rain': 'healing_wave',
  lightning: 'chain_lightning',
  'chain lightning': 'chain_lightning',
  haste: 'enchant_weapon',
  gale: 'static_field',
  'wind ward': 'arcane_shield',
  'rock throw': 'bone_spear',
  'stone curse': 'curse_iron_maiden',
  'stone skin': 'bone_armor',
  'poison cloud': 'poison_nova',
  quake: 'meteor_impact',
  blessing: 'level_up_pillar',
  weaken: 'curse_iron_maiden',
  resurrect: 'level_up_pillar',
  'corpse burst': 'corpse_explosion',
  meditation: 'arcane_shield',
  meteor: 'meteor_impact',
  inferno: 'flame_wall',
  blizzard: 'frost_nova',
  thunderstorm: 'chain_lightning',
  'iron skin': 'bone_armor',
  'acid rain': 'poison_nova',
  'mana burn': 'life_drain',
  'time warp': 'teleport',
  'shield bash': 'bone_spear',
  'cleave arc': 'bone_spear',
  'hamstring cut': 'bone_spear',
  'sunder plate': 'bone_spear',
  'grit through pain': 'healing_wave',
  'whirlwind maul': 'bone_spear',
  "executioner's blow": 'bone_spear',
  'bodkin shot': 'bone_spear',
  'volley of reeds': 'bone_spear',
  heartseeker: 'bone_spear',
  'cinder lance': 'fireball_explosion',
  'brine frost': 'frost_nova',
  'static arc': 'static_field',
  'peat-gas blast': 'fireball_explosion',
  'siphon ley': 'life_drain',
  vitrify: 'meteor_impact',
  'marrow dart': 'life_drain',
  'grave chill': 'frost_nova',
};

/** Same fallback the game uses for elements (`Elem` in src/sim/combat.ts). */
const CLIP_BY_ELEMENT: readonly SpellAnimClip[] = [
  'bone_spear', // physical
  'fireball_explosion', // fire
  'ice_shard', // water
  'static_field', // air
  'poison_nova', // earth
  'arcane_shield', // astral
];

/** Air/astral buff spells still want a visible aura; heals use the healing ring. */
const AURA_BY_SPELL: Readonly<Record<string, SpellStaticEffect>> = {
  healing: 'healing-wave',
  'healing rain': 'healing-wave',
  'grit through pain': 'healing-wave',
  'wind ward': 'arcane-shield',
  resurrect: 'necro-summon',
  'time warp': 'cast-ring',
};

/** Ground-effect spells that read best as one of the static sheets on impact. */
const STATIC_BY_ELEMENT: readonly SpellStaticEffect[] = [
  'shock-impact',
  'fire-explosion',
  'frost-nova',
  'chain-lightning',
  'poison-cloud',
  'cast-ring',
];

export interface ResolvedSpellVfx {
  /** Animated clip key for the cast, or null when the atlas is missing a frame. */
  anim: SpellAnimClip | null;
  /** Static aura played at the cast position, if the spell has one. */
  aura: SpellStaticEffect | null;
}

const norm = (name: string | undefined): string => (name ?? '').trim().toLowerCase();

/**
 * Resolve the clip for a spell name. `element` is the sim element index (0 physical,
 * 1 fire, 2 water, 3 air, 4 earth, 5 astral) and is the fallback for unlisted spells.
 */
export function resolveSpellClip(name: string | undefined, element: number): SpellAnimClip {
  const named = CLIP_BY_SPELL[norm(name)];
  if (named) return named;
  return CLIP_BY_ELEMENT[element] ?? 'static_field';
}

/** The static aura for a cast: named spells first, then any heal, otherwise none. */
export function resolveSpellAura(name: string | undefined, heal: boolean): SpellStaticEffect | null {
  const named = AURA_BY_SPELL[norm(name)];
  if (named) return named;
  return heal ? 'healing-wave' : null;
}

/** The static sheet that marks an area burst landing, chosen by element. */
export function resolveAreaStatic(element: number): SpellStaticEffect {
  return STATIC_BY_ELEMENT[element] ?? 'shock-impact';
}

/** Map a school string from the data files onto the sim element index. */
export function elementForSchool(school: string | undefined): number {
  switch (norm(school)) {
    case 'fire':
      return 1;
    case 'water':
    case 'frost':
      return 2;
    case 'air':
      return 3;
    case 'earth':
      return 4;
    case 'astral':
    case 'arcane':
    case 'holy':
    case 'shadow':
      return 5;
    default:
      return 0;
  }
}
