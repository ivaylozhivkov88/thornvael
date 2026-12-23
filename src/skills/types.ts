import type { AuraId } from '../sim/auras';
import type { HeroSkillId } from '../sim/hero';

export type SkillClass = 'warrior' | 'mage' | 'archer' | 'necromancer';
export type WarriorBranch = 'Berserker' | 'Guardian' | 'Warlord';
export type MageBranch = 'Pyromancer' | 'Cryomancer' | 'Shadowcaller';
export type ArcherBranch = 'Marksmanship' | 'Trapper' | 'Windrunner';
export type NecromancerBranch = 'Ossuary' | 'Plaguecraft' | 'Threshold';
export type SkillBranch = WarriorBranch | MageBranch | ArcherBranch | NecromancerBranch;
export type SkillType = 'active' | 'passive';

export interface SkillNodeDef {
  readonly id: string;
  readonly name: string;
  readonly cls: SkillClass;
  readonly branch: SkillBranch;
  readonly type: SkillType;
  readonly tier: 1 | 2 | 3 | 4 | 5;
  readonly maxRank: number;
  readonly requires: readonly string[];
  readonly synergies: readonly string[];
  readonly desc: string;
  readonly cooldownTicks?: number; // 25 ticks = 1 second
  readonly manaCost?: number;
  readonly staminaCost?: number;
  /** Castable legacy hero skill this node backs (sim executeHeroSkill), when one exists. */
  readonly legacyId?: HeroSkillId;
  /**
   * Balance Package A: active-looking tree node that has no cast path in the sim.
   * It is honestly labelled synergy-only in the UI, never enters the cast loadout,
   * only contributes its synergy bonus to linked castable nodes, and its spent
   * points can be refunded for free.
   */
  readonly synergyOnly?: boolean;
  readonly passivePerRank?: Readonly<Record<string, number>>;
  /** One-time flat bonus applied when the node has at least one rank. */
  readonly passiveBase?: Readonly<Record<string, number>>;
  /** Vanguard aura projected while this node has at least one rank. */
  readonly aura?: AuraId;
  readonly basePct?: number;
  readonly perRankPct?: number;
}

export interface SkillTreeState {
  readonly cls: SkillClass;
  readonly level: number;
  readonly availablePoints: number;
  readonly ranks: Readonly<Record<string, number>>;
  readonly loadout: readonly (string | null)[]; // up to 6 slots [Q, W, E, R, T, RMB]
  readonly respecCount: number;
}

export interface RespecResult {
  readonly ok: boolean;
  readonly reason?: string;
  readonly cost: number;
  readonly state: SkillTreeState;
}

export interface ComputedPassiveBonuses {
  readonly meleeDmgPct: number;
  readonly lifestealPct: number;
  readonly iasPct: number;
  readonly def: number;
  readonly abs: number;
  readonly blockPct: number;
  readonly maxHp: number;
  readonly critPct: number;
  readonly acc: number;
  readonly firePowPct: number;
  /** Balance B: extra Fire spell damage percent against already-burning targets (Searing Heat). */
  readonly burnDmgPct: number;
  readonly fireResPct: number;
  readonly waterPowPct: number;
  readonly chillDurPct: number;
  readonly maxMana: number;
  readonly fcrPct: number;
  readonly killMana: number;
  readonly cheatDeathHpPct: number;
}
