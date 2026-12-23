import { describe, expect, it } from 'vitest';
import { computePassiveBonuses, createSkillTreeState } from '../src/skills/engine';
import { derive, startState } from '../src/sim/hero';

describe('T-036 piece 4b: passives block/chill/kill-mana/cheat-death are wired', () => {
  it('computes the four passive bonuses from allocated ranks', () => {
    const warrior = computePassiveBonuses(createSkillTreeState('warrior', 30, { war_grd_3: 2, war_grd_5: 2 }));
    expect(warrior.blockPct).toBe(8); // Balance B: Brace the Line 6% -> 4%/rank
    expect(warrior.maxHp).toBe(30);
    expect(warrior.cheatDeathHpPct).toBe(20);

    const cryo = computePassiveBonuses(createSkillTreeState('mage', 30, { mag_cry_1: 3 }));
    expect(cryo.waterPowPct).toBe(15);
    expect(cryo.chillDurPct).toBe(30);

    const shade = computePassiveBonuses(createSkillTreeState('mage', 30, { mag_shd_5: 2 }));
    expect(shade.killMana).toBe(10); // base 4 + 3/rank

    const necro = computePassiveBonuses(createSkillTreeState('necromancer', 30, { nec_plg_2: 3 }));
    expect(necro.killMana).toBe(6); // 2/rank, no base
  });

  it('exposes them on derive() so combat can read them', () => {
    const plain = startState(0, 0, false, 1);
    const warrior = startState(0, 0, false, 1);
    warrior.classSkills = { war_grd_3: 2, war_grd_5: 2 };
    const dw = derive(warrior);
    expect(dw.blockPct).toBe(8); // Balance B: Brace the Line 6% -> 4%/rank
    expect(dw.cheatDeathHpPct).toBe(20);
    expect(dw.hpMax - derive(plain).hpMax).toBe(30);

    const mage = startState(0, 1, false, 1);
    mage.classSkills = { mag_cry_1: 2, mag_shd_5: 2 };
    const dm = derive(mage);
    expect(dm.chillDurPct).toBe(20);
    expect(dm.killMana).toBe(10);

    const necro = startState(0, 3, false, 1);
    necro.classSkills = { nec_plg_2: 3 };
    expect(derive(necro).killMana).toBe(6);
  });
});
