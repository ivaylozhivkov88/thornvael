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
  Record<string, { ledger_line?: string; optional_choice?: OptionalChoice; intro_scene?: { speaker: string; line: string }[] }>
>('public/data/content/missions.json');
const texts = read<{ mission_id: string; briefing?: string; debrief_win?: string; debrief_loss?: string }[]>(
  'public/data/content/mission-texts.json',
);
const campaign = read<{ nodes: { id: string; arrival_scene?: { speaker: string; line: string }[] }[] }>(
  'public/data/campaign.json',
);
const radio = read<{ radio_extra: { mission: string; boss_spawn?: string | null; boss_low?: string | null; victory_flavour?: string }[] }>(
  'public/data/content/mission-radio-extra.json',
);
const m05Map = read<{ text: Record<string, string> }>('src/missions/m05-lantern-passage.map.json');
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

describe('T-028 batch 2 field choices (m03-m06)', () => {
  const m03 = missions['m03-nightfall-at-ravenwatch'];
  const m04 = missions['m04-the-sunken-sanctum'];
  const m05 = missions['m05-lantern-passage'];
  const m06 = missions['m06-greywood-supply'];

  it('m03 opens a night scene with Garrick, Bren, the hero and THE LEDGER; every debrief opens with THE LEDGER', () => {
    const speakers = m03.intro_scene?.map((s) => s.speaker) ?? [];
    for (const s of ['npc-garrick-captain', 'field-scout-bren', 'hero', 'the-ledger']) expect(speakers).toContain(s);
    for (const m of [m03, m04, m05, m06]) expect(m.ledger_line?.length).toBeGreaterThan(20);
  });

  it('m04/m05/m06 choices carry registered flags, deeds and branch epilogues', () => {
    for (const m of [m04, m05, m06]) {
      const oc = m.optional_choice!;
      expect(oc).toBeDefined();
      for (const flag of [oc.flag_a, oc.flag_b]) {
        expect(FLAG_REGISTRY[flag]).toBeDefined();
        expect(raisedDeedLines({ flags: {} }, { flags: { [flag]: true } })).toHaveLength(1);
      }
      expect(oc.epilogue_a?.length).toBeGreaterThan(0);
      expect(oc.epilogue_b?.length).toBeGreaterThan(0);
      expect(choicePending(oc, {})).toBe(true);
      expect(chosenSide(oc, { [oc.flag_b]: true })).toBe('b');
      expect(choiceEpilogue(oc, { [oc.flag_a]: true })).toEqual(oc.epilogue_a);
    }
    expect(m05.optional_choice?.when).toBe('mid');
    expect(m06.optional_choice?.when).toBe('mid');
  });

  it('m04 drowned grimoire pays 200 gold and m06 saved iron pays 120 gold', () => {
    const mkSim = (gold = 0) =>
      ({
        hero: { id: 0 },
        towns: [],
        count: 1,
        team: new Uint8Array([0]),
        hidden: new Uint8Array([0]),
        stop: () => {},
        tx: new Int32Array(1),
        ty: new Int32Array(1),
        x: new Int32Array(1),
        y: new Int32Array(1),
        cb: {
          gold: new Int32Array([gold]),
          hp: new Int32Array([60]),
          hpMax: new Int32Array([60]),
          kind: new Uint8Array([Kind.Hero]),
          px: new Int32Array(1),
          py: new Int32Array(1),
          ord: new Uint8Array(1),
          aux: new Int32Array(1).fill(-1),
          tgt: new Int32Array(1).fill(-1),
          recount: () => {},
        },
      }) as unknown as Sim;
    const s4 = mkSim(50);
    expect(applyChoiceEffect(s4, 'm04-the-sunken-sanctum', 'b')).toEqual({ gold: 200, recruited: false });
    expect(s4.cb.gold[0]).toBe(250);
    expect(applyChoiceEffect(s4, 'm04-the-sunken-sanctum', 'a')).toEqual({ gold: 0, recruited: false });
    const s6 = mkSim(0);
    expect(applyChoiceEffect(s6, 'm06-greywood-supply', 'a')).toEqual({ gold: 120, recruited: false });
    expect(s6.cb.gold[0]).toBe(120);
    expect(applyChoiceEffect(s6, 'm06-greywood-supply', 'b')).toEqual({ gold: 0, recruited: false });
  });

  it('m05 beacon choice changes the start of m06 (two highland archers or +120 gold)', () => {
    const mkSim = () =>
      ({
        hero: { id: 0 },
        towns: [],
        count: 4,
        team: new Uint8Array([0, 0, 0, 0]),
        hidden: new Uint8Array([0, 1, 1, 1]),
        stop: () => {},
        tx: new Int32Array(4),
        ty: new Int32Array(4),
        x: new Int32Array(4),
        y: new Int32Array(4),
        cb: {
          gold: new Int32Array([0]),
          hp: new Int32Array([60, 40, 40, 40]),
          hpMax: new Int32Array([60, 40, 40, 40]),
          kind: new Uint8Array([Kind.Hero, Kind.Archer, Kind.Archer, Kind.Archer]),
          px: new Int32Array(4),
          py: new Int32Array(4),
          ord: new Uint8Array(4),
          aux: new Int32Array(4).fill(-1),
          tgt: new Int32Array(4).fill(-1),
          recount: () => {},
        },
      }) as unknown as Sim;
    const lit = mkSim();
    expect(applyMissionStartEffects(lit, 'm06-greywood-supply', { 'm05-lit-beacon': true })).toEqual({ gold: 0, recruited: 2 });
    expect([...lit.hidden]).toEqual([0, 0, 0, 1]);
    expect(lit.cb.gold[0]).toBe(0);
    const dark = mkSim();
    expect(applyMissionStartEffects(dark, 'm06-greywood-supply', { 'm05-kept-beacon-dark': true })).toEqual({ gold: 120, recruited: 0 });
    expect(dark.cb.gold[0]).toBe(120);
    expect([...dark.hidden]).toEqual([0, 1, 1, 1]);
    const none = mkSim();
    expect(applyMissionStartEffects(none, 'm06-greywood-supply', {})).toEqual({ gold: 0, recruited: 0 });
  });

  it('campaign briefings/debriefs follow canonical mission texts for m03-m06 and flag-gated town lines exist', () => {
    for (const id of ['m03-nightfall-at-ravenwatch', 'm04-the-sunken-sanctum', 'm05-lantern-passage', 'm06-greywood-supply']) {
      const t = texts.find((x) => x.mission_id === id) as { briefing: string; debrief_win: string; debrief_loss: string };
      expect(t).toBeDefined();
      const n = campaign.nodes.find((x) => x.id === id) as unknown as { briefing: string; result: { win: string; lose: string } };
      expect(n.briefing).toBe(t.briefing);
      expect(n.result.win.startsWith(t.debrief_win)).toBe(true);
      expect(n.result.lose).toBe(t.debrief_loss);
    }
    const hobb = dialogues.find((d) => d.id === 'dlg-hobb-entry-act-1-2')!;
    expect(hobb.choices.filter((c) => c.requires_flag === 'm06-saved-iron')).toHaveLength(1);
    expect(hobb.choices.filter((c) => c.requires_flag === 'm06-burned-iron')).toHaveLength(1);
    const garrick = dialogues.find((d) => d.id === 'dlg-garrick-entry-act-1-2')!;
    expect(garrick.choices.filter((c) => c.requires_flag === 'm05-lit-beacon')).toHaveLength(1);
    expect(garrick.choices.filter((c) => c.requires_flag === 'm05-kept-beacon-dark')).toHaveLength(1);
  });

  it('m04 boss radio names Mordred, m05 victory flavour fits either beacon choice, and the Warden is a man in map text', () => {
    const m04r = radio.radio_extra.find((x) => x.mission === 'm04')!;
    expect(m04r.boss_spawn).toMatch(/Mordred/);
    expect(m04r.boss_spawn).not.toMatch(/Briarmaw/);
    expect(m04r.boss_low).toMatch(/Mordred/);
    const m05r = radio.radio_extra.find((x) => x.mission === 'm05')!;
    expect(m05r.victory_flavour).not.toMatch(/beacon burns/i);
    expect(m05Map.text['msg.4']).not.toMatch(/shatters/i);
    expect(m05Map.text['msg.4']).toMatch(/falls upon the rock floor/i);
  });
});
