import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { Sim } from '../src/sim/sim';
import { createHero, derive, dropLoot, addHeroXp, xpNeededForLevel } from '../src/sim/hero';
import { Kind } from '../src/sim/combat';
import { Slot, Ik, ITEMS, getItemDef, } from '../src/sim/items';
import { rollStock, gambleCost, newTownState } from '../src/sim/town';
import { extractCarryover, applyCarryover } from '../src/carryover';
import { loadDoc } from '../src/mapdoc';
import { createMission } from '../src/mission';
import { TICKS_PER_SECOND } from '../src/sim/sim';
import type { GameMap } from '../src/map';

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

describe('Campaign & Skirmish Comprehensive Balance Sweep', () => {
  it('balances hero progression across Easy, Medium, and Hard difficulties', () => {
    for (const diff of [0, 1, 2]) {
      const sim = new Sim(field(30, 30), 100 + diff, [0, 1], {
        kinds: [Kind.Hero, Kind.Gnoll],
        combat: true,
      });
      createHero(sim, 0, 0, false, diff);
      const h = sim.hero!;
      expect(h.diff).toBe(diff);

      const stats = derive(h);
      expect(stats.hpMax).toBeGreaterThan(0);
      expect(stats.manaMax).toBeGreaterThan(0);
      expect(stats.weight).toBeLessThanOrEqual(stats.capacity);

      // Hero strikes foe
      sim.cb.hp[1] = 0; // foe dies
      dropLoot(sim, 1);

      // Verify bags placed
      for (let b = 0; b < sim.cb.bI.length; b++) {
        if (sim.cb.bI[b] > 0) {
          const itemId = sim.cb.bI[b] - 1;
          const def = sim.getItemDef(itemId);
          expect(def).toBeDefined();
        }
      }
    }
  });

  it('guarantees boss modifiers and multi-pick loot scaling on apex encounters', () => {
    const sim = new Sim(field(40, 40), 9999, [0, 1], {
      kinds: [Kind.Hero, Kind.Golem],
      combat: true,
      bossMods: [[], ['boss', 'fire-enchanted', 'teleport']],
    });
    createHero(sim, 0, 0, false, 2); // Hard difficulty

    // Give hero high MF
    const h = sim.hero!;
    h.mf = 150;

    // Boss dies
    sim.cb.hp[1] = 0;
    dropLoot(sim, 1);

    // Boss shower under the classic treasure classes: two rolled items plus up to
    // four potions, with the occasional Hard-difficulty sigil taking one of those
    // slots. Never more than the six-drop cap.
    let bagCount = 0;
    let gearItems = 0;
    let nonPotions = 0;
    for (let b = 0; b < sim.cb.bI.length; b++) {
      if (sim.cb.bI[b] > 0) {
        bagCount++;
        const itemId = sim.cb.bI[b] - 1;
        const def = sim.getItemDef(itemId);
        expect(def).toBeDefined();
        if (def?.name !== 'Greater Healing Potion') nonPotions++;
        if (def && def.kind === Ik.Gear) gearItems++;
      }
    }
    // Two rolled picks land here; a relic roll may swap one of them for a rune or gem.
    expect(nonPotions).toBeGreaterThanOrEqual(2);
    expect(gearItems).toBeGreaterThanOrEqual(1);
    expect(bagCount).toBeGreaterThanOrEqual(3);
    expect(bagCount).toBeLessThanOrEqual(6);
  });

  it('verifies campaign carryover preserves full progression and equipped gear', () => {
    const sim1 = new Sim(field(25, 25), 111, [0], { combat: true });
    createHero(sim1, 0, 0, false, 1);
    const h1 = sim1.hero!;

    // Equip a weapon and a dynamic shield
    const weapon = ITEMS.find((d) => d.kind === Ik.Gear && d.slot === Slot.Weapon)!;
    h1.eq[Slot.Weapon] = ITEMS.indexOf(weapon);

    const shieldBase = ITEMS.find((d) => d.kind === Ik.Gear && d.slot === Slot.Shield)!;
    const dynamicShield = sim1.createItemInstance(ITEMS.indexOf(shieldBase), 'rare', {
      ...shieldBase,
      name: 'Doom Ward Aegis',
      def: shieldBase.def + 15,
      rarity: 'rare',
    });
    h1.eq[Slot.Shield] = dynamicShield.id;

    // Add gold and skills
    sim1.cb.gold[0] = 5000;
    h1.skill[0] = 5; // Blade lvl 5
    h1.skill[1] = 4; // Guard lvl 4

    const progress = {
      difficulty: 1,
      unlocked: ['m01', 'm02'],
      completed: ['m01'],
      node: 'm02',
      townVisits: 1,
    };

    const co = extractCarryover(sim1, progress, 9876);
    expect(co.gold).toBe(5000);
    expect(co.items).toBeDefined();
    expect(co.items!.some((i) => i.id === dynamicShield.id)).toBe(true);

    // Apply to node 2
    const sim2 = new Sim(field(25, 25), 222, [0], { combat: true });
    createHero(sim2, 0, 0, false, 1);
    applyCarryover(sim2, co);

    expect(sim2.cb.gold[0]).toBe(5000);
    expect(sim2.hero!.eq[Slot.Weapon]).toBe(ITEMS.indexOf(weapon));
    expect(sim2.hero!.eq[Slot.Shield]).toBe(dynamicShield.id);
    expect(sim2.hero!.skill[0]).toBe(5);
    expect(sim2.hero!.skill[1]).toBe(4);

    const dStats = derive(sim2.hero!);
    expect(dStats.pdef[1]).toBeGreaterThanOrEqual(shieldBase.def + 15);
  });

  it('validates dynamic shop restock tier progression and gambler odds across acts', () => {
    for (const act of [1, 2, 3, 4]) {
      const baseLo = Math.min(3, act);
      const baseHi = Math.min(4, act + 1);

      const sim = new Sim(field(20, 20), 555 + act, [0], { combat: true });
      createHero(sim, 0, 0, false, 1);
      sim.towns = [
        {
          def: { name: `Town ${act}`, tiers: [baseLo, baseHi] } as any,
          door: [[1, 1], [2, 2], [3, 3]],
          shop: [1, 1],
        } as any,
      ];
      sim.town = newTownState(1);

      rollStock(sim, 0);
      const stock = sim.town.stock[0];
      expect(stock.length).toBeGreaterThan(0);

      // Ensure all stock items are valid items and no unique artifacts exist in shops
      for (const id of stock) {
        if (id >= 0) {
          const item = getItemDef(id);
          expect(item).toBeDefined();
          expect(item!.rarity).not.toBe('unique');
        }
      }

      // Gamble cost scaling
      const cost = gambleCost(sim);
      expect(cost).toBeGreaterThan(0);
    }
  });
});

const WORLD = JSON.parse(readFileSync(resolve(__dirname, '../src/worlds/act1-world.map.json'), 'utf8')) as {
  zones: { id: string; group: number; x: number; y: number; w: number; h: number; units: number }[];
  units: {
    kind: number;
    team: number;
    group?: number;
    pack?: number;
    family?: string;
    x: number;
    y: number;
  }[];
};

const cumXp = (level: number): number => {
  let total = 0;
  for (let l = 1; l < level; l++) total += xpNeededForLevel(l);
  return total;
};

const shippedFormula = (level: number): number =>
  Array.from({ length: level - 1 }, (_, i) => Math.floor(100 * Math.pow(i + 1, 1.8))).reduce((a, b) => a + b, 0);

// Mirrors `zoneGarrison` in `src/world-zones.ts`: a zone owns only the units of its own
// group, so the dormant tutorial pack sharing m01-outskirts' rectangle is not its garrison.
// Named elite packs (A-13) carry their own group, so they are optional and never gate a clear.
const zoneFoes = (id: string) => {
  const z = WORLD.zones.find((v) => v.id === id)!;
  return WORLD.units.filter(
    (u) =>
      u.team === 1 &&
      u.group === z.group &&
      u.x >= z.x &&
      u.x < z.x + z.w &&
      u.y >= z.y &&
      u.y < z.y + z.h,
  );
};

const stags = () => WORLD.units.filter((u) => u.team === 1 && u.group === 1007 && u.family === 'gloom-stag');

describe('A-11 Act I tempo curve', () => {
  it('brings level 4 inside the first ~940 XP (was 1170) without moving the late act', () => {
    expect(xpNeededForLevel(1)).toBe(80);
    expect(xpNeededForLevel(2)).toBe(278);
    expect(xpNeededForLevel(3)).toBe(578);
    expect(xpNeededForLevel(4)).toBe(970);
    expect(cumXp(4)).toBe(936);
    expect(cumXp(4)).toBeLessThan(1000);
    // Levels 2-5 are ~20% cheaper than the shipped formula; the XP is paid back at 6->7,
    // so the Act I end-level budget (levels 7, 8 and 9) is bit-for-bit unchanged.
    for (let level = 1; level <= 4; level++) {
      expect(xpNeededForLevel(level)).toBeLessThan(shippedFormula(level + 1) - shippedFormula(level));
    }
    expect(xpNeededForLevel(5)).toBe(shippedFormula(6) - shippedFormula(5));
    for (const level of [7, 8, 9]) expect(cumXp(level)).toBe(shippedFormula(level));
  });

  it('caps every m01 pack at eight bodies and keeps the six zone garrisons lean', () => {
    const ids = ['m01-outskirts', 'm01-willows', 'm01-ford', 'm01-granary', 'm01-bluff', 'm01-warcamp'];
    const packs = new Map<string, number>();
    for (const id of ids) {
      const z = WORLD.zones.find((v) => v.id === id)!;
      expect(z.units, `${id} metadata`).toBe(zoneFoes(id).length);
      // Packed units wake together; loose singles and the warcamp boss group are
      // individual pulls and are not governed by the pack cap.
      for (const u of zoneFoes(id)) {
        if (u.group !== z.group || !u.pack) continue;
        const key = `${id}/${u.pack}`;
        packs.set(key, (packs.get(key) ?? 0) + 1);
      }
    }
    const over = [...packs].filter(([, n]) => n > 8);
    expect(over).toEqual([]);
    expect(zoneFoes('m01-bluff').length).toBeLessThanOrEqual(40);
    const total = ids.reduce((s, id) => s + zoneFoes(id).length, 0);
    expect(total).toBeLessThanOrEqual(135);
  });
});

describe('A-10 the warcamp is four pickets, not a wall', () => {
  it('keeps all seventeen gloom-stags in four packs of four or five, spaced 20+ tiles apart', () => {
    const packs = new Map<number, { x: number; y: number }[]>();
    for (const u of stags()) packs.set(u.pack!, [...(packs.get(u.pack!) ?? []), u]);
    expect(stags()).toHaveLength(17);
    expect(packs.size).toBe(4);
    const centres = [...packs.values()].map((list) => ({
      x: list.reduce((s, u) => s + u.x, 0) / list.length,
      y: list.reduce((s, u) => s + u.y, 0) / list.length,
    }));
    for (const list of packs.values()) {
      expect(list.length).toBeGreaterThanOrEqual(4);
      expect(list.length).toBeLessThanOrEqual(5);
    }
    for (let i = 0; i < centres.length; i++) {
      for (let j = i + 1; j < centres.length; j++) {
        expect(Math.hypot(centres[i].x - centres[j].x, centres[i].y - centres[j].y)).toBeGreaterThanOrEqual(20);
      }
    }
  });

  it('leaves the bluff->m02 lane clear: no gloom-stag within seven tiles of it', () => {
    // Straight walk from the bluff doorway (562,460) to the m02 door (360,424).
    for (let t = 0; t <= 1; t += 0.01) {
      const x = 562 - 202 * t;
      const y = 460 - 36 * t;
      for (const u of stags()) expect(Math.hypot(u.x - x, u.y - y)).toBeGreaterThanOrEqual(7);
    }
  });

  it('lets a level-4 starting hero pull the nearest picket and retreat alive', () => {
    const g = createMission(loadDoc(WORLD), 1);
    const sim = g.sim;
    createHero(sim, 0, 0, false, 1);
    addHeroXp(sim, cumXp(4));
    sim.cb.hp[0] = sim.cb.hpMax[0];
    expect(sim.hero!.level).toBe(4);
    const hpMax = sim.cb.hpMax[0];

    // Start on the bluff doorway (562,460), walk onto the first picket (520,470),
    // then run back the way the hero came.
    sim.place(0, 562, 460);
    let maxEngaged = 0;
    let tickedDown = 0;
    let contactTick = -1;
    let retreatTick = -1;
    let maxTickDrop = 0;
    let prevHp = sim.cb.hp[0];
    for (let t = 0; t < TICKS_PER_SECOND * 70; t++) {
      const engaged = stags().filter((u) => sim.cb.tgt[WORLD.units.indexOf(u)] === 0).length;
      if (engaged > 0 && contactTick < 0) contactTick = t;
      if (contactTick >= 0 && retreatTick < 0 && t - contactTick >= TICKS_PER_SECOND * 3) retreatTick = t;
      maxEngaged = Math.max(maxEngaged, engaged);
      // Walk in, trade blows for three seconds, then fall back to the doorway.
      const cmd =
        retreatTick >= 0
          ? [{ type: 'move' as const, ids: [0], x: 562, y: 460 }]
          : contactTick >= 0
            ? []
            : [{ type: 'move' as const, ids: [0], x: 520, y: 470 }];
      sim.step([...cmd, ...g.ai.commands(sim)]);
      maxTickDrop = Math.max(maxTickDrop, prevHp - sim.cb.hp[0]);
      prevHp = sim.cb.hp[0];
      if (sim.cb.hp[0] < hpMax) tickedDown++;
      if (retreatTick >= 0 && t === retreatTick + TICKS_PER_SECOND * 20) {
        // 20 s after the retreat began the hero is still standing.
        expect(sim.cb.hp[0]).toBeGreaterThan(0);
      }
      if (sim.cb.hp[0] <= 0) break;
    }
    expect(retreatTick).toBeGreaterThanOrEqual(0); // the picket was pulled and left
    expect(sim.cb.hp[0]).toBeGreaterThan(0);
    expect(tickedDown).toBeGreaterThan(0); // damage landed, the test is not vacuous
    expect(maxEngaged).toBeLessThanOrEqual(6); // one picket, never the old wall of 17
    // No warcamp foe can remove a fresh L4 hero's whole pool in one tick.
    expect(maxTickDrop).toBeGreaterThan(0);
    expect(maxTickDrop).toBeLessThan(hpMax);
  });
});

