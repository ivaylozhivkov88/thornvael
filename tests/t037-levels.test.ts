import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { GameMap } from '../src/map';
import { Kind } from '../src/sim/combat';
import { getDifficultyCalibration } from '../src/sim/balance';
import {
  FOE_PCT,
  LEVEL_CAP,
  START_WEAPONS,
  addHeroXp,
  createHero,
  derive,
  levelCapForDiff,
  startState,
} from '../src/sim/hero';
import { Cls } from '../src/sim/items';
import { Sim } from '../src/sim/sim';

function openField(w = 16, h = 16): GameMap {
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

describe('T-037 piece 1: Archer and Necromancer have their own starting profiles', () => {
  it('four distinct base attribute rows with the class primary stat highest', () => {
    const attrs = [0, 1, 2, 3].map((cls) => startState(0, cls, false, 1).attr);
    expect(new Set(attrs.map((a) => a.join(','))).size).toBe(4);
    // Body (0) warrior, Agility (1) archer, Mind (2) mage/necro
    expect(attrs[0][0]).toBe(Math.max(...attrs[0]));
    expect(attrs[2][1]).toBe(Math.max(...attrs[2]));
    expect(attrs[1][2]).toBe(Math.max(...attrs[1]));
    expect(attrs[3][2]).toBe(Math.max(...attrs[3]));
    expect(attrs[3][3]).toBeGreaterThanOrEqual(attrs[0][3]);
  });

  it('keeps start weapons for all four classes', () => {
    expect(START_WEAPONS).toHaveLength(4);
    expect(START_WEAPONS[2]).toEqual(['Ash Shortbow', 'Flint Stiletto']);
    expect(START_WEAPONS[3]).toEqual(['Oak Staff', 'Willow Wand']);
  });
});

describe('T-037 piece 2: level cap 50/60/75/99, only Hell reaches 99', () => {
  it('exports the cap per difficulty and stops addHeroXp at it', () => {
    expect([...LEVEL_CAP]).toEqual([50, 60, 75, 99]);
    expect([0, 1, 2, 3].map(levelCapForDiff)).toEqual([50, 60, 75, 99]);
    expect(levelCapForDiff(99)).toBe(60);
    for (const diff of [0, 1, 2, 3]) {
      const sim = new Sim(openField(), 5, [0], { kinds: [Kind.Hero], combat: true });
      createHero(sim, 0, Cls.Warrior, false, diff);
      addHeroXp(sim, 1e15);
      expect(sim.hero!.level, `diff ${diff}`).toBe(levelCapForDiff(diff));
    }
  });
});

describe('T-037 pieces 3-5: scaling, no level gates, equal attribute points', () => {
  it('keeps difficulty health and resist scaling monotonic with difficulty', () => {
    expect([...FOE_PCT]).toEqual([75, 100, 150, 220]);
    const normal = getDifficultyCalibration('normal');
    const nightmare = getDifficultyCalibration('nightmare');
    const hell = getDifficultyCalibration('hell');
    expect(nightmare.monsterHpMult).toBeGreaterThan(normal.monsterHpMult);
    expect(hell.monsterHpMult).toBeGreaterThan(nightmare.monsterHpMult);
    expect(hell.allResistBonus).toBeGreaterThan(nightmare.allResistBonus);
    expect(hell.allResistBonus).toBeGreaterThan(normal.allResistBonus);
  });

  it('does not gate campaign progression on hero level', () => {
    const campaign = JSON.parse(readFileSync(resolve(__dirname, '../public/data/campaign.json'), 'utf8'));
    const nodes = (campaign.nodes ?? []) as Record<string, unknown>[];
    expect(nodes.length).toBeGreaterThan(10);
    for (const n of nodes) {
      const keys = Object.keys(n).map((k) => k.toLowerCase());
      expect(keys.some((k) => k.includes('level')), String(n.id)).toBe(false);
    }
  });

  it('pays every attribute point the same budget of derived stats', () => {
    const h = startState(0, 0, false, 1);
    h.attr = [10, 10, 10, 10];
    const base = derive(h);
    h.attr = [14, 10, 10, 10];
    const body = derive(h);
    expect(body.hpMax - base.hpMax).toBe(40);
    expect(body.min - base.min).toBe(2);
    expect(body.max - base.max).toBe(2);

    h.attr = [10, 14, 10, 10];
    const agi = derive(h);
    expect(agi.acc - base.acc).toBe(2);
    expect(agi.def - base.def).toBe(2);

    h.attr = [10, 10, 14, 10];
    const mind = derive(h);
    expect(mind.manaMax - base.manaMax).toBe(28);
    expect(mind.pow - base.pow).toBe(12);

    h.attr = [10, 10, 10, 14];
    const spirit = derive(h);
    expect(spirit.res.map((v, k) => v - base.res[k])).toEqual([2, 2, 2, 2, 2]);
    expect(spirit.regen - base.regen).toBe(1);
  });
});
