import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadDoc } from '../src/mapdoc';
import { BUILT_IN, createMission } from '../src/mission';
import {
  allocateSkill,
  canAllocateSkill,
  computeActiveSkillPowerPct,
  createSkillTreeState,
  respecSkills,
  skillClassForHero,
} from '../src/skills/engine';
import { getSkillTreeForClass } from '../src/skills/trees';
import { executeHeroSkill, createHero, type HeroSkillId } from '../src/sim/hero';
import { SPELLS, Tk } from '../src/sim/spelldata';

/**
 * Q16: every skill in the inventory, used in-game —
 * 12 executeHeroSkill acts (right class casts, wrong class refused, cooldown
 * gates an immediate recast), all 50 spells.json spells cast through the sim
 * order path with an observable effect (or corpse/self handling), skill-tree
 * allocation rules + respec via the skills engine, and known-spell survival
 * across snapshot/restore. VFX/animation/sound are browser-rendered and stay
 * unverified here; tooltip numbers are guarded by spell-numbers.test.ts (E3).
 */

const load = (p: string): unknown => JSON.parse(readFileSync(resolve(__dirname, '..', p), 'utf8'));
const spellsRaw = load('public/data/spells.json');
const spellsJson = (Array.isArray(spellsRaw)
  ? spellsRaw
  : (Object.values(spellsRaw as Record<string, unknown>).find(Array.isArray) ?? [])) as Array<Record<string, unknown>>;

type Game = ReturnType<typeof createMission>;

function start(cls = 1, diff = 1): { g: Game; heroId: number; enemy: number } {
  const g = createMission(loadDoc(BUILT_IN.fen), 99);
  const h = createHero(g.sim, 0, cls, false, diff);
  const sim = g.sim;
  let enemy = -1;
  for (let i = 0; i < sim.count; i++) {
    if (i !== h.id && sim.team[i] !== 0 && sim.cb.hp[i] > 0 && !sim.hidden[i]) {
      enemy = i;
      break;
    }
  }
  return { g, heroId: h.id, enemy };
}

const tileOf = (g: Game, i: number): [number, number] => [Math.floor(g.sim.x[i] / 256), Math.floor(g.sim.y[i] / 256)];

function freeTileNear(g: Game, tx: number, ty: number, maxR = 6): [number, number] | null {
  const { w, h, blocked } = g.sim.map;
  for (let r = 1; r <= maxR; r++) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        const nx = tx + dx;
        const ny = ty + dy;
        if (nx >= 0 && ny >= 0 && nx < w && ny < h && !blocked[ny * w + nx]) return [nx, ny];
      }
    }
  }
  return null;
}

/** Place the hero beside the enemy (in reach) and top up mana. */
function stageDuel(g: Game, heroId: number, enemy: number): void {
  const [etx, ety] = tileOf(g, enemy);
  const spot = freeTileNear(g, etx, ety, 2);
  if (spot) g.sim.place(heroId, spot[0], spot[1]);
  g.sim.cb.mana[heroId] = 999;
  if (g.sim.cb.hp[heroId] < 500) g.sim.cb.hp[heroId] = 500;
  const hero = g.sim.hero;
  if (hero) hero.skillCd = {};
}

const HERO_SKILLS: Array<{ id: HeroSkillId; cls: number }> = [
  { id: 'whirlwind', cls: 0 },
  { id: 'shield_charge', cls: 0 },
  { id: 'iron_bulwark', cls: 0 },
  { id: 'chain_lightning', cls: 1 },
  { id: 'frost_nova', cls: 1 },
  { id: 'teleport', cls: 1 },
  { id: 'barbed_volley', cls: 2 },
  { id: 'weir_snares', cls: 2 },
  { id: 'gale_pin', cls: 2 },
  { id: 'grave_chill', cls: 3 },
  { id: 'quicklime_cloud', cls: 3 },
  { id: 'bone_splinter', cls: 3 },
];

describe('Q16: every skill', { timeout: 600000 }, () => {
  it('inventory: spells.json (50) all present in runtime SPELLS with identical numbers; skill trees complete per class', () => {
    const { g } = start(1);
    expect(SPELLS.length).toBeGreaterThanOrEqual(spellsJson.length);
    const failures: string[] = [];
    for (const raw of spellsJson) {
      const name = raw.name as string;
      const sid = SPELLS.findIndex((s) => s.name === name);
      if (sid < 0) {
        failures.push(`${name}: missing from runtime SPELLS`);
        continue;
      }
      const def = SPELLS[sid];
      if (def.cost !== raw.cost || def.cd !== raw.cd || def.reach !== raw.reach || def.min !== (raw.min ?? 0) || def.max !== (raw.max ?? 0)) {
        const dup = SPELLS.map((s, i) => ({ s, i })).filter((x) => x.s.name === name);
        failures.push(
          `${name}: runtime(sid=${sid}) cost=${def.cost}/${String(raw.cost)} cd=${def.cd}/${String(raw.cd)} reach=${def.reach}/${String(raw.reach)} min=${def.min}/${String(raw.min)} max=${def.max}/${String(raw.max)} dupes=${dup.map((d) => d.i).join(',')}`,
        );
      }
      if (!(def.cd >= 1 && def.cd <= 65535)) failures.push(`${name}: cd ${def.cd} out of range`);
      if (def.cost < 0) failures.push(`${name}: negative cost`);
      if ((def.tk === Tk.Foe || def.tk === Tk.Ground || def.tk === Tk.Multi) && !(def.reach >= 1)) failures.push(`${name}: reach ${def.reach}`);
    }
    expect(failures).toEqual([]);
    for (const cls of [0, 1, 2, 3]) {
      const tree = getSkillTreeForClass(skillClassForHero(cls));
      expect(tree.length, `class ${cls} tree`).toBeGreaterThan(0);
      const ids = new Set(tree.map((n) => n.id));
      for (const n of tree) {
        for (const req of n.requires) expect(ids.has(req), `${n.id} requires missing ${req}`).toBe(true);
        expect(n.maxRank).toBeGreaterThan(0);
      }
    }
    void g;
  });

  it('hero skills: right class casts, wrong class refused, cooldown blocks immediate recast (all 12)', () => {
    const failures: string[] = [];
    for (const { id, cls } of HERO_SKILLS) {
      // Right class.
      const { g, heroId, enemy } = start(cls);
      if (enemy < 0) {
        failures.push(`${id}: no enemy to stage`);
        continue;
      }
      stageDuel(g, heroId, enemy);
      const [etx, ety] = tileOf(g, enemy);
      const farSpot = freeTileNear(g, etx, ety, 8);
      const ok = executeHeroSkill(g.sim, id, farSpot?.[0] ?? etx, farSpot?.[1] ?? ety, enemy);
      if (!ok) failures.push(`${id}: right-class cast returned false`);
      const again = executeHeroSkill(g.sim, id, etx, ety, enemy);
      if (again) failures.push(`${id}: recast during cooldown returned true`);
      // Wrong class.
      const wrong = start((cls + 1) % 4);
      stageDuel(wrong.g, wrong.heroId, wrong.enemy);
      const [wtx, wty] = tileOf(wrong.g, wrong.enemy);
      if (executeHeroSkill(wrong.g.sim, id, wtx, wty, wrong.enemy)) failures.push(`${id}: wrong-class cast returned true`);
    }
    expect(failures).toEqual([]);
  });

  it('common spells: every spells.json spell casts through the sim order path with an observable effect', () => {
    const failures: string[] = [];
    const clsForBit = (bit: number): number => (bit & 1 ? 0 : bit & 2 ? 1 : bit & 4 ? 2 : bit & 8 ? 3 : 1);
    for (const raw of spellsJson) {
      const name = raw.name as string;
      const sid = SPELLS.findIndex((s) => s.name === name);
      if (sid < 0) continue;
      const def = SPELLS[sid];
      const cls = clsForBit(def.cls || 0);
      const { g, heroId, enemy } = start(cls);
      if (enemy < 0) {
        failures.push(`${name}: no enemy staged`);
        continue;
      }
      const sim = g.sim;
      // Know everything, full mana, hero beside the enemy.
      sim.cb.known[heroId] = 0xffffffff;
      sim.cb.knownHi.fill(0xffffffff);
      stageDuel(g, heroId, enemy);
      if (def.tk === Tk.Corpse) {
        sim.cb.hp[enemy] = 0;
        sim.cb.corp[enemy] = 1500;
        const manaBeforeCorpse = sim.cb.mana[heroId];
        sim.step([{ type: 'order', order: 'cast', ids: [heroId], spell: sid, target: enemy }]);
        let corpseEffected = false;
        for (let t = 0; t < 180; t++) {
          sim.step(g.ai.commands(sim));
          if (sim.alive(enemy) || sim.cb.mana[heroId] < manaBeforeCorpse || sim.cb.cd[heroId] > 0) {
            corpseEffected = true;
            break;
          }
        }
        if (!corpseEffected) failures.push(`${name}: corpse-target cast produced no observable effect`);
        continue;
      }
      if (def.tk === Tk.Ally || def.tk === Tk.Self) {
        // Hurt the hero so a heal/buff has something to change, then cast on self.
        sim.cb.hp[heroId] = 50;
        sim.cb.mana[heroId] = 999;
        const hpBefore = sim.cb.hp[heroId];
        const manaBefore = sim.cb.mana[heroId];
        sim.step([{ type: 'order', order: 'cast', ids: [heroId], spell: sid, target: heroId, x: tileOf(g, heroId)[0] + 0.5, y: tileOf(g, heroId)[1] + 0.5 }]);
        let effected = false;
        for (let t = 0; t < 180; t++) {
          sim.step(g.ai.commands(sim));
          if (sim.cb.hp[heroId] !== hpBefore || sim.cb.mana[heroId] < manaBefore || sim.cb.stMask[heroId] !== 0) effected = true;
          if (effected) break;
        }
        if (!effected) failures.push(`${name}: self/ally cast produced no observable effect`);
        continue;
      }
      const [etx, ety] = tileOf(g, enemy);
      const enemyHp0 = sim.cb.hp[enemy];
      const manaBefore = sim.cb.mana[heroId];
      sim.step([{ type: 'order', order: 'cast', ids: [heroId], spell: sid, target: enemy, x: etx + 0.5, y: ety + 0.5 }]);
      let effected = false;
      for (let t = 0; t < 240; t++) {
        const [nowTx, nowTy] = tileOf(g, enemy);
        const [hx, hy] = tileOf(g, heroId);
        if (Math.max(Math.abs(nowTx - hx), Math.abs(nowTy - hy)) > 2) {
          const spot = freeTileNear(g, nowTx, nowTy, 2);
          if (spot) sim.place(enemy, spot[0], spot[1]);
        }
        sim.step(g.ai.commands(sim));
        if (sim.cb.hp[enemy] < enemyHp0 || sim.cb.stMask[enemy] !== 0 || sim.cb.mana[heroId] < manaBefore) {
          effected = true;
          break;
        }
        if (!sim.alive(heroId)) break;
      }
      if (!effected) failures.push(`${name} (sid=${sid} tk=${def.tk}): cast produced no observable effect in 240 ticks`);
    }
    expect(failures).toEqual([]);
  });

  it('skill tree engine: allocate along valid paths for every class, then respec refunds points for gold', () => {
    const failures: string[] = [];
    for (const cls of [0, 1, 2, 3]) {
      const skillClass = skillClassForHero(cls);
      let state = createSkillTreeState(skillClass, 30);
      const tree = getSkillTreeForClass(skillClass);
      let guard = 0;
      let progressed = true;
      while (progressed && guard++ < 200) {
        progressed = false;
        for (const node of tree) {
          if (canAllocateSkill(state, node.id).ok) {
            const next = allocateSkill(state, node.id);
            if (next) {
              state = next;
              progressed = true;
            }
          }
        }
      }
      const spent = Object.values(state.ranks).reduce((a, b) => a + b, 0);
      if (spent <= 0) failures.push(`${skillClass}: nothing allocatable at level 30`);
      const actives = tree.filter((n) => n.type === 'active' && (state.ranks[n.id] ?? 0) > 0);
      for (const n of actives) {
        if (n.synergyOnly) {
          if (computeActiveSkillPowerPct(state, n.id) !== 0) failures.push(`${skillClass}:${n.id}: synergy-only node has cast power`);
        } else if (!(computeActiveSkillPowerPct(state, n.id) > 0)) failures.push(`${skillClass}:${n.id}: allocated active has no power pct`);
      }
      const res = respecSkills(state, 1_000_000);
      if (!res.ok) failures.push(`${skillClass}: respec refused with ample gold`);
      else {
        if (Object.values(res.state.ranks).reduce((a, b) => a + b, 0) !== 0) failures.push(`${skillClass}: respec left ranks behind`);
        if (!(res.cost > 0)) failures.push(`${skillClass}: respec cost ${res.cost} not positive`);
        if (res.state.respecCount !== state.respecCount + 1) failures.push(`${skillClass}: respecCount not incremented`);
      }
      // Respec without gold must refuse.
      const broke = respecSkills(state, 0);
      if (broke.ok) failures.push(`${skillClass}: respec succeeded with 0 gold`);
    }
    expect(failures).toEqual([]);
  });

  it('save/load: known spells, ranks and cooldowns survive snapshot/restore with hash equality', () => {
    const { g, heroId, enemy } = start(1);
    const sim = g.sim;
    sim.cb.known[heroId] = 0xffffffff;
    sim.cb.knownHi.fill(0xffffffff);
    stageDuel(g, heroId, enemy);
    const [etx, ety] = tileOf(g, enemy);
    sim.step([{ type: 'order', order: 'cast', ids: [heroId], spell: 0, target: enemy, x: etx + 0.5, y: ety + 0.5 }]);
    for (let t = 0; t < 30; t++) sim.step(g.ai.commands(sim));
    const mid = sim.snapshot();
    const midAi = g.ai.snapshot();
    const midAiExtra = g.ai.snapshotExtra();
    for (let t = 0; t < 60; t++) sim.step(g.ai.commands(sim));
    const expected = sim.hash();
    const b = createMission(loadDoc(BUILT_IN.fen), 99);
    createHero(b.sim, 0, 1, false, 1);
    b.sim.restore(structuredClone(mid));
    b.ai.restore(structuredClone(midAi));
    b.ai.restoreExtra(structuredClone(midAiExtra));
    expect(b.sim.cb.known[heroId]).toBe(0xffffffff);
    for (let t = 0; t < 60; t++) b.sim.step(b.ai.commands(b.sim));
    expect(b.sim.hash()).toBe(expected);
  });
});
