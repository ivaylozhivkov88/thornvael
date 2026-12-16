import { describe, expect, it } from 'vitest';
import { skillClassForHero } from '../src/skills/engine';
import { getSkillTreeForClass } from '../src/skills/trees';

describe('T-036 piece 7: Hero screen skill tree uses the right class', () => {
  it('maps every sim class id to its own skill tree key', () => {
    expect([0, 1, 2, 3].map(skillClassForHero)).toEqual(['warrior', 'mage', 'archer', 'necromancer']);
  });

  it('each class tree has its own branch names (no archer/necromancer showing the warrior tree)', () => {
    const branches = (cls: 'warrior' | 'mage' | 'archer' | 'necromancer') =>
      [...new Set(getSkillTreeForClass(cls).map((n) => n.branch))].sort();
    expect(branches('warrior')).toEqual(['Berserker', 'Guardian', 'Warlord']);
    expect(branches('mage')).toEqual(['Cryomancer', 'Pyromancer', 'Shadowcaller']);
    expect(branches('archer')).toEqual(['Marksmanship', 'Trapper', 'Windrunner']);
    expect(branches('necromancer')).toEqual(['Ossuary', 'Plaguecraft', 'Threshold']);
  });
});
