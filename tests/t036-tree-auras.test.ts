import { describe, expect, it } from 'vitest';
import { ALL_SKILL_NODES } from '../src/skills/trees';
import { createHero } from '../src/sim/hero';
import { getUnitActiveAuras, isAuraId, unitHasAura } from '../src/sim/auras';
import { Kind } from '../src/sim/combat';
import { Sim } from '../src/sim/sim';

function makeMap() {
  const w = 32;
  const h = 32;
  return {
    w,
    h,
    terrain: new Uint8Array(w * h),
    height: new Uint8Array(w * h),
    blocked: new Uint8Array(w * h),
    objects: [],
    light: new Uint8Array(w * h).fill(200),
  };
}

function heroSim(cls: number, ranks: Record<string, number> = {}) {
  const sim = new Sim(makeMap(), 12345, [0], { kinds: [Kind.Hero], combat: true });
  createHero(sim, 0, cls, false, 1);
  sim.place(0, 10, 10);
  if (Object.keys(ranks).length > 0) sim.hero!.classSkills = ranks;
  return sim;
}

describe('T-036 piece 4c: auras in the skill tree', () => {
  it('grants one valid Vanguard aura per class from a tree node', () => {
    const granted = ALL_SKILL_NODES.filter((n) => n.aura);
    expect(granted.map((n) => [n.id, n.aura])).toEqual([
      ['war_wrl_2', 'blessed_aim'],
      ['mag_cry_1', 'holy_freeze'],
      ['arc_wnd_4', 'vigor'],
      ['nec_thr_5', 'meditation'],
    ]);
    for (const n of granted) expect(isAuraId(n.aura!)).toBe(true);
  });

  it('projects the aura once its node has a rank, for each class', () => {
    const cases: Array<[number, string, string]> = [
      [0, 'war_wrl_2', 'blessed_aim'],
      [1, 'mag_cry_1', 'holy_freeze'],
      [2, 'arc_wnd_4', 'vigor'],
      [3, 'nec_thr_5', 'meditation'],
    ];
    for (const [cls, node, aura] of cases) {
      const empty = heroSim(cls);
      expect(getUnitActiveAuras(empty, 0), `${aura} unlearned`).toEqual([]);
      expect(unitHasAura(empty, 0, aura as never)).toBe(false);

      const learned = heroSim(cls, { [node]: 1 });
      expect(getUnitActiveAuras(learned, 0)).toContain(aura);
      expect(unitHasAura(learned, 0, aura as never)).toBe(true);
    }
  });

  it('lets an explicit activeAura override the tree aura', () => {
    const sim = heroSim(0, { war_wrl_2: 2 });
    sim.hero!.activeAura = 'might';
    expect(getUnitActiveAuras(sim, 0)).toContain('might');
    expect(getUnitActiveAuras(sim, 0)).not.toContain('blessed_aim');
    expect(unitHasAura(sim, 0, 'might')).toBe(true);
    expect(unitHasAura(sim, 0, 'blessed_aim')).toBe(false);
  });
});
