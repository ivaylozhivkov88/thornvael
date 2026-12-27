import { describe, expect, it } from 'vitest';
import { generateMap } from '../src/map';
import { partyMercIds } from '../src/party';
import { Kind, Ord, strike } from '../src/sim/combat';
import { createHero } from '../src/sim/hero';
import { Sim, type Command } from '../src/sim/sim';
import {
  TRAITOR_CLUE_ITEMS,
  TRAITOR_DIALOGUE,
  TRAITOR_REWARDS,
  createTraitorMercState,
  hashTraitorMercState,
  recordPackCleared,
  registerHiredMerc,
  resolveTraitorChoice,
  stepTraitorState,
} from '../src/sim/traitor-merc';

function hashState(s: ReturnType<typeof createTraitorMercState>): number {
  let h = 0x811c9dc5;
  hashTraitorMercState(s, (v) => {
    h = Math.imul(h ^ (v & 0xff), 0x01000193);
    h = Math.imul(h ^ ((v >>> 8) & 0xff), 0x01000193);
    h = Math.imul(h ^ ((v >>> 16) & 0xff), 0x01000193);
    h = Math.imul(h ^ ((v >>> 24) & 0xff), 0x01000193);
  });
  return h >>> 0;
}

function slayUnit(sim: Sim, target: number): void {
  while (sim.cb.hp[target] > 0) {
    strike(sim, target, 999, 999, 0, 999, 0);
  }
}

function makeAct1BattleSim(seed = 42): Sim {
  const map = generateMap(1);
  // 0: hero (team 0), 1: hired merc (team 0), 2..4: enemy pack (team 1)
  const sim = new Sim(map, seed, [0, 0, 1, 1, 1], {
    combat: true,
    kinds: [Kind.Hero, Kind.Warrior, Kind.Warrior, Kind.Warrior, Kind.Archer],
    act: 1,
  });
  createHero(sim, 0, 0, false, 1);
  sim.place(0, 10, 10);
  sim.place(1, 11, 10);
  sim.place(2, 20, 20);
  sim.place(3, 21, 20);
  sim.place(4, 22, 20);
  sim.settle();
  // Keep units idle so manual strikes/commands stay cleanly controlled.
  for (let i = 0; i < sim.count; i++) {
    sim.cb.ord[i] = Ord.Still;
    sim.cb.tgt[i] = -1;
  }
  return sim;
}

describe('Q7: Act 1 Traitor Mercenary state machine', () => {
  it('stays idle outside Act 1 and before both merc hire and pack clear', () => {
    const act2 = createTraitorMercState(77, 2);
    expect(registerHiredMerc(act2, 1, 'Garran')).toBe(false);
    expect(recordPackCleared(act2, 10)).toBe(false);
    expect(act2.stage).toBe('idle');

    const noMerc = createTraitorMercState(77, 1);
    expect(recordPackCleared(noMerc, 10)).toBe(false);
    expect(noMerc.stage).toBe('idle');

    const withMerc = createTraitorMercState(77, 1);
    expect(registerHiredMerc(withMerc, 1, 'Garran')).toBe(true);
    expect(withMerc.stage).toBe('idle');
    expect(recordPackCleared(withMerc, 25)).toBe(true);
    expect(withMerc.stage).toBe('whisper');
    expect(withMerc.lastDialogue).toBe(TRAITOR_DIALOGUE.whisper);
    expect(TRAITOR_CLUE_ITEMS).toContain(withMerc.clueName);
  });

  it('progresses deterministically through whisper -> betrayal -> reckoning -> resolved', () => {
    const runArc = (seed: number, choice: 'hand_over' | 'spare') => {
      const s = createTraitorMercState(seed, 1);
      registerHiredMerc(s, 1, 'Varn');
      recordPackCleared(s, 20);
      expect(s.stage).toBe('whisper');

      let tick = 21;
      while (s.stage === 'whisper' && tick < 500) {
        stepTraitorState(s, tick++);
      }
      expect(s.stage).toBe('betrayal');
      expect(s.lastDialogue).toBe(TRAITOR_DIALOGUE.betrayal);
      expect(s.ambushHuntersCount).toBe(2);

      while (s.stage === 'betrayal' && tick < 1000) {
        stepTraitorState(s, tick++, { traitorDowned: tick === s.betrayalTick + 10 });
      }
      expect(s.stage).toBe('reckoning');
      expect(s.lastDialogue).toBe(TRAITOR_DIALOGUE.reckoning);

      const res = resolveTraitorChoice(s, choice, tick);
      expect(res.resolved).toBe(true);
      expect(s.stage).toBe('resolved');
      expect(res.gold).toBe(TRAITOR_REWARDS[choice].gold);
      expect(res.xp).toBe(TRAITOR_REWARDS[choice].xp);

      // Arc cannot re-trigger or resolve twice.
      expect(resolveTraitorChoice(s, 'spare', tick + 1).resolved).toBe(false);
      expect(recordPackCleared(s, tick + 2)).toBe(false);
      return { s, hash: hashState(s) };
    };

    const a1 = runArc(1337, 'hand_over');
    const a2 = runArc(1337, 'hand_over');
    expect(a1.hash).toBe(a2.hash);
    expect(a1.s.rewardGold).toBe(TRAITOR_REWARDS.hand_over.gold);
    expect(a1.s.rewardXp).toBe(TRAITOR_REWARDS.hand_over.xp);

    const b = runArc(1337, 'spare');
    expect(b.s.rewardGold).toBe(TRAITOR_REWARDS.spare.gold);
    expect(b.s.rewardXp).toBe(TRAITOR_REWARDS.spare.xp);
    expect(b.hash).not.toBe(a1.hash);
  });
});

describe('Q7: Sim integration, clue drop, determinism, and reward settlement', () => {
  it('runs all 3 stages in Sim with clue bag drop and gold/XP reward settlement', () => {
    const sim = makeAct1BattleSim(91);
    sim.step(); // tick 1 registers active merc unit 1
    expect(sim.traitorMerc.hiredMercUnitId).toBe(1);
    expect(partyMercIds(sim)).toEqual([1]);

    // Clear enemy pack (units 2, 3, 4) -> triggers Stage 1: whisper
    slayUnit(sim, 2);
    expect(sim.traitorMerc.stage).toBe('idle');
    slayUnit(sim, 3);
    expect(sim.traitorMerc.stage).toBe('idle');
    slayUnit(sim, 4);
    expect(sim.traitorMerc.stage).toBe('whisper');
    expect(sim.traitorMerc.lastDialogue).toBe(TRAITOR_DIALOGUE.whisper);

    // Step until Stage 2: betrayal
    for (let i = 0; i < 200 && sim.traitorMerc.stage === 'whisper'; i++) {
      sim.step();
    }
    expect(sim.traitorMerc.stage).toBe('betrayal');
    expect(sim.traitorMerc.lastDialogue).toBe(TRAITOR_DIALOGUE.betrayal);
    expect(sim.team[1]).toBe(1); // mercenary turned hostile
    expect(sim.cb.ord[1]).toBe(Ord.Attack);
    expect(sim.cb.tgt[1]).toBe(0);
    expect(partyMercIds(sim)).toEqual([]); // party slot freed

    // Verify Blood-Marked Coin / Bounty Writ clue dropped in a loot bag
    const clueId = sim.traitorMerc.clueItemId;
    expect(clueId).toBeGreaterThanOrEqual(1000);
    const clueDef = sim.getItemDef(clueId);
    expect(clueDef).toBeDefined();
    expect(TRAITOR_CLUE_ITEMS).toContain(clueDef!.name);
    let foundBag = false;
    for (let b = 0; b < sim.cb.bI.length; b++) {
      if (sim.cb.bI[b] === clueId + 1) foundBag = true;
    }
    expect(foundBag).toBe(true);

    // Step until Stage 3: reckoning
    for (let i = 0; i < 250 && sim.traitorMerc.stage === 'betrayal'; i++) {
      sim.step();
    }
    expect(sim.traitorMerc.stage).toBe('reckoning');
    expect(sim.traitorMerc.lastDialogue).toBe(TRAITOR_DIALOGUE.reckoning);

    const goldBefore = sim.cb.gold[0];
    const xpBefore = sim.hero!.xp ?? 0;
    const lvlBefore = sim.hero!.level ?? 1;

    // Resolve via logged Sim Command: hand_over
    sim.step([{ type: 'traitor_choice', choice: 'hand_over' }]);
    expect(sim.traitorMerc.stage).toBe('resolved');
    expect(sim.hidden[1]).toBe(1);
    expect(sim.cb.gold[0]).toBe(goldBefore + TRAITOR_REWARDS.hand_over.gold);
    const gainedTotalXp =
      (sim.hero!.level ?? 1) > lvlBefore || (sim.hero!.xp ?? 0) > xpBefore;
    expect(gainedTotalXp).toBe(true);
    expect(sim.traitorMerc.rewardXp).toBe(TRAITOR_REWARDS.hand_over.xp);
  });

  it('keeps identical sim.hash() across replay and snapshot/restore mid-betrayal', () => {
    const simA = makeAct1BattleSim(2026);
    simA.step();
    slayUnit(simA, 2);
    slayUnit(simA, 3);
    slayUnit(simA, 4);
    expect(simA.traitorMerc.stage).toBe('whisper');

    while (simA.traitorMerc.stage === 'whisper') simA.step();
    expect(simA.traitorMerc.stage).toBe('betrayal');

    const snap = simA.snapshot();
    const hashAtBetrayal = simA.hash();

    const simB = makeAct1BattleSim(2026);
    simB.restore(snap);
    expect(simB.hash()).toBe(hashAtBetrayal);

    while (simA.traitorMerc.stage === 'betrayal') {
      simA.step();
      simB.step();
    }
    expect(simA.traitorMerc.stage).toBe('reckoning');
    expect(simB.hash()).toBe(simA.hash());

    const cmd: Command = { type: 'traitor_choice', choice: 'spare' };
    simA.step([cmd]);
    simB.step([cmd]);
    expect(simA.traitorMerc.stage).toBe('resolved');
    expect(simA.traitorMerc.rewardGold).toBe(TRAITOR_REWARDS.spare.gold);
    expect(simA.traitorMerc.rewardXp).toBe(TRAITOR_REWARDS.spare.xp);
    expect(simB.hash()).toBe(simA.hash());

    // Replay check on a fresh sim using command log
    const simC = makeAct1BattleSim(2026);
    simC.step();
    slayUnit(simC, 2);
    slayUnit(simC, 3);
    slayUnit(simC, 4);
    const remainingTicks = simA.tick - simC.tick;
    const tailLog = simA.log.filter((entry) => entry.tick > simC.tick);
    for (let t = simC.tick + 1; t <= simA.tick; t++) {
      const cmds = tailLog.filter((e) => e.tick === t).map((e) => e.cmd);
      simC.step(cmds);
    }
    expect(remainingTicks).toBeGreaterThan(0);
    expect(simC.hash()).toBe(simA.hash());
  });
});
