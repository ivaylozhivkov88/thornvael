import { describe, expect, it } from 'vitest';
import { heroHudLevel, heroHudName } from '../src/hero-presentation';

describe('HUD hero level', () => {
  it('shows the hero level, not the sum of the three skill tracks', () => {
    // Run 7: a level-4 hero had skill ranks 3/2/2, which the old formula
    // turned into "Lvl 6". P1 (af2ad02e): the badge shows unspent skillPoints,
    // not the sum of learned legacy ranks.
    const hud = heroHudLevel({ level: 4, skill: [3, 2, 2], skillPoints: 7 });

    expect(hud.level).toBe(4);
    expect(hud.skillPoints).toBe(7);
  });

  it('keeps skill points as a separate number', () => {
    const hud = heroHudLevel({ level: 1, skill: [1, 1, 1], skillPoints: 3 });

    expect(hud.level).toBe(1);
    expect(hud.skillPoints).toBe(3);
    // Old saves without the field default to 0 rather than summing legacy ranks.
    expect(heroHudLevel({ level: 1, skill: [1, 1, 1] }).skillPoints).toBe(0);
  });

  it('never prints a level below one', () => {
    expect(heroHudLevel({ level: 0, skill: [0, 0, 0] }).level).toBe(1);
    expect(heroHudLevel({ level: undefined as unknown as number, skill: [1, 0, 0] }).level).toBe(1);
  });
});

describe('HUD hero name (CB4-Q1)', () => {
  it('leads with the entered hero name for every class', () => {
    for (const cls of [0, 1, 2, 3]) {
      expect(heroHudName({ name: 'Aeliana', cls })).toBe('Aeliana');
    }
  });

  it('trims surrounding whitespace from the entered name', () => {
    expect(heroHudName({ name: '  Borislav  ', cls: 0 })).toBe('Borislav');
  });

  it('falls back to the class name when no name was entered', () => {
    expect(heroHudName({ cls: 0 })).toBe('Warrior');
    expect(heroHudName({ cls: 1 })).toBe('Mage');
    expect(heroHudName({ cls: 2 })).toBe('Archer');
    expect(heroHudName({ cls: 3 })).toBe('Necromancer');
    expect(heroHudName({ name: '', cls: 2 })).toBe('Archer');
    expect(heroHudName({ name: '   ', cls: 1 })).toBe('Mage');
  });
});
