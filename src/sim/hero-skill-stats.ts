/**
 * Balance Package A (STEP 3): single source of truth for the 12 castable legacy
 * hero skills. `executeHeroSkill` (src/sim/hero.ts), the class skill tree
 * (src/skills/trees.ts) and the scripted player metadata (src/main.ts) all read
 * these numbers, so the tree can never drift from what the sim actually casts.
 */
export type HeroSkillId =
  | 'whirlwind'
  | 'shield_charge'
  | 'iron_bulwark'
  | 'chain_lightning'
  | 'frost_nova'
  | 'teleport'
  | 'barbed_volley'
  | 'weir_snares'
  | 'gale_pin'
  | 'grave_chill'
  | 'quicklime_cloud'
  | 'bone_splinter';

export interface HeroSkillStat {
  /** Mana spent per cast (0 for Warrior skills: their resource is stamina). */
  readonly mana: number;
  /** Stamina spent per cast from the same pool as running (paket13-053, Warrior only). */
  readonly stamina: number;
  /** Cooldown in ticks (25 ticks = 1 second). */
  readonly cd: number;
  /** Aim/range in tiles used by the scripted player. */
  readonly range: number;
  readonly kind: 'damage' | 'defence' | 'escape';
}

export const HERO_SKILL_STATS: Readonly<Record<HeroSkillId, HeroSkillStat>> = {
  // Warrior resource = stamina (paket13-053 §3): 55 / 35 / 50 from the 305 starting pool.
  whirlwind: { mana: 0, stamina: 55, cd: 50, range: 2.5, kind: 'damage' },
  shield_charge: { mana: 0, stamina: 35, cd: 75, range: 7.0, kind: 'damage' },
  iron_bulwark: { mana: 0, stamina: 50, cd: 150, range: 0, kind: 'defence' },
  chain_lightning: { mana: 22, stamina: 0, cd: 50, range: 7.0, kind: 'damage' },
  frost_nova: { mana: 20, stamina: 0, cd: 75, range: 3.5, kind: 'damage' },
  teleport: { mana: 25, stamina: 0, cd: 100, range: 7.0, kind: 'escape' },
  barbed_volley: { mana: 13, stamina: 0, cd: 75, range: 8.5, kind: 'damage' },
  weir_snares: { mana: 16, stamina: 0, cd: 100, range: 8.0, kind: 'damage' },
  gale_pin: { mana: 20, stamina: 0, cd: 125, range: 9.0, kind: 'damage' },
  grave_chill: { mana: 14, stamina: 0, cd: 80, range: 3.0, kind: 'damage' },
  quicklime_cloud: { mana: 18, stamina: 0, cd: 110, range: 8.0, kind: 'damage' },
  bone_splinter: { mana: 22, stamina: 0, cd: 100, range: 8.0, kind: 'damage' },
};
