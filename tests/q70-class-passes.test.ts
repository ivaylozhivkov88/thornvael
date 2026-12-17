import { describe, expect, it } from 'vitest';
import { loadDoc } from '../src/mapdoc';
import { BUILT_IN, createMission } from '../src/mission';
import { createHero, executeHeroSkill, type HeroSkillId } from '../src/sim/hero';
import { itemId } from '../src/sim/items';

/**
 * Q70–Q73 (automated slices, Q34 pattern): each class bot fights a fixed
 * 20 000-tick window on the Act I standalone map (map1-border-fords) through
 * ordinary game commands only (attack orders, draughts, the class's three
 * HeroSkillIds; documented Q18-style travel accelerator places the hero
 * beside the nearest foe once so combat — not walking — is measured).
 * Survival plus a healthy kill count is the claim; a full human playthrough
 * per class remains openly unclaimed (see .planning/q70/REPORT.md and the
 * per-class reports for Q71–Q73).
 */

const CLASS_SKILLS: Record<number, { name: string; skills: HeroSkillId[] }> = {
  0: { name: 'Warrior', skills: ['whirlwind', 'shield_charge', 'iron_bulwark'] },
  1: { name: 'Mage', skills: ['chain_lightning', 'frost_nova', 'teleport'] },
  2: { name: 'Archer', skills: ['barbed_volley', 'weir_snares', 'gale_pin'] },
  3: { name: 'Necromancer', skills: ['grave_chill', 'quicklime_cloud', 'bone_splinter'] },
};

interface SliceResult {
  cls: number;
  name: string;
  kills: number;
  heroAlive: boolean;
  level: number;
  gold: number;
  skillsUsed: number;
}

function classSlice(cls: number, ticks: number): SliceResult {
  const g = createMission(loadDoc(BUILT_IN['map1-border-fords']), 7100 + cls, {
    difficulty: 1,
    nodeId: 'm01-blood-at-the-ford',
    act: 1,
    isTownNode: false,
  });
  const hero = createHero(g.sim, 0, cls, false, 1);
  hero.level = 5;
  const sim = g.sim;
  const heroId = hero.id;
  const draught = itemId('Healing Draught');
  if (draught >= 0) hero.inv.push({ item: draught, n: 250 });
  const foesAlive = (): number[] => {
    const out: number[] = [];
    for (let i = 0; i < sim.count; i++) {
      if (i !== heroId && sim.team[i] !== 0 && sim.cb.hp[i] > 0 && !sim.hidden[i]) out.push(i);
    }
    return out;
  };
  {
    let foe = -1;
    let bestD = Infinity;
    for (const i of foesAlive()) {
      const d = (sim.x[i] - sim.x[heroId]) ** 2 + (sim.y[i] - sim.y[heroId]) ** 2;
      if (d < bestD) { bestD = d; foe = i; }
    }
    if (foe >= 0) {
      const fx = Math.floor(sim.x[foe] / 256);
      const fy = Math.floor(sim.y[foe] / 256);
      outer: for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const nx = fx + dx;
          const ny = fy + dy;
          if (nx >= 0 && ny >= 0 && nx < sim.map.w && ny < sim.map.h && !sim.map.blocked[ny * sim.map.w + nx]) {
            sim.place(heroId, nx, ny);
            break outer;
          }
        }
      }
    }
  }
  let kills = 0;
  let prevAlive = foesAlive().length;
  let skillsUsed = 0;
  for (let t = 0; t < ticks; t++) {
    const cmds = g.ai.commands(sim);
    const alive = foesAlive();
    if (alive.length < prevAlive) kills += prevAlive - alive.length;
    prevAlive = alive.length;
    if (!sim.alive(heroId)) break;
    const hpMax = sim.cb.hpMax[heroId] || 1;
    if (sim.cb.hp[heroId] < hpMax * 0.55 && draught >= 0 && hero.inv.some((s) => s.item === draught && s.n > 0)) {
      cmds.push({ type: 'hero', op: 'use', item: draught });
    }
    let foe = -1;
    let bestD = Infinity;
    for (const i of alive) {
      const d = (sim.x[i] - sim.x[heroId]) ** 2 + (sim.y[i] - sim.y[heroId]) ** 2;
      if (d < bestD) { bestD = d; foe = i; }
    }
    if (foe >= 0 && t % 6 === 0) cmds.push({ type: 'order', order: 'attack', ids: [heroId], target: foe });
    if (foe >= 0 && t % 25 === 0) {
      for (const sk of CLASS_SKILLS[cls].skills) {
        if (executeHeroSkill(sim, sk, Math.floor(sim.x[foe] / 256) + 0.5, Math.floor(sim.y[foe] / 256) + 0.5, foe)) {
          skillsUsed++;
          break;
        }
      }
    }
    sim.step(cmds);
  }
  return {
    cls,
    name: CLASS_SKILLS[cls].name,
    kills,
    heroAlive: sim.alive(heroId),
    level: hero.level ?? 1,
    gold: sim.cb.gold[0],
    skillsUsed,
  };
}

describe('Q70-Q73: per-class bot slice on Act I map', { timeout: 1200000 }, () => {
  for (const cls of [0, 1, 2, 3]) {
    it(`class ${cls + 1} ${CLASS_SKILLS[cls].name}: survives window, scores kills, casts class skills`, () => {
      const r = classSlice(cls, 20000);
      console.log(
        `Q70-73 class${cls + 1} ${r.name}: kills=${r.kills} heroAlive=${r.heroAlive} level=${r.level} gold=${r.gold} skillsUsed=${r.skillsUsed}`,
      );
      expect(r.kills, `${r.name} kills`).toBeGreaterThanOrEqual(5);
      expect(r.heroAlive, `${r.name} alive`).toBe(true);
      expect(r.skillsUsed, `${r.name} class skills fired`).toBeGreaterThan(0);
    });
  }
});
