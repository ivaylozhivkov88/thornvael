import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { DialogueNode } from '../src/dialogue';
import { buildTownDialogue, dialogueNodeView } from '../src/town-dialogue';

const ROOT = resolve(__dirname, '..');
const read = <T>(p: string): T => JSON.parse(readFileSync(resolve(ROOT, p), 'utf8')) as T;

const campaign = read<{ nodes: { id: string; arrival_scene?: { speaker: string; line: string }[] }[] }>(
  'public/data/campaign.json',
);
const nodes = read<DialogueNode[]>('public/data/content/npc-dialogues.json');
const BRAM = { id: 'npc-bram-quartermaster', name: 'Quartermaster Bram', rank: 'Quartermaster' };
const ZAHRA = { id: 'npc-zahra-scholar', name: 'Chronicler Zahra', rank: 'Chronicler' };

describe('T-032 piece 1: Morvessa\'s signet is recognised in Redmarsh', () => {
  it('town-redmarsh plays an arrival scene where Bram, Tull and Zahra notice the ring', () => {
    const scene = campaign.nodes.find((n) => n.id === 'town-redmarsh')?.arrival_scene ?? [];
    expect(scene.length).toBeGreaterThanOrEqual(4);
    const text = scene.map((s) => s.line).join(' ');
    expect(text).toMatch(/ring/i);
    expect(text).toMatch(/Morvessa|foreclosure seal|Border Mint/i);
    expect(scene.map((s) => s.speaker)).toEqual(
      expect.arrayContaining(['npc-bram-quartermaster', 'npc-tull-water-seller', 'npc-zahra-scholar', 'hero']),
    );
  });

  it('Bram and Zahra offer the signet conversation only when hasMorvessaRing is set', () => {
    for (const [npc, nodeId] of [
      [BRAM, 'dlg-bram-signet-ring'],
      [ZAHRA, 'dlg-zahra-signet-ring'],
    ] as const) {
      const entry = nodes.find((n) => n.npc === npc.id && n.node === 'entry_act_1_2')!;
      expect(entry).toBeDefined();
      const choice = entry.choices.find((c) => c.next === nodeId)!;
      expect(choice.requires_flag).toBe('hasMorvessaRing');

      const hidden = dialogueNodeView(entry, {}).choices.map((c) => c.next);
      expect(hidden).not.toContain(nodeId);
      const shown = dialogueNodeView(entry, { hasMorvessaRing: true }).choices.map((c) => c.next);
      expect(shown).toContain(nodeId);

      const target = nodes.find((n) => n.id === nodeId)!;
      expect(target).toBeDefined();
      expect(target.npc).toBe(npc.id);
      expect(target.text).toMatch(/Morvessa|Border Mint|signet|ring/i);
      for (const c of target.choices) {
        if (c.next === 'end') continue;
        expect(nodes.some((n) => n.id === c.next)).toBe(true);
      }
    }
  });

  it('the Redmarsh hub keeps all three speakers wired through buildTownDialogue', () => {
    const speakers = buildTownDialogue({ npcs: [BRAM, ZAHRA], nodes, reputation: 0, flags: { hasMorvessaRing: true } });
    expect(speakers).toHaveLength(2);
    for (const s of speakers) {
      expect(s.greeting.choices.some((c) => (c.next ?? '').includes('signet'))).toBe(true);
    }
  });
});
