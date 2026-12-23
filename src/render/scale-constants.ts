/**
 * Single source of truth for on-screen world-pixel scale constants and NPC overhead
 * marker offsets (zoom=1 world pixels; tile = 32 px).
 *
 * Proportions (user scale decision):
 * - Hero, mercenaries, town NPCs, and humanoid enemies share ~52-59 px height.
 * - Buildings (houses, taverns, smithies, temples, gates, watchtowers) are >= 2x human height.
 * - Quest markers (! / ?) float cleanly above the NPC's head and name label, never on the face.
 */
import { Kind } from '../sim/combat';

/** UnitSprite scale per sim Kind (64 px local cell space -> ~52-57 px humanoids). */
export const KIND_RENDER_SCALE: Readonly<Record<number, number>> = {
  [Kind.Warrior]: 1.2,
  [Kind.Archer]: 1.18,
  [Kind.Hero]: 1.24,
  [Kind.Mage]: 1.2,
  [Kind.Gnoll]: 1.15,
  [Kind.Golem]: 1.55,
  [Kind.Imp]: 1.0,
};

/** Display scale multiplier for paket-6 EnemyAnimSprite (baseCellPx=118 on 400 px cell -> ~54-62 px humanoids). */
export const ENEMY_ANIM_DISPLAY_SCALE = 0.54;

/** Display scale multiplier for paket-6 BossAnimSprite (~120-155 px towering bosses). */
export const BOSS_ANIM_DISPLAY_SCALE = 0.65;

/** Display scale multiplier for legacy FAMILY_VISUALS 96 px fallback sprites (~50-55 px humanoids). */
export const FAMILY_LEGACY_SCALE_MULT = 1.22;

/** Primary townsfolk sprite scale on 512 px cell (~470 px figure -> ~54 px). */
export const TOWNSFOLK_NPC_SCALE = 0.115;

/** Legacy 48x64 townsfolk fallback scale (~42-47 px). */
export const LEGACY_TOWNNPC_SCALE = 0.82;

/** Fallback UnitSprite scales per town role (~48-54 px). */
export const TOWN_FOLK_ROLE_SCALES = {
  smith: 1.22,
  innkeeper: 1.15,
  mage: 1.18,
  priest: 1.18,
  guard: 1.22,
  villager: 1.1,
} as const;

/** City building atlas scale (smithy 92*1.55=143 px, tavern 174 px, watchtower 198 px -> >=2.5x human height). */
export const CITY_BUILDING_SCALE = 1.55;

/** Terrain-atlas house and tree scales (house/0=173 px, house/1=148 px, tree=141 px). */
export const HOUSE_SCALE = 1.8;
export const TREE_SCALE = 1.5;

/** Nature-atlas tree scales (oak=151 px, pine=169 px, dead-tree=105 px). */
export const NATURE_OAK_PINE_SCALE = 0.92;
export const NATURE_DEAD_TREE_SCALE = 0.95;

/** Vertical pixels above NPC anchor (tile centre) to the bottom of the NPC name label. */
export const NPC_LABEL_OFFSET_Y = 60;

/** Extra vertical clearance between the name label baseline and the !/? quest marker bottom. */
export const QUEST_MARKER_LABEL_GAP_Y = 16;

/** Font size (world px at zoom=1) for floating !/? quest markers. */
export const QUEST_MARKER_FONT_SIZE = 24;

/** Baseline Y (world px) for a mark's label before collision stacking. */
export function npcLabelBaseY(py: number, isNpc: boolean): number {
  return py - (isNpc ? NPC_LABEL_OFFSET_Y : 0);
}

/** Baseline Y (world px) for a quest marker (!/?) anchored at (0.5, 1) above its label. */
export function questMarkerY(labelY: number): number {
  return labelY - QUEST_MARKER_LABEL_GAP_Y;
}
