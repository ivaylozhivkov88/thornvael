import { describe, expect, it } from 'vitest';
import type { HeroSkillId } from '../src/sim/hero';
import {
  ALL_SKILL_NODES,
  ARCHER_SKILL_TREE,
  MAGE_SKILL_TREE,
  NECROMANCER_SKILL_TREE,
  WARRIOR_SKILL_TREE,
  skillNodeForHeroSkill,
} from '../src/skills/trees';

type Cls = 'archer' | 'necromancer';
const TREES: Record<Cls, readonly { id: string; branch: string; tier: number; maxRank: number; requires: readonly string[]; cls: string }[]> = {
  archer: ARCHER_SKILL_TREE,
  necromancer: NECROMANCER_SKILL_TREE,
};

describe('T-036 piece 1: Archer and Necromancer skill trees are complete (15 nodes, 3 branches)', () => {
  it('both classes now have 15 nodes, five per branch, matching Warrior and Mage depth', () => {
    expect(WARRIOR_SKILL_TREE.length).toBe(15);
    expect(MAGE_SKILL_TREE.length).toBeGreaterThanOrEqual(15);
    for (const cls of ['archer', 'necromancer'] as const) {
      const tree = TREES[cls];
      expect(tree, cls).toHaveLength(15);
      const perBranch: Record<string, number> = {};
      for (const n of tree) {
        expect(n.cls, `${cls}.${n.id} cls`).toBe(cls);
        expect(n.maxRank, `${cls}.${n.id} maxRank`).toBeGreaterThanOrEqual(1);
        expect(n.maxRank, `${cls}.${n.id} maxRank`).toBeLessThanOrEqual(5);
        perBranch[n.branch] = (perBranch[n.branch] ?? 0) + 1;
      }
      expect(Object.keys(perBranch), `${cls} branches`).toHaveLength(3);
      for (const [branch, count] of Object.entries(perBranch)) expect(count, `${cls}/${branch}`).toBe(5);
    }
    expect(new Set(ARCHER_SKILL_TREE.map((n) => n.branch))).toEqual(new Set(['Marksmanship', 'Trapper', 'Windrunner']));
    expect(new Set(NECROMANCER_SKILL_TREE.map((n) => n.branch))).toEqual(new Set(['Ossuary', 'Plaguecraft', 'Threshold']));
  });

  it('keeps the original five node ids per class, valid requires and unique ids across all classes', () => {
    const archerOrig = ['arc_mrk_1', 'arc_mrk_2', 'arc_mrk_3', 'arc_trp_1', 'arc_wnd_1'];
    const necroOrig = ['nec_oss_1', 'nec_oss_2', 'nec_plg_1', 'nec_thr_1', 'nec_thr_2'];
    const archerIds = new Set(ARCHER_SKILL_TREE.map((n) => n.id));
    const necroIds = new Set(NECROMANCER_SKILL_TREE.map((n) => n.id));
    for (const id of archerOrig) expect(archerIds.has(id), id).toBe(true);
    for (const id of necroOrig) expect(necroIds.has(id), id).toBe(true);

    const allIds = ALL_SKILL_NODES.map((n) => n.id);
    expect(new Set(allIds).size).toBe(allIds.length);

    for (const cls of ['archer', 'necromancer'] as const) {
      const ids = new Set(TREES[cls].map((n) => n.id));
      for (const n of TREES[cls]) {
        for (const req of n.requires) expect(ids.has(req), `${cls}.${n.id} broken req ${req}`).toBe(true);
      }
      const tiers = new Set(TREES[cls].map((n) => n.tier));
      expect(tiers, `${cls} tiers`).toEqual(new Set([1, 2, 3, 4, 5]));
    }
  });
});

describe('Q6: every castable hero skill is linked to exactly one tree node', () => {
  const BY_CLASS: Record<string, readonly HeroSkillId[]> = {
    warrior: ['whirlwind', 'shield_charge', 'iron_bulwark'],
    mage: ['chain_lightning', 'frost_nova', 'teleport'],
    archer: ['barbed_volley', 'weir_snares', 'gale_pin'],
    necromancer: ['grave_chill', 'quicklime_cloud', 'bone_splinter'],
  };

  it('all 12 HeroSkillIds resolve to a unique active node of the matching class', () => {
    for (const [cls, ids] of Object.entries(BY_CLASS)) {
      for (const id of ids) {
        const node = skillNodeForHeroSkill(id);
        expect(node, id).toBeDefined();
        expect(node!.type, id).toBe('active');
        expect(node!.cls, id).toBe(cls);
        expect(ALL_SKILL_NODES.filter((n) => n.legacyId === id), id).toHaveLength(1);
      }
    }
  });

  it('Balance A: 12 castable legacy nodes and 26 honestly synergy-only nodes (no dead picks)', () => {
    const actives = ALL_SKILL_NODES.filter((n) => n.type === 'active');
    expect(actives).toHaveLength(38);
    const castable = actives.filter((n) => n.legacyId && !n.synergyOnly);
    const synergyOnly = actives.filter((n) => n.synergyOnly);
    expect(castable).toHaveLength(12);
    expect(synergyOnly).toHaveLength(26);
    // Every synergy-only node boosts at least one castable node (it appears in its synergies list).
    for (const n of synergyOnly) {
      expect(n.legacyId, n.id).toBeUndefined();
      expect(n.cooldownTicks, n.id).toBeUndefined();
      expect(n.manaCost, n.id).toBeUndefined();
      expect(n.basePct, n.id).toBeUndefined();
      const sources = actives.filter((c) => c.legacyId && !c.synergyOnly && c.synergies.includes(n.id));
      expect(sources.length, `${n.id} boosts at least one castable node`).toBeGreaterThan(0);
    }
    // No passive node may claim a legacyId.
    expect(ALL_SKILL_NODES.filter((n) => n.type === 'passive' && n.legacyId)).toHaveLength(0);
  });
});
