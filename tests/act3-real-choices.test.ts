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
const IDS = ['m33-high-stakes-gambit', 'm34-clashing-banners', 'm35-burning-harbor'] as const;

function mkSim(count: number, opts: { hidden?: boolean; kinds?: number[]; gold?: number } = {}) {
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
    script: { def: { groups: {} } },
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

describe('T-034 piece 2: Act III gambit/banner/harbor choices are real', () => {
  it('flags, deeds, epilogues, mid timing and ledger lines are all present', () => {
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
      expect(chosenSide(oc, { [oc.flag_a]: true })).toBe('a');
      expect(choiceEpilogue(oc, { [oc.flag_b]: true })).toEqual(oc.epilogue_b);
      expect(missions[id].ledger_line?.length ?? 0, `${id} ledger`).toBeGreaterThan(30);
    }
  });

  it('immediate effects: crypt bullion, Ashen pay chest, powder salvage, gangplank heal', () => {
    const gold = (id: string, side: 'a' | 'b') => {
      const s = mkSim(1, { gold: 100 });
      const res = applyChoiceEffect(s, id, side);
      return { res, gold: s.cb.gold[0] };
    };
    expect(gold('m33-high-stakes-gambit', 'a')).toEqual({ res: { gold: 200, recruited: false }, gold: 300 });
    expect(gold('m33-high-stakes-gambit', 'b')).toEqual({ res: { gold: 0, recruited: false }, gold: 100 });
    expect(gold('m34-clashing-banners', 'a')).toEqual({ res: { gold: 150, recruited: false }, gold: 250 });
    expect(gold('m34-clashing-banners', 'b')).toEqual({ res: { gold: 0, recruited: false }, gold: 100 });
    expect(gold('m35-burning-harbor', 'b')).toEqual({ res: { gold: 180, recruited: false }, gold: 280 });
    const s = mkSim(3);
    s.cb.hp[1] = 4;
    s.cb.hp[2] = 9;
    const res = applyChoiceEffect(s, 'm35-burning-harbor', 'a');
    expect(res.healed).toBe(3);
    expect([...s.cb.hp]).toEqual([60, 60, 60]);
    expect(s.cb.gold[0]).toBe(100);
  });

  it('cross-mission consequences: rested company at m34, quartered archers at m35', () => {
    const rested = mkSim(2);
    rested.cb.hp[1] = 2;
    const r1 = applyMissionStartEffects(rested, 'm34-clashing-banners', { 'm33-bypassed-crypts': true });
    expect(r1.bolstered).toBe(2);
    expect(rested.cb.hpMax[0]).toBe(Math.floor(60 * 1.1));
    expect(rested.cb.hp[1]).toBe(rested.cb.hpMax[1]);
    expect(applyMissionStartEffects(mkSim(1), 'm34-clashing-banners', { 'm33-cracked-crypts': true })).toEqual({ gold: 0, recruited: 0 });

    const bows = mkSim(4, { hidden: true, kinds: [Kind.Hero, Kind.Archer, Kind.Archer, Kind.Warrior] });
    expect(applyMissionStartEffects(bows, 'm35-burning-harbor', { 'm34-quartered-survivors': true })).toEqual({ gold: 0, recruited: 2 });
    expect([...bows.hidden]).toEqual([0, 0, 0, 1]);
    expect(applyMissionStartEffects(mkSim(1), 'm35-burning-harbor', { 'm34-broke-ashen': true })).toEqual({ gold: 0, recruited: 0 });
  });
});
