import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { GameMap } from '../src/map';
import { Kind } from '../src/sim/combat';
import { addStatus, spellHit } from '../src/sim/spells';
import { SPELLS, St, Tk } from '../src/sim/spelldata';
import {
  MAX_SPELL_RANK,
  createHero,
  derive,
  spellForHero,
  spellSynergy,
  startState,
} from '../src/sim/hero';
import { HERO_SKILL_STATS, type HeroSkillId } from '../src/sim/hero-skill-stats';
import { Sim } from '../src/sim/sim';
import { Cls, kitCls } from '../src/sim/items';
import {
  computeActiveSkillPowerPct,
  computePassiveBonuses,
  computeSkillSynergyPct,
  createSkillTreeState,
} from '../src/skills/engine';
import {
  ALL_SKILL_NODES,
  SYNERGY_CAP_PCT,
  isCastableSkillNode,
  isSynergyOnlySkillNode,
  skillNodeForHeroSkill,
} from '../src/skills/trees';
import { SPELL_DATABASE, spellFormulaFromData } from '../src/spellbookui';

const load = (p: string): unknown => JSON.parse(readFileSync(resolve(__dirname, '..', p), 'utf8'));

const field = (w: number, h: number): GameMap => ({
  w,
  h,
  terrain: new Uint8Array(w * h),
  height: new Uint8Array(w * h),
  blocked: new Uint8Array(w * h),
  objects: [],
  light: new Uint8Array(w * h).fill(200),
});

const sid = (name: string): number => {
  const i = SPELLS.findIndex((s) => s.name === name);
  if (i < 0) throw new Error(`missing spell ${name}`);
  return i;
};

const sp = (name: string) => SPELLS[sid(name)];

const makeSim = (seed: number) =>
  new Sim(field(24, 24), seed, [0, 1], {
    kinds: [Kind.Hero, Kind.Golem],
    combat: true,
    hpMul: 10,
  });

/** Balance Package B (STEP 4) — exact before -> after numbers from BALANCE-AUDIT-IVAN.md. */
const SPELL_CASES: ReadonlyArray<{
  name: string;
  expect: Partial<Record<'cost' | 'cd' | 'reach' | 'min' | 'max' | 'dur' | 'val' | 'count', number>>;
}> = [
  { name: 'Ignite', expect: { val: 5, dur: 6 } },
  { name: 'Cinder Lance', expect: { val: 3, dur: 5 } },
  { name: 'Mana Burn', expect: { cost: 20, min: 25, max: 40 } },
  { name: 'Inferno', expect: { count: 4, cost: 20, cd: 45, min: 22, max: 34 } },
  { name: 'Thunderstorm', expect: { min: 22, max: 32, count: 4 } },
  { name: 'Ice Storm', expect: { min: 14, max: 20, cost: 14, cd: 40 } },
  { name: 'Chain Frost', expect: { min: 12, max: 18, cost: 13, count: 4 } },
  { name: 'Blizzard', expect: { cost: 20, cd: 55, min: 20, max: 30 } },
  { name: 'Static Arc', expect: { reach: 8, min: 18, max: 26 } },
  { name: 'Gale', expect: { min: 12, max: 18 } },
  { name: 'Poison Cloud', expect: { val: 2, dur: 12 } },
  { name: 'Corpse Burst', expect: { min: 24, max: 34 } },
  { name: 'Healing Rain', expect: { min: 16, max: 24 } },
  { name: 'Rock Throw', expect: { cost: 12, min: 18, max: 26 } },
  { name: 'Iron Skin', expect: { val: 70, dur: 30 } },
  { name: 'Stone Skin', expect: { val: 40, dur: 30 } },
  { name: 'Wind Ward', expect: { dur: 30, val: 35 } },
  { name: 'Blessing', expect: { dur: 30 } },
  { name: 'Weaken', expect: { dur: 15 } },
  { name: 'Haste', expect: { dur: 15 } },
  { name: 'Time Warp', expect: { dur: 25, cost: 20 } },
];

const PASSIVE_CASES: ReadonlyArray<{
  cls: 'warrior' | 'mage' | 'archer' | 'necromancer';
  id: string;
  desc: string;
  perRank: Record<string, number>;
}> = [
  { cls: 'archer', id: 'arc_trp_2', desc: '+5% ranged accuracy', perRank: { acc: 5, critPct: 2 } },
  { cls: 'necromancer', id: 'nec_thr_3', desc: '+8 maximum mana', perRank: { maxMana: 8, fcrPct: 3 } },
  { cls: 'mage', id: 'mag_pyr_3', desc: '+6% increased Fire spell damage', perRank: { burnDmgPct: 6 } },
  { cls: 'necromancer', id: 'nec_oss_5', desc: '+15 maximum health and +5 defense', perRank: { maxHp: 15, def: 5 } },
  { cls: 'warrior', id: 'war_ber_3', desc: '+1% lifesteal and +3% attack speed', perRank: { lifestealPct: 1, iasPct: 3 } },
  { cls: 'warrior', id: 'war_grd_3', desc: '+4% block chance and +15 Max HP', perRank: { blockPct: 4, maxHp: 15 } },
  { cls: 'necromancer', id: 'nec_oss_3', desc: '+3 defense and +1 absorb', perRank: { def: 3, abs: 1 } },
  { cls: 'mage', id: 'mag_cry_5', desc: '+6% crit chance', perRank: { critPct: 6 } },
];

const CASTABLE: Readonly<Record<string, HeroSkillId>> = {
  war_ber_4: 'whirlwind',
  war_grd_2: 'shield_charge',
  war_grd_4: 'iron_bulwark',
  mag_cry_2: 'frost_nova',
  mag_shd_2: 'teleport',
  mag_shd_4: 'chain_lightning',
  arc_mrk_2: 'barbed_volley',
  arc_trp_1: 'weir_snares',
  arc_wnd_1: 'gale_pin',
  nec_oss_2: 'grave_chill',
  nec_plg_1: 'quicklime_cloud',
  nec_thr_1: 'bone_splinter',
};

const LEGACY_NUMBERS: Readonly<Record<HeroSkillId, { mana: number; stamina: number; cd: number }>> = {
  // Warrior resource = stamina (paket13-053): 55 / 35 / 50 from the 305 starting pool.
  whirlwind: { mana: 0, stamina: 55, cd: 50 },
  shield_charge: { mana: 0, stamina: 35, cd: 75 },
  iron_bulwark: { mana: 0, stamina: 50, cd: 150 },
  frost_nova: { mana: 20, stamina: 0, cd: 75 },
  teleport: { mana: 25, stamina: 0, cd: 100 },
  chain_lightning: { mana: 22, stamina: 0, cd: 50 },
  barbed_volley: { mana: 13, stamina: 0, cd: 75 },
  weir_snares: { mana: 16, stamina: 0, cd: 100 },
  gale_pin: { mana: 20, stamina: 0, cd: 125 },
  grave_chill: { mana: 14, stamina: 0, cd: 80 },
  quicklime_cloud: { mana: 18, stamina: 0, cd: 110 },
  bone_splinter: { mana: 22, stamina: 0, cd: 100 },
};

const avg = (s: (typeof SPELLS)[number]): number => (s.max > 0 ? (s.min + s.max) / 2 : 0);
const targets = (s: (typeof SPELLS)[number]): number => Math.max(1, s.count || 1);
const dotTotal = (s: (typeof SPELLS)[number]): number =>
  s.st === St.Burn || s.st === St.Poison ? s.val * s.dur : 0;
/** Full single-cast total across all targets, including DoT ticks at full power. */
const spellTotal = (s: (typeof SPELLS)[number]): number => avg(s) * targets(s) + dotTotal(s) * targets(s);
/** Multi-effect budget: targets + 0.5 per status effect; hard cap 5.0. */
const multiEffect = (s: (typeof SPELLS)[number]): number => targets(s) + (s.st >= 0 ? 0.5 : 0);

describe('Balance B — Package B numbers: spells', () => {
  it('every changed spell carries the exact Package B runtime numbers', () => {
    expect(SPELLS).toHaveLength(50);
    for (const c of SPELL_CASES) {
      const s = sp(c.name);
      for (const [k, v] of Object.entries(c.expect)) {
        expect(s[k as keyof typeof s], `${c.name}.${k}`).toBe(v);
      }
    }
  });

  it('Mana Burn costs 20, drains up to 10 mana and adds a 5-10 bonus hit', () => {
    const drain = (mana: number) => {
      const sim = makeSim(7);
      sim.place(0, 5, 5);
      sim.place(1, 9, 5);
      createHeroMage(sim);
      sim.cb.mana[1] = mana;
      sim.cb.hp[1] = sim.cb.hpMax[1];
      const hp0 = sim.cb.hp[1];
      spellHit(sim, 1, sid('Mana Burn'), 100, 0);
      return { manaLeft: sim.cb.mana[1], dealt: hp0 - sim.cb.hp[1] };
    };
    const withMana = drain(50);
    const noMana = drain(0);
    expect(withMana.manaLeft).toBe(40); // drained 10 (was 20)
    expect(withMana.manaLeft - 50).toBe(-10);
    const bonus = withMana.dealt - noMana.dealt;
    expect(bonus).toBeGreaterThanOrEqual(5);
    expect(bonus).toBeLessThanOrEqual(10);
  });

  it('Ignite burns for 5/s and Cinder Lance for 3/s at full power', () => {
    for (const [name, val] of [
      ['Ignite', 5],
      ['Cinder Lance', 3],
    ] as const) {
      const sim = makeSim(9);
      sim.place(0, 5, 5);
      sim.place(1, 9, 5);
      createHeroMage(sim);
      spellHit(sim, 1, sid(name), 100, 0);
      expect(sim.cb.stV[1 * 8 + St.Burn], `${name} burn val`).toBe(val);
      expect(sim.cb.stT[1 * 8 + St.Burn], `${name} burn ticks`).toBe(sp(name).dur * 25);
    }
  });
});

function createHeroMage(sim: Sim) {
  // Local helper keeps the spell tests compact: a level-1 mage at unit 0.
  const h = createHero(sim, 0, 1, false, 1);
  sim.cb.manaMax[0] = 999;
  sim.cb.mana[0] = 999;
  return h;
}

describe('Balance B — Package B numbers: class passives + synergy cap', () => {
  it('every changed passive node has exact per-rank data and matching description', () => {
    for (const c of PASSIVE_CASES) {
      const node = ALL_SKILL_NODES.find((n) => n.id === c.id);
      expect(node, c.id).toBeDefined();
      expect(node!.type).toBe('passive');
      expect(node!.desc, `${c.id} desc`).toContain(c.desc);
      expect(node!.passivePerRank, `${c.id} per rank`).toEqual(c.perRank);
      const one = computePassiveBonuses(createSkillTreeState(c.cls, 30, { [c.id]: 1 }));
      const max = computePassiveBonuses(createSkillTreeState(c.cls, 30, { [c.id]: node!.maxRank }));
      for (const [key, value] of Object.entries(c.perRank)) {
        expect(one[key as keyof typeof one], `${c.id} x1 ${key}`).toBe(value);
        expect(max[key as keyof typeof one], `${c.id} x${node!.maxRank} ${key}`).toBe(value * node!.maxRank);
      }
    }
  });

  it('Searing Heat (+6%/rank vs burning) works in the sim and is exposed on derive()', () => {
    const node = ALL_SKILL_NODES.find((n) => n.id === 'mag_pyr_3')!;
    expect(node.passivePerRank).toEqual({ burnDmgPct: 6 });
    const h = startState(0, 1, false, 1);
    h.classSkills = { mag_pyr_3: 5 };
    expect(derive(h).burnDmgPct).toBe(30);

    const fireBolt = (ranks: Record<string, number>, burning: boolean, seed: number): number => {
      const sim = makeSim(seed);
      sim.place(0, 5, 5);
      sim.place(1, 9, 5);
      const hero = createHeroMage(sim);
      hero.classSkills = { ...ranks };
      sim.cb.hp[1] = sim.cb.hpMax[1];
      if (burning) addStatus(sim, 1, St.Burn, 200, 5);
      const before = sim.cb.hp[1];
      spellHit(sim, 1, sid('Fire Bolt'), 100, 0);
      return before - sim.cb.hp[1];
    };
    let plain = 0;
    let burning = 0;
    for (let seed = 1; seed <= 20; seed++) {
      plain += fireBolt({ mag_pyr_3: 0 }, false, seed);
      burning += fireBolt({ mag_pyr_3: 5 }, true, seed);
    }
    expect(burning).toBeGreaterThan(plain * 1.2); // +30% vs burning at rank 5
    // Non-burning target gets no bonus at all.
    const noBurnRanked = Array.from({ length: 20 }, (_, i) => fireBolt({ mag_pyr_3: 5 }, false, i + 1));
    const noBurnPlain = Array.from({ length: 20 }, (_, i) => fireBolt({ mag_pyr_3: 0 }, false, i + 1));
    expect(noBurnRanked).toEqual(noBurnPlain);
  });

  it('tree and spell synergy bonuses are capped at +30%', () => {
    expect(SYNERGY_CAP_PCT).toBe(30);
    const capped = createSkillTreeState('warrior', 60, {
      war_ber_4: 5,
      war_ber_2: 5, // Cleaving Arc
      war_ber_5: 5, // Executioner's Blow
      war_ber_6: 3, // Ironheart Reckoning -> 13 synergy ranks = 78% raw
    });
    expect(computeSkillSynergyPct(capped, 'war_ber_4')).toBe(30);
    // base 125 + 4*15 = 185, capped +30% => floor(185 * 130 / 100) = 240
    expect(computeActiveSkillPowerPct(capped, 'war_ber_4')).toBe(240);

    const h = startState(0, 1, false, 1);
    h.spellRank = Array(SPELLS.length).fill(0);
    h.spellRank[1] = MAX_SPELL_RANK; // Fireball
    h.spellRank[3] = MAX_SPELL_RANK; // Ignite
    h.spellRank[24] = MAX_SPELL_RANK; // Meteor -> 15 ranks * 4% = 60% raw
    expect(spellSynergy(h, sid('Fire Bolt'))).toBe(30);
    h.spellRank[1] = 1;
    h.spellRank[3] = 0;
    h.spellRank[24] = 0;
    expect(spellSynergy(h, sid('Fire Bolt'))).toBe(4);
  });

  it('Cinder Bolt node stays synergy-only, so it has no cast cooldown/mana to change', () => {
    const cinderBolt = ALL_SKILL_NODES.find((n) => n.id === 'mag_pyr_2')!;
    expect(cinderBolt.synergyOnly).toBe(true);
    expect(cinderBolt.cooldownTicks).toBeUndefined();
    expect(cinderBolt.manaCost).toBeUndefined();
    expect(isSynergyOnlySkillNode(cinderBolt)).toBe(true);
  });
});

describe('Balance B — P1 guards', () => {
  it('P1 castable pin: exactly the 12 Balance A castable nodes, nothing appears unexpectedly', () => {
    const active = ALL_SKILL_NODES.filter((n) => n.type === 'active');
    const castable = active.filter(isCastableSkillNode);
    const synergyOnly = active.filter(isSynergyOnlySkillNode);
    expect(castable).toHaveLength(12);
    expect(synergyOnly).toHaveLength(26);
    expect(active).toHaveLength(38);
    const map: Record<string, string | undefined> = {};
    for (const n of castable) map[n.id] = n.legacyId;
    expect(map).toEqual(CASTABLE);
    expect(active.every((n) => isCastableSkillNode(n) || isSynergyOnlySkillNode(n))).toBe(true);
    expect(Object.keys(HERO_SKILL_STATS).sort()).toEqual(Object.values(CASTABLE).sort());
  });

  it('P1 tree = legacy: every tree node number equals HERO_SKILL_STATS and the STEP 3 values', () => {
    for (const id of Object.keys(LEGACY_NUMBERS) as HeroSkillId[]) {
      const node = skillNodeForHeroSkill(id)!;
      expect(node, id).toBeDefined();
      expect(HERO_SKILL_STATS[id].mana, `${id} stats mana`).toBe(LEGACY_NUMBERS[id].mana);
      expect(HERO_SKILL_STATS[id].stamina, `${id} stats stamina`).toBe(LEGACY_NUMBERS[id].stamina);
      expect(HERO_SKILL_STATS[id].cd, `${id} stats cd`).toBe(LEGACY_NUMBERS[id].cd);
      // Warrior skills moved to staminaCost (paket13-053); other classes keep manaCost.
      expect(node.manaCost, `${node.id} tree mana`).toBe(
        LEGACY_NUMBERS[id].stamina > 0 ? undefined : LEGACY_NUMBERS[id].mana,
      );
      expect(node.staminaCost, `${node.id} tree stamina`).toBe(
        LEGACY_NUMBERS[id].stamina > 0 ? LEGACY_NUMBERS[id].stamina : undefined,
      );
      expect(node.cooldownTicks, `${node.id} tree cd`).toBe(LEGACY_NUMBERS[id].cd);
      expect(node.synergyOnly, `${node.id} not synergy-only`).toBeFalsy();
    }
  });

  it('P1 spell totals: Cinder < Vitrify, Ignite > Fire Bolt, DoT/multi totals pinned', () => {
    expect(spellTotal(sp('Cinder Lance'))).toBe(39); // 24 avg + 3*5 burn
    expect(spellTotal(sp('Vitrify'))).toBe(44);
    expect(spellTotal(sp('Ignite'))).toBe(30); // 5*6 burn
    expect(spellTotal(sp('Fire Bolt'))).toBe(20);
    expect(spellTotal(sp('Cinder Lance'))).toBeLessThan(spellTotal(sp('Vitrify')));
    expect(spellTotal(sp('Ignite'))).toBeGreaterThan(spellTotal(sp('Fire Bolt')));

    const pinned: Record<string, number> = {
      Ignite: 30,
      'Cinder Lance': 39,
      'Poison Cloud': 24,
      'Acid Rain': 49, // 17 avg + 2*16 poison
      Meteor: 72, // 40 avg + 4*8 burn
      Inferno: 112, // 28 avg * 4 targets
      Thunderstorm: 108, // 27 avg * 4 targets
      'Chain Frost': 60, // 15 avg * 4 targets
      'Chain Lightning': 72, // 18 avg * 4 targets
      'Flame Burst': 45, // 15 avg * 3 targets
      'Cleave Arc': 66, // 22 avg * 3 targets
      'Whirlwind Maul': 37, // 18.5 avg * 2 hits
    };
    for (const [name, total] of Object.entries(pinned)) {
      expect(spellTotal(sp(name)), `${name} total`).toBe(total);
    }
  });

  it('P1 multi-effect budget <= 5.0 and hard-CC duration <= cooldown', () => {
    for (const s of SPELLS) {
      expect(multiEffect(s), `${s.name} multi-effect budget`).toBeLessThanOrEqual(5.0);
    }
    // Inferno count reduced 5 -> 4; all multi counts stay within the 4-target kit budget.
    expect(sp('Inferno').count).toBe(4);
    for (const s of SPELLS) {
      if (s.tk !== Tk.Multi) continue;
      expect(s.count, `${s.name} count`).toBeLessThanOrEqual(4);
    }
    // Hard CC: Stone Curse 3s == 75t cd; Shield Charge stun 50t <= 75t cd; Gale Pin pin 75t <= 125t cd.
    for (const s of SPELLS) {
      if (s.st !== St.Stone) continue;
      expect(s.dur * 25, `${s.name} hard CC <= cd`).toBeLessThanOrEqual(s.cd);
    }
    expect(sp('Stone Curse').dur * 25).toBeLessThanOrEqual(sp('Stone Curse').cd);
    expect(50).toBeLessThanOrEqual(HERO_SKILL_STATS.shield_charge.cd);
    expect(75).toBeLessThanOrEqual(HERO_SKILL_STATS.gale_pin.cd);
  });

  it('P1 Siphon Ley net mana is negative (-2 at full power)', () => {
    const siphon = sp('Siphon Ley');
    expect(siphon.cost).toBe(6);
    const sim = makeSim(5);
    sim.place(0, 5, 5);
    sim.place(1, 9, 5);
    const hero = createHeroMage(sim);
    hero.cls = 1;
    sim.cb.mana[0] = 20;
    spellHit(sim, 1, sid('Siphon Ley'), 100, 0);
    const gain = sim.cb.mana[0] - 20;
    expect(gain).toBe(4);
    expect(gain - siphon.cost).toBe(-2);
    expect(gain - siphon.cost).toBeLessThan(0);
  });

  it('P1 kit dominance with inheritance: no strict un-niched dominance in any class spell pool', () => {
    const classNames = ['Warrior', 'Mage', 'Archer', 'Necromancer'];
    const dominatedByClass: Record<string, string[]> = {};
    for (let cls = 0; cls < 4; cls++) {
      const pool = SPELLS.filter(
        (s) =>
          s.min + s.max > 0 &&
          !s.heal &&
          (() => {
            const h = startState(0, cls, false, 1);
            return spellForHero(h, sid(s.name));
          })(),
      );
      const dominated: string[] = [];
      const failures: string[] = [];
      for (const a of pool) {
        for (const b of pool) {
          if (a === b || a.tk !== b.tk) continue;
          const avgA = avg(a);
          const avgB = avg(b);
          const strict =
            avgA >= avgB &&
            a.cost <= b.cost &&
            a.cd <= b.cd &&
            (avgA > avgB || a.cost < b.cost || a.cd < b.cd);
          if (!strict) continue;
          const cntA = a.tk === Tk.Multi ? Math.max(1, a.count) : 1;
          const cntB = b.tk === Tk.Multi ? Math.max(1, b.count) : 1;
          if (cntA < cntB) continue;
          dominated.push(`${a.name}>${b.name}`);
          const niche =
            b.st >= 0 ||
            b.val !== a.val ||
            b.school !== a.school ||
            b.phys !== a.phys ||
            b.radius > a.radius ||
            b.dur > a.dur ||
            b.heal !== a.heal ||
            b.name === 'Shield Bash'; // shield-gated hard stun (tooltip 2s)
          if (!niche) {
            failures.push(`${a.name} strictly dominates ${b.name} (avg ${avgA}/${avgB}, cost ${a.cost}/${b.cost}, cd ${a.cd}/${b.cd})`);
          }
        }
      }
      expect(failures, `${classNames[cls]} un-niched dominance`).toEqual([]);
      dominatedByClass[classNames[cls]] = dominated.sort();
    }
    // Inheritance is real: archer pool includes warrior spells, necro pool includes mage spells.
    expect(dominatedByClass.Warrior).toEqual([]);
    expect(dominatedByClass.Mage).toEqual([
      'Fire Bolt>Frost Bolt',
      'Fireball>Ice Storm',
      'Inferno>Thunderstorm',
      'Peat-Gas Blast>Blizzard',
    ]);
    expect(dominatedByClass.Archer).toEqual(["Bodkin Shot>Shield Bash", "Heartseeker>Executioner's Blow"]);
    expect(dominatedByClass.Necromancer).toEqual([
      'Blizzard>Acid Rain',
      'Brine Frost>Acid Rain',
      'Fire Bolt>Frost Bolt',
      'Fireball>Acid Rain',
      'Fireball>Ice Storm',
      'Ice Storm>Acid Rain',
      'Inferno>Thunderstorm',
      'Peat-Gas Blast>Acid Rain',
      'Peat-Gas Blast>Blizzard',
    ]);
    // Kit inheritance itself: archer inherits warrior kit, necromancer inherits mage kit.
    expect(kitCls(2)).toBe(Cls.Warrior);
    expect(kitCls(3)).toBe(Cls.Mage);
  });

  it('P1 passive dominance none: no passive strictly dominates another in the same branch', () => {
    const statKeys = [
      'meleeDmgPct', 'lifestealPct', 'iasPct', 'def', 'abs', 'blockPct', 'maxHp', 'critPct', 'acc',
      'firePowPct', 'burnDmgPct', 'fireResPct', 'waterPowPct', 'chillDurPct', 'maxMana', 'fcrPct',
      'killMana', 'cheatDeathHpPct',
    ] as const;
    const perRank = (node: (typeof ALL_SKILL_NODES)[number]): Record<string, number> => {
      const v: Record<string, number> = {};
      for (const k of statKeys) v[k] = (node.passivePerRank?.[k] ?? 0) / Math.max(1, node.maxRank) + (node.passiveBase?.[k] ?? 0) / 1000;
      return v;
    };
    const dominated: string[] = [];
    for (const cls of ['warrior', 'mage', 'archer', 'necromancer'] as const) {
      for (const branch of new Set(ALL_SKILL_NODES.filter((n) => n.cls === cls && n.type === 'passive').map((n) => n.branch))) {
        const passives = ALL_SKILL_NODES.filter((n) => n.cls === cls && n.branch === branch && n.type === 'passive');
        for (const a of passives) {
          for (const b of passives) {
            if (a === b) continue;
            const va = perRank(a);
            const vb = perRank(b);
            const ge = statKeys.every((k) => va[k] >= vb[k]);
            const gt = statKeys.some((k) => va[k] > vb[k]);
            const sameOrMoreRanks = a.maxRank >= b.maxRank;
            const auraGap = Boolean(b.aura) && !a.aura;
            if (ge && gt && sameOrMoreRanks && !auraGap && a.tier <= b.tier) {
              dominated.push(`${a.id} dominates ${b.id}`);
            }
          }
        }
      }
    }
    expect(dominated).toEqual([]);
  });

  it('P1 tooltip = data: spell-text tooltips, spellbook formulas and SPELL_DATABASE all read runtime numbers', () => {
    const texts = load('public/data/content/spell-text.json') as Array<{ name: string; tooltip: string }>;
    for (const s of SPELLS) {
      const tip = texts.find((t) => t.name === s.name)?.tooltip;
      expect(tip, `${s.name} tooltip exists`).toBeTruthy();
      expect(tip!, `${s.name} cost`).toMatch(new RegExp(`Cost: ${s.cost}(?: mana)?,`));
      expect(tip!, `${s.name} cd`).toContain(`CD: ${s.cd}`);
      if (s.max > 0) expect(tip!, `${s.name} range`).toContain(`${s.min}-${s.max}`);
      if (s.reach > 0) expect(tip!, `${s.name} reach`).toContain(`reach ${s.reach}`);
      if (s.dur > 0 && s.st >= 0) expect(tip!, `${s.name} dur`).toContain(`${s.dur}s`);
      if (s.tk === Tk.Multi && s.count > 0) expect(tip!, `${s.name} count`).toContain(String(s.count));
      if ((s.tk === Tk.Ground || s.tk === Tk.Self) && s.radius > 0) {
        expect(tip!, `${s.name} radius`).toContain(String(s.radius));
      }
      if (s.st === St.Shield) expect(tip!, `${s.name} shield val`).toContain(`${s.val}-point`);
      if (s.st === St.Burn) {
        expect(tip!.includes(`(${s.val})`) || tip!.includes(`for ${s.val}/s`), `${s.name} burn val`).toBe(true);
      }
      if (s.st === St.Poison) expect(tip!, `${s.name} poison val`).toContain(`(${s.val})`);
    }

    const norm = (x: string): string => x.replace(/[–—]/g, '-');
    for (const s of SPELLS) {
      const formula = spellFormulaFromData(sid(s.name));
      expect(formula, `${s.name} data formula`).toBeTruthy();
      const f = norm(formula!);
      if (s.max > 0) expect(f, `${s.name} formula range`).toContain(`${s.min}-${s.max}`);
      if (s.tk === Tk.Multi) expect(f, `${s.name} formula count`).toContain(`up to ${s.count}`);
      if (s.heal) expect(f, `${s.name} formula heal`).toContain(`${s.min}-${s.max}`);
      if (s.st === St.Shield) expect(f, `${s.name} formula shield`).toContain(`Absorbs ${s.val} Damage`);
      if (s.st === St.Burn) expect(f, `${s.name} formula burn`).toContain(`Burn ${s.val} dmg/s`);
      if (s.st >= 0 && s.dur > 0 && s.st !== St.Burn) expect(f, `${s.name} formula dur`).toContain(`${s.dur}s`);
      if (s.name === 'Siphon Ley') expect(f).toContain('restores 4 Mana');
      if (s.name === 'Mana Burn') {
        expect(f).toContain('drains up to 10 Mana');
        expect(f).toContain('5-10 bonus');
      }
    }

    for (const [idStr, meta] of Object.entries(SPELL_DATABASE)) {
      const id = Number(idStr);
      const s = SPELLS[id];
      expect(meta.cost, `${s.name} db cost`).toBe(s.cost);
      expect(meta.reach, `${s.name} db reach`).toBe(s.reach);
      expect(meta.cd, `${s.name} db cd`).toBe(s.cd);
      const f = norm(meta.formula);
      if (s.max > 0) expect(f, `${s.name} db formula range`).toContain(`${s.min} - ${s.max}`);
      if (s.st === St.Shield) expect(f, `${s.name} db formula shield`).toContain(`${s.val} Damage`);
      if (s.st === St.Burn) expect(f, `${s.name} db formula burn`).toContain(`${s.val} dmg/s`);
      if (s.tk === Tk.Multi) expect(f, `${s.name} db formula count`).toContain(String(s.count));
      if (s.st >= 0 && s.dur > 0 && s.st !== St.Burn) {
        expect(f, `${s.name} db formula dur`).toMatch(new RegExp(`${s.dur}(?:s| seconds)`));
      }
    }
  });
});
