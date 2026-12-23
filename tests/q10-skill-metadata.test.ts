import { describe, expect, it } from 'vitest';
import { ALL_SKILL_NODES, isCastableSkillNode } from '../src/skills/trees';

describe('Q10 skill metadata', () => {
  it('keeps skill costs, cooldowns and ranks within valid ranges', () => {
    for (const n of ALL_SKILL_NODES) {
      expect(Number.isInteger(n.maxRank) && n.maxRank >= 1, n.id).toBe(true);
      for (const value of [n.cooldownTicks, n.manaCost, n.staminaCost]) {
        if (value !== undefined) expect(Number.isFinite(value) && value >= 0, n.id).toBe(true);
      }
      if (n.type === 'active' && !n.synergyOnly) {
        expect(n.cooldownTicks ?? 0, n.id).toBeGreaterThan(0);
        expect((n.manaCost ?? 0) + (n.staminaCost ?? 0), n.id).toBeGreaterThan(0);
      }
      if (n.synergyOnly) {
        expect(n.legacyId, n.id).toBeUndefined();
        expect(n.cooldownTicks, n.id).toBeUndefined();
        expect(n.manaCost, n.id).toBeUndefined();
        expect(n.staminaCost, n.id).toBeUndefined();
        expect(n.basePct, n.id).toBeUndefined();
        expect(isCastableSkillNode(n), n.id).toBe(false);
      }
    }
  });
});
