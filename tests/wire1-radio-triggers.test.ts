import './setup';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { resolveDialogueVoiceClip } from '../src/audio-catalog';
import {
  DANGER_NEARBY_FOES,
  type MissionRadioSnapshot,
  MissionRadioTriggers,
  objectiveProgress,
} from '../src/mission-radio-triggers';
import { VOICE_CLIP_IDS } from '../src/voice-clips';

const ROOT = resolve(__dirname, '..');
const contentDir = resolve(ROOT, 'public/data/content');

type RadioRow = Record<string, string | null>;
const base = JSON.parse(readFileSync(resolve(contentDir, 'mission-radio.json'), 'utf8')) as RadioRow[];
const extra = (
  JSON.parse(readFileSync(resolve(contentDir, 'mission-radio-extra.json'), 'utf8')) as {
    radio_extra: RadioRow[];
  }
).radio_extra;

const MISSION_KEYS = base.map((r) => r.mission!).filter(Boolean);

/** The authored radio line for a mission key and one of the three WIRE1 kinds. */
function radioLine(mission: string, kind: 'mid' | 'danger' | 'reinforce'): string | null {
  const rows = kind === 'reinforce' ? extra : base;
  return rows.find((r) => r.mission === mission)?.[kind] ?? null;
}

const snap = (over: Partial<MissionRadioSnapshot> = {}): MissionRadioSnapshot => ({
  foesAlive: 10,
  foesActive: 6,
  objectivesDone: 0,
  objectivesTotal: 2,
  heroHpPct: 1,
  nearbyFoes: 0,
  ...over,
});

describe('WIRE1: Kokoro B.8 mid / danger / reinforce runtime triggers', () => {
  it('all 138 clips (46 missions x mid/danger/reinforce) resolve and exist on disk', () => {
    expect(MISSION_KEYS).toHaveLength(46);
    const indexed = new Set<string>(VOICE_CLIP_IDS);
    let checked = 0;
    for (const mission of MISSION_KEYS) {
      for (const kind of ['mid', 'danger', 'reinforce'] as const) {
        const text = radioLine(mission, kind);
        expect(text, `${mission} ${kind}`).toBeTruthy();
        const id = `radio_${mission}_${kind}`;
        expect(resolveDialogueVoiceClip('Radio dispatch', text!), id).toBe(id);
        expect(indexed.has(id), id).toBe(true);
        const file = resolve(ROOT, 'public/audio/voices', `${id}.m4a`);
        expect(existsSync(file), id).toBe(true);
        expect(statSync(file).size, id).toBeGreaterThan(512);
        checked++;
      }
    }
    expect(checked).toBe(138);
  });

  it('for every mission the three real mission events fire the matching clip exactly once', () => {
    for (const mission of MISSION_KEYS) {
      const t = new MissionRadioTriggers();
      // Opening frame seeds the baselines: nothing fires yet.
      expect(t.update(snap()), mission).toEqual([]);
      const fired: string[] = [];
      // 1) A staged script group phases in (phaseInGroup/outpost): active foes rise.
      for (const kind of t.update(snap({ foesActive: 9 }))) fired.push(kind);
      // 2) Half the authored objectives are done: mission midpoint.
      for (const kind of t.update(snap({ foesAlive: 5, foesActive: 5, objectivesDone: 1 }))) fired.push(kind);
      // 3) A pack closes on the living hero: danger.
      for (const kind of t.update(
        snap({ foesAlive: 5, foesActive: 5, objectivesDone: 1, nearbyFoes: DANGER_NEARBY_FOES }),
      ))
        fired.push(kind);
      expect(fired.sort(), mission).toEqual(['danger', 'mid', 'reinforce']);
      // Each fired kind resolves to the mission's real B.8 clip.
      for (const kind of fired as ('mid' | 'danger' | 'reinforce')[]) {
        const text = radioLine(mission, kind)!;
        expect(resolveDialogueVoiceClip('Radio dispatch', text), `${mission} ${kind}`).toBe(`radio_${mission}_${kind}`);
      }
      // Nothing repeats on later frames.
      expect(t.update(snap({ foesAlive: 2, foesActive: 2, objectivesDone: 2, nearbyFoes: 9 })), mission).toEqual([]);
    }
  });

  it('mid fires on half the authored objectives (multi-objective missions)', () => {
    const t = new MissionRadioTriggers();
    t.update(snap({ objectivesTotal: 4, foesAlive: 10 }));
    expect(t.update(snap({ objectivesTotal: 4, objectivesDone: 1 }))).toEqual([]);
    expect(t.update(snap({ objectivesTotal: 4, objectivesDone: 2 }))).toEqual(['mid']);
    expect(t.hasFired('mid')).toBe(true);
  });

  it('mid falls back to the opening quarter of foes on single-objective missions, before half_cleared', () => {
    const t = new MissionRadioTriggers();
    t.update(snap({ objectivesTotal: 1, foesAlive: 10 }));
    expect(t.update(snap({ objectivesTotal: 1, foesAlive: 8 }))).toEqual([]);
    expect(t.update(snap({ objectivesTotal: 1, foesAlive: 7 }))).toEqual(['mid']);
    // half_cleared threshold (5) is later and stays a separate event.
    expect(t.update(snap({ objectivesTotal: 1, foesAlive: 5 }))).toEqual([]);
  });

  it('danger needs a living hero and a close pack; reinforce needs an active-foe rise', () => {
    const t = new MissionRadioTriggers();
    t.update(snap({ heroHpPct: 0.8, nearbyFoes: 0 }));
    expect(t.update(snap({ heroHpPct: 0, nearbyFoes: 9 }))).toEqual([]); // dead hero: no danger
    expect(t.update(snap({ heroHpPct: 0.8, nearbyFoes: 3 }))).toEqual([]);
    expect(t.update(snap({ heroHpPct: 0.8, nearbyFoes: 4 }))).toEqual(['danger']);
    expect(t.update(snap({ heroHpPct: 0.8, nearbyFoes: 6 }))).toEqual([]); // once only
    // Active foes shrinking is not a reinforcement.
    expect(t.update(snap({ foesActive: 2, foesAlive: 5 }))).toEqual([]);
    expect(t.update(snap({ foesActive: 3 }))).toEqual(['reinforce']);
  });

  it('objectiveProgress counts authored obj.N goals and script sub-objective === 2', () => {
    const text = { 'obj.0': 'a', 'obj.1': 'b', 'obj.2': 'c', body: 'x' };
    expect(objectiveProgress(text, [2, 1, 0])).toEqual({ done: 1, total: 3 });
    expect(objectiveProgress(text, undefined)).toEqual({ done: 0, total: 3 });
    expect(objectiveProgress({ body: 'x' }, [2])).toEqual({ done: 0, total: 0 });
  });

  it('main.ts wires the tracker to missionRadio + toast + playRadioVoice on mission tick', () => {
    const main = readFileSync(resolve(ROOT, 'src/main.ts'), 'utf8');
    expect(main).toMatch(/import \{[\s\S]{0,120}MissionRadioTriggers[\s\S]{0,80}\} from "\.\/mission-radio-triggers"/);
    expect(main).toContain('const radioTriggers = new MissionRadioTriggers();');
    expect(main).toContain('radioTriggers.reset();');
    const block = main.slice(main.indexOf('radioTriggers.update({'), main.indexOf('radioTriggers.update({') + 700);
    expect(block).toContain('foesAlive: aliveFoes');
    expect(block).toContain('foesActive');
    expect(block).toContain('objectivesDone: obj.done');
    expect(block).toContain('heroHpPct');
    expect(block).toContain('nearbyFoes');
    expect(block).toMatch(/missionRadio\(contentKey, kind\)/);
    expect(block).toMatch(/toast\(`Radio: \$\{l\}`\)/);
    expect(block).toMatch(/playRadioVoice\(l\)/);
    // playRadioVoice resolves the line to its B.8 clip and hands it to the player.
    expect(main).toMatch(
      /function playRadioVoice\(line: string \| null\): void \{[\s\S]{0,220}?resolveDialogueVoiceClip\("Radio dispatch", line\)[\s\S]{0,80}?playDialogueVoice\(clip\)/,
    );
    // The existing wired kinds stay intact.
    for (const kind of [
      'start',
      'win',
      'lose',
      'half_cleared',
      'low_hp',
      'victory_flavour',
      'boss_spawn',
      'boss_low',
    ]) {
      expect(main, kind).toContain(`"${kind}"`);
    }
  });
});
