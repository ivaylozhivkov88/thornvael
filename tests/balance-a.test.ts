import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { GameMap } from '../src/map';
import { Kind } from '../src/sim/combat';
import { addStatus, spellHit } from '../src/sim/spells';
import { SPELLS, St, Tk } from '../src/sim/spelldata';
import { createHero, executeHeroSkill, heroCommand, type HeroSkillId } from '../src/sim/hero';
import { staminaMax } from '../src/sim/mechanics';
import { HERO_SKILL_STATS } from '../src/sim/hero-skill-stats';
import { Sim } from '../src/sim/sim';
import {
  allocateSkill,
  canAllocateSkill,
  computeActiveSkillPowerPct,
  createSkillTreeState,
  refundSkillNode,
  setLoadoutSlot,
} from '../src/skills/engine';
import {
  ALL_SKILL_NODES,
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

/** Balance Package A (STEP 3) - exact expected legacy numbers. Warrior costs moved to stamina (paket13-053). */
const EXPECTED: Record<HeroSkillId, { mana: number; stamina: number; cd: number }> = {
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

describe('Balance A — point 1: castable vs honest synergy-only, refund, no dead choices', () => {
  it('38 active-looking nodes = 12 castable legacy nodes + 26 honestly synergy-only nodes', () => {
    const active = ALL_SKILL_NODES.filter((n) => n.type === 'active');
    const castable = active.filter(isCastableSkillNode);
    const synergyOnly = active.filter(isSynergyOnlySkillNode);
    expect(active).toHaveLength(38);
    expect(castable).toHaveLength(12);
    expect(synergyOnly).toHaveLength(26);
    expect(castable.every((n) => n.legacyId !== undefined && !n.synergyOnly)).toBe(true);
    expect(synergyOnly.every((n) => n.legacyId === undefined && n.synergyOnly === true)).toBe(true);
    // Every castable node has exactly one tree node and every HeroSkillId resolves.
    for (const id of Object.keys(EXPECTED) as HeroSkillId[]) {
      expect(skillNodeForHeroSkill(id), id).toBeDefined();
      expect(ALL_SKILL_NODES.filter((n) => n.legacyId === id), id).toHaveLength(1);
    }
    // No dead choices: every synergy-only node is referenced by at least one castable node's synergy list.
    const dead: string[] = [];
    for (const n of synergyOnly) {
      const sources = ALL_SKILL_NODES.filter((c) => isCastableSkillNode(c) && c.synergies.includes(n.id));
      if (sources.length === 0) dead.push(`${n.id} boosts nothing`);
    }
    expect(dead).toEqual([]);
    // Synergy-only nodes do not carry fake active combat numbers any more.
    for (const n of synergyOnly) {
      expect(n.cooldownTicks, n.id).toBeUndefined();
      expect(n.manaCost, n.id).toBeUndefined();
      expect(n.basePct, n.id).toBeUndefined();
      expect(n.desc, n.id).toMatch(/Synergy-only/);
    }
  });

  it('synergy-only nodes never enter the cast loadout, have no cast power, and refund points for free', () => {
    let state = { ...createSkillTreeState('warrior', 30), availablePoints: 5 };
    const pts0 = state.availablePoints;
    const allocated = allocateSkill(state, 'war_ber_2'); // Cleaving Arc = synergy-only
    expect(allocated).not.toBeNull();
    state = allocated!;
    expect(state.ranks.war_ber_2).toBe(1);
    expect(state.loadout.every((x) => x === null)).toBe(true);
    expect(setLoadoutSlot(state, 0, 'war_ber_2')).toBeNull();
    expect(computeActiveSkillPowerPct(state, 'war_ber_2')).toBe(0);
    expect(state.availablePoints).toBe(pts0 - 1);

    // A castable node still enters the loadout and cannot be refunded through the synergy-only refund.
    const cast = allocateSkill(state, 'war_ber_4'); // Whirlwind (requires war_ber_2)
    expect(cast).not.toBeNull();
    expect(cast!.loadout).toContain('war_ber_4');
    expect(refundSkillNode(cast!, 'war_ber_4')).toBeNull();

    const refunded = refundSkillNode(cast!, 'war_ber_2');
    expect(refunded).not.toBeNull();
    expect(refunded!.ranks.war_ber_2).toBeUndefined();
    expect(refunded!.availablePoints).toBe(pts0 - 1);
    expect(refunded!.loadout).toContain('war_ber_4');
  });

  it('synergy-only ranks really raise the castable skill damage in the sim', () => {
    const dmg = (ranks: Record<string, number>): number => {
      const sim = new Sim(field(24, 24), 21, [0, 1], { kinds: [Kind.Hero, Kind.Golem], combat: true });
      sim.place(0, 5, 5);
      sim.place(1, 6, 5);
      const h = createHero(sim, 0, 0, false, 1);
      h.classSkills = { ...ranks };
      sim.cb.mana[0] = 999;
      expect(executeHeroSkill(sim, 'whirlwind')).toBe(true);
      return sim.cb.hpMax[1] - sim.cb.hp[1];
    };
    const plain = dmg({ war_ber_4: 1 });
    const boosted = dmg({ war_ber_4: 1, war_ber_2: 5 }); // +30% synergy from Cleaving Arc
    expect(plain).toBeGreaterThan(0);
    expect(boosted).toBeGreaterThan(plain);
  });

  it('heroCommand class_refund returns spent points through the live sim path', () => {
    const sim = new Sim(field(20, 20), 7, [0], { kinds: [Kind.Hero], combat: true });
    sim.place(0, 5, 5);
    const hero = createHero(sim, 0, 0, false, 1);
    hero.skillPoints = 2;
    heroCommand(sim, { type: 'hero', op: 'class_skill', skillId: 'war_ber_2' });
    expect(hero.classSkills?.war_ber_2).toBe(1);
    expect(hero.skillPoints).toBe(1);
    heroCommand(sim, { type: 'hero', op: 'class_refund', skillId: 'war_ber_2' });
    expect(hero.classSkills?.war_ber_2).toBeUndefined();
    expect(hero.skillPoints).toBe(2);
    // Refunding a castable node is refused.
    heroCommand(sim, { type: 'hero', op: 'class_skill', skillId: 'war_grd_2' });
    expect(hero.classSkills?.war_grd_2).toBe(1);
    heroCommand(sim, { type: 'hero', op: 'class_refund', skillId: 'war_grd_2' });
    expect(hero.classSkills?.war_grd_2).toBe(1);
    expect(hero.skillPoints).toBe(1);
    // Engine canAllocate still allows ranking synergy-only nodes as synergies.
    const st = { ...createSkillTreeState('warrior', 30, { war_ber_2: 1 }), availablePoints: 1 };
    expect(canAllocateSkill(st, 'war_ber_2').ok).toBe(true);
  });
});

describe('Balance A — point 2: tree numbers equal legacy execution (one source of truth)', () => {
  it('HERO_SKILL_STATS and every castable tree node match the exact order numbers', () => {
    for (const id of Object.keys(EXPECTED) as HeroSkillId[]) {
      expect(HERO_SKILL_STATS[id].mana, `${id} mana`).toBe(EXPECTED[id].mana);
      expect(HERO_SKILL_STATS[id].stamina, `${id} stamina`).toBe(EXPECTED[id].stamina);
      expect(HERO_SKILL_STATS[id].cd, `${id} cd`).toBe(EXPECTED[id].cd);
      const node = skillNodeForHeroSkill(id)!;
      // Warrior skills pay stamina from the run pool (paket13-053); other classes keep mana.
      expect(node.manaCost, `${node.id} tree mana`).toBe(
        EXPECTED[id].stamina > 0 ? undefined : EXPECTED[id].mana,
      );
      expect(node.staminaCost, `${node.id} tree stamina`).toBe(
        EXPECTED[id].stamina > 0 ? EXPECTED[id].stamina : undefined,
      );
      expect(node.cooldownTicks, `${node.id} tree cd`).toBe(EXPECTED[id].cd);
    }
  });

  it('executeHeroSkill actually spends the tree mana and sets the tree cooldown for all 12', () => {
    const cases: Array<{ id: HeroSkillId; cls: number; target?: boolean; x?: number; y?: number }> = [
      { id: 'whirlwind', cls: 0 },
      { id: 'shield_charge', cls: 0, target: true },
      { id: 'iron_bulwark', cls: 0 },
      { id: 'chain_lightning', cls: 1, target: true },
      { id: 'frost_nova', cls: 1 },
      { id: 'teleport', cls: 1, x: 8, y: 5 },
      { id: 'barbed_volley', cls: 2, target: true },
      { id: 'weir_snares', cls: 2, x: 6, y: 5 },
      { id: 'gale_pin', cls: 2, target: true },
      { id: 'grave_chill', cls: 3 },
      { id: 'quicklime_cloud', cls: 3, x: 6, y: 5 },
      { id: 'bone_splinter', cls: 3, target: true },
    ];
    for (const c of cases) {
      const sim = new Sim(field(24, 24), 11, [0, 1], { kinds: [Kind.Hero, Kind.Golem], combat: true });
      sim.place(0, 5, 5);
      sim.place(1, 8, 5);
      const h = createHero(sim, 0, c.cls, false, 1);
      sim.cb.mana[0] = 999;
      sim.cb.manaMax[0] = 999;
      const beforeStamina = h.stamina ?? staminaMax(h.attr[0]);
      const ok = executeHeroSkill(sim, c.id, c.x, c.y, c.target ? 1 : undefined);
      expect(ok, `${c.id} cast`).toBe(true);
      expect(sim.cb.mana[0], `${c.id} mana spent`).toBe(999 - EXPECTED[c.id].mana);
      if (EXPECTED[c.id].stamina > 0) {
        expect(h.stamina, `${c.id} stamina spent`).toBe(beforeStamina - EXPECTED[c.id].stamina);
        expect(h.staminaPause, `${c.id} regen pause`).toBe(25);
      }
      expect(h.skillCd?.[c.id], `${c.id} cd ticks`).toBe(EXPECTED[c.id].cd);
    }
  });
});

describe('Balance A — points 3/4: Siphon Ley, Meditation, Stone Curse, Shield Charge', () => {
  it('Siphon Ley restores only 4 mana at pow 100 while costing 6 -> net mana is negative', () => {
    const siphon = SPELLS[sid('Siphon Ley')];
    expect(siphon.cost).toBe(6);
    const sim = new Sim(field(20, 20), 5, [0, 1], { kinds: [Kind.Hero, Kind.Golem], combat: true });
    sim.place(0, 5, 5);
    sim.place(1, 8, 5);
    createHero(sim, 0, 1, false, 1);
    sim.cb.manaMax[0] = 999;
    sim.cb.mana[0] = 20;
    spellHit(sim, 1, sid('Siphon Ley'), 100, 0);
    expect(sim.cb.mana[0]).toBe(24); // +4, not +8
    expect(sim.cb.mana[0] - 20).toBeLessThan(siphon.cost);
  });

  it('Meditation has cd 500 ticks and the Uint16 combat cooldown holds it', () => {
    const med = SPELLS[sid('Meditation')];
    expect(med.cd).toBe(500);
    const sim = new Sim(field(20, 20), 5, [0], { kinds: [Kind.Hero], combat: true });
    sim.place(0, 5, 5);
    createHero(sim, 0, 1, false, 1);
    sim.cb.mana[0] = 10;
    sim.cb.cd[0] = med.cd;
    expect(sim.cb.cd[0]).toBe(500);
    for (let t = 0; t < 255; t++) sim.cb.cd[0] = Math.max(0, sim.cb.cd[0] - 1);
    expect(sim.cb.cd[0]).toBe(245); // would have wrapped/clamped at 255 before the Uint16 fix
  });

  it('Stone Curse: 3s duration, 75-tick cooldown, half duration on bosses/uniques', () => {
    const curse = SPELLS[sid('Stone Curse')];
    expect(curse.dur).toBe(3);
    expect(curse.cd).toBe(75);
    const normal = new Sim(field(20, 20), 5, [0, 1], { kinds: [Kind.Hero, Kind.Golem], combat: true });
    normal.place(0, 5, 5);
    normal.place(1, 8, 5);
    createHero(normal, 0, 1, false, 1);
    spellHit(normal, 1, sid('Stone Curse'), 100, 0);
    expect(normal.cb.stT[1 * 8 + St.Stone]).toBe(75);
    const boss = new Sim(field(20, 20), 5, [0, 1], {
      kinds: [Kind.Hero, Kind.Golem],
      combat: true,
      bossMods: [[], ['boss']],
    });
    boss.place(0, 5, 5);
    boss.place(1, 8, 5);
    createHero(boss, 0, 1, false, 1);
    spellHit(boss, 1, sid('Stone Curse'), 100, 0);
    expect(boss.cb.stT[1 * 8 + St.Stone]).toBe(37); // floor(75 / 2)
    expect(boss.cb.stMask[1] & (1 << St.Stone)).not.toBe(0);
  });

  it('Shield Charge keeps cd 75 ticks (3.00s) and stuns for 2s (50 ticks; 25 on bosses)', () => {
    for (const [bossMods, expectedStun] of [
      [[[], []], 50],
      [[[], ['boss']], 25],
    ] as const) {
      const sim = new Sim(field(24, 24), 11, [0, 1], {
        kinds: [Kind.Hero, Kind.Golem],
        combat: true,
        bossMods: bossMods as unknown as string[][],
      });
      sim.place(0, 5, 5);
      sim.place(1, 8, 5);
      const h = createHero(sim, 0, 0, false, 1);
      sim.cb.mana[0] = 999;
      expect(executeHeroSkill(sim, 'shield_charge', undefined, undefined, 1)).toBe(true);
      expect(h.skillCd?.shield_charge).toBe(75);
      expect(sim.cb.stT[1 * 8 + St.Stone]).toBe(expectedStun);
    }
  });
});

describe('Balance A — points 5/6: tooltip numbers = data, spells-new marked wiki/codex', () => {
  it('Healing 20-28 and Healing Rain 16-24 come from runtime SPELLS and spellbook formulas', () => {
    const heal = SPELLS[sid('Healing')];
    const rain = SPELLS[sid('Healing Rain')];
    expect([heal.min, heal.max]).toEqual([20, 28]);
    expect([rain.min, rain.max]).toEqual([16, 24]); // Balance B: 12-18 -> 16-24
    expect(spellFormulaFromData(sid('Healing'))).toContain('20–28');
    expect(spellFormulaFromData(sid('Healing Rain'))).toContain('16–24');
    expect(spellFormulaFromData(sid('Stone Curse'))).toContain('3s');
    expect(spellFormulaFromData(sid('Meditation'))).toContain('12 Mana');
    expect(SPELL_DATABASE[sid('Stone Curse')].cd).toBe(75);
    expect(SPELL_DATABASE[sid('Meditation')].cd).toBe(500);
    expect(SPELL_DATABASE[sid('Healing')].formula).toMatch(/20\s*[–-]\s*28/);
    expect(SPELL_DATABASE[sid('Healing Rain')].formula).toMatch(/16\s*[–-]\s*24/);

    const texts = load('public/data/content/spell-text.json') as Array<{ name: string; tooltip: string }>;
    const tip = (name: string) => texts.find((t) => t.name === name)?.tooltip ?? '';
    expect(tip('Healing')).toContain('20-28');
    expect(tip('Healing Rain')).toContain('16-24');
    expect(tip('Stone Curse')).toContain('3s');
    expect(tip('Stone Curse')).toContain('CD: 75');
    expect(tip('Meditation')).toContain('CD: 500');
    expect(tip('Siphon Ley')).toContain('restoring 4 Mana');
    expect(tip('Siphon Ley')).toContain('Cost: 6');
  });

  it('spells-new.json is wiki/codex-only (meta marker) and not read by runtime data loader', () => {
    const meta = load('public/data/content/spells-new.meta.json') as {
      status: string;
      runtime: boolean;
      sourceOfTruth: boolean;
    };
    expect(meta.status).toBe('wiki/codex-only');
    expect(meta.runtime).toBe(false);
    expect(meta.sourceOfTruth).toBe(false);
    const dataSrc = readFileSync(resolve(__dirname, '..', 'src/sim/data.ts'), 'utf8');
    expect(dataSrc).not.toContain('spells-new');
  });

  it('unused imports sanity: Tk/St still describe the runtime status table', () => {
    expect(Tk.Foe).toBe(0);
    expect(St.Stone).toBe(6);
    const sim = new Sim(field(10, 10), 1, [0], { kinds: [Kind.Hero], combat: true });
    sim.place(0, 5, 5);
    createHero(sim, 0, 0, false, 1);
    addStatus(sim, 0, St.Slow, 25, 0);
    expect(sim.cb.stMask[0] & (1 << St.Slow)).not.toBe(0);
  });
});
