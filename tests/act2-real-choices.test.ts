import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { OptionalChoice } from '../src/missioncontent';
import { applyChoiceEffect, applyMissionStartEffects, choiceEpilogue, choicePending, chosenSide } from '../src/mission-choice';
import { FLAG_REGISTRY, raisedDeedLines } from '../src/campaign-flags';
import type { Sim } from '../src/sim/sim';
import { Kind } from '../src/sim/combat';

const ROOT = resolve(__dirname, '..');
const read = <T>(p: string): T => JSON.parse(readFileSync(resolve(ROOT, p), 'utf8')) as T;
const missions = read<
  Record<
    string,
    {
      optional_choice?: OptionalChoice;
      ledger_line?: string;
      intro_scene?: { speaker: string; line: string }[];
    }
  >
>('public/data/content/missions.json');

const IDS = [
  'm14-scattered-scouts',
  'm16-wardstone-rupture',
  'm17-mire-convoy',
  'm20-deep-quarry',
  'm22-fleeing-column',
  'm23-fork-of-spears',
] as const;

function mkSim(count: number, opts: { hidden?: boolean; kinds?: number[]; gold?: number; groups?: Record<number, number[]> } = {}) {
  const kinds = opts.kinds ?? Array(count).fill(Kind.Warrior);
  const hidden = opts.hidden ? new Uint8Array(count).fill(1) : new Uint8Array(count);
  if (hidden.length) hidden[0] = 0;
  return {
    hero: { id: 0 },
    towns: [],
    count,
    team: new Uint8Array(count).fill(0),
    hidden,
    stop: () => {},
    tx: new Int32Array(count),
    ty: new Int32Array(count),
    x: new Int32Array(count),
    y: new Int32Array(count),
    script: { def: { groups: opts.groups ?? {} } },
    cb: {
      gold: new Int32Array([opts.gold ?? 100]),
      hp: new Int32Array(count).fill(60),
      hpMax: new Int32Array(count).fill(60),
      kind: new Uint8Array(kinds),
      px: new Int32Array(count),
      py: new Int32Array(count),
      ord: new Uint8Array(count),
      aux: new Int32Array(count).fill(-1),
      tgt: new Int32Array(count).fill(-1),
      recount: () => {},
    },
  } as unknown as Sim;
}

describe('T-013 piece 4: the six Act II field choices are real', () => {
  it('every choice has registered flags, deed lines, branch epilogues and opens mid-mission', () => {
    for (const id of IDS) {
      const oc = missions[id].optional_choice!;
      expect(oc, id).toBeDefined();
      expect(oc.when, id).toBe('mid');
      expect(oc.flag_a, id).toBeTruthy();
      expect(oc.flag_b, id).toBeTruthy();
      for (const flag of [oc.flag_a, oc.flag_b]) {
        expect(FLAG_REGISTRY[flag], flag).toBeDefined();
        expect(raisedDeedLines({ flags: {} }, { flags: { [flag]: true } }), flag).toHaveLength(1);
      }
      expect(oc.epilogue_a?.length, `${id} epilogue_a`).toBeGreaterThan(0);
      expect(oc.epilogue_b?.length, `${id} epilogue_b`).toBeGreaterThan(0);
      expect(choicePending(oc, {})).toBe(true);
      expect(chosenSide(oc, { [oc.flag_b]: true })).toBe('b');
      expect(choiceEpilogue(oc, { [oc.flag_a]: true })).toEqual(oc.epilogue_a);
      expect(choiceEpilogue(oc, {})).toEqual([]);
    }
  });

  it('immediate effects: gold on the chosen sides and full-heal on the medical sides', () => {
    const gold = (id: string, side: 'a' | 'b') => {
      const s = mkSim(1, { gold: 100 });
      const res = applyChoiceEffect(s, id, side);
      return { res, gold: s.cb.gold[0] };
    };
    expect(gold('m14-scattered-scouts', 'a')).toEqual({ res: { gold: 120, recruited: false }, gold: 220 });
    expect(gold('m14-scattered-scouts', 'b')).toEqual({ res: { gold: 0, recruited: false }, gold: 100 });
    expect(gold('m16-wardstone-rupture', 'b')).toEqual({ res: { gold: 120, recruited: false }, gold: 220 });
    expect(gold('m17-mire-convoy', 'b')).toEqual({ res: { gold: 100, recruited: false }, gold: 200 });
    expect(gold('m20-deep-quarry', 'b')).toEqual({ res: { gold: 150, recruited: false }, gold: 250 });
    expect(gold('m22-fleeing-column', 'b')).toEqual({ res: { gold: 120, recruited: false }, gold: 220 });
    expect(gold('m23-fork-of-spears', 'a')).toEqual({ res: { gold: 180, recruited: false }, gold: 280 });

    for (const [id, side] of [
      ['m16-wardstone-rupture', 'a'],
      ['m17-mire-convoy', 'a'],
    ] as const) {
      const s = mkSim(3);
      s.cb.hp[1] = 5;
      s.cb.hp[2] = 1;
      const res = applyChoiceEffect(s, id, side);
      expect(res.healed, `${id} ${side}`).toBe(3);
      expect([...s.cb.hp]).toEqual([60, 60, 60]);
      expect(s.cb.gold[0]).toBe(100);
    }
  });

  it('cross-mission consequences: scouts at m15, miners at m21, weakened garrison at m23, powder at m24', () => {
    const scouts = mkSim(4, { hidden: true, kinds: [Kind.Hero, Kind.Archer, Kind.Archer, Kind.Warrior] });
    expect(applyMissionStartEffects(scouts, 'm15-outpost-palisade', { 'm14-storm-withdrawal': true })).toEqual({ gold: 0, recruited: 2 });
    expect([...scouts.hidden]).toEqual([0, 0, 0, 1]);
    expect(applyMissionStartEffects(mkSim(1), 'm15-outpost-palisade', {})).toEqual({ gold: 0, recruited: 0 });

    const miners = mkSim(4, { hidden: true, kinds: [Kind.Hero, Kind.Warrior, Kind.Warrior, Kind.Archer] });
    expect(applyMissionStartEffects(miners, 'm21-lean-garrison', { 'm20-drafted-miners': true })).toEqual({ gold: 0, recruited: 2 });
    expect([...miners.hidden]).toEqual([0, 0, 0, 1]);

    const fork = mkSim(3, { groups: { 1013: [1, 2] } });
    expect(fork.cb.hpMax[1]).toBe(60);
    const wedge = applyMissionStartEffects(fork, 'm23-fork-of-spears', { 'm22-spared-officer': true });
    expect(wedge.weakened).toBe(2);
    expect(fork.cb.hpMax[1]).toBe(Math.floor(60 * 0.9));
    expect(applyMissionStartEffects(mkSim(1), 'm23-fork-of-spears', { 'm22-executed-officer': true })).toEqual({ gold: 0, recruited: 0 });

    const coast = mkSim(2);
    coast.cb.hp[1] = 3;
    const powder = applyMissionStartEffects(coast, 'm24-pledge-at-oakhaven', { 'm23-defused-powder': true });
    expect(powder.bolstered).toBe(2);
    expect(coast.cb.hpMax[0]).toBe(Math.floor(60 * 1.1));
    expect(coast.cb.hp[1]).toBe(coast.cb.hpMax[1]);
    expect(applyMissionStartEffects(mkSim(1), 'm24-pledge-at-oakhaven', {})).toEqual({ gold: 0, recruited: 0 });
  });

  it('every Act II mission with a choice now carries flags and a ledger line', () => {
    for (const id of IDS) {
      expect(missions[id].ledger_line?.length ?? 0, id).toBeGreaterThan(30);
    }
    // m44-threshold-choice is the Act IV branch choice handled by completeNode(branch), not an optional field choice.
    for (const [id, m] of Object.entries(missions)) {
      if (!/^m(0[1-9]|1[0-9]|2[0-3])(-|$)/.test(id)) continue;
      if (m.optional_choice) expect(m.optional_choice.flag_a, `choice without flags: ${id}`).toBeTruthy();
    }
  });
});
