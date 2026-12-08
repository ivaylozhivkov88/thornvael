import { describe, expect, it } from 'vitest';
import type { GameMap } from '../src/map';
import { Kind } from '../src/sim/combat';
import { createHero, dropLoot, getMonsterRank } from '../src/sim/hero';
import { ITEMS, Ik, LOOT_RULES, rollLoot } from '../src/sim/items';
import { Rng } from '../src/sim/rng';
import { Sim } from '../src/sim/sim';
import { SUPER_UNIQUES } from '../src/sim/super-uniques';

function field(w: number, h: number): GameMap {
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

interface FoeSpec {
  kind: number;
  tier?: number;
  bossMods?: string[];
  family?: string;
}

/** Hero at unit 0 plus the supplied foes. */
function createWorld(foes: FoeSpec[], seed = 7): Sim {
  const sim = new Sim(
    field(40, 30),
    seed,
    [0, ...foes.map(() => 1)],
    {
      kinds: [Kind.Hero, ...foes.map((f) => f.kind)],
      tiers: [1, ...foes.map((f) => f.tier ?? 1)],
      families: ['', ...foes.map((f) => f.family ?? '')],
      bossMods: [[], ...foes.map((f) => f.bossMods ?? [])],
      combat: true,
    },
  );
  sim.place(0, 5, 5);
  foes.forEach((_, n) => sim.place(n + 1, 10 + n * 2, 10));
  createHero(sim, 0, 0, false, 1);
  return sim;
}

const QUALITY_RANK: Record<string, number> = {
  normal: 0,
  magic: 1,
  rare: 2,
  set: 3,
  unique: 4,
};

describe('RB-07 fewer drops that matter', () => {
  it('cuts the trash drop chance below the old 40% average', () => {
    const chances = LOOT_RULES.map((r) => r[0]).filter((c) => c > 0);
    const average = chances.reduce((a, b) => a + b, 0) / chances.length;
    expect(average).toBeLessThan(30); // was 40 before RB-07
    expect(average).toBeGreaterThan(20); // still a living economy
  });

  it('weights base-item tiers so the rarest tier stays possible but uncommon', () => {
    const rng = new Rng(20251208);
    const counts = new Map<number, number>();
    const N = 20_000;
    for (let i = 0; i < N; i++) {
      // Force category 0 (gear), whose pools exist for every tier 1..5.
      let first = true;
      const id = rollLoot((n) => {
        if (first) {
          first = false;
          return 0;
        }
        return rng.int(n);
      }, 1, 5);
      const tier = ITEMS[id].tier;
      counts.set(tier, (counts.get(tier) ?? 0) + 1);
    }

    // Every tier must remain reachable - rarity must never become zero.
    for (let t = 1; t <= 5; t++) expect(counts.get(t) ?? 0, `tier ${t}`).toBeGreaterThan(0);
    // Rarer (higher) tiers are progressively less likely than common ones.
    for (let t = 2; t <= 5; t++) {
      expect(counts.get(t)!, `tier ${t} vs ${t - 1}`).toBeLessThan(counts.get(t - 1)!);
    }
    // The top tier is a genuine find: under a tenth of all rolls.
    expect(counts.get(5)! / N).toBeLessThan(0.1);
    // The lowest tier carries roughly a third of the rolls (33% in theory).
    expect(counts.get(1)! / N).toBeGreaterThan(0.25);
  });

  it('never lets a champion, elite, super-unique or boss below its quality floor', () => {
    const superUnique = SUPER_UNIQUES.find((su) => !su.encounterOnly)!;
    const sim = createWorld([
      { kind: Kind.Gnoll, bossMods: ['extra_fast'] }, // champion
      { kind: Kind.Golem, bossMods: ['fire_enchanted', 'stone_skin'] }, // elite
      { kind: Kind.Golem, family: superUnique.id }, // super-unique
      { kind: Kind.Golem, bossMods: ['boss'] }, // boss
    ]);

    expect(getMonsterRank(sim, 1)).toBe('champion');
    expect(getMonsterRank(sim, 2)).toBe('elite');
    expect(getMonsterRank(sim, 3)).toBe('superUnique');
    expect(getMonsterRank(sim, 4)).toBe('boss');

    const floors: Record<number, number> = { 1: 1, 2: 1, 3: 2, 4: 2 }; // magic, magic, rare, rare
    for (const [unit, floor] of Object.entries(floors)) {
      const t = Number(unit);
      let checked = 0;
      for (let kill = 0; kill < 40; kill++) {
        sim.cb.bI.fill(0);
        dropLoot(sim, t);
        const bags: number[] = [];
        for (let b = 0; b < sim.cb.bI.length; b++) {
          if (sim.cb.bI[b] > 0) bags.push(sim.cb.bI[b] - 1);
        }
        expect(bags.length, `unit ${t} kill ${kill}`).toBeGreaterThan(0);
        // The first pick is the guaranteed item; a rune/gem relic roll is a
        // valuable find in its own right and is allowed to stand in for it.
        const def = sim.getItemDef(bags[0])!;
        const relic = def.kind === Ik.Gem;
        const rank = QUALITY_RANK[def.rarity ?? 'normal'] ?? 0;
        expect(
          relic || rank >= floor,
          `unit ${t} (${getMonsterRank(sim, t)}) kill ${kill}: ${def.name} (${def.rarity ?? 'normal'})`,
        ).toBe(true);
        checked++;
      }
      expect(checked).toBe(40);
    }
  });

  it('does not raise the number of drops from 1000 normal kills', () => {
    const sim = createWorld([{ kind: Kind.Gnoll }], 424242);
    let killsWithDrop = 0;
    for (let kill = 0; kill < 1000; kill++) {
      sim.cb.bI.fill(0);
      dropLoot(sim, 1);
      if (sim.cb.bI.some((b) => b > 0)) killsWithDrop++;
    }
    // Old Gnoll chance was 30% (≈300/1000); new is 22% (≈220/1000).
    expect(killsWithDrop).toBeGreaterThan(150);
    expect(killsWithDrop).toBeLessThan(280);
  });
});
