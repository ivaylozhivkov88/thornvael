import { describe, expect, it } from 'vitest';
import { spellForHero, startState } from '../src/sim/hero';
import { SPELLS } from '../src/sim/spelldata';

const names = (mask: number) => SPELLS.filter((s) => s.cls === mask).map((s) => s.name);

describe('T-036 piece 4a: Healing is common and weak; every other spell belongs to a class', () => {
  it('leaves exactly Healing and Healing Rain common (cls 0) and both are heal spells', () => {
    const common = SPELLS.filter((s) => s.cls === 0);
    expect(common.map((s) => s.name).sort()).toEqual(['Healing', 'Healing Rain']);
    for (const sp of common) expect(sp.heal, sp.name).toBe(true);
  });

  it('keeps the shared Healing spells deliberately weak', () => {
    const heal = SPELLS.find((s) => s.name === 'Healing')!;
    const rain = SPELLS.find((s) => s.name === 'Healing Rain')!;
    expect(heal.max).toBeLessThanOrEqual(28);
    expect(rain.max).toBeLessThanOrEqual(24); // Balance B: Healing Rain 12-18 -> 16-24
    // weaker than the class-bound heals/attacks available around the same tier
    expect(heal.max).toBeLessThan(SPELLS.find((s) => s.name === 'Grit Through Pain')!.max);
  });

  it('assigns every non-heal base spell to exactly one of the four classes', () => {
    for (const sp of SPELLS) {
      if (sp.cls === 0) continue;
      expect([1, 2, 4, 8], sp.name).toContain(sp.cls);
    }
    const counts = { 1: names(1).length, 2: names(2).length, 4: names(4).length, 8: names(8).length };
    expect(counts[1]).toBe(13);
    expect(counts[2]).toBe(21);
    expect(counts[4]).toBe(7);
    expect(counts[8]).toBe(7);
    expect(counts[1] + counts[2] + counts[4] + counts[8] + 2).toBe(SPELLS.length);
  });

  it('routes spell learning per class while all four classes keep Healing', () => {
    const hero = (cls: number) => startState(0, cls, false, 1);
    const sid = (n: string) => SPELLS.findIndex((s) => s.name === n);
    const fireball = sid('Fireball');
    const rockThrow = sid('Rock Throw');
    const haste = sid('Haste');
    const weaken = sid('Weaken');
    const healing = sid('Healing');
    const warrior = hero(0);
    const mage = hero(1);
    const archer = hero(2);
    const necro = hero(3);
    expect(spellForHero(warrior, rockThrow)).toBe(true);
    expect(spellForHero(warrior, fireball)).toBe(false);
    expect(spellForHero(mage, fireball)).toBe(true);
    expect(spellForHero(mage, rockThrow)).toBe(false);
    expect(spellForHero(archer, haste)).toBe(true);
    expect(spellForHero(archer, fireball)).toBe(false);
    expect(spellForHero(necro, weaken)).toBe(true);
    expect(spellForHero(necro, haste)).toBe(false);
    for (const h of [warrior, mage, archer, necro]) expect(spellForHero(h, healing)).toBe(true);
  });
});
