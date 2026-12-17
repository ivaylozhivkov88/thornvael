import { describe, expect, it } from 'vitest';
import type { GameMap } from '../src/map';
import { BOSS_MOD_LABELS, BOSS_MOD_THREATS, monsterInfo } from '../src/monster-info';
import { calculateCalibratedResist } from '../src/sim/balance';
import { Elem, Kind, strike } from '../src/sim/combat';
import { D2R_BOSS_MODS } from '../src/sim/respawn';
import { SUPER_UNIQUES } from '../src/sim/super-uniques';
import { Sim } from '../src/sim/sim';

/**
 * Q25: every champion modifier carries one readable threat and a readable
 * answer. The registry (BOSS_MOD_THREATS in monster-info.ts) must cover every
 * modifier the game can roll — D2R_BOSS_MODS, every Super-Unique mod, thorns —
 * and the inspect text monsterInfo() builds must surface threat + answer.
 * Combination fairness is exercised on the real strike path: for every pair
 * (and every triple, physical) of rolled modifiers the victim still takes
 * physical damage, and for every pair at least the non-aligned elements land.
 * Hell elemental immunity stays champion-only, exactly one element.
 */

function field(w = 24, h = 24): GameMap {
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

function duel(attacker: string[], victim: string[] = []) {
  const sim = new Sim(field(), 7, [0, 1], {
    kinds: [Kind.Golem, Kind.Mage],
    bossMods: [attacker, victim],
    hpMul: 20,
    combat: true,
  });
  sim.place(0, 11, 12);
  sim.place(1, 12, 12);
  return sim;
}

const ELEMENTS = [Elem.Fire, Elem.Water, Elem.Air, Elem.Earth, Elem.Astral] as const;

describe('Q25: champion modifier threats and answers', () => {
  it('registry covers every rollable modifier (D2R mods, Super-Unique mods, thorns, labels)', () => {
    const failures: string[] = [];
    for (const mod of D2R_BOSS_MODS) {
      const entry = BOSS_MOD_THREATS[mod];
      if (!entry?.threat || !entry?.answer) failures.push(`no threat/answer for D2R mod ${mod}`);
    }
    for (const su of SUPER_UNIQUES) {
      for (const mod of su.mods) {
        if (!BOSS_MOD_THREATS[mod]) failures.push(`Super-Unique ${su.id} mod ${mod} missing from registry`);
      }
    }
    if (!BOSS_MOD_THREATS.thorns) failures.push('thorns aura mod missing from registry');
    for (const label of Object.keys(BOSS_MOD_LABELS)) {
      if (!BOSS_MOD_THREATS[label]) failures.push(`labelled mod ${label} has no threat/answer`);
    }
    expect(failures).toEqual([]);
  });

  it('inspect text shows the threat and the answer for each modifier', () => {
    const failures: string[] = [];
    for (const mod of [...D2R_BOSS_MODS, 'thorns']) {
      const info = monsterInfo(Kind.Gnoll, 2, '', [mod]);
      if (!info) {
        failures.push(`${mod}: monsterInfo returned null`);
        continue;
      }
      const entry = BOSS_MOD_THREATS[mod];
      if (!info.text.includes(entry.threat)) failures.push(`${mod}: threat not in inspect text`);
      if (!info.text.includes(entry.answer)) failures.push(`${mod}: answer not in inspect text`);
    }
    const blink = monsterInfo(Kind.Gnoll, 2, '', ['teleporting']);
    expect(blink?.text).toContain('only once');
    expect(failures).toEqual([]);
  });

  it('every pair of rolled modifiers still takes physical damage (a weapon always answers)', () => {
    const failures: string[] = [];
    const mods = [...D2R_BOSS_MODS];
    for (let i = 0; i < mods.length; i++) {
      for (let j = i + 1; j < mods.length; j++) {
        const sim = duel([], [mods[i], mods[j]]);
        const before = sim.cb.hp[1];
        for (let k = 0; k < 3; k++) strike(sim, 1, 40, 40, Elem.Physical, 100, 0);
        if (!(sim.cb.hp[1] < before)) failures.push(`pair ${mods[i]}+${mods[j]}: physical damage never landed`);
      }
    }
    expect(failures).toEqual([]);
  });

  it('every triple of rolled modifiers still takes physical damage (NG+ stacks stay answerable)', () => {
    const failures: string[] = [];
    const mods = [...D2R_BOSS_MODS];
    for (let i = 0; i < mods.length; i++) {
      for (let j = i + 1; j < mods.length; j++) {
        for (let k = j + 1; k < mods.length; k++) {
          const sim = duel([], [mods[i], mods[j], mods[k]]);
          const before = sim.cb.hp[1];
          for (let s = 0; s < 3; s++) strike(sim, 1, 40, 40, Elem.Physical, 100, 0);
          if (!(sim.cb.hp[1] < before)) failures.push(`triple ${mods[i]}+${mods[j]}+${mods[k]}: physical damage never landed`);
        }
      }
    }
    expect(failures).toEqual([]);
  });

  it('every pair still takes every element at normal difficulty (no combo walls off a whole school)', () => {
    const failures: string[] = [];
    const mods = [...D2R_BOSS_MODS];
    for (let i = 0; i < mods.length; i++) {
      for (let j = i + 1; j < mods.length; j++) {
        for (const elem of ELEMENTS) {
          const sim = duel([], [mods[i], mods[j]]);
          const before = sim.cb.hp[1];
          strike(sim, 1, 100, 100, elem, 50, 0);
          if (!(sim.cb.hp[1] < before)) failures.push(`pair ${mods[i]}+${mods[j]} elem=${elem}: no damage landed`);
        }
      }
    }
    expect(failures).toEqual([]);
  });

  it('reflect combos (lightning_enchanted + thorns both ways) terminate and stay finite', () => {
    const sim = duel(['lightning_enchanted', 'thorns'], ['lightning_enchanted', 'thorns']);
    for (let k = 0; k < 50; k++) {
      strike(sim, 1, 30, 30, Elem.Physical, 100, 0);
      strike(sim, 0, 30, 30, Elem.Physical, 100, 1);
    }
    for (let t = 0; t < 100; t++) sim.step();
    expect(Number.isFinite(sim.cb.hp[0])).toBe(true);
    expect(Number.isFinite(sim.cb.hp[1])).toBe(true);
    expect(sim.cb.hp[0]).toBeGreaterThanOrEqual(0);
    expect(sim.cb.hp[1]).toBeGreaterThanOrEqual(0);
  });

  it('Hell elemental immunity is champion-only and exactly one element; Nightmare has none', () => {
    const failures: string[] = [];
    for (let uid = 0; uid < 25; uid++) {
      const immuneAt: number[] = [];
      for (const elem of ELEMENTS) {
        const plain = calculateCalibratedResist(0, elem, uid, true, false, 3);
        if (plain >= 100) failures.push(`uid=${uid} elem=${elem}: non-champion immune on Hell (${plain})`);
        const champ = calculateCalibratedResist(0, elem, uid, true, true, 3);
        if (champ >= 100) immuneAt.push(elem);
        const nightmare = calculateCalibratedResist(0, elem, uid, true, true, 2);
        if (nightmare >= 100) failures.push(`uid=${uid} elem=${elem}: champion immune on Nightmare (${nightmare})`);
      }
      if (immuneAt.length !== 1) failures.push(`uid=${uid}: Hell champion immune to ${immuneAt.length} elements, want exactly 1`);
    }
    expect(failures).toEqual([]);
  });

  it('modded duels are deterministic and survive snapshot/restore with equal hash', () => {
    const run = (sim: Sim) => {
      for (let i = 0; i < 200; i++) sim.step();
      return sim.hash();
    };
    const a = duel(['cursed', 'mana_burn'], ['teleporting', 'lightning_enchanted']);
    const b = duel(['cursed', 'mana_burn'], ['teleporting', 'lightning_enchanted']);
    const snap = a.snapshot();
    const first = run(a);
    expect(run(b)).toBe(first);
    a.restore(snap);
    expect(run(a)).toBe(first);
  });
});
