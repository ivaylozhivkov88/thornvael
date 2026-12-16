import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(__dirname, '..');
const read = <T>(p: string): T => JSON.parse(readFileSync(resolve(ROOT, p), 'utf8')) as T;
const missions = read<Record<string, { ledger_line?: string; codex_note?: string; intro_scene?: { speaker: string; line: string }[] }>>(
  'public/data/content/missions.json',
);
const campaign = read<{ nodes: { id: string; act?: number; kind?: string }[] }>('public/data/campaign.json');
const ACT4 = campaign.nodes.filter((n) => n.act === 4 && n.kind === 'mission').map((n) => n.id);

describe('T-035 piece 1: Act IV missions carry THE LEDGER lines', () => {
  it('has all eleven Act IV missions', () => {
    expect(ACT4).toEqual([
      'm36-heartland-march',
      'm37-shattered-beacons',
      'm38-besieged-wall',
      'm39-flight-of-malrik',
      'm40-twofold-assault',
      'm41-gauntlet-of-iron',
      'm42-outer-rampart',
      'm43-three-roads-siege',
      'm44-threshold-choice',
      'm45-crown-of-order',
      'm46-ember-reckoning',
    ]);
  });

  it('every Act IV mission has a ledger line ordered before codex_note, without raw ids', () => {
    for (const id of ACT4) {
      const m = missions[id];
      expect(m, id).toBeDefined();
      expect(m.ledger_line?.length ?? 0, id).toBeGreaterThan(40);
      expect(m.ledger_line, id).not.toMatch(/npc-|field-|z4-|undefined|\bnull\b/i);
      const keys = Object.keys(m);
      if (m.codex_note !== undefined) {
        expect(keys.indexOf('ledger_line'), `${id} ledger order`).toBeGreaterThanOrEqual(0);
        expect(keys.indexOf('codex_note'), `${id} codex order`).toBeGreaterThan(keys.indexOf('ledger_line'));
      }
    }
  });

  it('intro scenes are non-empty with at least two speakers', () => {
    for (const id of ACT4) {
      const speakers = new Set((missions[id].intro_scene ?? []).map((s) => s.speaker));
      expect(speakers.size, id).toBeGreaterThanOrEqual(2);
    }
  });
});
