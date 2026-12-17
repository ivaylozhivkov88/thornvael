import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  ALL_ON_DEMAND_SFX_IDS,
  MAIN_THEME,
  MUSIC_BATTLE,
  MUSIC_BOSS,
  MUSIC_ENDINGS,
  MUSIC_EXPLORE,
  MUSIC_HUBS,
  MUSIC_MENU,
  MUSIC_OUTCOME,
  MUSIC_SKIRMISH,
  WAVE2_MUSIC_TRACKS,
  WAVE2_SFX_IDS,
  getMusicForSkirmish,
} from '../src/audio-catalog';
import { VOICE_CLIP_IDS } from '../src/voice-clips';

/**
 * Q31: every catalogued sound has a file and a path to the speakers.
 *  - Music ids and on-demand SFX ids resolve to public/audio/<id>.m4a
 *    (the loadBuffer URL scheme in audio.ts); voice clips to audio/voices/.
 *  - Core SFX_NAMES are resolvable: either a decoded buffer file exists or
 *    play() has a synthesized fallback for the name (hit_/death/step_/…).
 *  - Skirmish biome music is actually wired in main.ts (setSkirmishMusic was
 *    exported but never called before Q31).
 */

const ROOT = resolve(__dirname, '..');
const audioFile = (id: string): string => resolve(ROOT, 'public/audio', `${id}.m4a`);

function flattenStrings(v: unknown, out: string[] = []): string[] {
  if (typeof v === 'string') out.push(v);
  else if (Array.isArray(v)) for (const x of v) flattenStrings(x, out);
  else if (v && typeof v === 'object') for (const x of Object.values(v)) flattenStrings(x, out);
  return out;
}

describe('Q31: audio catalog files exist and resolve', () => {
  it('every music track id has public/audio/<id>.m4a', () => {
    const ids = new Set<string>([
      ...flattenStrings(MUSIC_MENU),
      ...flattenStrings(MUSIC_HUBS),
      ...flattenStrings(MUSIC_EXPLORE),
      ...flattenStrings(MUSIC_BATTLE),
      ...flattenStrings(MUSIC_BOSS),
      ...flattenStrings(MUSIC_SKIRMISH),
      ...flattenStrings(MUSIC_OUTCOME),
      ...flattenStrings(MUSIC_ENDINGS),
      MAIN_THEME.id,
      ...WAVE2_MUSIC_TRACKS.map((t) => t.id),
    ]);
    const missing = [...ids].filter((id) => !existsSync(audioFile(id)));
    expect(missing).toEqual([]);
    expect(ids.size).toBeGreaterThan(20);
  });

  it('every on-demand and wave-2 SFX id has a file', () => {
    const ids = new Set([...ALL_ON_DEMAND_SFX_IDS, ...WAVE2_SFX_IDS]);
    const missing = [...ids].filter((id) => !existsSync(audioFile(id)));
    expect(missing).toEqual([]);
    expect(ids.size).toBeGreaterThan(50);
  });

  it('every voice clip id has public/audio/voices/<id>.m4a', () => {
    const missing = VOICE_CLIP_IDS.filter((id) => !existsSync(resolve(ROOT, 'public/audio/voices', `${id}.m4a`)));
    expect(missing).toEqual([]);
    expect(VOICE_CLIP_IDS.length).toBeGreaterThan(20);
  });

  it('every core SFX name resolves (file or synthesized fallback in play())', () => {
    const audioTs = readFileSync(resolve(ROOT, 'src/audio.ts'), 'utf8');
    const block = audioTs.match(/const SFX_NAMES = \[([\s\S]*?)\];/)?.[1] ?? '';
    const names = [...block.matchAll(/'([^']+)'/g)].map((m) => m[1]).filter((n) => n !== 'SHOP_ENTRY_CUE');
    names.push('ledger_latch_01'); // SHOP_ENTRY_CUE value
    const fallback = (n: string): boolean =>
      n === 'block' || n === 'flesh_hit' || n === 'pickup_gold' || n === 'monster_death' || n === 'potion_gulp' ||
      n.startsWith('hit_') || n.startsWith('death') || n.startsWith('step') || n.startsWith('shield_block') || n.startsWith('potion_drink');
    // loadBuffer aliases 'bow' → 'yew_release_01' (audio.ts), so its file is the alias target.
    const fileFor = (n: string): string => audioFile(n === 'bow' ? 'yew_release_01' : n);
    const unresolvable = names.filter((n) => !existsSync(fileFor(n)) && !fallback(n));
    expect(unresolvable).toEqual([]);
    expect(names.length).toBeGreaterThan(50);
  });

  it('skirmish biome selection maps the five arena biomes (fallback forest)', () => {
    for (const key of ['forest', 'marsh', 'desert', 'crypt', 'volcanic'] as const) {
      expect(getMusicForSkirmish(key)).toBe(MUSIC_SKIRMISH[key]);
    }
    expect(getMusicForSkirmish('highlands')).toBe(MUSIC_SKIRMISH.forest);
    expect(getMusicForSkirmish('oasis')).toBe(MUSIC_SKIRMISH.desert);
    expect(getMusicForSkirmish('swamp')).toBe(MUSIC_SKIRMISH.forest); // current fallback, pinned honestly
  });

  it('main.ts wires skirmish mission music (source pin)', () => {
    const main = readFileSync(resolve(ROOT, 'src/main.ts'), 'utf8');
    expect(main).toContain('setSkirmishMusic');
    expect(main).toContain('SKIRMISH_MAP_NAMES.has(loadedMission.doc.name)');
    expect(main).toContain('setSkirmishMusic(skirmishBiomeKey)');
  });
});
