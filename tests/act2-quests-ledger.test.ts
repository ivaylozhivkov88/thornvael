import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(__dirname, '..');
const read = <T>(p: string): T => JSON.parse(readFileSync(resolve(ROOT, p), 'utf8')) as T;
const quests = read<{ id: string; steps: { id: string; journal: string }[]; title: string }[]>(
  'src/data/act2/quests.json',
);

describe('T-032 piece 3: Act II quest list without duplicates, ledger journals', () => {
  it('drops the 14 duplicate side quests (sq2-07..sq2-20) and keeps the 12 unique contracts', () => {
    expect(quests.map((q) => q.id)).toEqual([
      'mq2-01-corduroy-convoy',
      'mq2-02-twin-passes',
      'mq2-03-quartz-wardstones',
      'mq2-04-quarry-revolt',
      'mq2-05-fork-of-spears',
      'mq2-06-dry-cisterns',
      'sq2-01-skulls-ochre-ditch',
      'sq2-02-four-faced-milestone',
      'sq2-03-saelen-cauldron',
      'sq2-04-redrock-probate',
      'sq2-05-bronze-sluice',
      'sq2-06-stockade-pitch',
    ]);
  });

  it('mq2 givers speak in the missions behind their contracts (Durn in m17, Gorin in m20)', () => {
    const missions = read<Record<string, { intro_scene: { speaker: string; line: string }[] }>>(
      'public/data/content/missions.json',
    );
    expect(missions['m17-mire-convoy'].intro_scene.some((s) => s.speaker === 'npc-durn-wagonmaster')).toBe(true);
    expect(missions['m20-deep-quarry'].intro_scene.some((s) => s.speaker === 'npc-gorin-miner')).toBe(true);
    // Every mq2 giver speaks somewhere in the campaign mission content.
    const all = Object.values(missions)
      .flatMap((x) => x.intro_scene ?? [])
      .map((s) => s.speaker);
    for (const giver of [
      'npc-durn-wagonmaster',
      'npc-bram-quartermaster',
      'npc-zahra-scholar',
      'npc-gorin-miner',
    ]) {
      expect(all, giver).toContain(giver);
    }
  });

  it('Commander Vorn speaks in m22 and every Act II mission carries a THE LEDGER line', () => {
    const missions = read<
      Record<string, { intro_scene: { speaker: string; line: string }[]; victory_epilogue?: { speaker: string; line: string }[]; ledger_line?: string }>
    >('public/data/content/missions.json');
    const m22 = missions['m22-fleeing-column'];
    expect(m22.intro_scene.some((s) => s.speaker === 'commander-vorn')).toBe(true);
    expect((m22.victory_epilogue ?? []).some((s) => s.speaker === 'commander-vorn')).toBe(true);
    for (const id of [
      'm12-redmarsh-border',
      'm13-twin-passes',
      'm14-scattered-scouts',
      'm15-outpost-palisade',
      'm16-wardstone-rupture',
      'm17-mire-convoy',
      'm18-granary-raid',
      'm19-hexer-capture',
      'm20-deep-quarry',
      'm21-lean-garrison',
      'm22-fleeing-column',
      'm23-fork-of-spears',
    ]) {
      expect(missions[id].ledger_line?.length ?? 0, id).toBeGreaterThan(30);
    }
  });

  it('every journal is first-person ledger prose without raw ids or template filler', () => {
    const banned = /npc-|z2-|regarding|Completed field objective|Reported back|sq2-|mq2-/i;
    for (const q of quests) {
      for (const s of q.steps) {
        expect(s.journal.length, `${q.id}.${s.id}`).toBeGreaterThan(40);
        expect(s.journal, `${q.id}.${s.id}`).not.toMatch(banned);
        expect(s.journal, `${q.id}.${s.id}`).toMatch(/\b(I|my|me|We|we|our|ours|us)\b/);
      }
    }
  });
});
