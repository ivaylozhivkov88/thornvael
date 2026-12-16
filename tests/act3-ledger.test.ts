import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(__dirname, '..');
const read = <T>(p: string): T => JSON.parse(readFileSync(resolve(ROOT, p), 'utf8')) as T;
const missions = read<Record<string, { ledger_line?: string; codex_note?: string; intro_scene?: { speaker: string; line: string }[] }>>(
  'public/data/content/missions.json',
);
const campaign = read<{ nodes: { id: string; act?: number; kind?: string }[] }>('public/data/campaign.json');
const ACT3 = campaign.nodes
  .filter((n) => n.act === 3 && n.kind === 'mission')
  .map((n) => n.id);

describe('T-034 piece 1: Act III missions carry THE LEDGER lines', () => {
  it('has all twelve Act III missions', () => {
    expect(ACT3).toEqual([
      'm24-pledge-at-oakhaven',
      'm25-cinder-wards',
      'm26-sundered-ranks',
      'm27-field-infirmary',
      'm28-sunken-citadel',
      'm29-hourglass-rescue',
      'm30-starved-bastion',
      'm31-riverlock-crossing',
      'm32-elder-juggernaut',
      'm33-high-stakes-gambit',
      'm34-clashing-banners',
      'm35-burning-harbor',
    ]);
  });

  it('every Act III mission has a ledger line placed before codex_note, with no raw ids', () => {
    for (const id of ACT3) {
      const m = missions[id];
      expect(m, id).toBeDefined();
      expect(m.ledger_line?.length ?? 0, id).toBeGreaterThan(40);
      expect(m.ledger_line, id).not.toMatch(/npc-|field-|z3-|undefined|\bnull\b/i);
      const keys = Object.keys(m);
      if (m.codex_note !== undefined) {
        const li = keys.indexOf('ledger_line');
        const ci = keys.indexOf('codex_note');
        expect(li, `${id} ledger order`).toBeGreaterThanOrEqual(0);
        expect(ci, `${id} codex order`).toBeGreaterThan(li);
      }
    }
  });

  it('intro scenes are non-empty and name at least two speakers', () => {
    for (const id of ACT3) {
      const speakers = new Set((missions[id].intro_scene ?? []).map((s) => s.speaker));
      expect(speakers.size, id).toBeGreaterThanOrEqual(2);
    }
  });
});
