import { describe, expect, it } from 'vitest';
import { ALL_SKILL_NODES } from '../src/skills/trees';
import { SPELLS } from '../src/sim/spelldata';

describe('T-036 piece 8: skill numbers keep the trade-off model honest', () => {
  it('every active node pays a mana cost and cooldown; every passive has an effect', () => {
    for (const node of ALL_SKILL_NODES) {
      expect(node.desc.length, node.id).toBeGreaterThan(10);
      expect(node.maxRank, node.id).toBeGreaterThanOrEqual(1);
      expect(node.maxRank, node.id).toBeLessThanOrEqual(5);
      if (node.type === 'active' && !node.synergyOnly) {
        expect((node.manaCost ?? 0) + (node.staminaCost ?? 0), `${node.id} cost`).toBeGreaterThan(0);
        expect(node.cooldownTicks ?? 0, `${node.id} cooldownTicks`).toBeGreaterThan(0);
        expect(node.basePct ?? 0, `${node.id} basePct`).toBeGreaterThan(0);
      } else if (node.synergyOnly) {
        // Balance A: synergy-only nodes are honest about not being castable; their value is
        // the +6%/rank synergy they feed to castable nodes.
        expect(node.desc, `${node.id} synergy desc`).toMatch(/Synergy-only/);
        const feeds = ALL_SKILL_NODES.some((c) => c.type === 'active' && !c.synergyOnly && c.synergies.includes(node.id));
        expect(feeds, `${node.id} feeds a castable node`).toBe(true);
      } else {
        const hasEffect =
          Boolean(node.aura) ||
          (node.passivePerRank && Object.values(node.passivePerRank).some((v) => v > 0)) ||
          (node.passiveBase && Object.values(node.passiveBase).some((v) => v > 0));
        expect(hasEffect, `${node.id} passive effect`).toBe(true);
      }
    }
  });

  it('gives every class a distinct active + passive mix and caps per-rank passive power', () => {
    for (const cls of ['warrior', 'mage', 'archer', 'necromancer'] as const) {
      const tree = ALL_SKILL_NODES.filter((n) => n.cls === cls);
      expect(tree.some((n) => n.type === 'active'), cls).toBe(true);
      expect(tree.some((n) => n.type === 'passive'), cls).toBe(true);
    }
    for (const node of ALL_SKILL_NODES) {
      for (const [key, value] of Object.entries(node.passivePerRank ?? {})) {
        // per-rank percentage stats stay single-digit to double-digit, never a whole extra mechanic
        if (key.endsWith('Pct')) expect(value, `${node.id}.${key}`).toBeLessThanOrEqual(10);
      }
    }
  });

  it('keeps shared heals strictly weaker than each class identity spell set', () => {
    const commonHeals = SPELLS.filter((s) => s.cls === 0);
    expect(commonHeals.map((s) => s.name).sort()).toEqual(['Healing', 'Healing Rain']);
    const classSpells = SPELLS.filter((s) => s.cls !== 0);
    expect(classSpells.length).toBeGreaterThan(commonHeals.length * 10);
    for (const heal of commonHeals) {
      expect(heal.max, heal.name).toBeLessThanOrEqual(28);
    }
  });
});
