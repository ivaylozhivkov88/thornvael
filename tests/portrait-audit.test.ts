import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { portraitKeyForSpeaker } from '../src/missionui';

const ROOT = resolve(import.meta.dirname, '..');
const TOWNART = resolve(ROOT, 'public/townart');

function portraitExists(key: string): boolean {
  const file = key.includes('.') ? key : `${key}.jpg`;
  return existsSync(resolve(TOWNART, file));
}

function collectJsonSpeakers(file: string): string[] {
  const data = JSON.parse(readFileSync(resolve(ROOT, file), 'utf8'));
  const found = new Set<string>();
  const walk = (node: unknown): void => {
    if (Array.isArray(node)) {
      for (const item of node) walk(item);
    } else if (node && typeof node === 'object') {
      const rec = node as Record<string, unknown>;
      if (typeof rec.npc === 'string' && rec.npc) found.add(rec.npc);
      if (typeof rec.speaker === 'string' && rec.speaker) found.add(rec.speaker);
      for (const v of Object.values(rec)) walk(v);
    }
  };
  walk(data);
  return [...found].sort();
}

describe('portrait audit (no broken, old, or raw SVG fallback portraits)', () => {
  it('resolves every npc-dialogues.json speaker to an existing painted file', () => {
    const speakers = collectJsonSpeakers('public/data/content/npc-dialogues.json');
    expect(speakers.length).toBeGreaterThanOrEqual(30);
    const missing = speakers.filter((s) => !portraitExists(portraitKeyForSpeaker(s)));
    expect(missing).toEqual([]);
  });

  it('resolves every missions.json and cutscenes.json speaker to an existing painted file', () => {
    const speakers = new Set([
      ...collectJsonSpeakers('public/data/content/missions.json'),
      ...collectJsonSpeakers('public/data/content/cutscenes.json'),
    ]);
    expect(speakers.size).toBeGreaterThanOrEqual(30);
    const missing = [...speakers]
      .sort()
      .filter((s) => !portraitExists(portraitKeyForSpeaker(s)));
    expect(missing).toEqual([]);
  });

  it('resolves all named, boss, and special speakers to existing dedicated painted files', () => {
    const cases: Array<[string, string]> = [
      ['marlow', 'portraits/npc-marlow-reeve'],
      ['npc-marlow-reeve', 'portraits/npc-marlow-reeve'],
      ['npc-dunstan-innkeeper', 'portraits/npc-dunstan-innkeeper'],
      ['npc-edda-miller', 'portraits/npc-edda-miller'],
      ['npc-vaelen-arcanist', 'portraits/npc-vaelen-arcanist'],
      ['npc-hale-sapper', 'portraits/npc-siege-sapper'],
      ['bren', 'portraits/npc-ash-scout'],
      ['corin', 'portraits/npc-dunstan-innkeeper'],
      ['groktar', 'mon/gnoll'],
      ['orlen', 'portraits/merc-parish-sexton'],
      ['sabik', 'portraits/npc-alkali-drover'],
      ['quillon', 'portraits/npc-disgraced-scribe'],
      ['veyra', 'portraits/npc-harbor-firewarden'],
      ['kael', 'portraits/npc-ash-scout'],
      ['vaelen', 'portraits/npc-vaelen-arcanist'],
      ['korvus', 'mon/lord-captain-korvus'],
      ['malrik', 'mon/arch-mage-malrik'],
      ['juggernaut', 'mon/elder-juggernaut'],
      ['vorak', 'mon/ember-overlord-vorak'],
      ['Ashkarath', 'frame-ashkarath'],
      ['korrath', 'mon/arch-warden-korrath'],
      ['cache', 'portraits/npc-border-peddler'],
      ['shrine', 'portraits/npc-wardstone-surveyor'],
    ];
    for (const [speaker, expected] of cases) {
      const key = portraitKeyForSpeaker(speaker);
      expect(key, `speaker=${speaker}`).toBe(expected);
      expect(portraitExists(key), `missing file for ${speaker} -> ${key}`).toBe(true);
    }
  });

  it('has zero missing literal paintedPortrait() targets in missionui.ts and townui.ts', () => {
    const missing: string[] = [];
    for (const rel of ['src/missionui.ts', 'src/townui.ts']) {
      const src = readFileSync(resolve(ROOT, rel), 'utf8');
      for (const m of src.matchAll(/paintedPortrait\(\s*['"]([^'"]+)['"]/g)) {
        if (!portraitExists(m[1])) missing.push(`${rel}: ${m[1]}`);
      }
    }
    expect(missing).toEqual([]);
  });

  it('has zero direct raw portrait SVG returns without paintedPortrait() in missionui.ts', () => {
    const src = readFileSync(resolve(ROOT, 'src/missionui.ts'), 'utf8');
    const rawReturns = [...src.matchAll(/portraitSvg:\s*get\w*PortraitSvg\(\)/g)].map((m) => m[0]);
    expect(rawReturns).toEqual([]);
  });
});
