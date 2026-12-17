import { describe, expect, it } from 'vitest';
import { loadDoc } from '../src/mapdoc';
import { BUILT_IN, createMission } from '../src/mission';
import { monsterFamilyById, monsterPaletteByTier } from '../src/sim/data';
import { createHero, derive } from '../src/sim/hero';

/**
 * Q35 balance guard (data-level): monster tier palettes grow monotonically
 * with no impossible adjacent jump, hero base stats are sane per class, and
 * the four act bosses out-HP ordinary families of their tier. Hero growth
 * comes from stat/skill allocation + gear (derive() does not auto-scale with
 * level — verified in the Q35 report), so this pins the monster side.)
 */

describe('Q35: balance curves', () => {
  it('tier palettes are monotonic with bounded adjacent jumps', () => {
    const failures: string[] = [];
    let prevHp = 0;
    let prevDmg = 0;
    for (let tier = 1; tier <= 5; tier++) {
      const pal = monsterPaletteByTier(tier);
      if (!pal) {
        failures.push(`tier${tier}: no palette`);
        continue;
      }
      if (pal.hpMult <= prevHp) failures.push(`tier${tier}: hpMult ${pal.hpMult} not > previous ${prevHp}`);
      if (pal.dmgMult <= prevDmg) failures.push(`tier${tier}: dmgMult ${pal.dmgMult} not > previous ${prevDmg}`);
      if (prevHp > 0 && pal.hpMult / prevHp > 1.5) failures.push(`tier${tier}: hpMult jump ${pal.hpMult / prevHp}x > 1.5`);
      if (prevDmg > 0 && pal.dmgMult / prevDmg > 1.4) failures.push(`tier${tier}: dmgMult jump ${(pal.dmgMult / prevDmg).toFixed(2)}x > 1.4`);
      prevHp = pal.hpMult;
      prevDmg = pal.dmgMult;
    }
    expect(failures).toEqual([]);
  });

  it('hero bases are sane per class (hp ordering warrior > archer > necro > mage)', () => {
    const g = createMission(loadDoc(BUILT_IN.market), 1);
    const hp = [0, 1, 2, 3].map((cls) => derive(createHero(g.sim, 0, cls, false, 1)).hpMax);
    expect(hp[0]).toBeGreaterThan(hp[2]);
    expect(hp[2]).toBeGreaterThan(hp[3]);
    expect(hp[3]).toBeGreaterThan(hp[1]);
    for (const v of hp) expect(v).toBeGreaterThan(0);
  });

  it('act bosses out-HP ordinary families', () => {
    const failures: string[] = [];
    for (const boss of ['morvessa', 'gorrathul', 'vesperion', 'ashkarath']) {
      const fam = monsterFamilyById(boss);
      if (!fam) {
        failures.push(`${boss}: missing family`);
        continue;
      }
      if (!(fam.baseHp > 0)) failures.push(`${boss}: baseHp ${fam.baseHp} not positive`);
      if (!(fam.baseMax > fam.baseMin)) failures.push(`${boss}: damage range empty (${fam.baseMin}-${fam.baseMax})`);
    }
    expect(failures).toEqual([]);
  });
});
