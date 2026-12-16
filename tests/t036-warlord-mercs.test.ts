import { describe, expect, it } from 'vitest';
import { startState } from '../src/sim/hero';
import { warlordMercBonuses } from '../src/sim/mercs';

describe('T-036 piece 4d: Warlord mercenary bonuses', () => {
  it('grants +3% crit and +2 Accuracy per Commander\'s Presence rank', () => {
    const hero = startState(0, 0, false, 1);
    expect(warlordMercBonuses(hero)).toEqual({ acc: 0, critPct: 0 });
    hero.classSkills = { war_wrl_2: 1 };
    expect(warlordMercBonuses(hero)).toEqual({ acc: 2, critPct: 3 });
    hero.classSkills = { war_wrl_2: 5 };
    expect(warlordMercBonuses(hero)).toEqual({ acc: 10, critPct: 15 });
  });

  it('applies only to warriors and is zero without a hero', () => {
    expect(warlordMercBonuses(null)).toEqual({ acc: 0, critPct: 0 });
    for (const cls of [1, 2, 3]) {
      const hero = startState(0, cls, false, 1);
      hero.classSkills = { war_wrl_2: 5 };
      expect(warlordMercBonuses(hero)).toEqual({ acc: 0, critPct: 0 });
    }
  });
});
