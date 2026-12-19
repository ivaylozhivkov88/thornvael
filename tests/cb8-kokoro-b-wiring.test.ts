import './setup';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { resolveDialogueVoiceClip } from '../src/audio-catalog';
import type { SteppedQuestDef } from '../src/sidequests';
import { SteppedQuestAdapter } from '../src/sidequests-adapter';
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

  it('A clips (493) remain indexed and their files stay intact', () => {
    const aRows = km.rows.filter((r) => r.section.startsWith('A.'));
    expect(aRows).toHaveLength(493);
    const indexed = new Set<string>(VOICE_CLIP_IDS);
    for (const row of aRows) {
      const id = row.file.replace(/\.m4a$/, '');
      expect(indexed.has(id), id).toBe(true);
      const file = resolve(ROOT, 'public/audio/voices', `${id}.m4a`);
      expect(existsSync(file), id).toBe(true);
      expect(statSync(file).size, id).toBeGreaterThan(512);
    }
  });

  it('every B line resolves through resolveDialogueVoiceClip to an existing clip (own or identical-text twin)', () => {
    const indexed = new Set<string>(VOICE_CLIP_IDS);
    for (const row of bRows) {
      const id = row.file.replace(/\.m4a$/, '');
      const got = resolveDialogueVoiceClip(row.speaker, row.text);
      expect(got, `${row.section} ${id}`).toBeTruthy();
      expect(indexed.has(got!), `${id} -> ${got}`).toBe(true);
      const file = resolve(ROOT, 'public/audio/voices', `${got}.m4a`);
      expect(existsSync(file), `${id} -> ${got}`).toBe(true);
      expect(statSync(file).size, `${id} -> ${got}`).toBeGreaterThan(512);
    }
  });

  it('all 103 side-quest briefings/summaries + accept/complete lines resolve to their B.1-B.3 clips in the quest runtime', () => {
    const contentDir = resolve(ROOT, 'public/data/content');
    const quests = ['side-quests.json', 'side-quests-2.json', 'side-quests-3.json', 'side-quests-4.json'].flatMap(
      (f) => JSON.parse(readFileSync(resolve(contentDir, f), 'utf8')) as SteppedQuestDef[],
    );
    expect(quests).toHaveLength(103);
    const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
    const indexed = new Set<string>(VOICE_CLIP_IDS);
    const summaryOnly = quests.filter((q) => !q.briefing && q.summary);
    expect(summaryOnly).toHaveLength(55);
    for (const q of quests) {
      const text = q.briefing ?? q.summary;
      expect(text, q.id).toBeTruthy();
      const id = `sq__${slug(q.id)}__brief`;
      expect(indexed.has(id), id).toBe(true);
      expect(resolveDialogueVoiceClip('Narrator', text!), q.id).toBe(id);
      const adapter = new SteppedQuestAdapter([q]);
      if (Array.isArray(q.steps) && q.steps.length > 0) {
        const talk = adapter.talk(q.giver!);
        expect(talk?.text, q.id).toBe(text);
        expect(adapter.takenQuests()[0]?.briefing, q.id).toBe(text);
      }
      for (const [field, suffix] of [
        ['accept_line', 'accept'],
        ['complete_line', 'complete'],
      ] as const) {
        const line = q[field];
        if (!line) continue;
        const clip = resolveDialogueVoiceClip(q.giver!, line);
        expect(clip, `${q.id} ${field}`).toBeTruthy();
        expect(existsSync(resolve(ROOT, 'public/audio/voices', `${clip}.m4a`)), `${q.id} ${field}`).toBe(true);
        expect(indexed.has(`sq__${slug(q.id)}__${suffix}`), `${q.id} ${suffix}`).toBe(true);
      }
    }
    expect(quests.filter((q) => q.accept_line)).toHaveLength(78);
    expect(quests.filter((q) => q.complete_line)).toHaveLength(78);
  });

  it('all 34 Field Lesson tutorial hints resolve to their B.5 clips', () => {
    const tut = JSON.parse(readFileSync(resolve(ROOT, 'public/data/content/tutorial.json'), 'utf8')) as {
      step: number;
      title: string;
      text: string;
      hint_key: string;
    }[];
    expect(tut).toHaveLength(34);
    const indexed = new Set<string>(VOICE_CLIP_IDS);
    for (const t of tut) {
      const id = `tut_${t.step}_${t.hint_key}`;
      expect(indexed.has(id), id).toBe(true);
      expect(resolveDialogueVoiceClip('Tutorial', `${t.title}. ${t.text}`), id).toBe(id);
    }
  });

  it('all 444 mission-radio lines (start/mid/danger/win/lose/reinforce/low_hp/half_cleared/boss_spawn/boss_low/victory_flavour) resolve to their B.8 clips', () => {
    const contentDir = resolve(ROOT, 'public/data/content');
    const base = JSON.parse(readFileSync(resolve(contentDir, 'mission-radio.json'), 'utf8')) as Record<
      string,
      string | null
    >[];
    const extra = (
      JSON.parse(readFileSync(resolve(contentDir, 'mission-radio-extra.json'), 'utf8')) as {
        radio_extra: Record<string, string | null>[];
      }
    ).radio_extra;
    const indexed = new Set<string>(VOICE_CLIP_IDS);
    let checked = 0;
    const check = (rows: Record<string, string | null>[], keys: string[]) => {
      for (const row of rows) {
        for (const key of keys) {
          const text = row[key];
          if (!text) continue;
          const id = `radio_${row.mission}_${key}`;
          expect(indexed.has(id), id).toBe(true);
          expect(resolveDialogueVoiceClip('Radio dispatch', text), id).toBe(id);
          checked++;
        }
      }
    };
    check(base, ['start', 'mid', 'danger', 'win', 'lose']);
    check(extra, ['reinforce', 'low_hp', 'half_cleared', 'boss_spawn', 'boss_low', 'victory_flavour']);
    expect(checked).toBe(444);
  });
});
