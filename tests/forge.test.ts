import { describe, expect, it } from 'vitest';
import { MAX_FORGE_LEVEL, applyForgeLevel, forgeAttempt, forgeCost, forgeDropChance, forgeSuccessChance, forgeWardCost } from '../src/forge';
import type { ItemInstance } from '../src/sim/items';

const def = { tier: 2 } as never;

describe('forge upgrade rules (Paket 23 / wiki)', () => {
  it('caps at +10 and charges increasing gold by level and rarity', () => {
    expect(MAX_FORGE_LEVEL).toBe(10);
    expect(forgeCost(def, 'normal', 0)).toBeLessThan(forgeCost(def, 'normal', 5));
    expect(forgeCost(def, 'magic', 3)).toBeGreaterThan(forgeCost(def, 'normal', 3));
    expect(forgeCost(def, 'unique', 3)).toBeGreaterThan(forgeCost(def, 'rare', 3));
    expect(forgeWardCost(def, 'normal', 3)).toBeGreaterThan(0);
    const maxed = forgeAttempt(def, 'normal', 10, 99999, false);
    expect(maxed.ok).toBe(false);
    expect(maxed.reason).toBe('max');
  });

  it('never destroys and never drops below +0; failure drop chance is 5% per level', () => {
    expect(forgeDropChance(0)).toBe(0);
    expect(forgeDropChance(1)).toBeCloseTo(0.05);
    expect(forgeDropChance(9)).toBeCloseTo(0.45);
    expect(forgeSuccessChance(0)).toBeGreaterThan(forgeSuccessChance(9));
    // Fail at +0: stays +0, spent gold only.
    const fail0 = forgeAttempt(def, 'normal', 0, 1000, false, () => 0.999);
    expect(fail0.ok).toBe(true);
    expect(fail0.success).toBe(false);
    expect(fail0.after).toBe(0);
    expect(fail0.spent).toBeGreaterThan(0);
    // Fail at +3 without Ward with rng hitting the drop: -1 level, item survives.
    let calls = 0;
    const failThenDrop = () => (calls++ === 0 ? 0.999 : 0);
    const failDrop = forgeAttempt(def, 'normal', 3, 1000, false, failThenDrop);
    expect(failDrop.success).toBe(false);
    expect(failDrop.dropped).toBe(true);
    expect(failDrop.after).toBe(2);
    // Same failure with Ward: level protected.
    calls = 0;
    const failWard = forgeAttempt(def, 'normal', 3, 1000, true, failThenDrop);
    expect(failWard.success).toBe(false);
    expect(failWard.dropped).toBe(false);
    expect(failWard.after).toBe(3);
    // Success raises by one.
    const win = forgeAttempt(def, 'normal', 3, 1000, false, () => 0);
    expect(win.success).toBe(true);
    expect(win.after).toBe(4);
    // Not enough gold: nothing changes.
    const poor = forgeAttempt(def, 'normal', 3, 0, false, () => 0);
    expect(poor.ok).toBe(false);
    expect(poor.reason).toBe('gold');
    expect(poor.spent).toBe(0);
  });

  it('applyForgeLevel bumps dynamic def stats by the level delta and records the level', () => {
    const inst: ItemInstance = { id: 1001, baseId: 0, quality: 'normal', name: 'Test Blade', def: { min: 5, max: 8, def: 0, abs: 0, cover: 0, tier: 1 } as never };
    const sim = { instances: new Map([[1001, inst]]) };
    const up1 = applyForgeLevel(sim, 1001, 1)!;
    expect(up1.upgrade).toBe(1);
    expect(up1.def.min).toBe(6);
    expect(up1.def.max).toBe(9);
    const up3 = applyForgeLevel(sim, 1001, 3)!;
    expect(up3.upgrade).toBe(3);
    expect(up3.def.min).toBe(8);
    expect(up3.def.max).toBe(11);
  });
});
