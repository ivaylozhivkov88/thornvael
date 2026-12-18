import './setup';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { resolveDialogueVoiceClip } from '../src/audio-catalog';
import { VOICE_CLIP_IDS } from '../src/voice-clips';

const ROOT = resolve(__dirname, '..');
const isBClip = (id: string) =>
  id.startsWith('sq__') ||
  id.startsWith('tut_') ||
  id.startsWith('react__') ||
  id.startsWith('townbark__') ||
  id.startsWith('radio_') ||
  (id.startsWith('boss_') && (id.includes('_phase_') || id.includes('_death') || id.includes('_taunt_')));

const km = JSON.parse(readFileSync(resolve(ROOT, 'tools/kokoro-missing-voices.json'), 'utf8')) as {
  rows: { section: string; file: string; speaker: string; text: string }[];
};
const bRows = km.rows.filter((r) => r.section.startsWith('B.'));

describe('CB8: Kokoro B clips are indexed for the runtime', () => {
  it('KM source has exactly 1183 B rows (B.1-B.8)', () => {
    expect(bRows).toHaveLength(1183);
  });

  it('voice index contains every B clip id (1183) and every file exists', () => {
    const indexed = new Set<string>(VOICE_CLIP_IDS);
    expect(VOICE_CLIP_IDS.filter(isBClip)).toHaveLength(1183);
    for (const row of bRows) {
      const id = row.file.replace(/\.m4a$/, '');
      expect(indexed.has(id), id).toBe(true);
      const file = resolve(ROOT, 'public/audio/voices', `${id}.m4a`);
      expect(existsSync(file), id).toBe(true);
      expect(statSync(file).size, id).toBeGreaterThan(512);
    }
  });

  it('representative B lines resolve through resolveDialogueVoiceClip per group', () => {
    const firstOf = (section: string) => bRows.find((r) => r.section === section)!;
    for (const section of ['B.1', 'B.2', 'B.3', 'B.4', 'B.5', 'B.6', 'B.7', 'B.8']) {
      const row = firstOf(section);
      const id = row.file.replace(/\.m4a$/, '');
      expect(resolveDialogueVoiceClip(row.speaker, row.text), `${section} ${id}`).toBe(id);
    }
  });

  it('boss phase/death/taunt lines from boss-dialogue.json resolve to their B clips', () => {
    const bd = JSON.parse(readFileSync(resolve(ROOT, 'public/data/content/boss-dialogue.json'), 'utf8')) as {
      boss: string;
      phase_lines?: string[];
      death_line?: string;
      taunt_class?: Record<string, string>;
    }[];
    let checked = 0;
    const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '_');
    for (const b of bd) {
      (b.phase_lines ?? []).forEach((line, i) => {
        expect(resolveDialogueVoiceClip(b.boss, line), `${b.boss} phase ${i + 1}`).toBe(
          `boss_${slug(b.boss)}_phase_${i + 1}`,
        );
        checked++;
      });
      if (b.death_line) {
        expect(resolveDialogueVoiceClip(b.boss, b.death_line), `${b.boss} death`).toBe(
          `boss_${slug(b.boss)}_death`,
        );
        checked++;
      }
      for (const [cls, line] of Object.entries(b.taunt_class ?? {})) {
        expect(resolveDialogueVoiceClip(b.boss, line), `${b.boss} taunt ${cls}`).toBe(
          `boss_${slug(b.boss)}_taunt_${cls}`,
        );
        checked++;
      }
    }
    expect(checked).toBe(140);
  });
});
