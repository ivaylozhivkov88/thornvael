import { describe, expect, it } from 'vitest';
import { canAllocateSkill, createSkillTreeState, SKILL_TIER_LEVEL_GATE } from '../src/skills/engine';
import { ALL_SKILL_NODES } from '../src/skills/trees';

describe('T-036 piece 2: skill tiers are gated by hero level 1 / 6 / 12 / 18 / 24', () => {
  it('exports the tier gate table', () => {
    expect([...SKILL_TIER_LEVEL_GATE]).toEqual([1, 6, 12, 18, 24]);
  });

  it('blocks a tier below its level gate even with points and prerequisites, and allows it at the gate', () => {
    for (let tier = 1 as number; tier <= 5; tier++) {
      const need = SKILL_TIER_LEVEL_GATE[tier - 1];
      const node = ALL_SKILL_NODES.find((n) => n.tier === tier);
      expect(node, `tier ${tier} node`).toBeDefined();
      const prereqs: Record<string, number> = {};
      for (const r of node!.requires) prereqs[r] = 1;

      // Below the gate: enough points, prerequisites met, but too low a hero level (tier 1 has no lower level).
      if (need > 1) {
        const low = { ...createSkillTreeState(node!.cls, need - 1, prereqs), availablePoints: 5 };
        const lowResult = canAllocateSkill(low, node!.id);
        expect(lowResult.ok, `tier ${tier} below gate`).toBe(false);
        expect(lowResult.reason, `tier ${tier} reason`).toMatch(/hero level/i);
      }

      // At the gate the same node can be allocated.
      const okState = { ...createSkillTreeState(node!.cls, need, prereqs), availablePoints: 5 };
      expect(canAllocateSkill(okState, node!.id).ok, `tier ${tier} at gate`).toBe(true);
    }
  });

  it('every node in every class tree sits in exactly one gated tier 1..5', () => {
    for (const node of ALL_SKILL_NODES) {
      expect(node.tier, node.id).toBeGreaterThanOrEqual(1);
      expect(node.tier, node.id).toBeLessThanOrEqual(5);
    }
  });
});
