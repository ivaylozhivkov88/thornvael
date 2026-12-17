import { DEFS, Kind, type KindDef } from './sim/combat';
import { monsterFamilyById, monsterPaletteByTier } from './sim/data';
import { FP, TICKS_PER_SECOND } from './sim/sim';
import {
  SUPER_UNIQUES,
  getSuperUniqueById,
  superUniqueAsFamilyDef,
  type SuperUniqueRetinue,
  type SuperUniqueVisual,
  type TacticalAiRole,
} from './sim/super-uniques';

const ELEMENTS = ['Physical', 'Fire', 'Water', 'Air', 'Earth', 'Astral'] as const;
const PARTS = ['Head', 'Torso', 'Arms', 'Legs'] as const;

export const BOSS_MOD_LABELS: Record<string, string> = {
  fire_enchanted: 'Fire Enchanted',
  cold_enchanted: 'Cold Enchanted',
  lightning_enchanted: 'Lightning Enchanted',
  extra_fast: 'Extra Fast',
  extra_strong: 'Extra Strong',
  stone_skin: 'Stone Skin',
  magic_resistant: 'Magic Resistant',
  spectral_hit: 'Spectral Hit',
  mana_burn: 'Mana Burn',
  cursed: 'Cursed',
  blessed_aura: 'Blessed Aura',
  teleporting: 'Teleporting',
  thorns: 'Thorns',
};

/**
 * Q25: the readable threat and answer for every champion/elite modifier.
 * Numbers are the runtime ones (CombatState constructor stat mods and the
 * on-hit/death effects in combat.ts) — not the wiki catalog descriptions.
 * The nameplate shows the label before the fight; the inspect text (built
 * from this registry) tells the player how to answer it. Every modifier the
 * game can roll (D2R_BOSS_MODS, Super-Unique mods, thorns aura) must have
 * an entry here — tests/q25-champion-mods.test.ts pins that coverage.
 */
export interface BossModThreat {
  threat: string;
  answer: string;
}

export const BOSS_MOD_THREATS: Record<string, BossModThreat> = {
  extra_fast: {
    threat: 'Attacks 30% faster and moves 30% faster (+3 accuracy/defence).',
    answer: 'Keep distance between its swings; frost and slow effects cut its pace.',
  },
  extra_strong: {
    threat: 'Empowers its whole pack (Might aura) while it lives.',
    answer: 'Kill it first or pull the pack apart — never fight the empowered pack head-on.',
  },
  stone_skin: {
    threat: '+25% HP, +4 defence and +3 absorb against physical blows; radiates Defiance.',
    answer: 'Elemental damage bypasses armour and absorb — switch damage type.',
  },
  lightning_enchanted: {
    threat: 'Every blow you land draws a 2–5 lightning counter-strike; radiates Holy Shock.',
    answer: 'The counter is tiny and fixed — burst it down, resist Air, or strike from range.',
  },
  fire_enchanted: {
    threat: '+4–6 damage, +50 Fire resistance, +15% HP; splashes 3–7 fire on its hits and explodes for 4–10 fire on death.',
    answer: 'Use non-fire damage and step out after the kill — never stand on its corpse.',
  },
  cold_enchanted: {
    threat: '+3–5 damage, +50 Water resistance, +15% HP; radiates Holy Freeze (cold pulses and slow).',
    answer: 'Any non-water damage type; keep out of the freeze ring.',
  },
  spectral_hit: {
    threat: '+5 accuracy, +3–5 damage and +40 Astral resistance.',
    answer: 'Physical and elemental damage both land — expect its hits to connect more often.',
  },
  mana_burn: {
    threat: 'Every hit it lands burns 10 of your mana.',
    answer: 'Mana potions or mana leech answer it; a physical build barely notices.',
  },
  magic_resistant: {
    threat: '+30 resistance to every element and +15% HP.',
    answer: 'Physical damage ignores elemental resistance — hit it with your weapon.',
  },
  blessed_aura: {
    threat: '+4–6 damage, +2 defence and steady regeneration; radiates Blessed Aim.',
    answer: 'Out-damage the regeneration with sustained damage — do not nibble.',
  },
  cursed: {
    threat: 'Half its hits Weaken you (−30% damage dealt) for 5 seconds.',
    answer: 'Break contact until the weaken fades, then re-engage.',
  },
  teleporting: {
    threat: 'Once, when it falls under ⅓ HP, it heals back to just under ⅓ and blinks up to 6 tiles away.',
    answer: 'The blink fires only once — burst past the third in one blow or chase it down after.',
  },
  thorns: {
    threat: 'Reflects 75% of melee physical damage back at the attacker.',
    answer: 'Use ranged or spell damage — thorns only answers melee physical blows.',
  },
  boss: {
    threat: 'Story boss: +5–8 damage, +4 defence/absorb and +80% HP over its other affixes.',
    answer: 'Bring the full kit — resistances, potions and a second damage type.',
  },
};

export const BOSS_SIGNATURE_ABILITIES: Record<string, { title: string; abilities: readonly string[]; summary: string }> = {
  morvessa: {
    title: 'Morvessa, the Silk Widow',
    abilities: [
      'Poison Spray: Toxic projectile cone inflicting lingering Earth/Poison DoT.',
      'Spine Lash: Crushing tail whip dealing heavy damage, knocking back and slowing targets in melee.',
      'Brood Hatch: Summons ravenous brood larvae swarms when injured below health thresholds.',
    ],
    summary: 'Poison Spray DoT, Spine Lash knockdown, Brood Hatch summons',
  },
  gorrathul: {
    title: 'Gorrathul, the Sand Glutton',
    abilities: [
      'Holy Freeze Aura: Chilling frost aura slowing nearby enemies and dealing periodic cold damage.',
      'Subterranean Charge: Burrows underground and surges forward to crush distant foes.',
      'Acid Cleave: Sweeping toxic melee strike reducing armor and cleaving adjacent targets.',
    ],
    summary: 'Holy Freeze slow aura, burrow charge, acid cleave',
  },
  vesperion: {
    title: 'Vesperion, the Hollow Choir',
    abilities: [
      'Ball Lightning: Crackling piercing lightning orb traveling through enemy ranks.',
      'Soul Siphon: Drains hero mana to restore vital health to Vesperion.',
      'Frost Nova: Expanding cold shockwave chilling and knocking back all nearby enemies.',
    ],
    summary: 'Ball lightning piercing, Soul Siphon mana drain, Frost Nova',
  },
  'ashkarath': {
    title: 'Ashkarath, the Cinder King',
    abilities: [
      'Hellfire Breath: Torrential cone of demonic flame incinerating everything in reach.',
      'Fire Ring: Expanding fiery ring setting ablaze the surrounding ground.',
      'Bone Prison: Necromantic bone cage encasing hero/target to prevent escape.',
      'Red Lightning: Piercing stream of demonic crimson lightning shredding physical and magical wards.',
    ],
    summary: 'Hellfire breath, Fire Ring, Bone Prison, Red Lightning',
  },
  ...Object.fromEntries(
    SUPER_UNIQUES.map((su) => [
      su.id,
      {
        title: su.name,
        abilities: su.signatureAbilities,
        summary: su.summary,
      },
    ]),
  ),
};

export interface MonsterInfo {
  readonly kind: number;
  readonly name: string;
  readonly tier?: number;
  readonly family?: string;
  readonly role?: string;
  readonly signatureAbilities?: readonly string[];
  readonly mods?: readonly string[];
  readonly element?: string;
  readonly superUnique?: boolean;
  readonly visual?: SuperUniqueVisual;
  readonly aiRole?: TacticalAiRole;
  readonly retinue?: SuperUniqueRetinue;
  /** Base family values, not a unit's current HP, equipment or status modifiers. */
  readonly base: Readonly<KindDef>;
  readonly text: string;
}

/** Convenient lookup by family identifier directly. */
export function monsterInfoByFamily(familyId: string, tier = 1, bossMods: readonly string[] = []): MonsterInfo | null {
  const su = getSuperUniqueById(familyId);
  if (su) {
    return monsterInfo(su.kind, tier > 1 ? tier : su.tier, su.id, bossMods.length > 0 ? bossMods : su.mods);
  }
  const fam = monsterFamilyById(familyId);
  if (!fam) return null;
  return monsterInfo(fam.archetype, tier, familyId, bossMods);
}

/** Current enemy roster and monster families lookup. For Archer, the caller must establish hostility. */
export function monsterInfo(kind: number, tier = 1, familyId = '', bossMods: readonly string[] = []): MonsterInfo | null {
  const su = familyId ? getSuperUniqueById(familyId) : undefined;
  const fam = familyId ? (monsterFamilyById(familyId) ?? superUniqueAsFamilyDef(familyId)) : undefined;
  const def = DEFS[kind] ?? (fam ? DEFS[fam.archetype] : undefined);
  if (!def) return null;
  if (!fam && kind !== Kind.Gnoll && kind !== Kind.Golem && kind !== Kind.Imp && kind !== Kind.Archer) return null;
  // 'boss' is a rank marker, not a displayable affix.
  const effectiveMods = (bossMods.length > 0 ? bossMods : (su ? su.mods : [])).filter((m) => m !== 'boss');
  const modLabels = effectiveMods.map((m) => BOSS_MOD_LABELS[m] || m);
  if (tier === 1 && !fam && effectiveMods.length === 0) {
    // Detached, frozen arrays prevent a presentation consumer from editing combat definitions.
    const base: Readonly<KindDef> = Object.freeze({
      ...def,
      pdef: Object.freeze([...def.pdef]) as KindDef['pdef'],
      pabs: Object.freeze([...def.pabs]) as KindDef['pabs'],
      res: Object.freeze([...def.res]) as KindDef['res'],
    });
    const armour = PARTS.map((part, i) => `${part}: ${base.pdef[i]} armour / ${base.pabs[i]} absorption`).join('; ');
    const resistance = base.res.map((value, i) => `${ELEMENTS[i + 1]} ${value}%`).join(', ');
    const text = [
      `${base.name} — base family stats.`,
      `HP ${base.hp}; mana ${base.mana}.`,
      `${base.ranged ? 'Ranged' : 'Melee'} ${ELEMENTS[base.elem]} attack: ${base.min}–${base.max}; accuracy ${base.acc}; range ${base.reach / FP} tiles; interval ${base.cd} ticks (${base.cd / TICKS_PER_SECOND}s).`,
      `Walking speed ${base.speed}% of base; dodge ${base.def}.`,
      `${armour}.`,
      `School resistance (negative means vulnerability): ${resistance}.`,
      base.caster ? 'Spellcaster; known spell mask and default autocast are in base. Spell details come from the installed spell table.' : 'No spellcasting.',
    ].join('\n');
    return Object.freeze({ kind, name: base.name, element: ELEMENTS[base.elem], base, text });
  }

  const effectiveTier = su && tier === 1 ? su.tier : tier;
  const clampedTier = Math.max(1, Math.min(5, Math.trunc(effectiveTier)));
  const pal = monsterPaletteByTier(clampedTier);
  const hpMult = pal?.hpMult ?? 1;
  const dmgMult = pal?.dmgMult ?? 1;
  const rawHp = fam ? fam.baseHp : def.hp;
  const rawMin = fam ? fam.baseMin : def.min;
  const rawMax = fam ? fam.baseMax : def.max;
  const hp = Math.round(rawHp * hpMult);
  const min = Math.round(rawMin * dmgMult);
  const max = Math.round(rawMax * dmgMult);
  const speed = fam ? fam.speed : def.speed;
  const elem = fam ? fam.elem : def.elem;
  const ranged = fam ? fam.ranged : def.ranged;
  const caster = fam ? fam.caster : def.caster;
  const familyName = fam ? fam.name : def.name;
  const tierLabel = pal ? `Tier ${clampedTier} ${pal.label}` : `Tier ${clampedTier}`;
  const prefix = modLabels.length > 0 ? `${modLabels.join(', ')} ` : '';
  const displayName = su ? `${su.name} (${tierLabel})` : `${prefix}${familyName} (${tierLabel})`;

  const base: Readonly<KindDef> = Object.freeze({
    ...def,
    name: familyName,
    hp,
    min,
    max,
    speed,
    elem,
    ranged,
    caster,
    pdef: Object.freeze([...def.pdef]) as KindDef['pdef'],
    pabs: Object.freeze([...def.pabs]) as KindDef['pabs'],
    res: Object.freeze([...def.res]) as KindDef['res'],
  });
  const armour = PARTS.map((part, i) => `${part}: ${base.pdef[i]} armour / ${base.pabs[i]} absorption`).join('; ');
  const resistance = base.res.map((value, i) => `${ELEMENTS[i + 1]} ${value}%`).join(', ');
  const modLines = modLabels.length > 0 ? [`Elite affixes: ${modLabels.join(', ')}.`] : [];
  // Q25: one readable threat + answer per modifier, from the same registry the guard test pins.
  const threatLines = effectiveMods
    .filter((m) => BOSS_MOD_THREATS[m] !== undefined)
    .map((m) => `${BOSS_MOD_LABELS[m] ?? m}: ${BOSS_MOD_THREATS[m].threat} Answer: ${BOSS_MOD_THREATS[m].answer}`);
  const bossSpec = fam ? BOSS_SIGNATURE_ABILITIES[fam.id] : undefined;
  const signatureLines = bossSpec ? [`Signature Abilities: ${bossSpec.summary}.`, ...bossSpec.abilities.map((a) => ` • ${a}`)] : [];
  const retinueLines = su ? [`Retinue: ${su.retinue.count}x ${su.retinue.family} (${su.ai}).`] : [];
  const text = [
    `${displayName}${fam?.role ? ` — ${fam.role}` : ''} — base family stats.`,
    ...modLines,
    ...threatLines,
    ...signatureLines,
    ...retinueLines,
    `HP ${base.hp}; mana ${base.mana}.`,
    `${base.ranged ? 'Ranged' : 'Melee'} ${ELEMENTS[base.elem]} attack: ${base.min}–${base.max}; accuracy ${base.acc}; range ${base.reach / FP} tiles; interval ${base.cd} ticks (${base.cd / TICKS_PER_SECOND}s).`,
    `Walking speed ${base.speed}% of base; dodge ${base.def}.`,
    `${armour}.`,
    `School resistance (negative means vulnerability): ${resistance}.`,
    base.caster ? 'Spellcaster; known spell mask and default autocast are in base. Spell details come from the installed spell table.' : 'No spellcasting.',
  ].join('\n');
  return Object.freeze({
    kind,
    name: displayName,
    tier: clampedTier,
    element: ELEMENTS[base.elem],
    ...(fam ? { family: fam.id, role: fam.role } : {}),
    ...(bossSpec ? { signatureAbilities: bossSpec.abilities } : {}),
    ...(modLabels.length > 0 ? { mods: modLabels } : {}),
    ...(su ? { superUnique: true, visual: su.visual, aiRole: su.ai, retinue: su.retinue } : {}),
    base,
    text,
  });
}
