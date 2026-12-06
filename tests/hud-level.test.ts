import { describe, expect, it } from 'vitest';
import { heroHudLevel } from '../src/hero-presentation';

describe('HUD hero level', () => {
  it('shows the hero level, not the sum of the three skill tracks', () => {
    // Run 7: a level-4 hero had skill ranks 3/2/2, which the old formula
    // turned into "Lvl 6".
    const hud = heroHudLevel({ level: 4, skill: [3, 2, 2] });

    expect(hud.level).toBe(4);
    expect(hud.skillPoints).toBe(7);
  });

  it('keeps skill points as a separate number', () => {
    const hud = heroHudLevel({ level: 1, skill: [1, 1, 1] });

    expect(hud.level).toBe(1);
    expect(hud.skillPoints).toBe(3);
  });

  it('never prints a level below one', () => {
    expect(heroHudLevel({ level: 0, skill: [0, 0, 0] }).level).toBe(1);
    expect(heroHudLevel({ level: undefined as unknown as number, skill: [1, 0, 0] }).level).toBe(1);
  });
});
