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
const missions = read<Record<string, { optional_choice?: OptionalChoice; ledger_line?: string }>>(
  'public/data/content/missions.json',
);
const IDS = [
  'm39-flight-of-malrik',
  'm40-twofold-assault',
  'm43-three-roads-siege',
  'm45-crown-of-order',
  'm46-ember-reckoning',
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

describe('T-035 piece 2: Act IV Malrik, crags, crossroads, Order and Ember choices are real', () => {
  it('flags, deeds, epilogues, mid timing and ledger lines are all present', () => {
    for (const id of IDS) {
      const oc = missions[id].optional_choice!;
      expect(oc, id).toBeDefined();
      expect(oc.when, id).toBe('mid');
      expect(oc.flag_a, id).toBeTruthy();
      expect(oc.flag_b, id).toBeTruthy();
      for (const flag of [oc.flag_a, oc.flag_b]) {
        expect(FLAG_REGISTRY[flag], flag).toBeDefined();
        expect(FLAG_REGISTRY[flag].act, flag).toBe(4);
        expect(raisedDeedLines({ flags: {} }, { flags: { [flag]: true } }), flag).toHaveLength(1);
      }
      expect(oc.epilogue_a?.length, `${id} epilogue_a`).toBeGreaterThan(0);
      expect(oc.epilogue_b?.length, `${id} epilogue_b`).toBeGreaterThan(0);
      expect(choicePending(oc, {})).toBe(true);
      expect(chosenSide(oc, { [oc.flag_a]: true })).toBe('a');
      expect(choiceEpilogue(oc, { [oc.flag_b]: true })).toEqual(oc.epilogue_b);
      expect(missions[id].ledger_line?.length ?? 0, `${id} ledger`).toBeGreaterThan(30);
    }
  });

  it('immediate effects: Malrik purse, west crag grain, staging chests, Order tithes, Ember hoard, heals', () => {
    const gold = (id: string, side: 'a' | 'b') => {
      const s = mkSim(1, { gold: 100 });
      const res = applyChoiceEffect(s, id, side);
      return { res, gold: s.cb.gold[0] };
    };
    expect(gold('m39-flight-of-malrik', 'b')).toEqual({ res: { gold: 160, recruited: false }, gold: 260 });
    expect(gold('m39-flight-of-malrik', 'a')).toEqual({ res: { gold: 0, recruited: false }, gold: 100 });
    expect(gold('m40-twofold-assault', 'a')).toEqual({ res: { gold: 140, recruited: false }, gold: 240 });
    expect(gold('m40-twofold-assault', 'b')).toEqual({ res: { gold: 0, recruited: false }, gold: 100 });
    expect(gold('m43-three-roads-siege', 'a')).toEqual({ res: { gold: 160, recruited: false }, gold: 260 });
    expect(gold('m43-three-roads-siege', 'b')).toEqual({ res: { gold: 0, recruited: false }, gold: 100 });
    expect(gold('m45-crown-of-order', 'b')).toEqual({ res: { gold: 200, recruited: false }, gold: 300 });
    expect(gold('m46-ember-reckoning', 'b')).toEqual({ res: { gold: 200, recruited: false }, gold: 300 });
    for (const id of ['m45-crown-of-order', 'm46-ember-reckoning'] as const) {
      const s = mkSim(3);
      s.cb.hp[1] = 5;
      s.cb.hp[2] = 12;
      const res = applyChoiceEffect(s, id, 'a');
      expect(res.healed, id).toBe(3);
      expect([...s.cb.hp], id).toEqual([60, 60, 60]);
    }
  });

  it('cross-mission consequences: weakened East Crag at m40, rested line at m41 and m44', () => {
    const crag = mkSim(3, { groups: { 1006: [1, 2] } });
    const r1 = applyMissionStartEffects(crag, 'm40-twofold-assault', { 'm39-took-malrik-alive': true });
    expect(r1.weakened).toBe(2);
    expect([crag.cb.hpMax[1], crag.cb.hpMax[2]]).toEqual([54, 54]);
    expect(crag.cb.hpMax[0]).toBe(60);
    expect(applyMissionStartEffects(mkSim(1), 'm40-twofold-assault', { 'm39-ran-down-malrik': true })).toEqual({
      gold: 0,
      recruited: 0,
    });

    for (const [node, flag] of [
      ['m41-gauntlet-of-iron', 'm40-east-crag-conscripts'],
      ['m44-threshold-choice', 'm43-held-crossroads'],
    ] as const) {
      const s = mkSim(2);
      s.cb.hp[1] = 3;
      const r = applyMissionStartEffects(s, node, { [flag]: true });
      expect(r.bolstered, node).toBe(2);
      expect(s.cb.hpMax[0], node).toBe(Math.floor(60 * 1.1));
      expect(s.cb.hp[1], node).toBe(s.cb.hpMax[1]);
    }
    expect(applyMissionStartEffects(mkSim(1), 'm44-threshold-choice', { 'm43-struck-staging-reserve': true })).toEqual({
      gold: 0,
      recruited: 0,
    });
  });
});
