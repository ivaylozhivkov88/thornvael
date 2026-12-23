import { describe, expect, it } from 'vitest';
import type { GameMap } from '../src/map';
import { Kind } from '../src/sim/combat';
import {
  createHero,
  executeHeroSkill,
  heroTick,
  spendStamina,
  staminaTick,
  STAMINA_SKILL_REGEN_PAUSE_TICKS,
} from '../src/sim/hero';
import { staminaMax } from '../src/sim/mechanics';
import { HERO_SKILL_STATS } from '../src/sim/hero-skill-stats';
import { Sim } from '../src/sim/sim';
import { ALL_SKILL_NODES, skillNodeForHeroSkill } from '../src/skills/trees';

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

function warriorWorld(seed = 31): { sim: Sim; h: ReturnType<typeof createHero> } {
  const sim = new Sim(field(30, 24), seed, [0, 1], {
    kinds: [Kind.Hero, Kind.Golem],
    combat: true,
  });
  sim.place(0, 5, 5);
  sim.place(1, 8, 5);
  const h = createHero(sim, 0, 0, false, 1);
  sim.cb.manaMax[0] = 999;
  sim.cb.mana[0] = 999;
  return { sim, h };
}

describe('Paket 13 · 53 — Warrior resource = stamina (the one run pool)', () => {
  it('starting pool is 225 + 10 × Body = 305; pool formula stays unchanged', () => {
    const { h } = warriorWorld();
    expect(h.attr[0]).toBe(8);
    expect(staminaMax(h.attr[0])).toBe(305);
    expect(HERO_SKILL_STATS.whirlwind.stamina).toBe(55);
    expect(HERO_SKILL_STATS.shield_charge.stamina).toBe(35);
    expect(HERO_SKILL_STATS.iron_bulwark.stamina).toBe(50);
  });

  it('every Warrior active tree node has a stamina price and no mana price', () => {
    const warriorActive = ALL_SKILL_NODES.filter((n) => n.cls === 'warrior' && n.type === 'active');
    expect(warriorActive.length).toBeGreaterThan(0);
    for (const n of warriorActive) {
      expect(n.manaCost, `${n.id} manaCost`).toBeUndefined();
    }
    for (const [id, st] of [
      ['whirlwind', 55],
      ['shield_charge', 35],
      ['iron_bulwark', 50],
    ] as const) {
      const node = skillNodeForHeroSkill(id)!;
      expect(node.staminaCost, `${id} node stamina`).toBe(st);
    }
    // Legacy (non-Warrior) castables keep mana costs.
    expect(HERO_SKILL_STATS.frost_nova.mana).toBe(20);
    expect(HERO_SKILL_STATS.frost_nova.stamina).toBe(0);
  });

  it('Whirlwind spends 55 stamina (not mana), sets the 2.0s cooldown and the 25-tick regen pause', () => {
    const { sim, h } = warriorWorld();
    expect(executeHeroSkill(sim, 'whirlwind')).toBe(true);
    expect(sim.cb.mana[0]).toBe(999); // mana untouched
    expect(h.stamina).toBe(305 - 55);
    expect(h.staminaPause).toBe(STAMINA_SKILL_REGEN_PAUSE_TICKS);
    expect(h.skillCd?.whirlwind).toBe(50);
    // Cooldown still blocks a second immediate cast and no stamina is taken twice.
    expect(executeHeroSkill(sim, 'whirlwind')).toBe(false);
    expect(h.stamina).toBe(250);
  });

  it('Shield Charge 35 and Iron Bulwark 50 pay stamina; insufficient stamina refuses with 0 spent and no cooldown', () => {
    const { sim, h } = warriorWorld();
    h.stamina = 49;
    expect(executeHeroSkill(sim, 'iron_bulwark')).toBe(false);
    expect(h.stamina).toBe(49);
    expect(h.skillCd?.iron_bulwark).toBeUndefined();
    expect(sim.cb.mana[0]).toBe(999);

    h.stamina = 40; // below the 1/4 run-resume threshold (76) but enough for the price
    expect(executeHeroSkill(sim, 'shield_charge', 8, 5)).toBe(true);
    expect(h.stamina).toBe(5);
    expect(h.skillCd?.shield_charge).toBe(75);
  });

  it('stamina regenerates only after the 25-tick pause, then at walk/idle rates', () => {
    const { sim, h } = warriorWorld();
    h.stamina = 200;
    expect(spendStamina(h, 55)).toBe(true);
    expect(h.stamina).toBe(145);
    expect(h.staminaPause).toBe(25);
    // 24 ticks: paused, nothing restored.
    for (let i = 0; i < 24; i++) staminaTick(sim, h);
    expect(h.stamina).toBe(145);
    expect(h.staminaPause).toBe(1);
    staminaTick(sim, h);
    expect(h.stamina).toBe(145);
    expect(h.staminaPause).toBeUndefined();
    // Idle regen +2/tick resumes (sim not moving).
    staminaTick(sim, h);
    expect(h.stamina).toBe(147);
  });

  it('old saves without hero.stamina load with a full pool and spend from it', () => {
    const { sim, h } = warriorWorld();
    delete h.stamina;
    expect(h.stamina).toBeUndefined();
    expect(executeHeroSkill(sim, 'iron_bulwark')).toBe(true);
    expect(h.stamina).toBe(305 - 50);
  });

  it('running still drains the same pool and heroTick advances the pause (replays consistent)', () => {
    const { sim, h } = warriorWorld();
    h.running = true;
    sim.moving[0] = 1;
    const before = h.stamina ?? staminaMax(h.attr[0]);
    heroTick(sim);
    expect(h.stamina).toBe(before - 1);
    // Spend, then tick: pause counts down on heroTick too.
    h.running = false;
    sim.moving[0] = 0;
    h.stamina = 120;
    expect(spendStamina(h, 55)).toBe(true);
    expect(h.staminaPause).toBe(25);
    heroTick(sim);
    expect(h.staminaPause).toBe(24);
    expect(h.stamina).toBe(65); // no regen during pause
  });

  it('non-Warrior skills still spend mana and leave stamina untouched', () => {
    const sim = new Sim(field(30, 24), 5, [0, 1], { kinds: [Kind.Hero, Kind.Golem], combat: true });
    sim.place(0, 5, 5);
    sim.place(1, 8, 5);
    const h = createHero(sim, 0, 1, false, 1);
    sim.cb.mana[0] = 100;
    expect(executeHeroSkill(sim, 'frost_nova')).toBe(true);
    expect(sim.cb.mana[0]).toBe(80);
    expect(h.stamina).toBeUndefined();
    expect(h.staminaPause).toBeUndefined();
  });
});
