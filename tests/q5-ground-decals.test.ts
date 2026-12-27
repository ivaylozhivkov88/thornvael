import { describe, expect, it } from 'vitest';
import { CombatFeelSystem } from '../src/feel';

describe('Q5: weapon/power/enemy-material fading ground decals', () => {
  it('maps enemy families to appropriate decal materials', () => {
    expect(CombatFeelSystem.materialForFamily('skeleton-archer')).toBe('bone');
    expect(CombatFeelSystem.materialForFamily('glasswing')).toBe('ectoplasm');
    expect(CombatFeelSystem.materialForFamily('cinderling')).toBe('ash');
    expect(CombatFeelSystem.materialForFamily('briar-hound')).toBe('ichor');
    expect(CombatFeelSystem.materialForFamily('sand-raider')).toBe('blood');
  });

  it('spawns material-colored splatters scaled by power and weapon, and fades them over time', () => {
    const feel = new CombatFeelSystem(64, 64);
    feel.spawnBlood(100, 100, 1, 0, 4, { weapon: 'blunt', power: 2, material: 'ichor' });
    expect(feel.splatterCount).toBe(8);
    // Advance well past decay lifetime (~10-15s)
    feel.update(20, 21000, 0, 0, 1);
    expect(feel.splatterCount).toBe(0);
  });
});
