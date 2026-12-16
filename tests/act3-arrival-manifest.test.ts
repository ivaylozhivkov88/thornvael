import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(__dirname, '..');
const read = <T>(p: string): T => JSON.parse(readFileSync(resolve(ROOT, p), 'utf8')) as T;
const missions = read<
  Record<string, { intro_scene?: { speaker: string; line: string }[]; victory_epilogue?: { speaker: string; line: string }[] }>
>('public/data/content/missions.json');

describe('T-034 piece 8: Act III arrival truth and quay manifest finale', () => {
  it('m24 opens with Aldric asking straight and the hero answering the truth', () => {
    const intro = (missions['m24-pledge-at-oakhaven'].intro_scene ?? []).map((s) => `${s.speaker}: ${s.line}`).join('\n');
    expect(intro).toMatch(/tell me straight/i);
    expect(intro).toMatch(/That is the truth of it/i);
    expect(intro).toMatch(/hold the pass/i);
  });

  it('m35 closes with the quay manifest read out on the stones', () => {
    const epi = (missions['m35-burning-harbor'].victory_epilogue ?? []).map((s) => `${s.speaker}: ${s.line}`).join('\n');
    expect(epi).toMatch(/quay manifest/i);
    expect(epi).toMatch(/seed-grain/i);
    expect(epi).toMatch(/already marching east/i);
  });
});
