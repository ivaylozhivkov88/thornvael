import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Audio cue gate (C-15 / C-16).
 *
 * A map that names a track nobody recorded is silent, and silence is easy to
 * miss. Every `music` / `ambience` cue in the mission and world data, plus the
 * resolver's own fallbacks, must have a file in `public/audio`.
 */

const root = resolve(__dirname, '..');
const audio = new Set(readdirSync(resolve(root, 'public', 'audio')).map((f) => f.replace(/\.[^.]+$/, '')));

const jsonFiles = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name);
    if (e.isDirectory()) return jsonFiles(p);
    return e.name.endsWith('.json') ? [p] : [];
  });

const cues: { file: string; key: string; id: string }[] = [];
for (const file of [...jsonFiles(resolve(root, 'src', 'missions')), ...jsonFiles(resolve(root, 'src', 'worlds'))]) {
  const text = readFileSync(file, 'utf8');
  for (const m of text.matchAll(/"(music|ambience|ambient)"\s*:\s*"([^"]+)"/g)) {
    cues.push({ file, key: m[1], id: m[2] });
  }
}

describe('audio cue gate', () => {
  it('finds the cue fields it is meant to police', () => {
    expect(cues.length).toBeGreaterThan(100);
  });

  it('every map music and ambience cue has a real audio file', () => {
    const missing = cues
      .filter((c) => !audio.has(c.id))
      .map((c) => `${c.file}:${c.key} = ${c.id}`);
    expect([...new Set(missing)].sort()).toEqual([]);
  });

  it('the region-audio fallbacks also resolve', () => {
    const src = readFileSync(resolve(root, 'src', 'region-audio.ts'), 'utf8');
    const defaults = [...src.matchAll(/default(?:Music|Ambience) = '([^']+)'/g)].map((m) => m[1]);
    expect(defaults).toHaveLength(2);
    expect(defaults.filter((d) => !audio.has(d))).toEqual([]);
  });
});
