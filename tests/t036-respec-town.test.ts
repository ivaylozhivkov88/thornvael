import { describe, expect, it } from 'vitest';
import { createMission, missionFromName } from '../src/mission';
import { createHero, heroCommand } from '../src/sim/hero';
import { Role, townCommand } from '../src/sim/town';
import { Cls } from '../src/sim/items';

describe('T-036 piece 5: town skill respec', () => {
  it('refunds all class-skill points for gold at the school and scales the next cost', () => {
    const sim = createMission(missionFromName('market'), 7).sim;
    createHero(sim, 0, Cls.Warrior, false, 1);
    const h = sim.hero!;
    h.level = 5;
    h.classSkills = { war_ber_1: 2, war_grd_2: 1 };
    h.skillPoints = 0;
    sim.cb.gold[0] = 500;
    sim.town.inside = Role.School;

    townCommand(sim, { type: 'town', op: 'respec', town: 0 });
    expect(h.classSkills).toEqual({});
    expect(h.skillPoints).toBe(4);
    expect(h.skillRespecs).toBe(1);
    expect(sim.cb.gold[0]).toBe(0);

    heroCommand(sim, { type: 'hero', op: 'class_skill', skillId: 'war_ber_1' });
    const before = { ...h.classSkills };
    sim.cb.gold[0] = 900; // next cost is 1000
    townCommand(sim, { type: 'town', op: 'respec', town: 0 });
    expect(h.classSkills).toEqual(before);
    expect(sim.cb.gold[0]).toBe(900);
    expect(h.skillRespecs).toBe(1);
  });

  it('does nothing without learned class skills or outside the school', () => {
    const sim = createMission(missionFromName('market'), 9).sim;
    createHero(sim, 0, Cls.Warrior, false, 1);
    const h = sim.hero!;
    h.level = 5;
    h.classSkills = {};
    h.skillPoints = 0;
    sim.cb.gold[0] = 5000;
    sim.town.inside = Role.School;
    townCommand(sim, { type: 'town', op: 'respec', town: 0 });
    expect(sim.cb.gold[0]).toBe(5000);

    h.classSkills = { war_ber_1: 1 };
    sim.town.inside = Role.Shop;
    townCommand(sim, { type: 'town', op: 'respec', town: 0 });
    expect(h.classSkills).toEqual({ war_ber_1: 1 });
    expect(sim.cb.gold[0]).toBe(5000);
  });
});
