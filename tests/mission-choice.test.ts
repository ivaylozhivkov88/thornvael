import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { OptionalChoice } from '../src/missioncontent';
import { applyChoiceEffect, choiceEpilogue, choicePending, chosenSide } from '../src/mission-choice';
import { FLAG_REGISTRY, raisedDeedLines } from '../src/campaign-flags';
import type { Sim } from '../src/sim/sim';
import { Kind } from '../src/sim/combat';

const ROOT = resolve(__dirname, '..');
const read = <T>(p: string): T => JSON.parse(readFileSync(resolve(ROOT, p), 'utf8')) as T;

const missions = read<Record<string, { ledger_line?: string; optional_choice?: OptionalChoice }>>(
  'public/data/content/missions.json',
);
const texts = read<{ mission_id: string; briefing?: string }[]>('public/data/content/mission-texts.json');
const campaign = read<{ nodes: { id: string; arrival_scene?: { speaker: string; line: string }[] }[] }>(
  'public/data/campaign.json',
);
const dialogues = read<
  { id: string; npc: string; node: string; choices: { label: string; next: string; requires_flag?: string }[] }[]
>('public/data/content/npc-dialogues.json');

describe('T-027 optional field choices (m01/m02, Thornwick)', () => {
  const m01 = missions['m01-blood-at-the-ford'].optional_choice!;
  const m02 = missions['m02-whispers-in-the-fen'].optional_choice!;

  it('every choice side carries a registered campaign flag and a deed line', () => {
    for (const oc of [m01, m02]) {
      expect(FLAG_REGISTRY[oc.flag_a]).toBeDefined();
      expect(FLAG_REGISTRY[oc.flag_b]).toBeDefined();
      const before = { flags: {} };
      const after = { flags: { [oc.flag_a]: true } };
      expect(raisedDeedLines(before, after)).toHaveLength(1);
    }
  });

  it('choice helpers resolve the pending state, chosen side and branch epilogue', () => {
    expect(choicePending(m01, {})).toBe(true);
    expect(choicePending(m01, { [m01.flag_a]: true })).toBe(false);
    expect(chosenSide(m01, {})).toBeNull();
    expect(chosenSide(m01, { [m01.flag_a]: true })).toBe('a');
    expect(choiceEpilogue(m01, { [m01.flag_b]: true })).toEqual(m01.epilogue_b);
    expect(choiceEpilogue(m01, { [m01.flag_a]: true })).toEqual(m01.epilogue_a);
    expect(choiceEpilogue(m01, {})).toEqual([]);
    // m02 opens mid-mission, m01 right after the opening briefing
    expect(m01.when).toBe('start');
    expect(m02.when).toBe('mid');
  });

  it('m01 choice effects move gold and reveal the veteran spearman when the field allows', () => {
    const mkSim = () =>
      ({
        hero: { id: 0 },
        towns: [],
        count: 3,
        team: new Uint8Array([0, 0, 1]),
        hidden: new Uint8Array([0, 1, 0]),
        stop: () => {},
        tx: new Int32Array(3),
        ty: new Int32Array(3),
        x: new Int32Array(3),
        y: new Int32Array(3),
        cb: {
          gold: new Int32Array([100]),
          hp: new Int32Array([60, 60, 40]),
          hpMax: new Int32Array([60, 60, 40]),
          kind: new Uint8Array([Kind.Hero, Kind.Warrior, Kind.Gnoll]),
          px: new Int32Array(3),
          py: new Int32Array(3),
          ord: new Uint8Array(3),
          aux: new Int32Array(3).fill(-1),
          tgt: new Int32Array(3).fill(-1),
          recount: () => {},
        },
      }) as unknown as Sim;

    const rescued = mkSim();
    const a = applyChoiceEffect(rescued, 'm01-blood-at-the-ford', 'a');
    expect(a.gold).toBe(-40);
    expect(rescued.cb.gold[0]).toBe(60);
    expect(a.recruited).toBe(true);
    expect(rescued.hidden[1]).toBe(0);

    const took = mkSim();
    const b = applyChoiceEffect(took, 'm01-blood-at-the-ford', 'b');
    expect(b).toEqual({ gold: 120, recruited: false });
    expect(took.cb.gold[0]).toBe(220);

    const poor = mkSim();
    poor.cb.gold[0] = 10;
    applyChoiceEffect(poor, 'm01-blood-at-the-ford', 'a');
    expect(poor.cb.gold[0]).toBe(0);
  });

  it('m01 debrief opens with THE LEDGER and the briefing promises only real objectives', () => {
    expect(missions['m01-blood-at-the-ford'].ledger_line?.length).toBeGreaterThan(20);
    const briefing = texts.find((t) => t.mission_id === 'm01-blood-at-the-ford')!.briefing!;
    expect(briefing).not.toMatch(/pull Fenwick's tax strongbox/i);
    expect(briefing).toContain("Grok'tar");
  });

  it('Thornwick has a one-time arrival scene and flag-gated town dialogue remembers m01', () => {
    const town = campaign.nodes.find((n) => n.id === 'town-thornwick')!;
    expect(town.arrival_scene?.map((s) => s.speaker)).toEqual([
      'npc-fenwick-ferryman',
      'npc-garrick-captain',
      'hero',
    ]);
    const garrick = dialogues.find((d) => d.id === 'dlg-garrick-entry-act-1-2')!;
    expect(garrick.choices.filter((c) => c.requires_flag === 'm01-rescued-watchman')).toHaveLength(1);
    expect(garrick.choices.filter((c) => c.requires_flag === 'm01-took-strongbox')).toHaveLength(1);
    const marta = dialogues.find((d) => d.id === 'dlg-marta-entry-act-1-2')!;
    expect(marta.choices.filter((c) => c.requires_flag === 'm02-treated-bren')).toHaveLength(1);
    expect(marta.choices.filter((c) => c.requires_flag === 'm02-forced-march')).toHaveLength(1);
  });
});
